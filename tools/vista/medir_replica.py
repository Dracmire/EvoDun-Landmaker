#!/usr/bin/env python3
"""STAGE 3 · RÉPLICA (go stage3_vista_replica): measures a replica render against its judge's shot, in numbers and in pixels, and draws the two sheets (side by side, overlay). NO threshold, NO verdict: it only measures.
Inputs: the closed loop of the replica (tools/vista/loop.py ran on the replica scene: loop.json holds the six numbers of the shot and the six that the estimator reads on the replica render, render_final.json its full read), the judge's frame, the toma
(the hero box), the scene file (the polygons that carry a `tag`), and the camera the VIEWER reports for the loop's final vista (tools/vista/escena_cam.py asks the render server).
Pixels are in the coordinates of the estimator's crop of the judge's frame (= the render panel). What is measured:
  - the six numbers (pitch, convergence, vertical lean, hero size, feet, depth stretch) of the judge vs the replica (both read by the SAME estimator, tools/vista/estimar.py);
  - where the HERO falls (box, feet) in the judge (the toma's box: the one manual datum) and in the replica (the pixels of the sprite the renderer drew);
  - the MAIN DOOR: the judge's box is a manual annotation (+-2 px), the replica's is the projection of the tagged polygon through the viewer's own camera; `N/A` when the scene has no door;
  - the GROUND HORIZON: the row where the ground plane vanishes, from the estimator's (pitch, FOV) of the judge and of the replica (a centred pinhole: row = h/2 - (h/2) tan(pitch) / tan(FOV/2)), and, for the replica only, the true one of the viewer's camera
    (row = h/2 - sc * D * tan(pitch)). It lies above the frame in both shots: the value is printed anyway (negative = above the top edge).
  python3 tools/vista/medir_replica.py --name ot2_12 --judge <png> --crop 5 6 --toma <json> --loop <dir> --scene data/escena_ot2_12.json --example replica_ot2_12 --room OT2_12 --viewport 1602x767 --out <dir> [--door-judge x0,y0,x1,y1]"""
import argparse, json, math, os, sys
import cv2, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import escena_cam as C


def horizon_row(pitch, fov, h): return h / 2 - (h / 2) * math.tan(math.radians(pitch)) / math.tan(math.radians(fov) / 2)


def tag_box(scene, tag, cam):
    pts = []
    for s in scene['solids']:
        if s.get('tag') != tag: continue
        at = s['at'] + (s.get('dir', 1)) * s.get('off', 0)
        for u, z in s['pts']:
            x, y = (u, at) if s['axis'] == 'y' else (at, u)
            pts.append(cam.proj(x, y, z))
    if not pts: return None
    xs, ys = [p[0] for p in pts], [p[1] for p in pts]; return [min(xs), min(ys), max(xs), max(ys)]


