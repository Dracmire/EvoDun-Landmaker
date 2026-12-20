#!/usr/bin/env python3
"""STAGE 3 · VISTA DEL JUEZ, row T5 (go 2026-12-20, "solo medir"): tests of the MEASURE of the horizon and of the lean of the verticals in three chains (tools/vista/measure_t5.js + tools/vista/t5.py), each with its NAMED mutation that must turn it red.
Existing tests are not touched. No tolerance of the viewer is chosen: these tests pin what the measure DOES (which state each chain is, how each number is derived and that it agrees with a second derivation, that the control sees T), not a verdict.

  python3 tools/vista/test_t5.py [--mut] [--rerun]

  R1 the committed t5.json / t5.md are REPRODUCED from the committed raw (t5/t5_raw.json + chain_*.png: camera numbers + the estimator read of the PNGs; bootstrap seed fixed)
  R2 the three chains are three different STATES: (i) no T (proj 'none'), (ii) T with the normalizer ('cavalier'), (iii) T without it ('identity'), both with the fit declared as the EFFECTIVE (sigma, theta); (ii) and (iii) draw DIFFERENT pictures (greybox polygons, PNG), and (iii) differs from (i)
                                                                                                                                                   M1 T never applied (ii, iii = i) -> RED     M2 normalizer ignored (ii = iii) -> RED
  R3 the lean of a vertical at the panel edge from the camera object = the lean from a SECOND derivation (the nadir vanishing point: atan(x_edge / (VPy - y))), 1e-3 deg; left < 0 < right, centre ~ 0 (the sign convention of estimar.py)       M3 left / right swapped -> RED
  R4 the horizon recomputed from the raw VPs (far and diagonal, finite pixels) = the table's roll and height (1e-6): the line through the VPs, not a far sample                                                  M4 the diagonal VP moved (a test of the test) -> RED
  R5 the SENSITIVITY CONTROL (a T that is not the fit) changes the lean by > 1 deg and the horizon height by > 0.1 H against the fit chains, and (ii) = (iii) in it too: the measure sees T                   M5 the control is the fit itself -> RED
  R6 the reference is the pinhole of the FIT (pitch 23.2265, FOV 24.3320): its edge lean = estimar.lean_pred, NOT the render's own camera; the differences in the table are lean - reference                     M6 the render's camera as the reference -> RED
  R7 the estimator read of chain (i) is the one of the PR's render (render_final.json: pitch 23.246, FOV 24.389), 0.02 deg: same example, same camera (pins the data, no mutation)
  R8 the markdown carries the reference, the three chains, the (ii) - (iii) line, the control and the estimator read                                                                                                   M7 the control left out of the markdown -> RED
  R9 T is declared as the fit: theta_eff = atan(f tan pitch_fit), sigma_eff = the sigma of the camera of (i), and the chains (ii) / (iii) carry exactly those (eff true)
  R10 (--rerun) the raw is REPRODUCED by running measure_t5.js again (browser, ~10 s): same camera numbers to 1e-6"""
import os, sys, json, argparse, copy, subprocess, tempfile
import numpy as np, cv2
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..')); sys.path.insert(0, HERE)
import t5 as Tm, estimar as E
REPO = Tm.REPO; RAWD = Tm.RAW; RES = []


def rec(name, ok, msg=''):
    RES.append((name, bool(ok), msg)); print('%-4s %s %s' % ('PASS' if ok else 'FAIL', name, msg))


def raw():
    return json.load(open(os.path.join(RAWD, 't5_raw.json')))


