#!/usr/bin/env python3
"""STAGE 3 · VISTA DEL JUEZ, correction of PR #192 (go 2026-12-19, step 5): four new tests, each with its NAMED mutation that must turn it red. Needs Chromium (render_y10.js) and the loop run
tools/ui/out/vista_juez_y10/loop3 (python3 tools/vista/loop.py ...). The older tests (tools/vista/test_vista.py) stay as they are.

  python3 tools/vista/test_vista_corr.py [--loop DIR] [--mut]

  C1 the render panel (canvas clientWidth x clientHeight) is EXACTLY the frame of the judge shot as the estimator crops it (1320x740 for the 1323x742 shot)       M6 another viewport (1500x900) -> RED
  C2 the table is computed by re-reading the PNG of the final render with the estimator (same function, same boot): the table's render values equal that re-read    M7 hero size / feet from the renderer's own box -> RED
  C3 the hero box of a render is the bbox of the sprite PIXELS and it differs from the renderer's box by <= 2 px                                                    M8 the box shifted by 5 px -> RED
  C4 the table is reported with boot >= 120 (it refuses a shot read with fewer resamples)                                                                          M9 the check removed (a boot-30 read is accepted) -> RED
 -- retouches of 2026-12-19 (R3, R5) --
  C2 now reads OUR render from the repo (docs/crystallizers/03-stage/shots/vista_juez/y10/render_final.{png,json}); only the judge's reading needs tools/ui/out/ (a test that needs it is SKIPPED, saying so, when it is missing)
  C5 the verticals rows say "inside" for the judge against himself and for the render with the judge's camera (the final render)                                      M10 the old rule (the render's regression inside the judge's CI) -> RED
  C6 a render with the pitch +6 deg is OUTSIDE on the verticals (a) row (derived against derived). MEASURED, NOT ASSERTED: the long-edge residual to the image's OWN pinhole does not see a pitch error (+0.22 / +0.20 deg at +6)   M11 row (a) dropped -> RED
  C7 the derived lean is compared with the derived lean (not the regression with the derivation)                                                                     M12 the judge's regression against the render's derived lean -> RED
  C8 the three hero rows never count in the fidelity block (table and markdown)                                                                                        M13 the hero rows counted in the fidelity block -> RED"""
import os, sys, json, shutil, argparse, time
import numpy as np, cv2
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..')); sys.path.insert(0, HERE)
import estimar as E, loop as L, tabla as TB
OUT = os.path.join(ROOT, 'tools/ui/out/vista_juez_y10/test'); os.makedirs(OUT, exist_ok=True)
VIEWPORT = '1600x873'


def c1(loop_dir, viewport=VIEWPORT):
    shot = json.load(open(os.path.join(loop_dir, 'shot.json'))); want = (shot['frame']['w'], shot['frame']['h'])
    srv = L.Server(viewport)
    try: rep = srv.shoot(json.load(open(os.path.join(ROOT, 'data/vista_y10_remake.json')))['vista'], os.path.join(OUT, 'c1.png'))
    finally: srv.close()
    got = (rep['w'], rep['h']); return got == want, 'panel %dx%d against the shot frame %dx%d (viewport %s)' % (got + want + (viewport,))


REPO = os.path.join(ROOT, 'docs/crystallizers/03-stage/shots/vista_juez/y10')


def judge_json(loop_dir):
    p = os.path.join(loop_dir, 'shot.json'); return json.load(open(p)) if os.path.exists(p) else None


def c2(loop_dir):
    """(i) the estimator's reading stored next to OUR render in the repo equals a new reading of the PNG (six numbers, derived lean, the long edges); (ii) when the judge's reading exists, the table's render values equal that re-read."""
    Rj = json.load(open(os.path.join(REPO, 'render_final.json'))); box = Rj['hero_size']['box']
    est = E.estimate(cv2.imread(os.path.join(REPO, 'render_final.png'), cv2.IMREAD_UNCHANGED), box, boot=Rj['pitch']['n_boot'])
    want = dict(pitch=est['pitch']['value'], fov=est['convergence']['value'], stretch=est['stretch']['value'], hero_size=est['hero_size']['value'], feet_x=est['feet']['x'], feet_y=est['feet']['y'], lean_pred=est['lean']['pred'])
    have = dict(pitch=Rj['pitch']['value'], fov=Rj['convergence']['value'], stretch=Rj['stretch']['value'], hero_size=Rj['hero_size']['value'], feet_x=Rj['feet']['x'], feet_y=Rj['feet']['y'], lean_pred=Rj['lean']['pred'])
    bad = {k: (have[k], want[k]) for k in want if abs(have[k] - want[k]) > 1e-6}
    res_new = [round(r['res_deg'], 6) for r in est['lean']['long_segments']]; res_old = [round(r['res_deg'], 6) for r in Rj['lean']['long_segments']]
    if res_new != res_old: bad['long_edges'] = (res_old, res_new)
    msg = 'the render_final.json of the repo against a new read of render_final.png: %s' % ('equal (<= 1e-6) on the six numbers, the derived lean and the %d long edges' % len(res_new) if not bad else 'differs on %s' % {k: str(v)[:60] for k, v in bad.items()})
    ok = not bad
    if judge_json(loop_dir) is not None:
        T = TB.build(loop_dir, render_dir=REPO); got = {r['id']: r['render'] for r in T['rows']}
        bad2 = {k: (got[k], want[k]) for k in got if abs(got[k] - want[k]) > 1e-6}; ok &= not bad2
        msg += '; the table (with the judge\'s reading) %s' % ('equal to the re-read on all six' if not bad2 else 'differs on %s' % {k: '%.6f vs %.6f' % v for k, v in bad2.items()})
    else: msg += '; (the table part SKIPPED: no judge reading in %s)' % loop_dir
    return ok, msg


