#!/usr/bin/env python3
"""Validate the method on the four mocks (known camera): renders N0..N3 x (all, floor, objects)
and runs the same fit. With the integrated image it must give 0, 1, 2 and 3. Usage: python3 tools/fugas/validate.py [--out folder]"""
import argparse, json, os, subprocess, sys, tempfile
import numpy as np, cv2

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import vp
from run import fit_group


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--out', default='')
    ap.add_argument('--boot', type=int, default=20)
    a = ap.parse_args()
    res = {}
    with tempfile.TemporaryDirectory() as tmp:
        subprocess.check_call([sys.executable, os.path.join(HERE, 'mocks', 'render_mocks.py'), '--out', tmp, '--refs'], stdout=subprocess.DEVNULL)
        rng = np.random.default_rng(7)
        for n in ('N0', 'N1', 'N2', 'N3'):
            res[n] = {}
            for k, o in (('all', 'all'), ('obj', 'objects'), ('floor', 'floor')):
                g = cv2.imread(os.path.join(tmp, f'mock_{n}_{o}.png'), 0)
                seg = vp.get_segments(g, minlen_frac=0.05)
                r = fit_group(seg, a.boot, rng)
                res[n][k] = r
                print(f'mock {n} {k:5s} nivel={r["level"]} ({int(round(r["stab"] * a.boot))}/{a.boot}) E=' + ' '.join(f'{e:.3f}' for e in r['E']), flush=True)
    if a.out:
        os.makedirs(a.out, exist_ok=True)
        json.dump(res, open(os.path.join(a.out, 'fugas_mocks.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
