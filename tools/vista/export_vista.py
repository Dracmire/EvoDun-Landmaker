"""Writes data/vista_y10_remake.json (the six numbers of the camera, derived by us: no third-party image) from a loop run.
  python3 tools/vista/export_vista.py [--loop tools/ui/out/vista_juez_y10/loop3] [--out data/vista_y10_remake.json]"""
import os, sys, json, argparse
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..')); sys.path.insert(0, HERE)
import tabla as TB
ap = argparse.ArgumentParser(); ap.add_argument('--loop', default=os.path.join(ROOT, 'tools/ui/out/vista_juez_y10/loop3')); ap.add_argument('--out', default=os.path.join(ROOT, 'data/vista_y10_remake.json')); a = ap.parse_args()
L = json.load(open(os.path.join(a.loop, 'loop.json'))); J = json.load(open(os.path.join(a.loop, 'shot.json'))); T = TB.build(a.loop); r8 = lambda x: round(x, 8); v = L['final']['vista']; names = L['names']
vista = dict(pitch=r8(v['pitch']), persK=r8(v['persK']), zScale=r8(v['zScale']), heroFrac=r8(v['heroFrac']), heroScreen=[r8(v['heroScreen'][0]), r8(v['heroScreen'][1])], tex=v['tex'])
out = dict(
    about="Camera of the Y10 view of the remake: six numbers ESTIMATED from a judge shot (tools/vista/estimar.py) and applied to our Y10 by the closed loop (tools/vista/loop.py). Derived numbers only: no third-party image is stored here.",
    shot=dict(id='juez_3f_Y10', room='Y10', frame_px=[1323, 742], cropped_px=[J['frame']['w'], J['frame']['h']], six={n: L['targets'][i] for i, n in enumerate(names)},
              bands_p05_p95={r['id']: r['judge_band'] for r in T['rows']}, bands_main_branch=T['bands_main_branch']['judge'], n_boot=T['boot']['judge'], n_corner_resamples=T['corner']['judge'],
              lean_deg_at_edge=dict(derived=J['lean']['pred'], derived_sd=J['lean']['pred_sd'], measured=J['lean']['value'], measured_lo=J['lean']['lo'], measured_hi=J['lean']['hi'], n=J['lean']['n'], note='coupled to pitch and FOV for a centred pinhole: not a free number'),
              free_principal_point=J['free_py'], manual=dict(hero_box_px='tools/vista/tomas/juez_3f_Y10.json', declared='the only manual annotation: the box of the party leader (hero) in the shot')),
    method=dict(estimator='tools/vista/estimar.py', loop='tools/vista/loop.py (Levenberg-Marquardt, no hand; residual weights = %s)' % L.get('scales_rule'), render_panel_px=T['panel'], hero_box='bbox of the sprite pixels of the render',
                units=dict(pitch='deg', fov='deg vertical', stretch='ground depth stretch (view.zScale of the viewer renders it)', hero_size='hero height / frame height', feet='fractions of the frame')),
    final_loop=dict(six={r['id']: r['render'] for r in T['rows']}, error={r['id']: r['closure']['error'] for r in T['rows']}, evals=L['evals'], iterations=L['nit'], seconds=L['seconds'], note='the six numbers of the PNG of the final render re-read with the estimator (boot %d)' % T['boot']['render']),
    initial=dict(six={n: L['initial']['six'][i] for i, n in enumerate(names)}), vista=vista)
json.dump(out, open(a.out, 'w'), indent=1); print(json.dumps(vista))
