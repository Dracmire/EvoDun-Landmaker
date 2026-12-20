#!/usr/bin/env python3
"""STAGE 3 · VISTA DEL JUEZ, round 3 of PR #192: the MEASURE of f = the fraction of vertical convergence relative to the pinhole of the image's OWN fit.

  X.fugas(theta, phi) = 1 + tan(theta) / tan(phi)  (src/xf.js);  f = tan(theta) / tan(phi).  f = 1 -> the verticals converge as the pinhole of the fit says; f = 0 -> parallel verticals.

For each near-vertical segment i of an image: x_i = (x_px - W/2) / (W/2) (signed fraction of the half-width), m_i = the measured lean (estimar.lean_segments convention, + = converges downward),
p_i = what the centred pinhole of the fit predicts at that x (`pred_deg` of estimar.lean_segments).  Model WITHOUT intercept: m_i = f p_i, f = sum(m p) / sum(p^2), fugas = 1 + f.
Two readings of the same estimator, never mixed: (a) the long edges (min length 0.08 H, the rows of the table's verticals row) and (b) the segments the regression of `vertical_lean` uses (min length 0.045 H).
95 % CI = percentile bootstrap over EDGES (resampling the pairs (m_i, p_i), 5000 resamples, seed fixed). Leverage = sum(p^2), the range of |x_i| and of |p_i|: with a small leverage f is UNRESOLVED
(no threshold is chosen here: the CI and the leverage are printed). CONTROL = the same on our own render (the pinhole of the render's own fit): the method has resolution only if the control gives f ~ 1.
SECOND, separate block: the free 3-DOF fit (vp.fit_N2, free py): its parameters and the lean its camera predicts at the same edges (exact, with the y dependence); f measured against THAT prediction.
No verdict and no tolerance: the numbers and their spread. Measured only; nothing of src/ is read or changed.

  python3 tools/vista/fugas_f.py --judge-png P --judge-box x0,y0,x1,y1 --judge-json shot.json --render-png P --render-box ... --render-json ... --out-json F --out-md F [--sheet F] [--sheet-render-only F]
"""
import argparse, json, os, sys
import numpy as np, cv2
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import estimar as E
sys.path.insert(0, os.path.join(HERE, '..', 'fugas'))
import vp

DEG = np.pi / 180.0
NBOOT = 5000
LONG, REG = 0.08, 0.045          # the two readings: the long edges / the segments of the regression (vertical_lean)
HOOKS = {}                       # test-only mutations (tools/vista/test_fugas_f.py): intercept, sign, noboot, boot_small, x863_kept, p_exact, free_mixed, drop_control
X863 = (863.0, 139.0)            # the render's outlier (measured against the scene geometry in the README: stepped `south` wall faces)


def segments_of(img, hero, masks_px=None):
    """The segments of an image exactly as estimar.estimate takes them (autocrop, the hero and a margin masked, LSD). `masks_px`: the extra polygons of the second judge (px of the ORIGINAL image; None = PR #192)."""
    crop, (ox, oy) = E.autocrop(img[:, :, :3]); H, W = crop.shape[:2]
    gray = cv2.cvtColor(crop, cv2.COLOR_BGR2GRAY)
    x0, y0, x1, y1 = hero[0] - ox, hero[1] - oy, hero[2] - ox, hero[3] - oy; pad = 0.6 * (x1 - x0)
    masks = [[(x0 - pad, y0 - pad), (x1 + pad, y0 - pad), (x1 + pad, y1 + pad), (x0 - pad, y1 + pad)]]
    for poly in (masks_px or []): masks.append([(px - ox, py - oy) for px, py in poly])
    return vp.get_segments(gray, masks, minlen_frac=0.03), W, H


def exact_pred(row, theta_deg, fov_deg, py, W, H):
    """The lean (deg, + = converges downward) a pinhole (pitch, FOV, principal-point shift py in H units) predicts at the segment's midpoint, WITH the y dependence
    (the direction of the vertical family's vanishing point seen from the midpoint, vp.score's model): atan(mx st k / (ct - (my - py) st k)), k = 1 / f."""
    th = theta_deg * DEG; k = 1.0 / (0.5 / np.tan(fov_deg * DEG / 2)); mx = (row['x_px'] - W / 2) / H; my = (row['y_px'] - H / 2) / H
    return float(np.degrees(np.arctan2(mx * np.sin(th) * k, np.cos(th) - (my - py) * np.sin(th) * k)))


