"""A1 (parallax per pixel + z-buffer + fx) ported from lib8.py of the Project (claude/codigo_A1_bordes_contraluz_29nov_p2.md), generalised to a
rectangular frame at NATIVE resolution (no 512x512 squash: the hero is already 32 px tall = the scale A1 was tuned for).
Differences against lib8 (all forced by the input, listed in the report):
  * input = the DAC mock room (A1in_room<id>.npz: rgb, prof_real, normal, ids) instead of R1.npz of a MiDaS shot; no 'crudo', no M0, no lib4-lib7.
  * opacity keys: K-means K=3 on u = 1/Z of the geometry pixels (M0 used K-means on MiDaS disparity), sorted by Z -> (1.0, 0.6, 0.1).
  * Kc = 24 px / max|u - uh| as in M0, but in native px (lib8: px of the 512 frame).
Everything else (SS=3, bilinear Z on continuous surfaces / nearest on discontinuities, z-buffer by u, Telea only for fine cracks, far_fill, fog, darkening,
AO at Z jumps, J + C edges, backlight in wide holes) is the same code."""
import numpy as np, cv2
from sklearn.cluster import KMeans

BACK = np.array([255, 236, 190], np.float32)
FOG = np.array([186, 196, 214], np.float32)
CROP = 26
SS = 3


