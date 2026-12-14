"""STAGE 3 · lambda OFFSET sheets, second half (needs Pillow and numpy): the 4-panel sheet of each room from the raw shots of tools/ui/lam_offset_sheets.js
(Cam 6 | HD-2D ON offset 0 | offset +0.5 | offset -0.5, camera limit OFF, hero centred), the difference between contiguous panels and the void table.
    python3 tools/ui/lam_offset_sheets.py <rawDir> <sheetDir>
Writes <sheetDir>/<room>_sheet.png and <sheetDir>/offset_report.json (% of pixels that change by more than 24 levels between contiguous panels; void % per room)."""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

raw, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
meta = json.load(open(os.path.join(raw, 'meta.json')))
ROOMS = ['Y10', 'Y11', 'Y16', 'h24', 'X0', 'X3', 'X5']
FILES = ['p1_cam6', 'p2_off0', 'p3_p05', 'p4_m05']
KEYS = ['cam6', 'off0', 'p05', 'm05']
TITLES = ['Cam 6 (checkbox OFF)', 'HD-2D ON, offset 0', 'HD-2D ON, offset +0.5', 'HD-2D ON, offset -0.5']
H = 400


def load(name):
    return Image.open(os.path.join(raw, name)).convert('RGB')


def font(sz):
    for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/dejavu/DejaVuSans.ttf'):
        if os.path.exists(p):
            return ImageFont.truetype(p, sz)
    return ImageFont.load_default()


rep = {'roomsDiff': {}, 'void': meta['void']}
for r in ROOMS:
    m = meta['rooms'][r]
    imgs = [load(f'{r}_{f}.png') for f in FILES]
    scaled = [p.resize((max(1, round(p.width * H / p.height)), H), Image.LANCZOS) for p in imgs]
    W = sum(p.width for p in scaled) + 5 * 10
    sheet = Image.new('RGB', (W, H + 78), (24, 24, 28))
    d = ImageDraw.Draw(sheet)
    lams = [round(m['panels'][k].get('lam', 1.0), 3) for k in KEYS]
    d.text((10, 8), f'Room {r}  ·  lambda {m["lam"]} (initial "{r[0]}")  ·  hero cell ({m["hero"]["x"]}, {m["hero"]["y"]})  ·  camera limit OFF (hero centred)  ·  same room, same hero', fill=(235, 235, 235), font=font(15))
    x = 10
    for t, l, p in zip(TITLES, lams, scaled):
        d.text((x, 34), f'{t}  (lambda {l})', fill=(200, 200, 210), font=font(12))
        sheet.paste(p, (x, 58))
        x += p.width + 10
    sheet.save(os.path.join(out, f'{r}_sheet.png'))
    arr = [np.asarray(i).astype(int) for i in imgs]
    pairs = {}
    for i in range(3):
        delta = np.abs(arr[i] - arr[i + 1]).max(axis=2)
        pairs[f'{KEYS[i]}->{KEYS[i + 1]}'] = round(100 * float((delta > 24).mean()), 2)
    rep['roomsDiff'][r] = {'lambda': lams, 'pctPixelsChangeOver24': pairs, 'heroCentreOffPx': {k: round(float(np.hypot(m['panels'][k]['centre'][0] - m['panels'][k]['w'] / 2, m['panels'][k]['centre'][1] - m['panels'][k]['h'] / 2)), 2) for k in KEYS}}
json.dump(rep, open(os.path.join(out, 'offset_report.json'), 'w'), indent=1)
for r, v in rep['roomsDiff'].items():
    print(r, json.dumps(v))
print('void %', json.dumps({k: rep['void'][k] for k in ROOMS}))
