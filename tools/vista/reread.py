#!/usr/bin/env python3
"""Read an image again with the estimator (the same call as the loop's full read: estimar.estimate, boot 120, no ellipse hint) and write the JSON.
  python3 tools/vista/reread.py --png IMG --box x0,y0,x1,y1 --out FILE.json [--boot 120]
Used to refresh shot.json / render_final.json when the estimator gains an output field (the numbers it already had do not change: seed 0, same selection)."""
import os, sys, json, argparse, cv2
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import estimar as E
ap = argparse.ArgumentParser(); ap.add_argument('--png', required=True); ap.add_argument('--box', required=True); ap.add_argument('--out', required=True); ap.add_argument('--boot', type=int, default=120); a = ap.parse_args()
est = E.estimate(cv2.imread(a.png, cv2.IMREAD_UNCHANGED), [float(v) for v in a.box.split(',')], boot=a.boot)
json.dump(est, open(a.out, 'w'), indent=1); print('wrote', a.out, 'pitch %.4f fov %.4f' % (est['pitch']['value'], est['convergence']['value']))
