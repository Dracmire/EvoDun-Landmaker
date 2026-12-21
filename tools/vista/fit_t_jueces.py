#!/usr/bin/env python3
"""STAGE 3 · T FIT AGAINST THE JUDGES (go stage3_t_jueces), step 3: for each judge (Y10 3F, OT2 no. 12) fit the pipeline parameters (pitch, sigma_eff, theta_eff + the hero / feet framing of the example) so that the estimator
reads the judge's six numbers (the shot.json of its read: tabla.json 'judge' column) in the render of the NEUTRAL room (example `y10_t_remake`), with tools/vista/loop.py --mode T. Runs, per judge:
  - FREE fit, normalizer identity, from the three starts of tools/vista/synth_t.py;
  - FREE fit, normalizer cavalier (the other discrete normalizer of the maqueta), from S1;
  - the SWEEP of the family of equivalent solutions: pitch held at each value of PHIS, the rest fitted (from S1 with the pitch replaced).
Everything is written to --out/<judge>/<tag>/ (loop.json, logs). Nothing is selected by hand: the table is made from those files by tools/vista/tabla_t.py.
  NODE_PATH=$(npm root -g) python3 tools/vista/fit_t_jueces.py --out tools/ui/out/t_jueces [--judge y10|ot2] [--only free,cav,sweep]"""
import argparse, json, os, subprocess, sys, time
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
JUDGES = {'y10': dict(toma='tools/vista/tomas/juez_3f_Y10.json', shot='none.png', viewport='1600x873'),
          'ot2': dict(toma='tools/vista/tomas/juez_OT2_12.json', shot='docs/crystallizers/03-stage/refs/oct2/oct2_12_venetian_plaza_stairs_to_water.png', viewport='1602x767')}
STARTS = {'S1': (25.0, 1.0, 25.0), 'S2': (35.0, 1.6, 8.0), 'S3': (18.0, 0.6, 45.0)}
HERO = (0.097, 0.5, 0.5435)
PHIS = [15.0, 20.0, 25.0, 35.0, 45.0]


def run(a, j, tag, base, start, fix=''):
    d = os.path.join(a.out, j, tag); os.makedirs(d, exist_ok=True)
    if os.path.exists(os.path.join(d, 'loop.json')): print(j, tag, 'done already', flush=True); return
    J = JUDGES[j]; json.dump([start[0], start[1], start[2], HERO[0], HERO[1], HERO[2]], open(os.path.join(d, 'start.json'), 'w'))
    cmd = [sys.executable, os.path.join(HERE, 'loop.py'), '--mode', 'T', '--base', base, '--shot', J['shot'], '--toma', J['toma'], '--target', os.path.join(a.out, j, 'shot.json'), '--start', os.path.join(d, 'start.json'),
           '--out', d, '--maxit', str(a.maxit), '--boot', str(a.boot), '--pitch-min', '15', '--viewport', J['viewport']] + (['--fix', fix] if fix else [])
    t0 = time.time(); r = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True); open(os.path.join(d, 'loop.log'), 'w').write(r.stdout + r.stderr)
    print(j, tag, 'rc', r.returncode, '%.0fs' % (time.time() - t0), (r.stdout.strip().splitlines() or [''])[-1][:160], flush=True)


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--out', required=True); ap.add_argument('--judge', default='y10,ot2'); ap.add_argument('--only', default='free,cav,sweep'); ap.add_argument('--maxit', type=int, default=12); ap.add_argument('--boot', type=int, default=60)
    a = ap.parse_args()
    for j in a.judge.split(','):
        for part in a.only.split(','):
            if part == 'free':
                for sn, st in STARTS.items(): run(a, j, 'free_identity_' + sn, 'identity', st)
            elif part == 'cav': run(a, j, 'free_cavalier_S1', 'cavalier', STARTS['S1'])
            elif part == 'sweep':
                for phi in PHIS: run(a, j, 'sweep_identity_phi%g' % phi, 'identity', (phi, 1.0, 25.0), 'pitch=%g' % phi)


if __name__ == '__main__':
    main()
