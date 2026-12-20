#!/usr/bin/env python3
"""STAGE 3 · VISTA DEL JUEZ, row T5 (go 2026-12-20, "solo medir"): the table and the sheet of the horizon and the lean of the verticals of the Y10 greybox in three chains of the viewer.
Input: t5/t5_raw.json + chain_*.png (docs/.../y10/t5/, a copy of what tools/vista/measure_t5.js writes to tools/ui/out/vista_juez_y10/t5/) (the camera object itself: exact numbers; the polygons as drawn). This script adds
  - the pinhole of the FIT as the reference (horizon 0 deg, verticals +-lean_pred(23.2265, 24.332) at the frame edge: 9.371 deg), the difference of every chain to it, and (ii) - (iii);
  - the READ of each PNG with the same estimator as the rest of the PR (estimar.py: the centred pinhole N2c fit, its derived lean, the long near-vertical edges left and right, f = sum(m p)/sum(p^2) of fugas_f.py);
  - the sheet (our greybox only: no third-party pixel).
No verdict, no tolerance. Nothing of src/ is read or changed.
  python3 tools/vista/t5.py [--raw DIR] [--out-json F] [--out-md F] [--sheet F]"""
import os, sys, json, argparse
import numpy as np, cv2
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..')); sys.path.insert(0, HERE)
import estimar as E, fugas_f as F
REPO = os.path.join(ROOT, 'docs/crystallizers/03-stage/shots/vista_juez/y10')
RAW = os.path.join(REPO, 't5')        # the committed copy of what measure_t5.js writes to tools/ui/out/vista_juez_y10/t5 (our greybox only: copy t5_raw.json and chain_*.png there)
NAMES = {'i': '(i) Cam 6, T off', 'ii': '(ii) normalizer + T', 'iii': '(iii) T, no normalizer', 'ii_ctl': 'control: normalizer + T (not the fit)', 'iii_ctl': 'control: T (not the fit), no normalizer'}
HOOKS = {}          # test-only mutations (tools/vista/test_t5.py): ref_cam, lr_swap, t_off, norm_ignored, ctl_is_fit, vp_far, ctl_dropped_md


def read_png(png, base):
    """The estimator on the PNG of a chain (same call as the rest of the PR; the hero box = the sprite's neighbourhood, masked out): fit, derived lean, long left / right edges, f."""
    img = cv2.imread(png, cv2.IMREAD_UNCHANGED); bx, by = base; hero = [bx - 17, by - 80, bx + 17, by + 2]
    seg, W, H = F.segments_of(img, hero); fit = E.fit_centred(seg); free = dict(pitch=fit['pitch'], fov=fit['fov'], py=0.0)
    out = dict(W=W, H=H, pitch=fit['pitch'], fov=fit['fov'], derived_edge_lean=E.lean_pred(fit['pitch'], fit['fov'], W, H), segments=len(seg['w']))
    rows = F.rows_of(seg, fit, free, W, H, F.LONG); regr = F.rows_of(seg, fit, free, W, H, F.REG)
    L = [r for r in rows if r['x_frac'] < 0]; R = [r for r in rows if r['x_frac'] > 0]
    mean = lambda a: float(np.mean([r['lean_deg'] for r in a])) if a else None
    out.update(long_edges=[dict(x_px=r['x_px'], x_frac=r['x_frac'], y_px=r['y_px'], len_px=r['len_px'], lean_deg=r['lean_deg'], pred_deg=r['pred_deg']) for r in rows], n_left=len(L), n_right=len(R),
               long_left_mean=mean(L), long_right_mean=mean(R), long_left_x=float(np.mean([r['x_frac'] for r in L])) if L else None, long_right_x=float(np.mean([r['x_frac'] for r in R])) if R else None,
               f_long=F.block(rows) if len(rows) >= 2 else None, f_regression=F.block(regr) if len(regr) >= 2 else None)
    return out


