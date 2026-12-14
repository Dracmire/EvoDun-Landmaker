#!/usr/bin/env python3
"""The whole maqueta as a board: every room in its own projection, laid out by its place in the plan.

A single continuous image cannot hold rooms with different conversions (T differs, so the borders do not meet), so each of the
20 rooms (X, Y = Z corridors, h = hubs) is drawn in its own frame (maqueta_cam.py, Cam 6: pitch 25, FOV 30, 19.24 H, pivot = the
centre of the room) with the conversion its role picks, and the frames are placed by the position of the room in the plan,
with a plan minimap. Only our own renders are used: no judge frame, so the boards can go in the repo.

    A  hub 0 vanishing points (N0), Z 1 (T1), X 2 (Cam 6)
    B  hub 2 (Cam 6),               Z 1 (T1), X 1.5 (T_lam, lam 0.5)

    python3 tools/fugas/maqueta_mapa.py --renders /tmp/vp/mapa --dial <dial_fugas_jueces.json> --out <folder>
(the renders are made by the loop in README 4f; tag N0 / N1 / L50 / N2)
"""
import argparse, json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import maqueta_cam as MC

POLICY = {'A': {'Hub': 'N0', 'Z': 'N1', 'X': 'N2'}, 'B': {'Hub': 'N2', 'Z': 'N1', 'X': 'L50'}}
FUGAS = {'N0': '0 fugas', 'N1': '1 fuga', 'L50': '1.5 fugas', 'N2': '2 fugas'}
TITLE = {'A': 'Politica A: hub 0 fugas, Z 1 fuga, X 2 fugas', 'B': 'Politica B: hub 2 fugas, Z 1 fuga, X 1.5 fugas'}
ROLE_COL = {'Hub': (236, 176, 64), 'Z': (84, 160, 232), 'X': (104, 200, 120)}
MODEL_COL = {'N0': (200, 120, 120), 'N1': (232, 200, 90), 'L50': (120, 200, 200), 'N2': (110, 210, 130)}
# plan bands (top to bottom) and column by the x of the room in the plan (0: x<50, 1: 50-100, 2: 100-150, 3: >=150)
BANDS = [['X0'], ['h17', 'X3', 'h18'], ['Y12', 'X4', 'Y13'], ['X5', 'X6'], ['Y14', 'Y15'], ['Y10', 'h19', 'h20', 'Y11'],
         ['h23', 'h25', 'h24'], ['Y16', 'X9']]
JUDGE_KEY = {'Y10': 'Y10', 'Y11': 'Y11', 'Y16': 'Y16', 'h24': 'h24', 'X0': 'X0', 'X3': 'X3', 'X5': 'X5'}
CURVE_IDX = {'N1': 0, 'L50': 5, 'N2': 10}


def font(n):
    for f in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/dejavu/DejaVuSans.ttf'):
        if os.path.exists(f):
            return ImageFont.truetype(f, n)
    return ImageFont.load_default()


def role_of(name):
    return {'X': 'X', 'Y': 'Z', 'h': 'Hub'}[name[0]]


def plan_image(M, names, scale=2, pick=None):
    CL, HT, BASE, ter = MC.classes(M)
    H, W = CL.shape
    img = np.zeros((H, W, 3), np.uint8)
    img[:] = (20, 18, 28)
    lab = M['lab']
    for rid, nm in names.items():
        if rid >= 100:
            continue
        m = lab == rid
        col = np.array(MODEL_COL[pick[nm]] if pick else ROLE_COL[role_of(nm)], float)
        fl = m & np.isin(CL, (1, 2, 3))
        img[fl] = (col * 0.55 + 40).astype(np.uint8)
        img[m & (CL == 4)] = (col * 0.25).astype(np.uint8)
    img[(lab >= 100) & np.isin(CL, (1, 2, 3))] = (120, 120, 130)
    return Image.fromarray(img).resize((W * scale, H * scale), Image.NEAREST), W, H


