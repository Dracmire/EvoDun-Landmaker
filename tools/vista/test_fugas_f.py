#!/usr/bin/env python3
"""STAGE 3 · VISTA DEL JUEZ, round 3 of PR #192 (go 2026-12-20): tests of the MEASURE of f (tools/vista/fugas_f.py), each with its NAMED mutation that must turn it red.
Existing tests (test_vista.py, test_vista_corr.py) are not touched. No tolerance of the viewer is chosen here: the tests pin what the measure DOES (formula, resamples, the control, what is dropped), not a verdict.

  python3 tools/vista/test_fugas_f.py [--mut]

  F1 f of the committed table = sum(m p) / sum(p^2) recomputed by hand from the committed edges (no intercept), and the CI contains it                   M1 a model with intercept -> RED     M2 the lean with the sign flipped -> RED
  F2 the committed numbers are REPRODUCED by re-reading our render (repo) with the estimator (fit, edges, f, CI, bootstrap seed fixed); the judge's too when tools/ui/out/ exists (else SKIPPED, said)
                                                                                                                                                       M3 the exact (y dependent) prediction as the primary p -> RED
  F3 >= 1000 resamples in every block (the go asks for >= 1000)                                                                                       M4 100 resamples -> RED
  F4 the method RESOLVES f: m = f p + noise (0.5 deg) on the p and x of the judge's regression segments and of the render's recovers f in {0, 0.5, 1} (exactly with no noise, within 5 SE with noise; the CI is not collapsed)
     (the leverage is what the table prints; this is the check that the code does not collapse the CI)                                                  M5 no resampling spread -> RED
  F5 the render's "without x863" reading drops exactly the row at (863, 139) (n - 1) and moves f                                                         M6 the outlier never removed -> RED
  F6 the free 3-DOF fit is a SEPARATE block: its f is measured against ITS OWN prediction (p_free), not against the centred pinhole's                     M7 the free block against the centred prediction -> RED
  F7 the markdown carries the CONTROL (the render rows) next to the judge's, both readings and the free-fit block                                       M8 the control dropped from the markdown -> RED
  F9 x863 against the scene (committed x863_geometry.json): its pieces are 4 WORLD-VERTICAL `south` polygon edges, each leaning like the pinhole of the fit (|lean - pred| < 0.3 deg), no `rail-*` polygon within 6 px,
     no non-vertical polygon edge on it; the other 7 long edges too have no rail polygon near and >= 1 world-vertical piece                                       M9 DIST 25 px -> RED   M10 the parallel condition dropped -> RED
  F10 the committed x863_geometry.json is REPRODUCED from the sonda dump (tools/ui/out/vista_juez_y10/sonda/f0.json; SKIPPED, said, when it is missing)       (same mutations)
  F8 the premise of the question: the judge's 5 long edges are not at the centre (|p_i| >= 1 deg, |x_i| >= 0.1) and all lie right of it (measured; pins the data, no mutation)"""
import os, sys, json, argparse, time, copy
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..')); sys.path.insert(0, HERE)
import fugas_f as F, x863_geometry as G
REPO = os.path.join(ROOT, 'docs/crystallizers/03-stage/shots/vista_juez/y10')
JUDGE_DIR = os.path.join(ROOT, 'tools/ui/out/vista_juez_y10')
JBOX, RBOX = '625,393,659,472', '623,391,655,470'
RES = []


def committed():
    return json.load(open(os.path.join(REPO, 'fugas_f.json')))


def render_now():
    return F.analyse('render', os.path.join(REPO, 'render_final.png'), RBOX, os.path.join(REPO, 'render_final.json'))


def judge_now():
    png = os.path.join(JUDGE_DIR, 'juez/juez_3f_Y10.png'); js = os.path.join(JUDGE_DIR, 'loop3/shot.json')
    return F.analyse('judge', png, JBOX, js) if os.path.exists(png) and os.path.exists(js) else None


def by_hand(rows, key='pred_deg'):
    m = np.array([r['lean_deg'] for r in rows]); p = np.array([r[key] for r in rows]); return float((m * p).sum() / (p * p).sum())


