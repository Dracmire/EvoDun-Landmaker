"""STAGE 3 · T · THE WORLD BEND sheets, second half (needs Pillow): composes the sheets from the raw shots of tools/ui/xf_bend_sheets.js (go stage3_T_bend) and writes the measurements.
    python3 tools/ui/xf_bend_sheets.py <rawDir> <sheetDir>
Writes <sheetDir>/<room>_bend.png (3 x 2 panels: OFF, c +0.02, +0.04, -0.02, -0.04 with d0 = 0, and c +0.04 with d0 = 4 H), <sheetDir>/dac_stage_bend.png (OFF, +0.04, -0.04), <sheetDir>/medidas.json and <sheetDir>/medidas.md.
OUR renders only (no judge frame). No verdict: the sheets show, [U] judges."""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont

raw, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
meta = json.load(open(os.path.join(raw, 'meta.json')))
ROOMS = ['X3', 'Y10', 'Y11', 'h19', 'h20', 'h25']
H = 420
TITLE = {'off': 'OFF (the pixels of before)', 'p02': 'bend c +0.02, d0 0', 'p04': 'bend c +0.04, d0 0', 'm02': 'bend c -0.02, d0 0', 'm04': 'bend c -0.04, d0 0', 'p04d4': 'bend c +0.04, d0 4 H'}


def font(sz):
    for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/dejavu/DejaVuSans.ttf'):
        if os.path.exists(p):
            return ImageFont.truetype(p, sz)
    return ImageFont.load_default()


def sheet(keys, cols, head, path):
    ims = [Image.open(os.path.join(raw, k + '.png')).convert('RGB') for k in keys]
    ims = [p.resize((round(p.width * H / p.height), H), Image.LANCZOS) for p in ims]
    w = ims[0].width
    rows = (len(ims) + cols - 1) // cols
    s = Image.new('RGB', (cols * (w + 10) + 10, 40 + rows * (H + 34) + 4), (24, 24, 28))
    d = ImageDraw.Draw(s)
    d.text((10, 8), head, fill=(235, 235, 235), font=font(15))
    for i, (k, p) in enumerate(zip(keys, ims)):
        x = 10 + (i % cols) * (w + 10)
        y = 36 + (i // cols) * (H + 34)
        t = TITLE[k.split('_', 1)[1] if k.split('_')[0] != 'dac' else k.split('_', 2)[2]]
        d.text((x, y), t, fill=(200, 200, 210), font=font(13))
        s.paste(p, (x, y + 20))
    s.save(path)


order = ['off', 'p02', 'p04', 'm02', 'm04', 'p04d4']
for r in ROOMS:
    sheet([f'{r}_{k}' for k in order], 3, f'maqueta_5f_lectura  ·  room {r}  ·  Cam 6  ·  T on (declared per-room table)  ·  same room, same camera, only the world bend changes', os.path.join(out, f'{r}_bend.png'))
sheet([f'dac_stage_{k}' for k in ('off', 'p04', 'm04')], 3, 'dac_stage (a DAC3 example, not the maqueta)  ·  Cam 6  ·  T on  ·  only the world bend changes', os.path.join(out, 'dac_stage_bend.png'))

json.dump(meta, open(os.path.join(out, 'medidas.json'), 'w'), indent=1)
L = ['# World bend: measured per room (go stage3_T_bend; REPORTED, nothing enforced)', '',
     'Cam 6, T on with the declared per-room table; distances in H of the frame (after the maqueta normalizer N_A); the far vertex is the farthest vertex the maqueta painter emits; the top edge is the ground at the hero height under the middle of the top row of the canvas.',
     '`sing` = the singular-plane count of one paint (`stats.sing`, it counts calls); `z-buffer` = % of covered pixels where the painter shows a surface farther than the nearest; `two roots` = share of a 40 x 24 pixel grid (at the hero height) whose `unp` has two roots.', '',
     '| room | state | far vertex d (H) | its drop (H) | its shift (px) | top edge d (H) / drop (H) | culled cells | sing | z-buffer % | two roots |', '|---|---|---|---|---|---|---|---|---|---|']
for k, v in meta.items():
    room, st = k.rsplit('_', 1) if not k.startswith('dac_stage') else ('dac_stage', k.split('_', 2)[2])
    if 'far' in v:
        f, t = v['far'], v.get('topEdge', {})
        L.append(f"| {room} | {st} | {f['dH']} | {f['dropH']} | {f['shiftPx']} | {t.get('dH', '-')} / {t.get('dropH', '-')} | {v.get('culled', '-')} | {v.get('sing', '-')} | {v.get('zbuf', {}).get('pct', '-')} | {v['grid']['two']} of {v['grid']['n']} |")
    else:
        t = v.get('topEdge', {})
        L.append(f"| {room} | {st} | - | - | - | {t.get('dH', '-')} / {t.get('dropH', '-')} | - | - | - | {v['grid']['two']} of {v['grid']['n']} |" if 'grid' in v else f'| {room} | {st} | - |')
open(os.path.join(out, 'medidas.md'), 'w').write('\n'.join(L) + '\n')
print('sheets in', out)
