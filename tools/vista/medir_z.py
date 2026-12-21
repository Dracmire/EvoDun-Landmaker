#!/usr/bin/env python3
"""STAGE 3 · RÉPLICA, round 2 (go "Replica OT2, Z lines"): measures the lines that run in DEPTH (world y) of the OT2 no. 12 replica against the judge's shot, in pixels, and draws the two sheets. NO threshold, NO verdict.
  - the points: scene['notes']['zpts'] of the scene file (tools/vista/escena_ot2_12.py): 12 points on Z-lines (pit east edge, stair coping, balustrade top, lattice fence, roof ridge / eave, pier edge), each a world point of the SCENE
    paired with the pixel of the judge it was authored from (full-image px, the frame is 1327 x 640);
  - the replica's pixel of a point = that world point projected through the camera the VIEWER reports for the final vista of the loop (tools/vista/escena_cam.py asks the render server); the scene was authored through the camera of the previous loop,
    so the distance shows what the camera's move did to it. distance = |replica - judge| in px, with its x / y parts;
  - the two sheets (only in --out, never committed: the judge's frame is third-party): the OVERLAY draws the EDGES of the greybox render (Canny of the render, in cyan) on the judge's frame (no 50 % blend) with the 12 points
    (green = judge, magenta = replica, a line between them), and the SIDE BY SIDE (judge | replica) with the same points and a zoom of the stair + pit regions.
  python3 tools/vista/medir_z.py --judge <png> --crop 5 6 --loop <dir> --scene data/escena_ot2_12.json --example replica_ot2_12 --room OT2_12 --viewport 1602x767 --out <dir>"""
import argparse, json, math, os, sys
import cv2, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import escena_cam as C


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--judge', required=True); ap.add_argument('--crop', type=int, nargs=2, required=True); ap.add_argument('--loop', required=True); ap.add_argument('--scene', required=True)
    ap.add_argument('--example', required=True); ap.add_argument('--room', required=True); ap.add_argument('--viewport', required=True); ap.add_argument('--out', required=True)
    ap.add_argument('--tag', default='z'); a = ap.parse_args(); os.makedirs(a.out, exist_ok=True)
    L = json.load(open(os.path.join(a.loop, 'loop.json'))); scene = json.load(open(a.scene)); zp = scene['notes']['zpts']
    vista = dict(L['final']['vista']); vista.pop('tex', None)
    r = C.cam_of(vista, a.example, a.room, a.viewport); cam = C.Cam(r['cam']); W, H = r['cam']['w'], r['cam']['h']; cx, cy = a.crop
    hx, hy = scene['hero']['x'], scene['hero']['y']; fx, fy = r['hero']['feet']; ux, uy = cam.unp(fx, fy, 0)
    dx, dy = hx - ux, hy - uy                                     # world of the pack = the camera's world + (dx, dy), as in the generator
    jim = cv2.imread(a.judge, cv2.IMREAD_UNCHANGED)[:, :, :3]; jc = jim[cy:cy + H, cx:cx + W].copy(); rim = cv2.imread(os.path.join(a.loop, 'render_final.png'))[:, :, :3]
    assert jc.shape == rim.shape, (jc.shape, rim.shape)
    rows = []
    for name, p in zp.items():
        wx, wy, wz = p['w']; px, py = cam.proj(wx - dx, wy - dy, wz); px += cx; py += cy      # full-image coordinates
        jx, jy = p['judge']; rows.append(dict(point=name, judge=[jx, jy], replica=[round(px, 2), round(py, 2)], dx=round(px - jx, 2), dy=round(py - jy, 2), dist=round(math.hypot(px - jx, py - jy), 2), world=[round(v, 3) for v in p['w']]))
    d = [q['dist'] for q in rows]
    out = dict(camera=dict(pitch=r['cam']['pitch'], sc=r['cam']['sc'], D=r['cam']['D'], zScale=r['cam']['zScale'], pivot=r['cam']['pivot']), vista=vista, points=rows,
               summary=dict(n=len(d), mean_px=round(float(np.mean(d)), 2), median_px=round(float(np.median(d)), 2), max_px=round(float(np.max(d)), 2), mean_abs_dx=round(float(np.mean([abs(q['dx']) for q in rows])), 2), mean_abs_dy=round(float(np.mean([abs(q['dy']) for q in rows])), 2)),
               note='distance = |replica - judge| in px of the full image; replica = the scene point projected through the viewer camera of the loop\'s final vista; no threshold')
    json.dump(out, open(os.path.join(a.out, 'medidas_%s.json' % a.tag), 'w'), indent=1)
    # ---- sheets
    # the greybox's own edges, not its texture: the render is smoothed (the procedural textures are fine-grained), Canny keeps the strong steps (shading changes between faces, silhouettes), and the short connected pieces are dropped
    gray = cv2.cvtColor(rim, cv2.COLOR_BGR2GRAY); edges = cv2.Canny(cv2.GaussianBlur(gray, (0, 0), 2.6), 12, 30)
    n_, lab, st, _ = cv2.connectedComponentsWithStats(edges, connectivity=8); keep = np.zeros(n_, bool)
    for k in range(1, n_): keep[k] = max(st[k, cv2.CC_STAT_WIDTH], st[k, cv2.CC_STAT_HEIGHT]) >= 40
    edges = (keep[lab] * 255).astype(np.uint8)
    ov = jc.copy(); ov[edges > 0] = (255, 255, 0)                 # BGR cyan: the greybox's edges drawn on the judge's frame
    jv, rv = jc.copy(), rim.copy()
    for q in rows:
        j = (int(round(q['judge'][0] - cx)), int(round(q['judge'][1] - cy))); m = (int(round(q['replica'][0] - cx)), int(round(q['replica'][1] - cy)))
        for im in (ov, jv, rv):
            cv2.line(im, j, m, (255, 255, 255), 1, cv2.LINE_AA); cv2.circle(im, j, 5, (0, 255, 0), 2, cv2.LINE_AA); cv2.circle(im, m, 5, (255, 0, 255), 2, cv2.LINE_AA)
        cv2.putText(ov, '%.0f' % q['dist'], (j[0] + 7, j[1] - 5), cv2.FONT_HERSHEY_SIMPLEX, 0.45, (0, 255, 255), 1, cv2.LINE_AA)
    cv2.imwrite(os.path.join(a.out, 'hoja_contornos_%s.png' % a.tag), ov)
    cv2.imwrite(os.path.join(a.out, 'hoja_lado_a_lado_%s.png' % a.tag), np.hstack([jv, np.full((H, 8, 3), 255, np.uint8), rv]))
    for nm, (x0, x1, y0, y1) in dict(escalera=(760, 1322, 250, 634), foso=(0, 620, 250, 634)).items():
        cv2.imwrite(os.path.join(a.out, 'zoom_%s_%s.png' % (nm, a.tag)), np.hstack([ov[y0:y1, x0:x1], np.full((y1 - y0, 6, 3), 255, np.uint8), rv[y0:y1, x0:x1]]))
    print('%-26s %-12s %-16s %7s %7s %7s' % ('point', 'judge px', 'replica px', 'dx', 'dy', 'dist'))
    for q in rows: print('%-26s %-12s %-16s %+7.1f %+7.1f %7.1f' % (q['point'], tuple(q['judge']), tuple(round(v, 1) for v in q['replica']), q['dx'], q['dy'], q['dist']))
    print('summary', out['summary'])


if __name__ == '__main__': main()
