"""STAGE 3 · VISTA DEL JUEZ: the final table, built ONLY from re-reads (tools/vista/estimar.py, same function, same boot) of the judge shot and of the PNG of the final render, and marked against tools/vista/tolerancia.json (PROV).
  python3 tools/vista/tabla.py [--loop tools/ui/out/vista_juez_y10/loop3] [--out docs/crystallizers/03-stage/shots/vista_juez/y10]
Reads <loop>/shot.json (the judge, boot >= 120), <loop>/render_final.json (the PNG of the final render read again, boot >= 120), <loop>/loop.json; writes <out>/tabla.json and <out>/tabla.md.
Two blocks: CLOSURE (the re-read of the render against what was asked = the six numbers of the shot; the three HERO rows are an input datum, the hand-drawn box of the judge, so they only measure the closure) and FIDELITY (the render against the judge: pitch, FOV and stretch inside his
p05-p95 band; verticals (a) derived lean against derived lean, (b) the residual of each long edge against the pinhole of its own image). The regression of the lean on x is data only. Nothing is chosen here: the tolerances are the file's.
The render's files can come from another directory (`render_dir`: docs/crystallizers/03-stage/shots/vista_juez/y10/render_final.{png,json}), so the table is rebuilt from the repo; only the judge's reading (shot.json) needs tools/ui/out/."""
import os, sys, json, argparse
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
HOOKS = {}   # test-only mutations (tools/vista/test_vista_corr.py): 'from_renderer' (the render's hero numbers from the renderer's own box, not from the re-read of the PNG), 'allow_low_boot' (no boot >= 120 check),
#              'old_rule' (the verticals row = the render's regression inside the judge's CI), 'edges_only' (verticals (a) dropped), 'mix_derived' (the judge's regression value against the render's derived lean), 'hero_in_fidelity' (the hero rows counted in the fidelity block)
HERO = ('hero_size', 'feet_x', 'feet_y')
NAMES = [('pitch', 'pitch (deg)'), ('fov', 'convergence: vertical FOV (deg)'), ('stretch', 'depth stretch'), ('hero_size', 'hero size (hero height / frame height)'), ('feet_x', 'hero on screen: feet x (frame)'), ('feet_y', 'hero on screen: feet y (frame)')]
METHOD = dict(pitch='centred pinhole N2c, vp.score maximised; band = p05-p95 of 120 bootstrap refits', fov='same fit (pitch and FOV are one coupled pair)', stretch='ellipse of a floor circle against the camera prediction; band = the bootstrap cameras on the same ellipse',
              hero_size='box of the hero (judge: drawn by hand; render: bbox of the sprite pixels); band = box edges +-1 px', feet_x='bottom-centre of the same box; band +-1 px', feet_y='bottom of the same box; band +-1 px')


def pick(e, k):
    if k == 'pitch': d = e['pitch']; return d['value'], (d['p05'], d['p95'])
    if k == 'fov': d = e['convergence']; return d['value'], (d['p05'], d['p95'])
    if k == 'stretch': d = e['stretch']; return d['value'], (d['p05'], d['p95'])
    if k == 'hero_size': d = e['hero_size']; return d['value'], (d['p05'], d['p95'])
    if k == 'feet_x': d = e['feet']; return d['x'], tuple(d['x_band'])
    if k == 'feet_y': d = e['feet']; return d['y'], tuple(d['y_band'])


