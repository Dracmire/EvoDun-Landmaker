#!/usr/bin/env python3
"""Builds data/stage3_sala_trono_larga.json (the deep, furnished throne room of Stage 3) from data/stage3_sala_trono.json.

Usage, from the repository root (needs numpy and scipy):
    python3 -I docs/crystallizers/03-stage/hd2d_sombreado/replicadores/sala_larga.py

Passes, in order:
    1 extend   the room floor is repeated twice towards the back, each copy raised one platform step (x3 in depth)
    2 props    carpet, pillar plinths / capitals / torches, braziers, throne, banners, front wall, guards: all BY RULE
    3 shapes   columns, braziers, torches and posts become round; banners, emblem and throne back get a silhouette
    4 masonry  brick courses on the column shafts
    5 posts    one front post per place

No camera and no T here: the extension is a translation of the world, and walkability comes from the source room.
Room axes: x = across, y = rows (depth; grows towards the camera), height in cells. 3 cells = 1 tile.
"""
import base64
import hashlib
import json
import math
import pathlib
import sys
import zlib
from collections import Counter

import numpy as np
from scipy import ndimage

ROOT = pathlib.Path(__file__).resolve().parents[5]
SRC = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / 'data/stage3_sala_trono.json'
OUT = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else ROOT / 'data/stage3_sala_trono_larga.json'
BIT_N, BIT_S = 1, 2                       # E.s3.salaDac.BITS.N / .S (the walking matrix `paso`)


def decode(v):
    return np.frombuffer(zlib.decompress(base64.b64decode(v['zb64'])), dtype=v['dtype']).reshape(v['shape']).copy()


def encode(v, a):
    v['shape'] = list(a.shape)
    v['md5'] = hashlib.md5(a.tobytes()).hexdigest()
    v['zb64'] = base64.b64encode(zlib.compress(a.tobytes(), 9)).decode()


def interior_walls(cl, h):
    """Wall blobs (class 3) inside the walkable rectangle, and that rectangle."""
    floor = (cl == 1) | (cl == 2)
    rows = np.where(floor.any(1))[0]
    cols = np.where(floor.any(0))[0]
    r0, r1, c0, c1 = int(rows[0]), int(rows[-1]) + 1, int(cols[0]), int(cols[-1]) + 1
    inner = (cl == 3).copy()
    inner[:, :c0] = False
    inner[:, c1:] = False
    inner[:r0] = False
    inner[r1:] = False
    labels, _ = ndimage.label(inner)
    return labels, (r0, r1, c0, c1)


# ------------------------------------------------------------------ 1. extend
def extend(d):
    """new(x, row, height) = old(x, row - L*k, height + step*k), k = 0, 1, 2."""
    M = {k: decode(v) for k, v in d['matrices'].items()}
    E = d['etiquetas']
    EM = {k: decode(v) for k, v in E.items() if isinstance(v, dict) and 'zb64' in v}
    H0, W = M['clase'].shape
    FLOOR, BACK, FRONT = (36, 96), (24, 36), (96, 102)   # rows of the source: room floor, back wall, front wall
    L = FLOOR[1] - FLOOR[0]                              # 60 rows = 20 tiles
    step = float(M['altura'][FLOOR[0], 81])              # height of the throne platform = the rise of one copy
    blocks = [(BACK, 0, 2), (FLOOR, 0, 2), (FLOOR, L, 1), (FLOOR, 2 * L, 0), (FRONT, 2 * L, 0)]   # (source rows, row offset, steps up)
    H1 = H0 + 2 * L

    def build(a):
        out = np.full((H1, W), a[0, 0], a.dtype)
        for (r0, r1), off, _ in blocks:
            out[r0 + off:r1 + off] = a[r0:r1]
        return out

    N = {k: (build(v) if v.shape == (H0, W) else v) for k, v in M.items()}
    NE = {k: build(v) for k, v in EM.items()}
    for (r0, r1), off, k in blocks:
        s = slice(r0 + off, r1 + off)
        used = N['clase'][s] != 0
        N['altura'][s][used] += np.float32(step * k)
        wall = N['clase'][s] == 3
        N['soporte'][s][wall] += np.float32(step * k)
    for top in (36 + L, 36 + 2 * L):                     # seams: open the walking step between one copy and the platform behind it
        both = N['caminable'][top] & N['caminable'][top - 1]
        N['paso'][top][both] |= BIT_N
        N['paso'][top - 1][both] |= BIT_S
        print('extend: seam at row', top, 'open cells', int(both.sum()))
    for k, v in d['matrices'].items():
        if N[k].shape != M[k].shape:
            encode(v, N[k])
    for k in NE:
        encode(E[k], NE[k])
    E['shape'] = d['shape'] = [H1, W]
    if 'cells' in E.get('lab', {}):
        E['lab']['cells'] = int(((NE['pa_v2'] >= 0) | (N['own'] >= 0)).sum())
    for g in E['groups']:
        g['cells'] = int((np.where(NE['pa_v2'] >= 0, NE['pa_v2'], N['own']) == g['id']).sum())
    d['hero'] = [d['hero'][0], d['hero'][1] + 2 * L]
    print('extend: shape', d['shape'], 'hero', d['hero'], 'step', round(step, 3))


