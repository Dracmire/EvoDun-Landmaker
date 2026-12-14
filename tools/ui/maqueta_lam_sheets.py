"""STAGE 3 · MAQUETA 5F (READING) sheets, second half (needs Pillow and numpy): composes the 3-panel sheet of each room from the raw shots of tools/ui/maqueta_lam_sheets.js
(2.5D Stage 5 | Stage 3 checkbox OFF | Stage 3 checkbox ON) and measures the OFF / ON difference.
    python3 tools/ui/maqueta_lam_sheets.py <rawDir> <sheetDir>
Writes <sheetDir>/<room>_sheet.png, <room>_diff.png (yellow = any change, red = change above 24 levels) and <sheetDir>/diff_off_on.json."""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

raw, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
meta = json.load(open(os.path.join(raw, 'meta.json')))
ROOMS = ['Y10', 'Y11', 'Y16', 'h24', 'X0', 'X3', 'X5']
TITLES = ['2.5D  ·  Stage 5, Cam 9 (flat scene)', 'Stage 3, Cam 6  ·  HD-2D projection OFF', 'Stage 3, Cam 6  ·  HD-2D projection ON (T-lambda)']
H = 520


def load(name):
    return Image.open(os.path.join(raw, name)).convert('RGB')


def font(sz):
    for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/dejavu/DejaVuSans.ttf'):
        if os.path.exists(p):
            return ImageFont.truetype(p, sz)
    return ImageFont.load_default()


diff = {}
for r in ROOMS:
    m = meta[r]
    panels = [load(f'{r}_s5_cam9.png'), load(f'{r}_s3_off.png'), load(f'{r}_s3_on.png')]
    scaled = [p.resize((max(1, round(p.width * H / p.height)), H), Image.LANCZOS) for p in panels]
    W = sum(p.width for p in scaled) + 4 * 12
    sheet = Image.new('RGB', (W, H + 78), (24, 24, 28))
    d = ImageDraw.Draw(sheet)
    d.text((12, 8), f'Room {r}  ·  lambda {m["lam"]} (initial "{r[0]}")  ·  floor {m["floor"]}  ·  hero cell ({m["hero"]["x"]}, {m["hero"]["y"]})  ·  same room, same point at the centre, same px per cell', fill=(235, 235, 235), font=font(15))
    x = 12
    for t, p in zip(TITLES, scaled):
        d.text((x, 34), t, fill=(200, 200, 210), font=font(13))
        sheet.paste(p, (x, 58))
        x += p.width + 12
    sheet.save(os.path.join(out, f'{r}_sheet.png'))
    a = np.asarray(load(f'{r}_s3_off.png')).astype(int)
    b = np.asarray(load(f'{r}_s3_on.png')).astype(int)
    delta = np.abs(a - b).max(axis=2)
    h, w = delta.shape
    any_, big = delta > 0, delta > 24
    ys, xs = np.nonzero(big)
    im = np.zeros((h, w, 3), np.uint8) + 255
    im[any_] = (200, 200, 60)
    im[big] = (220, 40, 40)
    Image.fromarray(im).save(os.path.join(out, f'{r}_diff.png'))
    diff[r] = {'lambda': m['lam'], 'panel': [w, h], 'pctPixelsDiffer': round(100 * any_.mean(), 2), 'pctPixelsDifferByMoreThan24': round(100 * big.mean(), 2),
               'bboxOfBigDiff': [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())] if len(xs) else None,
               'heroCentreOffPx': {'off': round(m['offCentrePx'], 2), 'on': round(m['onCentrePx'], 2)}, 'clamped': {'off': m['off']['clamped'], 'on': m['on']['clamped']},
               'msPerFrame': {'off': round(m['off']['ms'], 1), 'on': round(m['on']['ms'], 1)}, 'polygons': {'off': m['off']['polys'], 'on': m['on']['polys']}}
json.dump(diff, open(os.path.join(out, 'diff_off_on.json'), 'w'), indent=1)
for r, rec in diff.items():
    print(r, json.dumps(rec))
