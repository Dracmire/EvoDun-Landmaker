#!/usr/bin/env python3
"""P5 (visible depth): stitch the raw panels of tools/measure_maqueta5f_profundidad_visible.js into labelled sheets (Pillow).
Usage: maqueta_profundidad_visible_shots.py RAWDIR OUTDIR
One sheet per room (rows: pose (0, 0) and the wide pose (1.5, 0); columns: the flat frame | K = 2 | K = 3 | K = 4, g = 1) and one sheet with K = 3 at g = 1 and at the DAC-equivalent g (rooms 19, 20, 24)."""
import json, pathlib, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
raw, out = (pathlib.Path(a) for a in sys.argv[1:3]); out.mkdir(parents=True, exist_ok=True)
idx = json.loads((raw / 'index.json').read_text()); P = {p['name']: p for p in idx['panels']}
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf', 13); FB = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf', 16)
MAXW = 560
def load(name):
    p = P[name]; im = Image.fromarray(np.fromfile(raw / (name + '.rgb'), np.uint8).reshape(p['h'], p['w'], 3))
    s = min(1.0, MAXW / im.width); return im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.LANCZOS), s
def sheet(grid, title, lines, pad=8):
    """grid: rows of [(Image, caption) | None]"""
    cw = max(i.width for r in grid for c in r if c for i in [c[0]]); ch = max(i.height for r in grid for c in r if c for i in [c[0]]) + 22
    cols = max(len(r) for r in grid); hh = 30 + 18 * len(lines)
    S = Image.new('RGB', (cols * (cw + pad) + pad, hh + len(grid) * (ch + pad) + pad), (250, 250, 250)); d = ImageDraw.Draw(S)
    d.text((pad, 6), title, fill=(0, 0, 0), font=FB)
    for k, l in enumerate(lines): d.text((pad, 28 + 18 * k), l, fill=(40, 40, 40), font=F)
    for r, row in enumerate(grid):
        for c, cell in enumerate(row):
            if not cell: continue
            im, cap = cell; x = pad + c * (cw + pad); y = hh + pad + r * (ch + pad); d.text((x, y), cap, fill=(0, 0, 0), font=F); S.paste(im, (x, y + 20))
    return S
rooms = sorted({p['room'] for p in idx['panels']}, key=lambda r: [19, 20, 24, 11, 0, 17].index(r) if r in [19, 20, 24, 11, 0, 17] else 99)
for r in rooms:
    fl, s = load(f'r{r}_flat'); grid = []
    for pose in (0, 1.5):
        row = [(fl, f'flat frame (no pass), room {r}') if pose == 0 else None]
        for K in (2, 3, 4):
            im, _ = load(f'r{r}_K{K}_g1_p{pose}'); m = P[f'r{r}_K{K}_g1_p{pose}']
            row.append((im, f"K = {K}  pose ({pose}, 0)  {m['ms']} ms (Node)"))
        grid.append(row)
    sheet(grid, f'P5 visible depth, room {r}: the A1 pass over the window of the frame, K = 2 | 3 | 4 (g = 1)',
          [f'window {P[f"r{r}_flat"]["w"]} x {P[f"r{r}_flat"]["h"]} px shown at {s:.2f}. Pose (0, 0) = no displacement; pose (1.5, 0) = the pointer at the right edge of the panel.',
           'The pivot is the hero (yellow billboard, a stand-in, not a character). K changes only the opacity ladder: darkening, edge weight, AO and backlight;',
           'the splat (what moves, what opens) is the same in the three columns. K is NOT chosen here.']).save(out / f'sala_{r:02d}_K234.png', optimize=True)
grid = []
for r in (19, 20, 24):
    for pose in (0, 1.5):
        a, _ = load(f'r{r}_K3_g1_p{pose}'); b, _ = load(f'r{r}_K3_gdac_p{pose}')
        grid.append([(a, f'room {r}  K = 3  g = 1 (exact)  pose ({pose}, 0)'), (b, f'room {r}  K = 3  g = {idx["dacGain"]:.4f} (DAC-equivalent)  pose ({pose}, 0)')])
sheet(grid, 'P5 visible depth: K = 3 at the exact height (g = 1) and at the DAC-equivalent height gain (g = 3 sqrt(2) = 4.2426)',
      ['g multiplies only the height term of w. With g = 1 a terrace jump (5.81 cells) moves little;', 'with g = 4.2426 it moves like the DAC pass does (README 1.31 4.1). Same frame, same hero, same pivot.']).save(out / 'ganancia_DAC_K3.png', optimize=True)
print('sheets:', sorted(p.name for p in out.glob('*.png')))
