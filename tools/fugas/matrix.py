#!/usr/bin/env python3
"""Camera-angle x perspective-distance matrices for the DQ3 judge (and any mock), one per camera model.

Every cell is a camera with FIXED parameters (nothing is fitted per cell):
  pitch  theta   camera angle over the floor, degrees
  D      perspective distance in hero heights (H); f = D * HERO focal length in frame heights, FOV = 2 atan(0.5 / f)
  N2  two vanishing points  : pitched camera (pitch theta, yaw 0, principal point at the centre)
  N1  one vanishing point   : level camera with lens shift, same position and same horizon as N2
                              (depth lines meet at y = -f tan(theta); verticals stay parallel)
  N0  zero vanishing points : parallel projection (f = infinity), the pitch does not change any direction
  Mixed (composite)         : the objects and the floor of the shot are scored with different models
                              (objects N2 + floor N1, ...); the matrix keeps the best mixed pair of each cell.
Score = E of vp.py (fraction of line length within TAU degrees of the direction the camera predicts for one of
its three families), per layer, so a mixed pair is the length-weighted mean of its two layers.

Usage:
  python3 tools/fugas/matrix.py --judge <folder with juez_3f_*.png> --refs <refs folder> --out <folder>
  python3 tools/fugas/matrix.py --mock <png> --out <folder>      (self-check on a mock of known camera)
"""
import argparse, json, os, sys
import numpy as np, cv2

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import vp
import run as R
from sets import SETS

ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
HERO = 0.097                      # median hero height / frame height of the seven 3F shots (0.090-0.107)
PITCH = np.arange(20.0, 35.001, 0.5)
DIST = np.arange(14.0, 40.001, 0.5)
EPS = 0.03                        # a model is "as good" if within 3 points of the best (same margin as the level rule)
MODELS = ('N0', 'N1', 'N2')
MIXED = [('N2', 'N1'), ('N2', 'N0'), ('N1', 'N2'), ('N1', 'N0'), ('N0', 'N2'), ('N0', 'N1')]  # (objects, floor)


def cells(pitch=PITCH, dist=DIST, hero=HERO):
    th, d = np.meshgrid(pitch, dist, indexing='ij')
    th, d = th.ravel(), d.ravel()
    f = d * hero
    return th, d, f


def layer_E(seg, th_deg, f, shift=0.0):
    """E of N0, N1, N2 on one set of segments for every cell (arrays th_deg, f). shift = vertical offset of the
    principal point, in frame heights (a framing nuisance, 0 = centred)."""
    th = np.radians(th_deg)
    inv = 1.0 / f
    z = np.zeros_like(th)
    e2 = vp.score(seg, th, z, inv, np.full_like(th, shift))
    e1 = vp.score(seg, z, z, inv, shift - f * np.tan(th))
    e0 = vp.score(seg, th, z, z, np.full_like(th, shift))
    return {'N0': e0, 'N1': e1, 'N2': e2}


def shot_matrices(seg_all, seg_obj, seg_floor, th, f, shift=0.0):
    """E per model on the whole image and, if the shot has layers, the best-known mixed pairs."""
    out = {'all': layer_E(seg_all, th, f, shift)}
    if seg_obj is not None and len(seg_obj['w']) and len(seg_floor['w']):
        eo = layer_E(seg_obj, th, f, shift)
        ef = layer_E(seg_floor, th, f, shift)
        wo, wf = seg_obj['w'].sum(), seg_floor['w'].sum()
        out['mixed'] = {f'{a}/{b}': (wo * eo[a] + wf * ef[b]) / (wo + wf) for a, b in MIXED}
    return out


def winner(E, eps=EPS):
    """E: dict name -> flat array. Returns the index map of the strict best (0-based order of names), the margin over
    the runner-up in points, and the number of models within eps of the best."""
    names = list(E)
    A = np.stack([E[n] for n in names])
    order = np.argsort(-A, axis=0)
    best = order[0]
    top = np.take_along_axis(A, order[:1], 0)[0]
    second = np.take_along_axis(A, order[1:2], 0)[0]
    near = (A >= top - eps).sum(0)
    return names, best, (top - second), near, top


def load_shots(names, refs, judge):
    shots = {}
    for name in names:
        entry = SETS['dq3_3f'][name]
        crop, gray, _ = R.load(entry, refs, judge)
        seg = R.segments_of(gray, entry)
        G, isf = R.groups_of(seg, gray, entry)
        shots[name] = (seg, G.get('obj'), G.get('floor'))
    return shots


def build(shots, pitch, dist, hero, shift=0.0):
    th, d, f = cells(pitch, dist, hero)
    per = {n: shot_matrices(*s, th, f, shift) for n, s in shots.items()}
    return th, d, f, per


def pooled(per, key, model):
    return np.mean([p[key][model] for p in per.values() if key in p], axis=0)


