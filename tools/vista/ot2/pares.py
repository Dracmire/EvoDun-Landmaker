#!/usr/bin/env python3
"""OT2: ground values of a scene from pairs of shots (stage A of docs/crystallizers/03-stage/ot2_pares/GO.md).

Reads only. Imports the checker (replicar_ot2.py) and reuses its functions (grande, realce, fuga); it does not copy them.
Nothing is placed by hand: crop, interface, windows and starting points come from the data.
Where the automatic step does not resolve, the output says NO SE PUEDE and why.

Usage: python3 tools/vista/ot2/pares.py [--out DIR]        (stage A: pair dun_0052 -> dun_0069 and the two negative controls)
Needs numpy and opencv-python. Third-party images are read in place and only written to tools/ui/out/ot2_pares/ (ignored).

Model (GO section 2). u, v = column and row of the cropped shot; hy = horizon row; x = u - W/2, y = v - hy; p = x/y, q = 1/y.
From shot A to shot B:  q' = k q + dq,  p' = k p + dp.   It is T, used here ONLY to read the shots.
"""
import contextlib
import glob
import importlib.util
import io
import json
import os
import sys
import time

import cv2
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
REFS = os.path.join(REPO, 'docs', 'crystallizers', '03-stage', 'refs', 'oct2')
OUT = os.path.join(REPO, 'tools', 'ui', 'out', 'ot2_pares')
NODATA = 'NO SE PUEDE'


# --------------------------------------------------------------------------- the checker
def load_checker():
    """Import replicar_ot2.py (it runs on import: the hand-set run of 0052 -> 0069 is kept as the reference)."""
    spec = importlib.util.spec_from_file_location('replicar_ot2', os.path.join(HERE, 'replicar_ot2.py'))
    mod = importlib.util.module_from_spec(spec)
    old = sys.argv
    sys.argv = ['replicar_ot2.py', REFS]
    buf = io.StringIO()
    try:
        with contextlib.redirect_stdout(buf):
            spec.loader.exec_module(mod)
    finally:
        sys.argv = old
    return mod, buf.getvalue()


def shot(name):
    p = glob.glob(os.path.join(REFS, name + '*'))
    if len(p) != 1:
        raise SystemExit('shot not found or ambiguous: %s' % name)
    return p[0]


# --------------------------------------------------------------------------- step 1: crop and interface
def edge_trim(img):
    """Crop by uniform edge lines (black bars, a scroll bar): trims rows / columns whose profile is flat.
    Returns (x0, y0, x1, y1). A flat line = std along the line < 3 grey levels."""
    g = img.astype(np.float32)
    h, w = g.shape

    def flat_cols(order):
        n = 0
        for c in order:
            if g[:, c].std() < 3:
                n += 1
            else:
                break
        return n

    def flat_rows(order):
        n = 0
        for r in order:
            if g[r, :].std() < 3:
                n += 1
            else:
                break
        return n

    return (flat_cols(range(w)), flat_rows(range(h)), w - flat_cols(range(w - 1, -1, -1)),
            h - flat_rows(range(h - 1, -1, -1)))


def clean_group(files):
    """Frames of ONE source and size: interface = what stays in place across the shots (text, compass, emblem,
    scroll bar). Crop = the right-edge columns that are static and bright (browser scroll bar) plus uniform edges.
    Returns dict(crop, mask (full frame, 255 = interface), info)."""
    I = np.stack([cv2.imread(f, 0).astype(np.float32) for f in files])
    sd, med = I.std(0), np.median(I, 0)
    gx, gy = cv2.Sobel(med, cv2.CV_32F, 1, 0), cv2.Sobel(med, cv2.CV_32F, 0, 1)
    contrast = np.abs(gx) + np.abs(gy)
    stat = ((sd < 4) & (contrast > 60)).astype(np.uint8)            # static AND with structure
    # dark static things (emblem, translucent panels): static at a tighter bound and a visible gradient above the noise
    dark = ((sd < 2) & (contrast > 25)).astype(np.uint8)
    m = cv2.dilate(stat | dark, np.ones((7, 7), np.uint8))
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8))
    # right-edge scroll bar: contiguous columns from the edge that are static (sd small) and not dark
    h, w = med.shape
    n = 0
    for c in range(w - 1, -1, -1):
        if sd[:, c].mean() < 3 and med[:, c].mean() > 60:
            n += 1
        else:
            break
    if n:
        n += 1                                                       # the dark separator column next to the bar
    x0, y0, x1, y1 = edge_trim(med.astype(np.uint8))
    x1 = min(x1, w - n)
    return dict(crop=(x0, y0, x1, y1), mask=(m * 255).astype(np.uint8),
                info=dict(frames=len(files), size=[w, h], crop=[x0, y0, x1, y1], W=x1 - x0, H=y1 - y0,
                          interface_share=float(m[y0:y1, x0:x1].mean()), scrollbar_cols=n))