def draw_box(im, b, col, label=None):
    cv2.rectangle(im, (int(round(b[0])), int(round(b[1]))), (int(round(b[2])), int(round(b[3]))), col, 2)
    if label: cv2.putText(im, label, (int(b[0]), max(12, int(b[1]) - 4)), cv2.FONT_HERSHEY_SIMPLEX, 0.5, col, 1, cv2.LINE_AA)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--name', required=True); ap.add_argument('--judge', required=True); ap.add_argument('--crop', type=int, nargs=2, required=True); ap.add_argument('--toma', required=True)
    ap.add_argument('--loop', required=True); ap.add_argument('--scene', required=True); ap.add_argument('--example', required=True); ap.add_argument('--room', required=True); ap.add_argument('--viewport', required=True)
    ap.add_argument('--out', required=True); ap.add_argument('--door-judge', default=None, help='the judge\'s main door box in the FULL image px (manual annotation); absent = the scene has no door (N/A)')
    ap.add_argument('--door-tag', default='door_main'); ap.add_argument('--ref', default=None, help='the scene has no door: a tag to report instead (e.g. tower_base) with --ref-judge')
    ap.add_argument('--ref-judge', default=None)
    a = ap.parse_args(); os.makedirs(a.out, exist_ok=True)
    L = json.load(open(os.path.join(a.loop, 'loop.json'))); toma = json.load(open(a.toma)); scene = json.load(open(a.scene))
    sj = json.load(open(os.path.join(a.loop, 'shot.json'))) if os.path.exists(os.path.join(a.loop, 'shot.json')) else L['shot']; rj = json.load(open(os.path.join(a.loop, 'render_final.json')))
    vista = dict(L['final']['vista']); vista.pop('tex', None)
    r = C.cam_of(vista, a.example, a.room, a.viewport); cam = C.Cam(r['cam']); W, H = r['cam']['w'], r['cam']['h']
    cx, cy = a.crop
    jim = cv2.imread(a.judge, cv2.IMREAD_UNCHANGED)[:, :, :3]; jc = jim[cy:cy + H, cx:cx + W]; rim = cv2.imread(os.path.join(a.loop, 'render_final.png'))[:, :, :3]
    assert jc.shape == rim.shape, (jc.shape, rim.shape)
    out = dict(name=a.name, panel=[W, H], crop_origin=[cx, cy])
    # ---- six numbers
    names = ['pitch (deg)', 'convergence (vertical FOV, deg)', 'depth stretch', 'hero size (of the frame height)', 'feet x (of the frame)', 'feet y (of the frame)']
    out['six'] = {n: dict(judge=float(t), replica=float(m), diff=float(m - t)) for n, t, m in zip(names, L['targets'], L['final']['six'])}
    out['lean_deg_at_edge'] = dict(judge=sj['lean']['value'], replica=rj['lean']['value'], judge_ci=[sj['lean']['lo'], sj['lean']['hi']], replica_ci=[rj['lean']['lo'], rj['lean']['hi']], diff=None if rj['lean']['value'] is None or sj['lean']['value'] is None else rj['lean']['value'] - sj['lean']['value'])
    def stretch_where(e): el = e['stretch'].get('ellipse'); return None if not el else dict(cx_px=el['cx_px'], cy_px=el['cy_px'], a_px=el['a_px'], b_px=el['b_px'])
    out['stretch_ellipse'] = dict(judge=stretch_where(sj), replica=stretch_where(rj), note='the floor ellipse each stretch was measured on (px of the panel): the two are not necessarily the same object')
    # ---- hero
    hb = toma['hero_box_px']; hj = [hb[0] - cx, hb[1] - cy, hb[2] - cx, hb[3] - cy]; sp = r['sprite']['box']
    box = lambda b: dict(box=[round(q, 2) for q in b], centre=[round((b[0] + b[2]) / 2, 2), round((b[1] + b[3]) / 2, 2)], feet=[round((b[0] + b[2]) / 2, 2), round(b[3], 2)], w=round(b[2] - b[0], 2), h=round(b[3] - b[1], 2))
    out['hero'] = dict(judge=box(hj), replica=box(sp)); out['hero']['diff_feet_px'] = [round(out['hero']['replica']['feet'][i] - out['hero']['judge']['feet'][i], 2) for i in (0, 1)]
    out['hero']['rule'] = 'judge: the toma box (one manual datum, +-2 px); replica: bbox of the pixels of the sprite the renderer drew (alpha >= 128)'
    # ---- main door
    door = dict(judge=None, replica=None, diff_px=None, note='')
    if a.door_judge:
        d = [float(q) for q in a.door_judge.split(',')]; dj = [d[0] - cx, d[1] - cy, d[2] - cx, d[3] - cy]; dr = tag_box(scene, a.door_tag, cam)
        door.update(judge=box(dj), replica=box(dr) if dr else None, note='judge: manual annotation of the arch frame + leaf (+-2 px); replica: the tagged polygon projected through the viewer\'s camera (exact)')
        if dr: door['diff_px'] = dict(top_left=[round(dr[0] - dj[0], 2), round(dr[1] - dj[1], 2)], bottom_right=[round(dr[2] - dj[2], 2), round(dr[3] - dj[3], 2)], base_centre=[round((dr[0] + dr[2]) / 2 - (dj[0] + dj[2]) / 2, 2), round(dr[3] - dj[3], 2)])
    else: door['note'] = 'N/A: this shot has no door (an open terrace)'
    out['door'] = door
    # ---- horizon of the ground
    hz = dict(judge_estimated=horizon_row(L['targets'][0], L['targets'][1], H), replica_estimated=horizon_row(L['final']['six'][0], L['final']['six'][1], H),
              replica_true=H / 2 - r['cam']['sc'] * r['cam']['D'] * math.tan(math.radians(r['cam']['pitch'])))
    hz['diff_estimated_px'] = hz['replica_estimated'] - hz['judge_estimated']; hz['note'] = 'row (px from the top of the panel) where the ground plane vanishes; negative = above the frame; judge and replica read by the same estimator (centred pinhole)'
    out['horizon'] = hz
    # ---- sheets (only in the out dir: the judge's frame is third-party)
    jv, rv = jc.copy(), rim.copy()
    for im, col in ((jv, (0, 0, 255)), (rv, (0, 0, 255))): draw_box(im, hj, (0, 0, 255), 'hero judge')
    draw_box(jv, hj, (0, 0, 255), 'hero judge'); draw_box(rv, sp, (255, 200, 0), 'hero replica'); draw_box(rv, hj, (0, 0, 255))
    if door['judge']:
        draw_box(jv, door['judge']['box'], (0, 200, 0), 'door judge'); draw_box(rv, door['judge']['box'], (0, 200, 0)); draw_box(rv, door['replica']['box'], (255, 0, 255), 'door replica')
    for im, y, col in ((jv, hz['judge_estimated'], (0, 255, 255)), (rv, hz['judge_estimated'], (0, 255, 255)), (rv, hz['replica_estimated'], (255, 255, 0))):
        if 0 <= y < H: cv2.line(im, (0, int(y)), (W, int(y)), col, 1)
    cv2.imwrite(os.path.join(a.out, 'hoja_lado_a_lado.png'), np.hstack([jv, np.full((H, 8, 3), 255, np.uint8), rv]))
    ov = cv2.addWeighted(jc, 0.5, rim, 0.5, 0); draw_box(ov, hj, (0, 0, 255), 'hero judge'); draw_box(ov, sp, (255, 200, 0), 'hero replica')
    if door['judge']: draw_box(ov, door['judge']['box'], (0, 200, 0), 'door judge'); draw_box(ov, door['replica']['box'], (255, 0, 255), 'door replica')
    cv2.imwrite(os.path.join(a.out, 'hoja_superposicion.png'), ov)
    cv2.imwrite(os.path.join(a.out, 'hoja_diferencia_abs.png'), cv2.absdiff(jc, rim))
    json.dump(out, open(os.path.join(a.out, 'medidas.json'), 'w'), indent=1)
    # ---- the table
    print('== %s' % a.name); print('%-34s %10s %10s %10s' % ('number', 'judge', 'replica', 'diff'))
    for n, v in out['six'].items(): print('%-34s %10.4f %10.4f %+10.4f' % (n, v['judge'], v['replica'], v['diff']))
    l = out['lean_deg_at_edge']
    if l['diff'] is None: print('%-34s %10s %10s %10s   (the estimator read no long vertical in one of the two)' % ('vertical lean at the edge (deg)', l['judge'], l['replica'], 'n/a'))
    else: print('%-34s %10.3f %10.3f %+10.3f' % ('vertical lean at the edge (deg)', l['judge'], l['replica'], l['diff']))
    print('hero judge', out['hero']['judge']['box'], 'replica', out['hero']['replica']['box'], 'feet diff px', out['hero']['diff_feet_px'])
    print('door', door['judge'] and door['judge']['box'], door['replica'] and door['replica']['box'], door['diff_px'] or door['note'])
    print('horizon row: judge est %.1f replica est %.1f replica true %.1f (diff est %+.1f px)' % (hz['judge_estimated'], hz['replica_estimated'], hz['replica_true'], hz['diff_estimated_px']))


if __name__ == '__main__': main()