def f1(C):
    bad = []
    for nm in ('judge', 'render'):
        for lab in ('a_long', 'b_regression'):
            o = C[nm]['edges'][lab]; b = o['f']; h = by_hand(o['rows'])
            if abs(h - b['f']) > 1e-9: bad.append('%s %s: table %.6f by hand %.6f' % (nm, lab, b['f'], h))
            if not (b['lo'] <= b['f'] <= b['hi']): bad.append('%s %s: f outside its own CI' % (nm, lab))
    # and the same computed live by the code under test, from the committed rows (this is what the mutations of the formula change)
    for nm in ('judge', 'render'):
        rows = C[nm]['edges']['a_long']['rows']; live = F.fit_f([r['lean_deg'] for r in rows], [r['pred_deg'] for r in rows])
        if abs(live['f'] - C[nm]['edges']['a_long']['f']['f']) > 1e-9: bad.append('%s (a): live f %.6f against the table %.6f' % (nm, live['f'], C[nm]['edges']['a_long']['f']['f']))
    return not bad, '; '.join(bad) or 'f = sum(m p) / sum(p^2) by hand = table = live code, for judge / render x (a) / (b); f inside its CI'


def same(a, b, tol=1e-9, path=''):
    if isinstance(a, dict):
        for k in a:
            r = same(a[k], b.get(k), tol, path + '/' + str(k))
            if r: return r
        return None
    if isinstance(a, list):
        if len(a) != len(b): return path + ': length %d vs %d' % (len(a), len(b))
        for i, (x, y) in enumerate(zip(a, b)):
            r = same(x, y, tol, path + '[%d]' % i)
            if r: return r
        return None
    if isinstance(a, (int, float)) and isinstance(b, (int, float)): return None if abs(a - b) <= tol else '%s: %r vs %r' % (path, a, b)
    return None if a == b else '%s: %r vs %r' % (path, a, b)


def f2(C):
    r = same(C['render'], render_now()); msgs = ['render reproduced' if not r else 'render: ' + r]; ok = r is None
    J = judge_now()
    if J is None: msgs.append('judge SKIPPED (tools/ui/out/vista_juez_y10 missing)')
    else:
        rj = same(C['judge'], J); ok &= rj is None; msgs.append('judge reproduced' if not rj else 'judge: ' + rj)
    return ok, '; '.join(msgs)


def f3(C):
    n = [b['boot'] for nm in ('judge', 'render') for lab in ('a_long', 'b_regression') for b in [C[nm]['edges'][lab]['f']]]
    live = [F.fit_f([1.0, 2.0, 3.0, 4.0], [1.0, 2.1, 2.9, 4.2])['boot']]
    return min(n + live) >= 1000, 'resamples per block %s, live %s' % (sorted(set(n)), live)


def f4(C):
    """No noise: f recovered exactly. Noise 0.5 deg (seeded): the estimate is within 5 analytic standard errors (sigma / sqrt(sum p^2)) of the truth and the CI is not collapsed (width >= half the analytic 95 % width).
    NOT asserted: the COVERAGE of the bootstrap CI (measured in the README: ~0.80-0.83 with 5-8 edges, 0.91-0.94 with 23-30; a single noisy draw misses a 95 % CI about one time in five at n = 5)."""
    rng = np.random.default_rng(5); bad = []; msgs = []; sig = 0.5
    for nm in ('judge', 'render'):
        for lab in ('a_long', 'b_regression'):
            p = np.array([r['pred_deg'] for r in C[nm]['edges'][lab]['rows']]); se = sig / np.sqrt((p * p).sum())
            for ft in (0.0, 0.5, 1.0):
                e0 = F.fit_f(ft * p, p)
                if abs(e0['f'] - ft) > 1e-9: bad.append('%s %s f=%.1f no noise: %.6f' % (nm, lab, ft, e0['f']))
                e = F.fit_f(ft * p + rng.normal(0, sig, len(p)), p)
                if abs(e['f'] - ft) > 5 * se: bad.append('%s %s f=%.1f noisy: %.3f is more than 5 SE (%.3f) away' % (nm, lab, ft, e['f'], se))
                if e['lo'] is None or e['hi'] is None or (e['hi'] - e['lo']) < 0.5 * 2 * 1.96 * se: bad.append('%s %s f=%.1f: CI collapsed %s..%s (analytic width %.3f)' % (nm, lab, ft, e['lo'], e['hi'], 2 * 1.96 * se))
                else: msgs.append('%s/%s %.1f: %.2f (%.2f..%.2f)' % (nm[0], lab[0], ft, e['f'], e['lo'], e['hi']))
    return not bad, '; '.join(bad[:4]) or 'recovered, no noise exactly and with noise within 5 SE, CI not collapsed: ' + ' | '.join(msgs[:6]) + ' ...'


