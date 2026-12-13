"""Vanishing-point topology: fits camera models (N0..N3) to line segments.

Conventions: coordinates in image-height units H, origin at the centre, y down.
Three orthogonal world families: e_x (lateral), e_y (depth), e_z (vertical).
Models (the four mocks):
  N0  f = infinity (orthographic / axonometric): 3 parallel families; parameters (pitch, yaw).
  N1  1 vanishing point: level camera with lens shift (pitch 0, yaw 0): depth converges to the horizon py; V and L parallel.
  N2  2 vanishing points: free pitch, yaw 0, finite f (Cam 6): depth and vertical converge; lateral parallel.
  N3  3 vanishing points: free pitch, yaw and f.
  N2h (extra) 2 horizontal vanishing points: pitch 0, free yaw, free horizon; the vertical stays parallel.
Score E = fraction of segment length explained (quadratic kernel truncated at TAU degrees).
"""
import numpy as np, cv2

TAU = 2.5   # angular tolerance, degrees
WPOW = 1.0  # weight of each segment = length ** WPOW


def configure(tau=None, wpow=None):
    """Change the angular tolerance and the length weight (for the sensitivity runs)."""
    global TAU, WPOW
    if tau is not None:
        TAU = float(tau)
    if wpow is not None:
        WPOW = float(wpow)
DEG = np.pi / 180.0


def get_segments(gray, masks=(), minlen_frac=0.04):
    """gray: uint8 HxW. masks: list of polygons [(x,y),...] in px to exclude. Returns a dict of arrays in H units."""
    h, w = gray.shape
    lsd = cv2.createLineSegmentDetector(cv2.LSD_REFINE_ADV)
    lines = lsd.detect(gray)[0]
    if lines is None:
        return None
    L = (lines.reshape(-1, 4)).astype(float)
    ln = np.hypot(L[:, 2] - L[:, 0], L[:, 3] - L[:, 1])
    keep = ln >= minlen_frac * h
    L, ln = L[keep], ln[keep]
    if len(masks):
        mk = np.zeros((h, w), np.uint8)
        for poly in masks:
            cv2.fillPoly(mk, [np.array(poly, np.int32)], 1)
        ok = np.ones(len(L), bool)
        for i, s in enumerate(L):
            ts = np.linspace(0, 1, 9)
            xs = np.clip((s[0] + (s[2] - s[0]) * ts).astype(int), 0, w - 1)
            ys = np.clip((s[1] + (s[3] - s[1]) * ts).astype(int), 0, h - 1)
            if mk[ys, xs].mean() > 0.25:
                ok[i] = False
        L, ln = L[ok], ln[ok]
    return pack(L, ln, w, h)


def pack(L, ln, w, h):
    mx = ((L[:, 0] + L[:, 2]) / 2 - w / 2) / h
    my = ((L[:, 1] + L[:, 3]) / 2 - h / 2) / h
    ux = (L[:, 2] - L[:, 0]) / ln
    uy = (L[:, 3] - L[:, 1]) / ln
    return dict(m=np.stack([mx, my], 1), u=np.stack([ux, uy], 1), w=(ln / h) ** WPOW, len=ln / h, px=L, W=w, H=h)


def subset(seg, sel):
    return dict(m=seg['m'][sel], u=seg['u'][sel], w=seg['w'][sel], len=seg['len'][sel], px=seg['px'][sel], W=seg['W'], H=seg['H'])


def axes_cam(theta, psi):
    """theta,psi: arrays (B,) rad. Returns (B,3,3): directions of e_x,e_y,e_z in camera coordinates (x right, y down, z forward)."""
    ct, st, cp, sp = np.cos(theta), np.sin(theta), np.cos(psi), np.sin(psi)
    B = len(theta)
    d = np.zeros((B, 3, 3))
    d[:, 0, 0], d[:, 0, 1], d[:, 0, 2] = cp, -sp * st, sp * ct
    d[:, 1, 0], d[:, 1, 1], d[:, 1, 2] = -sp, -cp * st, cp * ct
    d[:, 2, 0], d[:, 2, 1], d[:, 2, 2] = 0.0, -ct, -st
    return d