class Room:
    def __init__(self, path, ss=SS, kc_px=24.0):
        z = np.load(path)
        pr = z['prof_real'].astype(np.float64); V = np.isfinite(pr); self.V = V
        Hh, Ww = pr.shape; self.Hh, self.Ww = Hh, Ww; self.ss = ss
        self.ids = z['ids']; self.hero = (self.ids == 7).astype(np.float32)
        self.Zh = float(z['Zh']); self.uh = 1.0 / self.Zh
        u = np.where(V, 1.0 / np.where(V, pr, 1), np.nan)
        self.Kc = kc_px / np.nanmax(np.abs(u - self.uh))
        self.zlo, self.zhi = float(np.nanpercentile(pr, 1)), float(np.nanpercentile(pr, 99))
        Z = np.where(V, pr, self.zhi); self.Z = Z                                   # empty exterior = farthest plane
        self.rgb = z['rgb'].astype(np.float32)
        nrm = z['normal'].astype(np.float32)
        # opacity keys: K-means K=3 on u of the geometry (not the hero), sorted by Z; near 100 %, middle 60 %, far 10 %
        geo = V & (self.ids != 7)
        ug = u[geo].reshape(-1, 1)
        sub = ug[np.random.RandomState(0).choice(len(ug), min(len(ug), 60000), replace=False)]
        km = KMeans(n_clusters=3, n_init=10, random_state=0).fit(sub)
        self.Z0 = np.sort(1.0 / km.cluster_centers_.ravel())
        self.opkeys = (self.Z0, np.array([1.0, 0.6, 0.1]))
        lz = np.log(Z); J = np.zeros((Hh, Ww), bool); Cc = np.zeros((Hh, Ww), bool)
        dxj = (np.abs(lz[:, 1:] - lz[:, :-1]) > 0.04) & V[:, 1:] & V[:, :-1]; dyj = (np.abs(lz[1:] - lz[:-1]) > 0.04) & V[1:] & V[:-1]
        near_x = np.where(lz[:, 1:] < lz[:, :-1], 1, 0); near_y = np.where(lz[1:] < lz[:-1], 1, 0)       # 1: the right / lower pixel is the near one
        J[:, 1:] |= dxj & (near_x == 1); J[:, :-1] |= dxj & (near_x == 0); J[1:] |= dyj & (near_y == 1); J[:-1] |= dyj & (near_y == 0)
        dxc = ((nrm[:, 1:] * nrm[:, :-1]).sum(-1) < 0.7) & V[:, 1:] & V[:, :-1]; dyc = ((nrm[1:] * nrm[:-1]).sum(-1) < 0.7) & V[1:] & V[:-1]
        Cc[:, 1:] |= dxc; Cc[:, :-1] |= dxc; Cc[1:] |= dyc; Cc[:-1] |= dyc
        k3 = np.ones((3, 3), np.uint8)
        self.J = cv2.dilate(J.astype(np.uint8), k3).astype(np.float32); self.Cc = cv2.dilate(Cc.astype(np.uint8), k3).astype(np.float32)
        h5 = cv2.dilate((self.hero > 0.5).astype(np.uint8), np.ones((7, 7), np.uint8)) > 0; self.J[h5] = 0; self.Cc[h5] = 0
        Dm = np.zeros((Hh, Ww), bool); dxv = (V[:, 1:] != V[:, :-1]) | dxj; dyv = (V[1:] != V[:-1]) | dyj
        Dm[:, 1:] |= dxv; Dm[:, :-1] |= dxv; Dm[1:] |= dyv; Dm[:-1] |= dyv
        Dm |= self.hero > 0.5                                                          # DEVIATION from lib8: hero pixels always take the nearest u (rigid billboard; without it the bilinear u leaked +-3 px of hero flag at its edge)
        self.Dm = cv2.dilate(Dm.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
        NH, NW = Hh * ss, Ww * ss; self.NH, self.NW = NH, NW
        self.C2 = cv2.resize(self.rgb, (NW, NH), interpolation=cv2.INTER_LINEAR).reshape(-1, 3)
        F = np.stack([self.hero, (~V).astype(np.float32), self.J, self.Cc], -1)
        self.F2 = np.repeat(np.repeat(F, ss, 0), ss, 1).reshape(-1, 4)
        Zw = Z.copy(); Zw[self.hero > 0.5] = self.Zh                                  # the hero is a billboard (constant Z)
        uimg = (1.0 / Zw).astype(np.float32); u_nn = np.repeat(np.repeat(uimg, ss, 0), ss, 1); u_bl = cv2.resize(uimg, (NW, NH), interpolation=cv2.INTER_LINEAR)
        dm2 = np.repeat(np.repeat(self.Dm, ss, 0), ss, 1); self.U2 = np.where(dm2, u_nn, u_bl).reshape(-1)
        yy, xx = np.mgrid[0:NH, 0:NW]; X2 = xx.reshape(-1).astype(np.float32); Y2 = yy.reshape(-1).astype(np.float32)
        order = np.argsort(self.U2, kind='stable')                                    # far -> near; repeated indices keep the last (the nearest)
        self.U2o = self.U2[order]; self.C2o = self.C2[order]; self.F2o = self.F2[order]; self.X2o = X2[order]; self.Y2o = Y2[order]
        self._cache = {}

    def warp(self, tx, ty):
        key = (round(tx, 4), round(ty, 4))
        if key in self._cache: return self._cache[key]
        ss, Hh, Ww, NH, NW = self.ss, self.Hh, self.Ww, self.NH, self.NW; k = -self.Kc * ss
        xd = np.rint(self.X2o + k * (self.U2o - self.uh) * tx).astype(np.int64); yd = np.rint(self.Y2o + k * (self.U2o - self.uh) * ty).astype(np.int64)
        ok = (xd >= 0) & (xd < NW) & (yd >= 0) & (yd < NH); idx = yd[ok] * NW + xd[ok]
        col = np.zeros((NH * NW, 3), np.float32); ub = np.zeros(NH * NW, np.float32); cv_ = np.zeros(NH * NW, np.float32); fb = np.zeros((NH * NW, 4), np.float32)
        col[idx] = self.C2o[ok]; ub[idx] = self.U2o[ok]; fb[idx] = self.F2o[ok]; cv_[idx] = 1.0
        col = col.reshape(NH, NW, 3); ub = ub.reshape(NH, NW); fb = fb.reshape(NH, NW, 4); cv_ = cv_.reshape(NH, NW)
        def ds(a): return a.reshape(Hh, ss, Ww, ss, *a.shape[2:]).mean((1, 3))
        cov = ds(cv_); cs = ds(col * cv_[..., None]) / np.maximum(cov, 1e-6)[..., None]
        u = ub.reshape(Hh, ss, Ww, ss).max((1, 3)); fl = ds(fb * cv_[..., None]) / np.maximum(cov, 1e-6)[..., None]
        hero, ext, jmp, crs = fl[..., 0], fl[..., 1], fl[..., 2], fl[..., 3]
        out = (cs, cov, u, hero, ext, jmp, crs); self._cache[key] = out
        if len(self._cache) > 6: self._cache.pop(next(iter(self._cache)))
        return out


def far_fill(u, vm, iters=60):
    uh_ = np.where(vm, 1e9, u).astype(np.float32); todo = vm.copy()
    for _ in range(iters):
        if not todo.any(): break
        e = cv2.erode(uh_, np.ones((3, 3), np.uint8)); upd = todo & (e < 1e8); uh_[upd] = e[upd]; todo &= ~upd
    uh_[todo] = u[~vm].min() if (~vm).any() else 1e-3
    return uh_


def fx(rm, tx, ty, dark_max=0.5, fog=0.5, light=0.0, core=1.0, ao=0.0, ao_s=10.0, bl=(8, 24), edges=False, kj=0.65, kc=0.45, efloor=0.35, nofx=False):
    cs, cov, u, hero, ext, jmp, crs = rm.warp(tx, ty); Hh, Ww = rm.Hh, rm.Ww
    vm = cov < 0.5
    hv = cv2.morphologyEx(vm.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)).astype(bool)     # real (wide) holes; fine cracks are only filled
    col = cs.copy()
    if vm.any():
        m8 = cv2.dilate(vm.astype(np.uint8) * 255, np.ones((3, 3), np.uint8)); col = cv2.inpaint(col.clip(0, 255).astype(np.uint8), m8, 3, cv2.INPAINT_TELEA).astype(np.float32)
    uf = far_fill(u, vm); Zf = 1.0 / np.maximum(uf, 1e-6)
    c = (slice(CROP, Hh - CROP), slice(CROP, Ww - CROP))
    if nofx: return col[c].clip(0, 255).astype(np.uint8), cov[c], hv[c]
    cs0 = col.copy()
    keys = rm.opkeys; op = np.interp(Zf, keys[0], keys[1]).astype(np.float32)
    d = np.clip((Zf - rm.zlo) / (rm.zhi - rm.zlo), 0, 1).astype(np.float32)
    if fog > 0:
        sg = 3.2 * d * fog; lv = [0.0, 0.4, 0.8, 1.2, 1.6, 2.0]; bl_ = [col] + [cv2.GaussianBlur(col, (0, 0), s) for s in lv[1:]]
        pos = np.clip(sg / 0.4, 0, len(lv) - 1 - 1e-4); i0 = np.floor(pos).astype(int); fr = (pos - i0)[..., None]; st = np.stack(bl_, 0)
        yy, xx = np.mgrid[0:Hh, 0:Ww]; col = st[i0, yy, xx] * (1 - fr) + st[np.minimum(i0 + 1, len(lv) - 1), yy, xx] * fr
        f = (0.42 * d ** 1.2 * fog)[..., None]; col = col * (1 - f) + FOG * f
    col = col * (1 - (op * (1 - dark_max) * (1 - np.clip(hero, 0, 1)))[..., None])
    wext = np.clip(ext, 0, 1)[..., None]; col = col * (1 - wext) + cs0 * wext                  # the empty exterior stays as it is
    if edges:
        w = np.clip(kj * np.clip(jmp, 0, 1) + kc * np.clip(crs, 0, 1), 0, 0.85) * (efloor + (1 - efloor) * op) * (1 - wext[..., 0])
        col = col * (1 - w)[..., None]
    out = col
    if ao > 0:                                                                                  # AO only from Z jumps: occluders nearer than the pixel by > 4 % (ln Z), by 3 % bands
        lz = np.log(Zf); lo, hi = lz.min(), lz.max(); nb = max(int((hi - lo) / 0.03) + 1, 2); A = np.zeros((Hh, Ww), np.float32)
        for j in range(nb):
            e0 = lo + j * 0.03; inb = (lz >= e0) & (lz < e0 + 0.03 + (1e-6 if j < nb - 1 else 1))
            if not inb.any(): continue
            occ = ((lz < e0 - 0.04)).astype(np.float32) * op
            if occ.any(): A[inb] = cv2.GaussianBlur(occ, (0, 0), ao_s)[inb]
        out = out * (1 - ao * np.clip(A, 0, 1))[..., None]
    opm = cv2.dilate(op * (~vm), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (13, 13)))
    Lm = hv.astype(np.float32) * np.maximum(opm, 0.1)
    Lm = cv2.GaussianBlur(Lm, (0, 0), 0.8)
    g = 0.55 * cv2.GaussianBlur(Lm, (0, 0), bl[0]) + 0.35 * cv2.GaussianBlur(Lm, (0, 0), bl[1])
    if light > 0:
        out = out * (1 - core * Lm[..., None]) + BACK * (core * Lm)[..., None]; out = out + g[..., None] * BACK * 0.8 * light
    return out[c].clip(0, 255).astype(np.uint8), cov[c], hv[c]