def c3(loop_dir):
    L_ = json.load(open(os.path.join(loop_dir, 'loop.json'))); v = json.load(open(os.path.join(ROOT, 'data/vista_y10_remake.json')))['vista']
    srv = L.Server(VIEWPORT)
    try: rep = srv.shoot(v, os.path.join(OUT, 'c3.png'))
    finally: srv.close()
    used = L.hbox(rep); rb = rep['hero']['box']; gap = max(abs(a - b) for a, b in zip(used, rb))
    ok = gap <= 2.0 and L_['hero_box_gap_px']['max'] <= 2.0
    return ok, 'box of the sprite pixels %s against the renderer box %s: max %.2f px (the loop: max %.2f px over %d renders)' % ([round(q, 1) for q in used], [round(q, 1) for q in rb], gap, L_['hero_box_gap_px']['max'], L_['hero_box_gap_px']['n'])


def c4(loop_dir):
    tmp = os.path.join(OUT, 'c4_loop'); shutil.rmtree(tmp, ignore_errors=True); shutil.copytree(loop_dir, tmp)
    L_ = json.load(open(os.path.join(tmp, 'loop.json'))); toma = json.load(open(os.path.join(ROOT, 'tools/vista/tomas/juez_3f_Y10.json')))
    est = E.estimate(cv2.imread(os.path.join(ROOT, 'tools/ui/out/vista_juez_y10/juez/juez_3f_Y10.png'), cv2.IMREAD_UNCHANGED), toma['hero_box_px'], boot=30); json.dump(est, open(os.path.join(tmp, 'shot.json'), 'w'))
    try: TB.build(tmp); return False, 'a shot read with boot 30 was ACCEPTED by the table'
    except AssertionError as e: return True, 'a shot read with boot 30 is refused: %s' % e


def tol():
    return json.load(open(os.path.join(ROOT, 'tools/vista/tolerancia.json')))


def c5(loop_dir):
    J = judge_json(loop_dir)
    if J is None: return True, 'SKIPPED: no judge reading (tools/ui/out/.../shot.json)'
    R = json.load(open(os.path.join(REPO, 'render_final.json'))); t = tol()
    self_ = TB.verticals(J['lean'], J['lean'], t); rep = TB.verticals(J['lean'], R['lean'], t)
    ok = all(v['inside'] for v in (self_['derived'], self_['edges'], rep['derived'], rep['edges']))
    return ok, 'judge against himself: (a) %s (b) %s; render with the judge camera: (a) %s diff %+.2f deg, (b) %s median abs %.2f deg' % ('inside' if self_['derived']['inside'] else 'OUT', 'inside' if self_['edges']['inside'] else 'OUT', 'inside' if rep['derived']['inside'] else 'OUT', rep['derived']['diff'], 'inside' if rep['edges']['inside'] else 'OUT', rep['edges']['render']['all']['median_abs'])


_C6 = {}


