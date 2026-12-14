#!/usr/bin/env python3
"""Render rooms of the frozen 5F maqueta under 0 / 1 / 2 vanishing points (fixed cameras, read-only).

Nothing is added to the scene: the cells (clase, altura, soporte) and the 44 pillars of data/proto_maqueta_5f.json are
drawn with the flat palette and the tile painter rules of src/s5/maqueta.js (floor / stair / wall / face, pillars as a
capital over a flared shaft); rails and every effect stay out, as in the viewer's maqueta view. The camera is the one of
tools/fugas/mocks/lib.js (`mkP`), in cells:

    N0  ortho   sx = K xr                      sy = -K (gr S + h C)
    N1  lens    s = D / (D + gr)               sx = K xr s      sy = K D (Hc - h) / (D + gr) - K Hc,  Hc = D tan(theta)
                (level camera + lens shift: the focal length f = K D and the horizon f tan(theta) are N2's, scale K at the pivot;
                 the mock's 'lens' used D sin(theta), 9 % lower)
    N2  pitch   d = gr C - h S, s = D / (D + d) sx = K xr s      sy = -K (gr S + h C) s

    N3  pitch + yaw   N2 after turning the world by yaw psi about the vertical through the pivot:
                      xr' = xr cos(psi) - gr sin(psi), gr' = xr sin(psi) + gr cos(psi) (the mock's `mkP` with yaw != 0)

xr = x - x0 (lateral), gr = y0 - y (ground depth, away from the camera), h = z - z0, pitch theta, D = camera distance in
hero heights (HERO_CELLS cells each), K = pixels per cell at the pivot (hero = HERO of the image height). yaw 0: the camera
is at the south (rows grow toward it), as the maqueta's own plan.

    python3 tools/fugas/maqueta_cam.py --maqueta /tmp/main-wt/data --out /tmp/vp/mq [--pitch 24 --dist 23]
"""
import argparse
import base64
import json
import math
import os
import zlib

import cv2
import numpy as np

from coord_t1 import T1, TL

HERO = 0.097          # hero height as a fraction of the image height (same as matrix.py)
HERO_CELLS = 4.0      # unidad_H_celdas of the maqueta
W, H = 1322, 745      # the size of the DQ3 judge shots
SS = 2                # supersampling
BG = (26, 22, 38)
PAL = {1: ((150, 136, 112), (112, 98, 84)), 2: ((172, 158, 130), (122, 106, 90)), 3: ((196, 178, 140), (140, 122, 98)),
       4: ((66, 60, 76), (128, 108, 100)), 5: ((92, 84, 100), (160, 136, 116))}
FRONT_TOP, FRONT_FOOT, LATERAL, TERR = 0.92, 0.30, 0.70, 0.15   # paint.js / V6 relief
PILLAR_H, FLARE, PB, CAP = 7.77, 0.35, 3.086 / 6, 6.0            # scene.js HYP / TALUD, maqueta.js


def load(path):
    d = json.load(open(os.path.join(path, 'proto_maqueta_5f.json')))
    e = json.load(open(os.path.join(path, 'proto_maqueta_5f_etiquetas.json')))
    M = {}
    for k, v in d['matrices'].items():
        M[k] = np.frombuffer(zlib.decompress(base64.b64decode(v['zb64'])), dtype=v['dtype']).reshape(v['shape']).copy()
    pa = e['pa_v2']
    pa = np.frombuffer(zlib.decompress(base64.b64decode(pa['zb64'])), dtype=pa['dtype']).reshape(pa['shape'])
    M['lab'] = np.where(pa >= 0, pa, M['own'])
    names = {g['id']: g['name'] for g in e['groups']}
    return d, M, names