def summarize(per):
    """Mean over shots: N0/N1/N2 on the integrated image, and the best mixed pair per cell."""
    E = {m: np.mean([p['all'][m] for p in per.values()], axis=0) for m in MODELS}
    mixed = {k: np.mean([p['mixed'][k] for p in per.values()], axis=0) for k in MIXED_KEYS}
    mx_names = list(mixed)
    A = np.stack([mixed[k] for k in mx_names])
    E['mixed'] = A.max(0)
    mix_best = A.argmax(0)
    return E, mixed, mx_names, mix_best


MIXED_KEYS = [f'{a}/{b}' for a, b in MIXED]


def regions(E, eps=EPS):
    """Per cell: the decided model among N0, N1, N2 (best E, and best minus runner-up >= eps) or a tie."""
    names, best, margin, near, top = winner({m: E[m] for m in MODELS}, eps)
    decided = margin >= eps
    return names, best, margin, decided, top


def peak(E2, pitch, dist):
    i, j = np.unravel_index(np.argmax(E2.reshape(len(pitch), len(dist))), (len(pitch), len(dist)))
    return float(pitch[i]), float(dist[j]), float(E2.reshape(len(pitch), len(dist))[i, j])


def count_summary(E, pitch, dist):
    names, best, margin, decided, top = regions(E)
    n = len(best)
    res = {'cells': int(n)}
    for k, nm in enumerate(names):
        res[nm + '_decided'] = int(((best == k) & decided).sum())
    res['tie'] = int((~decided).sum())
    res['peak_N2'] = peak(E['N2'], pitch, dist)
    res['max_E'] = {m: round(float(E[m].max()), 4) for m in MODELS}
    return res


def pooled_E(per, subset=None):
    keys = [k for k in per if subset is None or k in subset]
    return {m: np.mean([per[k]['all'][m] for k in keys], axis=0) for m in MODELS}


