#!/usr/bin/env python3
"""STAGE 3 · BASE CAMERA OF A GAME (go "Ejemplos base", [R] 2026-12-21): the TARGET camera of a game = the MEDIAN pitch and FOV of the narrow-band frames of lote_base.json (PR #199): serves, not corner, pitch_band_width <= 3 and fov_band_width <= 3.
Writes, per game, <out>/<game>/target.json (a shot-estimate in the shape tools/vista/loop.py reads with --target: only pitch and FOV carry a value; the frame size is the one of the borrowed judge, so the render panel matches)
and <out>/<game>/seleccion.json (the frames, their numbers and the 3 narrowest by pitch_band_width + fov_band_width). Numbers only; no pixels.
  python3 tools/vista/base_target.py --lote <lote_base.json> --out tools/ui/out/base_juegos"""
import os, sys, json, argparse
import numpy as np
BORROWED = {'oct2': dict(judge='OT2 nº 12', frame=(1322, 634)), 'dq3': dict(judge='Y10 (Dreamers\' Tower 3F)', frame=(1320, 740))}


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--lote', required=True); ap.add_argument('--out', required=True); a = ap.parse_args()
    R = json.load(open(a.lote))['rows']; S = [r for r in R if r['ok'] and r['serves'] and not r['corner'] and r['pitch_band_width'] <= 3 and r['fov_band_width'] <= 3]
    for g, b in BORROWED.items():
        s = [r for r in S if r['game'] == g]; p = float(np.median([r['pitch'] for r in s])); f = float(np.median([r['fov'] for r in s])); hp = 0.5 * float(np.median([r['pitch_band_width'] for r in s])); hf = 0.5 * float(np.median([r['fov_band_width'] for r in s]))
        nar = sorted(s, key=lambda r: r['pitch_band_width'] + r['fov_band_width'])
        sel = dict(game=g, n=len(s), median_pitch=p, median_fov=f, frames=[dict(file=r['file'], pitch=r['pitch'], fov=r['fov'], pitch_band_width=r['pitch_band_width'], fov_band_width=r['fov_band_width']) for r in nar], narrowest3=[r['file'] for r in nar[:3]],
                   criterion='serves and not corner and pitch_band_width <= 3 and fov_band_width <= 3 in lote_base.json; narrowest = smallest pitch_band_width + fov_band_width', borrowed_judge=b['judge'])
        tg = dict(about='target camera of %s: the median of the narrow-band frames of lote_base.json (derived numbers only)' % g, pitch=dict(value=p, sd=hp, main_branch=dict(p05=p - hp, p95=p + hp)), convergence=dict(value=f, sd=hf, main_branch=dict(p05=f - hf, p95=f + hf)),
                  stretch=dict(value=None), hero_size=dict(value=float('nan')), feet=dict(x=float('nan'), y=float('nan')), frame=dict(w=b['frame'][0], h=b['frame'][1]))
        os.makedirs(os.path.join(a.out, g), exist_ok=True); json.dump(tg, open(os.path.join(a.out, g, 'target.json'), 'w'), indent=1); json.dump(sel, open(os.path.join(a.out, g, 'seleccion.json'), 'w'), indent=1)
        print('%s: %d frames, median pitch %.4f, median FOV %.4f' % (g, len(s), p, f)); [print('   ', r['file'].split('/')[-1], '%.3f %.3f' % (r['pitch'], r['fov'])) for r in nar]
        print('   narrowest 3:', [os.path.basename(x) for x in sel['narrowest3']])


if __name__ == '__main__':
    main()