def f5(C):
    o = C['render']['edges']['a_long']; w = o['f_without_x863']; n = len(o['rows'])
    gone = [r for r in o['rows'] if abs(r['x_px'] - 863) < 2 and abs(r['y_px'] - 139) < 2]
    live = F.block(o['rows'], drop=F.X863)
    ok = len(gone) == 1 and live['n'] == n - 1 and abs(live['f'] - w['f']) < 1e-9 and abs(live['f'] - o['f']['f']) > 1e-6
    return ok, 'rows %d, dropped %d, n %d, f %.4f -> %.4f' % (n, len(gone), live['n'], o['f']['f'], live['f'])


def f6(C):
    bad = []
    for nm in ('judge', 'render'):
        rows = C[nm]['edges']['a_long']['rows']; fr = C[nm]['free']['a_long']['f_free_fit']; own = by_hand(rows, 'p_free'); cen = by_hand(rows, 'pred_deg')
        if abs(fr['f'] - own) > 1e-9: bad.append('%s: stored free f %.6f is not against p_free (%.6f)' % (nm, fr['f'], own))
        if abs(own - cen) < 1e-6: bad.append('%s: p_free equals the centred prediction (nothing separate)' % nm)
    live = F.analyse('render', os.path.join(REPO, 'render_final.png'), RBOX, os.path.join(REPO, 'render_final.json'))['free']['a_long']['f_free_fit']['f']
    if abs(live - C['render']['free']['a_long']['f_free_fit']['f']) > 1e-9: bad.append('render: live free f %.6f vs table' % live)
    return not bad, '; '.join(bad) or 'the free block is measured against its own prediction (judge / render), and differs from the centred one'


def f7(C):
    t = F.md(C); need = ['judge, long edges (a)', 'judge, regression segments (b)', 'render, long edges (a)', 'render, regression segments (b)', 'without x863', 'Free 3-DOF fit']
    miss = [k for k in need if k not in t]; return not miss, 'missing: %s' % miss if miss else 'the markdown has the judge, the control (render), both readings, the outlier reading and the free-fit block'


def f8(C):
    rows = C['judge']['edges']['a_long']['rows']
    ok = len(rows) == 5 and min(abs(r['pred_deg']) for r in rows) >= 1.0 and min(abs(r['x_frac']) for r in rows) >= 0.1 and all(r['x_frac'] > 0 for r in rows)
    return ok, 'n %d, |p| %.2f-%.2f deg, |x| %.2f-%.2f, all right of the centre: %s' % (len(rows), min(abs(r['pred_deg']) for r in rows), max(abs(r['pred_deg']) for r in rows), min(abs(r['x_frac']) for r in rows), max(abs(r['x_frac']) for r in rows), all(r['x_frac'] > 0 for r in rows))


GEO = os.path.join(REPO, 'x863_geometry.json')


