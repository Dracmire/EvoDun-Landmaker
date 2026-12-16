#!/usr/bin/env python3
"""Fit of the two role policies to the judges (DQ3 3F with the maqueta role of each room, OT2 with MY reading of the role).

Reads resultados/dial_fugas_jueces.json (lambda_E.py). Per shot, the policy's model gives one E (the judge's E at the Cam 6 cell
with that model); the table is the mean over the shots of each judge, next to the uniform choices and to the best lam of each
shot (a ceiling, fitted per shot, not a camera anyone can have).

    A  hub 0 fugas (N0), Z 1 (lam 0), X 2 (lam 1)        B  hub 2 (lam 1), Z 1 (lam 0), X 1.5 (lam 0.5)
OT2 roles are an assumption of this file (no maqueta there): Z = shots that look along the long axis to the back (courtroom,
night street, library hall, bridge), Hub = the closed room and the plaza; there is no X shot.

    python3 tools/fugas/politica_fit.py --dial <dial_fugas_jueces.json> [--out <folder>]
"""
import argparse, json, os
import numpy as np

ROLE = {'Y10': 'Z', 'Y11': 'Z', 'Y16': 'Z', 'h24': 'Hub', 'X0': 'X', 'X3': 'X', 'X5': 'X',
        'ot2_03': 'Hub', 'ot2_09': 'Z', 'ot2_13': 'Z', 'ot2_16': 'Hub', 'ot2_20': 'Z', 'ot2_dun0058': 'Z'}
POL = {'A': {'Hub': 'N0', 'Z': 0.0, 'X': 1.0}, 'B': {'Hub': 1.0, 'Z': 0.0, 'X': 0.5}}
LAMS = [round(0.1 * i, 1) for i in range(11)]


def E_of(sh, m):
    return sh['N0'] if m == 'N0' else sh['curve'][LAMS.index(round(m, 1))]


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--dial', required=True)
    ap.add_argument('--out', default=None)
    a = ap.parse_args()
    D = json.load(open(a.dial))['shots']
    groups = {'DQ3 3F (7)': [k for k in D if not k.startswith('ot2')], 'OT2 (6)': [k for k in D if k.startswith('ot2')], 'los 13': list(D)}
    res = {}
    for g, ks in groups.items():
        r = {}
        for tag, pol in POL.items():
            r['politica ' + tag] = float(np.mean([E_of(D[k], pol[ROLE[k]]) for k in ks]))
        r['0 fugas en todo'] = float(np.mean([D[k]['N0'] for k in ks]))
        for l, nm in ((0.0, '1 fuga en todo'), (0.5, '1.5 fugas en todo'), (1.0, '2 fugas en todo (Cam 6)')):
            r[nm] = float(np.mean([E_of(D[k], l) for k in ks]))
        curve = np.mean([D[k]['curve'] for k in ks], axis=0)
        r['mejor lam unico'] = (LAMS[int(curve.argmax())], float(curve.max()))
        r['techo: mejor lam de cada toma'] = float(np.mean([D[k]['best_E'] for k in ks]))
        res[g] = r
    byrole = {}
    for g, ks in groups.items():
        if g == 'los 13':
            continue
        for role in ('Z', 'X', 'Hub'):
            kk = [k for k in ks if ROLE[k] == role]
            if kk:
                c = np.mean([D[k]['curve'] for k in kk], axis=0)
                n0 = np.mean([D[k]['N0'] for k in kk])
                byrole[f'{g} / {role}'] = {'n': len(kk), 'N0': round(float(n0), 1), 'lam0': round(float(c[0]), 1), 'lam.5': round(float(c[5]), 1), 'lam1': round(float(c[10]), 1),
                                            'mejor': (LAMS[int(c.argmax())], round(float(c.max()), 1))}
    for g, r in res.items():
        print('---', g)
        for k, v in r.items():
            print(f'  {k:32} ' + (f'lam {v[0]}  E {v[1]:.1f}' if isinstance(v, tuple) else f'{v:.1f}'))
    print('--- por rol (media de las tomas): E de N0 / lam 0 / lam .5 / lam 1 y mejor lam unico del rol')
    for k, v in byrole.items():
        print(f"  {k:16} n={v['n']}  {v['N0']:5.1f} / {v['lam0']:5.1f} / {v['lam.5']:5.1f} / {v['lam1']:5.1f}   mejor lam {v['mejor'][0]} (E {v['mejor'][1]})")
    if a.out:
        json.dump({'roles': ROLE, 'politicas': POL, 'resumen': res, 'por_rol': byrole}, open(os.path.join(a.out, 'politicas_vs_jueces.json'), 'w'), indent=1, default=lambda o: list(o))


if __name__ == '__main__':
    main()
