#!/usr/bin/env python3
"""STAGE 3 · T FIT AGAINST THE JUDGES (go stage3_t_jueces), step 2: the SYNTHETIC recovery.

The neutral room Y10 (example `y10_t_remake`, T ON, the medallion of the estimator) is rendered through the T pipeline (Cam 6 + E.xf.cam, normalizer `identity`) with a KNOWN (pitch, sigma_eff, theta_eff);
the estimator reads the six numbers of that render (a full read, bootstrap included: it is the target, the way a judge's shot is read); then tools/vista/loop.py --mode T (the same weighted residuals, the same
Levenberg-Marquardt) fits from several starts and the recovered parameters are compared with the known ones. Reported: the parameters, the six numbers, and the vanishing points of the effective camera ortho(pitch) o T_k
(tools/fugas/coord_tk.py), which are what the numbers constrain. Nothing is tuned: the known values, the starts and the options are written here.

  NODE_PATH=$(npm root -g) python3 tools/vista/synth_t.py --out tools/ui/out/t_jueces/synth [--only K1] [--maxit 12]
"""
import argparse, json, os, subprocess, sys, time
import numpy as np, cv2
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(ROOT, 'tools', 'fugas'))
import loop as L
import coord_tk as CK

KNOWN = {'K1': (25.0, 0.9, 27.5), 'K2': (25.0, 1.6, 15.0), 'K3': (25.0, 1.2, 40.0)}      # (pitch, sigma_eff, theta_eff): K1 = the fitted Y10 of tools/fugas, K2 = X0, K3 = a steeper tilt (written before running)
STARTS = {'S1': (25.0, 1.0, 25.0), 'S2': (35.0, 1.6, 8.0), 'S3': (18.0, 0.6, 45.0)}          # three starts: Cam 6 itself, farther / flatter, nearer / steeper
HERO = (0.097, 0.5, 0.5435)


def vp_of(pitch, sigma, theta):
    return CK.vps_of(sigma, theta, pitch)


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--out', required=True); ap.add_argument('--only', default=''); ap.add_argument('--maxit', type=int, default=12); ap.add_argument('--boot', type=int, default=60)
    ap.add_argument('--viewport', default='1600x873'); ap.add_argument('--base', default='identity')
    a = ap.parse_args(); os.makedirs(a.out, exist_ok=True); rows = []; t00 = time.time()
    for kn, (kp, ks, kt) in KNOWN.items():
        if a.only and kn not in a.only.split(','): continue
        d = os.path.join(a.out, kn); os.makedirs(d, exist_ok=True)
        srv = L.Server(a.viewport, example='y10_t_remake'); png = os.path.join(d, 'known.png')
        rep = srv.shoot(dict(sigma=ks, theta=kt, pitch=kp, base=a.base, heroFrac=HERO[0], heroScreen=[HERO[1], HERO[2]]), png, 'xf'); srv.close()
        est = L.read_est(png, L.hbox(rep), 120); json.dump(est, open(os.path.join(d, 'shot.json'), 'w'), indent=1)
        json.dump(dict(known=dict(pitch=kp, sigma=ks, theta=kt), six=L.six(est).tolist(), vps=vp_of(kp, ks, kt)), open(os.path.join(d, 'truth.json'), 'w'), indent=1)
        print(kn, 'known', (kp, ks, kt), 'six', np.round(L.six(est), 4).tolist(), flush=True)
        for sn, st in STARTS.items():
            o = os.path.join(d, sn); os.makedirs(o, exist_ok=True)
            x0 = [st[0], st[1], st[2], HERO[0], HERO[1], HERO[2]]; json.dump(x0, open(os.path.join(o, 'start.json'), 'w'))
            cmd = [sys.executable, os.path.join(HERE, 'loop.py'), '--mode', 'T', '--base', a.base, '--shot', 'none.png', '--toma', os.path.join(HERE, 'tomas', 'juez_3f_Y10.json'), '--target', os.path.join(d, 'shot.json'),
                   '--start', os.path.join(o, 'start.json'), '--out', o, '--maxit', str(a.maxit), '--boot', str(a.boot), '--pitch-min', '15', '--viewport', a.viewport]
            t0 = time.time(); r = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True); open(os.path.join(o, 'loop.log'), 'w').write(r.stdout + r.stderr)
            if r.returncode: print(kn, sn, 'FAILED', r.stderr[-400:]); continue
            lj = json.load(open(os.path.join(o, 'loop.json'))); xb = lj['final']['x']; vb = vp_of(xb[0], xb[1], xb[2]); cost = float(sum(((np.array(lj['final']['six']) - np.array(lj['targets'])) / np.array(lj['scales'])) ** 2))
            row = dict(known=kn, start=sn, known_x=[kp, ks, kt], start_x=list(st), final_x=xb[:3], hero_feet=xb[3:], vps_known=vp_of(kp, ks, kt), vps_final=vb, six_final=lj['final']['six'], six_known=lj['targets'], cost=cost, evals=lj['evals'], nit=lj['nit'], seconds=time.time() - t0)
            rows.append(row); json.dump(rows, open(os.path.join(a.out, 'synth_rows.json'), 'w'), indent=1)
            print(kn, sn, 'start', st, '-> final', np.round(xb[:3], 3).tolist(), 'known', (kp, ks, kt), 'cost %.3f' % cost, 'evals', lj['evals'], '%.0fs' % (time.time() - t0), flush=True)
    print('total %.0fs' % (time.time() - t00))


if __name__ == '__main__':
    main()