def score(seg, theta, psi, invf, py, tau=None, return_assign=False):
    tau = TAU if tau is None else tau
    """Vectorised over B models. theta,psi,invf,py: arrays (B,). Returns E (B,) [and the optional assignment]."""
    theta, psi, invf, py = [np.atleast_1d(np.asarray(a, float)) for a in (theta, psi, invf, py)]
    B = len(theta)
    d = axes_cam(theta, psi)  # B,3,3
    m = seg['m']
    mx = m[None, None, :, 0]
    my = m[None, None, :, 1] - py[:, None, None]
    dx, dy, dz = d[:, :, 0:1], d[:, :, 1:2], d[:, :, 2:3]
    k = invf[:, None, None]
    px = dx - mx * dz * k
    pyv = dy - my * dz * k
    nrm = np.sqrt(px * px + pyv * pyv)
    ux, uy = seg['u'][None, None, :, 0], seg['u'][None, None, :, 1]
    s = np.abs(ux * pyv - uy * px) / np.maximum(nrm, 1e-12)
    s = np.where(nrm < 1e-6, 1.0, s)  # a family that projects to a point predicts no direction
    ang = np.degrees(np.arcsin(np.clip(s, 0, 1)))
    # segments almost on the vanishing point: px,py -> 0 ; already covered by nrm
    K = np.clip(1.0 - (ang / tau) ** 2, 0, 1)
    Kb = K.max(axis=1)  # B,n
    E = (Kb * seg['w'][None, :]).sum(1) / seg['w'].sum()
    if return_assign:
        return E, K.argmax(axis=1), Kb
    return E


def fov_grid(n=25, lo=6, hi=100):
    fov = np.exp(np.linspace(np.log(lo), np.log(hi), n))
    return fov, 1.0 / (0.5 / np.tan(np.radians(fov) / 2))  # invf in 1/H


def invf_of_fov(fov_deg):
    return np.tan(np.radians(fov_deg) / 2) / 0.5


def chunked(seg, thetas, psis, invfs, pys, chunk=1500):
    out = np.empty(len(thetas))
    for i in range(0, len(thetas), chunk):
        sl = slice(i, i + chunk)
        out[sl] = score(seg, thetas[sl], psis[sl], invfs[sl], pys[sl])
    return out


def grid(*axes):
    mesh = np.meshgrid(*axes, indexing='ij')
    return [m.ravel() for m in mesh]


from scipy.optimize import minimize

def _fov_of(logf):  # logf = log(invf)
    return np.degrees(2 * np.arctan(0.5 / (1.0 / np.exp(logf))))


def _refine(seg, x0, mk, bounds, step):
    """Nelder-Mead on -E. mk(x)->(theta,psi,invf,py)."""
    lo = np.array([b[0] for b in bounds]); hi = np.array([b[1] for b in bounds])
    def f(x):
        x = np.clip(x, lo, hi)
        t, p, iv, py = mk(x)
        return -score(seg, [t], [p], [iv], [py])[0]
    best = None
    for st in (step, step * 0.4):
        sim = np.vstack([x0] + [x0 + np.eye(len(x0))[k] * step[k] * (st is not step and 0.4 or 1.0) for k in range(len(x0))])
        r = minimize(f, x0, method='Nelder-Mead', options=dict(initial_simplex=sim, xatol=1e-3, fatol=1e-5, maxiter=400))
        x0 = np.clip(r.x, lo, hi)
        best = (-r.fun, x0.copy())
    return best


def fit_N0(seg):
    th, ps = grid(np.radians(np.arange(0, 90, 1.0)), np.radians(np.arange(-89, 90, 1.0)))
    E = chunked(seg, th, ps, np.zeros_like(th), np.zeros_like(th))
    i = E.argmax()
    return dict(E=E[i], theta=np.degrees(th[i]), psi=np.degrees(ps[i]), fov=0.0, py=0.0)