def classes(M):
    """the painter's classes and heights, rule for rule as E.s5.maqueta.classes (cara = 'muro')"""
    k, alt, sup = M['clase'], M['altura'].astype(np.float64), M['soporte'].astype(np.float64)
    CL = np.zeros(k.shape, np.uint8)
    HT = np.full(k.shape, np.nan)
    BASE = np.full(k.shape, np.nan)
    ter = np.zeros(k.shape, np.uint8)
    f = k == 1
    CL[f] = np.where(alt[f] < -0.75, 1, 2)
    ter[f] = np.where(alt[f] < -0.75, 1, np.where(alt[f] < 3, 2, 3))
    HT[f] = alt[f]
    BASE[f] = alt[f]
    s = k == 2
    CL[s], ter[s], HT[s], BASE[s] = 3, 2, alt[s], alt[s]
    w = k == 3
    CL[w], HT[w], BASE[w] = 4, alt[w], sup[w]
    c = k == 4
    CL[c], HT[c], BASE[c] = 4, alt[c], alt[c] - 1
    return CL, HT, BASE, ter


class Cam:
    def __init__(self, model, pitch, dist_h, x0, y0, z0, yaw=0.0, lam=None):
        self.model, self.th = model, math.radians(pitch)
        self.ps = math.radians(yaw) if model == 'N3' else 0.0
        self.cpsi, self.spsi = math.cos(self.ps), math.sin(self.ps)
        self.S, self.C = math.sin(self.th), math.cos(self.th)
        self.K = HERO * H / HERO_CELLS * SS                  # px per cell at the pivot
        self.D = dist_h * HERO_CELLS                          # cells
        self.x0, self.y0, self.z0 = x0, y0, z0
        self.cx, self.cy = W * SS / 2, H * SS / 2
        # world column of the camera (the faces and the painter order depend on which side of it a tile is); = x0 at yaw 0
        self.xc = x0 - (self.D * self.C * self.spsi if model in ('N2', 'N3') else 0.0)
        # N1 is not a camera here: it is the change of coordinates T1 (tools/fugas/coord_t1.py), the only place with its formula
        self.t1 = T1(self.K, self.D, self.th, self.cx, self.cy) if model == 'N1' else None
        # NL = the dial between T1 (lam 0) and Cam 6 (lam 1): lam 0.5 is "1.5 vanishing points" (TL of tools/fugas/coord_t1.py)
        self.tl = TL(self.K, self.D, self.th, self.cx, self.cy, lam) if model == 'NL' else None

    def _rot(self, xr, gr):
        if not self.ps:
            return xr, gr
        return xr * self.cpsi - gr * self.spsi, xr * self.spsi + gr * self.cpsi

    def depth(self, x, y, z):
        """distance in front of the camera plane (cells); the painter skips what is not well in front of it"""
        xr, gr, h = x - self.x0, self.y0 - y, z - self.z0
        xr, gr = self._rot(xr, gr)
        if self.model == 'N0':
            return np.full_like(np.asarray(gr, float), 1e9)
        if self.model == 'N1':
            return self.t1.fwd(xr, gr, h)[2]
        if self.model == 'NL':
            return self.tl.fwd(xr, gr, h)[2]
        return self.D + gr * self.C - h * self.S

    def p(self, x, y, z):
        """world (col, row, height) -> (sx, sy); works on numpy arrays"""
        xr, gr, h = x - self.x0, self.y0 - y, z - self.z0
        xr, gr = self._rot(xr, gr)
        K, D, S, C = self.K, self.D, self.S, self.C
        if self.model == 'N0':
            return self.cx + K * xr, self.cy - K * (gr * S + h * C)
        if self.model == 'N1':
            u, v, _ = self.t1.fwd(xr, gr, h)
            return u, v
        if self.model == 'NL':
            u, v, _ = self.tl.fwd(xr, gr, h)
            return u, v
        d = gr * C - h * S
        s = D / (D + d)
        return self.cx + K * xr * s, self.cy - K * (gr * S + h * C) * s


def shade(c, k):
    return tuple(int(max(0, min(255, v * k))) for v in c)


