#!/usr/bin/env python3
"""STAGE 3 · T AGAINST THE JUDGES (go stage3_t_jueces): the tables, made from the files of tools/vista/synth_t.py and tools/vista/fit_t_jueces.py (nothing typed by hand) -> --out/tabla_t.json and tabla_t.md.
No threshold, no verdict: the numbers and their differences. 'closure by vista' = the `closure.error` column of docs/crystallizers/03-stage/shots/vista_juez/<judge>/tabla.json (the render of the `vista` field, PR #192 / #194).
  python3 tools/vista/tabla_t.py --out tools/ui/out/t_jueces"""
import argparse, glob, json, math, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'tools', 'fugas'))
import coord_tk as CK
NAMES = ['pitch', 'fov', 'stretch', 'hero_size', 'feet_x', 'feet_y']
DOCS = {'y10': 'y10', 'ot2': 'ot2_12'}


def fug(phi, theta): return 1.0 + math.tan(math.radians(theta)) / math.tan(math.radians(phi))


def vpinfo(phi, sigma, theta):
    try: yv, yh = CK.vps_of(sigma, theta, phi)
    except Exception: return None, None, 0
    return (None if not math.isfinite(yv) else yv), yh, int(math.isfinite(yv)) + int(math.isfinite(yh))


def row_of(path):
    L = json.load(open(path)); x = L['final']['x']; six = np.array(L['final']['six']); T = np.array(L['targets']); sc = np.array(L['scales']); r = six - T; yv, yh, nfin = vpinfo(x[0], x[1], x[2])
    return dict(tag=os.path.basename(os.path.dirname(path)), base=L.get('base'), fixed=L.get('fixed'), pitch=x[0], sigma=x[1], theta=x[2], heroFrac=x[3], feet=[x[4], x[5]], six=six.tolist(), err=r.tolist(), err_scaled=(r / sc).tolist(),
                cost=float(((r / sc) ** 2).sum()), fugas=fug(x[0], x[2]), D_eff=CK.d_eff(x[1]), y_v=yv, y_h=yh, finite_vps=nfin, evals=L['evals'], seconds=L['seconds'])


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--out', required=True); a = ap.parse_args(); out = {}; md = []
    sr = os.path.join(a.out, 'synth', 'synth_rows.json')
    if os.path.exists(sr):
        R = json.load(open(sr)); out['synthetic'] = R; md += ['## Synthetic recovery (known (pitch, sigma_eff, theta_eff) -> fitted)', '', '| known | start | start x | recovered pitch | sigma | theta | d pitch | d sigma | d theta | vps known (y_v, y_h) | vps recovered | cost | evals |', '|---|---|---|---|---|---|---|---|---|---|---|---|---|']
        for r in R:
            k, f = r['known_x'], r['final_x']; fm = lambda v: ('inf' if v is None or not math.isfinite(v) else '%.2f' % v)
            md.append('| %s (%g, %g, %g) | %s | %s | %.3f | %.3f | %.3f | %+.3f | %+.3f | %+.3f | %s, %s | %s, %s | %.3f | %d |' % (r['known'], *k, r['start'], r['start_x'], *f, f[0] - k[0], f[1] - k[1], f[2] - k[2], fm(r['vps_known'][0]), fm(r['vps_known'][1]), fm(r['vps_final'][0]), fm(r['vps_final'][1]), r['cost'], r['evals']))
        md.append('')
    for j, dn in DOCS.items():
        base = os.path.join(a.out, j)
        if not os.path.isdir(base): continue
        tb = json.load(open(os.path.join(ROOT, 'docs/crystallizers/03-stage/shots/vista_juez', dn, 'tabla.json'))); clo = {r['id']: r['closure']['error'] for r in tb['rows'] if r['id'] in ('pitch', 'fov', 'stretch', 'hero_size', 'feet_x', 'feet_y')}
        jud = {r['id']: r['judge'] for r in tb['rows'] if r['id'] in clo}; J = {}
        for p in sorted(glob.glob(os.path.join(base, '*', 'loop.json'))): J[os.path.basename(os.path.dirname(p))] = row_of(p)
        out[j] = dict(judge=jud, closure_by_vista=clo, fits=J)
        md += ['## Judge %s' % j, '', 'judge six numbers: ' + ', '.join('%s %.4f' % (n, jud[n]) for n in NAMES), '', 'closure by vista (render - judge): ' + ', '.join('%s %+.4f' % (n, clo[n]) for n in NAMES), '',
               '| fit | base | fixed | pitch | sigma_eff | theta_eff | heroFrac | feet | ' + ' | '.join('err ' + n for n in NAMES) + ' | cost | fugas 1+tan(th)/tan(ph) | D_eff (H) | y_v | y_h | finite VPs | evals |', '|' + '---|' * 21]
        for t, r in J.items():
            fm = lambda v: ('inf' if v is None else '%.2f' % v)
            md.append('| %s | %s | %s | %.2f | %.3f | %.2f | %.4f | %.4f, %.4f | %s | %.2f | %.3f | %.2f | %s | %s | %d | %d |' % (t, r['base'], r['fixed'] or '-', r['pitch'], r['sigma'], r['theta'], r['heroFrac'], r['feet'][0], r['feet'][1], ' | '.join('%+.4f' % e for e in r['err']), r['cost'], r['fugas'], r['D_eff'], fm(r['y_v']), fm(r['y_h']), r['finite_vps'], r['evals']))
        md.append('')
    json.dump(out, open(os.path.join(a.out, 'tabla_t.json'), 'w'), indent=1); open(os.path.join(a.out, 'tabla_t.md'), 'w').write('\n'.join(md)); print('\n'.join(md))


if __name__ == '__main__':
    main()
