"""STAGE 3 · VISTA DEL JUEZ: the final table, built ONLY from re-reads (tools/vista/estimar.py, same function, same boot) of the judge shot and of the PNG of the final render, and marked against tools/vista/tolerancia.json (PROV).
  python3 tools/vista/tabla.py [--loop tools/ui/out/vista_juez_y10/loop3] [--out docs/crystallizers/03-stage/shots/vista_juez/y10]
Reads <loop>/shot.json (the judge, boot >= 120), <loop>/render_final.json (the PNG of the final render read again, boot >= 120), <loop>/loop.json; writes <out>/tabla.json and <out>/tabla.md.
Two blocks: CLOSURE (the re-read of the render against what was asked = the six numbers of the shot) and FIDELITY (the render against the judge: his band p05-p95, his interval for the verticals). Nothing is chosen here: the tolerances are the file's."""
import os, sys, json, argparse
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
HOOKS = {}   # test-only mutations (tools/vista/test_vista_corr.py): 'from_renderer' (the render's hero numbers from the renderer's own box, not from the re-read of the PNG), 'allow_low_boot' (no boot >= 120 check)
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


def build(loop_dir, tol_path=None):
    tol = json.load(open(tol_path or os.path.join(ROOT, 'tools/vista/tolerancia.json'))); L = json.load(open(os.path.join(loop_dir, 'loop.json')))
    J = json.load(open(os.path.join(loop_dir, 'shot.json'))); R = json.load(open(os.path.join(loop_dir, 'render_final.json')))
    assert HOOKS.get('allow_low_boot') or (J['pitch']['n_boot'] >= 120 and R['pitch']['n_boot'] >= 120), 'the table is reported with boot >= 120'
    if HOOKS.get('from_renderer'):
        bx = L['final_hero']['box']; Hh = R['frame']['h']; Ww = R['frame']['w']; R['hero_size']['value'] = (bx[3] - bx[1]) / Hh; R['feet']['x'] = (bx[0] + bx[2]) / 2 / Ww; R['feet']['y'] = bx[3] / Hh
    tc = dict(pitch=tol['closure']['pitch_deg'], fov=tol['closure']['fov_deg'], stretch=tol['closure']['stretch'], hero_size=tol['closure']['hero_size_frame'], feet_x=tol['closure']['feet_x_frame'], feet_y=tol['closure']['feet_y_frame'])
    tf = dict(hero_size=tol['fidelity']['hero_size_frame'], feet_x=tol['fidelity']['feet_x_frame'], feet_y=tol['fidelity']['feet_y_frame'])
    rows = []
    for k, label in NAMES:
        jv, jb = pick(J, k); rv, rb = pick(R, k); init = L['initial']['six'][[n for n, _ in NAMES].index(k)]
        c_err = rv - jv; c_ok = abs(c_err) <= tc[k]
        if k in tf: f_ok = abs(rv - jv) <= tf[k]; f_rule = '|diff| <= %g' % tf[k]
        else: f_ok = jb[0] <= rv <= jb[1]; f_rule = 'inside the judge band'
        rows.append(dict(id=k, label=label, judge=jv, judge_band=list(jb), initial=init, render=rv, render_band=list(rb), closure=dict(asked=jv, error=c_err, tol=tc[k], inside=bool(c_ok)), fidelity=dict(diff=rv - jv, rule=f_rule, inside=bool(f_ok)), method=METHOD[k]))
    jl, rl = J['lean'], R['lean']
    lean = dict(id='verticals', label='tilt of the verticals (deg at the frame edge, + = converge downward)', judge=jl['value'], judge_ci=[jl['lo'], jl['hi']], judge_n=jl['n'], judge_derived=jl['pred'], render=rl['value'], render_ci=[rl['lo'], rl['hi']], render_n=rl['n'], render_derived=rl['pred'],
                diff=rl['value'] - jl['value'], rule="render's measure inside the judge's 95 % interval", inside=bool(jl['lo'] <= rl['value'] <= jl['hi']), method='vp.vertical_lean (Huber regression of the lean on x, min length 0.045 H), the same call on both images',
                long_segments=dict(judge=jl.get('long_segments'), render=rl.get('long_segments')))
    free = dict(judge=J['free_py'], render=R['free_py'], note='the same score with the principal point FREE: a separate number, never the applied camera (pitch, FOV and py trade off)')
    return dict(status=tol['status'], rows=rows, lean=lean, free_py=free, boot=dict(judge=J['pitch']['n_boot'], render=R['pitch']['n_boot']), corner=dict(judge=J['pitch']['n_corner'], render=R['pitch']['n_corner']),
                bands_main_branch=dict(judge=dict(pitch=J['pitch']['main_branch'], fov=J['convergence']['main_branch'], stretch=J['stretch'].get('main_branch')), render=dict(pitch=R['pitch']['main_branch'], fov=R['convergence']['main_branch'], stretch=R['stretch'].get('main_branch'))),
                hero_box_gap_px=L.get('hero_box_gap_px'), panel=L.get('panel'), loop=dict(evals=L['evals'], iterations=L['nit'], seconds=L['seconds'], scales_rule=L.get('scales_rule')))


