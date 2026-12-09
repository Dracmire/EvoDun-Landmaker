#!/usr/bin/env python3
"""h20 PATCH of the maqueta 5F (Stage 5): a railing on the WEST flank of the island of h20 instead of a wall.

AUTHORISED by [U] (2026-12-09 04:51, "ok, solo ponle una baranda o algo asi"): this change and only this one. Every other cell of the maqueta stays as it was.
The source npz (docs/crystallizers/07-stage5/proto_maqueta_5f/vessel_prueba_B_5F.npz, sha256 checked by the derive scripts) is NOT touched; the patch is applied to the arrays read from it, in
tools/derive_maqueta5f.py and tools/derive_maqueta5f_capas.py, so `--check` rebuilds the committed JSONs. Python numpy only; tools/maqueta5f_h20_patch.js is an independent port used by the tests.

What it does (rows y 174-180, 7 rows):
  a) the 14 cells x 110 and x 111 go from wall (clase 3) to FLOOR of h24: every one of the 8 pack matrices takes the value of the neighbour cell x 112 of the same row
     (clase 1, altura -1.5, soporte NaN, caminable 1, nivel -1.5, own 24, face 0);
  b) 7 railings are APPENDED to `rails` as [y, x, k] = [174..180, 109, 2] (cell x 109 is floor of h20, altura 0; k = 2 = the lower floor is to the EAST, like the railings of h19 at x 48).
STOP (SystemExit) when the data is not what the request measured: any of the 14 cells is not exactly (clase 3, altura 5.81, soporte 0, nivel NaN, own -1, caminable 0, face 0), the neighbour x 112 is not floor of h24 at -1.5,
the cell x 109 is not floor of h20 at 0, or a railing of the 7 already exists.
"""
import numpy as np

Y = range(174, 181)          # rows 174..180
X_WALL = (110, 111)          # the cells that stop being wall
X_SRC = 112                  # the neighbour whose values they take
X_RAIL = 109                 # the floor cell of h20 that gets the railing
K_RAIL = 2
NEW_RAILS = [[y, X_RAIL, K_RAIL] for y in Y]
CELLS = [(y, x) for y in Y for x in X_WALL]
MATS = ['clase', 'altura', 'soporte', 'caminable', 'nivel', 'own', 'face', 'rails']
PATCH_ID = 'h20_west_railing_2026-12-09'


def _is(a, v):
    return bool(np.isnan(a)) if isinstance(v, float) and v != v else bool(a == v)


def apply(m):
    """m: dict of numpy arrays holding at least the 8 pack matrices (not modified). Returns a new dict with the 8 matrices patched (other keys are copied as they are)."""
    out = {k: (np.array(v, copy=True) if k in MATS else v) for k, v in m.items()}
    nan = float('nan')
    want = {'clase': 3, 'altura': np.float32(5.81), 'soporte': 0.0, 'nivel': nan, 'own': -1, 'caminable': False, 'face': 0}
    for (y, x) in CELLS:
        for k, v in want.items():
            a = m[k][y, x]
            ok = bool(np.isnan(a)) if k == 'nivel' else bool(a == v)
            if not ok:
                raise SystemExit('STOP: cell (y %d, x %d) %s = %r, the request measured %r' % (y, x, k, a, v))
    for y in Y:
        s = {k: m[k][y, X_SRC] for k in ('clase', 'altura', 'soporte', 'caminable', 'nivel', 'own', 'face')}
        if not (s['clase'] == 1 and s['altura'] == np.float32(-1.5) and s['own'] == 24 and s['nivel'] == -1.5 and bool(s['caminable']) and np.isnan(s['soporte']) and s['face'] == 0):
            raise SystemExit('STOP: neighbour (y %d, x %d) is not floor of h24 at -1.5: %r' % (y, X_SRC, s))
        r = {k: m[k][y, X_RAIL] for k in ('clase', 'altura', 'own')}
        if not (r['clase'] == 1 and r['altura'] == 0 and r['own'] == 20):
            raise SystemExit('STOP: cell (y %d, x %d) is not floor of h20 at 0: %r' % (y, X_RAIL, r))
    old = {tuple(int(v) for v in row) for row in m['rails']}
    if any(tuple(r) in old for r in NEW_RAILS):
        raise SystemExit('STOP: one of the 7 railings already exists')
    for (y, x) in CELLS:
        for k in ('clase', 'altura', 'soporte', 'caminable', 'nivel', 'own', 'face'):
            out[k][y, x] = m[k][y, X_SRC]
    out['rails'] = np.concatenate([np.asarray(m['rails']), np.array(NEW_RAILS, dtype=m['rails'].dtype)], axis=0)
    return out
