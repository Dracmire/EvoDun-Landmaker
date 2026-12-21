#!/usr/bin/env python3
"""STAGE 3 · RÉPLICA (go stage3_vista_replica), OT2 nº 12: writes data/escena_ot2_12.json, the greybox of the Venetian plaza, from PIXELS annotated on the shot
(docs/crystallizers/03-stage/refs/oct2/oct2_12_venetian_plaza_stairs_to_water.png, read in place: no pixel of it is copied) through the CAMERA the viewer reports for the vista in data/vista_replica_ot2_12.json.
Positions come from back-projecting the annotated pixels (ground contacts at z = 0, heights from the pixel row of the top); a height that cannot be read from the shot is an ASSUMPTION and is marked `ASSUME`.
Only what the go lists is built: cobbled floor, central yellow house (door, hipped roof, half-round stoop), red facade with arcade and door, stairs down to the water + their balustrade, dark water, the pier with the red building,
the low block with a tiled roof + brick wall (+ its fence), three characters. Colours are MATERIALS (the colour of the thing), textures are procedural. No lights, shadows, props or effects.
  python3 tools/vista/escena_ot2_12.py [--vista data/vista_replica_ot2_12.json]"""
import argparse, json, math, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import escena_cam as C
ROOT = C.ROOT
HERO_CELL = (200.5, 200.5); W = H = 400
FEET = {'left': (468, 322), 'centre': (665, 311), 'right': (711, 302)}      # feet of the party boxes of tools/vista/tomas/juez_OT2_12.json (full-image px: x centre, y bottom)


