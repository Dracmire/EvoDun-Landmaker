#!/usr/bin/env python3
"""STAGE 3 · VISTA DEL JUEZ, round 3 of PR #192: the COVERAGE of the bootstrap CI of f (fugas_f.fit_f), MEASURED (not asserted anywhere): the p_i of each committed block (judge / render x (a) long edges / (b) regression segments) are
kept, m_i = f_true p_i + N(0, 0.5 deg) is drawn 300 times for f_true in {0.5, 1}, each draw gets the same CI (600 resamples) and we count how often the CI contains f_true. Also the analytic 95 % width sigma / sqrt(sum p^2) x 3.92.
Homoscedastic noise of 0.5 deg is an ASSUMPTION of this check (the real residuals are not: see the README); it says what the method does when the model is right.
  python3 tools/vista/fugas_f_coverage.py [--out FILE.json]"""
import os, sys, json, argparse
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import fugas_f as F
REPO = os.path.abspath(os.path.join(HERE, '..', '..', 'docs/crystallizers/03-stage/shots/vista_juez/y10'))
ap = argparse.ArgumentParser(); ap.add_argument('--out'); a = ap.parse_args()
C = json.load(open(os.path.join(REPO, 'fugas_f.json'))); rng = np.random.default_rng(1); out = []
for nm in ('judge', 'render'):
    for lab in ('a_long', 'b_regression'):
        p = np.array([r['pred_deg'] for r in C[nm]['edges'][lab]['rows']]); n = len(p); se = 0.5 / np.sqrt((p * p).sum())
        for ft in (0.5, 1.0):
            hit = 0; w = []
            for _ in range(300):
                e = F.fit_f(ft * p + rng.normal(0, 0.5, n), p, boot=600, seed=int(rng.integers(1e9))); hit += e['lo'] <= ft <= e['hi']; w.append(e['hi'] - e['lo'])
            out.append(dict(image=nm, reading=lab, n=n, f_true=ft, coverage=hit / 300, mean_ci_width=float(np.mean(w)), analytic_width=float(2 * 1.96 * se), sigma_deg=0.5, draws=300, boot=600))
            print('%s %s n %d f %.1f: coverage %.2f, mean CI width %.3f (analytic %.3f)' % (nm, lab, n, ft, hit / 300, np.mean(w), 2 * 1.96 * se))
if a.out: json.dump(out, open(a.out, 'w'), indent=1)
