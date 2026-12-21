#!/usr/bin/env python3
"""STAGE 3 · VISTA DEL JUEZ (go stage3_vista_juez): the ESTIMATOR of the six numbers of a view.

Input: an image (a judge's shot or one of our renders) and, optionally, the box of the hero. Output: JSON with the six numbers, the method and the uncertainty of each.

  1 pitch        camera pitch (degrees), fitted to the line segments (LSD, tools/fugas/vp.py) with the centred-pinhole model N2c (see below)
  2 convergence  vertical field of view of the same fit (degrees): the weaker the convergence, the smaller the FOV
  3 lean         tilt of the verticals: the lean (degrees) of the near-vertical segments at the left / right edge of the frame, measured by the robust regression of
                 vp.vertical_lean (independent of the fit); `lean_pred` is what the fit of 1 + 2 implies. For a centred pinhole they are COUPLED (2 DOF, 3 numbers)
  4 hero_size    hero height / frame height (the box of the hero)
  5 feet         where the hero's feet fall: (x / frame width, y / frame height)
  6 stretch      depth stretch: the foreshortening of a known floor feature (a circle on the floor: the medallion / hexagram decal) divided by what the estimated camera implies
                 (the camera is applied to a floor circle at the place of the ellipse; the depth axis is scaled by s until the predicted axis ratio equals the measured one; s = 1 is a camera with
                 no stretch)

Model N2c = vp.py's N2 with the principal point at the centre (py = 0): the camera of Stage 3 (makePersp: the pan moves the camera over the ground, not the image). Yaw 0. 2 DOF (pitch, f):
the horizon vanishing point y = -f tan(pitch) and the nadir one y = f / tan(pitch), so the verticals' lean is NOT a third freedom. The free-py fit (N2 of vp.py, 3 DOF) is reported as a diagnostic.

Uncertainty: bootstrap (resampling the segments, `--boot` times, seed fixed) for 1-3; the box has none (the datum is the box); the ellipse by resampling its edge points.
No threshold of tolerance is chosen here; the numbers and their spread are reported.

  python3 tools/vista/estimar.py image.png [--hero x0,y0,x1,y1] [--out file.json] [--overlay file.png] [--boot 40] [--no-stretch]
"""
import argparse, json, os, sys
import numpy as np, cv2
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'fugas'))
import vp
from scipy.optimize import minimize

DEG = np.pi / 180.0
CORNER = 5.5              # a bootstrap fit below this pitch or FOV (deg) is on the lower bound (5 deg) of the search box
HOOKS = {}               # test-only mutations (tools/vista/test_vista.py): 'sign' (the pitch and the lean with the sign flipped), 'stretch' (the stretch ignored = 1), 'hero_width' (the hero measured against the frame WIDTH)
SAFE = (0.15, 0.85)      # an ellipse of the floor must have its centre in the central 70 % of the frame (title-safe: the HUD is outside it)
RATIO = (0.27, 0.88)     # and its axis ratio strictly inside the searched range (0.25-0.9)
# the rank of a candidate = detector score x plausibility of its implied stretch x border evidence, evidence = mean gradient on the ring / p99 of the image, capped at 1, under a square root (a weight, not a threshold)
GRID_TH = np.radians(np.arange(4, 76.1, 1.5))
GRID_FOV = np.exp(np.linspace(np.log(8), np.log(100), 30))


def autocrop(img):
    """Drop the uniform rows / columns at the border (the 2-3 px white frame of a screenshot): rows / columns whose pixels are all one value."""
    g = cv2.cvtColor(img[:, :, :3], cv2.COLOR_BGR2GRAY).astype(float)
    top, left, bot, right = 0, 0, g.shape[0], g.shape[1]
    while top < bot - 1 and g[top].std() < 1e-6: top += 1
    while bot > top + 1 and g[bot - 1].std() < 1e-6: bot -= 1
    while left < right - 1 and g[:, left].std() < 1e-6: left += 1
    while right > left + 1 and g[:, right - 1].std() < 1e-6: right -= 1
    return img[top:bot, left:right], (left, top)


def resample(seg, idx):
    return vp.subset(seg, idx)