def c6(loop_dir):
    """The render with the pitch +6 deg: shot once (cached for the mutation), read with the estimator, compared with the judge (or, without his reading, with the final render)."""
    if 'lean' not in _C6:
        v = json.load(open(os.path.join(ROOT, 'data/vista_y10_remake.json')))['vista']; v = dict(v, pitch=v['pitch'] + 6.0); srv = L.Server(VIEWPORT); png = os.path.join(OUT, 'c6_pitch_plus6.png')
        try: rep = srv.shoot(v, png)
        finally: srv.close()
        est = E.estimate(cv2.imread(png, cv2.IMREAD_UNCHANGED), L.hbox(rep), boot=2); _C6['lean'] = est['lean']; _C6['fit'] = (est['pitch']['value'], est['convergence']['value'])
    ref = judge_json(loop_dir) or json.load(open(os.path.join(REPO, 'render_final.json'))); t = tol(); V = TB.verticals(ref['lean'], _C6['lean'], t)
    own = [r['res_deg'] for r in _C6['lean']['long_segments']]
    return (not V['derived']['inside']), 'pitch +6: the estimator reads pitch %.2f / FOV %.2f; (a) derived lean %.2f against %.2f = %+.2f deg -> %s (tolerance %g); measured, not asserted: the %d long edges against the image\'s OWN pinhole give %s deg (a pitch error is invisible to that residual)' % (*_C6['fit'], V['derived']['render'], V['derived']['judge'], V['derived']['diff'], 'inside' if V['derived']['inside'] else 'OUT', t['fidelity']['verticals']['derived_diff_deg'], len(own), [round(r, 2) for r in own])


def c7(loop_dir):
    J = judge_json(loop_dir) or json.load(open(os.path.join(REPO, 'render_final.json'))); R = json.load(open(os.path.join(REPO, 'render_final.json'))); V = TB.verticals(J['lean'], R['lean'], tol())['derived']
    ok = abs(V['judge'] - J['lean']['pred']) < 1e-9 and abs(V['render'] - R['lean']['pred']) < 1e-9 and abs(J['lean']['pred'] - J['lean']['value']) > 1.0
    return ok, 'row (a) compares %.3f with %.3f = the derived leans (the judge\'s regression %.2f is not what is compared)' % (V['judge'], V['render'], J['lean']['value'])


def c8(loop_dir):
    J = judge_json(loop_dir) or json.load(open(os.path.join(REPO, 'render_final.json')))
    d = os.path.join(OUT, 'c8_loop'); shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
    for f in ('loop.json',): shutil.copy(os.path.join(loop_dir, f), d)
    json.dump(J, open(os.path.join(d, 'shot.json'), 'w')); T = TB.build(d, render_dir=REPO)
    fid = [r['id'] for r in T['rows'] if r['fidelity']]; md = TB.markdown(T); block = md[md.index('**Fidelity**'):]
    bad = [h for h in TB.HERO if h in fid]; bad += [r['label'] for r in T['rows'] if r['id'] in TB.HERO and r['label'] in block]
    return not bad, 'fidelity rows: %s; the hero rows %s the fidelity block of the markdown' % (fid, 'are not in' if not bad else 'ARE in')


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--loop', default=os.path.join(ROOT, 'tools/ui/out/vista_juez_y10/loop3')); ap.add_argument('--mut', action='store_true'); a = ap.parse_args(); t0 = time.time(); ok = True
    for name, fn in [('C1 panel', c1), ('C2 repo render equals its re-read', c2), ('C3 sprite box <= 2 px', c3), ('C4 boot >= 120', c4), ('C5 verticals rows inside (judge vs himself, render with his camera)', c5), ('C6 pitch +6 is OUT on the derived row', c6), ('C7 derived against derived', c7), ('C8 hero rows never in fidelity', c8)]:
        r, msg = fn(a.loop); ok &= r; print(('PASS ' if r else 'FAIL ') + name + ': ' + msg, flush=True)
    if a.mut:
        muts = []
        r, msg = c1(a.loop, '1500x900'); muts.append(('M6 another viewport', not r, msg))
        TB.HOOKS['from_renderer'] = True
        try: r, msg = c2(a.loop)
        finally: TB.HOOKS.pop('from_renderer')
        muts.append(('M7 hero numbers from the renderer box', not r, msg))
        L.MUT['box_shift'] = 5
        try: r, msg = c3(a.loop)
        finally: L.MUT.pop('box_shift')
        muts.append(('M8 box shifted by 5 px', not r, msg))
        TB.HOOKS['allow_low_boot'] = True
        try: r, msg = c4(a.loop)
        finally: TB.HOOKS.pop('allow_low_boot')
        muts.append(('M9 boot check removed', not r, msg))
        for hook, name, fn in (('old_rule', 'M10 the old rule (regression inside the judge CI)', c5), ('edges_only', 'M11 row (a) dropped', c6), ('mix_derived', 'M12 regression against derived', c7), ('hero_in_fidelity', 'M13 hero rows in the fidelity block', c8)):
            TB.HOOKS[hook] = True
            try: r, msg = fn(a.loop)
            finally: TB.HOOKS.pop(hook)
            muts.append((name, not r, msg))
        for n, red, msg in muts: print(('RED   ' if red else 'GREEN (NOT caught) ') + n + ': ' + msg, flush=True); ok &= red
    print('%s in %.0f s' % ('ALL PASSED' if ok else 'FAILURES', time.time() - t0)); sys.exit(0 if ok else 1)


if __name__ == '__main__':
    main()
