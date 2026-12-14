#!/usr/bin/env python3
"""One lambda for all the maqueta (the DQ3 plateau) against one lambda per room, assembled room by room.

Per-room lambda: the 7 rooms with a DQ3 3F judge shot take the best lambda of THEIR shot (lambda_todos.json); the other 13 take the
MEDIAN of their role among those 7 (my assumption, nothing measured for them). Single lambda: LAM1 for every room. The rooms are
rendered with the conversion T_lam of coord_t1.py (Cam 6, pitch 25, FOV 30, pivot = centre of the room) and laid out by their place in
the plan (maqueta_mapa.py). Also: E of the 7 shots under single / per-role (leave-one-out) / own lambda, and how far the picture
moves when the lambda changes at the same hero position (what a room-to-room change of lambda would cost).

    python3 tools/fugas/maqueta_lambda_salas.py --lam-json <lambda_todos.json> --out <folder> --data <data/> [--single 0.75] [--judge <juez folder> --sheets <folder>]
The sheets (judge | single | per-room) hold third-party frames: send them outside the repo.
"""
import argparse, json, os, sys
import numpy as np
from PIL import Image, ImageDraw
import cv2
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import maqueta_cam as MC
from maqueta_mapa import BANDS, role_of, font, ROLE_COL, plan_image

SHOT_ROOM = {'dq3_Y16': 'Y16', 'dq3_H24': 'h24', 'dq3_X0': 'X0', 'dq3_X3': 'X3', 'dq3_X4': 'X5', 'dq3_Y10': 'Y10', 'dq3_Y11': 'Y11'}
SHOT_FILE = {'Y16': 'juez_3f_Y16.png', 'h24': 'juez_3f_H24.png', 'X0': 'juez_3f_X0.png', 'X3': 'juez_3f_X3.png', 'X5': 'juez_3f_X4.png', 'Y10': 'juez_3f_Y10.png', 'Y11': 'juez_3f_Y11.png'}


def tables(J):
    G = np.array(J['grid'])
    rows = {SHOT_ROOM[r['shot']]: r for r in J['rows'] if r['set'] == 'dq3_3f'}
    role = {n: role_of(n) for n in rows}
    own = {n: r['lam'] for n, r in rows.items()}
    E = lambda n, l: rows[n]['curve'][int(round(l * 100))]
    byrole = {}
    for n, l in own.items():
        byrole.setdefault(role[n], []).append(l)
    med = {k: float(np.median(v)) for k, v in byrole.items()}
    return G, rows, role, own, med, E


def e_table(rows, role, own, E, single):
    out = {}
    for n in rows:
        oth = [own[m] for m in rows if m != n and role[m] == role[n]]
        l_role = float(np.mean(oth)) if oth else float(np.mean([own[m] for m in rows if m != n]))
        out[n] = dict(role=role[n], own=own[n], E_own=E(n, own[n]), single=single, E_single=E(n, single), lam_role_loo=round(l_role, 2), E_role_loo=E(n, round(l_role, 2)), E_2f=E(n, 1.0))
    return out


def shift_table(d, M, names, pairs):
    """horizontal / vertical displacement (px of the 1322 x 745 frame) of the feet and the tops of the vertical edges inside the frame, same hero position"""
    rid = [k for k, v in names.items() if v == 'h24'][0]
    x0, y0, z0, n = MC.room_pivot(M, rid)
    CL, HT, BASE, ter = MC.classes(M)
    E = []
    for q in d['pilares']:
        for sx in (-1, 1):
            for sy in (-1, 1):
                E.append((q['col'] + sx * MC.CAP / 2, q['fila'] + sy * MC.CAP / 2, q['z_base'], q['z_base'] + q['alto']))
    ys, xs = np.where(CL == 4)
    for y, x in zip(ys, xs):
        for dx in (0, 1):
            for dy in (0, 1):
                E.append((x + dx, y + dy, BASE[y, x], HT[y, x]))
    E = np.array([e for e in E if not (np.isnan(e[2]) or np.isnan(e[3]))])
    res = {}
    for la, lb in pairs:
        ca = MC.Cam('NL', 25, 19.2374, x0, y0, z0, lam=la)
        cb = MC.Cam('NL', 25, 19.2374, x0, y0, z0, lam=lb)
        out = {}
        for nm, k in (('pie', 2), ('cabeza', 3)):
            ua, va = ca.p(E[:, 0], E[:, 1], E[:, k])
            ub, vb = cb.p(E[:, 0], E[:, 1], E[:, k])
            da = ca.depth(E[:, 0], E[:, 1], E[:, k])
            db = cb.depth(E[:, 0], E[:, 1], E[:, k])
            ok = (da > 0) & (db > 0) & (ua > 0) & (ua < MC.W * MC.SS) & (va > 0) & (va < MC.H * MC.SS) & (ub > 0) & (ub < MC.W * MC.SS) & (vb > 0) & (vb < MC.H * MC.SS)
            du = np.hypot(ua - ub, va - vb)[ok] / MC.SS
            out[nm] = dict(n=int(ok.sum()), max=float(du.max()), p95=float(np.percentile(du, 95)), mediana=float(np.median(du)))
        res[f'{la}-{lb}'] = out
    return res