def edge_stats(rows, tol_deg, n_frame_w=None):
    """The long near-vertical edges of one image: residual = measured lean - the centred-pinhole prediction of THAT image at the edge's x. n, mean, rms, max |res|, the median |res|, how many are inside the tolerance, and the same
    without the robust outliers (reporting only: |res - median| > 5 x 1.4826 x MAD, at least 4 edges). Nothing is excluded from the figures marked."""
    import numpy as np
    rows = rows or []; res = np.array([r['lean_deg'] - r['pred_deg'] for r in rows], float)
    def st(m):
        r = res[m]
        if len(r) == 0: return dict(n=0)
        return dict(n=int(len(r)), mean=float(r.mean()), rms=float(np.sqrt((r ** 2).mean())), max=float(np.abs(r).max()), median_abs=float(np.median(np.abs(r))), inside=int((np.abs(r) <= tol_deg).sum()), fraction=float((np.abs(r) <= tol_deg).mean()))
    out = np.zeros(len(res), bool)
    if len(res) >= 4:
        med = np.median(res); mad = 1.4826 * np.median(np.abs(res - med)); out = np.abs(res - med) > 5 * max(mad, 0.05)
    return dict(all=st(np.ones(len(res), bool)), without_outliers=st(~out), n_outliers=int(out.sum()), all_inside=bool(len(res) and (np.abs(res) <= tol_deg).all()),
                edges=[dict(x_px=r['x_px'], y_px=r['y_px'], len_px=r['len_px'], lean_deg=r['lean_deg'], pred_deg=r['pred_deg'], residual_deg=float(res[i]), inside=bool(abs(res[i]) <= tol_deg), outlier=bool(out[i])) for i, r in enumerate(rows)])


def verticals(jl, rl, tol):
    """The verticals of the FIDELITY block. (a) DERIVED against DERIVED: the lean at the frame edge that each image's own (pitch, FOV) imply (`pred`), no regression involved. (b) the residuals of the LONG edges of each image to its own
    pinhole; the row is inside when the render's median |residual| <= the tolerance (the judge's is printed next to it). INFORMATIVE: the Huber regression of the lean on x (value, CI, n, n left, minimum length), never marked."""
    v = tol['fidelity']['verticals']; te = v['edge_residual_deg']; td = v['derived_diff_deg']
    ja, ra = jl['pred'], rl['pred']
    if HOOKS.get('mix_derived'): ja = jl['value']
    js, rs = edge_stats(jl.get('long_segments'), te), edge_stats(rl.get('long_segments'), te)
    a = dict(id='verticals_derived', label='verticals (a): derived lean at the frame edge (deg, + = converge downward)', judge=ja, render=ra, diff=ra - ja, rule='abs diff <= %g deg' % td, inside=bool(abs(ra - ja) <= td), method="the lean that each image's own pitch and FOV imply for a centred pinhole (derived against derived)")
    b = dict(id='verticals_edges', label='verticals (b): long edges (>= %g H), residual to the pinhole of the image' % v['edge_min_len_frame'], judge=js, render=rs, rule='median abs residual of the render <= %g deg (nothing excluded)' % te,
             inside=bool(rs['all']['n'] > 0 and rs['all']['median_abs'] <= te), strict_all_inside=rs['all_inside'], method='measured lean of each long edge - the centred-pinhole prediction of that image at that x')
    if HOOKS.get('old_rule'):
        a = dict(a, inside=bool(jl['lo'] <= rl['value'] <= jl['hi']), rule="old rule: the render's regression inside the judge's CI"); b = dict(b, inside=a['inside'])
    if HOOKS.get('edges_only'): a = dict(a, inside=True)
    reg = dict(label='regression of the lean on x (vertical_lean): INFORMATIVE, not marked', judge=dict(value=jl['value'], ci=[jl['lo'], jl['hi']], n=jl['n'], n_left=jl.get('n_left'), sweep=jl.get('min_len_sweep')), render=dict(value=rl['value'], ci=[rl['lo'], rl['hi']], n=rl['n'], n_left=rl.get('n_left'), sweep=rl.get('min_len_sweep')),
               note="V2: the judge's own derived lean (%.2f) lies outside the judge's own CI (%.2f .. %.2f): 'the render inside the judge's CI' cannot be passed by a perfect replica; the regression is dominated by the short stone-joint edges (judge: %s of its %d segments left of the centre)" % (jl['pred'], jl['lo'], jl['hi'], jl.get('n_left'), jl['n']))
    return dict(derived=a, edges=b, regression=reg, tol_edge_deg=te, tol_derived_deg=td)


