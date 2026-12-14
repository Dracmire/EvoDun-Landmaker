#!/usr/bin/env python3
"""T1: ONE vanishing point as a change of coordinates (world -> screen u, v and depth w) with its exact inverse.

The frozen 5F maqueta stays as it is (read only). T1 is not a camera that looks at the scene and not an image trick: it is the
conversion that every element (floor, stairs, walls, pillars, and any sprite or prop that is placed later) goes through.

    world, in cells, relative to the pivot:  xr lateral, gr ground depth away from the viewer, h height
    w = D + gr                                   depth: it does NOT depend on h
    u = cx + K xr D / w                          does NOT depend on h: a vertical stays vertical on screen
    v = cy + K D (hc - h) / w - K hc             hc = D tan(theta)

Constants (same as the viewer's Cam 6 and as tools/fugas/maqueta_cam.py): K pixels per cell at the pivot (hero = HERO of the
image height), D cells, theta the pitch of the matching 2 vanishing point camera. The depth lines meet at the horizon
v = cy - K hc (f tan(theta) above the centre, f = D HERO frame heights), which is where Cam 6 puts its own horizon.
Inverse (exact):  gr = w - D,  xr = (u - cx) w / (K D),  h = hc - (v - cy + K hc) w / (K D).

    python3 tools/fugas/coord_t1.py --check [--maqueta /tmp/main-wt/data]
"""
import argparse
import math

import numpy as np


class T1:
    def __init__(self, K, D, theta, cx, cy):
        self.K, self.D, self.cx, self.cy = K, D, cx, cy
        self.hc = D * math.tan(theta)

    def fwd(self, xr, gr, h):
        w = self.D + gr
        u = self.cx + self.K * xr * self.D / w
        v = self.cy + self.K * self.D * (self.hc - h) / w - self.K * self.hc
        return u, v, w

    def inv(self, u, v, w):
        gr = w - self.D
        xr = (u - self.cx) * w / (self.K * self.D)
        h = self.hc - (v - self.cy + self.K * self.hc) * w / (self.K * self.D)
        return xr, gr, h

    def horizon(self):
        """screen row where the depth lines meet (gr -> infinity)"""
        return self.cy - self.K * self.hc


def check(maqueta, room='h24', pitch=25.0, dist=19.2374):
    import maqueta_cam as MC
    d, M, names = MC.load(maqueta)
    rid = [k for k, v in names.items() if v == room][0]
    x0, y0, z0, n = MC.room_pivot(M, rid)
    c1 = MC.Cam('N1', pitch, dist, x0, y0, z0)
    c2 = MC.Cam('N2', pitch, dist, x0, y0, z0)
    t = c1.t1
    rng = np.random.default_rng(1)
    xr, gr, h = rng.uniform(-40, 40, 20000), rng.uniform(-0.6 * t.D, 3 * t.D, 20000), rng.uniform(-6, 12, 20000)
    u, v, w = t.fwd(xr, gr, h)
    bx, by, bh = t.inv(u, v, w)
    print(f'T1 round trip over 20000 points: max error {max(abs(bx - xr).max(), abs(by - gr).max(), abs(bh - h).max()):.2e} cells')
    # every vertical edge of the maqueta: the 44 pillars (4 edges each) and the wall cells (4 corners each)
    CL, HT, BASE, ter = MC.classes(M)
    E = []
    for q in d['pilares']:
        for sx_ in (-1, 1):
            for sy_ in (-1, 1):
                E.append((q['col'] + sx_ * MC.CAP / 2, q['fila'] + sy_ * MC.CAP / 2, q['z_base'], q['z_base'] + q['alto']))
    ys, xs = np.where(CL == 4)
    for y, x in zip(ys, xs):
        for dx in (0, 1):
            for dy in (0, 1):
                E.append((x + dx, y + dy, BASE[y, x], HT[y, x]))
    E = np.array([e for e in E if not (np.isnan(e[2]) or np.isnan(e[3]))])
    print(f'{len(E)} vertical edges of the maqueta (pillars and wall cells), each from its foot to its top:')
    for name, cam in (('T1 (1 vanishing point)', c1), ('N2 (Cam 6, 2 vanishing points)', c2)):
        ub, _ = cam.p(E[:, 0], E[:, 1], E[:, 2])
        ut, _ = cam.p(E[:, 0], E[:, 1], E[:, 3])
        wb = cam.depth(E[:, 0], E[:, 1], E[:, 2])
        wt = cam.depth(E[:, 0], E[:, 1], E[:, 3])
        print(f'  {name}: horizontal shift top vs foot max {np.abs(ut - ub).max() / MC.SS:.3f} px; depth w top vs foot max {np.abs(wt - wb).max():.3f} cells')
    ho1 = t.horizon() / (MC.H * MC.SS)
    ho2 = (c2.cy - c2.K * c2.D * c2.S / c2.C) / (MC.H * MC.SS)
    print(f'horizon (frame heights from the top): T1 {ho1:.4f}  N2 {ho2:.4f}')


if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--check', action='store_true')
    ap.add_argument('--maqueta', default='/tmp/main-wt/data')
    a = ap.parse_args()
    if a.check:
        check(a.maqueta)
    else:
        ap.print_help()