def prepare(path, clean=None, width=None):
    """Gray crop + interface mask (cropped) of one shot; resized to `width` when given."""
    g = cv2.imread(path, 0)
    if clean is not None:
        x0, y0, x1, y1 = clean['crop']
        mask = clean['mask'][y0:y1, x0:x1]
        note = 'crop and interface from the group of %d shots of the same source' % clean['info']['frames']
    else:
        x0, y0, x1, y1 = edge_trim(g)
        mask = np.zeros((y1 - y0, x1 - x0), np.uint8)
        note = 'one shot of its source: crop by uniform edges only, interface NOT detected'
    g = g[y0:y1, x0:x1]
    if width and g.shape[1] != width:
        s = width / g.shape[1]
        g = cv2.resize(g, (width, int(round(g.shape[0] * s))), interpolation=cv2.INTER_AREA)
        mask = cv2.resize(mask, (g.shape[1], g.shape[0]), interpolation=cv2.INTER_NEAREST)
    return dict(g=g, mask=mask, crop=[x0, y0, x1, y1], W=g.shape[1], H=g.shape[0], note=note)


# --------------------------------------------------------------------------- the homography
def ground_maps(Wa, hy, k, dp, dq, size_b):
    """For each pixel of B (cropped), where it comes from in A. Returns (u_a, v_a, valid)."""
    Wb, Hb = size_b
    u, v = np.meshgrid(np.arange(Wb, dtype=np.float32), np.arange(Hb, dtype=np.float32))
    yb = v - hy
    xb = u - Wb / 2.0
    with np.errstate(divide='ignore', invalid='ignore'):
        q = (1.0 / yb - dq) / k
        y = 1.0 / q
        x = (xb / yb - dp) / k * y
    ok = (yb > 2) & (q > 0) & np.isfinite(x) & np.isfinite(y)
    return (x + Wa / 2.0).astype(np.float32), (y + hy).astype(np.float32), ok


def local_ncc(a, b, w, sigma=6.0):
    """Weighted local normalised cross-correlation of two realce images."""
    bl = lambda t: cv2.GaussianBlur(t, (0, 0), sigma)
    sw = bl(w) + 1e-6
    ma, mb = bl(w * a) / sw, bl(w * b) / sw
    va = bl(w * a * a) / sw - ma * ma
    vb = bl(w * b * b) / sw - mb * mb
    cv = bl(w * a * b) / sw - ma * mb
    return cv / np.sqrt(np.maximum(va, 0) * np.maximum(vb, 0) + 1e-4)