# ---------------------------------------------------------------- the fit: centred pinhole (pitch, FOV)
def fit_centred(seg):
    """E over a grid of (pitch, FOV) with the principal point at the centre, then Nelder-Mead on -E. Returns dict(E, pitch, fov)."""
    T, F = np.meshgrid(GRID_TH, GRID_FOV, indexing='ij')
    invf = vp.invf_of_fov(F.ravel())
    E = vp.chunked(seg, T.ravel(), np.zeros(T.size), invf, np.zeros(T.size)).reshape(T.shape)
    order = np.dstack(np.unravel_index(np.argsort(-E.ravel()), E.shape))[0]
    starts, taken = [], []
    for i, j in order:   # the best distinct starts (a cell is distinct when it is 4 grid steps from the taken ones)
        if all(abs(i - a) + abs(j - b) > 4 for a, b in taken):
            taken.append((i, j)); starts.append((GRID_TH[i], np.log(vp.invf_of_fov(GRID_FOV[j]))))
        if len(starts) >= 3: break
    best = None
    for th0, lf0 in starts:
        def f(x):
            th, lf = x
            if not (0.05 < th < 1.5 and np.log(vp.invf_of_fov(5)) < lf < np.log(vp.invf_of_fov(115))): return 1.0
            return -vp.score(seg, [th], [0.0], [np.exp(lf)], [0.0])[0]
        r = minimize(f, [th0, lf0], method='Nelder-Mead', options=dict(xatol=1e-4, fatol=1e-7, initial_simplex=np.array([[th0, lf0], [th0 + 0.03, lf0], [th0, lf0 + 0.1]])))
        if best is None or -r.fun > best['E']:
            best = dict(E=float(-r.fun), pitch=float(np.degrees(r.x[0])), fov=float(vp._fov_of(r.x[1])))
    return best


def lean_pred(pitch, fov, W, H):
    """Lean (degrees) of a vertical line at the left / right edge of the frame, at the vertical centre, for the centred pinhole: its vanishing point is the nadir (0, f / tan(pitch)), f in H units."""
    f = 0.5 / np.tan(fov * DEG / 2)
    return float(np.degrees(np.arctan((W / H / 2) / (f / np.tan(pitch * DEG)))))


def lean_segments(seg, fit, min_len_long=0.08, max_lean=18.0):
    """The LONG near-vertical segments (the pillars) of the frame, one by one: position, length and the individual lean (deg, + = the vertical converges downward, the sign of `lean_measured`) next to what the centred pinhole
    of the fit predicts at that x. The same selection as vp.vertical_lean (|angle| < max_lean, not assigned to depth) with a longer minimum (min_len_long x H)."""
    asg, _ = vp.assign_families(seg, dict(theta=fit['pitch'], psi=0.0, fov=fit['fov'], py=0.0))
    u, m, L = seg['u'], seg['m'], seg['len']
    ang = np.degrees(np.arctan2(u[:, 0] * np.sign(u[:, 1] + 1e-12), np.abs(u[:, 1])))
    sel = (np.abs(ang) < max_lean) & (L >= min_len_long) & ~(asg == 1)
    f = 0.5 / np.tan(fit['fov'] * DEG / 2); W, H = seg['W'], seg['H']; rows = []
    for i in np.where(sel)[0]:
        rows.append(dict(x_px=float(m[i, 0] * H + W / 2), y_px=float(m[i, 1] * H + H / 2), len_px=float(L[i] * H), lean_deg=float(-ang[i]),
                         pred_deg=float(np.degrees(np.arctan(m[i, 0] / (f / np.tan(fit['pitch'] * DEG)))))))
        rows[-1]['res_deg'] = rows[-1]['lean_deg'] - rows[-1]['pred_deg']   # measured - the centred-pinhole prediction of THIS image at that x (the quantity the table's verticals row judges)
    rows.sort(key=lambda r: -r['len_px']); return rows


def lean_measured(seg, fit, min_len=0.045, boot=120):
    """The regression of the lean on x (vp.vertical_lean). INFORMATIVE only (the table judges the long edges and the derived lean): it depends on the minimum length (judge: 0.045 -> 0.16 deg, 0.06 -> 1.94, 0.08 -> None)
    because the many short stone-joint edges, mostly on one side of the frame, dominate it. `n_left` = how many of the selected segments lie left of the centre."""
    asg, _ = vp.assign_families(seg, dict(theta=fit['pitch'], psi=0.0, fov=fit['fov'], py=0.0))
    vl = vp.vertical_lean(seg, exclude=(asg == 1), boot=boot, min_len=min_len)
    if vl is None: return None
    u, m, L = seg['u'], seg['m'], seg['len']
    ang = np.degrees(np.arctan2(u[:, 0] * np.sign(u[:, 1] + 1e-12), np.abs(u[:, 1])))
    sel = (np.abs(ang) < 18.0) & (L >= min_len) & ~(asg == 1)
    return dict(edge=-vl['edge'], lo=-vl['hi'] * seg['W'] / seg['H'] / 2, hi=-vl['lo'] * seg['W'] / seg['H'] / 2, n=vl['n'], n_left=int((m[sel, 0] < 0).sum()), min_len=min_len)   # + = the verticals converge downward (a camera looking down)


