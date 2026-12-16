#!/usr/bin/env python3
"""The effective (sigma_eff, theta_eff) the two maqueta examples DECLARE per room (go stage3_ajuste_T_por_sala, part 2), from the judge fit of tools/fugas/fit_tk.py.

Rule (the go's): a room with a judge shot that IDENTIFIES (E range over the grid >= 5 points) takes the optimum of that shot (origen "toma"); every other room takes the per-component MEDIAN of its ROLE (the initial of its name: X, Y, h)
among the fitted rooms (origen "rol"), an ASSUMPTION like lambda_por_sala.json; a shot that does not identify would carry no value of its own (none of the seven DQ3 shots is in that case; the OT2 / Najimi shots are not rooms of the maqueta).
The ridge / held-out flags travel with the value (they are reported, they do not change it). Numbers only: no judge frame is read or written.

    python3 tools/fugas/declare_eff.py <judge_phi25.json> [--phi27 <judge_phi27.json>] [--out <json>] [--js]
"""
import argparse, json, sys
import numpy as np

ROOMS = {0: 'X0', 3: 'X3', 4: 'X4', 5: 'X5', 6: 'X6', 9: 'X9', 10: 'Y10', 11: 'Y11', 12: 'Y12', 13: 'Y13', 14: 'Y14', 15: 'Y15', 16: 'Y16', 17: 'h17', 18: 'h18', 19: 'h19', 20: 'h20', 23: 'h23', 24: 'h24', 25: 'h25'}
SHOTS = ('X0', 'X3', 'X5', 'Y10', 'Y11', 'Y16', 'h24')      # the DQ3 3F shots, one per room (the file juez_3f_X4.png is room X5)


def build(res, res27=None):
    rows = {}
    fit = {}
    for n, r in res['shots'].items():
        if n in SHOTS and r['identifies']:
            fit[n] = r
    for rid, n in ROOMS.items():
        if n in fit:
            r = fit[n]
            row = dict(sigma=r['sigma'], theta=r['theta'], origen='toma', toma=n, fugas=round(r['fugas'], 3), D_eff=round(r['D_eff'], 2), ridge=r['shape']['kind'] == 'ridge', held=round(r['held']['mean'], 2),
                       region_sigma=[round(x, 2) for x in (r['region']['sigma'][0], r['region']['sigma'][2])], region_theta=[round(x, 2) for x in (r['region']['theta'][0], r['region']['theta'][2])],
                       prior=[r['prior']['sigma'], r['prior']['theta']], E_best=round(r['E_best'], 1), E_default=round(r['E_default'], 1))
            if res27 and n in res27['shots']:
                q = res27['shots'][n]
                row['phi27'] = [q['sigma'], q['theta']]
            rows[str(rid)] = row
    for rid, n in ROOMS.items():
        if str(rid) in rows:
            continue
        role = n[0]
        same = [rows[str(k)] for k, m in ROOMS.items() if m[0] == role and str(k) in rows and rows[str(k)]['origen'] == 'toma']
        sg = float(np.median([x['sigma'] for x in same])); th = float(np.median([x['theta'] for x in same]))
        import math
        rows[str(rid)] = dict(sigma=round(sg, 3), theta=round(th, 3), origen='rol', rol=role, de=[x['toma'] for x in same],
                              fugas=round(1 + math.tan(math.radians(th)) / math.tan(math.radians(25)), 3), D_eff=round(19.2374 / sg, 2))
    return dict(phi=res['phi'], rule='toma if the shot identifies (E range >= 5); otherwise the per-component median of the role among the fitted rooms (ASSUMPTION)', rooms={k: rows[k] for k in sorted(rows, key=int)})


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('fit')
    ap.add_argument('--phi27')
    ap.add_argument('--out')
    ap.add_argument('--js', action='store_true')
    a = ap.parse_args()
    res = json.load(open(a.fit))
    res27 = json.load(open(a.phi27)) if a.phi27 else None
    d = build(res, res27)
    txt = json.dumps(d, indent=1, sort_keys=True)
    if a.out:
        open(a.out, 'w').write(txt)
    if a.js:
        print('{ ' + ', '.join(f"{k}: {{ eff: {{ sigma: {v['sigma']:g}, theta: {v['theta']:g} }}, origen: '{v['origen']}'" + (f", toma: '{v['toma']}'" if v['origen'] == 'toma' else '') + ' }' for k, v in d['rooms'].items()) + ' }')
    else:
        for k, v in d['rooms'].items():
            print(k, ROOMS[int(k)], v['sigma'], v['theta'], v['origen'], v.get('toma', v.get('de')), 'fugas', v['fugas'], 'D_eff', v['D_eff'], 'ridge' if v.get('ridge') else '')


if __name__ == '__main__':
    main()
