#!/usr/bin/env python3
"""CHAIN VERSION of gen25d.py (generalised: any room of the window [27,20,17,6,5]; entry/exit from the chain; terraces from levelH;
connector baselines from the stair; padded crop). Mock-up: ONE DAC3 room -> 2.5D (planimetric 71 deg, SNES numbers) -> expanded connector -> walls/pillars -> depth pass.
Offline probe. Reads /tmp/mock25d/dac.json (dumped read-only from E.s3.shape). Never touches the repo.
Provisional choices are marked PROV in comments and listed in the report."""
import json, sys, math, os
import numpy as np
from scipy import ndimage as ndi
from PIL import Image, ImageDraw

RID = int(sys.argv[1]) if len(sys.argv) > 1 else 17
CHAIN = [27, 20, 17, 6, 5]; CI = CHAIN.index(RID)
OUT = os.environ.get('OUTD', '/tmp/mock25d/out')
import os; os.makedirs(OUT, exist_ok=True)

# ------------------------------------------------------------------ SNES numbers (cell = 8 px)
CELL = 8.0
PS = float(os.environ.get('PS', 1))               # plan scale: cells of 8 px per DAC tile (1 = hypothesis tilesPerH 4, 2 = 1 DAC tile = 1 SNES 16-px tile)
SIN71, COS71 = math.sin(math.radians(71)), math.cos(math.radians(71))
DY = CELL * SIN71                      # 7.563 px of ground depth per cell
DYT = DY * PS                          # per DAC tile
CT = CELL * PS                         # px per DAC tile, horizontal
PT = max(1, int(round(2 / PS)))        # pillar base in tiles (2x2 cells)
HERO_CELLS = 4                          # 32 px
WALL_H = 5.81                           # cells, A1052 (47 px)
PILLAR_H = 7.77                         # cells, A1052 (62 px)
TER_JUMP = float(os.environ.get('TJ', WALL_H))                       # PROV: a terrace jump reads as one wall height
SUB_STEP = 0.22 * TER_JUMP              # DAC subH rule (0.22 terH)
CLIMB = 2 * SUB_STEP                    # CLAUDE.md: up to 2 sub-terraces without stair
RAIL_H = 3.0                            # PROV: south (camera-facing) wall = 3-cell rail (24 px), A1060/A1061
WALL_T = max(1, int(math.ceil(2 / PS)))                              # PROV: thin wall = 0.4 of the 6-cell pillar top ~ 2 cells
def conn_w(D): return 2 + int(round(D / 2.0))   # calibration of [R], hypothesis
def conn_run(D): return int(round(D + 1))

d = json.load(open('/tmp/mock25d/dac.json'))
W, H = d['W'], d['H']
fine = np.array(d['fine']).reshape(H, W); block = np.array(d['block']).reshape(H, W).astype(bool)
void = np.array(d['void']).reshape(H, W).astype(bool); nowalk = np.array(d['nowalk']).reshape(H, W).astype(bool)
rm = np.array(d['roomMap']).reshape(H, W); region = np.array(d['region']).reshape(H, W)
levelH = np.array(d['levelH'])
KSC = TER_JUMP / 4.0                    # the dump was built with terH 4 -> rescale linearly

# stair tiles
stair_k = {}
for k, s in enumerate(d['stairs']):
    for t in s['bottom'] + s['top'] + [i for st in s['steps'] for i in st['tiles']]:
        stair_k[t] = k

ys, xs = np.where(rm == RID)
M = 4
x0, x1, y0, y1 = xs.min() - M, xs.max() + M, ys.min() - M, ys.max() + M
# PROV: outside the map = blocked ground (a wall is built there), padded so a room on the map edge crops without wrapping
def crop(a, fill): return np.rot90(np.pad(a, M, constant_values=fill)[y0 + M:y1 + M + 1, x0 + M:x1 + M + 1], 2).copy()   # yaw 180: high terrace at the back (PROV, see report)
fineC = crop(fine, 0); blockC = crop(block, True); voidC = crop(void, False); nowC = crop(nowalk, True); rmC = crop(rm, 0); regC = crop(region, -1)
Hc, Wc = fineC.shape
stairC = np.zeros((Hc, Wc), int) - 1
for t, k in stair_k.items():
    yy, xx = divmod(t, W)
    if y0 <= yy <= y1 and x0 <= xx <= x1:
        stairC[(y1 - yy), (x1 - xx)] = k

def to_c(x, y): return (x1 - x, y1 - y)   # map -> rotated crop

mine = (rmC == RID)
walk = mine & ~blockC & ~nowC & ~voidC
other_walk = (rmC != RID) & (rmC != 0) & ~blockC & ~nowC & ~voidC
TERH_DUMP = d['P']['terH']
_lv = np.array(levelH)
LV_TER = np.floor(_lv / TERH_DUMP + 1e-6).astype(int)           # global terrace index of a level (0..4)
LV_BRIDGE = (_lv % TERH_DUMP) > 1.8                             # bridge / stair levels sit between sub-levels 0, 0.22, 0.44 terH
ter = LV_TER[np.clip(fineC, 0, len(_lv) - 1)]                    # global terrace of a tile
isbridge = LV_BRIDGE[np.clip(fineC, 0, len(_lv) - 1)]
hfl = levelH[np.clip(fineC, 0, len(levelH) - 1)] * KSC