def f9(C):
    g = json.load(open(GEO)); e = [e for e in g['edges'] if abs(e['x_px'] - 863) < 2 and abs(e['y_px'] - 139) < 2]
    if len(e) != 1: return False, 'x863 not found'
    e = e[0]; pc = e['pieces']; bad = []
    if len(pc) != 4 or any(r['kind'] != 'south' for r in pc): bad.append('x863 pieces: %s' % [(r['kind']) for r in pc])
    if any(abs(r['screen_lean_deg'] - e['pred_deg']) >= 0.3 for r in pc): bad.append('a piece does not lean like the pinhole: %s vs %.2f' % ([round(r['screen_lean_deg'], 2) for r in pc], e['pred_deg']))
    if e['other_pieces'] != 0 or e['rail_polygons_near']: bad.append('x863: other pieces %d, rail polygons near %d' % (e['other_pieces'], len(e['rail_polygons_near'])))
    for o in g['edges']:
        if o['rail_polygons_near'] or o['world_vertical_pieces'] < 1: bad.append('edge x%.0f: rails %d, vertical pieces %d' % (o['x_px'], len(o['rail_polygons_near']), o['world_vertical_pieces']))
    return not bad, '; '.join(bad[:3]) or 'x863 = 4 world-vertical south wall faces (%s), each leaning %s deg (pinhole %.2f), no rail polygon near, no other edge; the 7 other long edges: no rail polygon, >= 1 world-vertical piece' % ('z ' + ', '.join('%.2f-%.2f' % (r['world_a'][2], r['world_b'][2]) for r in pc), [round(r['screen_lean_deg'], 2) for r in pc], e['pred_deg'])


def f10(C):
    if not os.path.exists(G.DUMP): return True, 'SKIPPED (the sonda dump tools/ui/out/vista_juez_y10/sonda/f0.json is missing)'
    r = same(json.load(open(GEO)), G.analyse(), 1e-6); return r is None, r or 'x863_geometry.json reproduced from the sonda dump'


def run_all(C, quick=False):
    T = [('F1 formula', f1), ('F2 reproduction', f2), ('F3 resamples', f3), ('F4 resolution (synthetic)', f4), ('F5 outlier reading', f5), ('F6 free fit separate', f6), ('F7 markdown', f7), ('F8 premise', f8), ('F9 x863 geometry', f9), ('F10 x863 reproduction', f10)]
    out = []
    for n, fn in T:
        try: out.append((n, *fn(C)))
        except Exception as e: out.append((n, False, 'raised %s: %s' % (type(e).__name__, e)))     # a mutation may break the code under test: that is RED, not a crash of the runner
    return out


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--mut', action='store_true'); a = ap.parse_args(); t0 = time.time(); C = committed(); ok = True
    base = run_all(C)
    for n, r, msg in base: print(('PASS  ' if r else 'FAIL  ') + n + ': ' + msg, flush=True); ok &= r
    if a.mut:
        plan = [('M1 intercept model', 'intercept', ['F1', 'F2']), ('M2 sign flipped', 'sign', ['F1', 'F2']), ('M3 exact prediction as primary', 'p_exact', ['F2']), ('M4 100 resamples', 'boot_small', ['F3', 'F2']),
                ('M5 no resampling spread', 'noboot', ['F4', 'F2']), ('M6 outlier never removed', 'x863_kept', ['F5', 'F2']), ('M7 free block against the centred prediction', 'free_mixed', ['F6', 'F2']), ('M8 control dropped from the markdown', 'drop_control', ['F7'])]
        plan_g = [('M9 DIST 25 px', 'dist_loose', ['F10']), ('M10 the parallel condition dropped', 'no_parallel', ['F10'])]
        for name, hook, expect in plan + plan_g:
            F.HOOKS.clear(); G.HOOKS.clear(); (G.HOOKS if hook in ('dist_loose', 'no_parallel') else F.HOOKS)[hook] = True
            try: res = run_all(C)
            finally: F.HOOKS.clear(); G.HOOKS.clear()
            red = [n.split()[0] for (n, r, _), (_, r0, _) in zip(res, base) if not r and r0]; caught = any(e in red for e in expect)
            print(('RED   ' if caught else 'GREEN (NOT caught) ') + name + ': red %s (expected one of %s)' % (red, expect), flush=True); ok &= caught
    print(('ALL OK' if ok else 'SOMETHING FAILED') + ' in %.0f s' % (time.time() - t0)); sys.exit(0 if ok else 1)


if __name__ == '__main__':
    main()
