#!/usr/bin/env python3
"""Contact sheets of the maqueta renders (tools/fugas/maqueta_cam.py). The judge shots are third-party: the sheets go to a
git-ignored folder, never into the repo.

    python3 tools/fugas/maqueta_sheet.py --renders /tmp/vp/mq --judge <folder with juez_3f_*.png> --out tools/ui/out/fugas
        judge shot | 0 | 1 | 2 vanishing points per room, the cameras of the role policy (24 deg, 23 H)
    python3 tools/fugas/maqueta_sheet.py --cam6 /tmp/vp/cam6 --judge <folder> --refs <refs> --out <folder>
        judge shot | maqueta at Cam 6 (2 vanishing points, pitch 25, FOV 30 = 19.24 H) for the seven rooms, and the hub h24
        with 1, 2 and 3 vanishing points (3: yaw 25, the mock's) next to the judge, with the judge's E under each model
"""

import argparse, os
from PIL import Image, ImageDraw, ImageFont

# room -> (judge file, role by the viewer's rule, models the policy picks)
ROOMS = [('Y10', 'juez_3f_Y10.png', 'Z (pasillo Y)', ('N1',)), ('Y11', 'juez_3f_Y11.png', 'Z (pasillo Y)', ('N1',)), ('Y16', 'juez_3f_Y16.png', 'Z (pasillo Y)', ('N1',)),
         ('h24', 'juez_3f_H24.png', 'Hub', ('N2',)),
         ('X0', 'juez_3f_X0.png', 'X', ('N1', 'N2')), ('X3', 'juez_3f_X3.png', 'X', ('N1', 'N2')), ('X5', 'juez_3f_X4.png', 'X', ('N1', 'N2'))]
LAB = {'N0': '0 fugas (ref.)', 'N1': '1 fuga', 'N2': '2 fugas'}


def font(n):
    for f in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/dejavu/DejaVuSans.ttf'):
        if os.path.exists(f):
            return ImageFont.truetype(f, n)
    return ImageFont.load_default()


def sheet(rows, renders, judge, tag, out, pw=560):
    ph = int(pw * 745 / 1322)
    cols = ['judge', 'N0', 'N1', 'N2']
    pad, top = 8, 34
    Wd = len(cols) * pw + (len(cols) + 1) * pad
    Hd = len(rows) * (ph + top) + pad
    S = Image.new('RGB', (Wd, Hd), (16, 16, 20))
    d = ImageDraw.Draw(S)
    f1, f2 = font(15), font(13)
    for r, (nm, jf, role, pick) in enumerate(rows):
        y = r * (ph + top) + pad
        d.text((pad, y + 2), f'{nm}  -  rol {role}  -  politica: ' + ' y '.join(LAB[m] for m in pick), fill=(235, 235, 235), font=f1)
        for c, col in enumerate(cols):
            x = pad + c * (pw + pad)
            if col == 'judge':
                im = Image.open(os.path.join(judge, jf)).convert('RGB')
                cap = 'juez DQ3 (3F)'
            else:
                im = Image.open(os.path.join(renders, f'{nm}_{col}_p24_d23.png')).convert('RGB')
                cap = LAB[col]
            S.paste(im.resize((pw, ph), Image.LANCZOS), (x, y + top - 12))
            d.text((x + 6, y + top - 10), cap, fill=(255, 255, 255), font=f2, stroke_width=2, stroke_fill=(0, 0, 0))
            if col in pick:
                d.rectangle([x - 2, y + top - 14, x + pw + 1, y + top - 12 + ph + 1], outline=(70, 220, 110), width=4)
    fn = os.path.join(out, f'hoja_{tag}.png')
    S.save(fn)
    return fn


CAM6_D = 19.2374   # 0.5 / tan(15 deg) / HERO: the viewer's Cam 6 (pitch 25, FOV 30)


def judge_E():
    """E of N0 / N1 / N2 of every judge shot at the Cam 6 cell (the ruler of matrix.py)"""
    import math
    import numpy as np
    import matrix as MX
    return MX, np, 0.5 / math.tan(math.radians(15.0))


def sheet_cam6(rows, cam6, judge, refs, tag, out, pw=640):
    MX, np, f6 = judge_E()
    shots = MX.load_shots(['dq3_' + jf.split('_')[-1][:-4] for _, jf, _, _ in rows], refs, judge)
    ph = int(pw * 745 / 1322)
    pad, top = 8, 36
    Wd = 2 * pw + 3 * pad
    Hd = len(rows) * (ph + top) + pad
    S = Image.new('RGB', (Wd, Hd), (16, 16, 20))
    d = ImageDraw.Draw(S)
    f1, f2 = font(15), font(13)
    for r, (nm, jf, role, _) in enumerate(rows):
        y = r * (ph + top) + pad
        e = MX.layer_E(shots['dq3_' + jf.split('_')[-1][:-4]][0], np.array([25.0]), np.array([f6]))
        d.text((pad, y + 2), f'{nm}  -  rol {role}  -  juez en esta camara, E: 0 fugas {e["N0"][0]*100:.0f} %, 1 fuga {e["N1"][0]*100:.0f} %, 2 fugas {e["N2"][0]*100:.0f} %', fill=(235, 235, 235), font=f1)
        for c, (cap, fn) in enumerate((('juez DQ3 (3F)', os.path.join(judge, jf)), ('maqueta, 2 fugas, Cam 6 (25 deg, FOV 30)', os.path.join(cam6, f'{nm}_N2_p25_d{CAM6_D:g}.png')))):
            x = pad + c * (pw + pad)
            S.paste(Image.open(fn).convert('RGB').resize((pw, ph), Image.LANCZOS), (x, y + top - 12))
            d.text((x + 6, y + top - 10), cap, fill=(255, 255, 255), font=f2, stroke_width=2, stroke_fill=(0, 0, 0))
    fn = os.path.join(out, f'cam6_{tag}.png')
    S.save(fn)
    return fn


