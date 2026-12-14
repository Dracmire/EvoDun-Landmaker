#!/usr/bin/env python3
"""Where do ALL the judge shots push lambda, taking 2 vanishing points (lam 1, the Cam 6) as the default?

Every shot of sets.py (DQ3 3F 7, Najimi 13, throne 2, OT2 6 = 28) is measured with the dial of coord_t1.py on lam 0..1.5 (1 = Cam 6,
above 1 = more convergence than the Cam 6, same horizon), nothing fitted per shot beyond lam. Because the best lam of a shot is by
construction the best fit, three guards against reading noise as a result:
  - bootstrap of the segments (resampled with replacement): interval of the best lam and how often it stays below 0.95;
  - split-half: lam chosen on a random half of the segments, scored on the other half against lam 1 (the held-out gain);
  - leave-one-shot-out: the single lam that is best for the other shots, applied to the shot left out, against lam 1 and its own best.
A shot "identifies" lam only if its E curve is not flat (range over lam >= 5 points).

    python3 tools/fugas/lambda_todos.py --judge <folder juez_3f_*.png> --refs <refs folder> [--out <folder>] [--boot 200]
"""
import argparse, json, math, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import vp, run as R
from sets import SETS
from coord_t1 import vp_params

PITCH = 25.0
F6 = 0.5 / math.tan(math.radians(15.0))
GRID = np.round(np.arange(0, 1.5001, 0.01), 2)
I1 = int(np.where(GRID == 1.0)[0][0])
PAR = np.array([vp_params(l, PITCH, F6) for l in GRID])  # theta, psi, invf, py per lam


