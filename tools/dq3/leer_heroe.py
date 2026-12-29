"""STAGE 3 · CAMERA DQ3: reads the hero sprite in the 4F remake frames of docs/crystallizers/03-stage/refs/dq3/remake/najimi_f2/ (go stage3_camara_dq3 section 2).
For each frame the HAND-DECLARED input is one initial box around the hero (the leader: dark hair, violet / blue tunic; boxes below, in frame pixels);
the program does the rest: the background of the box is the median colour of the left and right margins of every row (the ground is roughly constant along a row),
a pixel belongs to the sprite when its colour distance to that background is over THR (PROV), the sprite is the largest 8-connected component, `s` = its height and `v0` = its bottom row,
both in px of the 779 x 438 frame (the frame is the image scaled by 779 / width: the width of every image is the full width of the video frame).
Then, with f = 989.1, CX = 389.5, CY = 219, beta = 22.02 deg and 1 H = 4 cells (the sprite is parallel to the screen):
   w0 = 4 f / s,  a = (v0 - 219) w0 / f,  Hc = a cos(beta) + w0 sin(beta),  Dc = -a sin(beta) + w0 cos(beta),  H = Hc / 4,  D = Dc / 4  (Hfijo = H); the median over the frames where the hero is whole.
Writes the numbers to stdout and, with --out, a json + the overlays (the overlays go to a folder OUTSIDE the repo: third-party images). python3 tools/dq3/leer_heroe.py [--out dir]"""
import sys, json, math, os, glob
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
REF = os.path.join(os.path.dirname(__file__), '../../docs/crystallizers/03-stage/refs/dq3/remake/najimi_f2')
F, CX, CY, BETA = 989.1, 389.5, 219.0, math.radians(22.02)
THR = 26.0   # PROV: colour distance (RGB, 0-255) to the row background
GAP = 3      # PROV: rows of gap allowed inside the sprite when its vertical run is taken
# frame -> (x0, y0, x1, y1) initial box around the hero, in px of the image; DECLARED BY HAND
BOX = {'0145': (335, 215, 372, 262), '0147': (343, 148, 380, 208), '0149': (320, 205, 355, 262), '0153': (336, 220, 372, 262),
       '0202': (333, 172, 368, 222), '0206': (320, 212, 352, 255), '0214': (315, 212, 349, 255)}
def read(name, box, out):
    f = glob.glob(os.path.join(REF, 'rv_f2_%s_*' % name))[0]; im = Image.open(f).convert('RGB'); a = np.asarray(im).astype(float); W = im.size[0]
    x0, y0, x1, y1 = box; sub = a[y0:y1, x0:x1]; m = 5
    bg = np.median(np.concatenate([sub[:, :m], sub[:, -m:]], axis=1), axis=1)          # [rows, 3]
    d = np.sqrt(((sub - bg[:, None, :]) ** 2).sum(2)); mask = d > THR
    mask = ndi.binary_closing(mask, iterations=1); lab, n = ndi.label(mask, structure=np.ones((3, 3)))
    if n == 0: return None
    # the column span: the contiguous run of columns (outside the margin columns) with the most mask pixels, columns with >= 3; then the sprite rows = the longest vertical run (gaps <= GAP) of rows with >= 2 mask pixels inside that span
    cc = mask.sum(0); cc[:m] = 0; cc[-m:] = 0; ok = cc >= 3; spans, cur = [], None
    for c in range(len(ok)):
        if ok[c]: cur = [c, c] if cur is None else [cur[0], c]
        elif cur is not None: spans.append(cur); cur = None
    if cur is not None: spans.append(cur)
    if not spans: return None
    sp = max(spans, key=lambda q: cc[q[0]:q[1] + 1].sum()); cl, cr = sp[0], sp[1] + 1; bs = int(mask[:, cl:cr].sum())
    rows = mask[:, cl:cr].sum(1) >= 2; runs, cur, gap = [], None, 0
    for r in range(len(rows)):
        if rows[r]:
            if cur is None: cur = [r, r]
            else: cur[1] = r
            gap = 0
        elif cur is not None:
            gap += 1
            if gap > GAP: runs.append(cur); cur = None
    if cur is not None: runs.append(cur)
    if not runs: return None
    run = max(runs, key=lambda q: q[1] - q[0]); ys = np.arange(run[0], run[1] + 1); xs = np.array([cl, cr - 1]); top, bot = y0 + run[0], y0 + run[1] + 1
    sc = 779.0 / W; s = (bot - top) * sc; v0 = bot * sc
    if out:
        o = np.asarray(im).copy(); o[top, x0 + xs.min():x0 + xs.max() + 1] = (255, 0, 0); o[bot - 1, x0 + xs.min():x0 + xs.max() + 1] = (255, 0, 0)
        o[top:bot, x0 + xs.min()] = (255, 0, 0); o[top:bot, x0 + xs.max()] = (255, 0, 0)
        c = Image.fromarray(o).crop((x0 - 20, y0 - 20, x1 + 20, y1 + 20)); c = c.resize((c.size[0] * 5, c.size[1] * 5), Image.NEAREST); os.makedirs(out, exist_ok=True); c.save(os.path.join(out, 'hero_%s.png' % name))
    return dict(frame=name, width=W, scale=sc, top=int(top), bottom=int(bot), px_h=int(bot - top), s=s, v0=v0, px=int(bs))
def hd(s, v0):
    w0 = 4 * F / s; a = (v0 - CY) * w0 / F; Hc = a * math.cos(BETA) + w0 * math.sin(BETA); Dc = -a * math.sin(BETA) + w0 * math.cos(BETA); return Hc / 4, Dc / 4
if __name__ == '__main__':
    out = sys.argv[sys.argv.index('--out') + 1] if '--out' in sys.argv else None
    rows = []
    for n, b in BOX.items():
        r = read(n, b, out)
        if r: r['H'], r['D'] = hd(r['s'], r['v0']); rows.append(r)
        print(n, 'NONE' if not r else 'W %d  px_h %2d  s %.2f  v0 %.2f  H %.3f  D %.3f' % (r['width'], r['px_h'], r['s'], r['v0'], r['H'], r['D']))
    ss = [r['s'] for r in rows]; med = lambda v: float(np.median(v))
    res = dict(frames=rows, s_median=med(ss), s_min=min(ss), s_max=max(ss), s_spread_pct=100 * (max(ss) - min(ss)) / med(ss), H=med([r['H'] for r in rows]), D=med([r['D'] for r in rows]), THR=THR, boxes=BOX)
    print('median s %.2f  spread %.1f %%  H %.3f  D %.3f' % (res['s_median'], res['s_spread_pct'], res['H'], res['D']))
    if out: json.dump(res, open(os.path.join(out, 'heroe.json'), 'w'), indent=1)