class Pair:
    """Score of a ground homography between two prepared shots (`score`, `explain`)."""

    def __init__(self, chk, A, B):
        self.A, self.B = A, B
        self.ra = self._realce(chk, A['g'])
        self.rb = self._realce(chk, B['g'])
        self.ia = (A['mask'] > 0).astype(np.float32)
        self.ib = (B['mask'] > 0).astype(np.float32)

    @staticmethod
    def _realce(chk, g):
        """The checker's `realce` (it works at K x), brought back to the shot's own pixels."""
        r = chk.realce(g.astype(np.float32))
        return cv2.resize(r, (g.shape[1], g.shape[0]), interpolation=cv2.INTER_AREA)

    reg = None                      # optional region of B (float mask): the floor patch where SIFT found inliers

    def region(self, pts):
        if pts is None or len(pts) < 8:
            return None
        m = np.zeros((self.B['H'], self.B['W']), np.uint8)
        cv2.fillConvexPoly(m, cv2.convexHull(pts.astype(np.int32)), 255)
        return cv2.dilate(m, np.ones((21, 21), np.uint8)).astype(np.float32) / 255

    def explain(self, hy, k, dp, dq):
        A, B = self.A, self.B
        ua, va, ok = ground_maps(A['W'], hy, k, dp, dq, (B['W'], B['H']))
        wa = cv2.remap(self.ra, ua, va, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=0)
        inside = (ua >= 0) & (ua <= A['W'] - 1) & (va >= 0) & (va <= A['H'] - 1)
        ma = cv2.remap(self.ia, ua, va, cv2.INTER_NEAREST, borderMode=cv2.BORDER_CONSTANT, borderValue=1)
        w = (ok & inside & (ma < 0.5) & (self.ib < 0.5)).astype(np.float32)
        if self.reg is not None:
            w = w * self.reg
        if w.sum() < 300:
            return None
        ncc = local_ncc(wa, self.rb, w)
        n = float(w.sum())
        pos = np.maximum(0, ncc)
        sel = w > 0
        a, b = wa[sel], self.rb[sel]
        a, b = a - a.mean(), b - b.mean()
        return dict(score=float((w * pos).sum() / n), frac=float(((ncc > 0.5) & sel).sum() / n),
                    r_all=float((a * b).sum() / (np.sqrt((a * a).sum() * (b * b).sum()) + 1e-9)),
                    pixels=int(n), ncc=ncc, warped=wa, w=w)

    def score(self, hy, k, dp, dq):
        r = self.explain(hy, k, dp, dq)
        return -1.0 if r is None else r['score']


# --------------------------------------------------------------------------- step 2a: starting hypotheses (ground coordinates)
def ground_image(g, mask, hy, y0, s=1.5):
    """Rectify the floor of a shot into ground coordinates X = y0 x / y, Y = y0^2 / y (the shot -> a scale + a shift)."""
    h, w = g.shape
    ylo, yhi = 0.35 * y0, min(h - hy - 1.0, 2.2 * y0)
    if yhi <= ylo + 20:
        return None
    Ymin, Ymax = y0 * y0 / yhi, y0 * y0 / ylo
    Wo, Ho = int(2 * w / s), int((Ymax - Ymin) / s)
    i, j = np.meshgrid(np.arange(Wo, dtype=np.float32), np.arange(Ho, dtype=np.float32))
    X, Y = (i - Wo / 2.0) * s, Ymin + j * s
    y = y0 * y0 / Y
    x = X * y / y0
    u, v = (x + w / 2.0).astype(np.float32), (y + hy).astype(np.float32)
    img = cv2.remap(g, u, v, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=0)
    bad = cv2.remap(((mask > 0) * 255).astype(np.uint8), u, v, cv2.INTER_NEAREST, borderMode=cv2.BORDER_CONSTANT, borderValue=255)
    ins = cv2.remap(np.full(g.shape, 255, np.uint8), u, v, cv2.INTER_NEAREST, borderMode=cv2.BORDER_CONSTANT, borderValue=0)
    m = ((bad == 0) & (ins > 0)).astype(np.uint8) * 255
    m = cv2.erode(m, np.ones((9, 9), np.uint8))
    return dict(img=img, mask=m, Wo=Wo, Ymin=Ymin, s=s)


