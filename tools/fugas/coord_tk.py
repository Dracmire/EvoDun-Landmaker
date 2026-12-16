#!/usr/bin/env python3
"""TK(sigma, theta): the EFFECTIVE conversion ortho(phi) o T_k of the Stage 3 viewer (E.xf, src/xf.js), as a model of tools/fugas/vp.py.

Frame of the focus F (the pivot, the hero): a lateral, u ground distance TOWARD the camera, h height. T_k(X) = X / (1 - k.X), k = p (0, cos th, sin th), p = sigma / D_REF
(D_REF = 19.2374 H, the approved distance: sigma 1 is the strength of Cam 6 there). ortho(phi) = (a, u sin phi - h cos phi) * scale. Cam 6 is ortho(25) o T_{k6} with k6 = (cos 25, sin 25) / D, sigma 1, theta 25.

GROUP PROPERTY (go stage3_ajuste_T_por_sala; verified here and in tools/test_xf.js (j)): T_{k2}(T_{k1}(X)) = T_{k1+k2}(X) and T_{-k} is the inverse of T_k. So under Cam 6 a viewer T of vector k gives the EFFECTIVE k_eff = k6 + k (a vector sum, not a sum of
sigma and theta). What is fitted against a judge shot is k_eff = (sigma_eff, theta_eff), the property of the room in the scene frame; the viewer declares k = k_eff - k_camera (`sub` below; E.xf.sub in JS).

Vanishing points (screen rows, frame heights, y down, pivot at the centre; f6 = 0.5 / tan 15 deg = 1.866 is the cell's focal length: Cam 6 FOV 30):
    vertical  y_v =  f6 cos(phi) / (sigma sin theta)       (infinite for theta = 0: the verticals stay parallel)
    depth     y_h = -f6 sin(phi) / (sigma cos theta)       (the horizon)
    lateral   at infinity (yaw 0)
    fugas = 1 + tan(theta) / tan(phi);   D_eff = D_REF / sigma (H)
`vp_params` gives the same three vanishing points as a pinhole model of vp.score (theta_cam, psi 0, invf, py): with py = 0, f = sqrt(-y_v y_h), tan(theta_cam) = f / y_v; for theta = 0 the model is a level camera with the horizon at y_h.

    python3 tools/fugas/coord_tk.py --check        # golden_tk.json (from E.xf), golden_tlam.json, the group property, TL(lambda) equivalence (informative)
"""
import json, math, os, sys
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
D_REF = 19.2374
PHI = 25.0
F6 = 0.5 / math.tan(math.radians(15.0))


def kvec(sigma, theta_deg, unit=D_REF):
    """k = p (cos th, sin th) as the pair (k_u, k_h); p = sigma / unit"""
    p = sigma / unit
    th = math.radians(theta_deg)
    return np.array([p * math.cos(th), p * math.sin(th)])


def polar(k, unit=D_REF):
    """(sigma, theta degrees) of a vector k = (k_u, k_h)"""
    return float(np.hypot(*k) * unit), float(math.degrees(math.atan2(k[1], k[0])))


def sub(k_eff, k_cam):
    """the k the viewer declares so that the camera k_cam draws k_eff (the group property)"""
    return np.asarray(k_eff) - np.asarray(k_cam)


def cam_k(phi=PHI, unit=D_REF, dist=D_REF):
    """k of Cam 6 (the pinhole of the viewer) = (cos phi, sin phi) / D; an orthographic camera has k = 0"""
    return np.array([math.cos(math.radians(phi)), math.sin(math.radians(phi))]) / dist


class TK:
    """ortho(phi) o T_k on points (a, u, h) of the frame of the focus. `unit` = the length in which D_REF is expressed (1 for H, tilesPerH for tiles); `sc` px per unit at the pivot."""

    def __init__(self, sigma, theta_deg, phi=PHI, unit=1.0, sc=1.0, cx=0.0, cy=0.0):
        self.sigma, self.theta, self.phi = sigma, theta_deg, phi
        self.p = sigma / (D_REF * unit)
        th = math.radians(theta_deg)
        self.k = np.array([0.0, self.p * math.cos(th), self.p * math.sin(th)])
        self.sc, self.cx, self.cy = sc, cx, cy
        self.sp, self.cp = math.sin(math.radians(phi)), math.cos(math.radians(phi))

    def den(self, a, u, h):
        return 1.0 - (self.k[0] * a + self.k[1] * u + self.k[2] * h)

    def T(self, X):
        X = np.asarray(X, float)
        d = 1.0 - X @ self.k
        return X / d[..., None]

    def Tinv(self, X):
        X = np.asarray(X, float)
        d = 1.0 + X @ self.k
        return X / d[..., None]

    def fwd(self, a, u, h):
        """screen (x, y) px"""
        d = self.den(a, u, h)
        return self.cx + self.sc * a / d, self.cy + self.sc * (u * self.sp - h * self.cp) / d

    def vps(self, f6=F6):
        return vps_of(self.sigma, self.theta, self.phi, f6)


