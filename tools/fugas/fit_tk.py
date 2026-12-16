#!/usr/bin/env python3
"""Fit the EFFECTIVE (sigma_eff, theta_eff) of each room against the judge shots (go stage3_ajuste_T_por_sala, part 1).

Model: TK(sigma, theta) = ortho(phi) o T_k of tools/fugas/coord_tk.py (validated against E.xf; the group property makes the cell's own camera Cam 6 = TK(1, 25 deg)).
Metric: E of vp.score (LSD segments, 2.5 deg tolerance, weight = length), the same ruler as lambda_E / lambda_todos, over the grid sigma 0.3..2.0 (step 0.1) x theta 0..45 deg (step 2.5).
For every shot: the whole E surface, the optimum, fugas = 1 + tan(theta) / tan(phi), D_eff = D_REF / sigma, the three guards of 4g in 2D (bootstrap of the segments 200: 5-95 % region; split-half 100: held-out gain;
leave-one-shot-out over the DQ3 3F shots against the default sigma 1, theta 25), identifiability (point / ridge / plateau, E range, sigma-theta correlation along the ridge, the optimum restricted to the distance prior sigma 0.64-1.14).
A shot whose E range over the grid is < 5 points does NOT identify (like ot2_03, dun0058 in 4g): it is reported and never declared.

    python3 tools/fugas/fit_tk.py --judge <folder with juez_3f_*.png> --refs <refs folder> [--out <json>] [--phi 25] [--boot 200] [--half 100] [--check]
    python3 tools/fugas/fit_tk.py --recover <folder of tools/ui/render_xf_eff.js> [--out <json>]       # the blind fit on our own renders with KNOWN (sigma_eff, theta_eff)
The judge frames are third-party: they are read from --judge / --refs (outside the repo) and NEVER written; the JSON carries numbers only. --check re-runs and requires the committed JSON to be reproduced bit for bit (fixed seeds).
"""
import argparse, json, math, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import vp, run as R
from sets import SETS
import coord_tk as CK

SIG = np.round(np.arange(0.3, 2.0001, 0.1), 2)
THE = np.round(np.arange(0.0, 45.0001, 2.5), 2)
PRIOR = (0.64, 1.14)               # the distance prior of 4g (D 17-30 H)
DEF = (1.0, 25.0)                  # the default: Cam 6 itself
DQ3 = ('Y10', 'Y11', 'Y16', 'h24', 'X0', 'X3', 'X5')
SHOT = {'Y10': ('dq3_3f', 'dq3_Y10'), 'Y11': ('dq3_3f', 'dq3_Y11'), 'Y16': ('dq3_3f', 'dq3_Y16'), 'h24': ('dq3_3f', 'dq3_H24'), 'X0': ('dq3_3f', 'dq3_X0'),
        'X3': ('dq3_3f', 'dq3_X3'), 'X5': ('dq3_3f', 'dq3_X4')}       # the file juez_3f_X4.png is room X5
OT2 = [(k, 'ot2', k) for k in SETS['ot2']]
EXTRA = [(k, 'dq3_najimi', k) for k in SETS['dq3_najimi']] + [(k, 'dq3_throne', k) for k in SETS['dq3_throne']]
I_DEF = (int(np.argmin(abs(SIG - DEF[0]))), int(np.argmin(abs(THE - DEF[1]))))


def grid_params(phi):
    P = np.array([CK.vp_params(s, t, phi, CK.F6) for s in SIG for t in THE])
    return P[:, 0], P[:, 1], P[:, 2], P[:, 3]


def surface(seg, PAR):
    """E (percent) over the grid, shape (len(SIG), len(THE))"""
    out = []
    n = len(PAR[0])
    for a in range(0, n, 114):
        out.append(vp.score(seg, PAR[0][a:a + 114], PAR[1][a:a + 114], PAR[2][a:a + 114], PAR[3][a:a + 114]))
    return (np.concatenate(out) * 100).reshape(len(SIG), len(THE))


def argmax2(E):
    i, j = np.unravel_index(int(np.argmax(E)), E.shape)
    return int(i), int(j)


def classify(E, tol=1.0):
    """point / ridge / plateau of the cells within `tol` points of the maximum, plus the sigma-theta correlation along them"""
    m = E >= E.max() - tol
    ii, jj = np.nonzero(m)
    n = int(m.sum())
    frac = n / m.size
    if n < 3:
        kind, corr, ratio = 'point', None, None
    else:
        pts = np.c_[SIG[ii], THE[jj] / 45.0 * (SIG[-1] - SIG[0])]            # both axes on a comparable scale
        w = E[ii, jj] - (E.max() - tol) + 1e-6
        mu = (pts * w[:, None]).sum(0) / w.sum()
        C = ((pts - mu).T * w) @ (pts - mu) / w.sum()
        ev = np.sort(np.linalg.eigvalsh(C))[::-1]
        ratio = float(math.sqrt(ev[0] / max(ev[1], 1e-12)))
        sd = np.sqrt(np.diag(C))
        corr = None if min(sd) < 1e-9 else float(C[0, 1] / (sd[0] * sd[1]))
        kind = 'plateau' if frac > 0.25 else ('ridge' if ratio >= 2.5 else 'point')
    return dict(kind=kind, cells=n, frac=round(frac, 4), elong=None if ratio is None else round(ratio, 2), corr_sigma_theta=None if corr is None else round(corr, 3))