def sift_start(A, B, hys, log=print):
    """Ground-coordinate SIFT + RANSAC for every horizon candidate; all candidates kept."""
    sift = cv2.SIFT_create(nfeatures=1500, contrastThreshold=0.02)
    clahe = cv2.createCLAHE(clipLimit=3.0, tileGridSize=(8, 8))
    bf = cv2.BFMatcher()
    out = []
    for hy in hys:
        y0 = 0.72 * A['H'] - hy
        gA, gB = ground_image(A['g'], A['mask'], hy, y0), ground_image(B['g'], B['mask'], hy, y0)
        if gA is None or gB is None:
            continue
        ka, da = sift.detectAndCompute(clahe.apply(gA['img']), gA['mask'])
        kb, db = sift.detectAndCompute(clahe.apply(gB['img']), gB['mask'])
        if da is None or db is None or len(ka) < 8 or len(kb) < 8:
            continue
        ms = [m for m, n in (p for p in bf.knnMatch(da, db, k=2) if len(p) == 2) if m.distance < 0.8 * n.distance]
        if len(ms) < 6:
            out.append(dict(hy=float(hy), matches=len(ms), inliers=0))
            continue
        pa = np.float32([ka[m.queryIdx].pt for m in ms])
        pb = np.float32([kb[m.trainIdx].pt for m in ms])
        M, inl = cv2.estimateAffinePartial2D(pa, pb, method=cv2.RANSAC, ransacReprojThreshold=3.0)
        if M is None:
            out.append(dict(hy=float(hy), matches=len(ms), inliers=0))
            continue
        a, b, tx, ty = M[0, 0], M[1, 0], M[0, 2], M[1, 2]
        k = float(np.hypot(a, b))
        s, Wo, Y0 = gA['s'], gA['Wo'], gA['Ymin']
        rot = float(np.degrees(np.arctan2(b, a)))
        # X' = k X + y0 dp, Y' = k Y + y0^2 dq  (rotation ~ 0)
        dp = s * (tx + (a - 1) * Wo / 2.0) / y0
        dq = (Y0 * (1 - a) + s * ty) / (y0 * y0)
        ib = inl.ravel() > 0
        Xg, Yg = (pb[ib, 0] - gB['Wo'] / 2.0) * s, gB['Ymin'] + pb[ib, 1] * s
        yy = y0 * y0 / Yg
        pts = np.c_[Xg * yy / y0 + B['W'] / 2.0, yy + hy]
        out.append(dict(hy=float(hy), matches=len(ms), inliers=int(inl.sum()), k=k, dp=float(dp), dq=float(dq), rot_deg=rot,
                        ptsB=pts.astype(np.float32)))
    return out


# --------------------------------------------------------------------------- step 2b: refine
def refine(pair, h0, iters=400):
    """Coordinate descent on (hy, k, dp, dq) maximising the local-contrast correlation (the idea of `afinar`)."""
    p = np.array([h0['hy'], h0['k'], h0['dp'], h0['dq']], float)
    step = np.array([8.0, 0.04, 0.04, 1.2e-4])
    best = pair.score(*p)
    n = 0
    while step[0] > 0.5 and n < iters:
        moved = False
        for i in range(4):
            for sg in (1, -1):
                q = p.copy()
                q[i] += sg * step[i]
                if q[1] <= 0.3:
                    continue
                s = pair.score(*q)
                n += 1
                if s > best + 1e-5:
                    p, best, moved = q, s, True
        if not moved:
            step = step / 2
    return p, best, n


def solve_pair(chk, A, B, hys, log=print, top=6):
    t0 = time.time()
    pair = Pair(chk, A, B)
    starts = sift_start(A, B, hys, log)
    ok = sorted([s for s in starts if s.get('inliers', 0) >= 8], key=lambda s: -s['inliers'])
    # the SAME optimiser also starts from a neutral camera (k 1, no shift) at three horizons: it shows what a
    # "does not fit" looks like (GO step 6) and whether SIFT's starts are better than nothing. Marked in the output.
    neutral = [dict(hy=float(h), k=1.0, dp=0.0, dq=0.0, inliers=0, matches=0, rot_deg=0.0, neutral=True) for h in (-300, -150, -60)]
    # keep distinct starts: one per horizon bin of 40 px and per dp bin of 0.15
    keep, seen = [], []
    for s in ok:
        key = (round(s['hy'] / 40), round(s['dp'] / 0.15))
        if key in seen:
            continue
        seen.append(key)
        keep.append(s)
        if len(keep) >= top:
            break
    keep += neutral
    hyps, dropped = [], []
    for s in keep:
        pair.reg = pair.region(s.get('ptsB'))
        p, sc, n = refine(pair, s)
        r = pair.explain(*p)
        if r is None:                       # the refined horizon / camera leaves fewer than 300 valid pixels in the region
            dropped.append(dict(hy=s['hy'], inliers=s['inliers'], matches=s['matches']))
            continue
        hyps.append(dict(start=dict(hy=s['hy'], k=s['k'], dp=s['dp'], dq=s['dq'], inliers=s['inliers'], matches=s['matches'],
                                    rot_deg=s['rot_deg'], neutral=bool(s.get('neutral'))),
                         hy=float(p[0]), k=float(p[1]), dp=float(p[2]), dq=float(p[3]),
                         score=r['score'], frac_explained=r['frac'], r_all=r['r_all'], pixels=r['pixels'], evals=n,
                         region='hull of SIFT inliers + 10 px' if pair.reg is not None else 'whole frame below the horizon'))
    pair.reg = None
    hyps.sort(key=lambda h: -h['score'])
    for st in starts:
        st.pop('ptsB', None)
    return dict(dropped_starts=dropped, starts=starts, hypotheses=hyps, seconds=round(time.time() - t0, 1),
                sift_ok=[(s['hy'], s['inliers'], s['matches']) for s in ok[:10]]), pair


