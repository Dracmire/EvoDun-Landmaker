#!/usr/bin/env python3
"""STAGE 3 · VISTA DEL JUEZ, BATCH READ OF THE BASE CAMERA (go "Lote base", [R] 2026-12-21): what is COMMON in the camera of a game and what CHANGES per frame, read with the estimator that already exists (tools/vista/estimar.py) over every frame of
docs/crystallizers/03-stage/refs/oct2 (OT2) and a fixed list of 30 DQ3 remake frames. It only MEASURES: no threshold, no verdict, no viewer change, no render, no fit loop, no hand box.
Per frame it calls `estimar.estimate(img, hero=None, boot=N, stretch=False)` on the image loaded as the verifier does (`cv2.imread(path, IMREAD_UNCHANGED)`, then `E.autocrop` inside `estimate`): no hero box, no masks, no sharp-band rows, stretch off.
Columns: file, game, size of the file and of the crop, pitch and FOV with their p05-p95 bands (the same bands the table prints: all the resamples) and the RAW band widths (p95 - p05), the number of bootstrap resamples that sit on the degenerate branch,
scale ratio = sin(pitch + FOV/2) / sin(pitch - FOV/2) (EMPTY when the denominator is <= 0), and ONLY the reliability marks that tools/vista/verificar.py already has, with the limits READ by `verificar.read_limits` (never copied):
  serves   = >= 2 depth-direction clusters and >= 3 long vertical edges (`juez2.sanity`'s two counts, computed here on the same segments without the hero / band mask; the verifier's step 'serves');
  corner   = the fit sits on the lower bound of the search box (`verificar.fit_degenerate`: pitch or FOV below estimar.CORNER);
  pitch_out = the pitch is outside the viewer's clamp [view_lo, view_hi] (`verificar.pitch_check` before the band rule: gap < 0).
`fiable` = serves and not corner and not pitch_out (a conjunction of the three marks, not a new limit).
  python3 tools/vista/lote_base.py [--boot 40] [--jobs 4] [--out dir] [--only substring] [--extra file ...]      (the Y10 frame and OT2 nº 12 for the known-bias check: --bias)"""
import os, sys, json, csv, glob, time, argparse
import numpy as np, cv2
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..')); sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, '..', 'fugas'))
import estimar as E, verificar as V, tabla as TB, vp
REFS = os.path.join(ROOT, 'docs/crystallizers/03-stage/refs')
OUT = os.path.join(ROOT, 'docs/crystallizers/03-stage/shots/vista_juez/lote_base')
Y10_IMG = os.environ.get('EVO_Y10_IMG', os.path.join(ROOT, 'tools/ui/out/t_jueces/y10/juez_3f_Y10.png'))      # third-party image, NOT in the repo: read in place

# DQ3 sample (30 frames): CRITERION (by path and name only, no frame opened): refs/dq3/remake/ (game captures of the HD-2D remake, [U]'s own) at the top level = 25 files; minus the one whose name says it is a map
# (`..._shrine_of_the_plains_map.png`) = 24; plus 6 of the 13 frames of refs/dq3/remake/najimi_f2/ (third-party video frames of one floor; the montage `rv_f2_minimaps_*` is a map and is excluded), every second one in name order
# (indices 0, 2, 4, 6, 8, 10 of the 13 sorted). Excluded folders: derived, annotated, old, pairs (composites of an original and a remake), other (DQ11), forest_plains, throne_aliahan (data), aurheas_fountain.
def dq3_list():
    top = sorted(p for p in glob.glob(os.path.join(REFS, 'dq3/remake/*')) if os.path.isfile(p) and p.lower().endswith(('.png', '.jpg')) and 'map.' not in os.path.basename(p).lower().replace('minimap', ''))
    naj = sorted(p for p in glob.glob(os.path.join(REFS, 'dq3/remake/najimi_f2/*')) if p.lower().endswith(('.png', '.jpg')) and 'minimaps' not in os.path.basename(p))
    return top + naj[0::2][:6]