def build(raw_dir=RAW):
    R = json.load(open(os.path.join(raw_dir, 't5_raw.json'))); fit = R['meta']['fit']; W, H = R['chains'][0]['panel']
    ref_pitch, ref_fov = fit['pitch'], fit['fov']
    ref = dict(pitch=ref_pitch, fov=ref_fov, horizon_roll_deg=0.0, edge_lean_deg=E.lean_pred(ref_pitch, ref_fov, W, H), f=R['meta']['f'])
    if HOOKS.get('ref_cam'): ref['edge_lean_deg'] = R['chains'][0]['lean_deg']['right'][1]           # MUTATION: the reference is the render's own camera, not the fit
    T = dict(meta=R['meta'], reference=ref, chains={})
    by = {c['chain']: c for c in R['chains']}; src = {k: k for k in by}                         # chain -> the raw record and the PNG it is read from
    if HOOKS.get('t_off'): src.update(ii='i', iii='i')                                         # MUTATION: T never applied (the three chains are the shipped camera)
    if HOOKS.get('norm_ignored'): src.update(ii='iii')                                         # MUTATION: the normalizer ignored (chain ii is chain iii)
    if HOOKS.get('ctl_is_fit'): src.update(ii_ctl='ii', iii_ctl='iii')                         # MUTATION: the sensitivity control is the fit itself
    for k0 in src:
        c = dict(by[src[k0]], chain=k0); png_k = src[k0]
        lean = c['lean_deg']; L, Rr = lean['left'][1], lean['right'][1]
        if HOOKS.get('lr_swap'): L, Rr = Rr, L                                                 # MUTATION: left / right swapped
        d = dict(name=NAMES[c['chain']], proj=c['proj'], xf=c['xfView'], panel=c['panel'], yaw=c['yaw'], pitch=c['pitch'],
                 horizon=dict(roll_deg=c['horizon']['roll_deg'], y_at_centre_frac=c['horizon']['y_at_centre_frac'], via_diagonal_angle_diff_deg=c['horizon']['via_diagonal_angle_diff_deg'], lateral_vp_at_infinity=c['horizon']['lateral_vp_at_infinity']),
                 lean=dict(left=L, right=Rr, left_y25_y75=[lean['left'][0], lean['left'][2]], right_y25_y75=[lean['right'][0], lean['right'][2]], centre=lean['centre'][1], mean_abs=(abs(L) + abs(Rr)) / 2,
                           diff_to_fit_left=L + ref['edge_lean_deg'], diff_to_fit_right=Rr - ref['edge_lean_deg']),
                 nadir=dict(x_frac=c['nadir_x_frac'], y_frac=c['nadir_y_frac']), drawn=c['drawn'], hero_base=c['hero']['base'], sigmaCam=c['sigmaCam'])
        d['read'] = read_png(os.path.join(raw_dir, 'chain_%s.png' % png_k), c['hero']['base'])
        T['chains'][k0] = d
    a, b = T['chains']['ii'], T['chains']['iii']
    diff = lambda a, b: dict(roll_deg=a['horizon']['roll_deg'] - b['horizon']['roll_deg'], horizon_y_frac=a['horizon']['y_at_centre_frac'] - b['horizon']['y_at_centre_frac'], lean_left=a['lean']['left'] - b['lean']['left'], lean_right=a['lean']['right'] - b['lean']['right'],
                             read_derived_lean=a['read']['derived_edge_lean'] - b['read']['derived_edge_lean'], read_pitch=a['read']['pitch'] - b['read']['pitch'], read_fov=a['read']['fov'] - b['read']['fov'])
    T['ii_minus_iii'] = diff(a, b); T['ii_ctl_minus_iii_ctl'] = diff(T['chains']['ii_ctl'], T['chains']['iii_ctl']); T['iii_minus_i'] = diff(T['chains']['iii'], T['chains']['i'])
    return T


