#!/usr/bin/env python3
"""STAGE 3 · RÉPLICA, round 3: OUT-OF-SAMPLE check of the lines in depth. The judge's points (full-image px) were written in the README BEFORE this script ran (section "round 3"); none of them authored the scene, and the scene is not re-authored with them.
For each point: the perpendicular distance (px) from it to the replica's line (a world polyline of the scene, scene['notes']['zlines'], projected through the camera the VIEWER reports for the final vista) and the horizontal offset at the point's row.
No threshold, no verdict. The sheets (only in --out) draw the points (green) and the replica's lines (magenta) on the judge's frame and on the render.
  python3 tools/vista/medir_fuera.py --judge <png> --crop 5 6 --loop <dir> --scene data/escena_ot2_12.json --example replica_ot2_12 --room OT2_12 --viewport 1602x767 --out <dir>"""
import argparse, json, math, os, sys
import cv2, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import escena_cam as C
PTS = [('F1', 'stair coping inner edge', (1000, 400)), ('F2', 'stair coping inner edge', (1006, 455)), ('F3', 'balustrade top', (942, 420)), ('F4', 'balustrade top', (957, 467)),
       ('F5', 'pit curb outer edge', (422, 560)), ('F6', 'pit curb outer edge', (407, 600)), ('F7', 'roof east eave', (330, 470)), ('F8', 'roof east eave', (312, 510))]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--judge', required=True); ap.add_argument('--crop', type=int, nargs=2, required=True); ap.add_argument('--loop', required=True); ap.add_argument('--scene', required=True)
    ap.add_argument('--example', required=True); ap.add_argument('--room', required=True); ap.add_argument('--viewport', required=True); ap.add_argument('--out', required=True); ap.add_argument('--tag', default='fuera')
    a = ap.parse_args(); os.makedirs(a.out, exist_ok=True)
    L = json.load(open(os.path.join(a.loop, 'loop.json'))); scene = json.load(open(a.scene)); zl = scene['notes']['zlines']
    vista = dict(L['final']['vista']); vista.pop('tex', None)
    r = C.cam_of(vista, a.example, a.room, a.viewport); cam = C.Cam(r['cam']); W, H = r['cam']['w'], r['cam']['h']; cx, cy = a.crop
    fx, fy = r['hero']['feet']; ux, uy = cam.unp(fx, fy, 0); dx, dy = scene['hero']['x'] - ux, scene['hero']['y'] - uy
    def line_px(name):
        pts = zl[name]; n = 200; out = []
        for k in range(n + 1):
            t = k / n; q = [pts[0][i] + t * (pts[1][i] - pts[0][i]) for i in range(3)]
            px, py = cam.proj(q[0] - dx, q[1] - dy, q[2]); out.append((px + cx, py + cy))
        return np.array(out)
    rows = []; lines = {n: line_px(n) for n in zl}
    for pid, name, (jx, jy) in PTS:
        P = lines[name]; d = np.hypot(P[:, 0] - jx, P[:, 1] - jy); k = int(np.argmin(d))
        # perpendicular distance to the polyline (segment by segment) and the x of the line at the point's row
        best = 1e9
        for i in range(len(P) - 1):
            a_, b_ = P[i], P[i + 1]; v = b_ - a_; t = float(np.clip(np.dot([jx, jy] - a_, v) / max(np.dot(v, v), 1e-12), 0, 1)); best = min(best, float(np.hypot(*(a_ + t * v - [jx, jy]))))
        xs = [(P[i, 0] + (jy - P[i, 1]) / (P[i + 1, 1] - P[i, 1]) * (P[i + 1, 0] - P[i, 0])) for i in range(len(P) - 1) if (P[i, 1] - jy) * (P[i + 1, 1] - jy) <= 0 and P[i + 1, 1] != P[i, 1]]
        inside = bool(xs); rows.append(dict(id=pid, line=name, judge=[jx, jy], perp_px=round(best, 2), dx_at_row=round(xs[0] - jx, 2) if xs else None, on_segment=inside))
    d = [q['perp_px'] for q in rows]
    out = dict(points=rows, summary=dict(n=len(d), mean_px=round(float(np.mean(d)), 2), median_px=round(float(np.median(d)), 2), max_px=round(float(np.max(d)), 2)), note='perpendicular distance from the judge point to the replica line; dx_at_row = replica line x minus judge x at the same row (None: the line does not reach that row); no threshold')
    json.dump(out, open(os.path.join(a.out, 'medidas_%s.json' % a.tag), 'w'), indent=1)
    jim = cv2.imread(a.judge, cv2.IMREAD_UNCHANGED)[:, :, :3]; jc = jim[cy:cy + H, cx:cx + W].copy(); rim = cv2.imread(os.path.join(a.loop, 'render_final.png'))[:, :, :3]; rv = rim.copy()
    for im in (jc, rv):
        for n, P in lines.items():
            pp = (P - [cx, cy]).astype(np.int32).reshape(-1, 1, 2); cv2.polylines(im, [pp], False, (255, 0, 255), 1, cv2.LINE_AA)
    for q in rows:
        for im in (jc, rv): cv2.circle(im, (int(q['judge'][0] - cx), int(q['judge'][1] - cy)), 5, (0, 255, 0), 2, cv2.LINE_AA)
        cv2.putText(jc, '%s %.1f' % (q['id'], q['perp_px']), (int(q['judge'][0] - cx) + 8, int(q['judge'][1] - cy) - 4), cv2.FONT_HERSHEY_SIMPLEX, 0.45, (0, 255, 255), 1, cv2.LINE_AA)
    cv2.imwrite(os.path.join(a.out, 'hoja_fuera_%s.png' % a.tag), np.hstack([jc, np.full((H, 8, 3), 255, np.uint8), rv]))
    print('%-3s %-26s %-12s %8s %10s' % ('id', 'line', 'judge px', 'perp px', 'dx at row'))
    for q in rows: print('%-3s %-26s %-12s %8.1f %10s' % (q['id'], q['line'], tuple(q['judge']), q['perp_px'], q['dx_at_row']))
    print('summary', out['summary'])


if __name__ == '__main__': main()