def board(tag, renders, dial, out, pw=420):
    d, M, names = MC.load('/tmp/main-wt/data')
    ph = int(pw * 745 / 1322)
    pad, top = 8, 22
    ncol = 4
    pick = {nm: POLICY[tag][role_of(nm)] for nm in names.values() if nm[0] in 'XYh' and len(nm) <= 3}
    Wd = ncol * (pw + pad) + pad
    Hd = len(BANDS) * (ph + top + pad) + pad + 46
    S = Image.new('RGB', (Wd, Hd), (16, 16, 20))
    dr = ImageDraw.Draw(S)
    f1, f2, f3 = font(20), font(13), font(12)
    dr.text((pad, 10), TITLE[tag] + '   (cada sala en su propio cuadro, puesta segun su lugar en el plano; Cam 6, 25 deg, FOV 30)', fill=(240, 240, 240), font=f1)
    # centroids by name
    cx = {}
    for rid, nm in names.items():
        if rid < 100:
            ys, xs = np.where((M['lab'] == rid) & (M['caminable'] > 0))
            cx[nm] = xs.mean()
    for b, row in enumerate(BANDS):
        for nm in row:
            c = min(3, int(cx[nm] // 50))
            x = pad + c * (pw + pad)
            y = 46 + b * (ph + top + pad)
            model = pick[nm]
            im = Image.open(os.path.join(renders, f'{nm}_{model}.png')).convert('RGB').resize((pw, ph), Image.LANCZOS)
            S.paste(im, (x, y + top))
            dr.rectangle([x - 2, y + top - 2, x + pw + 1, y + top + ph + 1], outline=MODEL_COL[model], width=3)
            e = ''
            if nm in dial['shots']:
                sh = dial['shots'][nm]
                v = sh['N0'] if model == 'N0' else sh['curve'][CURVE_IDX[model]]
                e = f'   juez DQ3: E {v:.0f} %'
            dr.text((x + 2, y + 2), f'{nm}  {role_of(nm)}  {FUGAS[model]}{e}', fill=(235, 235, 235), font=f2)
    # minimap in the free column 3 of the first bands
    pl, W, H = plan_image(M, names, 2, pick)
    sc = (pw) / pl.width
    pl = pl.resize((int(pl.width * sc), int(pl.height * sc)), Image.LANCZOS)
    mx, my = pad + 3 * (pw + pad), 46
    S.paste(pl, (mx, my))
    for rid, nm in names.items():
        if rid < 100:
            ys, xs = np.where((M['lab'] == rid) & (M['caminable'] > 0))
            dr.text((mx + xs.mean() * pw / W - 8, my + ys.mean() * pw / W - 6), nm, fill=(255, 255, 255), font=f3, stroke_width=2, stroke_fill=(0, 0, 0))
    ly = my + pl.height + 8
    for m in ('N0', 'N1', 'L50', 'N2'):
        if m in pick.values():
            dr.rectangle([mx, ly, mx + 14, ly + 14], fill=MODEL_COL[m])
            dr.text((mx + 20, ly), FUGAS[m] + '  (' + ', '.join(sorted({role_of(n) for n, p in pick.items() if p == m})) + ')', fill=(235, 235, 235), font=f2)
            ly += 20
    fn = os.path.join(out, f'mapa_{tag}.jpg')
    S.convert('RGB').save(fn, quality=86)
    return fn, S.size


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--renders', default='/tmp/vp/mapa')
    ap.add_argument('--dial', default='/tmp/vp/dial_fugas_jueces.json')
    ap.add_argument('--out', default='/home/claude/fugas_map')
    a = ap.parse_args()
    dial = json.load(open(a.dial))
    os.makedirs(a.out, exist_ok=True)
    for tag in ('A', 'B'):
        print(board(tag, a.renders, dial, a.out))


if __name__ == '__main__':
    main()