def prior_opt(E):
    ok = (SIG >= PRIOR[0]) & (SIG <= PRIOR[1])
    sub = np.where(ok[:, None], E, -1)
    i, j = argmax2(sub)
    return float(SIG[i]), float(THE[j]), float(E[i, j])


def region(opts):
    """5-95 % region of the bootstrap optima: per-axis percentiles, the share of the grid inside the box and of the resamples that land at the best cell +-1"""
    o = np.array(opts)
    s5, s50, s95 = np.percentile(o[:, 0], [5, 50, 95])
    t5, t50, t95 = np.percentile(o[:, 1], [5, 50, 95])
    inbox = int(((SIG >= s5) & (SIG <= s95)).sum()) * int(((THE >= t5) & (THE <= t95)).sum())
    return dict(sigma=[float(s5), float(s50), float(s95)], theta=[float(t5), float(t50), float(t95)], box_cells=inbox, box_frac=round(inbox / (len(SIG) * len(THE)), 3),
                corr_boot=None if o[:, 0].std() < 1e-9 or o[:, 1].std() < 1e-9 else round(float(np.corrcoef(o[:, 0], o[:, 1])[0, 1]), 3))


def analyse(name, seg, PAR, rng, nboot, nhalf, phi):
    n = len(seg['w'])
    E = surface(seg, PAR)
    i, j = argmax2(E)
    sg, th = float(SIG[i]), float(THE[j])
    ps, pt, pe = prior_opt(E)
    boots = []
    for _ in range(nboot):
        e = surface(vp.subset(seg, rng.integers(0, n, n)), PAR)
        a, b = argmax2(e)
        boots.append((float(SIG[a]), float(THE[b])))
    held = []
    for _ in range(nhalf):
        p = rng.permutation(n)
        eA = surface(vp.subset(seg, p[: n // 2]), PAR)
        eB = surface(vp.subset(seg, p[n // 2:]), PAR)
        a, b = argmax2(eA)
        held.append(float(eB[a, b] - eB[I_DEF]))
    held = np.array(held)
    cl = classify(E)
    r = dict(nseg=int(n), phi=phi, E_default=float(E[I_DEF]), sigma=sg, theta=th, E_best=float(E.max()), gain=float(E.max() - E[I_DEF]), range=float(E.max() - E.min()),
             identifies=bool(E.max() - E.min() >= 5), fugas=CK.fugas(th, phi), D_eff=CK.d_eff(sg), shape=cl,
             prior=dict(sigma=ps, theta=pt, E=pe, same_cell=bool(abs(ps - sg) < 1e-9 and abs(pt - th) < 1e-9), dE=float(E.max() - pe)),
             region=region(boots), held=dict(mean=float(held.mean()), pos=float(np.mean(held > 0))), surface=[[round(float(x), 3) for x in row] for row in E])
    return r, E


def loo(Es, names, key):
    """leave-one-shot-out over the shots `names`: the single (sigma, theta) best for the others, applied to the one left out"""
    rows = {}
    for a in names:
        oth = np.mean([Es[b] for b in names if b != a], axis=0)
        i, j = argmax2(oth)
        E = Es[a]
        rows[a] = dict(sigma=float(SIG[i]), theta=float(THE[j]), E_applied=float(E[i, j]), E_default=float(E[I_DEF]), gain=float(E[i, j] - E[I_DEF]), own_gain=float(E.max() - E[I_DEF]))
    return rows


def judge_run(a):
    phi = a.phi
    PAR = grid_params(phi)
    rng = np.random.default_rng(7)
    out = dict(phi=phi, grid=dict(sigma=[float(x) for x in SIG], theta=[float(x) for x in THE]), default=DEF, prior=PRIOR, boot=a.boot, half=a.half, seed=7, shots={})
    Es = {}
    shots = [(k, *SHOT[k]) for k in DQ3] + OT2 + (EXTRA if a.extra else [])
    for name, st, key in shots:
        entry = SETS[st][key]
        crop, gray, _ = R.load(entry, a.refs, a.judge)
        seg = R.segments_of(gray, entry)
        r, E = analyse(name, seg, PAR, rng, a.boot, a.half, phi)
        r['set'] = st
        out['shots'][name] = r
        Es[name] = E
        g = r['region']
        print(f"{name:12} {st:10} n{r['nseg']:5d} E(def) {r['E_default']:5.1f} -> sigma {r['sigma']:.1f} theta {r['theta']:4.1f} E* {r['E_best']:5.1f} (range {r['range']:4.1f}, {'IDENTIFIES' if r['identifies'] else 'no identifica'}) fugas {r['fugas']:.2f} D_eff {r['D_eff']:5.1f} H | {r['shape']['kind']:7s} corr {r['shape']['corr_sigma_theta']} | "
              f"boot sigma [{g['sigma'][0]:.1f} {g['sigma'][2]:.1f}] theta [{g['theta'][0]:.1f} {g['theta'][2]:.1f}] | prior-only ({r['prior']['sigma']:.1f}, {r['prior']['theta']:.1f}) | held {r['held']['mean']:+.2f}", flush=True)
    out['loo_dq3'] = loo(Es, [k for k in DQ3], 'dq3')
    pooled = np.mean([Es[k] for k in DQ3], axis=0)
    i, j = argmax2(pooled)
    out['pooled_dq3'] = dict(sigma=float(SIG[i]), theta=float(THE[j]), E=float(pooled.max()), E_default=float(pooled[I_DEF]))
    print('\nLOO DQ3 (single (sigma, theta) of the other six vs default):', {k: (v['sigma'], v['theta'], round(v['gain'], 2), round(v['own_gain'], 2)) for k, v in out['loo_dq3'].items()})
    print('pooled DQ3:', out['pooled_dq3'])
    return out


def recover_run(a):
    import cv2
    meta = json.load(open(os.path.join(a.recover, 'meta.json')))
    PAR = grid_params(a.phi)       # the cell's pitch (25) is what our renders have; --phi 27 is the NAMED MUTATION 'judge pitch instead of cell pitch': the recovery must then fail
    rng = np.random.default_rng(7)
    out = dict(phi=a.phi, boot=a.boot, seed=7, grid=dict(sigma=[float(x) for x in SIG], theta=[float(x) for x in THE]), cases=[])
    for f in meta['files']:
        im = cv2.imread(os.path.join(a.recover, f['file']), cv2.IMREAD_COLOR)
        h, w = im.shape[:2]
        gray = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY)
        # mask the hero sprite (a flat figure at the pivot: a vertical rectangle of the centre of the panel); the rest is our own geometry
        entry = dict(crop=(0, 0, w, h), masks=[[(w / 2 - 50, h / 2 - 70), (w / 2 + 50, h / 2 - 70), (w / 2 + 50, h / 2 + 60), (w / 2 - 50, h / 2 + 60)]])
        seg = R.segments_of(gray, entry)
        r, E = analyse(f['file'], seg, PAR, rng, a.boot, 0, a.phi)
        r.pop('held')
        ks, kt = f['sigma'], f['theta']
        # the grid has the known value only if it is on the grid: sigma step 0.1 and theta step 2.5 (12 is not: 12.5 / 10 are its neighbours)
        r.update(room=f['room'], known=[ks, kt], err_sigma=r['sigma'] - ks, err_theta=r['theta'] - kt, known_E=float(E[int(np.argmin(abs(SIG - ks))), int(np.argmin(abs(THE - kt)))]),
                 known_in_region=bool(r['region']['sigma'][0] - 1e-9 <= SIG[int(np.argmin(abs(SIG - ks)))] <= r['region']['sigma'][2] + 1e-9 and r['region']['theta'][0] - 1e-9 <= THE[int(np.argmin(abs(THE - kt)))] <= r['region']['theta'][2] + 1e-9))
        out['cases'].append(r)
        print(f"{f['room']:4} known ({ks}, {kt:>4}) -> fit sigma {r['sigma']:.1f} theta {r['theta']:4.1f} (err {r['err_sigma']:+.1f}, {r['err_theta']:+5.1f}) E* {r['E_best']:5.1f} known-cell E {r['known_E']:5.1f} range {r['range']:4.1f} {r['shape']['kind']:7s} corr {r['shape']['corr_sigma_theta']} boot sigma [{r['region']['sigma'][0]:.1f} {r['region']['sigma'][2]:.1f}] theta [{r['region']['theta'][0]:.1f} {r['region']['theta'][2]:.1f}] known inside {r['known_in_region']}", flush=True)
    return out


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--judge')
    ap.add_argument('--refs')
    ap.add_argument('--recover')
    ap.add_argument('--out')
    ap.add_argument('--phi', type=float, default=25.0)
    ap.add_argument('--boot', type=int, default=200)
    ap.add_argument('--half', type=int, default=100)
    ap.add_argument('--extra', action='store_true', help='also the 13 Najimi and the 2 throne shots')
    ap.add_argument('--check', action='store_true')
    a = ap.parse_args()
    out = recover_run(a) if a.recover else judge_run(a)
    txt = json.dumps(out, indent=1, sort_keys=True)
    if a.check:
        old = open(a.out).read()
        print('CHECK', 'identical (bit for bit)' if old == txt else 'DIFFERENT')
        sys.exit(0 if old == txt else 1)
    if a.out:
        open(a.out, 'w').write(txt)


if __name__ == '__main__':
    main()