def rows_of(seg, fit, free, W, H, min_len):
    rows = E.lean_segments(seg, fit, min_len_long=min_len)
    for r in rows:
        r['x_frac'] = (r['x_px'] - W / 2) / (W / 2)
        r['p_exact'] = exact_pred(r, fit['pitch'], fit['fov'], 0.0, W, H)
        r['p_free'] = exact_pred(r, free['pitch'], free['fov'], free['py'], W, H)
    rows.sort(key=lambda r: r['x_px']); return rows


def fit_f(m, p, boot=NBOOT, seed=11, w=None):
    """f = sum(w m p) / sum(w p^2) (w = 1: the spec). Percentile bootstrap over edges. Leverage numbers."""
    m = np.asarray(m, float); p = np.asarray(p, float); w = np.ones_like(m) if w is None else np.asarray(w, float)
    if HOOKS.get('sign'): m = -m                                        # MUTATION: the lean with the sign flipped
    if HOOKS.get('boot_small'): boot = 100                              # MUTATION: fewer resamples than the go asks (>= 1000)
    n = len(m)
    if n < 2 or (w * p * p).sum() < 1e-12: return None
    def est(i):
        mi, pi, wi = m[i], p[i], w[i]
        if HOOKS.get('intercept'):                                      # MUTATION: a model WITH intercept (the slope of m on p)
            return np.polyfit(pi, mi, 1)[0] if np.ptp(pi) > 1e-9 else np.nan
        d = (wi * pi * pi).sum(); return (wi * mi * pi).sum() / d if d > 1e-12 else np.nan
    f = float(est(np.arange(n)))
    rng = np.random.default_rng(seed); B = np.empty(boot)
    for b in range(boot): B[b] = est(rng.integers(0, n, n))
    if HOOKS.get('noboot'): B[:] = f                                    # MUTATION: no resampling spread
    ok = np.isfinite(B)
    lo, hi = (float(np.percentile(B[ok], 2.5)), float(np.percentile(B[ok], 97.5))) if ok.sum() > 100 else (None, None)
    res = m - f * p
    return dict(n=n, f=f, fugas=1 + f, lo=lo, hi=hi, fugas_lo=None if lo is None else 1 + lo, fugas_hi=None if hi is None else 1 + hi, boot=int(boot), boot_finite=int(ok.sum()),
                sum_p2=float((p * p).sum()), p_rms=float(np.sqrt((p * p).mean())), p_abs_min=float(np.abs(p).min()), p_abs_max=float(np.abs(p).max()),
                res_rms=float(np.sqrt((res * res).mean())), se_analytic=float(np.sqrt((res * res).sum() / max(n - 1, 1) / (p * p).sum())))


def ols_intercept(rows):
    """INFORMATIVE: the plain regression m = a + b x with an intercept on the same edges (the form of vp.vertical_lean, without its Huber weights): `edge` = a + b at x = +1 (the right frame edge) and a - b at x = -1."""
    x = np.array([r['x_frac'] for r in rows]); m = np.array([r['lean_deg'] for r in rows])
    if len(x) < 3: return None
    b, a = np.polyfit(x, m, 1); return dict(intercept=float(a), slope_per_halfwidth=float(b), at_right_edge=float(a + b), at_left_edge=float(a - b))


def block(rows, key='pred_deg', drop=None, weighted=False):
    if HOOKS.get('p_exact') and key == 'pred_deg': key = 'p_exact'      # MUTATION: the primary reading against the exact (y-dependent) prediction
    if HOOKS.get('x863_kept'): drop = None                               # MUTATION: the outlier is never removed in the "without" reading
    sel = [r for r in rows if not (drop and abs(r['x_px'] - drop[0]) < 2 and abs(r['y_px'] - drop[1]) < 2)]
    m = [r['lean_deg'] for r in sel]; p = [r[key] for r in sel]
    out = fit_f(m, p, w=[r['len_px'] for r in sel] if weighted else None)
    if out: out.update(x_abs_min=float(min(abs(r['x_frac']) for r in sel)), x_abs_max=float(max(abs(r['x_frac']) for r in sel)), n_left=int(sum(r['x_frac'] < 0 for r in sel)))
    return out


