#!/usr/bin/env python3
"""STAGE 3 · BASE CAMERA EXAMPLES (go stage3_base_juegos): renders the example `base_ot2` / `base_dq3` AS IT OPENS (the example's own `vista` field, no request override; render_y10.js with no `vista`), reads the render with the call of the batch estimator
(`estimar.estimate(img, None, boot, stretch=False)`, as tools/vista/lote_base.py of PR #199: no hero, no masks, no band, stretch off, boot 120) and reports pitch and FOV against the target (the median of the narrow-band frames of lote_base.json). Numbers only; the render goes to tools/ui/out/base_juegos/.
  python3 tools/vista/base_leer.py --out tools/ui/out/base_juegos [--boot 120]"""
import os, sys, json, argparse, time
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..')); sys.path.insert(0, HERE)
import cv2, loop as L, estimar as E, tabla as TB
GAMES = {'oct2': dict(example='base_ot2', viewport='1602x767'), 'dq3': dict(example='base_dq3', viewport='1600x873')}


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--out', required=True); ap.add_argument('--boot', type=int, default=120); a = ap.parse_args(); res = {}; t0 = time.time()
    for g, c in GAMES.items():
        srv = L.Server(c['viewport'], example=c['example']); png = os.path.join(a.out, 'render_%s.png' % g)
        try: rep = srv.shoot(None, png)
        finally: srv.close()
        r = E.estimate(cv2.imread(png, cv2.IMREAD_UNCHANGED), None, boot=a.boot, stretch=False); T = json.load(open(os.path.join(a.out, g, 'target.json')))
        res[g] = dict(example=c['example'], viewport=c['viewport'], panel=[rep['w'], rep['h']], render=png, read=dict(pitch=r['pitch']['value'], fov=r['convergence']['value'], pitch_band=list(TB.pick(r, 'pitch')[1]), fov_band=list(TB.pick(r, 'fov')[1])),
                      target=dict(pitch=T['pitch']['value'], fov=T['convergence']['value']), diff=dict(pitch=r['pitch']['value'] - T['pitch']['value'], fov=r['convergence']['value'] - T['convergence']['value']))
        print(g, res[g]['read'], res[g]['target'], res[g]['diff'])
    json.dump(res, open(os.path.join(a.out, 'lectura.json'), 'w'), indent=1); print('%.0f s' % (time.time() - t0))


if __name__ == '__main__':
    main()