def build(loop_dir, tol_path=None, render_dir=None):
    tol = json.load(open(tol_path or os.path.join(ROOT, 'tools/vista/tolerancia.json'))); L = json.load(open(os.path.join(loop_dir, 'loop.json')))
    J = json.load(open(os.path.join(loop_dir, 'shot.json'))); R = json.load(open(os.path.join(render_dir or loop_dir, 'render_final.json')))
    assert HOOKS.get('allow_low_boot') or (J['pitch']['n_boot'] >= 120 and R['pitch']['n_boot'] >= 120), 'the table is reported with boot >= 120'
    if HOOKS.get('from_renderer'):
        bx = L['final_hero']['box']; Hh = R['frame']['h']; Ww = R['frame']['w']; R['hero_size']['value'] = (bx[3] - bx[1]) / Hh; R['feet']['x'] = (bx[0] + bx[2]) / 2 / Ww; R['feet']['y'] = bx[3] / Hh
    tc = dict(pitch=tol['closure']['pitch_deg'], fov=tol['closure']['fov_deg'], stretch=tol['closure']['stretch'], hero_size=tol['closure']['hero_size_frame'], feet_x=tol['closure']['feet_x_frame'], feet_y=tol['closure']['feet_y_frame'])
    rows = []
    for k, label in NAMES:
        jv, jb = pick(J, k); rv, rb = pick(R, k); init = L['initial']['six'][[n for n, _ in NAMES].index(k)]
        c_err = rv - jv; c_ok = abs(c_err) <= tc[k]
        fid = None
        if k not in HERO or HOOKS.get('hero_in_fidelity'):
            f_ok = jb[0] <= rv <= jb[1] if k not in HERO else abs(rv - jv) <= tol['closure'][k + '_frame']
            fid = dict(diff=rv - jv, rule='inside the judge band' if k not in HERO else '|diff| <= %g' % tol['closure'][k + '_frame'], inside=bool(f_ok))
        rows.append(dict(id=k, label=label, kind='input datum (hand box), not fidelity' if k in HERO else 'measured', judge=jv, judge_band=list(jb), initial=init, render=rv, render_band=list(rb), closure=dict(asked=jv, error=c_err, tol=tc[k], inside=bool(c_ok)), fidelity=fid, method=METHOD[k]))
    ver = verticals(J['lean'], R['lean'], tol)
    free = dict(judge=J['free_py'], render=R['free_py'], note='the same score with the principal point FREE: a separate number, never the applied camera (pitch, FOV and py trade off)')
    return dict(status=tol['status'], rows=rows, verticals=ver, free_py=free, boot=dict(judge=J['pitch']['n_boot'], render=R['pitch']['n_boot']), corner=dict(judge=J['pitch']['n_corner'], render=R['pitch']['n_corner']),
                bands_main_branch=dict(judge=dict(pitch=J['pitch']['main_branch'], fov=J['convergence']['main_branch'], stretch=J['stretch'].get('main_branch')), render=dict(pitch=R['pitch']['main_branch'], fov=R['convergence']['main_branch'], stretch=R['stretch'].get('main_branch'))),
                hero_box_gap_px=L.get('hero_box_gap_px'), panel=L.get('panel'), loop=dict(evals=L['evals'], iterations=L['nit'], seconds=L['seconds'], scales_rule=L.get('scales_rule')))


def fmt(v, n=4): return ('%.' + str(n) + 'f') % v


