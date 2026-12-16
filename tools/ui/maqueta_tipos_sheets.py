"""STAGE 3 · MAQUETA 5F (READING) sheets, second half (needs Pillow): composes the 4-panel sheet of each room from the raw shots of tools/ui/maqueta_tipos_sheets.js
(today | pillar types | rails | both) with a legend of the type colours and the counts in view.
    python3 tools/ui/maqueta_tipos_sheets.py <rawDir> <sheetDir>
Writes <sheetDir>/<example>_<room>_tipos.png (OUR renders only, no judge frame) and <sheetDir>/counts.json."""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont

raw, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
meta = json.load(open(os.path.join(raw, 'meta.json')))
JOBS = [('maqueta_5f_lectura', ['Y10', 'h24', 'X3', 'Y12', 'X0']), ('nivel_5f_alturas', ['Y12', 'X3'])]
TITLES = {'today': 'today (both switches OFF)', 'types': 'pillar types', 'rails': 'rails', 'both': 'both'}
PAL = {'simple': (160, 136, 116), 'medio': (104, 182, 104), 'doble': (170, 134, 214)}
H = 470


def font(sz):
    for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/dejavu/DejaVuSans.ttf'):
        if os.path.exists(p):
            return ImageFont.truetype(p, sz)
    return ImageFont.load_default()


counts = {}
for ex, rooms in JOBS:
    for r in rooms:
        keys = ['today', 'types', 'rails', 'both']
        imgs = [Image.open(os.path.join(raw, f'{ex}_{r}_{k}.png')).convert('RGB') for k in keys]
        sc = [p.resize((max(1, round(p.width * H / p.height)), H), Image.LANCZOS) for p in imgs]
        W = sum(p.width for p in sc) + 5 * 10
        sheet = Image.new('RGB', (W, H + 96), (24, 24, 28))
        d = ImageDraw.Draw(sheet)
        m = meta[f'{ex}_{r}_both']
        d.text((10, 8), f'{ex}  ·  room {r}  ·  Cam 6  ·  same room, same camera, only the two switches change', fill=(235, 235, 235), font=font(15))
        x = 10
        for k, p in zip(keys, sc):
            d.text((x, 34), TITLES[k], fill=(200, 200, 210), font=font(13))
            sheet.paste(p, (x, 56))
            x += p.width + 10
        cv = m['capsInView']
        lx = 10
        for t in ('simple', 'medio', 'doble'):
            d.rectangle((lx, H + 66, lx + 14, H + 80), fill=PAL[t])
            d.text((lx + 20, H + 64), f'{t}: {cv.get(t, 0)} caps in view', fill=(210, 210, 220), font=font(13))
            lx += 190
        d.text((lx, H + 64), f'rails painted in the view: {m["rails"]} (of 373 in the data)', fill=(210, 210, 220), font=font(13))
        sheet.save(os.path.join(out, f'{ex}_{r}_tipos.png'))
        counts[f'{ex}_{r}'] = {'capsInView': cv, 'railsInView': m['rails'], 'polygons': {k: meta[f'{ex}_{r}_{k}']['polys'] for k in keys}}
json.dump(counts, open(os.path.join(out, 'counts.json'), 'w'), indent=1)
for k, v in counts.items():
    print(k, json.dumps(v))