def md(T):
    r = T['reference']; M = T['meta']; C = T['chains']; f2 = lambda x: ('%.3f' % x) if x is not None else '-'
    L = ['# T5: horizon and lean of the verticals of the Y10 greybox, three chains of the viewer (MEASURED, no verdict, no tolerance)', '',
         'Y10 fit (judge shot, `data/vista_y10_remake.json`): pitch %.2f, FOV %.2f, f = %.2f (`fugas_f.py`). T is declared the way the viewer takes a fit (`xfByRoom[Y10].eff`, k = k_eff - k_cam): theta_eff = atan(f tan pitch_fit) = %.2f deg, sigma_eff = %.4f (the camera of (i): %.4f; that camera is the fit to 0.06 deg of FOV). Same example, room, hero and panel (%dx%d); only T / the normalizer change.' % (r['pitch'], r['fov'], r['f'], M['theta_eff_deg'], M['sigma_eff'], C['i']['sigmaCam'], *C['i']['panel']), '',
         'Pinhole of the fit (reference): horizon roll %.1f deg, verticals +-%.2f deg at the frame edge (centre height; derived from the fit\'s pitch and FOV).' % (r['horizon_roll_deg'], r['edge_lean_deg']), '',
         '**A. the camera that draws the panel** (exact; roll + = the right end of the horizon lower; lean + = the vertical converges downward; lean at the panel edge, y = 50 %; in brackets y = 25 % / 75 %)', '',
         '| chain | horizon roll (deg) | horizon height at the centre (x panel H) | lean left edge | lean right edge | left - (-ref) | right - ref | diagonal-VP check (deg) |', '|---|---|---|---|---|---|---|---|']
    for k in ('i', 'ii', 'iii'):
        c = C[k]; l = c['lean']
        L.append('| %s | %+.5f | %+.4f | %+.3f (%+.2f / %+.2f) | %+.3f (%+.2f / %+.2f) | %+.3f | %+.3f | %.1e |' % (c['name'], c['horizon']['roll_deg'], c['horizon']['y_at_centre_frac'], l['left'], *l['left_y25_y75'], l['right'], *l['right_y25_y75'], l['diff_to_fit_left'], l['diff_to_fit_right'], c['horizon']['via_diagonal_angle_diff_deg']))
    d = T['ii_minus_iii']; e = T['iii_minus_i']
    L += ['', '(ii) - (iii): roll %+.5f deg, horizon height %+.5f H, lean left %+.4f deg, lean right %+.4f deg.   (iii) - (i): roll %+.5f, horizon %+.5f H, lean left %+.4f, lean right %+.4f.' % (d['roll_deg'], d['horizon_y_frac'], d['lean_left'], d['lean_right'], e['roll_deg'], e['horizon_y_frac'], e['lean_left'], e['lean_right']), '',
          '**Sensitivity control** (a T that is NOT the fit: theta_eff %.0f deg, sigma_eff x1.3; not one of the three chains; it shows the measure sees a change of T):' % M['control']['theta'], '', '| chain | horizon roll | horizon height | lean left | lean right |', '|---|---|---|---|---|']
    for k in (() if HOOKS.get('ctl_dropped_md') else ('ii_ctl', 'iii_ctl')):                 # (MUTATION ctl_dropped_md: the control left out of the markdown)
        c = C[k]; L.append('| %s | %+.5f | %+.4f | %+.3f | %+.3f |' % (c['name'], c['horizon']['roll_deg'], c['horizon']['y_at_centre_frac'], c['lean']['left'], c['lean']['right']))
    d = T['ii_ctl_minus_iii_ctl']; L += ['', '(ii control) - (iii control): roll %+.5f, horizon %+.5f H, lean left %+.4f, lean right %+.4f.' % (d['roll_deg'], d['horizon_y_frac'], d['lean_left'], d['lean_right']), '',
          '**B. the PNG read with the estimator** (same method as the rest of the PR: centred pinhole fit N2c, its derived lean at the edge, the long near-vertical edges (>= 0.08 H) left and right, f against the image\'s own fit)', '',
          '| chain | fit pitch | fit FOV | derived edge lean | long edges left (n, mean x, mean lean) | long edges right (n, mean x, mean lean) | f long edges (CI) | f regression segments (CI) |', '|---|---|---|---|---|---|---|---|']
    for k in ('i', 'ii', 'iii', 'ii_ctl', 'iii_ctl'):
        c = C[k]; q = c['read']; fl, fr = q['f_long'], q['f_regression']
        fm = lambda b: ('%.2f (%.2f ... %.2f, n %d)' % (b['f'], b['lo'], b['hi'], b['n'])) if b and b['lo'] is not None else '-'
        L.append('| %s | %.2f | %.2f | %.2f | %d, %s, %s | %d, %s, %s | %s | %s |' % (c['name'], q['pitch'], q['fov'], q['derived_edge_lean'], q['n_left'], f2(q['long_left_x']), f2(q['long_left_mean']), q['n_right'], f2(q['long_right_x']), f2(q['long_right_mean']), fm(fl), fm(fr)))
    d = T['ii_minus_iii']; L += ['', '(ii) - (iii) in the read: derived lean %+.3f deg, fit pitch %+.3f, fit FOV %+.3f.' % (d['read_derived_lean'], d['read_pitch'], d['read_fov']), '',
          '**C. the greybox as drawn** (every world-vertical polygon edge >= 6 px of the painter\'s list; lean in deg, + = converges downward; `camera` = the camera\'s lean at the same edges)', '',
          '| chain | vertical edges drawn | x range (frac. of the panel width) | outer-right 15 %: n, median | outermost 20 right: median x, lean, camera | outermost 20 left: median x, lean, camera | residual drawn - camera (max / p95 deg) | lateral ground edges: n, median angle (deg) |', '|---|---|---|---|---|---|---|---|']
    for k in ('i', 'ii', 'iii'):
        c = C[k]; dr = c['drawn']; o15 = dr['vertical_right_outer15']; orr = dr['outermost_right_20']; ol = dr['outermost_left_20']
        L.append('| %s | %d | %.2f-%.2f | %d, %s | %.2f, %.2f, %.2f | %.2f, %.2f, %.2f | %.2f / %.2f | %d, %.3f |' % (c['name'], dr['n_vertical'], dr['x_range_frac'][0], dr['x_range_frac'][1], o15['n'], f2(o15['median']), orr['x_median_frac'], orr['median'], orr['camera_median'], ol['x_median_frac'], ol['median'], ol['camera_median'], dr['residual_to_camera_deg']['max'], dr['residual_to_camera_deg']['p95'], dr['lateral']['n'], dr['lateral']['median']))
    L += ['', 'The greybox does not reach the left edge of the panel with vertical edges (the outer-left 15 % band is empty in the three chains): the left lean of A is the camera\'s at the panel edge, the left edges of the drawing are at the x shown.']
    return '\n'.join(L) + '\n'


