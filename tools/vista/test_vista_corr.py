#!/usr/bin/env python3
"""STAGE 3 · VISTA DEL JUEZ, correction of PR #192 (go 2026-12-19, step 5): four new tests, each with its NAMED mutation that must turn it red. Needs Chromium (render_y10.js) and the loop run
tools/ui/out/vista_juez_y10/loop3 (python3 tools/vista/loop.py ...). The older tests (tools/vista/test_vista.py) stay as they are.

  python3 tools/vista/test_vista_corr.py [--loop DIR] [--mut]

  C1 the render panel (canvas clientWidth x clientHeight) is EXACTLY the frame of the judge shot as the estimator crops it (1320x740 for the 1323x742 shot)       M6 another viewport (1500x900) -> RED
  C2 the table is computed by re-reading the PNG of the final render with the estimator (same function, same boot): the table's render values equal that re-read    M7 hero size / feet from the renderer's own box -> RED
  C3 the hero box of a render is the bbox of the sprite PIXELS and it differs from the renderer's box by <= 2 px                                                    M8 the box shifted by 5 px -> RED
  C4 the table is reported with boot >= 120 (it refuses a shot read with fewer resamples)                                                                          M9 the check removed (a boot-30 read is accepted) -> RED"""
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


def c2(loop_dir):
    L_ = json.load(open(os.path.join(loop_dir, 'loop.json'))); box = L_['final_hero']['sprite']['box']
    est = E.estimate(cv2.imread(os.path.join(loop_dir, 'render_final.png'), cv2.IMREAD_UNCHANGED), box, boot=L_['boot'])
    T = TB.build(loop_dir); got = {r['id']: r['render'] for r in T['rows']}
    want = dict(pitch=est['pitch']['value'], fov=est['convergence']['value'], stretch=est['stretch']['value'], hero_size=est['hero_size']['value'], feet_x=est['feet']['x'], feet_y=est['feet']['y'])
    bad = {k: (got[k], want[k]) for k in want if abs(got[k] - want[k]) > 1e-6}
    return not bad, 'the table against the re-read of render_final.png: %s' % ('equal (<= 1e-6) on all six' if not bad else 'differs on %s' % {k: '%.6f vs %.6f' % v for k, v in bad.items()})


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


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--loop', default=os.path.join(ROOT, 'tools/ui/out/vista_juez_y10/loop3')); ap.add_argument('--mut', action='store_true'); a = ap.parse_args(); t0 = time.time(); ok = True
    for name, fn in [('C1 panel', c1), ('C2 table from the re-read PNG', c2), ('C3 sprite box <= 2 px', c3), ('C4 boot >= 120', c4)]:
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
        for n, red, msg in muts: print(('RED   ' if red else 'GREEN (NOT caught) ') + n + ': ' + msg, flush=True); ok &= red
    print('%s in %.0f s' % ('ALL PASSED' if ok else 'FAILURES', time.time() - t0)); sys.exit(0 if ok else 1)


if __name__ == '__main__':
    main()