# ------------------------------------------------------------------ 2. props by rule
STONE, STONE_L, GOLD, RED = [112, 104, 122], [150, 140, 150], [190, 150, 62], [140, 30, 44]
FIRE, FIRE_L, IRON, TRIM = [236, 120, 40], [255, 206, 92], [52, 46, 60], [132, 112, 100]
GUARD_PAL = {'o': [30, 24, 40], 'h': [176, 180, 196], 's': [232, 190, 150], 'e': [40, 30, 50],
             'c': [134, 34, 46], 'C': [176, 52, 58], 'b': [214, 178, 64], 'l': [70, 66, 84]}


def props(d):
    cl, h = decode(d['matrices']['clase']), decode(d['matrices']['altura'])
    labels, (r0, r1, c0, c1) = interior_walls(cl, h)
    axis = (c0 + c1) / 2                                  # central axis of the walkable floor
    level = {r: float(h[r, int(axis)]) for r in range(r0, r1) if ((cl[r] == 1) | (cl[r] == 2)).any()}
    at = lambda y: level[min(max(int(y), r0), r1 - 1)]
    half = 12                                             # carpet half width
    A = {'carpet': {'x0': int(axis - half), 'x1': int(axis + half), 'trim': 1, 'y0': r0, 'y1': r1,
                    'red': [128, 32, 44], 'gold': [186, 148, 70]}, 'boxes': [], 'sprites': []}
    group = [None]                                        # painting order key: [x0, x1, front row]

    def box(x0, x1, y0, y1, z0, z1, rgb, tx='wallFace', top=None, k='prop'):
        A['boxes'].append({'g': group[0] or [x0, x1, y1], 'x0': x0, 'x1': x1, 'y0': y0, 'y1': y1, 'z0': z0, 'z1': z1,
                           'rgb': rgb, 'top': top or rgb, 'tx': tx, 'k': k})

    # pillars (every interior wall blob at least 6 cells tall): plinth, capital and a torch on the south face
    pillars = []
    for ys, xs in ndimage.find_objects(labels):
        top, base = float(h[ys, xs].max()), float(h[ys.stop, xs.start])
        if top - base < 6:
            continue
        pillars.append((ys.start, ys.stop, xs.start, xs.stop))
        group[0] = [xs.start - 1, xs.stop + 1, ys.stop + 1.1]
        box(xs.start - 0.6, xs.stop + 0.6, ys.start, ys.stop + 0.6, base, base + 1.6, TRIM)
        box(xs.start - 1, xs.stop + 1, ys.start - 0.5, ys.stop + 1, top - 2.0, top + 0.6, TRIM, k='capital')
        cx = (xs.start + xs.stop) / 2
        box(cx - 0.8, cx + 0.8, ys.stop, ys.stop + 1.1, base + 7.4, base + 8.6, IRON, 'shaft')
        box(cx - 0.6, cx + 0.6, ys.stop + 0.2, ys.stop + 0.9, base + 8.6, base + 9.6, FIRE, 'cap', top=FIRE_L, k='fire')
        box(cx - 0.3, cx + 0.3, ys.stop + 0.3, ys.stop + 0.7, base + 9.6, base + 10.5, FIRE_L, 'cap', k='fire')
    group[0] = None
    # braziers at both ends of every flight of steps
    changes = [y for y in range(r0 + 1, r1) if level[y] < level[y - 1] - 0.1]
    flights = []
    for y in changes:
        if flights and y - flights[-1][1] <= 8:
            flights[-1][1] = y
        else:
            flights.append([y, y])
    for a, b in flights:
        for y in (a - 4, b):
            for x in (axis - half - 7, axis + half + 4):
                z = at(y + 2)
                group[0] = [x - 0.4, x + 3.4, y + 3.4]
                box(x, x + 3, y, y + 3, z, z + 2.6, STONE, 'shaft')
                box(x - 0.4, x + 3.4, y - 0.4, y + 3.4, z + 2.6, z + 3.4, IRON, 'cap')
                box(x + 0.6, x + 2.4, y + 0.6, y + 2.4, z + 3.4, z + 4.4, FIRE, 'cap', top=FIRE_L, k='fire')
                box(x + 1.0, x + 2.0, y + 1.0, y + 2.0, z + 4.4, z + 5.6, FIRE_L, 'cap', k='fire')
    # throne on the far dais, against the back wall
    zd = at(r0 + 2)
    group[0] = [axis - 7.5, axis + 7.5, r0 + 8]
    box(axis - 7, axis + 7, r0, r0 + 2.5, zd, zd + 15, GOLD, k='throne')
    box(axis - 4.5, axis + 4.5, r0 + 2.5, r0 + 3, zd + 3.5, zd + 12, RED, 'floor', k='throne')
    box(axis - 5.5, axis + 5.5, r0 + 2.5, r0 + 8, zd, zd + 4.4, GOLD, top=RED, k='throne')
    for x in (axis - 7.5, axis + 5.5):
        box(x, x + 2, r0 + 2.5, r0 + 8, zd, zd + 6.8, GOLD, 'shaft', k='throne')
    group[0] = None
    # banners: on the back wall beside the throne, and on the side walls between pillar rows
    for x in (axis - 26, axis + 18):
        group[0] = [x, x + 8, r0 + 0.8]
        box(x, x + 8, r0, r0 + 0.6, zd + 9, zd + 27, RED, 'floor', k='banner')
        box(x, x + 8, r0, r0 + 0.8, zd + 27, zd + 28.2, GOLD, 'cap', k='banner')
        box(x + 2.5, x + 5.5, r0 + 0.6, r0 + 0.8, zd + 15, zd + 21, GOLD, 'cap', k='banner')
    starts = sorted({p[0] for p in pillars})
    for y in [(a + b) / 2 + 3 for a, b in zip(starts, starts[1:])]:
        z = float(h[int(y), c0 + 1])
        for x0, x1 in ((c0, c0 + 0.6), (c1 - 0.6, c1)):
            group[0] = [x0, x1, y + 4]
            box(x0, x1, y - 4, y + 4, z + 8, z + 24, RED, 'floor', k='banner')
            box(x0, x1 + 0.0, y - 4, y + 4, z + 24, z + 25.2, GOLD, 'cap', k='banner')
    group[0] = None
    # foreground: merlons on the front wall, open where the carpet goes in
    for x in range(c0, c1 - 3, 8):
        if x + 4 > axis - half - 4 and x < axis + half + 4:
            continue
        box(x, x + 4, r1 + 1, r1 + 5, float(h[r1 + 2, x]), 3.6, STONE, top=STONE_L, k='merlon')
    for x in (axis - half - 9, axis + half + 3):
        group[0] = [x - 0.6, x + 6.6, r1 + 6.6]
        box(x + 1, x + 5, r1 + 1, r1 + 5, float(h[r1 + 2, int(x)]), 5.0, STONE, top=STONE_L, k='merlon')
        box(x + 0.5, x + 5.5, r1 + 0.5, r1 + 5.5, 5.0, 6.0, STONE_L, 'cap', k='merlon')
    # guards: a pair beside the carpet in the middle of every landing, and a pair by the throne
    A['guard_pal'] = GUARD_PAL
    landings, prev = [], r0
    for a, b in flights + [(r1, r1)]:
        landings.append((prev, a))
        prev = b
    for k, (a, b) in enumerate(landings):
        if b - a < 12:
            continue
        y = r0 + 10 if k == 0 else (a + b) / 2
        off = 11 if k == 0 else half + 3
        for x in (axis - off, axis + off):
            A['sprites'].append({'x': x, 'y': y, 'h': at(y)})
    d['adorno'] = A
    print('props: pillars', len(pillars), 'flights', len(flights), 'boxes', len(A['boxes']), 'guards', len(A['sprites']))


