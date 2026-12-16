#!/usr/bin/env python3
"""Role policy on the 5F maqueta: Z rooms (the maqueta's Y corridors) 1 vanishing point, hubs 2, X rooms both.

Two numbers per sampled room, nothing else:
  A. the judge (DQ3 3F) side: E of N0 / N1 / N2 for the room's own shot, from the matrix of tools/fugas/matrix.py,
     at the global peak cell (pitch 24, D 23 H) and at the room's own best cell of each model;
  B. the render side: the render of tools/fugas/maqueta_cam.py scored with the SAME ruler at its own cell, to show that
     the 0 / 1 / 2 vanishing point renders are read as the model they were built with.

    python3 tools/fugas/maqueta_policy.py --renders /tmp/vp/mq --out docs/crystallizers/03-stage/research/metodologia/fugas/resultados
"""
import argparse, json, os, sys
import numpy as np, cv2
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import vp, matrix as MX

ROOMS = [('Y10', 'dq3_Y10', 'Z', 'N1'), ('Y11', 'dq3_Y11', 'Z', 'N1'), ('Y16', 'dq3_Y16', 'Z', 'N1'),
         ('h24', 'dq3_H24', 'Hub', 'N2'), ('X0', 'dq3_X0', 'X', 'ambos'), ('X3', 'dq3_X3', 'X', 'ambos'), ('X5', 'dq3_X4', 'X', 'ambos')]
EPS = 0.03


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--results', default=os.path.join(HERE, '..', '..', 'docs', 'crystallizers', '03-stage', 'research', 'metodologia', 'fugas', 'resultados'))
    ap.add_argument('--renders', default='/tmp/vp/mq')
    ap.add_argument('--out', default=None)
    ap.add_argument('--pitch', type=float, default=24.0)
    ap.add_argument('--dist', type=float, default=23.0)
    a = ap.parse_args()
    R = json.load(open(os.path.join(a.results, 'matriz_angulo_distancia.json')))
    P, D = np.array(R['pitch']), np.array(R['dist'])
    i0, j0 = int(np.where(P == a.pitch)[0][0]), int(np.where(D == a.dist)[0][0])
    rows = []
    for nm, shot, role, pick in ROOMS:
        ps = R['per_shot'][shot]
        row = {'room': nm, 'shot': shot, 'role': role, 'policy': pick, 'judge': {}, 'render': {}}
        for m in MX.MODELS:
            A = np.array(ps[m])
            k = np.unravel_index(A.argmax(), A.shape)
            row['judge'][m] = {'at_cell': round(float(A[i0, j0]) * 100, 1), 'best': round(float(A.max()) * 100, 1), 'best_pitch': float(P[k[0]]), 'best_D': float(D[k[1]])}
        # decided at the cell (eps 3 pp) and at each model's best
        v = {m: row['judge'][m]['at_cell'] for m in MX.MODELS}
        srt = sorted(v.values(), reverse=True)
        row['judge']['cell_winner'] = max(v, key=v.get) if srt[0] - srt[1] >= EPS * 100 else 'empate'
        v = {m: row['judge'][m]['best'] for m in MX.MODELS}
        srt = sorted(v.values(), reverse=True)
        row['judge']['best_winner'] = max(v, key=v.get) if srt[0] - srt[1] >= EPS * 100 else 'empate'
        # the whole 31 x 53 grid of the room's own shot: who decides each cell (margin >= 3 pp over the runner-up)
        A = np.stack([np.array(ps[m]) for m in MX.MODELS]).reshape(3, -1)
        srt = np.sort(A, 0)
        dec = (srt[-1] - srt[-2]) >= EPS
        bw = A.argmax(0)
        row['judge']['grid'] = {'cells': int(A.shape[1]), **{m: int(((bw == k) & dec).sum()) for k, m in enumerate(MX.MODELS)}, 'empate': int((~dec).sum())}
        n1 = np.array(ps['N1']).ravel(); n2 = np.array(ps['N2']).ravel()
        row['judge']['N1_minus_N2_pp'] = {'max': round(float((n1 - n2).max()) * 100, 1), 'at_N2_peak': round(float((n1 - n2)[n2.argmax()]) * 100, 1), 'n1_ge_n2_cells': int((n1 > n2).sum())}
        # render side
        th, f = np.array([a.pitch]), np.array([a.dist * MX.HERO])
        for m in MX.MODELS:
            fn = os.path.join(a.renders, f'{nm}_{m}_p{a.pitch:g}_d{a.dist:g}.png')
            g = cv2.imread(fn, 0)
            seg = vp.get_segments(g, minlen_frac=0.05)
            E = MX.layer_E(seg, th, f)
            row['render'][m] = {'nseg': int(len(seg['w'])), **{k: round(float(E[k][0]) * 100, 1) for k in MX.MODELS}}
        rows.append(row)
    out = {'pitch': a.pitch, 'dist': a.dist, 'eps_pp': EPS * 100, 'rooms': rows}
    if a.out:
        json.dump(out, open(os.path.join(a.out, 'politica_por_rol_maqueta.json'), 'w'), indent=1)
    print('--- juez: E en la celda (24, 23) y mejor celda propia, N0 / N1 / N2')
    for r in rows:
        j = r['judge']
        print(f"{r['room']:4} {r['role']:4} pol={r['policy']:5} celda: " + ' / '.join(f"{j[m]['at_cell']:5.1f}" for m in MX.MODELS) + f"  gana={j['cell_winner']:6} | mejor: " +
              ' / '.join(f"{j[m]['best']:5.1f}@{j[m]['best_pitch']:g},{j[m]['best_D']:g}" for m in MX.MODELS) + f" gana={j['best_winner']}")
    print('--- juez: celdas de la rejilla propia de cada sala que decide cada modelo (margen >= 3 pp)')
    for r in rows:
        g = r['judge']['grid']; d = r['judge']['N1_minus_N2_pp']
        print(f"{r['room']:4} {r['role']:4} N0 {g['N0']:4} N1 {g['N1']:4} N2 {g['N2']:4} empate {g['empate']:4} de {g['cells']} | N1-N2 max {d['max']:+.1f} pp, en el pico de N2 {d['at_N2_peak']:+.1f} pp, celdas N1>N2 {d['n1_ge_n2_cells']}")
    print('--- render: E de cada render (fila) con cada modelo (columna) en su celda')
    for r in rows:
        print(r['room'], {m: (r['render'][m]['nseg'], r['render'][m]['N0'], r['render'][m]['N1'], r['render'][m]['N2']) for m in MX.MODELS})


if __name__ == '__main__':
    main()