# ---------------------------------------------------------------- the floor circle: the ellipse of the medallion
def ellipse_candidates(gray, avoid=None, a_range=(0.025, 0.10), ratio_range=(0.25, 0.9), step=3, scale=0.5, top=5, region=None):
    """Brute force over the AXIS-ALIGNED ellipses (cx, cy, a, b) (the yaw is 0: the axes of a floor circle are horizontal / vertical at the centre of the frame and nearly so away from it), on the image at `scale`.
    score = the share of 72 points of the ellipse that lie on an edge whose gradient points along the normal of the ellipse WITH THE SAME SIGN all along the ring (Canny edges, gradient direction in 24 signed bins, +-1 bin, dilated 1 px;
    the sign may be outward or inward, the better of the two counts): a ring of the floor is one edge of one polarity all around (a disc against the floor), while a bar or a stair tread makes two edges of opposite polarity and the
    paving none. Every ORIENTATION of the ring counts the same (weight 1 / points of its bin), so a flat ellipse hugging a straight line cannot win. The points under `avoid` (the hero's box) are left out. `region` = (x0, y0, x1, y1) px: only
    centres inside it (the loop's speed-up). Returns the `top` best distinct (score, cx, cy, a, b) in px of the full image."""
    H0, W0 = gray.shape
    g8 = cv2.resize(gray, None, fx=scale, fy=scale, interpolation=cv2.INTER_AREA) if scale != 1 else gray
    H, W = g8.shape
    gb = cv2.GaussianBlur(g8, (0, 0), 1.4)
    med = float(np.median(gb)); ed = cv2.Canny(gb, 0.5 * max(20, med * 0.5), max(40, med * 0.9))
    gxx, gyy = cv2.Sobel(gb.astype(np.float32), cv2.CV_32F, 1, 0, ksize=3), cv2.Sobel(gb.astype(np.float32), cv2.CV_32F, 0, 1, ksize=3)
    NB = 24
    bins = np.floor((np.arctan2(gyy, gxx) % (2 * np.pi)) / (2 * np.pi) * NB).astype(int) % NB   # the SIGNED direction of the gradient
    ker = np.ones((3, 3), np.uint8)
    sup = np.zeros((NB, H, W), bool)
    for k in range(NB):
        sup[k] = cv2.dilate(((bins == k) & (ed > 0)).astype(np.uint8), ker) > 0
    sup = sup | np.roll(sup, 1, axis=0) | np.roll(sup, -1, axis=0)
    phi = np.linspace(0, 2 * np.pi, 72, endpoint=False); cph, sph = np.cos(phi), np.sin(phi)
    out = []
    for a in np.arange(a_range[0] * W0 * scale, a_range[1] * W0 * scale, max(1.5, 0.004 * W0 * scale)):
        for rr in np.arange(ratio_range[0], ratio_range[1], 0.05):
            b = a * rr
            cxs = np.arange(a + 2, W - a - 2, step); cys = np.arange(b + 2, H - b - 2, step)
            if region is not None:
                cxs = cxs[(cxs >= region[0] * scale) & (cxs <= region[2] * scale)]; cys = cys[(cys >= region[1] * scale) & (cys <= region[3] * scale)]
                if len(cxs) == 0 or len(cys) == 0: continue
            CX, CY = np.meshgrid(cxs, cys); CX, CY = CX.ravel(), CY.ravel()
            X = CX[:, None] + a * cph[None, :]; Y = CY[:, None] + b * sph[None, :]
            xi, yi = np.clip(np.rint(X).astype(int), 0, W - 1), np.clip(np.rint(Y).astype(int), 0, H - 1)
            nx, ny = b * cph, a * sph                                                           # the OUTWARD normal of the ellipse at each point
            kout = np.floor((np.arctan2(ny, nx) % (2 * np.pi)) / (2 * np.pi) * NB).astype(int) % NB
            kin = (kout + NB // 2) % NB
            ins = np.zeros(X.shape, bool)
            if avoid is not None:
                x0, y0, x1, y1 = [v * scale for v in avoid]
                ins = (X >= x0) & (X <= x1) & (Y >= y0) & (Y <= y1)
            ok = ~ins
            nbk = np.bincount(kout % (NB // 2), minlength=NB // 2).astype(float); wpt = 1.0 / nbk[kout % (NB // 2)]   # every orientation of the ring counts the same
            den = (ok * wpt[None, :]).sum(1)
            h_out = sup[kout[None, :], yi, xi]; h_in = sup[kin[None, :], yi, xi]
            sc = np.where(den >= 0.5 * wpt.sum(), np.maximum((h_out & ok) @ wpt, (h_in & ok) @ wpt) / np.maximum(den, 1e-9), 0.0)
            k = int(np.argmax(sc)); out.append((float(sc[k]), float(CX[k] / scale), float(CY[k] / scale), float(a / scale), float(b / scale)))
    out.sort(reverse=True)
    res = []
    for r in out:
        if all(abs(r[1] - q[1]) > 0.5 * q[3] or abs(r[2] - q[2]) > 0.5 * q[4] for q in res): res.append(r)
        if len(res) >= top: break
    return res


def refine_ellipse(gray, e0, avoid=None, iters=4):
    """Sub-pixel fit of the ellipse: the candidate is refined `iters` times; each time the points of the ring are the gradient maxima along the normals of the CURRENT ellipse within +-max(3 px, 8 % of a) (a window too wide picks the
    other edge of a ring band), the weak quarter is dropped, cv2.fitEllipse fits the rest and the points far from the fit are dropped. Returns dict(cx, cy, a, b, angle, n, pts)."""
    sc, cx, cy, a, b = e0
    ang = 0.0
    H, W = gray.shape
    g = cv2.GaussianBlur(gray.astype(np.float32), (0, 0), 1.2)
    gx, gy = cv2.Sobel(g, cv2.CV_32F, 1, 0, ksize=3), cv2.Sobel(g, cv2.CV_32F, 0, 1, ksize=3)
    mag = cv2.GaussianBlur(np.hypot(gx, gy), (0, 0), 0.7)
    for it in range(iters):
        c_, s_ = np.cos(np.radians(ang)), np.sin(np.radians(ang))
        win = max(3.0, 0.08 * a)
        pts = []
        for p in np.linspace(0, 2 * np.pi, 120, endpoint=False):
            ex, ey = a * np.cos(p), b * np.sin(p)
            px, py = cx + ex * c_ - ey * s_, cy + ex * s_ + ey * c_
            nx0, ny0 = b * np.cos(p), a * np.sin(p); nx, ny = nx0 * c_ - ny0 * s_, nx0 * s_ + ny0 * c_; nn = np.hypot(nx, ny); nx, ny = nx / nn, ny / nn
            best, bt = -1.0, None
            for t in np.linspace(-win, win, int(4 * win) + 1):
                x, y = px + nx * t, py + ny * t
                xi, yi = int(round(x)), int(round(y))
                if 0 <= xi < W and 0 <= yi < H and mag[yi, xi] > best: best, bt = mag[yi, xi], (x, y)
            if bt is None: continue
            if avoid is not None and avoid[0] <= bt[0] <= avoid[2] and avoid[1] <= bt[1] <= avoid[3]: continue
            pts.append((bt[0], bt[1], best))
        if len(pts) < 12: return None
        P = np.array(pts)
        keep = P[:, 2] >= np.percentile(P[:, 2], 25)
        for _ in range(2):
            (ecx, ecy), (d1, d2), an = cv2.fitEllipse(P[keep][:, :2].astype(np.float32))
            cc, ss = np.cos(np.radians(an)), np.sin(np.radians(an))
            u = (P[:, 0] - ecx) * cc + (P[:, 1] - ecy) * ss; v = -(P[:, 0] - ecx) * ss + (P[:, 1] - ecy) * cc
            r = np.abs(np.hypot(u / (d1 / 2), v / (d2 / 2)) - 1)
            keep = (r < max(0.05, np.percentile(r, 70))) & (P[:, 2] >= np.percentile(P[:, 2], 25))
        (ecx, ecy), (d1, d2), an = cv2.fitEllipse(P[keep][:, :2].astype(np.float32))
        if d1 >= d2: A, B, an2 = d1 / 2, d2 / 2, an
        else: A, B, an2 = d2 / 2, d1 / 2, an + 90
        an2 = (an2 + 90) % 180 - 90
        cx, cy, a, b, ang = float(ecx), float(ecy), float(A), float(B), float(an2)
    return dict(cx=cx, cy=cy, a=a, b=b, angle=ang, n=int(keep.sum()), pts=P[keep][:, :2].tolist())


def predicted_ratio(pitch, fov, cx, cy, a, s, W, H):
    """Axis ratio (minor / major) of the floor circle seen at the image point (cx, cy) (px) with the semi-width `a` (px), by the camera (pitch, fov, centred), with the depth axis of the floor scaled by s (about the circle's centre).
    The circle is placed on the floor under the ray of (cx, cy) and its radius is set so that its projected width is 2a."""
    f = 0.5 / np.tan(fov * DEG / 2)           # in H units
    th = pitch * DEG
    ex = np.array([1.0, 0.0, 0.0]); ey = np.array([0.0, -np.sin(th), np.cos(th)]); ez = np.array([0.0, -np.cos(th), -np.sin(th)])   # = vp.axes_cam(theta, 0): lateral, depth, up (camera coords: x right, y down, z forward)
    def project(P):
        return np.array([f * P[0] / P[2], f * P[1] / P[2]])
    ray = np.array([(cx - W / 2) / H, (cy - H / 2) / H, f])
    # intersect the ray with the floor z_world = -1 (the camera 1 unit above): P = t * ray, P . ez = -1
    t = -1.0 / float(ray @ ez)
    if t <= 0: return float('nan')
    P0 = t * ray
    X0, Y0 = float(P0 @ ex), float(P0 @ ey)
    def pts(r):
        ph = np.linspace(0, 2 * np.pi, 180, endpoint=False)
        return np.array([project((X0 + r * np.cos(p)) * ex + (Y0 + s * r * np.sin(p)) * ey - 1.0 * ez) for p in ph])
    aH = a / H
    m = 0.05
    for _ in range(4):           # the projected half-width of the circle = aH: the width is almost linear in the radius (the circle is small against its distance), so a secant on r converges in 3-4 steps
        q = pts(m); w = (q[:, 0].max() - q[:, 0].min()) / 2
        m = m * aH / w
    q = pts(m)
    wid = (q[:, 0].max() - q[:, 0].min()); hei = (q[:, 1].max() - q[:, 1].min())
    return float(hei / wid)


def stretch_of(pitch, fov, ell, W, H):
    """The depth stretch s that makes the predicted axis ratio at the ellipse equal the measured one (b / a of the axis-aligned extent)."""
    meas = ell['b'] / ell['a']
    lo, hi = 0.15, 6.0
    r_lo, r_hi = predicted_ratio(pitch, fov, ell['cx'], ell['cy'], ell['a'], lo, W, H), predicted_ratio(pitch, fov, ell['cx'], ell['cy'], ell['a'], hi, W, H)
    if not (r_lo <= meas <= r_hi): return float('nan'), predicted_ratio(pitch, fov, ell['cx'], ell['cy'], ell['a'], 1.0, W, H)
    for _ in range(40):
        m = np.sqrt(lo * hi); r = predicted_ratio(pitch, fov, ell['cx'], ell['cy'], ell['a'], m, W, H)
        if r < meas: lo = m
        else: hi = m
    return float(np.sqrt(lo * hi)), predicted_ratio(pitch, fov, ell['cx'], ell['cy'], ell['a'], 1.0, W, H)


# ---------------------------------------------------------------- the estimator
def estimate(img, hero=None, boot=40, seed=0, stretch=True, overlay=None, ell_hint=None, minlen=0.03, masks_px=None, rows_px=None, ell_pin=None):
    """img: BGR(A). hero: (x0, y0, x1, y1) in px of the ORIGINAL image or None. Returns the dict of the six numbers.
    Second judge (OT2): `masks_px` = extra polygons (px of the ORIGINAL image) whose segments are not used (the other characters of the party, the blurred bands of a tilt-shift frame); `rows_px` = (y0, y1) px of the ORIGINAL image,
    the sharp band: the search of the floor circle looks only there. Both None (the default) = the estimator of PR #192, unchanged.
    Replica round 3: `ell_pin` = (cx, cy, tol) px of the crop: the floor circle is NOT chosen by rank but is the best-scoring candidate whose centre lies within `tol` px of (cx, cy) (the SAME object in the shot and in a render: the half disc of the yellow house's threshold);
    the plausibility prior is not applied to it; the rules of a floor decal (safe zone, ratio range) still are; none within `tol` = stretch None (`why`), the pin is never replaced by another object. None (the default) = unchanged."""
    img = img[:, :, :3]
    crop, (ox, oy) = autocrop(img)
    H, W = crop.shape[:2]
    gray = cv2.cvtColor(crop, cv2.COLOR_BGR2GRAY)
    hb = None
    masks = []
    if hero is not None:
        x0, y0, x1, y1 = hero[0] - ox, hero[1] - oy, hero[2] - ox, hero[3] - oy
        hb = (x0, y0, x1, y1)
        pad = 0.6 * (x1 - x0)
        masks = [[(x0 - pad, y0 - pad), (x1 + pad, y0 - pad), (x1 + pad, y1 + pad), (x0 - pad, y1 + pad)]]      # the hero and a margin: its edges are not the floor's
    for poly in (masks_px or []): masks.append([(px - ox, py - oy) for px, py in poly])
    seg = vp.get_segments(gray, masks, minlen_frac=minlen)
    n = len(seg['w'])
    fit = fit_centred(seg)
    fast = boot <= 0   # the loop's evaluations: no bootstrap, no free-py diagnostic, no lean regression (the numbers of the table are re-estimated in full at the end)
    free = vp.fit_N2(seg) if not fast else dict(E=float('nan'), theta=float('nan'), fov=float('nan'), py=float('nan'))
    rng = np.random.default_rng(seed)
    B = []
    for _ in range(boot):
        idx = rng.integers(0, n, n)
        B.append(fit_centred(resample(seg, idx)))
    if fast: B = [fit]
    Bp = np.array([[b['pitch'], b['fov']] for b in B])
    corner = (Bp[:, 0] < CORNER) | (Bp[:, 1] < CORNER)   # resamples whose fit sits on the lower bound of the search box (pitch = FOV = 5 deg): the second, degenerate branch of the score surface (README, "Judge's view": 1d)
    Bm = Bp[~corner] if (~corner).sum() >= 3 else Bp
    band = lambda v: dict(p05=float(np.percentile(v, 5)), p95=float(np.percentile(v, 95)))
    lm = lean_measured(seg, fit) if not fast else None
    lsweep = {('%.3f' % ml): lean_measured(seg, fit, ml) for ml in (0.045, 0.06, 0.08)} if not fast else None
    out = dict(frame=dict(w=W, h=H, crop_origin=[ox, oy]), segments=n, E=fit['E'], E_free_py=free['E'],
               model='N2c: centred pinhole (pitch, FOV), yaw 0, py = 0; fit = vp.score (tau 2.5 deg) maximised on a grid + Nelder-Mead',
               free_py=dict(pitch=free['theta'], fov=free['fov'], py=free['py'], E=free['E']))
    out['pitch'] = dict(value=fit['pitch'], sd=float(Bp[:, 0].std()), p05=float(np.percentile(Bp[:, 0], 5)), p95=float(np.percentile(Bp[:, 0], 95)), main_branch=dict(sd=float(Bm[:, 0].std()), **band(Bm[:, 0])), n_boot=len(B), n_corner=int(corner.sum()), unit='deg')
    out['convergence'] = dict(value=fit['fov'], sd=float(Bp[:, 1].std()), p05=float(np.percentile(Bp[:, 1], 5)), p95=float(np.percentile(Bp[:, 1], 95)), main_branch=dict(sd=float(Bm[:, 1].std()), **band(Bm[:, 1])), unit='deg (vertical FOV)',
                              scale_ratio=float(np.sin(np.radians(min(89, fit['pitch'] + fit['fov'] / 2))) / np.sin(np.radians(max(1, fit['pitch'] - fit['fov'] / 2)))))
    lp = [lean_pred(b['pitch'], b['fov'], W, H) for b in B]
    if fast: lp = [lp[0], lp[0]]
    out['lean'] = dict(value=lm['edge'] if lm else None, lo=lm['lo'] if lm else None, hi=lm['hi'] if lm else None, n=lm['n'] if lm else 0, n_left=lm['n_left'] if lm else 0, min_len_sweep=lsweep, unit='deg at the frame edge (+ = converge downward)',
                       pred=lean_pred(fit['pitch'], fit['fov'], W, H), pred_sd=float(np.std(lp)), coupled='the prediction of (pitch, FOV) for a centred pinhole: 2 DOF, not independent', long_segments=(lean_segments(seg, fit) if not fast else None))
    if hb is not None:
        out['hero_size'] = dict(value=(hb[3] - hb[1]) / H, p05=(hb[3] - hb[1] - 2) / H, p95=(hb[3] - hb[1] + 2) / H, unit='hero height / frame height; band = the box with each edge +-1 px (the resolution of a box, not a statistic)', box=[hb[0], hb[1], hb[2], hb[3]])
        out['feet'] = dict(x=(hb[0] + hb[2]) / 2 / W, y=hb[3] / H, x_band=[((hb[0] + hb[2]) / 2 - 1) / W, ((hb[0] + hb[2]) / 2 + 1) / W], y_band=[(hb[3] - 1) / H, (hb[3] + 1) / H], unit='fractions of the frame (x / width, y / height)')
        out['hero_vs_width'] = (hb[3] - hb[1]) / W   # (only for the mutation of the tests: the hero measured against the width)
    ell = None
    if stretch:
        gcand = gray
        # the candidates of the search are ranked by score x a plausibility of the stretch they imply under the fitted camera (log-normal around 1, sigma 0.4): a flat sliver or a wrong ring that no floor circle
        # of this camera could be gets down-weighted (declared prior, the only one of the estimator)
        gbl = cv2.GaussianBlur(gray.astype(np.float32), (0, 0), 1.2)
        magm = np.hypot(cv2.Sobel(gbl, cv2.CV_32F, 1, 0), cv2.Sobel(gbl, cv2.CV_32F, 0, 1)); p99 = float(np.percentile(magm, 99))
        def rank(cands):                         # each candidate is refined first (the grid of the search is coarse), then it must pass the RULES of a floor decal, then it is ranked
            out = []
            for q in cands:
                el = refine_ellipse(gray, q, avoid=hb)
                if el is None: continue
                P = np.array(el['pts']); ev = float(magm[np.clip(P[:, 1].astype(int), 0, H - 1), np.clip(P[:, 0].astype(int), 0, W - 1)].mean() / p99)
                sq, _ = stretch_of(fit['pitch'], fit['fov'], el, W, H)
                safe = SAFE[0] * W <= el['cx'] <= SAFE[1] * W and SAFE[0] * H <= el['cy'] <= SAFE[1] * H      # the HUD (minimap, watermark) lives in the margins of the frame
                inside = RATIO[0] < el['b'] / el['a'] < RATIO[1]                                               # an ellipse at the edge of the searched range is a degenerate one (a flat sliver on a line)
                w = np.exp(-np.log(sq) ** 2 / (2 * 0.4 ** 2)) if np.isfinite(sq) and sq > 0 else 0.0
                out.append((q[0] * w * np.sqrt(min(ev, 1.0)) * (1.0 if (safe and inside) else 0.0), q, sq, el, dict(evidence=ev, safe=bool(safe), inside=bool(inside))))
            out.sort(key=lambda t: -t[0]); return out
        region = None
        if ell_hint is not None:                 # the loop: search only around the ellipse of the previous evaluation (a speed-up; the numbers of the table are re-estimated with the full search)
            region = (ell_hint[0] - 0.22 * W, ell_hint[1] - 0.2 * H, ell_hint[0] + 0.22 * W, ell_hint[1] + 0.2 * H)
        if region is None and rows_px is not None: region = (0, rows_px[0] - oy, W, rows_px[1] - oy)
        if ell_pin is not None:                  # the pinned object: the refined candidate nearest to the pin (no prior on the stretch), within tol
            pcx, pcy, ptol = ell_pin[:3]; pa = ell_pin[3] if len(ell_pin) > 3 else None      # pa = the expected semi-axis a (px): the object, not any ring near it (0.6 - 1.6 x)
            region = (pcx - 1.6 * ptol, pcy - 1.2 * ptol, pcx + 1.6 * ptol, pcy + 1.2 * ptol)
            cands = []
            for q in ellipse_candidates(gray, avoid=hb, top=16, region=region):
                el = refine_ellipse(gray, q, avoid=hb)
                if el is None: continue
                d = float(np.hypot(el['cx'] - pcx, el['cy'] - pcy))
                P = np.array(el['pts']); ev = float(magm[np.clip(P[:, 1].astype(int), 0, H - 1), np.clip(P[:, 0].astype(int), 0, W - 1)].mean() / p99)
                sq, _ = stretch_of(fit['pitch'], fit['fov'], el, W, H)
                safe = SAFE[0] * W <= el['cx'] <= SAFE[1] * W and SAFE[0] * H <= el['cy'] <= SAFE[1] * H; inside = RATIO[0] < el['b'] / el['a'] < RATIO[1]
                ok = d <= ptol and safe and inside and (pa is None or 0.6 * pa <= el['a'] <= 1.6 * pa) and np.isfinite(sq) and sq > 0
                cands.append((q[0] * np.sqrt(min(ev, 1.0)) * (1.0 if ok else 0.0), q, sq, el, dict(evidence=ev, safe=bool(safe), inside=bool(inside), dist_to_pin=d)))
            cands.sort(key=lambda t: -t[0])
        else:
            cands = rank(ellipse_candidates(gray, avoid=hb, top=8, region=region))
        ell = cands[0][3] if cands and cands[0][0] > 0 else None
        res = [cands[0][1]] if cands else [(0,)]
        out['stretch_candidates'] = [dict(rank_score=float(c[0]), score=float(c[1][0]), cx=c[1][1], cy=c[1][2], a=c[1][3], b=c[1][4], implied_s=float(c[2]), **c[4]) for c in cands[:6]]
        if ell is not None:
            s, rp = stretch_of(fit['pitch'], fit['fov'], ell, W, H)
            # uncertainty: the pitch / FOV of the bootstrap
            sa = [stretch_of(b['pitch'], b['fov'], ell, W, H)[0] if not fast else s for b in B]
            ss = [x for x in sa if np.isfinite(x)]
            sm = [x for x, c in zip(sa, corner) if np.isfinite(x) and not c] or ss
            out['stretch'] = dict(value=s, sd=float(np.std(ss)) if ss else None, p05=float(np.percentile(ss, 5)) if ss else None, p95=float(np.percentile(ss, 95)) if ss else None, main_branch=dict(sd=float(np.std(sm)), **band(sm)) if sm else None, band_note='the camera uncertainty only (the bootstrap fits of pitch and FOV applied to the same measured ellipse)', measured_ratio=ell['b'] / ell['a'], implied_ratio=rp,
                                  ellipse=dict(cx=ell['cx'] / W, cy=ell['cy'] / H, a=ell['a'] / H, b=ell['b'] / H, angle=ell['angle'], n=ell['n'], score=res[0][0], cx_px=ell['cx'], cy_px=ell['cy'], a_px=ell['a'], b_px=ell['b']),
                                  unit='x (1 = the camera alone explains the foreshortening of the floor circle)')
        else:
            out['stretch'] = dict(value=None, why='no ellipse found' if ell_pin is None else 'no ellipse within %.0f px of the pin (%.1f, %.1f)' % (ell_pin[2], ell_pin[0], ell_pin[1]))
    if overlay:
        ov = crop.copy()
        for s_ in seg['px']:
            cv2.line(ov, (int(s_[0]), int(s_[1])), (int(s_[2]), int(s_[3])), (60, 230, 60), 1)
        if hb is not None: cv2.rectangle(ov, (int(hb[0]), int(hb[1])), (int(hb[2]), int(hb[3])), (255, 80, 255), 2)
        if ell is not None: cv2.ellipse(ov, (int(ell['cx']), int(ell['cy'])), (int(ell['a']), int(ell['b'])), ell['angle'], 0, 360, (0, 200, 255), 2)
        cv2.imwrite(overlay, ov)
    if HOOKS.get('sign'): out['pitch']['value'] = -out['pitch']['value']; out['lean']['pred'] = -out['lean']['pred']
    if HOOKS.get('stretch') and out['stretch'].get('value') is not None: out['stretch']['value'] = 1.0
    if HOOKS.get('hero_width') and 'hero_size' in out: out['hero_size']['value'] = out['hero_vs_width']
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('image'); ap.add_argument('--hero', default=None); ap.add_argument('--out', default=None); ap.add_argument('--overlay', default=None)
    ap.add_argument('--boot', type=int, default=40); ap.add_argument('--seed', type=int, default=0); ap.add_argument('--no-stretch', action='store_true')
    a = ap.parse_args()
    img = cv2.imread(a.image, cv2.IMREAD_UNCHANGED)
    hero = tuple(float(x) for x in a.hero.split(',')) if a.hero else None
    r = estimate(img, hero, boot=a.boot, seed=a.seed, stretch=not a.no_stretch, overlay=a.overlay)
    s = json.dumps(r, indent=1)
    if a.out: open(a.out, 'w').write(s)
    else: print(s)


if __name__ == '__main__':
    main()
