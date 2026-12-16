"""STAGE 3 · T FIT BY ROOM sheets, second half (Pillow): composes the sheets from the raw shots of tools/ui/xf_fit_sheets.js.
    python3 tools/ui/xf_fit_sheets.py <rawDir> <sheetDir> [--judge <folder of juez_3f_*.png> <judgeSheetDir>]
OUR sheets (committed): <sheetDir>/<room>.png = T off | T with the fitted value (xfByRoom.eff of the example) | T sigma 1, tilt = camera (about Cam 6 itself), with the info line under each panel.
With --judge: judge | T off | T fitted per room into <judgeSheetDir> (third-party frames: that folder must be git-ignored, i.e. tools/ui/out/xf_fit/...; NEVER the committed sheet folder)."""
import json, os, sys, textwrap
from PIL import Image, ImageDraw, ImageFont

raw, out = sys.argv[1], sys.argv[2]
judge = jout = None
if '--judge' in sys.argv:
    i = sys.argv.index('--judge')
    judge, jout = sys.argv[i + 1], sys.argv[i + 2]
    assert 'tools/ui/out' in os.path.abspath(jout).replace(os.sep, '/'), 'the judge sheets (third-party frames) go ONLY under tools/ui/out (git-ignored)'
os.makedirs(out, exist_ok=True)
meta = json.load(open(os.path.join(raw, 'meta.json')))
PW = 600
FILE = {'X5': 'X4', 'h24': 'H24'}           # the file juez_3f_X4.png is room X5


def font(sz):
    for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/dejavu/DejaVuSans.ttf'):
        if os.path.exists(p):
            return ImageFont.truetype(p, sz)
    return ImageFont.load_default()


def sheet(title, panels, path):
    ph = round(max(p[2].height * PW / p[2].width for p in panels))
    W = len(panels) * PW + (len(panels) + 1) * 12
    H = 38 + ph + 22 + 58
    im = Image.new('RGB', (W, H), (24, 24, 28))
    d = ImageDraw.Draw(im)
    d.text((12, 10), title, fill=(235, 235, 235), font=font(15))
    for i, (head, info, p) in enumerate(panels):
        x, y = 12 + i * (PW + 12), 38
        d.text((x, y), head, fill=(200, 200, 210), font=font(13))
        im.paste(p.resize((PW, round(p.height * PW / p.width)), Image.LANCZOS), (x, y + 20))
        for k, line in enumerate(textwrap.wrap(info, 86)[:4]):
            d.text((x, y + 24 + ph + k * 14), line, fill=(150, 150, 165), font=font(11))
    im.save(path)


for room, m in meta['rooms'].items():
    L = lambda k: Image.open(os.path.join(raw, f'{room}_{k}.png')).convert('RGB')
    sheet(f'Maqueta 5F · room {room} · Cam 6 · cavalier normalizer', [('T off', m['off'], L('off')), ('T with the fitted value (xfByRoom.eff)', m['fitted'], L('fitted')), ('T σ 1 · tilt = camera (about Cam 6 itself)', m['s1cam'], L('s1cam'))], os.path.join(out, f'{room}.png'))
    if judge:
        os.makedirs(jout, exist_ok=True)
        J = Image.open(os.path.join(judge, f'juez_3f_{FILE.get(room, room)}.png')).convert('RGB')
        sheet(f'JUDGE | ours · room {room} · third-party frame, NOT for the repo', [('judge (DQ3 3F)', '', J), ('ours: T off', m['off'], L('off')), ('ours: T fitted', m['fitted'], L('fitted'))], os.path.join(jout, f'{room}.png'))
print('sheets in', out, 'judge sheets in', jout)