def selfcheck(mockdir, pitch=np.arange(10.0, 50.001, 0.5), fgrid=np.arange(0.8, 4.001, 0.05)):
    """Same machinery on the four reference mocks (known camera: N2 = pitch 25, f 1.934)."""
    th, f = np.meshgrid(pitch, fgrid, indexing='ij')
    th, f = th.ravel(), f.ravel()
    win = (th >= 20) & (th <= 35) & (f >= 1.36) & (f <= 3.88)  # the window of the judge matrices
    out = {}
    for n in ('N0', 'N1', 'N2', 'N3'):
        g = cv2.imread(os.path.join(mockdir, f'mock_{n}_all.png'), 0)
        seg = vp.get_segments(g, minlen_frac=0.05)
        E = layer_E(seg, th, f)
        r = {'nseg': int(len(seg['w'])), 'max_E': {m: round(float(E[m].max()), 3) for m in MODELS}}
        i = E['N2'].argmax()
        r['N2_peak'] = {'pitch': float(th[i]), 'f': round(float(f[i]), 2)}
        A = np.stack([E[m][win] for m in MODELS])
        top = A.max(0)
        srt = np.sort(A, 0)
        dec = (srt[-1] - srt[-2]) >= EPS
        r['window'] = {'cells': int(win.sum()), 'N2_decided': int(((A.argmax(0) == 2) & dec).sum()),
                       'N1_decided': int(((A.argmax(0) == 1) & dec).sum()), 'N0_decided': int(((A.argmax(0) == 0) & dec).sum()),
                       'tie': int((~dec).sum())}
        out[n] = r
    return out


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--refs', default=os.path.join(ROOT, 'docs', 'crystallizers', '03-stage', 'refs'))
    ap.add_argument('--judge', default=None)
    ap.add_argument('--mocks', default=None, help='folder with mock_N{0..3}_all.png (render_mocks.py --refs): adds the self-check')
    ap.add_argument('--out', default=os.path.join(ROOT, 'docs', 'crystallizers', '03-stage', 'research', 'metodologia', 'fugas', 'resultados'))
    ap.add_argument('--hero', type=float, default=HERO)
    a = ap.parse_args()
    judge = a.judge or os.path.join(a.refs, 'dq3', 'remake', 'dreamers_tower_3f_juez')
    names = list(SETS['dq3_3f'])
    shots = load_shots(names, a.refs, judge)
    th, d, f, per = build(shots, PITCH, DIST, a.hero)
    E, mixed, mx_names, mix_best = summarize(per)
    shape = (len(PITCH), len(DIST))
    out = dict(pitch=PITCH.tolist(), dist=DIST.tolist(), hero=a.hero, eps=EPS, shots=names,
               fov=np.degrees(2 * np.arctan(0.5 / (DIST * a.hero))).tolist(),
               E={m: E[m].reshape(shape).round(4).tolist() for m in E},
               mixed={k: mixed[k].reshape(shape).round(4).tolist() for k in mixed},
               mixed_best=mix_best.reshape(shape).tolist(), mixed_names=mx_names,
               per_shot={n: {m: p['all'][m].reshape(shape).round(4).tolist() for m in MODELS} for n, p in per.items()})
    out['counts'] = count_summary(E, PITCH, DIST)
    pure = np.maximum.reduce([E[m] for m in MODELS])
    out['mixed_gain_max_pp'] = round(float((E['mixed'] - pure).max() * 100), 2)
    # mixed pairs at the N2 peak
    pk = peak(E['N2'], PITCH, DIST)
    i, j = int(np.where(PITCH == pk[0])[0][0]), int(np.where(DIST == pk[1])[0][0])
    out['at_peak'] = dict(pitch=pk[0], dist=pk[1], pure={m: round(float(E[m].reshape(shape)[i, j]), 4) for m in MODELS},
                          mixed={k: round(float(mixed[k].reshape(shape)[i, j]), 4) for k in mixed})
    # per-shot peaks and decided counts
    ps = {}
    for n, p in per.items():
        e = {m: p['all'][m] for m in MODELS}
        pn = peak(e['N2'], PITCH, DIST)
        c = count_summary(e, PITCH, DIST)
        ps[n] = dict(peak_N2=pn, max_E=c['max_E'], N1_decided=c['N1_decided'], N2_decided=c['N2_decided'], tie=c['tie'])
    out['per_shot_summary'] = ps
    # leave one shot out
    loo = {}
    for n in names:
        sub = pooled_E(per, [k for k in names if k != n])
        loo[n] = count_summary(sub, PITCH, DIST)
    out['leave_one_out'] = loo
    # sensitivity: tolerance, principal point shift, hero fraction
    sens = {}
    for tau in (2.0, 3.5):
        vp.configure(tau=tau)
        _, _, _, pr = build(shots, PITCH, DIST, a.hero)
        sens[f'tau{tau:g}'] = count_summary(pooled_E(pr), PITCH, DIST)
    vp.configure(tau=2.5)
    for sh in (-0.1, 0.1):
        _, _, _, pr = build(shots, PITCH, DIST, a.hero, shift=sh)
        sens[f'shift{sh:+g}'] = count_summary(pooled_E(pr), PITCH, DIST)
    for hh in (0.09, 0.105):
        _, _, _, pr = build(shots, PITCH, DIST, hh)
        sens[f'hero{hh:g}'] = count_summary(pooled_E(pr), PITCH, DIST)
    out['sensitivity'] = sens
    # the viewer's Cam 6 (pitch 25, FOV 30) scored the same way, at its exact focal length
    f6 = 0.5 / np.tan(np.radians(15.0))
    e6 = [layer_E(shots[n][0], np.array([25.0]), np.array([f6])) for n in names]
    out['cam6'] = dict(pitch=25.0, fov=30.0, f=round(float(f6), 3), dist=round(float(f6 / a.hero), 2),
                       E={m: round(float(np.mean([e[m][0] for e in e6])), 4) for m in MODELS})
    # contrast on the OT2 captures (the distance axis is nominal there: hero height unknown, f = D * 0.097)
    con = {}
    for name, ent in SETS['ot2'].items():
        try:
            crop, gray, _ = R.load(ent, a.refs, judge)
        except FileNotFoundError:
            continue
        seg = R.segments_of(gray, ent)
        e = layer_E(seg, th, f)
        c = count_summary(e, PITCH, DIST)
        names_, best_, margin_, decided_, top_ = regions(e)
        pg = np.repeat(PITCH, len(DIST))
        dg = np.tile(DIST, len(PITCH))
        box = {}
        for k, nm in enumerate(names_):
            m = (best_ == k) & decided_
            box[nm] = None if not m.any() else dict(pitch=[float(pg[m].min()), float(pg[m].max())],
                                                    dist=[float(dg[m].min()), float(dg[m].max())],
                                                    E_max=round(float(e[nm].reshape(-1)[m].max()), 4))
        con[name] = dict(box=box, nseg=int(len(seg['w'])), max_E=c['max_E'], N2_decided=c['N2_decided'], N1_decided=c['N1_decided'],
                         N0_decided=c['N0_decided'], tie=c['tie'])
    out['contraste_ot2'] = con
    if a.mocks:
        out['selfcheck'] = selfcheck(a.mocks)
    os.makedirs(a.out, exist_ok=True)
    json.dump(out, open(os.path.join(a.out, 'matriz_angulo_distancia.json'), 'w'), ensure_ascii=False)
    c = out['counts']
    print('cells', c['cells'], 'N2 decided', c['N2_decided'], 'N1 decided', c['N1_decided'], 'N0 decided', c['N0_decided'], 'tie', c['tie'], 'peak N2', c['peak_N2'])
    print('max mixed gain over best pure: %.2f pp' % out['mixed_gain_max_pp'])
    for k, v in sens.items():
        print(k, 'N2 peak', v['peak_N2'], 'N1 decided', v['N1_decided'], 'N2 decided', v['N2_decided'], 'tie', v['tie'])
    for k, v in loo.items():
        print('without', k, 'N2 peak', v['peak_N2'], 'N1 decided', v['N1_decided'], 'N2 decided', v['N2_decided'])


if __name__ == '__main__':
    main()
