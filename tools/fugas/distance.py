#!/usr/bin/env python3
"""Camera distance of the DQ3 judge with the field of view (FOV) unknown, from 20 to 35 degrees.

1. Calibrate with 2-vanishing-point mocks: render the room with known pitch and FOV, measure with the same
   regression the lean of the verticals (degrees per H) and build the curve slope(FOV).
2. For each DQ3 shot with a measured lean (results of run.py), invert the curve: the FOV that supports it.
3. With hero height / frame height, the distance in H for each FOV: D = f / hero, f = 0.5 / tan(FOV/2).
4. Where the 1-vanishing-point model finds a horizon of its own (gain over parallel >= 5 points and inside the
   search limit), also the FOV that horizon implies: FOV = 2 atan(0.5 tan(theta) / |horizon|), principal point at the centre.
5. Joint solution: the pitch and FOV at which the horizon and the lean agree.

Usage: python3 tools/fugas/distance.py --results <folder with fugas_*.json> --out <folder> [--theta 27]
The judge pitch (~27 deg) comes from the decals seen whole in H24 and Y10 (depth/width 0.45-0.46, +-10 %); it is a
starting value and the joint solution shows how much it matters.
"""
import argparse, json, os, subprocess, sys, tempfile
import numpy as np, cv2

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import vp

K, PH = 26.0, 250.0
FOVS = [20, 22.5, 25, 27.5, 30, 32.5, 35]


def f_of_fov(fov):
    return 0.5 / np.tan(np.radians(fov) / 2)


def calibrate(theta, tmp):
    Ds = [f_of_fov(fv) * PH / K for fv in FOVS]
    subprocess.check_call([sys.executable, os.path.join(HERE, 'mocks', 'render_mocks.py'), '--out', tmp, '--theta', str(theta),
                           '--D', ','.join(f'{d:.4f}' for d in Ds)], stdout=subprocess.DEVNULL)
    slopes = []
    for fv, d in zip(FOVS, Ds):
        g = cv2.imread(os.path.join(tmp, f'mock_th{theta:g}_D{d:g}_objects.png'), 0)
        if g is None:  # the name uses D with %g
            g = cv2.imread(os.path.join(tmp, f'mock_th{theta:g}_D{float(f"{d:.4f}"):g}_objects.png'), 0)
        seg = vp.get_segments(g, minlen_frac=0.05)
        lean = vp.vertical_lean(seg, boot=50)  # same parameters as run.py
        slopes.append(lean['slope'] if lean else float('nan'))
    return slopes


def fov_from_slope(s, slopes):
    """FOV that slope s gives on the curve (monotonic: more FOV, more lean). None if it falls outside 20-35 deg."""
    sl = np.array(slopes)
    order = np.argsort(sl)  # most negative first
    x, y = sl[order], np.array(FOVS)[order]
    if s < x.min() - 1e-9 or s > x.max() + 1e-9:
        return None
    return float(np.interp(s, x, y))


def slope_model(cal, th, fov):
    """Slope (deg/H) the mock gives at pitch th and FOV fov: interpolates the curve of each pitch and fits a parabola across pitches."""
    ths = sorted(cal)
    vals = [np.interp(fov, FOVS, cal[t]) for t in ths]
    return float(np.polyval(np.polyfit(ths, vals, 2), th))


