#!/usr/bin/env python3
"""STAGE 3 · VISTA DEL JUEZ, section 5 of the go: tests and named mutations. Needs Chromium (Playwright, through tools/vista/render_y10.js) and OpenCV.

  python3 tools/vista/test_vista.py            # the tests (about 3 min)
  python3 tools/vista/test_vista.py --mut      # + the five mutations: each one must turn something RED (about 5 min)
  python3 tools/vista/test_vista.py --loop     # + the closed loop on the synthetic scene (about 4 min; or reads a saved run with --loop-json)

What is checked (all on OUR render with a KNOWN camera: the synthetic scene; no third-party image):
  T1 the estimator recovers the six numbers of the known camera within the tolerances below (REPORTED: they are those of a test, not of the product; the measured errors are printed and a
     table goes to tools/ui/out/vista_juez_y10/test/recovery.json);
  T2 the closed loop on the synthetic scene (target = the estimate of a render with a known camera) converges, and the final render is within the same tolerances of the target;
  T3 the estimated camera of the real shot, applied to the viewer, gives the shot's six numbers again (data/vista_y10_remake.json: final_loop.error within the tolerances);
  T4 `vista` absent = today's pixels: this is the hash comparison of the gates (tools/ui/s3_hashes.js and m2_hashes.js against origin/main), not repeated here; T4 only checks that no example of mode 3 outside the named list (y10_vista_remake, replica_ot2_12, replica_y10) declares `vista`; `--t4` runs it and its mutation M6 alone.
Mutations (each one must make a test fail):
  M1 estimator number with the sign flipped (pitch, lean)        -> T1 red
  M2 the loop applies the estimated camera of ANOTHER shot        -> T3 red (the camera of the synthetic shot instead of the real one)
  M3 the stretch ignored (always 1)                               -> T1 red (the case with stretch 1.3)
  M4 the hero measured against the frame width, not the height    -> T1 red
  M5 `vista` ignored in the viewer                                -> T1 red (the viewer draws the same frame for every camera)
  M6 `vista` added to another example (maqueta_5f_lectura)        -> T4 red (it names the example outside the list)
"""
import os, sys, json, argparse, time, subprocess
import numpy as np, cv2
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..')); sys.path.insert(0, HERE)
import estimar as E, loop as L

OUT = os.path.join(ROOT, 'tools/ui/out/vista_juez_y10/test'); os.makedirs(OUT, exist_ok=True)
VIEWPORT = '1600x873'
# the tolerances of THIS TEST (units of each number): what the estimator measured on our renders of known cameras (pitch within 0.5 deg, FOV within 0.5 deg, stretch within 0.03 where the right ellipse is found,
# hero and feet exact because the renderer gives the box). They are not the [U]'s tolerance of the product.
TOL = dict(pitch=0.6, fov=0.6, stretch=0.03, hero_size=0.002, feet_x=0.002, feet_y=0.002)
# the synthetic cameras: (pitch, persK, zScale, heroFrac, feet x, feet y)
CASES = [(25, 1.0, 1.0, .097, .50, .5435), (25, 1.0, 1.3, .097, .50, .5435), (31, 1.25, 1.15, .108, .48, .62), (20, 0.8, 1.0, .09, .55, .50)]
NAMES = L.NAMES


def truth(c):
    fov = 2 * np.degrees(np.arctan(np.tan(np.radians(15)) / c[1]))
    return dict(pitch=c[0], fov=fov, stretch=c[2], hero_size=None, feet_x=c[4], feet_y=c[5])


def recover(srv, c, png):
    v = dict(pitch=c[0], persK=c[1], zScale=c[2], heroFrac=c[3], heroScreen=[c[4], c[5]], tex=L.TEX)
    rep = srv.shoot(v, png); est = L.read_est(png, L.hbox(rep), 0)
    m = dict(zip(NAMES, [float(x) for x in L.six(est)]))
    t = truth(c); bx = L.hbox(rep); t['hero_size'] = (bx[3] - bx[1]) / rep['h']   # the box of the sprite pixels, over the canvas height
    return m, t, est


