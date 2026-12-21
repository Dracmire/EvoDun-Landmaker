#!/usr/bin/env python3
"""STAGE 3 · VISTA DEL JUEZ (go stage3_vista_juez, part B): the CLOSED LOOP, no hand.

  1. the estimator (tools/vista/estimar.py) reads the six numbers of the SHOT (the judge's image; the only manual datum is the box of its hero, tools/vista/tomas/*.json);
  2. a render server (tools/vista/render_y10.js: the viewer's example `y10_vista_remake`, Cam 6, T off, bend off) renders our Y10 for a vector of camera parameters
     x = (pitch, log persK, log zScale, heroFrac, feet x, feet y) = the example's `vista` field;
  3. THE SAME estimator reads the six numbers of the render (the hero box of the render is the one the renderer drew);
  4. a Levenberg-Marquardt fit over x (the residuals are (render - shot) / scale for the six numbers; the Jacobian by forward differences, each column one render + one estimate; the first Nelder-Mead attempt crawled along the
     valley of the stiff hero / feet residuals, see the README) iterates until the cost stops falling or `maxit` iterations.
Nothing is corrected by hand. The scales are not tolerances: they only put the six numbers on one footing (the shot's bootstrap sd, never less than the repeatability floor of the render's measurement); the error of each number is
reported as it is and the tolerance is [U]'s.

  python3 tools/vista/loop.py --shot tools/ui/out/vista_juez_y10/juez/juez_3f_Y10.png --toma tools/vista/tomas/juez_3f_Y10.json --out tools/ui/out/vista_juez_y10/loop
"""
import argparse, json, os, subprocess, sys, time
import numpy as np, cv2
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
import estimar as E
import juez as JZ

NAMES = ['pitch', 'fov', 'stretch', 'hero_size', 'feet_x', 'feet_y']
FLOOR = dict(pitch=0.15, fov=0.2, stretch=0.01, hero_size=0.0005, feet_x=0.0005, feet_y=0.0005)   # repeatability floors of the render's measurement (units of each number), NOT tolerances
TEX = {'kind': 'medallion', 'dx': 5, 'dy': 2.5, 'r': 3.2}


def six(r):
    return np.array([r['pitch']['value'], r['convergence']['value'], r['stretch']['value'] if r['stretch'].get('value') is not None else np.nan,
                     r['hero_size']['value'], r['feet']['x'], r['feet']['y']])


def vista_of(x, tex=TEX):
    return dict(pitch=float(x[0]), persK=float(np.exp(x[1])), zScale=float(np.exp(x[2])), heroFrac=float(x[3]), heroScreen=[float(x[4]), float(x[5])], tex=tex)


class Server:
    def __init__(self, viewport, node='node', mut='', example='', room=''):
        env = dict(os.environ); env['NODE_PATH'] = subprocess.check_output(['npm', 'root', '-g']).decode().strip()
        self.p = subprocess.Popen([node, os.path.join(HERE, 'render_y10.js'), '--viewport', viewport] + (['--mut', mut] if mut else []) + (['--example', example] if example else []) + (['--room', room] if room else []), cwd=ROOT, env=env, stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True, bufsize=1)
        ln = self.p.stdout.readline(); assert json.loads(ln).get('ready'), ln

    def shoot(self, vista, out):
        self.p.stdin.write(json.dumps(dict(vista=vista, out=out)) + '\n'); self.p.stdin.flush()
        r = json.loads(self.p.stdout.readline())
        if 'error' in r: raise RuntimeError(r['error'])
        return r

    def close(self):
        try: self.p.stdin.close(); self.p.wait(timeout=30)
        except Exception: self.p.kill()


MUT = {}


def hbox(rep):
    """The hero box of a render: the bbox of the PIXELS of the sprite (head to feet, outline included; render_y10.js draws the hero alone and takes alpha >= 128: the contact shade at 0.35 is not the figure), the way the judge's box is drawn on the sprite.
    The renderer's own number (`hero.box`, from the projection of the feet and the height in px) is only kept to check that both agree (<= 2 px, section 2b of the correction go)."""
    sp = rep.get('sprite')
    bx = sp['box'] if sp else rep['hero']['box']
    return [bx[0] + MUT.get('box_shift', 0), bx[1], bx[2] + MUT.get('box_shift', 0), bx[3]]   # (MUT: test-only mutation, tools/vista/test_vista_corr.py)