# --------------------------------------------------------------------------- step 3: horizon from the lines of the floor
BANDS = ((0.50, 1.00), (0.50, 0.80), (0.65, 0.92))      # fractions of H: three automatic bands over the lower part


def vanish(chk, g, mask, band=BANDS[0]):
    """`fuga` of the checker with windows placed over the lower part of the shot (no hand windows)."""
    h, w = g.shape
    xs = list(range(8, w - 48, 14))
    rows = list(range(int(band[0] * h), min(h - 32, int(band[1] * h)), 20))
    cover = (mask[int(band[0] * h):, :] > 0).mean(0) > 0.2
    spans, c = [], 0
    while c < w:                       # interface columns as spans for `tapar`
        if cover[c]:
            e = c
            while e < w and cover[e]:
                e += 1
            spans.append((c, e))
            c = e
        else:
            c += 1
    try:
        cx, hy, n = chk.fuga(g, xs, rows, tapar=spans)
        if not np.isfinite(hy):
            return dict(result=NODATA, why='non-finite fit')
        return dict(cx=float(cx), hy=float(hy), windows=int(n), band=list(band), rows=[rows[0], rows[-1], 20], spans=len(spans))
    except Exception as e:                                   # too few windows pass the quality gate
        return dict(result=NODATA, why='%s: %s' % (type(e).__name__, e))


# --------------------------------------------------------------------------- the sheet
def overlay(pair, h, path_label=''):
    r = pair.explain(h['hy'], h['k'], h['dp'], h['dq'])
    B = pair.B['g']
    ua, va, ok = ground_maps(pair.A['W'], h['hy'], h['k'], h['dp'], h['dq'], (pair.B['W'], pair.B['H']))
    wa = cv2.remap(pair.A['g'], ua, va, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=0)
    Bc = cv2.cvtColor(B, cv2.COLOR_GRAY2BGR).astype(np.float32)
    Ac = np.zeros_like(Bc)
    Ac[..., 2] = wa
    Ac[..., 1] = wa * 0.55
    Bm = np.zeros_like(Bc)
    Bm[..., 0] = B
    Bm[..., 1] = B * 0.7
    ov = np.clip(Ac * 1.6 + Bm * 1.6, 0, 255).astype(np.uint8)    # A warped in red/orange, B in blue/cyan: coincidence = white
    ov[:max(0, int(h['hy']))] = ov[:max(0, int(h['hy']))]
    hy = int(round(h['hy']))
    if 0 <= hy < ov.shape[0]:
        cv2.line(ov, (0, hy), (ov.shape[1] - 1, hy), (0, 255, 0), 1)
    heat = np.zeros_like(Bc)
    n = (np.clip(r['ncc'], 0, 1) * r['w'] * 255).astype(np.uint8)
    heat = cv2.applyColorMap(n, cv2.COLORMAP_VIRIDIS)
    txt = '%s hy %.1f k %.3f dp %.3f dq %.6f score %.3f r %.3f' % (path_label, h['hy'], h['k'], h['dp'], h['dq'], h['score'], h['r_all'])
    cv2.putText(ov, txt, (6, ov.shape[0] - 8), cv2.FONT_HERSHEY_SIMPLEX, 0.42, (255, 255, 255), 1, cv2.LINE_AA)
    return ov, heat