# ------------------------------------------------------------------ 3. round shapes and silhouettes
def shapes(d):
    """12-sided solids of revolution from a profile [[z, radius], ...]; radius flare r(d) = rs + (R - rs) * max(0, 1 - d / 2.72) ** 2."""
    cl, h = decode(d['matrices']['clase']), decode(d['matrices']['altura'])
    H = cl.shape[0]
    labels, (_, _, c0, c1) = interior_walls(cl, h)
    A = d['adorno']
    rounds, flat, columns = [], [], []
    for b in A['boxes']:
        if b['k'] in ('prop', 'capital', 'fire', 'merlon'):
            b['old'] = 1                                   # replaced by round shapes and 2D flames (key 3 brings the boxes back)
    flare = lambda rs, R, dist: rs + (R - rs) * max(0.0, 1 - dist / 2.72) ** 2
    for ys, xs in ndimage.find_objects(labels):
        top, base = float(h[ys, xs].max()), float(h[min(ys.stop, H - 1), xs.start])
        if top - base < 6:
            continue
        cx, cy, Hh = (xs.start + xs.stop) / 2, (ys.start + ys.stop) / 2, top + 0.6 - base
        R, Rb = 4.0, 3.7
        rs = 0.7 * R
        prof = [(0, Rb), (0.8, Rb)] + [(0.8 + s, flare(rs, 3.4, s)) for s in (0, .45, .9, 1.4, 2.0, 2.72)]
        n = int(math.ceil((Hh - 4.2 - 3.52) / 2.0))
        prof += [(3.52 + (Hh - 4.2 - 3.52) * i / n, rs) for i in range(1, n + 1)]
        prof += [(Hh - 4.0, rs + .35), (Hh - 3.62, rs + .35), (Hh - 3.62, rs)]
        prof += [(Hh - 3.62 + s, flare(rs, R, 2.72 - s)) for s in (.5, 1.0, 1.5, 2.0, 2.4, 2.72)]
        prof += [(Hh, R)]
        rounds.append({'kind': 'column', 'cx': cx, 'cy': cy, 'z': base, 'rb': Rb, 'prof': prof, 'mat': None, 'joints': [], 'cap': 1, 'shadow': 4.6})
        flat.append([xs.start, xs.stop, ys.start, ys.stop, c0, c1])   # painted as floor: the round column stands on it
        columns.append((cx, cy, base, rs))
    column_of = lambda x, y: min(columns, key=lambda c: abs(c[0] - x) + abs(c[1] - y))
    merlons = [b for b in A['boxes'] if b['k'] == 'merlon']
    for b in A['boxes']:
        w, dy, hh = round(b['x1'] - b['x0'], 1), round(b['y1'] - b['y0'], 1), round(b['z1'] - b['z0'], 1)
        cx, cy = (b['x0'] + b['x1']) / 2, (b['y0'] + b['y1']) / 2
        if b['k'] == 'prop' and (w, dy, hh) == (3.0, 3.0, 2.6):        # brazier: foot, stem and iron bowl
            prof = [(0, 1.8), (0.5, 1.8), (0.5, 1.25), (1.2, 0.9), (2.0, 0.9), (2.6, 1.3)]
            bowl = [(2.6, 1.3), (3.0, 1.85), (3.5, 2.1), (3.75, 2.0)]
            rounds.append({'kind': 'brazier', 'cx': cx, 'cy': cy, 'z': b['z0'], 'rb': 2.1, 'prof': prof + bowl[1:],
                           'mat': ['ped'] * (len(prof) - 1) + ['iron'] * (len(bowl) - 1), 'joints': [], 'cap': 1, 'shadow': 2.5,
                           'flame': {'z': 3.55, 'w': 3.2, 'h': 4.0}})
        if b['k'] == 'prop' and (w, hh) == (1.6, 1.2):                  # torch cup on the face of its column
            ccx, ccy, _, rs = column_of(cx, cy)
            rounds.append({'kind': 'torch', 'cx': ccx, 'cy': ccy + rs + 0.55, 'z': b['z0'], 'rb': 0.85, 'prof': [(0, 0.35), (0.5, 0.45), (1.2, 0.9)],
                           'mat': ['iron', 'iron'], 'joints': [], 'cap': 1, 'shadow': 0, 'flame': {'z': 1.15, 'w': 1.6, 'h': 2.4}})
        if b['k'] == 'merlon' and b['tx'] == 'wallFace':                # front posts
            caps = [m for m in merlons if m['tx'] == 'cap' and abs((m['x0'] + m['x1']) / 2 - cx) < 1 and abs((m['y0'] + m['y1']) / 2 - cy) < 1]
            zt = max([b['z1']] + [m['z1'] for m in caps])
            Hh, r = zt - b['z0'], min(w, dy) / 2
            prof = [(0, r), (0.6, r), (0.6, r * .78), (Hh - 1.3, r * .78), (Hh - 0.9, r * 1.08), (Hh - 0.25, r * 1.08), (Hh, r * .8)]
            rounds.append({'kind': 'post', 'cx': cx, 'cy': cy, 'z': b['z0'], 'rb': r * 1.08, 'prof': prof,
                           'mat': ['post'] * 5 + ['poststone'], 'joints': [], 'cap': 1, 'shadow': r + 0.6})
        if b['k'] == 'banner':
            if b['tx'] == 'floor':
                b['shape'] = 'point'
            elif b['tx'] == 'cap' and hh > 3:
                b['shape'] = 'diamond'
        if b['k'] == 'throne' and (w, hh) in ((14.0, 15.0), (9.0, 8.5)):
            b['shape'] = 'arch'
    A['round'], A['flat'] = rounds, flat