def analyse(name, png, box, js, W_hint=None, masks_px=None, img=None, drop='auto'):
    img = cv2.imread(png, cv2.IMREAD_UNCHANGED) if img is None else img; est = json.load(open(js)) if isinstance(js, str) else js; hero = [float(v) for v in box.split(',')] if isinstance(box, str) else list(box)
    seg, W, H = segments_of(img, hero, masks_px)
    drop = (X863 if name == 'render' else None) if drop == 'auto' else drop      # PR #192: only the render's x863; the second judge passes None
    fit = dict(pitch=est['pitch']['value'], fov=est['convergence']['value'])
    refit = E.fit_centred(seg)       # the same call as estimate(): the stored fit must reproduce (deterministic)
    assert abs(refit['pitch'] - fit['pitch']) < 1e-3 and abs(refit['fov'] - fit['fov']) < 1e-3, (name, refit, fit)
    free = est['free_py']
    out = dict(name=name, frame=[W, H], fit=fit, free_fit=free, derived_edge_lean=E.lean_pred(fit['pitch'], fit['fov'], W, H), edges={}, free={})
    for lab, ml in (('a_long', LONG), ('b_regression', REG)):
        rows = rows_of(seg, fit, free, W, H, ml)
        o = dict(min_len=ml, rows=rows, f=block(rows), f_len_weighted=block(rows, weighted=True), f_exact_y=block(rows, 'p_exact'))
        if drop is not None: o['f_without_x863'] = block(rows, drop=drop)
        o['ols_intercept'] = ols_intercept(rows)
        if lab == 'b_regression':   # the segments of the regression that are NOT long edges (length between 0.045 and 0.08 H): what the long edges do not contain
            short = [r for r in rows if r['len_px'] < LONG * H]; o['short_only'] = dict(f=block(short), n_inside_1deg_of_pinhole=int(sum(abs(r['res_deg']) < 1.0 for r in short)), res_rms=float(np.sqrt(np.mean([r['res_deg'] ** 2 for r in short]))), n_left=int(sum(r['x_frac'] < 0 for r in short)))
        out['edges'][lab] = o
        out['free'][lab] = dict(f_free_fit=block(rows, 'pred_deg' if HOOKS.get('free_mixed') else 'p_free'), f_free_fit_without_x863=(block(rows, 'p_free', drop=drop) if drop is not None else None))
    # free fit: the lean it predicts at the frame edge (y = centre) and its centre-of-frame shift
    fr = dict(x_px=W, y_px=H / 2); out['free_fit_edge_lean'] = exact_pred(fr, free['pitch'], free['fov'], free['py'], W, H)
    return out


