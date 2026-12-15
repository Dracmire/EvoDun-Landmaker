"""STAGE 3 · COORDINATE TRANSFORM T sheets, second half (needs Pillow and numpy): composes the sheets from the raw shots of tools/ui/xf_sheets.js.
    python3 tools/ui/xf_sheets.py <rawDir> <sheetDir>
Writes <sheetDir>/maqueta_<room>.png (T off + the 5 states, 3 columns x 2 rows, the info line under each panel), maqueta_norm_<room>.png (the normalizer sheet), <example>_<cam>.png (the throne and the mocks),
export_<room>.png (the viewer's panel | the export drawn by an independent pinhole | the pixels that differ) and <sheetDir>/xf_summary.json (changed pixels vs T off per panel, export numbers)."""
import json, os, sys, textwrap
import numpy as np
from PIL import Image, ImageDraw, ImageFont

raw, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
meta = json.load(open(os.path.join(raw, 'meta.json')))
COLS = [('off', 'T off'), ('s1auto', 'sigma 1 · tilt = camera (≈ 2 vanishing points)'), ('s1t0', 'sigma 1 · theta 0° (1 vanishing point)'), ('s1t13', 'sigma 1 · theta 13° (≈ 1.5)'), ('s2auto', 'sigma 2 · tilt = camera'), ('m1auto', 'sigma -1 · tilt = camera (the perspective removed)')]
NORM = [('off', 'T off (checkbox off)'), ('cav0', 'normalizer cavalier, sigma 0 (T "off")'), ('loc0', 'normalizer cavalierLocal, sigma 0'), ('cav1', 'cavalier + sigma 1, tilt = camera'), ('loc1', 'cavalierLocal + sigma 1, tilt = camera')]
PW = 600


def font(sz):
    for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/dejavu/DejaVuSans.ttf'):
        if os.path.exists(p):
            return ImageFont.truetype(p, sz)
    return ImageFont.load_default()


def load(name):
    return Image.open(os.path.join(raw, name)).convert('RGB')


def sheet(title, panels, path, ncol=3):
    """panels: list of (heading, info, PIL image)"""
    ph = round(panels[0][2].height * PW / panels[0][2].width)
    rows = (len(panels) + ncol - 1) // ncol
    cell_h = ph + 22 + 52
    W = ncol * PW + (ncol + 1) * 12
    H = 38 + rows * (cell_h + 10)
    im = Image.new('RGB', (W, H), (24, 24, 28))
    d = ImageDraw.Draw(im)
    d.text((12, 10), title, fill=(235, 235, 235), font=font(15))
    for i, (head, info, p) in enumerate(panels):
        r, c = divmod(i, ncol)
        x, y = 12 + c * (PW + 12), 38 + r * (cell_h + 10)
        d.text((x, y), head, fill=(200, 200, 210), font=font(13))
        im.paste(p.resize((PW, ph), Image.LANCZOS), (x, y + 20))
        for k, line in enumerate(textwrap.wrap(info, 86)[:3]):
            d.text((x, y + 24 + ph + k * 15), line, fill=(150, 150, 165), font=font(11))
    im.save(path)


def pct(a, b):
    A, B = np.asarray(a).astype(int), np.asarray(b).astype(int)
    if A.shape != B.shape:
        return None
    dl = np.abs(A - B).max(axis=2)
    return {'pctDiffer': round(100 * float((dl > 0).mean()), 2), 'pctDifferBy24': round(100 * float((dl > 24).mean()), 2)}


summary = {'maqueta': {}, 'norm': {}, 'examples': {}, 'export': meta['export']}
for room, m in meta['maqueta'].items():
    panels, base = [], load(f'{room}_off.png')
    summary['maqueta'][room] = {}
    for k, label in COLS:
        im = load(f'{room}_{k}.png')
        panels.append((label, m['cols'][k], im))
        if k != 'off':
            summary['maqueta'][room][k] = pct(base, im)
    sheet(f'Maqueta 5F · room {room} · floor {m["floor"]} · hero cell ({m["hero"]["x"]}, {m["hero"]["y"]}) · Cam 6 · normalizer cavalier · same room, same point at the centre', panels, os.path.join(out, f'maqueta_{room}.png'))
for room, m in meta['norm'].items():
    panels = [(label, m[k], load(f'{room}_norm_{k}.png')) for k, label in NORM]
    base = panels[0][2]
    summary['norm'][room] = {k: pct(base, load(f'{room}_norm_{k}.png')) for k, _ in NORM[1:]}
    sheet(f'Maqueta 5F · room {room} · the normalizer of the base (planimetric proportions at the pivot under pitch 25): T "off" and sigma 1', panels, os.path.join(out, f'maqueta_norm_{room}.png'))
for ex, cams in meta['examples'].items():
    for c, cols in cams.items():
        panels, base = [], load(f'{ex}_{c}_off.png')
        summary['examples'].setdefault(ex, {})[c] = {}
        for k, label in COLS:
            if k not in cols:
                continue
            im = load(f'{ex}_{c}_{k}.png')
            panels.append((label, cols[k], im))
            if k != 'off':
                summary['examples'][ex][c][k] = pct(base, im)
        sheet(f'{ex} · {"Cam 3 (oblique 50)" if c == "oblique" else "Cam 6 (Stage)"} · identity normalizer · T acts on the data, the camera is unchanged', panels, os.path.join(out, f'{ex}_{c}.png'))
for room, m in meta['export'].items():
    a, b = load(f'{room}_exp_viewer.png'), load(f'{room}_exp_export.png')
    dl = np.abs(np.asarray(a).astype(int) - np.asarray(b).astype(int)).max(axis=2)
    dim = np.zeros(dl.shape + (3,), np.uint8) + 255
    dim[dl > 0] = (200, 200, 60)
    dim[dl > 24] = (220, 40, 40)
    panels = [('the viewer: M.paint through the composed camera (E.xf.cam)', m['info'], a), ('the EXPORT: the same polygons through E.xf.pipeline ALONE (P) drawn by an independent pinhole', f'{m["nPoly"]} polygons, worst vertex distance {m["worstPx"]:.2e} px', b),
              ('pixels that differ (yellow any, red > 24 levels)', f'{m["diffPx"]} of {m["total"]} pixels differ, {m["bigDiffPx"]} by more than 24 levels', Image.fromarray(dim))]
    sheet(f'EXPORT of T · Maqueta 5F room {room} · sigma 1, tilt = camera, cavalier normalizer, Cam 6 (inner) · the data in P is drawn by a camera that knows nothing about T', panels, os.path.join(out, f'export_{room}.png'))
json.dump(summary, open(os.path.join(out, 'xf_summary.json'), 'w'), indent=1)
print(json.dumps(summary['export']))