# ------------------------------------------------------------------ 4. masonry on the shafts
def masonry(d):
    for r in d['adorno']['round']:
        if r['kind'] == 'column':
            r['brick'] = [3.52, r['prof'][-1][0] - 4.0]    # brick courses between the base flare and the capital ring


# ------------------------------------------------------------------ 5. one post per place
def posts(d):
    R = d['adorno']['round']
    all_posts = sorted([r for r in R if r['kind'] == 'post'], key=lambda r: -r['prof'][-1][0])
    keep = []
    for p in all_posts:                                    # a low post that overlaps a taller one is dropped
        if all(abs(p['cx'] - q['cx']) >= p['rb'] + q['rb'] or abs(p['cy'] - q['cy']) >= p['rb'] + q['rb'] for q in keep):
            keep.append(p)
    d['adorno']['round'] = [r for r in R if r['kind'] != 'post' or any(r is k for k in keep)]
    print('posts:', len(all_posts), '->', len(keep))


def main():
    d = json.loads(SRC.read_text())
    extend(d)
    props(d)
    shapes(d)
    masonry(d)
    posts(d)
    d['id'] = d['etiquetas']['id'] = 'stage3_sala_trono_larga'
    d['label'] = d['etiquetas']['label'] = 'Trono de Aliahan x3 (HD-2D)'
    OUT.write_text(json.dumps(d, separators=(',', ':')))
    print('round pieces', dict(Counter(r['kind'] for r in d['adorno']['round'])), '->', OUT)


main()