def fit_N1(seg):
    pys = np.arange(-4, 4.001, 0.01)
    z = np.zeros_like(pys)
    E = chunked(seg, z, z, np.ones_like(z), pys)
    i = E.argmax()
    return dict(E=E[i], theta=0.0, psi=0.0, fov=0.0, py=pys[i])


def _top_distinct(E, keys, k):
    order = np.argsort(-E)
    out, seen = [], set()
    for i in order[:400]:
        kk = tuple(keys[i])
        if kk in seen:
            continue
        seen.add(kk)
        out.append(i)
        if len(out) >= k:
            break
    return out


def fit_N2(seg, seeds=()):
    fov, invf = fov_grid(14, 8, 100)
    th, fi, py = grid(np.radians(np.arange(0, 86, 3.0)), invf, np.arange(-0.8, 0.81, 0.2))
    E = chunked(seg, th, np.zeros_like(th), fi, py)
    keys = np.stack([np.round(np.degrees(th) / 9), np.round(py / 0.4)], 1).astype(int)
    best = None
    starts = [np.array([th[i], np.log(fi[i]), py[i]]) for i in _top_distinct(E, keys, 5)]
    starts += [np.array([np.radians(s_['theta']) + 0.02, np.log(invf_of_fov(s_['fov'] if s_['fov'] > 0 else 40.0)), s_['py']]) for s_ in seeds]
    for x0 in starts:
        mk = lambda x: (x[0], 0.0, np.exp(x[1]), x[2])
        e, x = _refine(seg, x0, mk, [(0, np.radians(89)), (np.log(invf_of_fov(5)), np.log(invf_of_fov(115))), (-1.6, 1.6)],
                       np.array([np.radians(2.0), 0.15, 0.1]))
        if best is None or e > best['E']:
            best = dict(E=e, theta=np.degrees(x[0]), psi=0.0, fov=_fov_of(x[1]), py=x[2])
    return best


def fit_N3(seg, seeds=()):
    fov, invf = fov_grid(12, 8, 100)
    th, ps, fi, py = grid(np.radians(np.arange(0, 86, 5.0)), np.radians(np.arange(-70, 71, 5.0)), invf, np.arange(-0.6, 0.61, 0.3))
    E = chunked(seg, th, ps, fi, py)
    keys = np.stack([np.round(np.degrees(th) / 15), np.round(np.degrees(ps) / 15), np.round(py / 0.6)], 1).astype(int)
    best = None
    starts = [np.array([th[i], ps[i], np.log(fi[i]), py[i]]) for i in _top_distinct(E, keys, 8)]
    starts += [np.array([np.radians(s_['theta']) + 0.02, np.radians(s_['psi']) + 0.02, np.log(invf_of_fov(s_['fov'] if s_['fov'] > 0 else 40.0)), s_['py']]) for s_ in seeds]
    for x0 in starts:
        mk = lambda x: (x[0], x[1], np.exp(x[2]), x[3])
        e, x = _refine(seg, x0, mk, [(0, np.radians(89)), (-np.radians(89), np.radians(89)),
                                      (np.log(invf_of_fov(5)), np.log(invf_of_fov(115))), (-1.6, 1.6)],
                       np.array([np.radians(2.5), np.radians(2.5), 0.15, 0.1]))
        if best is None or e > best['E']:
            best = dict(E=e, theta=np.degrees(x[0]), psi=np.degrees(x[1]), fov=_fov_of(x[2]), py=x[3])
    return best


def fit_N2h(seg):
    fov, invf = fov_grid(10, 8, 100)
    ps, fi, py = grid(np.radians(np.arange(-80, 81, 4.0)), invf, np.arange(-3, 3.001, 0.25))
    E = chunked(seg, np.zeros_like(ps), ps, fi, py)
    keys = np.stack([np.round(np.degrees(ps) / 12), np.round(py / 0.75)], 1).astype(int)
    best = None
    for i in _top_distinct(E, keys, 4):
        x0 = np.array([ps[i], np.log(fi[i]), py[i]])
        mk = lambda x: (0.0, x[0], np.exp(x[1]), x[2])
        e, x = _refine(seg, x0, mk, [(-np.radians(89), np.radians(89)), (np.log(invf_of_fov(5)), np.log(invf_of_fov(115))), (-4, 4)],
                       np.array([np.radians(3), 0.15, 0.2]))
        if best is None or e > best['E']:
            best = dict(E=e, theta=0.0, psi=np.degrees(x[0]), fov=_fov_of(x[1]), py=x[2])
    return best