def main():
    out = OUT
    if '--out' in sys.argv:
        out = sys.argv[sys.argv.index('--out') + 1]
    os.makedirs(out, exist_ok=True)
    clock = {}
    t = time.time()
    chk, chk_out = load_checker()
    clock['import checker (runs the hand-set run)'] = round(time.time() - t, 1)

    # ---- step 1: clean the dungeon group (the 7 shots of one source)
    t = time.time()
    dun = sorted(glob.glob(os.path.join(REFS, 'oct2_dun_*.jpg')))
    grp = clean_group(dun)
    clock['step 1 clean'] = round(time.time() - t, 1)
    A = prepare(shot('oct2_dun_0052'), grp)
    B = prepare(shot('oct2_dun_0069'), grp)
    res = dict(stage='A', checker_stdout=chk_out.strip().splitlines(), clean=grp['info'],
               frames=dict(A=os.path.basename(shot('oct2_dun_0052')), B=os.path.basename(shot('oct2_dun_0069'))))
    # the checker's own (hand-set) numbers, read live from the imported module
    ref = {}
    for nm, (u, v, k) in chk.fina.items():
        M, dp, dq = chk.matriz(chk.SRC, (u, v), k)
        ref[nm] = dict(k=float(k), dp=float(dp), dq=float(dq), hy=float(chk.HY), W_origin=float(chk.CX) * 2)
    res['checker_reference'] = ref

    # ---- step 3: horizon of each shot from its floor lines
    t = time.time()
    res['vanish'] = {nm: [vanish(chk, sh['g'], sh['mask'], b) for b in BANDS] for nm, sh in (('0052', A), ('0069', B))}
    clock['step 3 vanishing lines'] = round(time.time() - t, 1)
    print('step 3', json.dumps(res['vanish']), flush=True)

    # ---- step 2: the pair
    t = time.time()
    hys = list(range(-460, -9, 20))
    pr, pair = solve_pair(chk, A, B, hys)
    # reference: the hand-set values of the checker scored by THIS objective, and refined from them (diagnostic only)
    chk_hyp = {}
    for nm, v in ref.items():
        r = pair.explain(v['hy'], v['k'], v['dp'], v['dq'])
        p0, sc0, n0 = refine(pair, dict(hy=v['hy'], k=v['k'], dp=v['dp'], dq=v['dq']))
        r2 = pair.explain(*p0)
        chk_hyp[nm] = dict(at_values=dict(score=r['score'], frac=r['frac'], r_all=r['r_all']) if r else NODATA,
                           refined=dict(hy=float(p0[0]), k=float(p0[1]), dp=float(p0[2]), dq=float(p0[3]), score=r2['score'],
                                        frac=r2['frac'], r_all=r2['r_all']))
    res['checker_values_scored_here'] = chk_hyp
    res['pair_0052_0069'] = dict(W=A['W'], H=A['H'], size_B=[B['W'], B['H']], **pr)
    clock['step 2 pair 0052-0069'] = round(time.time() - t, 1)
    for h in pr['hypotheses']:
        print('hyp hy %.1f k %.3f dp %.3f dq %.6f score %.3f frac %.2f r %.3f (SIFT %d/%d)' % (
            h['hy'], h['k'], h['dp'], h['dq'], h['score'], h['frac_explained'], h['r_all'], h['start']['inliers'], h['start']['matches']), flush=True)

    # sheet: A over B for the best two hypotheses
    panels = []
    for i, h in enumerate(pr['hypotheses'][:2]):
        ov, heat = overlay(pair, h, 'hyp%d' % (i + 1))
        panels.append(np.hstack([cv2.cvtColor(B['g'], cv2.COLOR_GRAY2BGR), ov, heat]))
    cv2.imwrite(os.path.join(out, 'hoja_A_par_0052_0069.png'), np.vstack(panels))

    # ---- step 6: negative controls (same code path; sizes brought to the width of the second shot)
    t = time.time()
    ctrl = {}
    cases = [('13_vs_v19', shot('oct2_13_night_street'), shot('oct2_v19_night_mesa')),
             ('dun0069_vs_02', shot('oct2_dun_0069'), shot('oct2_02_forest'))]
    crows = []
    for name, pa, pb in cases:
        if 'dun_0069' in pa:
            pa_ = prepare(pa, grp)                      # the dungeon shot keeps its cleaning
        else:
            pa_ = prepare(pa, None)
        pb_ = prepare(pb, None, width=pa_['W'])
        hys_c = list(range(int(-0.6 * pb_['W']), -9, 20))
        rr, pc = solve_pair(chk, pa_, pb_, hys_c)
        ctrl[name] = dict(A=os.path.basename(pa), B=os.path.basename(pb), W=pb_['W'], H_A=pa_['H'], H_B=pb_['H'],
                          notes=[pa_['note'], pb_['note']], **rr)
        print('control', name, [(round(h['hy']), round(h['k'], 3), round(h['score'], 3), round(h['r_all'], 3)) for h in rr['hypotheses']], flush=True)
        if rr['hypotheses']:
            ov, heat = overlay(pc, rr['hypotheses'][0], name)
            crows.append(np.hstack([cv2.cvtColor(pb_['g'], cv2.COLOR_GRAY2BGR), ov, heat]))
    res['controls'] = ctrl
    clock['step 6 controls'] = round(time.time() - t, 1)
    if crows:
        wmax = max(r.shape[1] for r in crows)
        crows = [np.pad(r, ((0, 0), (0, wmax - r.shape[1]), (0, 0))) for r in crows]
        cv2.imwrite(os.path.join(out, 'hoja_A_controles.png'), np.vstack(crows))
    res['seconds'] = clock
    with open(os.path.join(out, 'pares_A.json'), 'w') as f:
        json.dump(res, f, indent=1)
    print('clock', clock, flush=True)


