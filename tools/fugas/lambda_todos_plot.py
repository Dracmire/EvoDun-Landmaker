#!/usr/bin/env python3
"""Forest plot of lambda_todos.json: best lam of each of the 28 judge shots (bootstrap 5-95 % bar), E at the best lam as the marker size,
open marker = flat E curve (range < 5 points, lam not identified). Only numbers: no judge pixels, so it can live in the repo.

    python3 tools/fugas/lambda_todos_plot.py --json <lambda_todos.json> --out <png>
"""
import argparse, json
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt

COL = {'dq3_3f': '#2b7bd6', 'dq3_najimi': '#e08a1e', 'dq3_throne': '#8a4fd1', 'ot2': '#2e9e5b'}
NAME = {'dq3_3f': 'DQ3 3F (maqueta)', 'dq3_najimi': 'DQ3 Najimi', 'dq3_throne': 'DQ3 trono', 'ot2': 'OT2'}


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--json', required=True)
    ap.add_argument('--out', required=True)
    a = ap.parse_args()
    J = json.load(open(a.json))
    G = np.array(J['grid'])
    R = sorted(J['rows'], key=lambda r: (list(COL).index(r['set']), r['lam']))
    M = np.array([r['curve'] for r in J['rows']])
    pooled = G[M.mean(0).argmax()]
    fig, ax = plt.subplots(figsize=(9, 9.5), dpi=110)
    y = 0
    ticks, labs, seps = [], [], []
    prev = None
    for r in R:
        if prev is not None and r['set'] != prev:
            y += 0.8
            seps.append(y - 0.9)
        prev = r['set']
        c = COL[r['set']]
        flat = r['rng'] < 5
        ax.plot([r['lo'], r['hi']], [y, y], color=c, lw=2, alpha=.7, solid_capstyle='round')
        ax.scatter([r['lam']], [y], s=(r['Ebest'] / 100) ** 2 * 260, facecolors='none' if flat else c, edgecolors=c, linewidths=1.6, zorder=3)
        ax.text(1.58, y, f"E* {r['Ebest']:.0f}  (2 fugas {r['E1']:.0f})", va='center', fontsize=8, color='#444')
        ticks.append(y)
        labs.append(r['shot'].replace('dq3_X4', 'X4 (sala X5)').replace('dq3_', '').replace('naj_', 'naj '))
        y += 1
    ax.axvline(1.0, color='#c0392b', lw=1.6, ls='--')
    ax.text(1.0, -1.6, '2 fugas (Cam 6, defecto)', color='#c0392b', ha='center', fontsize=9)
    ax.axvline(pooled, color='#333', lw=1.2, ls=':')
    ax.text(pooled, -1.6, f'mejor lam unico de las 28: {pooled:.2f}', color='#333', ha='center', fontsize=9)
    ax.axvline(0, color='#999', lw=.8)
    ax.text(0, -1.6, '1 fuga', color='#666', ha='center', fontsize=9)
    ax.set_yticks(ticks)
    ax.set_yticklabels(labs, fontsize=8)
    ax.set_xlim(-0.05, 1.55)
    ax.set_ylim(y + 0.2, -2.2)
    ax.set_xlabel('lambda (0 = 1 fuga, 1 = 2 fugas / Cam 6)')
    ax.set_title('Mejor lambda de cada toma del juez (barra = bootstrap 5-95 %, tamano = E en el mejor lambda, hueco = curva plana)', fontsize=9.5)
    for k, v in NAME.items():
        ax.scatter([], [], color=COL[k], label=v)
    ax.legend(loc='lower right', fontsize=8, frameon=False)
    ax.grid(axis='x', alpha=.25)
    for s in ('top', 'right'):
        ax.spines[s].set_visible(False)
    fig.tight_layout()
    fig.savefig(a.out)
    print(a.out)


if __name__ == '__main__':
    main()
