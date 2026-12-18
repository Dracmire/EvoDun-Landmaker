#!/usr/bin/env python3
"""STAGE 3 · SONDA HD-2D ROUND 3, part A, step 3: the (sigma, theta) of room Y10 against the judge shot with the SAME metric E as the fit that gave EFF_5F (tools/fugas/fit_tk.py: LSD segments, vp.score, grid sigma 0.3..2.0 x theta 0..45), and the same
blind fit on OUR renders of the room (tools/sonda_hd2d/dump_s_table.js) at every depth stretch s of the normalizer: does the effective (sigma, theta) that the viewer shows depend on s?
    python3 tools/sonda_hd2d/fit_s.py --judge <folder with juez_3f_Y10.png> --table <OUT folder of dump_s_table.js> [--out <json>]
The judge frame is third-party: read from --judge, never written; the JSON carries numbers only."""
import argparse, json, os, sys
import numpy as np
import cv2
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'fugas'))
import fit_tk as FT, run as R
from sets import SETS

ap = argparse.ArgumentParser(); ap.add_argument('--judge', required=True); ap.add_argument('--table', required=True); ap.add_argument('--out'); ap.add_argument('--boot', type=int, default=200); a = ap.parse_args()
PAR = FT.grid_params(25.0); rng = np.random.default_rng(7)
entry = SETS['dq3_3f']['dq3_Y10']
crop, gray, _ = R.load(entry, None, a.judge); seg = R.segments_of(gray, entry)
rj, Ej = FT.analyse('Y10', seg, PAR, rng, a.boot, 0, 25.0); rj.pop('held')
I = lambda s, t: (int(np.argmin(abs(FT.SIG - s))), int(np.argmin(abs(FT.THE - t))))
out = dict(judge=dict(sigma=rj['sigma'], theta=rj['theta'], E_best=rj['E_best'], E_default=rj['E_default'], range=rj['range'], shape=rj['shape'], region=rj['region'], E_at_declared=float(Ej[I(0.9, 27.5)]), declared=[0.9, 27.5], fugas=rj['fugas'], D_eff=rj['D_eff']), renders=[])
print(f"judge Y10: sigma {rj['sigma']} theta {rj['theta']} E* {rj['E_best']:.1f} (default {rj['E_default']:.1f}), E at the declared (0.9, 27.5) {out['judge']['E_at_declared']:.1f}, range {rj['range']:.1f}, {rj['shape']['kind']}")
tab = json.load(open(os.path.join(a.table, 's_table', 'table.json')))
for row in tab['rows']:
    if row['id'] == 'T_off': continue
    im = cv2.imread(os.path.join(a.table, 's_table', row['id'] + '.png'), cv2.IMREAD_COLOR); h, w = im.shape[:2]; g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY)
    e2 = dict(crop=(0, 0, w, h), masks=[[(w / 2 - 50, h / 2 - 70), (w / 2 + 50, h / 2 - 70), (w / 2 + 50, h / 2 + 60), (w / 2 - 50, h / 2 + 60)]])
    r, E = FT.analyse(row['id'], R.segments_of(g, e2), PAR, rng, a.boot, 0, 25.0); r.pop('held')
    out['renders'].append(dict(id=row['id'], s=row.get('s'), ratio=row['tile']['depthOverWidth'], sigma=r['sigma'], theta=r['theta'], E_best=r['E_best'], range=r['range'], shape=r['shape']['kind'], region=r['region']))
    print(f"render {row['id']:9} tile ratio {row['tile']['depthOverWidth']:.3f}: blind fit sigma {r['sigma']} theta {r['theta']} E* {r['E_best']:.1f} range {r['range']:.1f} {r['shape']['kind']} boot sigma {r['region']['sigma'][0]:.1f}-{r['region']['sigma'][2]:.1f} theta {r['region']['theta'][0]:.1f}-{r['region']['theta'][2]:.1f}")
if a.out: open(a.out, 'w').write(json.dumps(out, indent=1, sort_keys=True))
