"""STAGE 3 · MAQUETA 5F (READING) sheets, second half (needs Pillow): composes the OFF | ON sheet of each room from the raw shots of tools/ui/maqueta_muros_sheets.js
(go stage3_maqueta_muros_bajos) and the close-up of a wall between floor 0 and floor 6 with its junction to a high wall.
    python3 tools/ui/maqueta_muros_sheets.py <rawDir> <sheetDir>
Writes <sheetDir>/<room>_muros_bajos.png and <sheetDir>/closeup_muros_bajos.png (OUR renders only, no judge frame) and <sheetDir>/counts.json. No verdict: the sheets show, [U] judges."""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont

raw, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
meta = json.load(open(os.path.join(raw, 'meta.json')))
ROOMS = ['X3', 'Y10', 'Y11', 'h19', 'h20', 'h25']
H = 560


def font(sz):
    for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/dejavu/DejaVuSans.ttf'):
        if os.path.exists(p):
            return ImageFont.truetype(p, sz)
    return ImageFont.load_default()


def sheet(imgs, titles, head, path):
    W = sum(p.width for p in imgs) + 10 * (len(imgs) + 1)
    s = Image.new('RGB', (W, imgs[0].height + 64), (24, 24, 28))
    d = ImageDraw.Draw(s)
    d.text((10, 8), head, fill=(235, 235, 235), font=font(15))
    x = 10
    for t, p in zip(titles, imgs):
        d.text((x, 34), t, fill=(200, 200, 210), font=font(13))
        s.paste(p, (x, 56))
        x += p.width + 10
    s.save(path)


counts = {}
for r in ROOMS:
    a = Image.open(os.path.join(raw, f'{r}_cam6_off.png')).convert('RGB')
    b = Image.open(os.path.join(raw, f'{r}_cam6_on.png')).convert('RGB')
    sc = [p.resize((round(p.width * H / p.height), H), Image.LANCZOS) for p in (a, b)]
    mo, mn = meta[f'{r}_cam6_off'], meta[f'{r}_cam6_on']
    sheet(sc, ['OFF (the pixels of before)', 'ON (low interior walls, 0.75 H, width 0.5)'],
          f'maqueta_5f_lectura  ·  room {r}  ·  Cam 6  ·  same room, same camera, only the switch changes', os.path.join(out, f'{r}_muros_bajos.png'))
    counts[r] = {'off': mo, 'on': mn}

m = meta['close']
ax, ay = m['at']
S, CW, CH = 3, 340, 250
imgs = []
for k in ('off', 'on'):
    im = Image.open(os.path.join(raw, f'close_{k}.png')).convert('RGB')
    x0 = int(max(0, min(im.width - CW, ax - CW / 2))); y0 = int(max(0, min(im.height - CH, ay - CH * 0.62)))
    imgs.append(im.crop((x0, y0, x0 + CW, y0 + CH)).resize((CW * S, CH * S), Image.NEAREST))
sheet(imgs, ['OFF', 'ON'], f'close-up  ·  wall of 2 cells between floor 0 (north) and floor 6 (south), cell (72, 77), joined to a high wall at its west end  ·  room {m["room"]}  ·  Cam 6, x{S}',
      os.path.join(out, 'closeup_muros_bajos.png'))
counts['close'] = m
json.dump(counts, open(os.path.join(out, 'counts.json'), 'w'), indent=1)
print('sheets in', out)