def board(title, lam_of, source, renders, out_fn, E_of, data=None, pw=420):
    d, M, names = MC.load(data)
    ph = int(pw * 745 / 1322)
    pad, top, ncol = 8, 22, 4
    cx = {}
    for rid, nm in names.items():
        if rid < 100:
            ys, xs = np.where((M['lab'] == rid) & (M['caminable'] > 0))
            cx[nm] = xs.mean()
    S = Image.new('RGB', (ncol * (pw + pad) + pad, len(BANDS) * (ph + top + pad) + pad + 46), (16, 16, 20))
    dr = ImageDraw.Draw(S)
    f1, f2, f3 = font(20), font(13), font(12)
    dr.text((pad, 10), title, fill=(240, 240, 240), font=f1)
    for b, row in enumerate(BANDS):
        for nm in row:
            c = min(3, int(cx[nm] // 50))
            x, y = pad + c * (pw + pad), 46 + b * (ph + top + pad)
            S.paste(Image.open(os.path.join(renders, f'{nm}_{lam_of[nm]:.2f}.png')).convert('RGB').resize((pw, ph), Image.LANCZOS), (x, y + top))
            col = ROLE_COL[role_of(nm)]
            dr.rectangle([x - 2, y + top - 2, x + pw + 1, y + top + ph + 1], outline=col, width=3 if source[nm] == 'toma' else 1)
            e = f'   E juez {E_of[nm]:.0f} %' if nm in E_of else ''
            dr.text((x + 2, y + 2), f'{nm}  {role_of(nm)}  lam {lam_of[nm]:.2f} ({source[nm]}){e}', fill=(235, 235, 235), font=f2)
    pl, W, H = plan_image(M, names, 2, None)
    sc = pw / pl.width
    pl = pl.resize((int(pl.width * sc), int(pl.height * sc)), Image.LANCZOS)
    mx, my = pad + 3 * (pw + pad), 46
    S.paste(pl, (mx, my))
    for rid, nm in names.items():
        if rid < 100:
            ys, xs = np.where((M['lab'] == rid) & (M['caminable'] > 0))
            dr.text((mx + xs.mean() * pw / W - 12, my + ys.mean() * pw / W - 6), f'{nm}', fill=(255, 255, 255), font=f3, stroke_width=2, stroke_fill=(0, 0, 0))
    ly = my + pl.height + 8
    dr.text((mx, ly), 'marco grueso = lam de la toma del juez;', fill=(235, 235, 235), font=f3)
    dr.text((mx, ly + 16), 'marco fino = mediana del rol (supuesto mio)', fill=(235, 235, 235), font=f3)
    S.save(out_fn, quality=86)
    return out_fn


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--lam-json', required=True)
    ap.add_argument('--data', required=True, help='data folder of the maqueta (data/ of the repo with proto_maqueta_5f.json)')
    ap.add_argument('--out', required=True)
    ap.add_argument('--single', type=float, default=0.75)
    ap.add_argument('--renders', default='/tmp/vp/lam')
    ap.add_argument('--judge', default=None)
    ap.add_argument('--sheets', default=None)
    a = ap.parse_args()
    J = json.load(open(a.lam_json))
    G, rows, role, own, med, E = tables(J)
    d, M, names = MC.load(a.data)
    et = e_table(rows, role, own, E, a.single)
    print('lam por rol (mediana):', {k: round(v, 2) for k, v in med.items()})
    print(f"{'sala':5} {'rol':4} {'lam toma':>9} {'E toma':>7} {'E lam '+str(a.single):>10} {'lam rol-LOO':>11} {'E rol-LOO':>9} {'E 2f':>6}")
    for n, r in et.items():
        print(f"{n:5} {r['role']:4} {r['own']:9.2f} {r['E_own']:7.1f} {r['E_single']:10.1f} {r['lam_role_loo']:11.2f} {r['E_role_loo']:9.1f} {r['E_2f']:6.1f}")
    mean = lambda k: float(np.mean([r[k] for r in et.values()]))
    summ = {k: round(mean(k), 2) for k in ('E_own', 'E_single', 'E_role_loo', 'E_2f')}
    print('media de las 7:', summ)
    sh = shift_table(d, M, names, [(0.75, 0.91), (0.75, 0.80), (0.52, 0.91), (0.52, 0.75), (0.0, 0.75)])
    for k, v in sh.items():
        print(f"cambio de lam {k}: pie max {v['pie']['max']:.1f} px (p95 {v['pie']['p95']:.1f}, mediana {v['pie']['mediana']:.1f}); cabeza max {v['cabeza']['max']:.1f} px (p95 {v['cabeza']['p95']:.1f}, mediana {v['cabeza']['mediana']:.1f}), {v['cabeza']['n']} aristas")
    # per room lam
    lam_room, source = {}, {}
    for rid, nm in names.items():
        if rid < 100:
            if nm in own:
                lam_room[nm], source[nm] = round(own[nm], 2), 'toma'
            else:
                lam_room[nm], source[nm] = round(med[role_of(nm)], 2), 'rol'
    os.makedirs(a.renders, exist_ok=True)
    os.makedirs(a.out, exist_ok=True)
    need = {(nm, l) for nm, l in lam_room.items()} | {(nm, a.single) for nm in lam_room}
    for nm, l in sorted(need):
        fn = os.path.join(a.renders, f'{nm}_{l:.2f}.png')
        if os.path.exists(fn):
            continue
        rid = [k for k, v in names.items() if v == nm][0]
        x0, y0, z0, n = MC.room_pivot(M, rid)
        img, _ = MC.render(M, d, MC.Cam('NL', 25, 19.2374, x0, y0, z0, lam=l))
        cv2.imwrite(fn, img)
    Eroom = {n: E(n, lam_room[n]) for n in rows}
    Esingle = {n: E(n, a.single) for n in rows}
    f1 = board(f'Cada sala con su lambda (toma del juez DQ3 3F o mediana del rol), 20 salas; Cam 6, 25 grados, FOV 30', lam_room, source, a.renders, os.path.join(a.out, 'mapa_C_lambda_por_sala.jpg'), Eroom, a.data)
    f2 = board(f'Un solo lambda {a.single:g} en todas las salas (meseta de DQ3); Cam 6, 25 grados, FOV 30', {n: a.single for n in lam_room}, {n: 'rol' for n in lam_room}, a.renders, os.path.join(a.out, 'mapa_D_lambda_unico.jpg'), Esingle, a.data)
    print(f1, f2)
    json.dump(dict(single=a.single, lam_por_sala=lam_room, origen=source, mediana_rol=med, E_7_tomas=et, media_7=summ, desplazamiento_px=sh), open(os.path.join(a.out, 'lambda_por_sala.json'), 'w'), indent=1)
    if a.judge and a.sheets:
        os.makedirs(a.sheets, exist_ok=True)
        pw, ph, pad, top = 520, int(520 * 745 / 1322), 8, 34
        for nm in rows:
            S = Image.new('RGB', (3 * pw + 4 * pad, ph + top + pad), (16, 16, 20))
            dr = ImageDraw.Draw(S)
            cells = (('juez DQ3 (3F)', os.path.join(a.judge, SHOT_FILE[nm])),
                     (f'un solo lam {a.single:g}: E {Esingle[nm]:.0f} %', os.path.join(a.renders, f'{nm}_{a.single:.2f}.png')),
                     (f'lam de la sala {lam_room[nm]:.2f}: E {Eroom[nm]:.0f} %', os.path.join(a.renders, f'{nm}_{lam_room[nm]:.2f}.png')))
            for i, (cap, fn) in enumerate(cells):
                x = pad + i * (pw + pad)
                S.paste(Image.open(fn).convert('RGB').resize((pw, ph), Image.LANCZOS), (x, pad + top - 12))
                dr.text((x + 6, pad + top - 10), cap, fill=(255, 255, 255), font=font(14), stroke_width=2, stroke_fill=(0, 0, 0))
            S.save(os.path.join(a.sheets, f'lam_{nm}.png'))
        print('hojas en', a.sheets)


if __name__ == '__main__':
    main()