def write_md(res, path):
    """RESULTADOS.md: numbers only (stage A). Degenerate vanishing fits (|hy| > 5000 px: the lines do not converge) -> NO SE PUEDE."""
    L = ['# OT2 pares: resultados de la etapa A', '',
         'Solo numeros. Generado por `tools/vista/ot2/pares.py` (hojas en `tools/ui/out/ot2_pares/`, no se versionan).',
         'Etapa A = pasos 1 a 3 en dun_0052 -> dun_0069 y el paso 6. Los pasos 4 (h y f/W por escena) y 5 (cierre) son de la etapa B: no corrieron.', '',
         '## Paso 1: recorte e interfaz (grupo de las 7 tomas dun_*)', '',
         '| tomas | tamano | recorte (x0,y0,x1,y1) | W x H usados | interfaz (parte del cuadro) | columnas de barra de scroll |', '|---|---|---|---|---|---|']
    c = res['clean']
    L.append('| %d | %s | %s | %d x %d | %.3f | %d |' % (c['frames'], 'x'.join(map(str, c['size'])), ','.join(map(str, c['crop'])),
                                                           c['W'], c['H'], c['interface_share'], c['scrollbar_cols']))
    L += ['', '## Paso 3: fuga de las lineas del suelo por toma (`fuga` del comprobador, ventanas automaticas en la parte baja)', '',
          '| toma | banda de filas (fraccion de H) | ventanas | fuga x | hy |', '|---|---|---|---|---|']
    for nm, rows in res['vanish'].items():
        for r in rows:
            if 'cx' not in r:
                L.append('| %s | - | - | - | %s (%s) |' % (nm, NODATA, r.get('why')))
            elif abs(r['hy']) > 5000:
                L.append('| %s | %s | %d | %.0f | %s (ajuste degenerado: hy = %.0f) |' % (nm, r['band'], r['windows'], r['cx'], NODATA, r['hy']))
            else:
                L.append('| %s | %s | %d | %.0f | %.0f |' % (nm, r['band'], r['windows'], r['cx'], r['hy']))
    L += ['', 'Comprobador, ventanas puestas a mano: 0052 (391, -99), 0069 (389, -101).', '',
          '## Paso 2: el par 0052 -> 0069', '',
          'Origen de cada fila: arranque SIFT en coordenadas de suelo (hy en rejilla de 20 px) o camara neutra (k 1, sin desplazamiento); afinado por correlacion local de contraste.',
          'Con region = casco de los inliers SIFT + 10 px (sesgada a favor: la region sale de lo que ya calza), o cuadro entero bajo el horizonte.', '',
          '| inliers/calces SIFT | origen hy -> hy | k | dp | dq | puntaje | parte explicada | r | region |', '|---|---|---|---|---|---|---|---|---|']
    for h in res['pair_0052_0069']['hypotheses']:
        st = h['start']
        L.append('| %d/%d | %s%.0f -> %.1f | %.3f | %.3f | %.6f | %.3f | %.2f | %.3f | %s |' % (
            st['inliers'], st['matches'], 'neutro ' if st.get('neutral') else '', st['hy'], h['hy'], h['k'], h['dp'], h['dq'],
            h['score'], h['frac_explained'], h['r_all'], h['region']))
    L += ['', 'Tabla del GO §4 (comprobador, entradas a mano, r sobre el medallon): central k 1,105 dp 0,114 dq 0,000622 r 0,803; derecho k 1,099 dp 0,874 dq 0,000638 r 0,716; hy -100.', '',
          'Los valores del comprobador puntuados con ESTE objetivo (cuadro entero bajo el horizonte):', '',
          '| medallon | k | dp | dq | puntaje | parte explicada | r |', '|---|---|---|---|---|---|---|']
    for nm, v in res['checker_values_scored_here'].items():
        a = v['at_values']; ref = res['checker_reference'][nm]
        L.append('| %s | %.3f | %.3f | %.6f | %.3f | %.2f | %.3f |' % (nm, ref['k'], ref['dp'], ref['dq'], a['score'], a['frac'], a['r_all']))
    L += ['', '## Paso 6: controles negativos (mismo codigo; anchos igualados al de la primera toma)', '',
          '| par | W x H (A / B) | arranques SIFT con >= 8 inliers | mejor puntaje | parte explicada | r | notas |', '|---|---|---|---|---|---|---|']
    for nm, c in res['controls'].items():
        best = max(c['hypotheses'], key=lambda h: h['score'])
        mx = max([s.get('inliers', 0) for s in c['starts']] or [0])
        L.append('| %s | %d x %d / %d x %d | %d (maximo de inliers en cualquier hy: %d) | %.3f | %.2f | %.3f | %s |' % (
            nm, c['W'], c['H_A'], c['W'], c['H_B'], sum(1 for s in c['starts'] if s.get('inliers', 0) >= 8), mx, best['score'],
            best['frac_explained'], best['r_all'], '; '.join(c['notes']) + '; arranques SIFT descartados (region < 300 px tras afinar): %d' % len(c['dropped_starts'])))
    L += ['', 'Par 0052 -> 0069 para comparar, mismo codigo (arranques SIFT descartados: %d): SIFT maximo %d inliers, arranque neutro: puntaje %.3f, r %.3f.' % (
        len(res['pair_0052_0069']['dropped_starts']), max(s.get('inliers', 0) for s in res['pair_0052_0069']['starts']),
        [h for h in res['pair_0052_0069']['hypotheses'] if h['start'].get('neutral')][0]['score'],
        [h for h in res['pair_0052_0069']['hypotheses'] if h['start'].get('neutral')][0]['r_all']), '',
          '## Tiempos (s)', '', ', '.join('%s %.1f' % kv for kv in res['seconds'].items())]
    open(path, 'w').write('\n'.join(L) + '\n')


if __name__ == '__main__':
    if '--md' in sys.argv:                      # python3 pares.py --md pares_A.json RESULTADOS.md
        i = sys.argv.index('--md')
        write_md(json.load(open(sys.argv[i + 1])), sys.argv[i + 2])
    else:
        main()