def sheet(T, path, raw_dir=RAW):
    import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
    ks = ('i', 'ii', 'iii'); fig, ax = plt.subplots(2, 3, figsize=(15, 7.6), gridspec_kw=dict(height_ratios=[3.2, 1.6])); ref = T['reference']['edge_lean_deg']
    for j, k in enumerate(ks):
        c = T['chains'][k]; img = cv2.cvtColor(cv2.imread(os.path.join(raw_dir, 'chain_%s.png' % k)), cv2.COLOR_BGR2RGB); H, W = img.shape[:2]; a = ax[0][j]; a.imshow(img); a.set_xticks([]); a.set_yticks([])
        for side, x in (('left', 4), ('right', W - 4)):
            ang = np.radians(c['lean'][side]); y0, L = H / 2, 120; dx = np.tan(ang) * L
            a.plot([x + dx / 2 * (1), x - dx / 2], [y0 - L / 2, y0 + L / 2], color='#ff3b30', lw=2.4)          # the camera's lean at the edge (red): top leaning outward
            ar = np.radians(ref if side == 'right' else -ref); dxr = np.tan(ar) * L; xx = x - (14 if side == 'right' else -14)
            a.plot([xx + dxr / 2, xx - dxr / 2], [y0 - L / 2, y0 + L / 2], color='#34c759', lw=1.8, ls='--')   # the pinhole of the fit (green)
        a.set_title('%s\nhorizon roll %+.4f deg, at %+.3f H; lean L %+.3f / R %+.3f deg' % (c['name'], c['horizon']['roll_deg'], c['horizon']['y_at_centre_frac'], c['lean']['left'], c['lean']['right']), fontsize=9)
    for j, (key, ttl) in enumerate((('lean', 'lean of the verticals at the panel edge (deg)'), ('read', 'estimator read of the PNG: derived edge lean (deg)'), ('horizon', 'horizon roll (deg) and height (x H)'))):
        a = ax[1][j]; names = ['(i)', '(ii)', '(iii)', 'ctl (ii)', 'ctl (iii)']; kk = ['i', 'ii', 'iii', 'ii_ctl', 'iii_ctl']; xs = np.arange(5)
        if key == 'lean':
            a.bar(xs - 0.2, [-T['chains'][q]['lean']['left'] for q in kk], 0.38, label='left (sign flipped)', color='#4c8bf5'); a.bar(xs + 0.2, [T['chains'][q]['lean']['right'] for q in kk], 0.38, label='right', color='#f5a14c'); a.axhline(ref, color='#34c759', ls='--', lw=1.2, label='pinhole of the fit %.2f' % ref)
        elif key == 'read':
            a.bar(xs, [T['chains'][q]['read']['derived_edge_lean'] for q in kk], 0.5, color='#8e6bd8'); a.axhline(ref, color='#34c759', ls='--', lw=1.2, label='pinhole of the fit %.2f' % ref)
        else:
            a.bar(xs - 0.2, [T['chains'][q]['horizon']['roll_deg'] for q in kk], 0.38, label='roll (deg)', color='#4c8bf5'); a.bar(xs + 0.2, [T['chains'][q]['horizon']['y_at_centre_frac'] for q in kk], 0.38, label='height at the centre (x H, - = above the panel)', color='#f5a14c'); a.axhline(0, color='#34c759', ls='--', lw=1.2, label='pinhole of the fit: roll 0')
        a.set_xticks(xs); a.set_xticklabels(names, fontsize=8); a.set_title(ttl, fontsize=9); a.legend(fontsize=7); a.grid(alpha=.25)
    fig.suptitle('T5: Y10 greybox, horizon and verticals in three chains (red = the camera\'s lean at the edge, green dashed = the pinhole of the fit)', fontsize=10); fig.tight_layout(); fig.savefig(path, dpi=100); plt.close(fig)


if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('--raw', default=RAW); ap.add_argument('--out-json', default=os.path.join(REPO, 't5.json')); ap.add_argument('--out-md', default=os.path.join(REPO, 't5.md')); ap.add_argument('--sheet', default=os.path.join(REPO, 't5_hoja.png')); a = ap.parse_args()
    T = build(a.raw); json.dump(T, open(a.out_json, 'w'), indent=1); open(a.out_md, 'w').write(md(T)); sheet(T, a.sheet, a.raw); print(md(T))