def check_all(T, R, tag=''):
    """Every check on a built table T and its raw R; returns {name: bool} (used by the mutation runner)."""
    out = {}; C = T['chains']; Rc = {c['chain']: c for c in R['chains']}; M = T['meta']; ref = T['reference']
    # R2
    img = {k: cv2.imread(os.path.join(RAWD, 'chain_%s.png' % k))[:, :, :3].astype(int) for k in ('i', 'ii', 'iii')}
    st = (C['i']['proj'] == 'none' and C['i']['xf'] is None and C['ii']['xf'] and C['iii']['xf'] and C['ii']['xf']['base'] == 'cavalier' and C['iii']['xf']['base'] == 'identity' and C['ii']['xf']['eff'] and C['iii']['xf']['eff'])
    diff = lambda a, b: int((np.abs(img[a] - img[b]).sum(2) > 0).sum())
    pics = diff('ii', 'iii') > 1000 and diff('iii', 'i') > 100 and C['ii']['drawn']['n_vertical'] != C['iii']['drawn']['n_vertical'] and abs(C['ii']['read']['pitch'] - C['iii']['read']['pitch']) > 1e-3
    pics_t = C['ii']['xf'] is not None and C['ii']['xf']['p'] > 0 and Rc['ii']['xfView'] is not None and C['i']['drawn']['n_vertical'] != C['ii']['drawn']['n_vertical']
    out['R2'] = bool(st and pics and pics_t)
    # R3
    ok3 = True
    for k in ('i', 'ii', 'iii'):
        c = C[k]; W, H = c['panel']; vy = c['nadir']['y_frac'] * H; vx = c['nadir']['x_frac'] * W
        for side, x in (('left', 0.0), ('right', float(W))):
            for fy, idx in ((0.25, 0), (0.5, 1), (0.75, 2)):
                y = fy * H; second = np.degrees(np.arctan2(x - vx, vy - y)); first = Rc[k]['lean_deg'][side][idx]
                if k == 'i' or True:
                    pass
                # the nadir VP is the one of y = centre; the second derivation holds at every y for a pinhole (the vertical family converges to ONE point)
                ok3 &= abs(first - second) < 1e-3
        ok3 &= C[k]['lean']['left'] < 0 < C[k]['lean']['right'] and abs(C[k]['lean']['centre']) < 0.01
        # the table's left / right are the raw's y = 50 % values
        ok3 &= abs(C[k]['lean']['left'] - Rc[k]['lean_deg']['left'][1]) < 1e-12 and abs(C[k]['lean']['right'] - Rc[k]['lean_deg']['right'][1]) < 1e-12
    out['R3'] = bool(ok3)
    # R4
    ok4 = True
    for k in ('i', 'ii', 'iii'):
        v = Rc[k]['vps']; far, dia = v['far'], v['dia']; H = C[k]['panel'][1]; W = C[k]['panel'][0]
        rl = np.degrees(np.arctan2(dia[1] - far[1], dia[0] - far[0])); rl = (rl + 90) % 180 - 90
        slope = (dia[1] - far[1]) / (dia[0] - far[0]); yc = far[1] + slope * (W / 2 - far[0])
        ok4 &= abs(rl - C[k]['horizon']['roll_deg']) < 1e-6 and abs(yc / H - C[k]['horizon']['y_at_centre_frac']) < 1e-6
    out['R4'] = bool(ok4)
    # R5
    d_lean = min(abs(C['ii_ctl']['lean']['right'] - C['ii']['lean']['right']), abs(C['iii_ctl']['lean']['right'] - C['iii']['lean']['right']))
    d_hor = min(abs(C['ii_ctl']['horizon']['y_at_centre_frac'] - C['ii']['horizon']['y_at_centre_frac']), abs(C['iii_ctl']['horizon']['y_at_centre_frac'] - C['iii']['horizon']['y_at_centre_frac']))
    out['R5'] = bool(d_lean > 1.0 and d_hor > 0.1 and abs(C['ii_ctl']['lean']['right'] - C['iii_ctl']['lean']['right']) < 1e-3 and C['ii_ctl']['xf'] is not None and abs(C['ii_ctl']['xf']['theta_deg'] - M['control']['theta']) < 1e-6)
    # R6
    W, H = C['i']['panel']; exp = E.lean_pred(M['fit']['pitch'], M['fit']['fov'], W, H)
    out['R6'] = bool(abs(ref['edge_lean_deg'] - exp) < 1e-9 and abs(exp - 9.37) < 0.01 and all(abs(C[k]['lean']['diff_to_fit_right'] - (C[k]['lean']['right'] - exp)) < 1e-9 and abs(C[k]['lean']['diff_to_fit_left'] - (C[k]['lean']['left'] + exp)) < 1e-9 for k in ('i', 'ii', 'iii')) and abs(ref['edge_lean_deg'] - C['i']['lean']['right']) > 0.1)
    # R8
    md = Tm.md(T); out['R8'] = all(s in md for s in ('Pinhole of the fit', '(i) Cam 6, T off', '(ii) normalizer + T', '(iii) T, no normalizer', '(ii) - (iii):', 'Sensitivity control', '| control: normalizer + T (not the fit) | +0.', '| control: T (not the fit), no normalizer | +0.', 'PNG read with the estimator'))
    return out