def box_gap(rep):
    sp = rep.get('sprite')
    return max(abs(a - b) for a, b in zip(sp['box'], rep['hero']['box'])) if sp else None


CHAR_MASKS = [[]]   # replica scenes: the boxes (panel px) of the OTHER placeholder characters of the render, masked out of the render's read like the shot's party boxes (padded by 0.6 of their width)
PIN = [None]   # replica round 3: (cx, cy, tol) px of the crop, the floor circle the read must use (estimar.estimate ell_pin); None = the estimator's own choice
BAND = [None]   # second judge: the sharp rows of the SHOT in the coordinates of the estimator's crop (y0, y1); the render is read on the same rows (its picture has no blur: the rows are the same field, like for like)


def read_est(png, hero, boot, hint=None, minlen=0.03):
    im = cv2.imread(png, cv2.IMREAD_UNCHANGED)
    cm = []
    for b in CHAR_MASKS[0]:
        pw = 0.6 * (b[2] - b[0]); cm.append([(b[0] - pw, b[1] - pw), (b[2] + pw, b[1] - pw), (b[2] + pw, b[3] + pw), (b[0] - pw, b[3] + pw)])
    if BAND[0] is None: return E.estimate(im, hero, boot=boot, ell_hint=hint, minlen=minlen, ell_pin=PIN[0], **(dict(masks_px=cm) if cm else {}))
    y0, y1 = BAND[0]; H, W = im.shape[:2]; m = [[(0, 0), (W, 0), (W, y0), (0, y0)], [(0, y1), (W, y1), (W, H), (0, H)]]
    return E.estimate(im, hero, boot=boot, ell_hint=hint, minlen=minlen, masks_px=[p for p, ok in zip(m, (y0 > 0, y1 < H)) if ok] + cm, rows_px=(y0, y1), ell_pin=PIN[0])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--shot', required=True); ap.add_argument('--toma', required=True); ap.add_argument('--out', required=True)
    ap.add_argument('--viewport', default='1600x873'); ap.add_argument('--maxit', type=int, default=10); ap.add_argument('--boot', type=int, default=120, help='resamples of every FULL read (the shot, the initial and the final render); the loop\'s own evaluations are fast reads without bootstrap')
    ap.add_argument('--scales', default='band', choices=['band', 'sd'], help='the weights of the residuals: half of the p05-p95 band of the shot on the main branch (default) or its bootstrap sd (the first version; it depends on the number of resamples)')
    ap.add_argument('--pitch-min', type=float, default=15.5, help='lower bound of the pitch in the search (Y10: 15.5; the viewer clamps `vista.pitch` at 15: src/ui.js vistaApply)')
    ap.add_argument('--example', default='', help='the viewer example the render server opens (default: y10_vista_remake, the neutral room)'); ap.add_argument('--room', default='', help='its room name (default Y10)'); ap.add_argument('--tex', default='medallion', choices=['medallion', 'off'], help='the floor medallion of src/s3/vista.js (the neutral room has none of its own); `off` for a replica scene, which carries its own circle'); ap.add_argument('--start', default=None, help='JSON x0 of the first render (default: Cam 6 of the example as it opens)')
    ap.add_argument('--pin-judge', default=None, help='cx,cy,tol (px of the crop): the floor circle of the SHOT is the one near this centre; the render is read at the projection of the scene\'s `notes.pin` (--pin-scene) with the same tol'); ap.add_argument('--pin-scene', default=None)
    ap.add_argument('--target', default=None, help='use this shot-estimate JSON instead of estimating the shot (the synthetic tests give theirs)')
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    toma = json.load(open(a.toma)); hero = toma['hero_box_px']
    t0 = time.time()
    if toma.get('party_boxes_px'):          # second judge (tilt-shift frame, a party of characters): the band of sharp rows is measured, the other characters and the blurred rows are masked (tools/vista/juez.py)
        simg = cv2.imread(a.shot, cv2.IMREAD_UNCHANGED); band, prof = JZ.sharp_band(simg); BAND[0] = (band[0] - prof['crop_origin'][1], band[1] - prof['crop_origin'][1]); toma['_band'] = band; hero = JZ.hero_of(toma)[0]
    if a.target: shot = json.load(open(a.target))
    elif toma.get('party_boxes_px'):
        jp = tuple(float(v) for v in a.pin_judge.split(',')) if a.pin_judge else None   # cx, cy, tol[, a]
        shot = JZ.read(simg, toma, boot=a.boot, ell_pin=jp); shot['sharp_band_px'] = list(band); json.dump(shot, open(os.path.join(a.out, 'shot.json'), 'w'), indent=1)
    else:
        shot = read_est(a.shot, hero, a.boot); json.dump(shot, open(os.path.join(a.out, 'shot.json'), 'w'), indent=1)
    T = six(shot)
    if a.scales == 'sd': sd = np.array([shot['pitch']['sd'], shot['convergence']['sd'], (shot['stretch'].get('sd') or 0), 0, 0, 0])
    else:
        hw = lambda d: 0.5 * (d['p95'] - d['p05'])
        sd = np.array([hw(shot['pitch']['main_branch']), hw(shot['convergence']['main_branch']), hw(shot['stretch']['main_branch']) if shot['stretch'].get('main_branch') else 0, 0, 0, 0])
    SC = np.array([max(sd[i], FLOOR[n]) for i, n in enumerate(NAMES)])
    print('shot', dict(zip(NAMES, np.round(T, 4))), 'scales', dict(zip(NAMES, np.round(SC, 4))), '%.0fs' % (time.time() - t0), flush=True)
    TEXV = TEX if a.tex == 'medallion' else None
    srv = Server(a.viewport, example=a.example, room=a.room)
    PANEL = (shot['frame']['w'], shot['frame']['h'])   # the render panel (canvas clientWidth x clientHeight) must be EXACTLY the frame of the shot, cropped as the estimator crops it (1320x740 for the judge's 1323x742)
    log = []; hint = [None]; gaps = []
    png = os.path.join(a.out, 'eval.png')

    PS = json.load(open(a.pin_scene))['notes']['pin'] if a.pin_scene else None; PS_hero = json.load(open(a.pin_scene))['hero'] if a.pin_scene else None
    PTOL = float(a.pin_judge.split(',')[2]) if a.pin_judge else None

    def pin_of(rep):   # the scene's pinned floor object projected through THIS render's camera (the viewer's own numbers, tools/vista/escena_cam.py): where the same object is in the render
        import escena_cam as C
        cam = C.Cam(rep['cam']); ux, uy = cam.unp(rep['hero']['feet'][0], rep['hero']['feet'][1], 0)
        px, py = cam.proj(PS['w'][0] - (PS_hero['x'] - ux), PS['w'][1] - (PS_hero['y'] - uy), PS['w'][2]); qx, _ = cam.proj(PS['w'][0] + PS['r'] - (PS_hero['x'] - ux), PS['w'][1] - (PS_hero['y'] - uy), PS['w'][2]); return (px, py, PTOL, abs(qx - px))

    def evaluate(x, full=False):
        v = vista_of(x, TEXV); rep = srv.shoot(v, png); PIN[0] = pin_of(rep) if PS else None; CHAR_MASKS[0] = [c['box'] for c in rep.get('chars', [])]; gaps.append(box_gap(rep))
        if (rep['w'], rep['h']) != PANEL: raise RuntimeError('the render panel is %dx%d (clientWidth x clientHeight), the frame of the shot is %dx%d: choose the viewport so that they agree' % (rep['w'], rep['h'], PANEL[0], PANEL[1]))
        est = read_est(png, hbox(rep), a.boot if full else 0, None if full else hint[0])
        if est['stretch'].get('value') is None: return None, est, rep, v
        el = est['stretch']['ellipse']; W, H = est['frame']['w'], est['frame']['h']
        hint[0] = (el['cx'] * W, el['cy'] * H, el['a'] * H, el['b'] * H)
        return six(est), est, rep, v

    x0 = np.array([25.0, 0.0, 0.0, 0.097, 0.5, 0.5435]) if a.start is None else np.array(json.load(open(a.start)))
    FD = np.array([1.0, 0.06, 0.06, 0.004, 0.01, 0.01])                  # the forward-difference steps of the Jacobian (the same size as the changes of the numbers they cause: 1 deg, 6 %, 6 %, 4 % of the hero, 1 % of the frame)
    LO = np.array([a.pitch_min, -1.2, -1.2, 0.04, 0.05, 0.1]); HI = np.array([88.0, 1.2, 1.2, 0.3, 0.95, 0.95])
    # the first render (the starting point) in full: the "initial render" row of the table
    m0, est0, rep0, v0 = evaluate(x0, full=True)
    cv2.imwrite(os.path.join(a.out, 'render_initial.png'), cv2.imread(png)); json.dump(est0, open(os.path.join(a.out, 'render_initial.json'), 'w'), indent=1)
    hint[0] = None
    def resid(x):
        m, est, rep, v = evaluate(x)
        r = np.full(6, 1e3) if (m is None or not np.all(np.isfinite(m))) else (m - T) / SC
        c = float(r @ r)
        log.append(dict(n=len(log) + 1, x=[float(q) for q in x], vista=v, six=None if m is None else [float(q) for q in m], cost=c, ms=rep['ms']))
        print('%3d cost %10.3f  %s' % (len(log), c, '' if m is None else ' '.join('%s %.4f' % (n, q) for n, q in zip(NAMES, m))), flush=True)
        return r
    x = x0.copy(); r = resid(x); lam = 1e-2; nit = 0; J = None; Js = []
    for it in range(a.maxit):
        J = np.zeros((6, 6))
        for k in range(6):
            xk = x.copy(); xk[k] += FD[k]; J[:, k] = (resid(xk) - r) / FD[k]
        Js.append(J.tolist())
        A, g = J.T @ J, J.T @ r; improved = False
        for _ in range(8):
            dx = -np.linalg.solve(A + lam * np.diag(np.diag(A) + 1e-12), g)
            xn = np.clip(x + dx, LO, HI); rn = resid(xn)
            if rn @ rn < r @ r: improved = True; break
            lam *= 5
        nit = it + 1
        if not improved: print('no step lowers the cost: stop', flush=True); break
        drop = (r @ r - rn @ rn) / max(r @ r, 1e-12); x, r = xn, rn; lam = max(lam / 3, 1e-6)
        print('  iteration %d: cost %.4f (drop %.1f %%)' % (nit, r @ r, 100 * drop), flush=True)
        if drop < 1e-3 or r @ r < 1e-3: break
    class _R: pass
    res = _R(); res.x = x; res.nit = nit; res.success = True; res.message = 'Levenberg-Marquardt: stopped when the cost fell less than 0.1 %% in an iteration, or no step lowered it (cost %.4f)' % (r @ r)
    xb = res.x
    mb, estb, repb, vb = evaluate(xb, full=True)
    cv2.imwrite(os.path.join(a.out, 'render_final.png'), cv2.imread(png)); json.dump(estb, open(os.path.join(a.out, 'render_final.json'), 'w'), indent=1)
    srv.close()
    out = dict(shot=shot, initial=dict(six=m0.tolist(), x=x0.tolist(), vista=v0), final=dict(six=mb.tolist(), x=xb.tolist(), vista=vb), scales=SC.tolist(), names=NAMES, evals=len(log), nit=int(res.nit), jacobians=Js, converged=bool(res.success), message=str(res.message),
               seconds=time.time() - t0, log=log, targets=T.tolist(), scales_rule=a.scales, boot=a.boot, panel=dict(client=[repb['w'], repb['h']], bitmap=[repb['cw'], repb['ch']], shot_frame=list(PANEL)), final_hero=dict(repb['hero'], sprite=repb.get('sprite')), hero_box_gap_px=dict(max=max(g for g in gaps if g is not None), n=len(gaps), rule='max |sprite pixel box - renderer box| over every edge and every render'))
    json.dump(out, open(os.path.join(a.out, 'loop.json'), 'w'), indent=1)
    print('\n%-10s %10s %10s %10s %10s' % ('number', 'shot', 'initial', 'final', 'error'))
    for i, n in enumerate(NAMES):
        print('%-10s %10.4f %10.4f %10.4f %+10.4f' % (n, T[i], m0[i], mb[i], mb[i] - T[i]))
    print('evals', len(log), 'nit', res.nit, res.message, '%.0fs' % (time.time() - t0))


if __name__ == '__main__':
    main()