def render(M, d, cam, room_ids=None, pillars=True):
    CL, HT, BASE, ter = classes(M)
    Hc_, Wc_ = CL.shape
    CL2, HT2 = CL, HT
    CL, HT, BASE, ter = CL.ravel(), HT.ravel(), BASE.ravel(), ter.ravel()
    img = np.empty((H * SS, W * SS, 3), np.uint8)
    img[:] = BG[::-1]                                          # cv2 is BGR

    def poly(pts, col):
        a = np.array([(int(round(x)), int(round(y))) for x, y in pts], np.int32)
        cv2.fillConvexPoly(img, a, col[::-1], lineType=cv2.LINE_AA)

    def edge(i, hh, c, nb):
        if np.isnan(nb):
            return BASE[i] if c == 4 else hh - 2.0
        return nb

    np.seterr(all='ignore')
    # cull: project the top corner and a point 12 cells below it
    ys, xs = np.mgrid[0:Hc_, 0:Wc_]
    ok = ~np.isnan(HT2)
    sx0, sy0 = cam.p(xs + 0.5, ys + 0.5, np.where(ok, HT2, 0))
    sx1, sy1 = cam.p(xs + 0.5, ys + 1.0, np.where(ok, HT2, 0) - 14)
    m = 80 * SS
    zd = np.minimum(cam.depth(xs, ys + 1, np.where(ok, HT2, 0) + 12), cam.depth(xs, ys, np.where(ok, HT2, 0) + 12))
    vis = ok & (zd > 0.12 * cam.D) & (np.maximum(sx0, sx1) > -m) & (np.minimum(sx0, sx1) < W * SS + m) & (np.maximum(sy0, sy1) > -m) & (np.minimum(sy0, sy1) < H * SS + m)
    order = []
    for y, x in zip(*np.where(vis)):
        order.append(((int(y), -abs(x + 0.5 - cam.xc)), 0, int(x), int(y)))
    if pillars:
        for q in d['pilares']:
            cxp, cyp, hw = q['col'], q['fila'], CAP / 2
            if float(cam.depth(cxp, cyp + hw, q['z_base'] + q['alto'])) <= 0.12 * cam.D:
                continue                                       # not well in front of the camera plane
            row = math.ceil(cyp + hw - 1e-9) - 1
            x0_, x1_ = math.floor(cxp - hw + 1e-9), math.ceil(cxp + hw - 1e-9) - 1
            lat = min(abs(x + 0.5 - cam.xc) for x in range(x0_, x1_ + 1))
            order.append(((row, -lat + 1e-3), 1, q, None))
    order.sort(key=lambda t: t[0])
    drawn = 0
    for key, kind, a, b in order:
        if kind == 0:
            x, y = a, b
            i = y * Wc_ + x
            hh, c = HT[i], int(CL[i])
            # tops
            if c in (1, 2):
                r = PAL[2][0]
                tone = 1 + TERR * (int(ter[i]) - 2)
                col = r if c == 2 and False else r
                chk = 0.94 + 0.06 * ((x + y) & 1)
                col = shade(r, tone * chk)
            elif c == 3:
                chk = 0.94 + 0.06 * ((x + y) & 1)
                col = shade(PAL[3][0], chk)
            else:
                col = PAL[4][0]
            P = [cam.p(x, y, hh), cam.p(x + 1, y, hh), cam.p(x + 1, y + 1, hh), cam.p(x, y + 1, hh)]
            poly(P, col)
            hs = edge(i, hh, c, HT[i + Wc_] if y + 1 < Hc_ else np.nan)
            west = x + 0.5 >= cam.xc
            if west:
                he = edge(i, hh, c, HT[i - 1] if x > 0 else np.nan)
            else:
                he = edge(i, hh, c, HT[i + 1] if x + 1 < Wc_ else np.nan)
            fc = PAL[c if c in PAL else 1][1]

            def band(face_pts, hi, lo, tone_k):
                # slices of <= 1 cell, tone from FRONT_TOP at the lip to FRONT_FOOT at the foot of the whole face
                n = max(1, int(math.ceil((hi - lo) / 1.0)))
                for j in range(n):
                    h1 = hi - (hi - lo) * j / n
                    h2 = hi - (hi - lo) * (j + 1) / n
                    t = ((j + 0.5) / n)
                    k = (FRONT_TOP - FRONT_FOOT * t) * tone_k
                    poly([face_pts(h1, 0), face_pts(h1, 1), face_pts(h2, 1), face_pts(h2, 0)], shade(fc, k))

            if hs < hh - 1e-6:
                band(lambda h, e: cam.p(x + e, y + 1, h), hh, hs, 1.0)
            if he < hh - 1e-6:
                xe = x if west else x + 1
                band(lambda h, e: cam.p(xe, y + e, h), hh, he, LATERAL)
            drawn += 1
        else:
            q = a
            top, zb = q['z_base'] + q['alto'], q['z_base']
            cxp, cyp, hw = q['col'], q['fila'], CAP / 2
            wat = lambda z: hw * (PB + (1 - PB) * max(0.0, 1 - ((top - z) / PILLAR_H) / FLARE) ** 2)
            n = max(2, int(math.ceil((top - zb) / 0.5)))
            left = cxp >= cam.xc
            for j in range(n):
                zt = top - (top - zb) * j / n
                zl = top - (top - zb) * (j + 1) / n
                wt, wl = wat(zt), wat(zl)
                t = (j + 0.5) / n
                k = FRONT_TOP - FRONT_FOOT * t
                poly([cam.p(cxp - wt, cyp + wt, zt), cam.p(cxp + wt, cyp + wt, zt), cam.p(cxp + wl, cyp + wl, zl), cam.p(cxp - wl, cyp + wl, zl)], shade(PAL[5][1], k))
                sgn = -1 if left else 1
                poly([cam.p(cxp + sgn * wt, cyp - wt, zt), cam.p(cxp + sgn * wt, cyp + wt, zt), cam.p(cxp + sgn * wl, cyp + wl, zl), cam.p(cxp + sgn * wl, cyp - wl, zl)], shade(PAL[5][1], k * LATERAL))
            poly([cam.p(cxp - hw, cyp - hw, top), cam.p(cxp + hw, cyp - hw, top), cam.p(cxp + hw, cyp + hw, top), cam.p(cxp - hw, cyp + hw, top)], PAL[5][0])
    out = cv2.resize(img, (W, H), interpolation=cv2.INTER_AREA)
    return out, drawn


