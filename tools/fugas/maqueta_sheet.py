#!/usr/bin/env python3
"""Contact sheets of the maqueta renders (tools/fugas/maqueta_cam.py): judge shot | 0 | 1 | 2 vanishing points per room.
The judge shots are third-party: the sheets go to a git-ignored folder, never into the repo.

    python3 tools/fugas/maqueta_sheet.py --renders /tmp/vp/mq --judge <folder with juez_3f_*.png> --out tools/ui/out/fugas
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


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--renders', default='/tmp/vp/mq')
    ap.add_argument('--judge', default='/tmp/juez-wt/docs/crystallizers/03-stage/refs/dq3/remake/dreamers_tower_3f_juez')
    ap.add_argument('--out', default='/tmp/vp/mq_sheets')
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    print(sheet(ROOMS[:3], a.renders, a.judge, 'Z_pasillos', a.out))
    print(sheet(ROOMS[3:4], a.renders, a.judge, 'hub', a.out))
    print(sheet(ROOMS[4:], a.renders, a.judge, 'X', a.out))


if __name__ == '__main__':
    main()
