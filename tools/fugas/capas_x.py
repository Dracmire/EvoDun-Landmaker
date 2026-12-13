#!/usr/bin/env python3
"""X rooms of the 5F maqueta: floor only (floor, stairs, height changes) and props only (pillars, walls), 0 / 1 / 2 vanishing points,
camera pitch 20, 25, 30, 35 degrees.

The judge side only (DQ3 3F shots of the rooms X0, X3 and X5; the file juez_3f_X4.png is in fact room X5), the ruler is the
one of tools/fugas/matrix.py (E of vp.py, tolerance 2.5 degrees, hand-drawn floor polygons of sets.py split the layers):
  floor = segments with >= 60 % of their length inside the floor polygons, props = every other segment (the UI and sprite masks are out).
Fixed cameras, nothing fitted: f = D * HERO. D is the one of Cam 6 of the viewer (FOV 30, 19.24 H) and, as a check, 23 H (peak of the global matrix).
N1 has the same f and the same horizon as N2 (lens shift -f tan(pitch)).

    python3 tools/fugas/capas_x.py --refs <refs> --judge <juez folder> --out <folder for the json>
"""
import argparse, json, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import matrix as MX

ROOMS = [('X0', 'dq3_X0'), ('X3', 'dq3_X3'), ('X5', 'dq3_X4')]
PITCHES = [20.0, 25.0, 30.0, 35.0]
F6 = 0.5 / np.tan(np.radians(15.0))
D6 = F6 / MX.HERO
DS = [('Cam6', D6), ('D23', 23.0)]
EPS = MX.EPS
LAYERS = ('all', 'floor', 'obj')


def pick(E, eps=EPS):
    v = sorted(E.items(), key=lambda kv: -kv[1])
    return v[0][0] if v[0][1] - v[1][1] >= eps else 'empate'


