#!/usr/bin/env python3
"""Vanishing-point topology of 2D-HD captures: fits the mock cameras (0, 1, 2 and 3 vanishing points) to the
line segments of each image and says how many it needs. See docs/.../metodologia/fugas/README.md.

Usage (from the repo root):
  python3 tools/fugas/run.py --set dq3_najimi --out docs/crystallizers/03-stage/research/metodologia/fugas/resultados
  python3 tools/fugas/run.py --set dq3_3f --judge <folder with juez_3f_*.png> --boot 20

Needs numpy, scipy and opencv-python (cv2.createLineSegmentDetector). The overlays with the detected lines
(third-party captures, darkened) go to tools/ui/out/fugas/, which git ignores; they are not committed.
"""
import argparse, json, os, sys, time
import numpy as np, cv2

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import vp
from sets import SETS

ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
EPS = 0.03
COL = {2: (60, 230, 60), 1: (40, 150, 255), 0: (255, 60, 255)}  # BGR: vertical green, depth orange, lateral magenta


def shift(poly, ox, oy):
    return [(x - ox, y - oy) for x, y in poly]


def level_of(E, eps=EPS):
    best = max(E)
    for n in range(4):
        if E[n] >= best - eps:
            return n


def floor_fraction(seg, mask):
    h, w = mask.shape
    ts = np.linspace(0, 1, 9)
    fr = np.zeros(len(seg['w']))
    for i, s in enumerate(seg['px']):
        xs = np.clip((s[0] + (s[2] - s[0]) * ts).astype(int), 0, w - 1)
        ys = np.clip((s[1] + (s[3] - s[1]) * ts).astype(int), 0, h - 1)
        fr[i] = mask[ys, xs].mean()
    return fr


def load(entry, refs, judge):
    root, rel = entry['src']
    path = os.path.join(refs if root == 'refs' else judge, rel)
    im = cv2.imread(path, cv2.IMREAD_COLOR)
    if im is None:
        raise FileNotFoundError(path)
    x0, y0, x1, y1 = entry['crop']
    crop = im[y0:y1, x0:x1].copy()
    return crop, cv2.cvtColor(crop, cv2.COLOR_BGR2GRAY), path


def segments_of(gray, entry):
    x0, y0 = entry['crop'][:2]
    return vp.get_segments(gray, [shift(m, x0, y0) for m in entry['masks']], minlen_frac=0.05)


def groups_of(seg, gray, entry):
    """all always; obj and floor only if the shot has floor polygons."""
    if not entry.get('floors'):
        return {'all': seg}, None
    x0, y0 = entry['crop'][:2]
    fm = np.zeros(gray.shape, np.uint8)
    for f in entry['floors']:
        cv2.fillPoly(fm, [np.array(shift(f, x0, y0), np.int32)], 1)
    fr = floor_fraction(seg, fm)
    isf = fr >= 0.6
    return {'all': seg, 'obj': vp.subset(seg, ~isf), 'floor': vp.subset(seg, isf)}, isf


def fit_group(seg, boot, rng):
    r = vp.fit_all(seg)
    E = [r[m]['E'] for m in ('N0', 'N1', 'N2', 'N3')]
    L = level_of(E)
    lv, bE = [], []
    n = len(seg['w'])
    for _ in range(boot):
        idx = rng.integers(0, n, n)
        rb = vp.fit_all(vp.subset(seg, idx))
        Eb = [rb[m]['E'] for m in ('N0', 'N1', 'N2', 'N3')]
        lv.append(level_of(Eb))
        bE.append(Eb)
    out = dict(n=n, sumw=float(seg['w'].sum()), fits={m: {k: float(v) for k, v in d.items()} for m, d in r.items()},
               E=E, level=L, sens_eps=[level_of(E, e) for e in (0.02, 0.03, 0.05)])
    if boot:
        out.update(boot_levels=[int(x) for x in lv], stab=lv.count(L) / len(lv),
                   boot_E_mean=np.mean(bE, 0).tolist(), boot_E_sd=np.std(bE, 0).tolist())
    return out


def sensitivity(gray, entry):
    """Level of the integrated image with another angular tolerance or weight (no resampling)."""
    out = {}
    for tau, wp in ((2.0, 1.0), (3.5, 1.0), (2.5, 0.5), (2.5, 2.0)):
        vp.configure(tau=tau, wpow=wp)
        seg = segments_of(gray, entry)
        r = vp.fit_all(seg)
        out[f'tau{tau}_w{wp}'] = level_of([r[m]['E'] for m in ('N0', 'N1', 'N2', 'N3')])
    vp.configure(tau=2.5, wpow=1.0)
    return out