def t1(srv, tag):
    rows = []; fails = []
    for c in CASES:
        png = os.path.join(OUT, 'r_%s.png' % tag)
        try: m, t, est = recover(srv, c, png)
        except Exception as e: fails.append((c, 'estimator failed: %s' % e)); continue
        err = {n: m[n] - t[n] for n in NAMES}
        bad = [n for n in NAMES if not (abs(err[n]) <= TOL[n])]
        rows.append(dict(camera=list(c), truth=t, estimate=m, error=err, out_of_tolerance=bad))
        if bad: fails.append((c, 'out of tolerance: %s' % ', '.join('%s %.4f' % (n, err[n]) for n in bad)))
    return rows, fails


def t3():
    d = json.load(open(os.path.join(ROOT, 'data/vista_y10_remake.json'))); e = d['final_loop']['error']
    srv = L.Server(VIEWPORT); png = os.path.join(OUT, 'r_t3.png')
    return srv, png, d


def check_camera_against_shot(srv, vista, six_shot, hero_box_of_render=True):
    png = os.path.join(OUT, 'r_t3.png'); rep = srv.shoot(vista, png); est = L.read_est(png, L.hbox(rep), 0)
    m = dict(zip(NAMES, [float(x) for x in L.six(est)])); err = {n: m[n] - six_shot[n] for n in NAMES}
    bad = [n for n in NAMES if not (abs(err[n]) <= TOL[n])]
    return m, err, bad


def run_t3(srv):
    d = json.load(open(os.path.join(ROOT, 'data/vista_y10_remake.json')))
    six = d['shot']['six']
    m, err, bad = check_camera_against_shot(srv, d['vista'], six)
    return dict(measured=m, shot=six, error=err, out_of_tolerance=bad), bad


def report(title, fails):
    print(('PASS ' if not fails else 'FAIL ') + title)
    for f in fails: print('   ', f)


VISTA_OK = ['y10_vista_remake', 'replica_ot2_12', 'replica_y10']   # the examples of mode 3 that may declare `vista` (T4)


