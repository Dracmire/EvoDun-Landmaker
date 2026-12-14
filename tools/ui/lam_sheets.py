"""T_lambda sheets, second half (needs Pillow and numpy): composes the 3-panel sheet of each room from the raw shots of
tools/ui/lam_sheets.js and measures the difference between the checkbox OFF and ON.
    python3 tools/ui/lam_sheets.py <rawDir> <sheetDir>
Writes <sheetDir>/room<N>_sheet.png, <sheetDir>/diff_off_on.json and room<N>_diff_<boxOnOff|projectionOnly>.png (yellow = any change, red = change above 24 levels)."""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

raw, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
meta = json.load(open(os.path.join(raw, 'meta.json')))
ROOMS = [17, 20, 27, 6, 5]
TITLES = ['2D  ·  Stage 3, Cam 5 (Top 80)', '2.5D  ·  Stage 5, Cam 9 (no depth pass)', 'HD-2D prototype  ·  Stage 3, Cam 6 + T-lambda (Box)']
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
    m = meta['meta'][str(r)]
    panels = [load(f'room{r}_s3_cam5.png'), load(f'room{r}_s5_cam9.png'), load(f'room{r}_s3_cam6_on.png')]
    scaled = [p.resize((max(1, round(p.width * H / p.height)), H), Image.LANCZOS) for p in panels]
    W = sum(p.width for p in scaled) + 4 * 12
    sheet = Image.new('RGB', (W, H + 78), (24, 24, 28))
    d = ImageDraw.Draw(sheet)
    d.text((12, 8), f'Room {r}  ·  role {m["role"]}  ·  lambda {m["lam"]}  ·  hero tile ({meta["heroes"][str(r)]["x"]:.1f}, {meta["heroes"][str(r)]["y"]:.1f})  ·  same room, same hero tile', fill=(235, 235, 235), font=font(15))
    x = 12
    for t, p in zip(TITLES, scaled):
        d.text((x, 34), t, fill=(200, 200, 210), font=font(13))
        sheet.paste(p, (x, 58))
        x += p.width + 12
    sheet.save(os.path.join(out, f'room{r}_sheet.png'))

    # OFF vs ON of Cam 6 (same camera, same panel): (a) what ticking the box does (the share goes 0.14 -> 0.097 too), (b) the projection alone (OFF at the same 0.097 share)
    recs = {}
    for key, off in (('boxOnOff', f'room{r}_s3_cam6_off.png'), ('projectionOnly', f'room{r}_s3_cam6_off097.png')):
        a = np.asarray(load(off)).astype(int)
        b = np.asarray(load(f'room{r}_s3_cam6_on.png')).astype(int)
        delta = np.abs(a - b).max(axis=2)
        h, w = delta.shape
        any_ = delta > 0
        big = delta > 24
        ys, xs = np.nonzero(big)
        third = lambda arr, n, size: [int(((arr >= i * size / n) & (arr < (i + 1) * size / n)).sum()) for i in range(n)]
        by_rows = third(ys, 3, h) if len(ys) else [0, 0, 0]
        recs[key] = {
            'panel': [w, h], 'pctPixelsDiffer': round(100 * any_.mean(), 2), 'pctPixelsDifferByMoreThan24': round(100 * big.mean(), 2),
            'bboxOfBigDiff': [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())] if len(xs) else None,
            'bigDiffPctOfEachRowThird_top_mid_bottom': [round(100 * v / (w * h / 3), 1) for v in by_rows],
            'bigDiffPctOfEachColThird_left_mid_right': [round(100 * v / (w * h / 3), 1) for v in (third(xs, 3, w) if len(xs) else [0, 0, 0])],
        }
        im = np.zeros((h, w, 3), np.uint8) + 255
        im[any_] = (200, 200, 60)
        im[big] = (220, 40, 40)
        Image.fromarray(im).save(os.path.join(out, f'room{r}_diff_{key}.png'))
    diff[r] = {'lambda': m['lam'], 'role': m['role'], 'clamped': m['clamped'], **recs}
json.dump(diff, open(os.path.join(out, 'diff_off_on.json'), 'w'), indent=1)
for r, rec in diff.items():
    print(r, json.dumps(rec))
