#!/usr/bin/env python3
"""STAGE 5 V17b: glues the cells that tools/s5_v17b_sheets.js wrote (layout.json + PNG) into labelled sheets.
     python3 tools/s5_v17b_sheets.py <dir>      writes <dir>/sheet1_<room>_<row>.png, sheet2_<row>.png, sheet3_<row>.png
Needs Pillow."""
import json, os, sys
from collections import OrderedDict
from PIL import Image, ImageDraw, ImageFont
d = sys.argv[1]; cells = json.load(open(os.path.join(d, 'layout.json')))
try: F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 14)
except Exception: F = ImageFont.load_default()
BG = (23, 20, 36); FG = (230, 228, 240); G = 8; LH = 20
def sheet(rows, out, head):
    # rows: OrderedDict title -> list of cells (in column order)
    W = max(sum(c['w'] for c in r) + G * (len(r) + 1) for r in rows.values()); Hh = 26 + sum(max(c['h'] for c in r) + LH * 2 + G for r in rows.values()) + G
    im = Image.new('RGB', (W, Hh), BG); dr = ImageDraw.Draw(im); dr.text((G, 5), head, fill=FG, font=F); y = 26
    for title, r in rows.items():
        dr.text((G, y), title, fill=(160, 200, 255), font=F); y += LH; x = G; hmax = max(c['h'] for c in r)
        for c in r:
            im.paste(Image.open(os.path.join(d, c['file'])).convert('RGB'), (x, y)); dr.text((x, y + hmax + 2), c['label'], fill=FG, font=F); x += c['w'] + G
        y += hmax + LH + G
    im.save(out); print(out, im.size, os.path.getsize(out), 'bytes')
by = OrderedDict()
for c in cells: by.setdefault(c['sheet'], OrderedDict()).setdefault(c['row'], []).append(c)
for k, rows in by.items():
    n, _, rest = k.partition('_')
    sheet(rows, os.path.join(d, f'sheet{n}_{rest}.png'), {'1': 'V17b sheet 1: Lean vs Tail (and Lean over the clean fill), 3x crops', '2': 'V17b sheet 2: the law as a map and its radial profile', '3': 'V17b sheet 3: angle and reach (hero at the centre, Lean, halo 0)', '4': 'V17b sheet 4: before (V17 shadow) and after (V17b projection)'}[n] + ' - ' + rest.replace('_', ' '))
