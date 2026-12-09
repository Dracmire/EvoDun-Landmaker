#!/usr/bin/env python3
"""P5b (no silhouette outline): stitch the raw panels of tools/measure_maqueta5f_bordes.js into labelled sheets (Pillow).
Usage: maqueta_bordes_shots.py RAWDIR OUTDIR
  sala_NN_bordes.png      per room: rows pose (0, 0) and (1.5, 0), columns flat frame | edgeK 1 (today) | edgeK 0.5 | edgeK 0 (whole window)
  recorte_NN_bordes.png   per room: crops (x3) at the hero and at the darkest line pixel of edgeK 1, columns flat | 1 | 0.5 | 0, poses (0, 0) and (1.5, 0) for the hero
  piso_quieto_sala_20.png room 20: parallax at three pointer poses vs the floor-still layer (one image for every pointer position), and the crop where the halo changes the fill most, halo -0.5 | 0 | +0.5
No aesthetic verdict is given in the captions: [U] judges by eye."""
import json, pathlib, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
raw, out = (pathlib.Path(a) for a in sys.argv[1:3]); out.mkdir(parents=True, exist_ok=True)
idx = json.loads((raw / 'index.json').read_text()); P = {p['name']: p for p in idx['panels']}
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf', 13); FB = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf', 16)
def raw_im(name):
    p = P[name]; return Image.fromarray(np.fromfile(raw / (name + '.rgb'), np.uint8).reshape(p['h'], p['w'], 3))
def fit(im, maxw=560):
    s = min(1.0, maxw / im.width); return im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.LANCZOS)
def crop(im, c, r=40, z=3):
    x, y = c; x0 = min(max(0, x - r), im.width - 2 * r); y0 = min(max(0, y - r), im.height - 2 * r)
    return im.crop((x0, y0, x0 + 2 * r, y0 + 2 * r)).resize((2 * r * z, 2 * r * z), Image.NEAREST)
def sheet(grid, title, lines, pad=8):
    cw = max(c[0].width for r in grid for c in r if c); ch = max(c[0].height for r in grid for c in r if c) + 22
    cols = max(len(r) for r in grid); hh = 30 + 18 * len(lines)
    S = Image.new('RGB', (cols * (cw + pad) + pad, hh + len(grid) * (ch + pad) + pad), (250, 250, 250)); d = ImageDraw.Draw(S)
    d.text((pad, 6), title, fill=(0, 0, 0), font=FB)
    for k, l in enumerate(lines): d.text((pad, 28 + 18 * k), l, fill=(40, 40, 40), font=F)
    for r, row in enumerate(grid):
        for c, cell in enumerate(row):
            if not cell: continue
            im, cap = cell; x = pad + c * (cw + pad); y = hh + pad + r * (ch + pad); d.text((x, y), cap, fill=(0, 0, 0), font=F); S.paste(im, (x, y + 20))
    return S
EKN = {1: 'edgeK 1 (today)', 0.5: 'edgeK 0.5', 0: 'edgeK 0 (no lines)'}
for room in (20, 24):
    fl = raw_im(f'r{room}_flat'); grid = []
    for pose in (0, 1.5):
        row = [(fit(fl), f'flat frame, room {room}') if pose == 0 else None]
        for ek in (1, 0.5, 0): row.append((fit(raw_im(f'r{room}_e{ek}_p{pose}')), f'{EKN[ek]}  pose ({pose}, 0)'))
        grid.append(row)
    sheet(grid, f'P5b edge lines, room {room}: edgeK 1 | 0.5 | 0 (K = 3, g = 1, halo 0.4)',
          ['edgeK scales the J / C silhouette lines of the pass (0 = the block is skipped); fog, darkening, AO and the halo are the same in the three columns.', 'Pose (0, 0) = no displacement; pose (1.5, 0) = the pointer at the right edge. Whole window, reduced.']).save(out / f'sala_{room:02d}_bordes.png', optimize=True)
    sp = idx['spot'][str(room)]; grid = []
    for pose in (0, 1.5):
        for tag, c in (('hero', sp['hero']), ('darkest line pixel', sp['worst'])):
            if tag != 'hero' and pose != 0: continue
            row = [(crop(fl, c), f'flat, {tag} x3')]
            for ek in (1, 0.5, 0): row.append((crop(raw_im(f'r{room}_e{ek}_p{pose}'), c), f'{EKN[ek]} ({pose}, 0)'))
            grid.append(row)
    sheet(grid, f'P5b edge lines, room {room}: crops at the hero and at the darkest line pixel (nearest-neighbour x3)', ['Crops of 80 x 80 px of the window, same place in every column (the pose (1.5, 0) hero crop is the pivot: it does not move).']).save(out / f'recorte_{room:02d}_bordes.png', optimize=True)
hm, hp = raw_im('r20_still_h-0.5'), raw_im('r20_still_h0.5')
dd = np.abs(np.asarray(hm, np.int16) - np.asarray(hp, np.int16)).sum(2); k = np.unravel_index(np.argmax(dd), dd.shape); HC = (int(k[1]), int(k[0]))   # where the halo changes the fill most
grid = [[(fit(raw_im(f'r20_par_{a}_{b}'), 420), f'parallax pose ({a}, {b})') for a, b in ((0, 0), (1.5, 0), (-1.5, 1))],
        [(fit(raw_im('r20_still_h0'), 420), 'floor still, halo 0 (any pointer)'), (crop(raw_im('r20_still_h-0.5'), HC, 60, 3), 'still, halo -0.5 (crop x3)'), (crop(raw_im('r20_still_h0'), HC, 60, 3), 'halo 0'), (crop(raw_im('r20_still_h0.5'), HC, 60, 3), 'halo +0.5')]]
sheet(grid, 'P5b floor still, room 20 (V17b model on the maqueta frame: projected structures, the halo tints the fill)', ['Top row: the parallax pass (edge lines off) moves the whole floor with the pointer. Bottom: the floor-still layer; the structures lean from the hero.', 'The floor-still image does not depend on the pointer (checked pixel for pixel in tools/ui/test_stage5_maqstill_ui.js).']).save(out / 'piso_quieto_sala_20.png', optimize=True)
print('ok', sorted(p.name for p in out.glob('*.png')))
