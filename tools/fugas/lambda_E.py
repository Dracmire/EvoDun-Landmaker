#!/usr/bin/env python3
"""E of the judge shots (DQ3 3F, OT2) under the dial between 0 and 2 vanishing points, at the viewer's camera.

Cell = Cam 6 (pitch 25, FOV 30 -> f = 1.866 frame heights); nothing is fitted per shot. Models: N0 (parallel), and the
conversion T_lam of tools/fugas/coord_t1.py for lam 0 (1 vanishing point), 0.5 (1.5) and 1 (2, Cam 6), plus the dial in steps of
0.1. The ruler is the one of matrix.py (vp.score, 2.5 deg, weight = length). Also the lean of the near-vertical edges of each
shot (vp.vertical_lean) turned into the lam that has that lean at the shot's own row-independent slope.

    python3 tools/fugas/lambda_E.py --judge <folder with juez_3f_*.png> --refs <refs folder> [--out <folder>]
"""
import argparse, json, math, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import vp, matrix as MX, run as R
from sets import SETS
from coord_t1 import E_lam, vp_params

PITCH = 25.0
F6 = 0.5 / math.tan(math.radians(15.0))
LAMS = [round(0.1 * i, 1) for i in range(11)]
SHOTS = [('Y10', 'dq3_3f', 'dq3_Y10'), ('Y11', 'dq3_3f', 'dq3_Y11'), ('Y16', 'dq3_3f', 'dq3_Y16'), ('h24', 'dq3_3f', 'dq3_H24'),
         ('X0', 'dq3_3f', 'dq3_X0'), ('X3', 'dq3_3f', 'dq3_X3'), ('X5', 'dq3_3f', 'dq3_X4'),
         ('ot2_03', 'ot2', 'ot2_03'), ('ot2_09', 'ot2', 'ot2_09'), ('ot2_13', 'ot2', 'ot2_13'),
         ('ot2_16', 'ot2', 'ot2_16'), ('ot2_20', 'ot2', 'ot2_20'), ('ot2_dun0058', 'ot2', 'ot2_dun0058')]


def lean_slope_of_lam(lam):
    """slope of the near-vertical edges (deg per frame height) that T_lam predicts at the Cam 6 cell: 57.3 tan(alpha) / f"""
    th, _, iv, _ = vp_params(lam, PITCH, F6)
    return -math.degrees(math.tan(th) * iv)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--judge', required=True)
    ap.add_argument('--refs', required=True)
    ap.add_argument('--out', default=None)
    a = ap.parse_args()
    out = {'pitch': PITCH, 'f': F6, 'lams': LAMS, 'shots': {}}
    lam_grid = np.linspace(0, 1, 101)
    for nm, st, key in SHOTS:
        entry = SETS[st][key]
        crop, gray, _ = R.load(entry, a.refs, a.judge)
        seg = R.segments_of(gray, entry)
        e0 = float(vp.score(seg, [math.radians(PITCH)], [0.0], [0.0], [0.0])[0])
        curve = [E_lam(seg, l, PITCH, F6) for l in LAMS]
        fine = np.array([E_lam(seg, l, PITCH, F6) for l in lam_grid])
        k = int(fine.argmax())
        lean = vp.vertical_lean(seg)
        slopes = np.array([lean_slope_of_lam(l) for l in lam_grid])
        lam_lean = None
        if lean:
            j = int(np.abs(slopes - lean['slope']).argmin())
            lam_lean = [float(lam_grid[int(np.abs(slopes - lean[q]).argmin())]) for q in ('lo', 'slope', 'hi')]
        out['shots'][nm] = {'nseg': int(len(seg['w'])), 'N0': round(e0 * 100, 1), 'curve': [round(x * 100, 1) for x in curve],
                            'best_lam': float(lam_grid[k]), 'best_E': round(float(fine[k]) * 100, 1),
                            'lean': None if not lean else {kk: round(lean[kk], 2) for kk in ('n', 'slope', 'lo', 'hi')},
                            'lam_from_lean': lam_lean}
        s = out['shots'][nm]
        print(f"{nm:12} N0 {s['N0']:5.1f} | lam 0 {s['curve'][0]:5.1f}  .5 {s['curve'][5]:5.1f}  1 {s['curve'][10]:5.1f} | mejor lam {s['best_lam']:.2f} E {s['best_E']:5.1f} | lean {s['lean'] and s['lean']['slope']} lam(lean) {lam_lean}")
    print('lean predicho por lam (grados por H):', {l: round(lean_slope_of_lam(l), 1) for l in (0.25, 0.5, 0.75, 1.0)})
    if a.out:
        json.dump(out, open(os.path.join(a.out, 'dial_fugas_jueces.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