def fmt(v, n=4): return ('%.' + str(n) + 'f') % v


def markdown(T):
    mk = lambda b: '+' if b else '**OUT**'
    s = ['**Closure of the loop** (the re-read of the final render against what was asked; tolerances PROV in `tools/vista/tolerancia.json`)', '', '| number | asked (the shot) | initial render | final render | error | tolerance | inside | method |', '|---|---|---|---|---|---|---|---|']
    for r in T['rows']: s.append('| %s | %s | %s | %s | %+.4f | %g | %s | %s |' % (r['label'], fmt(r['judge']), fmt(r['initial']), fmt(r['render']), r['closure']['error'], r['closure']['tol'], mk(r['closure']['inside']), r['method']))
    s += ['', '**Fidelity** (the render against the judge; the judge band is p05-p95 of %d bootstrap refits)' % T['boot']['judge'], '', '| number | judge (value, p05-p95) | render (value, p05-p95) | difference | rule | inside |', '|---|---|---|---|---|---|']
    for r in T['rows']: s.append('| %s | %s (%s - %s) | %s (%s - %s) | %+.4f | %s | %s |' % (r['label'], fmt(r['judge']), fmt(r['judge_band'][0]), fmt(r['judge_band'][1]), fmt(r['render']), fmt(r['render_band'][0]), fmt(r['render_band'][1]), r['fidelity']['diff'], r['fidelity']['rule'], mk(r['fidelity']['inside'])))
    l = T['lean']
    s.append('| %s | %s (CI %s - %s, n %d; derived from pitch and FOV %s) | %s (CI %s - %s, n %d; derived %s) | %+.2f | %s | %s |' % (l['label'], fmt(l['judge'], 2), fmt(l['judge_ci'][0], 2), fmt(l['judge_ci'][1], 2), l['judge_n'], fmt(l['judge_derived'], 2), fmt(l['render'], 2), fmt(l['render_ci'][0], 2), fmt(l['render_ci'][1], 2), l['render_n'], fmt(l['render_derived'], 2), l['diff'], l['rule'], mk(l['inside'])))
    return '\n'.join(s) + '\n'


if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('--loop', default=os.path.join(ROOT, 'tools/ui/out/vista_juez_y10/loop3')); ap.add_argument('--out', default=os.path.join(ROOT, 'docs/crystallizers/03-stage/shots/vista_juez/y10')); a = ap.parse_args()
    T = build(a.loop); os.makedirs(a.out, exist_ok=True); json.dump(T, open(os.path.join(a.out, 'tabla.json'), 'w'), indent=1); open(os.path.join(a.out, 'tabla.md'), 'w').write(markdown(T)); print(markdown(T))