def run_all(T, R):
    res = check_all(T, R)
    # R1, R7, R9 are pure functions of the committed data (not of the hooks)
    return res


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--mut', action='store_true'); ap.add_argument('--rerun', action='store_true'); a = ap.parse_args()
    R = raw(); T = Tm.build()
    # R1
    cj = json.load(open(os.path.join(REPO, 't5.json'))); cm = open(os.path.join(REPO, 't5.md')).read()
    same = json.loads(json.dumps(T)) == cj; rec('R1 committed t5.json reproduced from the raw', same); rec('R1 committed t5.md reproduced', Tm.md(T) == cm)
    res = check_all(T, R)
    for k, label in (('R2', 'R2 three chains = three states, ii != iii picture, iii != i'), ('R3', 'R3 lean from the camera = lean from the nadir VP (3 y, 2 edges, 3 chains), signs'), ('R4', 'R4 horizon recomputed from the raw VPs'), ('R5', 'R5 the control sees T and (ii) = (iii) in it'), ('R6', 'R6 the reference is the pinhole of the fit'), ('R8', 'R8 markdown carries reference, chains, difference, control, read')):
        rec(label, res[k])
    rf = json.load(open(os.path.join(REPO, 'render_final.json')))
    rd = T['chains']['i']['read']; rec('R7 read of (i) = the PR render (pitch %.3f / FOV %.3f vs %.3f / %.3f)' % (rd['pitch'], rd['fov'], rf['pitch']['value'], rf['convergence']['value']), abs(rd['pitch'] - rf['pitch']['value']) < 0.02 and abs(rd['fov'] - rf['convergence']['value']) < 0.02)
    M = T['meta']; th = np.degrees(np.arctan(M['f'] * np.tan(np.radians(M['fit']['pitch']))))
    ok9 = abs(M['theta_eff_deg'] - th) < 1e-9 and abs(M['sigma_eff'] - T['chains']['i']['sigmaCam']) < 1e-12 and all(abs(T['chains'][k]['xf']['theta_deg'] - th) < 1e-9 for k in ('ii', 'iii')) and all(R2['xfNow']['eff'] and abs(R2['xfNow']['sigma'] - M['sigma_eff']) < 1e-12 for R2 in R['chains'] if R2['chain'] in ('ii', 'iii'))
    rec('R9 T declared as the fit (theta_eff %.4f, sigma_eff %.5f, eff)' % (th, M['sigma_eff']), ok9)
    if a.rerun:
        tmp = tempfile.mkdtemp(prefix='t5_rerun_'); env = dict(os.environ); env.setdefault('NODE_PATH', subprocess.run(['npm', 'root', '-g'], capture_output=True, text=True).stdout.strip())
        pr = subprocess.run(['node', os.path.join(HERE, 'measure_t5.js'), tmp], cwd=ROOT, env=env, capture_output=True, text=True, timeout=300)
        if pr.returncode: rec('R10 re-run of measure_t5.js', False, pr.stderr[-300:])
        else:
            R2 = json.load(open(os.path.join(tmp, 't5_raw.json'))); worst = 0.0
            for c1, c2 in zip(R['chains'], R2['chains']):
                for k in ('lean_deg', 'horizon'):
                    for kk, v in c1[k].items():
                        v2 = c2[k][kk]; v, v2 = (v if isinstance(v, list) else [v]), (v2 if isinstance(v2, list) else [v2])
                        for x, y in zip(v, v2):
                            if isinstance(x, (int, float)) and isinstance(y, (int, float)): worst = max(worst, abs(x - y))
            rec('R10 re-run of measure_t5.js reproduces the camera numbers (worst abs diff %.2e)' % worst, worst < 1e-6 and R2['meta']['errs'] == 0)
    bad = [n for n, ok, _ in RES if not ok]
    if a.mut:
        MUTS = [('M1 T never applied', dict(t_off=1), 'R2'), ('M2 normalizer ignored', dict(norm_ignored=1), 'R2'), ('M3 left / right swapped', dict(lr_swap=1), 'R3'), ('M5 control is the fit', dict(ctl_is_fit=1), 'R5'),
                ('M6 render camera as the reference', dict(ref_cam=1), 'R6'), ('M7 control left out of the markdown', dict(ctl_dropped_md=1), 'R8')]
        for name, hooks, tgt in MUTS:
            Tm.HOOKS.clear(); Tm.HOOKS.update(hooks)
            try: Tm_ = Tm.build(); r = check_all(Tm_, R); red = not r[tgt]
            except Exception as ex: red = True
            Tm.HOOKS.clear(); rec('%s -> %s RED' % (name, tgt), red)
        # M4: a test of the test: the diagonal VP of (ii) moved 40 px down in the raw -> R4 must fail
        R4 = copy.deepcopy(R)
        for c in R4['chains']:
            if c['chain'] == 'ii': c['vps']['dia'][1] += 40
        rec('M4 diagonal VP moved -> R4 RED', not check_all(Tm.build(), R4)['R4'])
        # M8: R3's second derivation against a nadir VP of another chain (ii's nadir used for i): must fail
        R8 = copy.deepcopy(R)
        for c in R8['chains']:
            if c['chain'] == 'ii_ctl': pass
        Tn = Tm.build(); Tn['chains']['i']['nadir'] = dict(Tn['chains']['ii_ctl']['nadir']); rec('M8 nadir VP of another chain -> R3 RED', not check_all(Tn, R)['R3'])
    bad = [n for n, ok, _ in RES if not ok]; print('\n%d checks, %d failed' % (len(RES), len(bad)))
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