def md(R):
    L = ['# Round 3 of PR #192: the measure of f (fraction of vertical convergence relative to the pinhole of the image\'s own fit)', '',
         'f = tan(theta)/tan(phi) of `X.fugas = 1 + f`. Model m_i = f p_i (no intercept), f = sum(m p)/sum(p^2); 95 %% CI = bootstrap over edges (%d resamples). Measured only: no verdict, no tolerance.' % NBOOT, '']
    def row(lab, b):
        if not b: return '| %s | - |' % lab
        ci = '%.2f ... %.2f' % (b['lo'], b['hi']) if b['lo'] is not None else 'n/a'
        return '| %s | %d | %.2f | %s | %.2f | %.1f | %.2f-%.2f | %.2f-%.2f | %.2f |' % (lab, b['n'], b['f'], ci, b['fugas'], b['sum_p2'], b['x_abs_min'], b['x_abs_max'], b['p_abs_min'], b['p_abs_max'], b['res_rms'])
    L += ['| reading | n | f | 95 % CI | fugas = 1+f | sum p^2 (deg^2) | range of \\|x\\| | range of \\|p\\| (deg) | residual rms (deg) |', '|---|---|---|---|---|---|---|---|---|']
    for nm in (('judge',) if HOOKS.get('drop_control') else ('judge', 'render')):
        for lab, tag in (('a_long', 'long edges (a)'), ('b_regression', 'regression segments (b)')):
            o = R[nm]['edges'][lab]; L.append(row('%s, %s' % (nm, tag), o['f']))
            if nm == 'render': L.append(row('%s, %s, without x863' % (nm, tag), o['f_without_x863']))
    L += ['', 'The same with the exact pinhole prediction (y dependence kept) and with the length-weighted fit (secondary readings, informative):', '', '| reading | f (exact y) | CI | f (length-weighted) | CI |', '|---|---|---|---|---|']
    for nm in ('judge', 'render'):
        for lab, tag in (('a_long', '(a)'), ('b_regression', '(b)')):
            o = R[nm]['edges'][lab]; e, w = o['f_exact_y'], o['f_len_weighted']
            L.append('| %s %s | %.2f | %.2f ... %.2f | %.2f | %.2f ... %.2f |' % (nm, tag, e['f'], e['lo'], e['hi'], w['f'], w['lo'], w['hi']))
    L += ['', 'Edge by edge (long edges, reading (a)):', '', '| image | x (frac. half-width) | x px | len px | m_i measured (deg) | p_i pinhole of the fit (deg) | m - p |', '|---|---|---|---|---|---|---|']
    for nm in ('judge', 'render'):
        for r in R[nm]['edges']['a_long']['rows']:
            L.append('| %s | %+.3f | %.0f | %.0f | %+.2f | %+.2f | %+.2f |' % (nm, r['x_frac'], r['x_px'], r['len_px'], r['lean_deg'], r['pred_deg'], r['lean_deg'] - r['pred_deg']))
    L += ['', 'What the regression segments contain beyond the long edges, and the plain regression with an intercept on the same edges (informative):', '', '| image | reading | segments | f (CI) | inside 1 deg of the pinhole | residual rms (deg) | left of centre | m = a + b x: a | b | at the right edge | at the left edge |', '|---|---|---|---|---|---|---|---|---|---|---|']
    for nm in ('judge', 'render'):
        e = R[nm]['edges']; o = e['b_regression']['short_only']; f = o['f']; ci = '%.2f (%.2f ... %.2f)' % (f['f'], f['lo'], f['hi'])
        i = e['b_regression']['ols_intercept']; j = e['a_long']['ols_intercept']
        L.append('| %s | (b) minus the long edges | %d | %s | %d | %.2f | %d | %.2f | %.2f | %.2f | %.2f |' % (nm, f['n'], ci, o['n_inside_1deg_of_pinhole'], o['res_rms'], o['n_left'], i['intercept'], i['slope_per_halfwidth'], i['at_right_edge'], i['at_left_edge']))
        L.append('| %s | (a) long edges | %d | - | - | - | %d | %.2f | %.2f | %.2f | %.2f |' % (nm, e['a_long']['f']['n'], e['a_long']['f']['n_left'], j['intercept'], j['slope_per_halfwidth'], j['at_right_edge'], j['at_left_edge']))
    L += ['', 'Free 3-DOF fit (vp.fit_N2, free py), a separate reading, not mixed with the above:', '', '| image | pitch | FOV | py (H) | E | lean at the frame edge (deg) | f vs its prediction, long edges (CI) | f vs its prediction, regression segments (CI) |', '|---|---|---|---|---|---|---|---|']
    for nm in ('judge', 'render'):
        F = R[nm]['free_fit']; a = R[nm]['free']['a_long']['f_free_fit']; b = R[nm]['free']['b_regression']['f_free_fit']
        L.append('| %s | %.2f | %.2f | %+.3f | %.4f | %.2f | %.2f (%.2f ... %.2f) | %.2f (%.2f ... %.2f) |' % (nm, F['pitch'], F['fov'], F['py'], F['E'], R[nm]['free_fit_edge_lean'], a['f'], a['lo'], a['hi'], b['f'], b['lo'], b['hi']))
    return '\n'.join(L) + '\n'