def fit_all(seg):
    r = {}
    r['N0'] = fit_N0(seg)
    r['N1'] = fit_N1(seg)
    r['N2h'] = fit_N2h(seg)
    r['N2'] = fit_N2(seg, seeds=[r['N1']])
    r['N3'] = fit_N3(seg, seeds=[r['N2'], r['N2h']])
    if r['N2']['E'] < r['N1']['E']:
        r['N2'] = dict(r['N1'])
    if r['N3']['E'] < r['N2']['E']:
        r['N3'] = dict(r['N2'])
    return r


def level(res, eps=0.03):
    """Smallest N (0,1,2,3) whose E is within eps of the best of N0..N3. N2h is kept apart."""
    Es = {n: res[n]['E'] for n in ('N0', 'N1', 'N2', 'N3')}
    best = max(Es.values())
    for n in ('N0', 'N1', 'N2', 'N3'):
        if Es[n] >= best - eps:
            return int(n[1]), best


def vertical_lean(seg, exclude=None, max_lean=18.0, min_len=0.07, boot=200, seed=3):
    """Lean of the near-vertical edges as a function of x (robust Huber regression).

    Returns dict(n, slope, lo, hi, edge, xspan): slope in degrees per H (negative = converging downward,
    expected from a camera looking down), lo/hi the 95 % bootstrap interval, edge = lean at the image edge
    in degrees (slope * W/H / 2). `exclude`: boolean mask of segments not used (floor, or the ones the fit
    assigns to depth). None when fewer than 8 segments qualify.
    """
    u, m, L = seg['u'], seg['m'], seg['len']
    ang = np.degrees(np.arctan2(u[:, 0] * np.sign(u[:, 1] + 1e-12), np.abs(u[:, 1])))
    sel = (np.abs(ang) < max_lean) & (L >= min_len)
    if exclude is not None:
        sel &= ~exclude
    if sel.sum() < 8:
        return None
    x, a, w = m[sel, 0], ang[sel], L[sel]

    def fit(x, a, w):
        A = np.stack([x, np.ones_like(x)], 1)
        ww = w.copy()
        for _ in range(12):
            W = np.diag(ww)
            beta = np.linalg.lstsq(A.T @ W @ A, A.T @ W @ a, rcond=None)[0]
            r = a - A @ beta
            s = 1.4826 * np.median(np.abs(r)) + 0.3
            ww = w * np.minimum(1, 1.5 * s / np.maximum(np.abs(r), 1e-9))
        return beta

    b = fit(x, a, w)
    rng = np.random.default_rng(seed)
    bs = []
    for _ in range(boot):
        i = rng.integers(0, len(x), len(x))
        bs.append(fit(x[i], a[i], w[i])[0])
    lo, hi = np.percentile(bs, [2.5, 97.5])
    wh = seg['W'] / seg['H']
    return dict(n=int(sel.sum()), slope=float(b[0]), lo=float(lo), hi=float(hi),
                edge=float(b[0] * wh / 2), xspan=float(x.max() - x.min()))


def assign_families(seg, params, tau=None):
    """Family assigned to each segment by a model (params: theta, psi, fov, py; fov=0 => orthographic).
    Returns (family 0=lateral 1=depth 2=vertical, kernel K in 0..1)."""
    invf = 0.0 if params['fov'] == 0 else invf_of_fov(params['fov'])
    E, asg, Kb = score(seg, [np.radians(params['theta'])], [np.radians(params['psi'])], [invf], [params['py']],
                       tau=tau, return_assign=True)
    return asg[0], Kb[0]