def sheet_hub(nm, jf, cam6, judge, refs, out, pw=640):
    import math
    MX, np, f6 = judge_E()
    import vp
    key = 'dq3_' + jf.split('_')[-1][:-4]
    seg = MX.load_shots([key], refs, judge)[key][0]
    e = MX.layer_E(seg, np.array([25.0]), np.array([f6]))
    e3 = vp.score(seg, np.radians(np.array([25.0])), np.radians(np.array([25.0])), np.array([1.0 / f6]), np.array([0.0]))[0]
    cells = [('juez DQ3 (3F)', os.path.join(judge, jf), 'toma real'),
             ('1 fuga', os.path.join(cam6, f'{nm}_N1_p25_d{CAM6_D:g}.png'), f'E del juez con 1 fuga: {e["N1"][0]*100:.0f} %'),
             ('2 fugas (Cam 6)', os.path.join(cam6, f'{nm}_N2_p25_d{CAM6_D:g}.png'), f'E del juez con 2 fugas: {e["N2"][0]*100:.0f} %'),
             ('3 fugas (yaw 25 deg)', os.path.join(cam6, f'{nm}_N3_p25_d{CAM6_D:g}_y25.png'), f'E del juez con 3 fugas, yaw 25: {e3*100:.0f} %')]
    ph = int(pw * 745 / 1322)
    pad, top = 8, 34
    Wd = 2 * pw + 3 * pad
    Hd = 2 * (ph + top) + pad
    S = Image.new('RGB', (Wd, Hd), (16, 16, 20))
    d = ImageDraw.Draw(S)
    f2 = font(14)
    for i, (cap, fn, sub) in enumerate(cells):
        x = pad + (i % 2) * (pw + pad)
        y = pad + (i // 2) * (ph + top)
        S.paste(Image.open(fn).convert('RGB').resize((pw, ph), Image.LANCZOS), (x, y + top - 12))
        d.text((x + 6, y + top - 10), f'{cap}   {sub}', fill=(255, 255, 255), font=f2, stroke_width=2, stroke_fill=(0, 0, 0))
    fn = os.path.join(out, f'hub_{nm}_1_2_3_fugas.png')
    S.save(fn)
    return fn


def sheet_t1(nm, jf, t1dir, judge, refs, out, pw=520):
    """judge shot | the maqueta through T1 (1 vanishing point as a change of coordinates, tools/fugas/coord_t1.py) | Cam 6 (2)"""
    MX, np, f6 = judge_E()
    key = 'dq3_' + jf.split('_')[-1][:-4]
    seg = MX.load_shots([key], refs, judge)[key][0]
    e = MX.layer_E(seg, np.array([25.0]), np.array([f6]))
    ph = int(pw * 745 / 1322)
    pad, top = 8, 34
    S = Image.new('RGB', (3 * pw + 4 * pad, ph + top + pad), (16, 16, 20))
    d = ImageDraw.Draw(S)
    f2 = font(14)
    cells = (('juez DQ3 (3F)', os.path.join(judge, jf)),
             (f'T1: 1 fuga por cambio de coordenadas, E {e["N1"][0]*100:.0f} %', os.path.join(t1dir, f'{nm}_N1_p25_d{CAM6_D:g}.png')),
             (f'Cam 6: 2 fugas, E {e["N2"][0]*100:.0f} %', os.path.join(t1dir, f'{nm}_N2_p25_d{CAM6_D:g}.png')))
    for i, (cap, fn) in enumerate(cells):
        x = pad + i * (pw + pad)
        S.paste(Image.open(fn).convert('RGB').resize((pw, ph), Image.LANCZOS), (x, pad + top - 12))
        d.text((x + 6, pad + top - 10), cap, fill=(255, 255, 255), font=f2, stroke_width=2, stroke_fill=(0, 0, 0))
    fn = os.path.join(out, f'T1_{nm}.png')
    S.save(fn)
    return fn


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--t1', default=None, help='folder with the N1 renders made through T1: makes the judge | T1 sheet of h24')
    ap.add_argument('--cam6', default=None, help='folder with the Cam 6 renders: makes the Cam 6 sheets and the hub sheet instead of the policy ones')
    ap.add_argument('--refs', default='/tmp/main-wt/docs/crystallizers/03-stage/refs')
    ap.add_argument('--renders', default='/tmp/vp/mq')
    ap.add_argument('--judge', default='/tmp/juez-wt/docs/crystallizers/03-stage/refs/dq3/remake/dreamers_tower_3f_juez')
    ap.add_argument('--out', default='/tmp/vp/mq_sheets')
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    if a.t1:
        print(sheet_t1('h24', 'juez_3f_H24.png', a.t1, a.judge, a.refs, a.out))
        return
    if a.cam6:
        print(sheet_cam6(ROOMS[:4], a.cam6, a.judge, a.refs, 'Z_y_hub', a.out))
        print(sheet_cam6(ROOMS[4:], a.cam6, a.judge, a.refs, 'X', a.out))
        print(sheet_hub('h24', 'juez_3f_H24.png', a.cam6, a.judge, a.refs, a.out))
        return
    print(sheet(ROOMS[:3], a.renders, a.judge, 'Z_pasillos', a.out))
    print(sheet(ROOMS[3:4], a.renders, a.judge, 'hub', a.out))
    print(sheet(ROOMS[4:], a.renders, a.judge, 'X', a.out))


if __name__ == '__main__':
    main()