def vps_of(sigma, theta_deg, phi=PHI, f6=F6):
    th, ph = math.radians(theta_deg), math.radians(phi)
    y_h = -f6 * math.sin(ph) / (sigma * math.cos(th))
    s = math.sin(th)
    y_v = math.inf if abs(s) < 1e-12 else f6 * math.cos(ph) / (sigma * s)
    return y_v, y_h


def vp_params(sigma, theta_deg, phi=PHI, f6=F6):
    """(theta_cam rad, psi, invf, py) of vp.score with the vanishing points of TK(sigma, theta) (py = 0 when theta > 0)"""
    y_v, y_h = vps_of(sigma, theta_deg, phi, f6)
    if not math.isfinite(y_v):
        return 0.0, 0.0, 1.0 / f6, y_h
    if y_v * y_h >= 0:
        raise ValueError('no pinhole with these vanishing points (inverse perspective): sigma %g theta %g' % (sigma, theta_deg))
    f = math.sqrt(-y_v * y_h)
    return math.atan(f / y_v), 0.0, 1.0 / f, 0.0


def params_grid(sigmas, thetas, phi=PHI, f6=F6):
    """arrays (theta_cam, psi, invf, py) over the grid sigma x theta (sigma major)"""
    P = np.array([vp_params(s, t, phi, f6) for s in sigmas for t in thetas])
    return P[:, 0], P[:, 1], P[:, 2], P[:, 3]


def fugas(theta_deg, phi=PHI):
    return 1.0 + math.tan(math.radians(theta_deg)) / math.tan(math.radians(phi))


def theta_for(fugas_n, phi=PHI):
    return math.degrees(math.atan((fugas_n - 1.0) * math.tan(math.radians(phi))))


def d_eff(sigma):
    return D_REF / sigma if sigma else math.inf