def t4_declared(src):
    """ids of the examples of mode 3 whose object has the key `vista` (src/modes.js evaluated in node, no window data: the key counts even if its value is undefined)"""
    js = "const vm=require('vm');const c={console};c.window=c;vm.createContext(c);vm.runInContext(require('fs').readFileSync(0,'utf8'),c);console.log(JSON.stringify(c.EVO.modes.byId('stage').examples.filter(e=>'vista' in e).map(e=>e.id)))"
    r = subprocess.run(['node', '-e', js], input=src, capture_output=True, text=True, check=True); return json.loads(r.stdout)


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--mut', action='store_true'); ap.add_argument('--t4', action='store_true', help='only T4 and its mutation (no browser)'); ap.add_argument('--loop', action='store_true'); ap.add_argument('--loop-json', default=os.path.join(ROOT, 'tools/ui/out/vista_juez_y10/syn/loop2/loop.json'))
    a = ap.parse_args(); t0 = time.time(); res = {}; red = {}
    # T4: only the named examples of mode 3 may declare `vista` (expectation change announced in PR #197: it was "only y10_vista_remake", counted as one `vista:` in the text)
    src = open(os.path.join(ROOT, 'src/modes.js')).read(); declared = t4_declared(src); extra4 = [i for i in declared if i not in VISTA_OK]; missing4 = [i for i in VISTA_OK if i not in declared]
    print('T4 examples declaring vista in src/modes.js: %s (allowed: %s)' % (', '.join(declared) or 'none', ', '.join(VISTA_OK)))
    ok4 = not extra4 and not missing4
    if not ok4: print('FAIL T4 outside the list: %s; allowed but not declaring: %s' % (extra4 or 'none', missing4 or 'none'))
    if a.t4:
        # fast path: T4 and its named mutation only (text of src/modes.js, no browser)
        mut = t4_declared(src.replace("id: 'maqueta_5f_lectura',", "id: 'maqueta_5f_lectura', vista: {},", 1)); red = [i for i in mut if i not in VISTA_OK]
        print(('RED   ' if red else 'GREEN (NOT caught) ') + 'M6 `vista` added to another example (maqueta_5f_lectura)' + ('  (T4 names: %s)' % ', '.join(red) if red else ''))
        sys.exit(0 if ok4 and red else 1)
    srv = L.Server(VIEWPORT)
    try:
        rows, f1 = t1(srv, 'ok'); res['T1'] = rows; report('T1 estimator recovers the six numbers of %d known cameras' % len(CASES), f1)
        for r in rows: print('   camera %s -> error %s' % (r['camera'], {k: round(v, 4) for k, v in r['error'].items()}))
        r3, bad3 = run_t3(srv); res['T3'] = r3; report('T3 the camera of the real shot applied to the viewer gives the shot\'s six numbers back', [('out of tolerance', bad3)] if bad3 else [])
        print('   error', {k: round(v, 4) for k, v in r3['error'].items()})
    finally: srv.close()
    f2 = []
    if a.loop:
        if not os.path.exists(a.loop_json): f2.append('no synthetic loop run at %s (run tools/vista/loop.py with --target)' % a.loop_json)
        else:
            lj = json.load(open(a.loop_json)); err = {n: lj['final']['six'][i] - lj['targets'][i] for i, n in enumerate(NAMES)}
            res['T2'] = dict(error=err, evals=lj['evals'], iterations=lj['nit'], converged=lj['converged'])
            f2 = [('out of tolerance %s %.4f' % (n, err[n])) for n in NAMES if abs(err[n]) > TOL[n]] + ([] if lj['converged'] else ['not converged'])
        report('T2 the closed loop converges on the synthetic scene (%s)' % a.loop_json, f2)
    ok = not f1 and not bad3 and not f2 and ok4
    if a.mut:
        muts = {}
        # M1, M3, M4: the estimator
        for key, hook in [('M1 sign flipped', 'sign'), ('M3 stretch ignored', 'stretch'), ('M4 hero vs width', 'hero_width')]:
            E.HOOKS[hook] = True; srv = L.Server(VIEWPORT)
            try: rows, f = t1(srv, 'm')
            finally: srv.close(); E.HOOKS.pop(hook)
            muts[key] = bool(f); print(('RED   ' if f else 'GREEN (the mutation was NOT caught) ') + key + ('  (%d of %d cameras fail T1)' % (len(f), len(CASES)) if f else ''))
        # M5: the viewer ignores `vista`
        srv = L.Server(VIEWPORT, mut='ignore_vista')
        try: rows, f = t1(srv, 'm')
        finally: srv.close()
        muts['M5 vista ignored in the viewer'] = bool(f); print(('RED   ' if f else 'GREEN (NOT caught) ') + 'M5 vista ignored in the viewer' + ('  (%d of %d cameras fail T1)' % (len(f), len(CASES)) if f else ''))
        # M2: the loop applies the estimated camera of another shot (the synthetic one) -> T3 against the real shot
        srv = L.Server(VIEWPORT)
        try:
            d = json.load(open(os.path.join(ROOT, 'data/vista_y10_remake.json'))); other = json.load(open(a.loop_json))['final']['vista']
            m, err, bad = check_camera_against_shot(srv, other, d['shot']['six'])
        finally: srv.close()
        muts['M2 camera of another shot'] = bool(bad); print(('RED   ' if bad else 'GREEN (NOT caught) ') + 'M2 camera of another shot applied  (T3 fails on: %s)' % ', '.join(bad))
        red6 = [i for i in t4_declared(src.replace("id: 'maqueta_5f_lectura',", "id: 'maqueta_5f_lectura', vista: {},", 1)) if i not in VISTA_OK]
        muts['M6 vista added to another example'] = bool(red6); print(('RED   ' if red6 else 'GREEN (NOT caught) ') + 'M6 `vista` added to another example (maqueta_5f_lectura)' + ('  (T4 names: %s)' % ', '.join(red6) if red6 else ''))
        res['mutations'] = muts; ok = ok and all(muts.values())
    json.dump(res, open(os.path.join(OUT, 'recovery.json'), 'w'), indent=1)
    print('%s in %.0f s -> %s' % ('ALL PASSED' if ok else 'FAILURES', time.time() - t0, os.path.join(OUT, 'recovery.json')))
    sys.exit(0 if ok else 1)


if __name__ == '__main__':
    main()