def room_pivot(M, rid):
    """centre of the walkable cells of a room and its floor height (the modal one)"""
    m = (M['lab'] == rid) & (M['caminable'] > 0)
    ys, xs = np.where(m)
    z = M['altura'][m]
    vals, cnt = np.unique(z.round(3), return_counts=True)
    return float(xs.mean() + 0.5), float(ys.mean() + 0.5), float(vals[cnt.argmax()]), int(m.sum())


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--maqueta', default='/tmp/main-wt/data')
    ap.add_argument('--out', default='/tmp/vp/mq')
    ap.add_argument('--pitch', type=float, default=24.0)
    ap.add_argument('--dist', type=float, default=23.0)
    ap.add_argument('--rooms', default='16,24,0,3,5,10,11')
    ap.add_argument('--models', default='N0,N1,N2')
    ap.add_argument('--yaw', type=float, default=25.0, help='degrees, only for N3 (25 = the 3 vanishing point mock)')
    a = ap.parse_args()
    d, M, names = load(a.maqueta)
    os.makedirs(a.out, exist_ok=True)
    for rid in [int(s) for s in a.rooms.split(',')]:
        x0, y0, z0, n = room_pivot(M, rid)
        for model in a.models.split(','):
            cam = Cam(model, a.pitch, a.dist, x0, y0, z0, a.yaw)
            img, nd = render(M, d, cam)
            fn = os.path.join(a.out, f'{names[rid]}_{model}_p{a.pitch:g}_d{a.dist:g}' + (f'_y{a.yaw:g}' if model == 'N3' else '') + '.png')
            cv2.imwrite(fn, img)
            print(names[rid], model, 'pivot', round(x0, 1), round(y0, 1), z0, 'cells drawn', nd, '->', fn)


if __name__ == '__main__':
    main()