def curve(seg):
    return vp.score(seg, PAR[:, 0], PAR[:, 1], PAR[:, 2], PAR[:, 3]) * 100


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--judge', required=True)
    ap.add_argument('--refs', required=True)
    ap.add_argument('--out', default=None)
    ap.add_argument('--boot', type=int, default=200)
    ap.add_argument('--half', type=int, default=100)
    a = ap.parse_args()
    rng = np.random.default_rng(7)
    rows = []
    for st in ('dq3_3f', 'dq3_najimi', 'dq3_throne', 'ot2'):
        for key, entry in SETS[st].items():
            crop, gray, _ = R.load(entry, a.refs, a.judge)
            seg = R.segments_of(gray, entry)
            n = len(seg['w'])
            C = curve(seg)
            k = int(C.argmax())
            lb = []
            for _ in range(a.boot):
                lb.append(GRID[int(curve(vp.subset(seg, rng.integers(0, n, n))).argmax())])
            hg = []
            for _ in range(a.half):
                p = rng.permutation(n)
                A_, B_ = p[: n // 2], p[n // 2:]
                lamA = int(curve(vp.subset(seg, A_)).argmax())
                CB = curve(vp.subset(seg, B_))
                hg.append(CB[lamA] - CB[I1])
            rows.append(dict(set=st, shot=key, nseg=n, E1=float(C[I1]), lam=float(GRID[k]), Ebest=float(C.max()), gain=float(C.max() - C[I1]),
                             rng=float(C.max() - C.min()), lo=float(np.percentile(lb, 5)), med=float(np.median(lb)), hi=float(np.percentile(lb, 95)),
                             below=float(np.mean(np.array(lb) < 0.95)), held=float(np.mean(hg)), heldpos=float(np.mean(np.array(hg) > 0)), curve=[round(float(x), 2) for x in C]))
            r = rows[-1]
            print(f"{st:11} {key:12} n{n:5d} E(1) {r['E1']:5.1f}  lam* {r['lam']:.2f} E* {r['Ebest']:5.1f} gain {r['gain']:4.1f}  rango {r['rng']:4.1f}  boot [{r['lo']:.2f} {r['med']:.2f} {r['hi']:.2f}] <0.95 {100*r['below']:3.0f}%  held-out {r['held']:+.1f} ({100*r['heldpos']:.0f}% >0)", flush=True)
    M = np.array([r['curve'] for r in rows])
    ident = np.array([r['rng'] >= 5 for r in rows])
    # leave-one-shot-out
    loo = []
    for i in range(len(rows)):
        others = np.delete(M, i, 0).mean(0)
        j = int(others.argmax())
        loo.append((GRID[j], M[i, j] - M[i, I1], M[i].max() - M[i, I1]))
    loo = np.array(loo)
    pooled = M.mean(0)
    print('\n=== resumen ===')
    print(f'tomas {len(rows)}; con curva no plana (rango >= 5 puntos): {ident.sum()}')
    lam = np.array([r['lam'] for r in rows])
    print(f'lam* por toma: mediana {np.median(lam):.2f}, media {lam.mean():.2f}; <0.95: {(lam < 0.95).sum()}, entre 0.95 y 1.05: {((lam >= 0.95) & (lam <= 1.05)).sum()}, >1.05: {(lam > 1.05).sum()}')
    lam_i = lam[ident]
    print(f'  solo las que identifican lam ({ident.sum()}): mediana {np.median(lam_i):.2f}, media {lam_i.mean():.2f}')
    for st in ('dq3_3f', 'dq3_najimi', 'dq3_throne', 'ot2'):
        s = [i for i, r in enumerate(rows) if r['set'] == st]
        print(f"  {st:11} n={len(s):2d}  lam* mediana {np.median(lam[s]):.2f}  E(2 fugas) {M[s, I1].mean():5.1f}  E(mejor lam unico del set) {M[s].mean(0).max():5.1f} en lam {GRID[M[s].mean(0).argmax()]:.2f}  E(lam* de cada toma) {np.mean([rows[i]['Ebest'] for i in s]):5.1f}")
    d3 = [i for i, r in enumerate(rows) if r['set'] != 'ot2']
    c3 = M[d3].mean(0)
    l3 = []
    for i in d3:
        o = M[[j for j in d3 if j != i]].mean(0)
        l3.append(M[i, int(o.argmax())] - M[i, I1])
    print(f"  DQ3 en total ({len(d3)}): lam* mediana {np.median(lam[d3]):.2f}; mejor lam unico {GRID[c3.argmax()]:.2f} (E {c3.max():.1f}) contra 2 fugas {c3[I1]:.1f}; leave-one-out {np.mean(l3):+.2f} (techo propio {np.mean([rows[i]['gain'] for i in d3]):+.2f})")
    print(f'curva media de las 28: mejor lam unico {GRID[pooled.argmax()]:.2f} (E {pooled.max():.1f}) contra 2 fugas {pooled[I1]:.1f} y 0 -> {pooled[0]:.1f}; media de E(lam* por toma) {np.mean([r["Ebest"] for r in rows]):.1f}')
    print(f'ganancia por toma sobre 2 fugas: media {np.mean([r["gain"] for r in rows]):.1f}, con held-out (mitad ciega): media {np.mean([r["held"] for r in rows]):+.2f}, tomas con held-out > 0 en mas de 60 % de las mitades: {sum(r["heldpos"] > 0.6 for r in rows)}')
    print(f'leave-one-shot-out: lam elegido con las otras 27 mediana {np.median(loo[:, 0]):.2f}; ganancia sobre 2 fugas {loo[:, 1].mean():+.2f} puntos (el techo con lam* propio: {loo[:, 2].mean():+.2f})')
    for lo, hi, nm in ((70, 101, 'E* >= 70'), (60, 70, '60 <= E* < 70'), (0, 60, 'E* < 60')):
        g = [i for i, r in enumerate(rows) if lo <= r['Ebest'] < hi]
        cg = M[g].mean(0)
        lg = [M[i, int(M[[j for j in g if j != i]].mean(0).argmax())] - M[i, I1] for i in g]
        print(f"  {nm} ({len(g)}): lam* mediana {np.median(lam[g]):.2f}; mejor lam unico {GRID[cg.argmax()]:.2f} (E {cg.max():.1f}) contra 2 fugas {cg[I1]:.1f}; leave-one-out {np.mean(lg):+.2f} (techo propio {np.mean([rows[i]['gain'] for i in g]):+.2f})")
    from scipy.stats import spearmanr
    print(f"  Spearman lam* con E*: {spearmanr(lam, [r['Ebest'] for r in rows])[0]:.2f} (p {spearmanr(lam, [r['Ebest'] for r in rows])[1]:.3f}); con E(2 fugas): {spearmanr(lam, [r['E1'] for r in rows])[0]:.2f} (p {spearmanr(lam, [r['E1'] for r in rows])[1]:.3f})")
    sel = [i for i, r in enumerate(rows) if r['rng'] >= 5]
    print(f"  solo tomas identificables: curva media mejor lam {GRID[M[sel].mean(0).argmax()]:.2f} (E {M[sel].mean(0).max():.1f}) contra 2 fugas {M[sel, I1].mean():.1f}")
    if a.out:
        json.dump(dict(grid=[float(x) for x in GRID], rows=rows), open(os.path.join(a.out, 'lambda_todos.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