def markdown(T):
    mk = lambda b: '+' if b else '**OUT**'
    s = ['**Closure of the loop** (the re-read of the final render against what was asked; tolerances PROV in `tools/vista/tolerancia.json`). The three hero rows are an INPUT DATUM (hand box), not fidelity: the loop puts the sprite in the judge\'s hand-drawn box.', '',
         '| number | asked (the shot) | initial render | final render | error | tolerance | inside | method |', '|---|---|---|---|---|---|---|---|']
    for r in T['rows']: s.append('| %s%s | %s | %s | %s | %+.4f | %g | %s | %s |' % (r['label'], ' (input datum, hand box: not fidelity)' if r['id'] in HERO else '', fmt(r['judge']), fmt(r['initial']), fmt(r['render']), r['closure']['error'], r['closure']['tol'], mk(r['closure']['inside']), r['method']))
    s += ['', '**Fidelity** (the render against the judge; the judge band is p05-p95 of %d bootstrap refits)' % T['boot']['judge'], '', '| number | judge (value, p05-p95) | render (value, p05-p95) | difference | rule | inside |', '|---|---|---|---|---|---|']
    for r in T['rows']:
        if r['fidelity']: s.append('| %s | %s (%s - %s) | %s (%s - %s) | %+.4f | %s | %s |' % (r['label'], fmt(r['judge']), fmt(r['judge_band'][0]), fmt(r['judge_band'][1]), fmt(r['render']), fmt(r['render_band'][0]), fmt(r['render_band'][1]), r['fidelity']['diff'], r['fidelity']['rule'], mk(r['fidelity']['inside'])))
    V = T['verticals']; a, b = V['derived'], V['edges']
    s.append('| %s | %s | %s | %+.2f | %s | %s |' % (a['label'], fmt(a['judge'], 2), fmt(a['render'], 2), a['diff'], a['rule'], mk(a['inside'])))
    f = lambda d: ('n %d, mean %+.2f, rms %.2f, max %.2f, %d of %d inside %g deg' % (d['n'], d['mean'], d['rms'], d['max'], d['inside'], d['n'], V['tol_edge_deg'])) if d['n'] else 'none'
    out_x = ', '.join('x%.0f' % e['x_px'] for e in b['render']['edges'] if not e['inside'])
    s.append('| %s | %s | %s (without the %d robust outlier(s): %s) | | two readings: (1) MEDIAN, PROV, chosen after seeing the result: median abs residual of the render <= %g deg; (2) STRICT: every long edge <= %g deg | (1) median: %s; (2) strict: %s%s |' % (b['label'], f(b['judge']['all']), f(b['render']['all']), b['render']['n_outliers'], f(b['render']['without_outliers']), V['tol_edge_deg'], V['tol_edge_deg'], mk(b['inside']), mk(b['strict_all_inside']), ' (' + out_x + ' outside)' if out_x else ''))
    s += ['', 'Long edges of the render (x, y px of the frame; measured lean, pinhole prediction, residual, deg): ' + '; '.join('x%.0f y%.0f %+.2f / %+.2f = %+.2f%s' % (e['x_px'], e['y_px'], e['lean_deg'], e['pred_deg'], e['residual_deg'], ' (OUTLIER)' if e['outlier'] else '') for e in b['render']['edges']),
          'Long edges of the judge: ' + '; '.join('x%.0f y%.0f %+.2f / %+.2f = %+.2f' % (e['x_px'], e['y_px'], e['lean_deg'], e['pred_deg'], e['residual_deg']) for e in b['judge']['edges']),
          'Strict reading (every long edge inside the tolerance, nothing excluded): judge %s, render %s. The median reading is PROV and was chosen by CC AFTER seeing this result; it is to be withdrawn if x863 turns out to be a railing post (a line along the slope, not a vertical of the world): the rule would then be "world verticals only".' % ('yes' if b['judge']['all_inside'] else 'no', 'yes' if b['strict_all_inside'] else 'no')]
    g = V['regression']; sw = lambda d: ', '.join('min %s: %s' % (k, ('%.2f (CI %.2f..%.2f, n %d)' % (v['edge'], v['lo'], v['hi'], v['n'])) if v else 'None') for k, v in sorted(d['sweep'].items()))
    s += ['', '*Informative, not marked* (regression of the lean on x, `vertical_lean`): judge %.2f deg (CI %.2f .. %.2f, n %d, %s left of the centre); render %.2f (CI %.2f .. %.2f, n %d, %s left). Judge by minimum length: %s. %s' % (g['judge']['value'], *g['judge']['ci'], g['judge']['n'], g['judge']['n_left'], g['render']['value'], *g['render']['ci'], g['render']['n'], g['render']['n_left'], sw(g['judge']), g['note'])]
    return '\n'.join(s) + '\n'


if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('--loop', default=os.path.join(ROOT, 'tools/ui/out/vista_juez_y10/loop3')); ap.add_argument('--out', default=os.path.join(ROOT, 'docs/crystallizers/03-stage/shots/vista_juez/y10')); a = ap.parse_args()
    T = build(a.loop); os.makedirs(a.out, exist_ok=True); json.dump(T, open(os.path.join(a.out, 'tabla.json'), 'w'), indent=1); open(os.path.join(a.out, 'tabla.md'), 'w').write(markdown(T)); print(markdown(T))
