#!/usr/bin/env python3
"""STAGE 3 · RÉPLICA (go stage3_vista_replica), Y10: writes data/escena_y10.json, the greybox of the judge's terrace (DQ3 remake, Y10 shot), from pixels annotated on the shot
(tools/ui/out/vista_juez_y10/juez/juez_3f_Y10.png, read in place) through the camera the viewer reports for data/vista_replica_y10.json. Elements that the neutral room of the maqueta does not have and the shot does
(see the README of the go): the cobbled stone floor, the curb of the left edge and the grass hillside + sea beyond it, the carved round tower with its stepped base, the balustrade on a carved low wall, the tall carved wall
with its railing on the right, the back terrace, the hexagram plate with its central disc, three more characters. The HUD (minimap) and the watermark are not scene and are not built. ASSUME marks what the shot does not give.
  python3 tools/vista/escena_y10.py [--vista data/vista_replica_y10.json]"""
import argparse, json, math, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import escena_cam as C
ROOT = C.ROOT
HERO_CELL = (200.5, 200.5); W = H = 400
CROP = (3, 2)                                                                    # the estimator's crop of the 1323 x 742 frame
HERO_FEET = (642, 472)                                                           # feet of the hero box of tools/vista/tomas/juez_3f_Y10.json (x centre, y bottom)


def poly12(cx, cy, r, n=12): return [[cx + r * math.cos(2 * math.pi * k / n), cy + r * math.sin(2 * math.pi * k / n)] for k in range(n)]