def oct2_list():
    return sorted(p for p in glob.glob(os.path.join(REFS, 'oct2/*')) if p.lower().endswith(('.png', '.jpg')))


def depth_and_vertical(img, shot):
    """The two counts of `juez2.sanity`, on the segments of the whole crop (no hero box, no mask, no band): depth-direction clusters (a gap > 3 deg opens a cluster; a direction counts with >= 3 segments) and the long near-vertical edges of the estimate."""
    crop, _ = E.autocrop(img[:, :, :3]); gray = cv2.cvtColor(crop, cv2.COLOR_BGR2GRAY)
    seg = vp.get_segments(gray, [], minlen_frac=0.03)
    asg, _ = vp.assign_families(seg, dict(theta=shot['pitch']['value'], psi=0.0, fov=shot['convergence']['value'], py=0.0))
    u = seg['u']; ang = np.degrees(np.arctan2(u[:, 0] * np.sign(u[:, 1] + 1e-12), np.abs(u[:, 1]))); d = np.sort(ang[asg == 1]); cl, cur = [], []
    for a in d:
        if cur and a - cur[-1] > 3.0: cl.append(cur); cur = []
        cur.append(a)
    if cur: cl.append(cur)
    return sum(len(c) >= 3 for c in cl), len(shot['lean']['long_segments']), int(len(asg))


def read_one(args):
    path, game, boot = args[:3]; seed = args[3] if len(args) > 3 else 0
    cv2.setNumThreads(1); t0 = time.time(); row = dict(file=os.path.relpath(path, ROOT) if path.startswith(ROOT) else path, game=game, seed=seed)
    try:
        L, bad = V.read_limits(); img = cv2.imread(path, cv2.IMREAD_UNCHANGED)
        if img is None: raise RuntimeError('cannot read the image')
        crop, (ox, oy) = E.autocrop(img[:, :, :3]); r = E.estimate(img, None, boot=boot, seed=seed, stretch=False)
        p, f = r['pitch']['value'], r['convergence']['value']; pb, fb = TB.pick(r, 'pitch')[1], TB.pick(r, 'fov')[1]
        nd, nv, nseg = depth_and_vertical(img, r); den = np.sin(np.radians(p - f / 2))
        gap = min(p - L['view_lo'], L['view_hi'] - p)
        row.update(ok=True, w=int(img.shape[1]), h=int(img.shape[0]), crop_w=int(crop.shape[1]), crop_h=int(crop.shape[0]), crop_origin_x=int(ox), crop_origin_y=int(oy),
                   pitch=p, pitch_p05=pb[0], pitch_p95=pb[1], pitch_band_width=pb[1] - pb[0], fov=f, fov_p05=fb[0], fov_p95=fb[1], fov_band_width=fb[1] - fb[0], n_boot=r['pitch']['n_boot'], n_corner=r['pitch']['n_corner'],
                   scale_ratio=(float(np.sin(np.radians(p + f / 2)) / den) if den > 0 else None), segments=r['segments'], depth_directions=nd, long_vertical_edges=nv,
                   serves=bool(nd >= 2 and nv >= 3), corner=bool(V.fit_degenerate(p, f, L)), pitch_out=bool(gap < 0), limits=dict(view_lo=L['view_lo'], view_hi=L['view_hi'], corner=L['corner']), limits_problems=bad)
        row['fiable'] = bool(row['serves'] and not row['corner'] and not row['pitch_out'])
    except Exception as e:
        row.update(ok=False, error=repr(e))
    row['seconds'] = time.time() - t0; return row


COLS = ['file', 'game', 'w', 'h', 'crop_w', 'crop_h', 'pitch', 'pitch_p05', 'pitch_p95', 'pitch_band_width', 'fov', 'fov_p05', 'fov_p95', 'fov_band_width', 'scale_ratio', 'n_boot', 'n_corner', 'segments', 'depth_directions', 'long_vertical_edges', 'serves', 'corner', 'pitch_out', 'fiable', 'seconds', 'error']


