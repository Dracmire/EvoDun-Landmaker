#!/usr/bin/env python3
"""Checks of the T fit by room (go stage3_ajuste_T_por_sala), on the COMMITTED numbers (no judge frame needed):
  (a) coord_tk.py --check (TK = E.xf <= 1e-9 px, group property, vanishing points);
  (b) RECOVERY: the blind fit on our own renders with known (sigma_eff, theta_eff) gives back the known value within ONE grid step in every case (and the known cell lies inside the bootstrap 5-95 % region);
  (c) NAMED MUTATION 'judge pitch instead of cell pitch in the fugas reading': the same fit with phi = 27 on the phi = 25 renders must FAIL the recovery (it would be caught);
  (d) the table the examples declare (ajuste_T_por_sala.json) is the one declare_eff.py derives from the judge fit; the fits are reproducible bit for bit with `fit_tk.py --check` (needs the judge frames, not run here);
  (e) the identifiability rule: a shot with an E range < 5 points is never declared.
    python3 tools/fugas/test_ajuste_T.py"""
import json, os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
R = os.path.join(ROOT, 'docs/crystallizers/03-stage/research/metodologia/fugas/resultados')
sys.path.insert(0, HERE)
import declare_eff as DE
fail = 0


def ok(name, cond, extra=''):
    global fail
    print(('PASS ' if cond else 'FAIL ') + name + ('' if cond else ' ' + str(extra)))
    fail += 0 if cond else 1


r = subprocess.run([sys.executable, os.path.join(HERE, 'coord_tk.py'), '--check'], capture_output=True, text=True)
ok('(a) coord_tk.py --check (TK = E.xf, group property, vanishing points)', r.returncode == 0, r.stdout[-300:])
rec = json.load(open(os.path.join(R, 'ajuste_T_recuperacion.json')))
c = rec['cases']
step = lambda x: abs(x['err_sigma']) <= 0.1001 and abs(x['err_theta']) <= 2.5001
ok(f"(b) recovery: {sum(map(step, c))} of {len(c)} cases within one grid step (sigma 0.1, theta 2.5 deg); worst |err sigma| {max(abs(x['err_sigma']) for x in c):.2f}, |err theta| {max(abs(x['err_theta']) for x in c):.2f}; known cell inside the 5-95 % region in {sum(x['known_in_region'] for x in c)}", all(map(step, c)) and all(x['known_in_region'] for x in c) and len(c) == 28)
mu = json.load(open(os.path.join(R, 'ajuste_T_recuperacion_mutacion_phi27.json')))['cases']
bad = sum(not step(x) for x in mu)
ok(f"(c) mutation 'judge pitch (27) instead of the cell pitch (25)': the recovery FAILS in {bad} of {len(mu)} cases (worst |err theta| {max(abs(x['err_theta']) for x in mu):.1f} deg): caught", bad >= 5)
res = json.load(open(os.path.join(R, 'ajuste_T_juez_phi25.json'))); res27 = json.load(open(os.path.join(R, 'ajuste_T_juez_phi27.json'))); tab = json.load(open(os.path.join(R, 'ajuste_T_por_sala.json')))
ok('(d) ajuste_T_por_sala.json = declare_eff.build(judge fit phi 25, phi 27)', json.dumps(DE.build(res, res27), sort_keys=True) == json.dumps(tab, sort_keys=True))
nid = [k for k, v in res['shots'].items() if not v['identifies']]
ok(f"(e) identifiability rule: shots with E range < 5 ({nid}) are never declared; every declared room 'toma' has a shot with range >= 5", all(res['shots'][v['toma']]['range'] >= 5 for v in tab['rooms'].values() if v['origen'] == 'toma') and nid == ['ot2_dun0058'])
sys.exit(1 if fail else 0)
