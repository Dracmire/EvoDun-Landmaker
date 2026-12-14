#!/usr/bin/env python3
"""Golden numbers of T_lam for a JavaScript port: constants and projected points for a few lambdas, in the units of the viewer's Cam 6.

World point relative to the pivot, in tiles: xr lateral (right), gr ground depth AWAY from the viewer (the viewer's u toward the camera is -gr), h height.
Panel 1322 x 745, Cam 6 (pitch 25, FOV 30), heroFrac 0.097, 1 H = 4 tiles: K = 0.097 * 745 / 4 px per tile at the pivot, D = 19.2374 H = 76.9496 tiles.
For lam 1 the file also holds the projection of the viewer's own formula (makePersp, yaw 0, no zScale / vScale), and the script checks the two agree.

    python3 tools/fugas/golden_tlam.py --out <resultados>/golden_tlam.json
"""
import argparse, json, math, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from coord_t1 import TL

W, H, PITCH, FOV, HEROFRAC, TPH = 1322, 745, 25.0, 30.0, 0.097, 4.0
K = HEROFRAC * H / TPH
F0 = (H / 2) / math.tan(math.radians(FOV / 2))
D = F0 / K
CX, CY = W / 2, H / 2


def viewer_cam6(xr, gr, h):
    sp, cp = math.sin(math.radians(PITCH)), math.cos(math.radians(PITCH))
    a, u, hp = xr, -gr, h
    v, n = u * sp - hp * cp, u * cp + hp * sp
    k = D / max(D + 0 - n, 0.05 * D)
    return a * k * K + CX, v * k * K + CY


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', required=True)
    a = ap.parse_args()
    pts = []
    for xr in (-40.0, -12.5, 0.0, 7.0, 33.0):
        for gr in (-30.0, -8.0, 0.0, 9.0, 26.0):
            for h in (-1.5, 0.0, 6.0, 11.8):
                pts.append((xr, gr, h))
    lams = [0.0, 0.5, 0.75, 0.81, 1.0]
    out = dict(params=dict(panel=[W, H], pitch=PITCH, fov=FOV, heroFrac=HEROFRAC, tilesPerH=TPH, K=K, f0=F0, D_tiles=D, D_H=D / TPH, cx=CX, cy=CY,
                           note='K = px per tile at the pivot; f0 = (panelH/2)/tan(FOV/2) = K*D; the pivot projects to (cx, cy) for every lam'),
               points=pts, lams={})
    worst = 0.0
    for lam in lams:
        tl = TL(K, D, math.radians(PITCH), CX, CY, lam)
        rows = [list(map(float, tl.fwd(*p))) for p in pts]
        out['lams'][f'{lam:g}'] = dict(alpha=tl.alpha, f=tl.f, pp=tl.pp, b=tl.b, c=tl.c, uvz=rows)
    for p, r in zip(pts, out['lams']['1']['uvz']):
        u, v = viewer_cam6(*p)
        worst = max(worst, abs(u - r[0]), abs(v - r[1]))
    out['cam6_viewer_formula_uv'] = [list(viewer_cam6(*p)) for p in pts]
    out['check_lam1_vs_viewer_max_px'] = worst
    json.dump(out, open(a.out, 'w'), indent=0)
    print('puntos', len(pts), '| lam 1 contra la formula del visor, max', worst, 'px')
    for lam in lams:
        c = out['lams'][f'{lam:g}']
        print(f"lam {lam:4}: alpha {math.degrees(c['alpha']):6.3f} grados  f {c['f']:9.3f}  pp {c['pp']:9.3f}  b {c['b']:8.3f}  c {c['c']:8.3f}")
    assert worst < 1e-8, worst


if __name__ == '__main__':
    main()