def sheets(refs, judge, shots, out):
    """One image per room: the shot with the floor polygons tinted and its segments, floor ones cyan, props ones orange."""
    import cv2
    import run as R
    from sets import SETS
    os.makedirs(out, exist_ok=True)
    for nm, shot in ROOMS:
        entry = SETS['dq3_3f'][shot]
        crop, gray, _ = R.load(entry, refs, judge)
        seg_all, seg_obj, seg_floor = shots[shot]
        x0, y0 = entry['crop'][:2]
        dark = (crop * 0.55).astype(np.uint8)
        fm = np.zeros(dark.shape[:2], np.uint8)
        for fp in entry['floors']:
            cv2.fillPoly(fm, [np.array(R.shift(fp, x0, y0), np.int32)], 1)
        dark[fm > 0] = (dark[fm > 0] * 0.75 + np.array([90, 70, 0]) * 0.25).astype(np.uint8)
        for sg, col in ((seg_obj, (40, 150, 255)), (seg_floor, (255, 220, 40))):
            for q in sg['px']:
                cv2.line(dark, (int(q[0]), int(q[1])), (int(q[2]), int(q[3])), col, 2, cv2.LINE_AA)
        h, w = dark.shape[:2]
        o = cv2.resize(dark, (1100, int(h * 1100 / w)), interpolation=cv2.INTER_AREA)
        L = {l: (len(sg['w']), sg['w'].sum() / seg_all['w'].sum() * 100) for l, sg in (('piso', seg_floor), ('props', seg_obj))}
        cv2.putText(o, f"{nm}: piso {L['piso'][0]} seg ({L['piso'][1]:.0f} % del largo, cian)   props {L['props'][0]} seg ({L['props'][1]:.0f} %, naranja)", (8, 20),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.55, (255, 255, 255), 1, cv2.LINE_AA)
        cv2.imwrite(os.path.join(out, f'capas_{nm}.jpg'), o, [cv2.IMWRITE_JPEG_QUALITY, 88])


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--refs', default=os.path.join(HERE, '..', '..', 'docs', 'crystallizers', '03-stage', 'refs'))
    ap.add_argument('--judge', default=None)
    ap.add_argument('--out', default=None)
    ap.add_argument('--sheet', default=None, help='folder for the layer sheets (they contain judge frames: keep them out of the repo)')
    a = ap.parse_args()
    judge = a.judge or os.path.join(a.refs, 'dq3', 'remake', 'dreamers_tower_3f_juez')
    shots = MX.load_shots([s for _, s in ROOMS], a.refs, judge)
    res = {'pitches': PITCHES, 'D': {k: round(float(v), 2) for k, v in DS}, 'eps_pp': EPS * 100, 'rooms': {}}
    for nm, shot in ROOMS:
        seg_all, seg_obj, seg_floor = shots[shot]
        segs = {'all': seg_all, 'floor': seg_floor, 'obj': seg_obj}
        R = {'layers': {l: {'n': int(len(s['w'])), 'len': round(float(s['w'].sum()), 2)} for l, s in segs.items()}, 'cells': {}, 'grid': {}}
        for dk, D in DS:
            for p in PITCHES:
                th, f = np.array([p]), np.array([D * MX.HERO])
                row = {}
                for l, s in segs.items():
                    e = MX.layer_E(s, th, f)
                    E = {m: round(float(e[m][0]) * 100, 1) for m in MX.MODELS}
                    row[l] = dict(E, winner=pick({m: E[m] / 100 for m in MX.MODELS}))
                R['cells'][f'{dk}_{p:g}'] = row
        # whole grid (pitch 20-35 step 0.5, D 14-40 step 0.5): who decides each cell, per layer
        th, d, f = MX.cells()
        for l, s in segs.items():
            e = MX.layer_E(s, th, f)
            A = np.stack([e[m] for m in MX.MODELS])
            srt = np.sort(A, 0)
            dec = (srt[-1] - srt[-2]) >= EPS
            bw = A.argmax(0)
            n12 = e['N1'] - e['N2']
            R['grid'][l] = {'cells': int(A.shape[1]), **{m: int(((bw == k) & dec).sum()) for k, m in enumerate(MX.MODELS)}, 'empate': int((~dec).sum()),
                            'N1_minus_N2_max_pp': round(float(n12.max()) * 100, 1), 'N1_ge_N2_cells': int((n12 > 0).sum()),
                            'N2_best': round(float(e['N2'].max()) * 100, 1), 'N1_best': round(float(e['N1'].max()) * 100, 1)}
        R['best_over_D'] = {}
        for l, sg in segs.items():
            e = MX.layer_E(sg, th, f)
            R['best_over_D'][l] = {}
            for p in PITCHES:
                m = th == p
                R['best_over_D'][l][f'{p:g}'] = {mm: [round(float(e[mm][m].max()) * 100, 1), float(d[m][e[mm][m].argmax()])] for mm in MX.MODELS}
        res['rooms'][nm] = R
    # pooled (length weighted within a layer)
    pooled = {}
    for dk, _ in DS:
        for p in PITCHES:
            row = {}
            for l in LAYERS:
                w = np.array([res['rooms'][n]['layers'][l]['len'] for n, _ in ROOMS])
                row[l] = {m: round(float(sum(w[i] * res['rooms'][n]['cells'][f'{dk}_{p:g}'][l][m] for i, (n, _) in enumerate(ROOMS)) / w.sum()), 1) for m in MX.MODELS}
            pooled[f'{dk}_{p:g}'] = row
    res['pooled'] = pooled
    # pooled over the three rooms on the whole grid: best D at every pitch, per layer (length weighted)
    th, d, f = MX.cells()
    pb = {}
    for l in LAYERS:
        w = np.array([res['rooms'][n]['layers'][l]['len'] for n, _ in ROOMS])
        Es = [MX.layer_E({'all': shots[sh][0], 'floor': shots[sh][2], 'obj': shots[sh][1]}[l], th, f) for _, sh in ROOMS]
        P = {m: sum(w[i] * Es[i][m] for i in range(len(ROOMS))) / w.sum() for m in MX.MODELS}
        pb[l] = {}
        for p in PITCHES:
            m = th == p
            pb[l][f'{p:g}'] = {mm: [round(float(P[mm][m].max()) * 100, 1), float(d[m][P[mm][m].argmax()])] for mm in MX.MODELS}
    res['pooled_best_over_D'] = pb
    if a.sheet:
        sheets(a.refs, judge, shots, a.sheet)
    if a.out:
        os.makedirs(a.out, exist_ok=True)
        json.dump(res, open(os.path.join(a.out, 'capas_x_por_angulo.json'), 'w'), ensure_ascii=False, indent=1)
    return res


if __name__ == '__main__':
    r = main()
    for nm, R in r['rooms'].items():
        print(nm, {l: (v['n'], v['len']) for l, v in R['layers'].items()})
        for dk in ('Cam6', 'D23'):
            for l in ('floor', 'obj'):
                print(' ', dk, l, ' | '.join(f"{p:g}: " + '/'.join(str(R['cells'][f'{dk}_{p:g}'][l][m]) for m in MX.MODELS) + ' ' + R['cells'][f'{dk}_{p:g}'][l]['winner'] for p in PITCHES))
        for l in LAYERS:
            print('  grid', l, R['grid'][l])
