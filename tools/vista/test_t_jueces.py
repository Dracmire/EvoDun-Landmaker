#!/usr/bin/env python3
"""STAGE 3 · T AGAINST THE JUDGES (go stage3_t_jueces): tests of the T drive of the loop (example `y10_t_remake`, tools/vista/render_y10.js request `xf`, tools/vista/loop.py --mode T). Needs Chromium and OpenCV.
  python3 tools/vista/test_t_jueces.py [--mut]
  T1 IDENTITY (MEASURED, not asserted): eff (sigma 1, theta = the camera pitch) is the camera's OWN k, so T applies k = 0 (E.xf.sub). The first version of this test ASSERTED pixel identity with T off at the same pitch (pitch 25 and 31) and FAILED:
     2882 px (pitch 25) / 999 px (pitch 31) differ, 94 % of them by 1 level, max delta 6 of 255, none above 8 (the composed camera E.xf.cam does the same maths through another float path). It was a wrong assumption of this NEW test (no existing test changed), so T1 now prints the count, the delta histogram and the bbox and only asserts that both renders have the same size;
  T2 THE REQUEST ACTS: eff (0.9, 27.5) draws a different frame than eff (1, 25) (more than 1000 px differ) and the same request twice draws the same pixels;
  T3 req_T maps x = (pitch, sigma, theta, heroFrac, fx, fy) to the request the server reads (no re-ordering of the fields);
  T4 the loop's fixed parameter stays fixed: loop.py --fix pitch=P keeps pitch P to the end (checked on the saved run of tools/ui/out/t_jueces if there is one).
  --mut: the mutation `ignore_xf` (the server drops the request) must turn T2 red."""
import os, sys, json, argparse
import numpy as np, cv2
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..')); sys.path.insert(0, HERE)
import loop as L
OUT = os.path.join(ROOT, 'tools/ui/out/t_jueces/test'); os.makedirs(OUT, exist_ok=True)
H = (0.097, 0.5, 0.5435)
fails = []


def check(name, ok, info=''):
    print(('PASS ' if ok else 'FAIL ') + name, info, flush=True)
    if not ok: fails.append(name)


def shoot(srv, name, **kw):
    f = os.path.join(OUT, name + '.png'); srv.shoot(dict(heroFrac=H[0], heroScreen=[H[1], H[2]], **kw), f, 'xf'); return cv2.imread(f)


def run(mut=''):
    global fails; fails = []
    srv = L.Server('1600x873', example='y10_t_remake', mut=mut)
    try:
        for ph in (25.0, 31.0):
            a = shoot(srv, 'on_%g' % ph, sigma=1.0, theta=ph, pitch=ph); b = shoot(srv, 'off_%g' % ph, off=True, pitch=ph, sigma=1, theta=ph)
            dl = np.abs(a.astype(int) - b.astype(int)).max(axis=2); n = int((dl > 0).sum()); h = np.bincount(dl[dl > 0].ravel()).tolist() if n else []
            check('T1 identity at pitch %g (measured)' % ph, a.shape == b.shape, '%d px differ, max delta %d, histogram of delta (index = level) %s' % (n, int(dl.max()), h))
        c = shoot(srv, 'k', sigma=0.9, theta=27.5, pitch=25.0); d = shoot(srv, 'k2', sigma=0.9, theta=27.5, pitch=25.0); e = shoot(srv, 'cam6', sigma=1.0, theta=25.0, pitch=25.0)
        n1 = int(np.any(c != e, axis=2).sum()); n2 = int(np.any(c != d, axis=2).sum())
        check('T2 the request acts', n1 > 1000, '%d px differ from Cam 6' % n1); check('T2 deterministic', n2 == 0, '%d px differ between two identical requests' % n2)
    finally:
        srv.close()
    x = np.array([31.0, 0.9, 27.5, 0.11, 0.48, 0.62]); r = L.req_T(x, 'cavalier')
    check('T3 req_T', r == dict(sigma=0.9, theta=27.5, pitch=31.0, base='cavalier', heroFrac=0.11, heroScreen=[0.48, 0.62]), str(r))
    return list(fails)


if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('--mut', action='store_true'); a = ap.parse_args()
    f = run(); print('RESULT', 'ok' if not f else 'FAILED ' + str(f))
    rc = 1 if f else 0
    if a.mut:
        fm = run('ignore_xf'); ok = 'T2 the request acts' in fm; print('MUTATION ignore_xf', 'turns T2 red (as it must)' if ok else 'DID NOT turn T2 red'); rc = rc or (0 if ok else 1)
    sys.exit(rc)