def joint_solution(cal, s, yh):
    """Pitch and FOV that satisfy both tests at once: the horizon of the depth lines falls at yh (H, negative, principal
    point at the centre: yh = -f tan(pitch)) and the verticals lean s degrees per H.
    Returns (pitch, FOV) or None if there is no crossing between 18 and 34 deg of pitch, or the FOV is outside 20-35 deg."""
    ths = np.arange(18.0, 34.001, 0.05)
    fv = np.degrees(2 * np.arctan(0.5 * np.tan(np.radians(ths)) / abs(yh)))
    ok = (fv >= FOVS[0]) & (fv <= FOVS[-1])
    d = np.array([slope_model(cal, t, f) - s if o else np.nan for t, f, o in zip(ths, fv, ok)])
    for i in range(len(ths) - 1):
        if np.isfinite(d[i]) and np.isfinite(d[i + 1]) and d[i] * d[i + 1] <= 0:
            w = d[i] / (d[i] - d[i + 1]) if d[i] != d[i + 1] else 0
            return float(ths[i] + w * (ths[i + 1] - ths[i])), float(fv[i] + w * (fv[i + 1] - fv[i]))
    return None


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--results', required=True)
    ap.add_argument('--out', required=True)
    ap.add_argument('--theta', type=float, default=27.0)
    a = ap.parse_args()
    sys.path.insert(0, HERE)
    from sets import SETS
    R = {}
    for fn in os.listdir(a.results):
        if fn.startswith('fugas_') and fn.endswith('.json'):
            R[fn[6:-5]] = json.load(open(os.path.join(a.results, fn)))
    cal = {}
    with tempfile.TemporaryDirectory() as tmp:
        for th in (a.theta - 3, a.theta, a.theta + 3):
            cal[th] = calibrate(th, tmp)
    out = dict(theta=a.theta, fovs=FOVS, calib={f'{k:g}': v for k, v in cal.items()},
               theory={f'{k:g}': [-57.3 * np.tan(np.radians(k)) / f_of_fov(fv) for fv in FOVS] for k in cal}, shots={})
    rows = []
    for sname in ('dq3_3f', 'dq3_najimi', 'dq3_throne'):
        for name, r in R.get(sname, {}).items():
            vl = r.get('vlean')
            row = dict(set=sname, name=name, hero=SETS[sname][name].get('hero'))
            if vl and vl['slope'] < 0:
                row['slope'] = [vl['slope'], vl['lo'], vl['hi']]
                for th in cal:
                    # more FOV = more lean (more negative slope): [hi, slope, lo] gives [min FOV, central, max FOV]
                    row[f'fov_th{th:g}'] = [fov_from_slope(vl['hi'], cal[th]), fov_from_slope(vl['slope'], cal[th]), fov_from_slope(vl['lo'], cal[th])]
            elif vl:
                row['slope'] = [vl['slope'], vl['lo'], vl['hi']]
                row['nota'] = 'signo contrario: no sostiene un FOV'
            g = r['groups']['all']
            gain = g['fits']['N1']['E'] - g['fits']['N0']['E']
            py = g['fits']['N1']['py']
            if gain >= 0.05 and abs(py) < 3.9 and py < 0:
                row['horizonte'] = py
                row['fov_horizonte'] = float(np.degrees(2 * np.arctan(0.5 * np.tan(np.radians(a.theta)) / abs(py))))
            if row['hero']:
                row['D_H'] = {str(fv): float(f_of_fov(fv) / row['hero']) for fv in (20, 25, 30, 35)}
            rows.append(row)
    out['shots'] = rows
    # own horizon: used only where the 1-vanishing-point model finds one (gain >= 5 points and inside the limit);
    # per set, the median horizon of its shots is assumed to be the one camera of that set
    joint = {}
    for sname in ('dq3_3f', 'dq3_najimi', 'dq3_throne'):
        hs = [(r['name'], r['horizonte']) for r in rows if r['set'] == sname and r.get('horizonte') is not None]
        if not hs:
            continue
        yh = float(np.median([h for _, h in hs]))
        j = dict(horizonte=yh, de=[n for n, _ in hs], tomas={})
        for r in rows:
            if r['set'] != sname or 'slope' not in r or r['slope'][0] >= 0:
                continue
            s_, lo, hi = r['slope']
            e = {}
            for tag, sv in (('pendiente', s_), ('ic_debil', hi), ('ic_fuerte', lo)):
                sol = joint_solution(cal, sv, yh) if sv < 0 else None
                e[tag] = None if sol is None else dict(pitch=sol[0], fov=sol[1],
                                                       D_H=(float(f_of_fov(sol[1]) / r['hero']) if r.get('hero') else None))
            j['tomas'][r['name']] = e
        joint[sname] = j
    out['joint'] = joint
    os.makedirs(a.out, exist_ok=True)
    json.dump(out, open(os.path.join(a.out, 'distancia_juez.json'), 'w'), indent=1, ensure_ascii=False)
    # console summary
    print('FOV            ' + ' '.join(f'{fv:6.1f}' for fv in FOVS))
    for th in cal:
        print(f'mock th={th:g}   ' + ' '.join(f'{s:6.1f}' for s in cal[th]) + '  (°/H medidos)')
    for th in cal:
        print(f'teoría th={th:g} ' + ' '.join(f'{s:6.1f}' for s in out['theory'][f'{th:g}']))
    for r in rows:
        print(r)
    if 'joint' in out:
        print('JOINT', json.dumps(out['joint'], indent=1))


if __name__ == '__main__':
    main()