def estabilidad(a):
    """Stability of the narrow-band readings: the frames of lote_base.json with serves, not corner and both band widths <= 3 (the selection of the request, taken from the stored rows), read again with the same options and the seeds of --seeds at --boot.
    Per frame: pitch and FOV of every seed, the range (max - min) between seeds, and whether the stored reading (boot 40, seed 0) falls inside that range. Numbers only."""
    src = json.load(open(os.path.join(a.out, 'lote_base.json'))); sel = [r for r in src['rows'] if r['ok'] and r['serves'] and not r['corner'] and r['pitch_band_width'] <= 3 and r['fov_band_width'] <= 3]
    seeds = [int(x) for x in a.seeds.split(',')]; jobs = [(os.path.join(ROOT, r['file']), r['game'], a.boot, sd) for r in sel for sd in seeds]; t0 = time.time()
    import multiprocessing as mp
    with mp.get_context('fork').Pool(a.jobs) as P: res = list(P.imap(read_one, jobs, chunksize=1))
    out = []
    for i, r in enumerate(sel):
        rs = res[i * len(seeds):(i + 1) * len(seeds)]; d = dict(file=r['file'], game=r['game'], seeds=seeds, boot=a.boot, ok=all(x['ok'] for x in rs))
        if d['ok']:
            for k, bw in (('pitch', 'pitch_band_width'), ('fov', 'fov_band_width')):
                v = [x[k] for x in rs]; lo, hi = min(v), max(v); d[k] = dict(values=v, range=hi - lo, stored_boot40=r[k], stored_inside_range=bool(lo <= r[k] <= hi), stored_minus_seed0=r[k] - v[seeds.index(0)] if 0 in seeds else None,
                                                                        bands=[[x[k + '_p05'], x[k + '_p95']] for x in rs], band_width=[x[bw] for x in rs], stored_band_width=r[bw])
            d['n_corner'] = [x['n_corner'] for x in rs]
        else: d['error'] = [x.get('error') for x in rs]
        out.append(d)
    wall = time.time() - t0; json.dump(dict(meta=dict(boot=a.boot, seeds=seeds, jobs=a.jobs, wall_seconds=wall, n_frames=len(sel), selection='serves and not corner and pitch_band_width <= 3 and fov_band_width <= 3 in lote_base.json (boot 40, seed 0)'), rows=out), open(os.path.join(a.out, 'estabilidad.json'), 'w'), indent=1)
    print('frames %d, reads %d, wall %.1f s' % (len(sel), len(jobs), wall))
    for d in out: print('%-62s %s' % (os.path.basename(d['file'])[:62], ('pitch %s range %.4f stored inside %s | fov %s range %.4f stored inside %s' % (['%.3f' % v for v in d['pitch']['values']], d['pitch']['range'], d['pitch']['stored_inside_range'], ['%.3f' % v for v in d['fov']['values']], d['fov']['range'], d['fov']['stored_inside_range'])) if d['ok'] else 'ERROR'))


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--boot', type=int, default=40); ap.add_argument('--jobs', type=int, default=4); ap.add_argument('--out', default=OUT); ap.add_argument('--only', default='')
    ap.add_argument('--games', default='oct2,dq3'); ap.add_argument('--bias', action='store_true', help='Y10 + OT2 nº 12 only, against their committed tabla.json'); ap.add_argument('--limit', type=int, default=0); ap.add_argument('--name', default='lote_base'); ap.add_argument('--seed', type=int, default=0, help='seed of the bootstrap (estimar.estimate seed; 0 = what the batch always used)')
    ap.add_argument('--estabilidad', action='store_true', help='re-read the narrow-band frames of lote_base.json (serves, not corner, pitch and FOV band widths <= 3) with the seeds in --seeds at --boot; writes estabilidad.json')
    ap.add_argument('--seeds', default='0,1,2'); a = ap.parse_args()
    if a.estabilidad: return estabilidad(a)
    if a.bias:
        jobs = [(Y10_IMG, 'dq3 (Y10)', a.boot), (os.path.join(REFS, 'oct2/oct2_12_venetian_plaza_stairs_to_water.png'), 'oct2 (nº 12)', a.boot)]
    else:
        jobs = [(p, 'oct2', a.boot, a.seed) for p in oct2_list()] if 'oct2' in a.games else []
        jobs += [(p, 'dq3', a.boot, a.seed) for p in dq3_list()] if 'dq3' in a.games else []
        jobs = [j for j in jobs if a.only in j[0]]
        if a.limit: jobs = jobs[:a.limit]
    os.makedirs(a.out, exist_ok=True); t0 = time.time()
    if a.jobs > 1:
        import multiprocessing as mp
        with mp.get_context('fork').Pool(a.jobs) as P: rows = list(P.imap(read_one, jobs, chunksize=1))
    else: rows = [read_one(j) for j in jobs]
    wall = time.time() - t0; meta = dict(boot=a.boot, jobs=a.jobs, wall_seconds=wall, n=len(rows), estimator='tools/vista/estimar.py estimate(img, None, boot, stretch=False)')
    json.dump(dict(meta=meta, rows=rows), open(os.path.join(a.out, a.name + '.json'), 'w'), indent=1)
    with open(os.path.join(a.out, a.name + '.csv'), 'w', newline='') as fh:
        w = csv.DictWriter(fh, COLS, extrasaction='ignore'); w.writeheader()
        for r in rows: w.writerow({k: (('%.6g' % v) if isinstance(v, float) else ('' if v is None else v)) for k, v in r.items() if k in COLS})
    if a.bias:      # the KNOWN BIAS: this script (no hero, no masks, no band, stretch off) against the committed tabla.json (judge column), which used the hero box and the masks / band
        bias = []
        for r, key in zip(rows, ('juez_3f_Y10', 'juez_OT2_12')):
            T = json.load(open(V.COMMITTED[key])); g = {x['id']: x for x in T['rows']}
            d = dict(file=r['file'], committed=os.path.relpath(V.COMMITTED[key], ROOT))
            for k, mine, lo, hi in (('pitch', r['pitch'], r['pitch_p05'], r['pitch_p95']), ('fov', r['fov'], r['fov_p05'], r['fov_p95'])):
                c = g[k]; d[k] = dict(committed=c['judge'], committed_band=c['judge_band'], this=mine, this_band=[lo, hi], diff=mine - c['judge'], band_width_committed=c['judge_band'][1] - c['judge_band'][0], band_width_this=hi - lo)
            bias.append(d)
        json.dump(bias, open(os.path.join(a.out, a.name + '_vs_tabla.json'), 'w'), indent=1)
        for d in bias: print(d['file'], {k: '%+.4f' % d[k]['diff'] for k in ('pitch', 'fov')}, d['pitch'], d['fov'])
    print('rows %d, wall %.1f s, failed %d' % (len(rows), wall, sum(not r['ok'] for r in rows)))
    for r in rows:
        print('%-70s %s' % (os.path.basename(r['file'])[:70], ('pitch %.2f (%.2f-%.2f) fov %.2f (%.2f-%.2f) ratio %s serves %s corner %s out %s %.0fs' % (r['pitch'], r['pitch_p05'], r['pitch_p95'], r['fov'], r['fov_p05'], r['fov_p95'], '%.3f' % r['scale_ratio'] if r['scale_ratio'] is not None else '-', r['serves'], r['corner'], r['pitch_out'], r['seconds'])) if r['ok'] else 'ERROR ' + r['error']))


if __name__ == '__main__':
    main()