def overlay(crop, entry, seg, fit_all_group, path):
    mod = {0: 'N0', 1: 'N1', 2: 'N2', 3: 'N3'}[fit_all_group['level']]
    r = fit_all_group['fits'][mod]
    if mod == 'N1':
        r = dict(r, theta=0.0, psi=0.0)
        _, asg, Kb = vp.score(seg, [0], [0], [1.0], [r['py']], return_assign=True)
    else:
        asg, Kb = vp.assign_families(seg, r)
        asg, Kb = asg, Kb
    if mod == 'N1':
        asg, Kb = asg[0], Kb[0]
    dark = (crop * 0.55).astype(np.uint8)
    x0, y0 = entry['crop'][:2]
    if entry.get('floors'):
        fm = np.zeros(dark.shape[:2], np.uint8)
        for f in entry['floors']:
            cv2.fillPoly(fm, [np.array(shift(f, x0, y0), np.int32)], 1)
        dark[fm > 0] = (dark[fm > 0] * 0.7 + np.array([90, 70, 0]) * 0.3).astype(np.uint8)
    for m in entry['masks']:
        cv2.polylines(dark, [np.array(shift(m, x0, y0), np.int32)], True, (70, 70, 200), 1)
    for s, a, k in zip(seg['px'], asg, Kb):
        c = COL[int(a)] if k > 0.25 else (150, 150, 150)
        cv2.line(dark, (int(s[0]), int(s[1])), (int(s[2]), int(s[3])), c, 2 if k > 0.25 else 1, cv2.LINE_AA)
    h, w = dark.shape[:2]
    out = cv2.resize(dark, (960, int(h * 960 / w)), interpolation=cv2.INTER_AREA)
    cv2.putText(out, f'modelo {mod}  E={r["E"]:.2f}  ({len(seg["w"])} segmentos)', (8, 18), cv2.FONT_HERSHEY_SIMPLEX, 0.55,
                (0, 255, 255), 1, cv2.LINE_AA)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    cv2.imwrite(path, out, [cv2.IMWRITE_JPEG_QUALITY, 84])


def analyse(name, entry, refs, judge, boot, seed, overlay_dir, with_sens):
    t0 = time.time()
    crop, gray, path = load(entry, refs, judge)
    seg = segments_of(gray, entry)
    G, isf = groups_of(seg, gray, entry)
    rng = np.random.default_rng(seed)
    res = dict(file=os.path.relpath(path, ROOT) if path.startswith(ROOT) else os.path.basename(path), size=[int(crop.shape[1]), int(crop.shape[0])],
               nseg=int(len(seg['w'])), groups={})
    for k, g in G.items():
        res['groups'][k] = fit_group(g, boot, rng)
    a = res['groups']['all']
    # direct lean of the verticals: without the floor if there are polygons; else without what the N2 fit assigns to depth
    if isf is not None:
        ex = isf
    else:
        asg, K = vp.assign_families(seg, a['fits']['N2'])
        ex = (asg == 1) & (K > 0.5)
    res['vlean'] = vp.vertical_lean(seg, exclude=ex)
    res['vlean_basis'] = 'objetos (sin piso)' if isf is not None else 'segmentos no asignados a profundidad por N2'
    res['horizon_N1_py'] = a['fits']['N1']['py']
    if isf is not None:
        o, f = res['groups']['obj'], res['groups']['floor']
        N = max(1, a['level'], o['level'] if o.get('stab', 1) >= 0.6 else 0, f['level'] if f.get('stab', 1) >= 0.6 else 0)
        avg = (o['sumw'] * o['E'][N] + f['sumw'] * f['E'][N]) / (o['sumw'] + f['sumw'])
        res['gap'] = dict(N=N, pp=float((avg - a['E'][N]) * 100))
    if with_sens:
        res['sens_integrada'] = sensitivity(gray, entry)
    if overlay_dir:
        overlay(crop, entry, seg, a, os.path.join(overlay_dir, name + '.jpg'))
    res['seconds'] = round(time.time() - t0, 1)
    return res


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--set', required=True, help='dq3_3f, dq3_najimi, dq3_throne, ot2 (comma separated) or all')
    ap.add_argument('--refs', default=os.path.join(ROOT, 'docs', 'crystallizers', '03-stage', 'refs'))
    ap.add_argument('--judge', default=None, help='folder with juez_3f_*.png (default refs/dq3/remake/dreamers_tower_3f_juez)')
    ap.add_argument('--boot', type=int, default=20, help='segment resamples per group (0 = none)')
    ap.add_argument('--seed', type=int, default=7)
    ap.add_argument('--out', default=os.path.join(ROOT, 'docs', 'crystallizers', '03-stage', 'research', 'metodologia', 'fugas', 'resultados'))
    ap.add_argument('--overlays', default=os.path.join(ROOT, 'tools', 'ui', 'out', 'fugas'), help="'' to skip them")
    ap.add_argument('--only', default='', help='image names, comma separated')
    ap.add_argument('--no-sens', action='store_true', help='skip the tolerance / weight sensitivity runs')
    args = ap.parse_args()
    judge = args.judge or os.path.join(args.refs, 'dq3', 'remake', 'dreamers_tower_3f_juez')
    names = list(SETS) if args.set == 'all' else args.set.split(',')
    only = set(filter(None, args.only.split(',')))
    os.makedirs(args.out, exist_ok=True)
    for sname in names:
        out = {}
        for name, entry in SETS[sname].items():
            if only and name not in only:
                continue
            r = analyse(name, entry, args.refs, judge, args.boot, args.seed, args.overlays, not args.no_sens)
            out[name] = r
            a = r['groups']['all']
            print(f'{sname:11s}{name:12s} n={r["nseg"]:4d} nivel={a["level"]} ' + (f'({int(round(a["stab"] * len(a["boot_levels"])))}/{len(a["boot_levels"])}) ' if 'stab' in a else '') +
                  'E=' + ' '.join(f'{e:.3f}' for e in a['E']) + (f' sens={r.get("sens_integrada")}' if 'sens_integrada' in r else '') + f' ({r["seconds"]}s)', flush=True)
            json.dump(out, open(os.path.join(args.out, f'fugas_{sname}.json'), 'w'), indent=1, ensure_ascii=False)


if __name__ == '__main__':
    main()