def build(vista, out):
    old = json.load(open(os.path.join(ROOT, 'data/escena_ot2_12.json')))
    r = C.cam_of(vista, 'replica_ot2_12', 'OT2_12', '1602x767')
    cam = C.Cam(r['cam']); hx0, hy0 = old['hero']['x'], old['hero']['y']
    A = C.Author(cam, FEET['centre'], None, hero_cell=HERO_CELL)
    # (the hero stands at its cell: the camera's pivot follows it, so every world point is measured relative to the hero's feet)
    A.dx, A.dy = HERO_CELL[0] - cam.unp(r['hero']['feet'][0], r['hero']['feet'][1], 0)[0], HERO_CELL[1] - cam.unp(r['hero']['feet'][0], r['hero']['feet'][1], 0)[1]
    solids = []; log = {}
    M = {  # materials: colour = the colour of the thing, texture = procedural
        'cobble': dict(c=[172, 148, 112], tex='cobble', s=1.0), 'red': dict(c=[176, 66, 46], tex='plain', noise=0.10), 'redbrick': dict(c=[168, 80, 58], tex='brick', s=1.0),
        'yellow': dict(c=[222, 186, 112], tex='plain', noise=0.10), 'ybrick': dict(c=[200, 150, 96], tex='brick', s=1.0), 'roof': dict(c=[200, 92, 44], tex='tiles', s=1.0),
        'water': dict(c=[22, 28, 46], tex='water'), 'stone': dict(c=[150, 128, 104], tex='blocks', s=1.0), 'stonep': dict(c=[188, 166, 130], tex='plain', noise=0.06),
        'wood': dict(c=[132, 86, 52], tex='planks'), 'iron': dict(c=[40, 38, 42], tex='plain'), 'green': dict(c=[100, 132, 72], tex='planks', s=0.35), 'dark': dict(c=[52, 30, 28], tex='plain'),
        'cream': dict(c=[230, 212, 176], tex='plain'), 'slab': dict(c=[196, 170, 132], tex='blocks', s=1.4), 'beige': dict(c=[196, 172, 130], tex='blocks', s=1.2),
    }
    Yf = A.Y(284); Yb_portico = A.Y(262)                                   # front line of the red facade (ground contact row 284) and the back wall of its portico (the brick plinth band, row 262)
    def arch(u0, u1, zb, zs, n=10):   # rectangle + half circle: a convex arched opening
        r = (u1 - u0) / 2; c = (u0 + u1) / 2; pts = [[u0, zb], [u1, zb], [u1, zs]]
        for k in range(1, n): a = math.pi * k / n; pts.append([c + r * math.cos(a), zs + r * math.sin(a)])
        pts.append([u0, zs]); return pts
    def zrow(wx, wy, row, base=0.0): return A.z_of(wx, wy, base, row)
    Xmin, Xmax = 20, 380
    # ---- the ground: cobbles on the plaza (a polygon whose right edge is the curb of the water), water everywhere under it
    xcurb = A.X(985, 300)                                                        # the curb line: parallel to y, through the stair head
    solids.append(dict(kind='plane', poly=[[Xmin, 20], [Xmax, 20], [Xmax, 380], [Xmin, 380]], z=-9.0, mat='water'))   # placeholder, replaced below once the stair foot is known
    # ---- stairs down to the water (right): the head at the plaza level (row 318), the foot where its lowest tread meets the pier planks
    xl = A.X(888, 318); xr = A.X(978, 318); ytop = A.Y(318)
    foot = A.solve(950, 500, {'x': xl}); ybot, zbot = foot['y'], foot['z']
    log['stairs'] = dict(x=[xl, xr], y=[ytop, ybot], zdrop=zbot)
    pier = [A.at(*p, zbot) for p in [(958, 524), (1062, 524), (1135, 640), (930, 640)]]
    water_z = zbot - 0.5
    solids[0] = dict(kind='plane', poly=[[Xmin, 20], [Xmax, 20], [Xmax, 380], [Xmin, 380]], z=water_z, mat='water')
    xfen0 = A.X(822, 575); yfen0 = A.Y(575); yfen1 = A.Y(495)                    # the iron fence line at the stair foot: the plaza ends there (south-east of it: the pier and the water)
    for poly in ([[Xmin, 20], [xfen0, 20], [xfen0, 380], [Xmin, 380]], [[xfen0, 20], [xl, 20], [xl, yfen1], [xfen0, yfen0]], [[xl, 20], [xcurb, 20], [xcurb, ytop], [xl, ytop]]):
        solids.append(dict(kind='plane', poly=poly, z=0.0, mat='cobble'))
    n_st = 10
    solids.append(dict(kind='stairs', across=[xl, xr], start=ytop, dir='+y', len=ybot - ytop, zHigh=0.0, zLow=zbot, n=n_st, mat='stone', tread='slab', riser='stone', skirt=zbot - water_z))
    solids.append(dict(kind='plane', poly=[list(p) for p in pier], z=zbot + 0.02, mat='wood'))
    # curb / parapet strip right of the stairs (cream coping) and the stone wall under it
    solids.append(dict(kind='prism', poly=[[xr, ytop], [xr + 0.9, ytop], [xr + 0.9, ybot], [xr, ybot]], z0=zbot, z1=0.25, side='stonep', top='stonep'))
    # balustrade along the west edge of the stairs (sloped) and the fence at the foot (the iron rail of the shot), posts every 2.4 cells
    solids.append(dict(kind='rail', pts=[[xl, ytop, 0.0], [xl, ybot, zbot]], h=2.2, post=2.4, w=0.22, mat='iron'))
    solids.append(dict(kind='rail', pts=[[xfen0, yfen0, 0.0], [xl, yfen1, 0.0]], h=2.4, post=2.6, w=0.24, mat='iron'))
    # the lamp pedestal block at the stair head (a stone block, x 930-985, rows 195-265)
    px0, px1 = A.X(932, 262), A.X(985, 262); py0 = A.Y(262); zp = zrow(px0, py0, 200)
    solids.append(dict(kind='prism', poly=[[px0, py0 - 3.0], [px1, py0 - 3.0], [px1, py0], [px0, py0]], z0=0.0, z1=zp, side='stone', top='stonep'))
    # ---- pier building (right): stone plinth on the water, a red building with a hipped roof
    zp_top = zbot + 1.5                                                           # ASSUME: the plinth top 1.5 cells above the pier planks
    pl_fl = A.at(1205, 398, zp_top); pl_bl = A.at(1118, 303, zp_top)
    solids.append(dict(kind='prism', poly=[[pl_bl[0], pl_bl[1]], [Xmax - 5, pl_bl[1]], [Xmax - 5, pl_fl[1]], [pl_fl[0], pl_fl[1]]], z0=water_z, z1=zp_top, side='redbrick', top='stone'))
    bx0 = pl_fl[0] + 1.0; by1 = pl_fl[1] - 1.0; by0 = pl_bl[1] + 1.0; zeave = zrow(bx0, by1, 152, zp_top)
    solids.append(dict(kind='prism', poly=[[bx0, by0], [Xmax - 8, by0], [Xmax - 8, by1], [bx0, by1]], z0=zp_top, z1=zeave, side='red', top='red'))
    zr = zrow((bx0 + Xmax - 8) / 2, (by0 + by1) / 2, 42, zeave)
    solids.append(dict(kind='hip', rect=[bx0, by0, Xmax - 8, by1], z0=zeave, rise=zr - zeave, mat='red', roof='roof', eave=1.0, body=False))
    log['pier_building'] = dict(zeave=zeave, ridge=zr, plinth_top=zp_top)
    # ---- red facade (left, back): a front plane at the row-284 line from beyond the frame to x(497), 3 storeys high, the portico on the left
    xf1 = A.X(497, 284); xf0 = A.X(-60, 284); ztop = zrow(xf1, Yf, 6)
    xport = A.X(262, 284)
    solids.append(dict(kind='prism', poly=[[xport, Yf - 14.0], [xf1, Yf - 14.0], [xf1, Yf], [xport, Yf]], z0=0.0, z1=ztop, side='red', top='red'))
    # portico: a back wall at row 262, a slab floor, four columns, the balcony slab on top and its rail
    zbal = zrow(xport, Yf, 150)                                                  # underside of the balcony slab
    solids.append(dict(kind='prism', poly=[[xf0, Yb_portico - 14.0], [xport, Yb_portico - 14.0], [xport, Yb_portico], [xf0, Yb_portico]], z0=0.0, z1=ztop, side='red', top='red'))
    solids.append(dict(kind='plane', poly=[[xf0, Yb_portico], [xport + 0.4, Yb_portico], [xport + 0.4, A.Y(312)], [xf0, A.Y(312)]], z=0.35, mat='slab', bias=0.01))
    for cx in (38, 107, 172, 240):
        x = A.X(cx, 289); y = A.Y(289); r_ = 0.55
        solids.append(dict(kind='prism', poly=[[x - r_, y - r_], [x + r_, y - r_], [x + r_, y + r_], [x - r_, y + r_]], z0=0.35, z1=zbal, side='stonep', top='stonep'))
    solids.append(dict(kind='prism', poly=[[xf0, Yb_portico], [xport + 0.6, Yb_portico], [xport + 0.6, Yf + 0.2], [xf0, Yf + 0.2]], z0=zbal, z1=zbal + 1.2, side='stonep', top='stonep'))
    solids.append(dict(kind='rail', pts=[[xf0, Yf + 0.1], [xport + 0.5, Yf + 0.1]], z=zbal + 1.2, h=2.3, post=2.0, w=0.2, mat='iron'))
    # openings of the facade (decals on its front plane, a hair in front): arcade arches (back wall), the red door, the arched windows
    def wall(plane_y, u0, u1, zb, zs, mat, bias=0.004, off=0.02, tag=None): solids.append(dict(kind='wallpoly', axis='y', at=plane_y, dir=1, off=off, pts=arch(u0, u1, zb, zs), mat=mat, bias=bias, **({'tag': tag} if tag else {})))
    def rect(plane_y, u0, u1, zb, zt, mat, bias=0.004, off=0.02): solids.append(dict(kind='wallpoly', axis='y', at=plane_y, dir=1, off=off, pts=[[u0, zb], [u1, zb], [u1, zt], [u0, zt]], mat=mat, bias=bias))
    for a, b in ((38, 107), (107, 172), (172, 238)):
        u0, u1 = A.X(a + 6, 262), A.X(b - 6, 262); wall(Yb_portico, u0, u1, 0.35, zrow(u0, Yb_portico, 205), 'dark')
    for a, b in ((12, 80), (85, 150), (155, 215)):
        u0, u1 = A.X(a, 135), A.X(b, 135); wall(Yb_portico, u0, u1, zbal + 1.4, zrow(u0, Yb_portico, 95, zbal + 1.4), 'dark')
    d0, d1 = A.X(337, 284), A.X(418, 284); wall(Yf, d0, d1, 0.0, zrow(d0, Yf, 175), 'cream', bias=0.003)
    e0, e1 = A.X(358, 284), A.X(402, 284); wall(Yf, e0, e1, 0.0, zrow(e0, Yf, 208), 'green', bias=0.006, off=0.03)
    for a, b in ((285, 328), (436, 472)):
        u0, u1 = A.X(a, 284), A.X(b, 284); wall(Yf, u0, u1, zrow(u0, Yf, 265) if False else zrow(u0, Yf, 262), zrow(u0, Yf, 205), 'dark')
    for a, b in ((290, 348), (392, 448)):
        u0, u1 = A.X(a, 284), A.X(b, 284); rect(Yf, u0, u1, zrow(u0, Yf, 107), zrow(u0, Yf, 62), 'dark')
    rect(Yf, xport, xf1, 0.0, zrow(xport, Yf, 232), 'redbrick', bias=0.002, off=0.015)   # brick plinth band under the facade
    # ---- the yellow house: front at the row-270 line, x 563-805, eave at row 126, hipped roof to row 15, half-round stoop in front of its door
    Yy = A.Y(270); xy0, xy1 = A.X(563, 270), A.X(805, 270); dep = 13.0; ze = zrow((xy0 + xy1) / 2, Yy, 126)
    solids.append(dict(kind='prism', poly=[[xy0, Yy - dep], [xy1, Yy - dep], [xy1, Yy], [xy0, Yy]], z0=0.0, z1=ze, side='yellow', top='yellow'))
    zridge = zrow((xy0 + xy1) / 2, Yy - dep / 2, 15, ze)
    solids.append(dict(kind='hip', rect=[xy0, Yy - dep, xy1, Yy], z0=ze, rise=zridge - ze, mat='yellow', roof='roof', eave=0.9, body=False))
    d0, d1 = A.X(603, 270), A.X(678, 270); wall(Yy, d0, d1, 0.0, zrow(d0, Yy, 188), 'cream', bias=0.003, tag='door_main')
    e0, e1 = A.X(612, 270), A.X(668, 270); wall(Yy, e0, e1, 0.0, zrow(e0, Yy, 208), 'green', bias=0.006, off=0.03)
    w0, w1 = A.X(737, 270), A.X(790, 270); rect(Yy, w0, w1, zrow(w0, Yy, 232), zrow(w0, Yy, 180), 'dark')
    rect(Yy, xy0, xy1, 0.0, zrow(xy0, Yy, 232), 'ybrick', bias=0.002, off=0.015)
    sc_x = (A.X(598, 288) + A.X(655, 288)) / 2; sr = (A.X(655, 288) - A.X(598, 288)) / 2
    solids.append(dict(kind='prism', poly=[[sc_x + sr * math.cos(t), Yy + 0.1 + sr * 0.9 * math.sin(t)] for t in [math.pi * k / 14 for k in range(15)]], z0=0.0, z1=0.5, side='stonep', top='stonep'))
    solids.append(dict(kind='prism', poly=[[xf1, Yy - dep], [xy0, Yy - dep], [xy0, Yy - dep + 6.0], [xf1, Yy - dep + 6.0]], z0=0.0, z1=ztop, side='dark', top='dark'))
    # ---- the small stair and the back building at the top right of the yellow house (rows 105-170, x 855-940; the door at x 880-910)
    sx0, sx1 = A.X(855, 168), A.X(940, 168); sfoot = A.Y(168); zs_ = 2.0 # ASSUME: 2 cells up
    wy = A.solve(895, 108, {'z': zs_})['y']
    solids.append(dict(kind='stairs', across=[sx0, sx1], start=wy, dir='+y', len=sfoot - wy, zHigh=zs_, zLow=0.0, n=5, mat='stone', tread='slab', riser='stone'))
    bb0, bb1 = A.X(820, 112, zs_), A.X(985, 112, zs_)
    solids.append(dict(kind='prism', poly=[[bb0, wy - 10], [bb1, wy - 10], [bb1, wy], [bb0, wy]], z0=0.0, z1=zrow(bb0, wy, -30, zs_), side='beige', top='beige'))
    g0, g1 = A.X(880, 108, zs_), A.X(912, 108, zs_); wall(wy, g0, g1, zs_, zrow(g0, wy, 55, zs_), 'green', bias=0.006, off=0.03)
    # ---- the low block, bottom left: a hipped tile roof (ridge along y), its brick wall and the iron fence on top
    ze_b = 4.5                                                                   # ASSUME: eave 4.5 cells above the plaza (a low block)
    br = A.solve(355, 432, {'z': ze_b}); fr = A.solve(250, 570, {'z': ze_b})
    xr_, yb_, yfr_ = br['x'], br['y'], fr['y']
    rd = A.solve(175, 335, {'x': 0.0}) if False else None
    # ridge end (175, 335): unknown (width w, ridge height): the ridge x = xr_ - w/2, its back end y = yb_ + w/2
    best = None
    for w in [k * 0.5 for k in range(8, 80)]:
        for rise in [k * 0.25 for k in range(4, 40)]:
            px_, py_ = A.project(xr_ - w / 2, yb_ + w / 2 + 0.0, ze_b + rise)
            e = (px_ - 175) ** 2 + (py_ - 335) ** 2
            if best is None or e < best[0]: best = (e, w, rise)
    _, wbl, rise_bl = best
    solids.append(dict(kind='hip', rect=[xr_ - wbl, yb_, xr_, yfr_ + 4.0], z0=ze_b, rise=rise_bl, mat='stonep', roof='roof', eave=0.0, zb=-4.0))
    solids.append(dict(kind='prism', poly=[[xr_ - wbl, yb_], [xr_, yb_], [xr_, yfr_ + 4.0], [xr_ - wbl, yfr_ + 4.0]], z0=-4.0, z1=ze_b, side='stonep', top='stonep', topFace=False))
    yw = yb_ + 2.0; xw1 = A.X(445, 440, 0.0)                                      # the brick wall: its front plane just in front of the block, from the block's right side to x = row-440 px 440
    zwt = zrow(xr_ + 1.0, yw, 440); xw1 = A.at(445, 440, zwt)[0]
    solids.append(dict(kind='prism', poly=[[xr_, yb_ - 1.0], [xw1, yb_ - 1.0], [xw1, yw], [xr_, yw]], z0=-4.0, z1=zwt, side='redbrick', top='cream'))
    solids.append(dict(kind='rail', pts=[[xr_ + 1.0, yb_ - 0.9, zwt], [xw1 - 0.2, yb_ - 0.9, zwt], [xw1 - 0.2, yw - 0.2, zwt]], h=2.2, post=2.4, w=0.22, mat='iron'))
    log['low_block'] = dict(corner_back_right=[xr_, yb_], corner_front_right_y=yfr_, width=wbl, rise=rise_bl, eave=ze_b, brick_top=zwt)
    # ---- the three characters at the feet of the party boxes
    chars = []
    for k, col in (('left', '#8fd0ff'), ('right', '#ffd27f')):
        x, y = A.at(*FEET[k], 0.0); chars.append(dict(name=k, x=math.floor(x) + 0.5, y=math.floor(y) + 0.5, feet=0.0, color=col))
    pack = dict(id='ot2_12', name='OT2_12', W=W, H=H, z=0.0, about='greybox replica of the Octopath Traveler 2 plaza (n. 12): our own geometry, back-projected from the annotated shot', mat=M,
                hero=dict(x=HERO_CELL[0], y=HERO_CELL[1], feet=0.0), solids=solids, chars=chars, notes=log)
    json.dump(pack, open(out, 'w'), separators=(',', ':'))
    return pack, r, log


if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('--vista', default=os.path.join(ROOT, 'data/vista_replica_ot2_12.json')); ap.add_argument('--out', default=os.path.join(ROOT, 'data/escena_ot2_12.json'))
    a = ap.parse_args(); v = json.load(open(a.vista))['vista']
    pack, r, log = build(v, a.out); print(json.dumps(log, indent=1)); print('solids', len(pack['solids']), 'camera', {k: round(x, 3) if isinstance(x, float) else x for k, x in r['cam'].items() if k != 'pivot'})