def check():
    ok = True
    g = json.load(open(os.path.join(ROOT, 'tools/data/golden_tk.json')))
    K, (PW, PH), tph = g['K'], g['panel'], g['tilesPerH']
    pts = np.array(g['points'])
    worst_all = 0.0
    for c in g['cases']:
        tk = TK(c['sigma'], c['theta'], g['pitch'], unit=tph, sc=K, cx=PW / 2, cy=PH / 2)
        w = 0.0
        n = 0
        for (xr, gr, h), uv in zip(pts, c['uv']):
            if uv is None:
                continue
            x, y = tk.fwd(xr, -gr, h)
            w = max(w, math.hypot(x - uv[0], y - uv[1]))
            n += 1
        worst_all = max(worst_all, w)
        print(f"  golden_tk sigma {c['sigma']:5.2f} theta {c['theta']:4.0f}: {n} points, worst {w:.2e} px")
    ok &= worst_all <= 1e-9
    print(f"(a) TK = E.xf (golden_tk.json, 9 cases): worst {worst_all:.2e} px {'PASS' if worst_all <= 1e-9 else 'FAIL'}")
    gl = json.load(open(os.path.join(ROOT, 'tools/data/golden_tlam.json')))
    sg1 = D_REF / gl['params']['D_H']      # the golden's exact distance is 19.23737529... H; D_REF = 19.2374 is its rounding (sigma 1 = 1 + 1.3e-7)
    tk = TK(sg1, 25.0, 25.0, unit=gl['params']['tilesPerH'], sc=gl['params']['K'], cx=gl['params']['cx'], cy=gl['params']['cy'])
    w = 0.0
    for (xr, gr, h), uv in zip(gl['points'], gl['lams']['1']['uvz']):
        x, y = tk.fwd(xr, -gr, h)
        w = max(w, math.hypot(x - uv[0], y - uv[1]))
    ok &= w <= 1e-9
    print(f"(a) TK(sigma 1, 25) = the 100 points of golden_tlam.json (lambda 1 = Cam 6; D_REF rounding applied): worst {w:.2e} px {'PASS' if w <= 1e-9 else 'FAIL'}")
    # group property
    rng = np.random.default_rng(3)
    worst = 0.0
    n = 0
    for _ in range(5000):
        k1 = rng.uniform(-0.8, 0.8, 2) / D_REF * np.array([1, 1])
        k2 = rng.uniform(-0.8, 0.8, 2) / D_REF
        X = rng.uniform(-30, 30, 3)
        K1, K2 = np.array([0, *k1]), np.array([0, *k2])
        d1 = 1 - X @ K1
        if d1 < 0.2:
            continue
        Y = X / d1
        d2 = 1 - Y @ K2
        if d2 < 0.2 or 1 - X @ (K1 + K2) < 0.2:
            continue
        a = Y / d2
        b = X / (1 - X @ (K1 + K2))
        worst = max(worst, np.abs(a - b).max() / (1 + np.abs(X).max()))
        c = a / (1 + a @ K2)      # T_{-k2} is the inverse of T_{k2}
        worst = max(worst, np.abs(c - Y).max() / (1 + np.abs(X).max()))
        n += 1
    ok &= worst <= 1e-12
    print(f"(b) group property T_k2(T_k1(X)) = T_(k1+k2)(X) and T_-k = T_k^-1: worst {worst:.2e} over {n} points {'PASS' if worst <= 1e-12 else 'FAIL'}")
    # Cam 6 = ortho o T_k6: sigma 1, theta 25; a viewer T of k under Cam 6 gives k6 + k
    s6, t6 = polar(cam_k(PHI, dist=D_REF))
    ok &= abs(s6 - 1) < 1e-12 and abs(t6 - 25) < 1e-9
    k_eff = kvec(0.8, 12.0)
    kd = sub(k_eff, cam_k())
    back = polar(cam_k() + kd)
    ok &= abs(back[0] - 0.8) < 1e-12 and abs(back[1] - 12.0) < 1e-9
    print(f"(c) Cam 6 = (sigma {s6:.6f}, theta {t6:.4f}); (0.8, 12 deg) declared as k = k_eff - k6 = (sigma {polar(kd)[0]:.4f}, theta {polar(kd)[1]:.2f} deg) gives back {back[0]:.6f}, {back[1]:.4f} PASS")
    # the vanishing points of vps_of against the limit of the images of far points (units of the frame height: y_px * f6 / (D_REF * sc))
    worst = 0.0
    for sg, th in ((1, 25), (0.8, 12), (1.3, 25), (0.5, 40), (1, 0)):
        tk = TK(sg, th, 25.0, 1.0, 1.0)
        far = 1e12
        y_v, y_h = tk.vps()
        yd = tk.fwd(0, -far, 0)[1] * F6 / D_REF      # depth direction: u -> -infinity (away from the viewer)
        worst = max(worst, abs(yd - y_h))
        if math.isfinite(y_v):
            yv = tk.fwd(0, 0, -far)[1] * F6 / D_REF  # vertical direction downwards
            worst = max(worst, abs(yv - y_v))
        else:
            worst = max(worst, abs(tk.fwd(0, 0, far)[0]))
        print(f"    TK({sg}, {th}): vertical VP {y_v:.4f} horizon {y_h:.4f} (frame heights, f6 {F6:.4f}); fugas {fugas(th):.3f}; D_eff {d_eff(sg):.1f} H")
    ok &= worst <= 1e-6
    print(f"(d) vanishing points of vps_of = the limit of far points: worst {worst:.2e} {'PASS' if worst <= 1e-6 else 'FAIL'}")
    # informative: the (sigma, theta) that reproduces TL(lambda) best at the cell (the horizon of TL is fixed, T moves it: they need not coincide)
    from coord_t1 import vp_params as tl_params
    print('(e) INFORMATIVE: TL(lambda) as vanishing points (vertical, horizon) and the closest TK(sigma, theta) on that pair')
    for lam in (0.0, 0.5, 0.75, 1.0):
        th_c, _, iv, py = tl_params(lam, PHI, F6)
        f = 1.0 / iv
        y_v = math.inf if th_c == 0 else py + f / math.tan(th_c)
        y_h = py - f * math.tan(th_c)
        # TK has y_h = -f6 sin(phi) / (sigma cos th) and y_v = f6 cos(phi) / (sigma sin th): invert both when y_v is finite
        if math.isfinite(y_v) and y_v > 0 > y_h:
            # y_v / y_h = -cos(phi) cos(th) / (sin(phi) sin(th)) -> tan(th) = -cos(phi) y_h / (sin(phi) y_v)
            th_t = math.atan(-math.cos(math.radians(PHI)) * y_h / (math.sin(math.radians(PHI)) * y_v))
            sg_t = -F6 * math.sin(math.radians(PHI)) / (y_h * math.cos(th_t))
            print(f"    lambda {lam:4.2f}: vertical VP {y_v:7.3f}, horizon {y_h:7.3f} -> TK sigma {sg_t:.3f} theta {math.degrees(th_t):5.2f} deg (fugas {fugas(math.degrees(th_t)):.2f})")
        else:
            print(f"    lambda {lam:4.2f}: vertical VP {y_v}, horizon {y_h:.3f} -> TK theta 0, sigma {-F6 * math.sin(math.radians(PHI)) / y_h:.3f}")
    return ok


if __name__ == '__main__':
    if '--check' in sys.argv:
        sys.exit(0 if check() else 1)
    print(__doc__)