def sheet(R, path, which=('judge', 'render'), title=''):
    import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
    fig, ax = plt.subplots(len(which), 2, figsize=(12.5, 5.2 * len(which)), squeeze=False)
    for r_, nm in enumerate(which):
        for c_, (lab, tag) in enumerate((('a_long', 'long edges (a)'), ('b_regression', 'regression segments (b)'))):
            a = ax[r_][c_]; o = R[nm]['edges'][lab]; rows = o['rows']; f = o['f']
            p = np.array([q['pred_deg'] for q in rows]); m = np.array([q['lean_deg'] for q in rows]); x = np.array([q['x_frac'] for q in rows]); ln = np.array([q['len_px'] for q in rows])
            lim = max(np.abs(p).max(), np.abs(m).max()) * 1.1 + 0.5; g = np.array([-lim, lim])
            a.fill_between(g, f['lo'] * g, f['hi'] * g, color='#4c8bf5', alpha=0.25, lw=0, label='f 95 %% CI %.2f ... %.2f' % (f['lo'], f['hi']))
            a.plot(g, f['f'] * g, color='#1f4fbf', lw=1.6, label='m = f p, f = %.2f' % f['f'])
            a.plot(g, g, color='#777', ls='--', lw=1, label='f = 1 (the pinhole of the fit)'); a.axhline(0, color='#bbb', lw=.6); a.axvline(0, color='#bbb', lw=.6)
            sc = a.scatter(p, m, c=x, cmap='coolwarm', vmin=-1, vmax=1, s=20 + 0.9 * ln, edgecolor='k', lw=.5, zorder=3)
            if nm == 'render':
                for q in rows:
                    if abs(q['x_px'] - X863[0]) < 2 and abs(q['y_px'] - X863[1]) < 2:
                        a.scatter([q['pred_deg']], [q['lean_deg']], s=190, facecolor='none', edgecolor='red', lw=1.6, zorder=4); a.annotate('x863', (q['pred_deg'], q['lean_deg']), textcoords='offset points', xytext=(6, -12), color='red', fontsize=8)
            a.set_xlim(-lim, lim); a.set_ylim(-lim, lim); a.set_aspect('equal'); a.set_xlabel('p_i: pinhole of the fit at x_i (deg)'); a.set_ylabel('m_i: measured lean (deg)')
            a.set_title('%s - %s: n %d, sum p^2 %.1f deg^2, |x| %.2f-%.2f, |p| %.2f-%.2f deg' % (nm, tag, f['n'], f['sum_p2'], f['x_abs_min'], f['x_abs_max'], f['p_abs_min'], f['p_abs_max']), fontsize=8.5)
            a.legend(loc='upper left', fontsize=7.5); fig.colorbar(sc, ax=a, fraction=0.04, pad=0.02, label='x_i (fraction of the half-width)')
    fig.suptitle(title or 'f = fraction of vertical convergence of the image\'s own pinhole (point size = edge length)', fontsize=10); fig.tight_layout(); fig.savefig(path, dpi=110); plt.close(fig)


def main():
    ap = argparse.ArgumentParser()
    for k in ('judge-png', 'judge-box', 'judge-json', 'render-png', 'render-box', 'render-json', 'out-json', 'out-md'): ap.add_argument('--' + k, required=True)
    ap.add_argument('--sheet'); ap.add_argument('--sheet-render-only'); a = ap.parse_args()
    R = dict(judge=analyse('judge', a.judge_png, a.judge_box, a.judge_json), render=analyse('render', a.render_png, a.render_box, a.render_json), nboot=NBOOT)
    json.dump(R, open(a.out_json, 'w'), indent=1); open(a.out_md, 'w').write(md(R))
    if a.sheet: sheet(R, a.sheet)
    if a.sheet_render_only: sheet(R, a.sheet_render_only, ('render',), 'Control on our own render: f = fraction of vertical convergence of its own pinhole')
    print(md(R))


if __name__ == '__main__':
    main()