def build(vista, out):
    r = C.cam_of(vista, 'replica_y10', 'Y10R', '1600x873'); cam = C.Cam(r['cam'])
    A = C.Author(cam, HERO_FEET, None, crop=CROP, hero_cell=HERO_CELL)
    fx, fy = cam.unp(r['hero']['feet'][0], r['hero']['feet'][1], 0); A.dx, A.dy = HERO_CELL[0] - fx, HERO_CELL[1] - fy
    solids = []; log = {}
    M = {'cobble': dict(c=[124, 122, 122], tex='cobble', s=1.15), 'curb': dict(c=[168, 160, 148], tex='blocks', s=1.6), 'grass': dict(c=[84, 150, 52], tex='grass'), 'sea': dict(c=[110, 160, 200], tex='water'),
         'carved': dict(c=[98, 96, 100], tex='blocks', s=1.0), 'carvedlt': dict(c=[132, 128, 124], tex='blocks', s=0.8), 'iron': dict(c=[60, 58, 62], tex='plain'), 'plate': dict(c=[104, 102, 100], tex='cobble', s=0.6),
         'star': dict(c=[58, 56, 58], tex='plain'), 'disc': dict(c=[132, 128, 118], tex='plain', noise=0.1), 'back': dict(c=[110, 108, 108], tex='cobble', s=1.4), 'dim': dict(c=[84, 84, 90], tex='blocks', s=1.6)}
    Xmin, Xmax = 20, 380
    # ---- terrace floor, curb, hillside and sea. The left edge of the terrace is a line parallel to y through the shot's curb line (rows 120 -> 720, x 558 -> 375)
    xe = A.X(468, 420, 0.0)                                                      # the edge at row 420 (the curb's inner side)
    xc = A.X(432, 420, 0.0)                                                      # its outer side (the curb strip is ~36 px wide at that row)
    solids.append(dict(kind='plane', poly=[[xe, 20], [Xmax, 20], [Xmax, 380], [xe, 380]], z=0.0, mat='cobble'))
    solids.append(dict(kind='prism', poly=[[xc, 20], [xe, 20], [xe, 380], [xc, 380]], z0=-0.6, z1=0.0, side='curb', top='curb'))
    z_g, z_s = -9.0, -11.0                                                       # ASSUME: the hillside 9 cells below the terrace, the sea 2 below it
    ysea = A.Y(150, z_g)                                                         # the coast line: the row where the grass meets the sea (rows 115-190 in the shot, taken at 150)
    solids.append(dict(kind='plane', poly=[[Xmin, ysea], [xc, ysea], [xc, 380], [Xmin, 380]], z=z_g, mat='grass'))
    solids.append(dict(kind='plane', poly=[[Xmin, 20], [xc, 20], [xc, ysea], [Xmin, ysea]], z=z_s, mat='sea'))
    # ---- the carved round tower: shaft at (745, 245) ... base plinth (stepped) whose front-bottom edge is at row 365, x 685-805
    ty = A.Y(362); tx0, tx1 = A.X(685, 362), A.X(805, 362); tcx = (tx0 + tx1) / 2; tr = (tx1 - tx0) / 2
    zp1 = A.z_of(tcx, ty, 0.0, 305)                                              # first step of the plinth
    solids.append(dict(kind='prism', poly=[[tcx - tr, ty - 2 * tr], [tcx + tr, ty - 2 * tr], [tcx + tr, ty], [tcx - tr, ty]], z0=0.0, z1=zp1, side='carvedlt', top='carvedlt'))
    sh = (A.X(790, 250) - A.X(705, 250)) / 2
    solids.append(dict(kind='prism', poly=poly12(tcx, ty - tr, sh), z0=zp1, z1=A.z_of(tcx, ty - tr, zp1, -40), side='carved', top='carved'))
    # ---- the back terrace (a floor farther away, seen over the balustrade) and its shadowed back wall
    yb_ = A.Y(250) - 0.0                                                         # the carved low wall's front plane: row 345 on the floor
    yw = A.Y(345); xw0 = A.X(800, 345); xw1 = A.X(1100, 345); zt = A.z_of(xw0, yw, 0.0, 250); zr = A.z_of(xw0, yw, zt, 140)
    solids.append(dict(kind='prism', poly=[[xw0, yw - 1.4], [xw1, yw - 1.4], [xw1, yw], [xw0, yw]], z0=0.0, z1=zt, side='carvedlt', top='carvedlt'))
    solids.append(dict(kind='rail', pts=[[xw0, yw - 0.7], [xw1, yw - 0.7]], z=zt, h=zr - zt, post=(xw1 - xw0) / 5.0, w=0.55, mat='carved'))
    solids.append(dict(kind='plane', poly=[[xw0 - 2, yw - 40], [Xmax, yw - 40], [Xmax, yw - 1.4], [xw0 - 2, yw - 1.4]], z=zt * 0.0 - 0.0, mat='back', bias=0.0))
    solids.append(dict(kind='prism', poly=[[xw0 - 2, yw - 44], [Xmax, yw - 44], [Xmax, yw - 40], [xw0 - 2, yw - 40]], z0=0.0, z1=A.z_of(xw0, yw - 40, 0.0, -30), side='dim', top='dim'))
    # ---- the tall carved wall on the right: parallel to y, its foot at x of (1100, 350), top row 205 at row-350 foot; thickness 3
    xrw = A.X(1100, 350, 0.0); ya = A.Y(350); zwr = A.z_of(xrw + 0.0, ya, 0.0, 205)
    solids.append(dict(kind='prism', poly=[[xrw, 20], [xrw + 3.0, 20], [xrw + 3.0, 380], [xrw, 380]], z0=0.0, z1=zwr, side='carved', top='carvedlt'))
    solids.append(dict(kind='rail', pts=[[xrw + 0.7, 20, zwr], [xrw + 0.7, 380, zwr]], h=1.8, post=2.0, w=0.3, mat='iron'))
    log['right_wall'] = dict(x=xrw, height=zwr)
    # ---- the hexagram plate on the floor under the party: plate, two triangles (the star), the central disc
    c0 = A.at(865, 532, 0.0); cx, cy = c0
    ew = A.X(1015, 532) - A.X(720, 532); rr = ew / 2 * 0.92
    solids.append(dict(kind='plane', poly=[list(A.at(*p, 0.0)) for p in [(722, 462), (1013, 462), (1013, 600), (722, 600)]], z=0.0, mat='plate', bias=0.02))
    R = rr * 0.9
    for rot in (0.0, math.pi / 3):
        solids.append(dict(kind='plane', poly=[[cx + R * math.cos(rot + 2 * math.pi * k / 3 + math.pi / 2), cy + R * math.sin(rot + 2 * math.pi * k / 3 + math.pi / 2) * 0.62] for k in range(3)], z=0.0, mat='star', bias=0.04))
    solids.append(dict(kind='plane', poly=poly12(cx, cy, rr * 0.30, 40), z=0.0, mat='disc', bias=0.06))
    # ---- the three other characters at the feet of their sprites (full-image px)
    chars = []
    for nm, (px, py), col in (('red', (705, 497), '#ff9aa8'), ('blue', (762, 532), '#8fd0ff'), ('yellow', (768, 606), '#ffd27f')):
        x, y = A.at(px, py, 0.0); chars.append(dict(name=nm, x=math.floor(x) + 0.5, y=math.floor(y) + 0.5, feet=0.0, color=col))
    pack = dict(id='y10', name='Y10R', W=W, H=H, z=0.0, about='greybox replica of the DQ3 remake judge terrace (Y10 shot): our own geometry, back-projected from the annotated shot', mat=M,
                hero=dict(x=HERO_CELL[0], y=HERO_CELL[1], feet=0.0), solids=solids, chars=chars, notes=log)
    json.dump(pack, open(out, 'w'), separators=(',', ':'))
    return pack, r, log


if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('--vista', default=os.path.join(ROOT, 'data/vista_replica_y10.json')); ap.add_argument('--out', default=os.path.join(ROOT, 'data/escena_y10.json'))
    a = ap.parse_args(); v = json.load(open(a.vista))['vista']
    pack, r, log = build(v, a.out); print(json.dumps(log, indent=1)); print('solids', len(pack['solids']))