# ------------------------------------------------------------------ gates (walkable of RID next to walkable of another room)
gate_pairs = []
for y in range(Hc):
    for x in range(Wc):
        if not walk[y, x]: continue
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            xx, yy = x + dx, y + dy
            if 0 <= xx < Wc and 0 <= yy < Hc and other_walk[yy, xx]:
                gate_pairs.append(((x, y), (xx, yy), int(rmC[yy, xx])))
gmask = np.zeros((Hc, Wc), bool)
for a, b, r in gate_pairs: gmask[a[1], a[0]] = True
glab, ng = ndi.label(gmask, structure=[[0, 1, 0], [1, 1, 1], [0, 1, 0]])
gates = []
for gi in range(1, ng + 1):
    tiles = [(x, y) for y, x in zip(*np.where(glab == gi))]
    rooms = sorted({r for a, b, r in gate_pairs if a in tiles})
    outs = sorted({b for a, b, r in gate_pairs if a in tiles})
    gates.append({'tiles': tiles, 'rooms': rooms, 'outs': outs, 'cx': np.mean([t[0] for t in tiles]), 'cy': np.mean([t[1] for t in tiles])})

# ------------------------------------------------------------------ expanded connector (local carve of the DAC stair)
def ramp_footprint(k):
    s = d['stairs'][k]
    cols = sorted({to_c(i % W, i // W)[0] for i in s['bottom'] + s['top']})
    rows_all = sorted({to_c(i % W, i // W)[1] for i in s['bottom'] + s['top'] + [i for st in s['steps'] for i in st['tiles']]})
    return cols, rows_all

stair_here = sorted({k for k in np.unique(stairC) if k >= 0 and (walk & (stairC == k)).any()})
exp = []     # list of dicts for the expanded connectors
for k in stair_here:
    cols, rows = ramp_footprint(k)
    # in the rotated frame the high terrace is at smaller y: ramp tiles run from low (large y) to high (small y)
    ytop_edge = min(rows) - 1            # first row of the high terrace
    ybot = max(rows)                      # row next to the low terrace (south end)
    nat_w, nat_run = len(cols), len(rows)
    D = TER_JUMP
    w, run = int(math.ceil(conn_w(D) / PS)), int(math.ceil(conn_run(D) / PS))
    cx = int(round(np.mean(cols)))
    c0 = cx - (w // 2); c1 = c0 + w - 1
    r_high = min(rows)                    # ramp tiles start at the high edge (north in rotated frame)
    footprint = [(x, y) for y in range(r_high, r_high + run) for x in range(c0, c1 + 1)]
    ok = all(0 <= x < Wc and 0 <= y < Hc and walk[y, x] for x, y in footprint)
    bad = [(int(x1 - x), int(y1 - y), 'out' if not (0 <= x < Wc and 0 <= y < Hc) else ('block' if blockC[y, x] else 'nowalk' if nowC[y, x] else 'void' if voidC[y, x] else 'other room' if rmC[y, x] != RID else '?')) for x, y in footprint if not (0 <= x < Wc and 0 <= y < Hc and walk[y, x])]
    s_ = d['stairs'][k]
    lowb = int(np.floor(min(levelH[int(fine.flat[i])] for i in s_['bottom']) / TERH_DUMP + 1e-6) * TERH_DUMP)
    highb = int(np.floor(max(levelH[int(fine.flat[i])] for i in s_['top']) / TERH_DUMP + 1e-6) * TERH_DUMP)
    exp.append({'bad': bad, 'lowb': lowb, 'highb': highb, 'k': k, 'nat': (nat_w, nat_run), 'new': (w, run), 'cols': (c0, c1), 'rows': (r_high, r_high + run - 1), 'ok': ok, 'footprint': footprint, 'D': D})

walk_native = walk.copy(); walkX = walk.copy()
for e in exp:
    if e['ok']: e['grown'] = []; continue
    grown = []; fail = False
    for (x, y) in e['footprint']:
        if not (0 <= x < Wc and 0 <= y < Hc): fail = True; break
        if walk_native[y, x]: continue
        if rmC[y, x] == RID and not voidC[y, x]: grown.append((x, y))     # own blocked / non-walkable tile: the vessel grows
        else: fail = True; break
    if not fail:
        e['ok'] = True; e['grown'] = grown
        for (x, y) in grown: walkX[y, x] = True
    else: e['grown'] = []
walk = walkX      # the 2.5D stages use the grown vessel; stage B and the native reach use walk_native

def heights(expanded):
    h = hfl.copy()
    # DAC native stair: DAC already carved its steps in fine; keep those heights as they are
    if expanded:
        # the ramp is continuous with the floors it joins: it starts at the native height of the landing (top row of the footprint)
        # and ends one step above the first tile beyond the low end (that tile's own native height, or the low terrace baseline).
        # (first version started at highh - jump/n: the top row dipped below the neighbouring floor and broke the route on room 20)
        for e in exp:
            if not e['ok']: continue
            r0, r1 = e['rows']; n = r1 - r0 + 1; fp = set(e['footprint'])
            for x in range(e['cols'][0], e['cols'][1] + 1):
                A = hfl[r0, x]
                yb = r1 + 1
                B = hfl[yb, x] if (yb < Hc and walk[yb, x] and (x, yb) not in fp) else e['lowb'] * KSC
                for y in range(r0, r1 + 1):
                    h[y, x] = A + (B - A) * (y - r0) / n
    return h

# ------------------------------------------------------------------ painter
PAL = {  # flat albedo per class: (top, front)
    1: ((150, 136, 112), (112, 98, 84)),     # floor low terrace
    2: ((172, 158, 130), (122, 106, 90)),    # floor high terrace
    3: ((196, 178, 140), (140, 122, 98)),    # stair / ramp
    4: ((66, 60, 76), (128, 108, 100)),      # wall
    5: ((92, 84, 100), (160, 136, 116)),     # pillar
    6: ((255, 236, 190), (255, 236, 190)),   # doorway (backlight)
}
BACKC = np.array([255, 236, 190], np.float32)
FOGC = np.array([186, 196, 214], np.float32)

def build_surface(h, walls, pillars):
    HT = np.full((Hc, Wc), np.nan); CL = np.zeros((Hc, Wc), int); BASE = np.full((Hc, Wc), np.nan)
    for y in range(Hc):
        for x in range(Wc):
            if walk[y, x]:
                HT[y, x] = h[y, x]; BASE[y, x] = h[y, x]
                CL[y, x] = 3 if (stairC[y, x] >= 0 or isbridge[y, x]) else (1 if ter[y, x] <= 1 else 2)
    ramp_tiles = set()
    for e in exp:
        if h is h_exp and e['ok']:
            for (x, y) in e['footprint']:
                CL[y, x] = 3; ramp_tiles.add((x, y))
    if walls:
        dist, (iy, ix) = ndi.distance_transform_edt(~walk, return_indices=True)
        cheb = ndi.grey_dilation(walk.astype(int), size=(2 * WALL_T + 1, 2 * WALL_T + 1)) > 0
        ring = cheb & ~walk & ~other_walk & ~voidC
        for y in range(Hc):
            for x in range(Wc):
                if ring[y, x]:
                    b = h[iy[y, x], ix[y, x]]
                    south = (iy[y, x] < y) or walk[max(0, y - 4):y, x].any()   # floor behind it (north): this wall faces the camera
                    HT[y, x] = b + (RAIL_H if south else WALL_H); CL[y, x] = 4; BASE[y, x] = b
        # doorway: 2 cells of flat light outside every gate (backlit opening)
        for g in gates:
            for (gx, gy) in g['tiles']:
                for a, b, r in gate_pairs:
                    if a == (gx, gy):
                        ox, oy = b
                        for t in range(0, 2):
                            px, py = ox + (ox - a[0]) * t, oy + (oy - a[1]) * t
                            if 0 <= px < Wc and 0 <= py < Hc and not walk[py, px]:
                                HT[py, px] = h[gy, gx]; CL[py, px] = 6; BASE[py, px] = h[gy, gx]
    pil = []
    if pillars:
        pil = place_pillars(h, ring, CL)
        for (px, py, b) in pil:
            for dx in range(PT):
                for dy in range(PT):
                    if 0 <= px + dx < Wc and 0 <= py + dy < Hc and CL[py + dy, px + dx] in (4,):
                        HT[py + dy, px + dx] = b + PILLAR_H; CL[py + dy, px + dx] = 5
    return HT, CL, BASE, pil

def place_pillars(h, ring, CL):
    """PROV rule (mine, not the user's): a pillar (2x2) at each end of every straight wall run (run = maximal set of
    ring tiles in the first ring row along one axis, same base height) and every <= 12 cells inside a longer run;
    two jamb pillars flank every gate. No hand declarations."""
    pil = []; seen = set()
    first = ndi.binary_dilation(walk, structure=np.ones((3, 3), bool)) & ring       # ring row touching the floor
    def add(px, py):
        px = int(px); py = int(py)
        if (px, py) in seen or not (0 <= px < Wc - PT + 1 and 0 <= py < Hc - PT + 1): return
        if not all(CL[py + dy, px + dx] == 4 for dx in range(PT) for dy in range(PT)): return
        for (qx, qy, _) in pil:
            if abs(qx - px) < PT and abs(qy - py) < PT: return
        seen.add((px, py))
        b = min(h[iy_[py + dy, px + dx], ix_[py + dy, px + dx]] for dx in range(PT) for dy in range(PT))
        pil.append((px, py, b))
    dist, (iy_, ix_) = ndi.distance_transform_edt(~walk, return_indices=True)
    for axis in ('x', 'y'):
        runs = []
        if axis == 'x':
            for y in range(Hc):
                x = 0
                while x < Wc:
                    if first[y, x]:
                        s = x
                        while x + 1 < Wc and first[y, x + 1]: x += 1
                        runs.append(((s, y), (x, y)))
                    x += 1
        else:
            for x in range(Wc):
                y = 0
                while y < Hc:
                    if first[y, x]:
                        s = y
                        while y + 1 < Hc and first[y + 1, x]: y += 1
                        runs.append(((x, s), (x, y)))
                    y += 1
        for (a, b) in runs:
            n = abs(b[0] - a[0]) + abs(b[1] - a[1]) + 1
            if n * PS < 6: continue
            add(a[0], a[1]); add(b[0] - (1 if axis == 'x' else 0), b[1] - (1 if axis == 'y' else 0))
            m = max(1, int(math.ceil(n * PS / 12.0)))
            for q in range(1, m):
                t = a[0] + (b[0] - a[0]) * q / m, a[1] + (b[1] - a[1]) * q / m
                add(t[0], t[1])
    for g in gates:
        for (gx, gy) in g['tiles']:
            for dx, dy in ((0, -PT), (0, 1), (-PT, 0), (1, 0)):
                add(gx + dx, gy + dy)
    return pil

RECTS = {}
TERC = ter
def paint(HT, CL, BASE, tint_walk=True):
    """painter back-to-front; returns rgb, Z, face(0 none/1 top/2 front), tile id, class buffers (native px)."""
    hmax = np.nanmax(HT); OFF = int(HERO_CELLS * CELL + 8 * hmax + 16)
    Hp = int(math.ceil(DYT * Hc) + OFF + 40); Wp = int(Wc * CT)
    rgb = np.zeros((Hp, Wp, 3), np.float32); Z = np.full((Hp, Wp), np.inf, np.float32)
    face = np.zeros((Hp, Wp), np.uint8); tid = np.full((Hp, Wp), -1, np.int32); cls = np.zeros((Hp, Wp), np.uint8)
    area = np.zeros(Hc * Wc, int)
    def row_of(y, h): return DYT * y - CELL * h + OFF
    for y in range(Hc):
        for x in range(Wc):
            h = HT[y, x]
            if np.isnan(h): continue
            c = CL[y, x]; top, front = PAL[c]
            # subtle terrace shading by height inside a class
            sx0, sx1 = int(round(x * CT)), int(round((x + 1) * CT))
            r0, r1 = int(round(row_of(y, h))), int(round(row_of(y + 1, h)))
            col = np.array(top, np.float32)
            if c in (1, 2, 3): col = col * (0.94 + 0.06 * ((x + y) % 2))
            if c == 2 and TERC[y, x] >= 3: col = np.minimum(col * (1.0 + 0.06 * (TERC[y, x] - 2)), 255)
            zc = -(y + 0.5) * PS * COS71 - h * SIN71
            zrow = -(((np.arange(r0, r1) - OFF + CELL * h) / DYT) * PS) * COS71 - h * SIN71     # A1 input: Z continuous across the top face
            rgb[r0:r1, sx0:sx1] = col; Z[r0:r1, sx0:sx1] = zrow[:, None]; face[r0:r1, sx0:sx1] = 1; tid[r0:r1, sx0:sx1] = y * Wc + x; cls[r0:r1, sx0:sx1] = c
            area[y * Wc + x] = (r1 - r0) * (sx1 - sx0); RECTS[y * Wc + x] = (r0, r1, sx0, sx1)
            # front face
            hs = HT[y + 1, x] if y + 1 < Hc else np.nan
            if np.isnan(hs):
                drop = WALL_H if c in (4,) else (PILLAR_H if c == 5 else 2.0)
                hs = h - drop if c != 5 else BASE[y, x] if not np.isnan(BASE[y, x]) else h - PILLAR_H
                if c == 4: hs = BASE[y, x]
            if hs < h - 1e-6:
                f0, f1 = r1, int(round(row_of(y + 1, hs)))
                for r in range(f0, f1):
                    hh = (DYT * (y + 1) - (r - OFF)) / CELL      # world height at this row
                    t = np.clip((h - hh) / max(h - hs, 1e-6), 0, 1)
                    fc = np.array(front, np.float32) * (0.92 - 0.30 * t)    # darker towards the foot
                    rgb[r, sx0:sx1] = fc; Z[r, sx0:sx1] = -(y + 1) * PS * COS71 - hh * SIN71; face[r, sx0:sx1] = 2; tid[r, sx0:sx1] = y * Wc + x; cls[r, sx0:sx1] = c
    return rgb, Z, face, tid, cls, area, OFF

def trim(img, mask, pad=10):
    ys_, xs_ = np.where(mask)
    return (max(ys_.min() - pad, 0), ys_.max() + pad, max(xs_.min() - pad, 0), xs_.max() + pad)

BGC = np.array([26, 22, 38], np.float32)
def finish(rgb, mask, box):
    out = np.where(mask[..., None], rgb, BGC)
    r0, r1, c0, c1 = box
    return out[r0:r1, c0:c1]

def depth_pass(rgb, Z, face, cls, mask, light=0.4, core=0.55, ao=0.8, ao_s=3.0, fog=0.5, bl=(3, 8), edges=True):
    out = rgb.copy(); Zm = np.where(mask, Z, np.nan)
    zmin, zmax = np.nanmin(Zm), np.nanmax(Zm)
    d01 = np.where(mask, (Zm - zmin) / (zmax - zmin + 1e-6), 0)
    # tops lit, fronts a bit darker (normal shading)
    out = out * np.where(face == 2, 0.90, 1.0)[..., None]
    # ambient occlusion: where a closer surface (smaller Z) lies within ao_s px, darken the farther one
    Zf = np.where(mask, Z, 9.0)
    zclose = ndi.minimum_filter(Zf, size=int(2 * ao_s + 1))
    delta = np.clip((Z - zclose) / 3.0, 0, 1) * mask
    delta = ndi.gaussian_filter(delta, ao_s * 0.5)
    out = out * (1 - ao * 0.45 * delta)[..., None]
    # fog by depth (A1: f = 0.42 d^1.2 * fog)
    f = (0.42 * np.power(d01, 1.2) * fog)[..., None]
    out = out * (1 - f) + FOGC * f
    # edges: depth jumps (near side) + top/front creases
    if edges:
        edge = np.zeros(mask.shape, bool)
        for sh in ((0, 1), (1, 0), (0, -1), (-1, 0)):
            nb = np.roll(Zf, sh, axis=(0, 1)); nm = np.roll(mask, sh, axis=(0, 1))
            edge |= mask & nm & ((nb - Z) > 1.6)          # neighbour is much farther -> I am the near silhouette
        edge |= mask & ~ndi.binary_erosion(mask)         # outer silhouette
        out[edge] = out[edge] * 0.42
        # lip: light line on the last row of a top face that has a front face under it
        lipm = (face == 1) & (np.roll(face, -1, axis=0) == 2)
        out[lipm] = np.minimum(out[lipm] * 1.22 + 6, 255)
    # backlight from the real openings (doorways)
    Lm = (cls == 6).astype(np.float32)
    g = 0.55 * ndi.gaussian_filter(Lm, bl[0]) + 0.35 * ndi.gaussian_filter(Lm, bl[1])
    out = out * (1 - core * Lm[..., None]) + BACKC * (core * Lm)[..., None]
    out = out + g[..., None] * BACKC * 0.8 * light
    return np.clip(out, 0, 255)

def save(arr, name, scale=3):
    im = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))
    im = im.resize((im.width * scale, im.height * scale), Image.NEAREST)
    im.save(f'{OUT}/{name}.png'); return im

# ------------------------------------------------------------------ routes + checks
def bfs(heights_, start, allow_all=False):
    seen = {start}; q = [start]; par = {start: None}
    while q:
        x, y = q.pop(0)
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            xx, yy = x + dx, y + dy
            if 0 <= xx < Wc and 0 <= yy < Hc and walk[yy, xx] and (xx, yy) not in seen:
                if abs(heights_[yy, xx] - heights_[y, x]) <= CLIMB + 1e-6:
                    seen.add((xx, yy)); par[(xx, yy)] = (x, y); q.append((xx, yy))
    return seen, par

def path_to(par, goal):
    p = []; cur = goal
    while cur is not None: p.append(cur); cur = par[cur]
    return p[::-1]

report = {'plan_scale_cells_per_tile': PS, 'room': RID, 'cell_px': CELL, 'ground_px_per_cell': round(DY, 3), 'wall_px': round(WALL_H * CELL), 'pillar_px': round(PILLAR_H * CELL),
          'terrace_jump_cells': round(TER_JUMP, 2), 'climb_cells': round(CLIMB, 2), 'room_tiles_walkable': int(walk.sum()),
          'gates': [{'rooms': g['rooms'], 'tiles': len(g['tiles'])} for g in gates],
          'connectors': [{'k': e['k'], 'dac_native_w_x_run': e['nat'], 'rule_w_x_run': e['new'], 'fits': e['ok'], 'vessel_grown_tiles': len(e['grown']), 'nofit_tiles_before_growth(map x,y,why)': e['bad'][:8], 'from_terrace_base': e['lowb'], 'to_terrace_base': e['highb']} for e in exp]}

# ------------------------------------------------------------------ stage A: DAC plan (top view)
def stage_plan():
    im = np.zeros((Hc * 8, Wc * 8, 3), np.float32) + BGC
    for y in range(Hc):
        for x in range(Wc):
            c = None
            if walk[y, x]:
                v = hfl[y, x] / (8 * KSC + 12); c = np.array([60 + 160 * min(v, 1.2) / 1.2] * 3) * np.array([1.0, 0.95, 0.8])
                if stairC[y, x] >= 0 or isbridge[y, x]: c = np.array([240, 200, 90])
            elif other_walk[y, x]: c = np.array([60, 66, 86])
            elif mine[y, x]: c = np.array([86, 50, 56])
            if c is not None: im[y * 8:(y + 1) * 8, x * 8:(x + 1) * 8] = c
    pil = Image.fromarray(im.astype(np.uint8)).resize((Wc * 24, Hc * 24), Image.NEAREST)
    dr = ImageDraw.Draw(pil)
    for g in gates:
        dr.rectangle([min(t[0] for t in g['tiles']) * 24 - 2, min(t[1] for t in g['tiles']) * 24 - 2, (max(t[0] for t in g['tiles']) + 1) * 24 + 2, (max(t[1] for t in g['tiles']) + 1) * 24 + 2], outline=(80, 220, 255), width=2)
        dr.text((g['cx'] * 24, g['cy'] * 24 - 14), '->' + ','.join(map(str, g['rooms'])), fill=(80, 220, 255))
    pil.save(f'{OUT}/A_plan.png'); return pil

stage_plan()

# ------------------------------------------------------------------ stages B..E
stages = {}
h_native = heights(False); h_exp = heights(True)
for name, h, walls, pillars in (('B_floors_native', h_native, False, False), ('C_connector_expanded', h_exp, False, False), ('D_walls_pillars', h_exp, True, True)):
    walk = walk_native if name.startswith('B') else walkX
    HT, CL, BASE, pil = build_surface(h, walls, pillars)
    rgb, Z, face, tid, cls, area, OFF = paint(HT, CL, BASE)
    mask = face > 0; box = trim(rgb, mask)
    stages[name] = dict(HT=HT, CL=CL, BASE=BASE, rgb=rgb, Z=Z, face=face, tid=tid, cls=cls, area=area, OFF=OFF, box=box, mask=mask, pil=pil)
    save(finish(rgb, mask, box), name)
walk = walkX
D_ = stages['D_walls_pillars']
report['pillars'] = {'count': len(D_['pil']), 'hand_declarations': 0, 'rule': 'PROV: ends of straight wall runs + every <=12 cells + gate jambs'}
walls_n = int((D_['CL'] == 4).sum()); report['wall_tiles'] = walls_n

# visibility of walkable floor (2.5D occlusion gate)
vis = []
tid = D_['tid']; face = D_['face']
for y in range(Hc):
    for x in range(Wc):
        if walk[y, x]:
            a = D_['area'][y * Wc + x]
            if a > 0:
                n = int(((tid == y * Wc + x) & (face == 1)).sum()); vis.append(n / a)
vis = np.array(vis)
report['floor_visibility'] = {'tiles': int(len(vis)), 'mean': round(float(vis.mean()), 3), 'tiles_below_50pct': int((vis < 0.5).sum()), 'tiles_below_90pct': int((vis < 0.9).sum()), 'fully_hidden': int((vis < 0.01).sum())}

# who hides the fully hidden floor tiles
from collections import Counter
brk = Counter()
for y in range(Hc):
    for x in range(Wc):
        if walk[y, x] and (y * Wc + x) in RECTS:
            r0_, r1_, a_, b_ = RECTS[y * Wc + x]
            if r1_ > r0_ and ((tid[r0_:r1_, a_:b_] == y * Wc + x) & (face[r0_:r1_, a_:b_] == 1)).sum() < 0.01 * D_['area'][y * Wc + x]:
                reg = tid[r0_:r1_, a_:b_]; fc = face[r0_:r1_, a_:b_]
                vals, cnts = np.unique(reg, return_counts=True); t_ = int(vals[np.argmax(cnts)])
                ty_, tx_ = divmod(t_, Wc); kind = {1: 'floor low', 2: 'floor high', 3: 'stair/ramp', 4: 'wall/rail', 5: 'pillar', 6: 'doorway'}.get(int(D_['CL'][ty_, tx_]), '?')
                f_ = 'top' if np.bincount(fc.ravel(), minlength=3)[1] >= np.bincount(fc.ravel(), minlength=3)[2] else 'front face'
                brk[f'{kind} {f_}'] += 1
report['hidden_floor_tiles_covered_by'] = dict(brk)
# stage E: depth pass over stage D
rgbE = depth_pass(D_['rgb'], D_['Z'], D_['face'], D_['cls'], D_['mask'])
OFF = D_['OFF']

# hero + route (pauta check on the CONVERTED heights)
ORI = {o['id']: o for o in d['orient']}
# X -> Y comes from the REAL DAC3 route (stake PROXY -> goal PROXY over the window, /tmp/mock25d/dump3.js): the stretch of the route inside this room.
ROUTE = json.load(open('/tmp/mock25d/route.json'))
rt_idx = [i for i, (x, y) in enumerate(ROUTE['path']) if rm[y, x] == RID]
assert rt_idx and rt_idx == list(range(rt_idx[0], rt_idx[-1] + 1)), 'the route must cross this room in ONE stretch'
seg_map = [tuple(ROUTE['path'][i]) for i in rt_idx]
seg_c = [to_c(x, y) for x, y in seg_map]
prev_r = CHAIN[CI - 1] if CI > 0 else None; next_r = CHAIN[CI + 1] if CI < len(CHAIN) - 1 else None
kinds = {'entry': f'route enters from room {prev_r}' if prev_r else 'stake PROXY (start of the chain probe route)',
         'exit': f'route leaves to room {next_r}' if next_r else 'goal PROXY (end of the chain probe route)'}
st, gl = seg_c[0], seg_c[-1]
reach25, par25 = bfs(h_exp, st); walk = walk_native; reach_native, par_nat = bfs(h_native, st); walk = walkX
dac_region = {(x, y) for y in range(Hc) for x in range(Wc) if walk_native[y, x] and regC[y, x] == regC[st[1], st[0]]}
route = path_to(par25, gl) if gl in reach25 else None
miss = sorted(dac_region - reach25)
report['unreached_tiles_xy_fine_dh'] = [[x, y, int(fineC[y, x]), round(float(max(abs(h_exp[y, x] - h_exp[y + dy, x + dx]) for dx, dy in ((1,0),(-1,0),(0,1),(0,-1)) if 0 <= x+dx < Wc and 0 <= y+dy < Hc and walk[y+dy, x+dx])), 2)] for x, y in miss][:20]
report.update({'chain_index': CI, 'prev_room': prev_r, 'next_room': next_r, 'entry_kind': kinds['entry'], 'exit_kind': kinds['exit'], 'yaw_used': 180, 'yaw_orient': ORI[RID]['yaw'], 'dir_orient': ORI[RID]['dir']})
seg_ok = all(walk[y, x] for x, y in seg_c) and all(abs(h_exp[b_[1], b_[0]] - h_exp[a_[1], a_[0]]) <= CLIMB + 1e-6 for a_, b_ in zip(seg_c, seg_c[1:]))
seg_ok_native = all(abs(h_native[b_[1], b_[0]] - h_native[a_[1], a_[0]]) <= CLIMB + 1e-6 for a_, b_ in zip(seg_c, seg_c[1:]))
report['dac_route_stretch'] = {'tiles': len(seg_c), 'valid_on_converted_heights': bool(seg_ok), 'valid_on_native_heights': bool(seg_ok_native), 'terraces': sorted({int(ter[y, x]) for x, y in seg_c})}
report['pauta_check'] = {'from_entry_tile': list(st), 'to_exit_tile': list(gl), 'reachable_in_2_5D': gl in reach25,
                         'route_tiles': len(route) if route else None, 'reach_2_5D_tiles': len(reach25), 'reach_native_dac_heights_tiles': len(reach_native),
                         'dac_region_tiles_of_room': len(dac_region), 'same_set_as_DAC_region': reach25 == dac_region, 'same_set_as_native_DAC_heights_inside_room': reach25 == reach_native,
                         'only_in_2_5D': len(reach25 - dac_region), 'only_in_DAC': len(dac_region - reach25)}

def to_map(x, y): return (int(x1 - x), int(y1 - y))
json.dump({'room': RID, 'ps': PS, 'KSC': KSC, 'climb': CLIMB,
           'pairs': [{'own': list(to_map(*a)), 'nb_room': r, 'nb': list(to_map(*b))} for a, b, r in gate_pairs],
           'h': {f'{to_map(x, y)[0]},{to_map(x, y)[1]}': round(float(h_exp[y, x]), 4) for y in range(Hc) for x in range(Wc) if walk[y, x]},
           'h_native': {f'{to_map(x, y)[0]},{to_map(x, y)[1]}': round(float(h_native[y, x]), 4) for y in range(Hc) for x in range(Wc) if walk[y, x]},
           'entry_map': list(to_map(*st)), 'exit_map': list(to_map(*gl))}, open(f'{OUT}/gates_room{RID}.json', 'w'))
def to_px(x, y, h): return (x * CT + CT / 2, DYT * (y + 0.5) - CELL * h + OFF)
img = Image.fromarray(np.where(D_['mask'][..., None], rgbE, BGC).astype(np.uint8))
dr = ImageDraw.Draw(img)
if route:
    pts = [to_px(x, y, h_exp[y, x]) for x, y in route]
    for i in range(0, len(pts) - 1, 1):
        if i % 2 == 0: dr.line([pts[i], pts[i + 1]], fill=(255, 90, 90), width=1)
hx, hy = to_px(*st, h_exp[st[1], st[0]])
dr.rectangle([hx - 6, hy - 32, hx + 6, hy], fill=(255, 214, 74), outline=(30, 20, 10))      # hero placeholder 32 px tall (4 cells)
gx, gy = to_px(*gl, h_exp[gl[1], gl[0]])
dr.polygon([(gx, gy - 14), (gx + 6, gy - 7), (gx, gy), (gx - 6, gy - 7)], fill=(120, 255, 160), outline=(10, 40, 20))
r0, r1, c0, c1 = D_['box']
imgE = img.crop((c0, r0, c1, r1)); imgE = imgE.resize((imgE.width * 3, imgE.height * 3), Image.NEAREST); imgE.save(f'{OUT}/E_depth.png')
stages['E'] = None

# ------------------------------------------------------------------ A1 input export (real Z, normals, ids, hero billboard)
Z_NEAR = 84.0                                                      # PROV: nearest visible point of every room at 84 cells from the camera (X3 slices start at 84)
Zc = D_['Z'].astype(np.float64); msk = D_['mask']; cl = D_['cls']
zmin_ = Zc[msk].min()
prof = np.where(msk, Zc - zmin_ + Z_NEAR, np.nan).astype(np.float32)
idmap = np.zeros(8, np.uint8); idmap[1], idmap[2], idmap[3], idmap[4], idmap[5], idmap[6] = 1, 2, 3, 5, 8, 6
ids = np.where(msk, idmap[cl], 0).astype(np.uint8)
nrm = np.zeros(msk.shape + (3,), np.float16)
nrm[D_['face'] == 1] = (0, 0, 1); nrm[D_['face'] == 2] = (0, -1, 0)        # (east, north, up): tops face up, fronts face the camera (south)
rgbA = D_['rgb'].copy()
# hero billboard 12 x 32 px, feet at the centre of a route tile, Z = depth of its feet (constant), occluded by anything nearer.
# The tile is the route tile of this room where the hero is most visible (the gate tiles often sit behind the rail / jamb pillars).
def hero_place(fx_, fy_, draw):
    hf = to_px(fx_, fy_, h_exp[fy_, fx_]); zf = float(-(fy_ + 0.5) * PS * COS71 - h_exp[fy_, fx_] * SIN71 - zmin_ + Z_NEAR)
    x0_, x1_, y0_, y1_ = int(round(hf[0] - 6)), int(round(hf[0] + 6)), int(round(hf[1] - 32)), int(round(hf[1]))
    n = 0
    for yy_ in range(y0_, y1_):
        for xx_ in range(x0_, x1_):
            if 0 <= yy_ < prof.shape[0] and 0 <= xx_ < prof.shape[1] and (np.isnan(prof[yy_, xx_]) or zf < prof[yy_, xx_]):
                n += 1
                if draw:
                    edge_ = yy_ in (y0_, y1_ - 1) or xx_ in (x0_, x1_ - 1)
                    rgbA[yy_, xx_] = (30, 20, 10) if edge_ else ((255, 214, 74) if yy_ >= y0_ + 9 else (236, 190, 150))
                    prof[yy_, xx_] = zf; ids[yy_, xx_] = 7; nrm[yy_, xx_] = (0, -0.95, 0.31)
    return n, hf, zf
cands = [(hero_place(x_, y_, False)[0], -i_) for i_, (x_, y_) in enumerate(seg_c)]
bi = -max(cands)[1]; hero_tile = seg_c[bi]
_, hfeet, Zh_ = hero_place(hero_tile[0], hero_tile[1], True)
rgbA = np.where((ids > 0)[..., None], rgbA, BGC)
ys_, xs_ = np.where(ids > 0); PAD = 40
bx = (max(ys_.min() - PAD, 0), min(ys_.max() + PAD, prof.shape[0]), max(xs_.min() - PAD, 0), min(xs_.max() + PAD, prof.shape[1]))
def cr(a): return a[bx[0]:bx[1], bx[2]:bx[3]]
def pad_to(a, fill):
    return a
rgbS = np.where(D_['mask'][..., None], rgbE, BGC)
np.savez_compressed(f'{OUT}/A1in_room{RID}.npz', rgb=cr(rgbA).astype(np.uint8), prof_real=cr(prof), normal=cr(nrm), ids=cr(ids), rgb_simple=cr(rgbS).astype(np.uint8),
                    hero_feet=np.array([hfeet[0] - bx[2], hfeet[1] - bx[0]], np.float32), Zh=np.float32(Zh_), ps=np.float32(PS), z_near=np.float32(Z_NEAR))
report['a1_input'] = {'shape_hw': [int(bx[1] - bx[0]), int(bx[3] - bx[2])], 'Z_range': [float(np.nanmin(prof)), float(np.nanmax(prof))], 'Zh': Zh_, 'hero_px_visible': int((ids == 7).sum()), 'hero_route_index': int(bi), 'hero_tile_crop': list(hero_tile), 'route_tiles': len(seg_c), 'Z_NEAR_PROV': Z_NEAR}

# ------------------------------------------------------------------ contact sheet
names = [('A_plan', 'A  DAC3 plan (top view)'), ('B_floors_native', 'B  planimetric 71 deg, DAC connector'), ('C_connector_expanded', 'C  + connector w(D) x run(D)'),
         ('D_walls_pillars', 'D  + walls + pillars'), ('E_depth', 'E  + depth pass (Z real)')]
ims = [Image.open(f'{OUT}/{n}.png').convert('RGB') for n, _ in names]
hh = max(i.height for i in ims) + 30
ww = sum(i.width for i in ims) + 12 * (len(ims) + 1)
sheet = Image.new('RGB', (ww, hh), (18, 15, 28)); dr = ImageDraw.Draw(sheet); x = 12
for (n, t), i in zip(names, ims):
    sheet.paste(i, (x, 26)); dr.text((x, 8), t, fill=(236, 232, 247)); x += i.width + 12
sheet.save(f'{OUT}/sheet_room{RID}.png')
json.dump(report, open(f'{OUT}/report_room{RID}.json', 'w'), indent=1, default=str)
print(json.dumps(report, indent=1, default=str))
