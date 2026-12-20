#!/usr/bin/env python3
"""STAGE 3 · VISTA DEL JUEZ, round 3 of PR #192, Part 1: what is the render's long edge x863,y139 IN THE SCENE?  (MEASURED, no verdict.)

The sonda dump of the render's frame (tools/ui/out/vista_juez_y10/sonda/f0.json, made by tools/vista/dump_f0_vista.js: the maqueta's PAINT LIST, one polygon of 4 world points / 4 screen points / a kind per entry,
painter order = list order) is matched against every long edge of the render (the rows of `estimar.lean_segments`, 0.08 H): for each edge, every polygon edge of >= 2 px that is PARALLEL to it (within 6 deg) and lies within
DIST px of its line and overlaps it by > 3 px is a "piece of the edge". A piece is WORLD-VERTICAL when its two world points differ only in z (dx = dy = 0), OTHER when not. Kinds counted per class (top, lateral, south, shaft-*, rail-*, strip-* ...).
Also: how many `rail-*` polygons have a screen vertex within RAIL_PX of the segment (the question was "is it the railing post?"), and which kinds are on top along the segment (sampled every 5 px).
The dump is the viewer's own frame (a render of OUR maqueta, no third-party image): `live` (the canvas) is compared with render_final.png (max difference reported).

  python3 tools/vista/x863_geometry.py [--out-json F] [--crop F]
"""
import os, sys, json, base64, math, argparse
import numpy as np, cv2
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..')); sys.path.insert(0, HERE)
REPO = os.path.join(ROOT, 'docs/crystallizers/03-stage/shots/vista_juez/y10')
DUMP = os.path.join(ROOT, 'tools/ui/out/vista_juez_y10/sonda/f0.json')
HOOKS = {}                 # test-only mutations (tools/vista/test_fugas_f.py): dist_loose (DIST 25 px), no_parallel (the parallel condition dropped), rail_only (only rail-* kinds counted as the answer)
DIST, PAR_DEG, RAIL_PX = 2.0, 6.0, 6.0
X863 = (863.0, 139.0)


def dec(s, dt): return np.frombuffer(base64.b64decode(s), dtype=dt)


def load(path=DUMP):
    d = json.load(open(path)); n = len(dec(d['kind'], np.uint8))
    return dict(live=dec(d['live'], np.uint8).reshape(d['h'], d['w'], 4)[:, :, :3][:, :, ::-1], W=dec(d['wpts'], np.float64).reshape(n, 4, 3), S=dec(d['spts'], np.float64).reshape(n, 4, 3), kind=dec(d['kind'], np.uint8), kinds=d['kinds'])


def seg_ends(sg):
    cx, cy, L = sg['x_px'], sg['y_px'], sg['len_px']; t = math.tan(math.radians(sg['lean_deg'])); sgn = 1 if cx > 660 else -1   # + lean = converges downward: the line leans toward the centre at the bottom
    return np.array((cx + sgn * t * L / 2, cy - L / 2)), np.array((cx - sgn * t * L / 2, cy + L / 2))


def match(D, sg, dist=None):
    dist = (25.0 if HOOKS.get('dist_loose') else DIST) if dist is None else dist
    P0, P1 = seg_ends(sg); L = float(np.linalg.norm(P1 - P0)); u = (P1 - P0) / L; n = np.array([-u[1], u[0]]); S, W, kind, K = D['S'], D['W'], D['kind'], D['kinds']
    vert, oth = [], []
    for i in range(len(S)):
        q = S[i, :, :2]
        for a in range(4):
            A = q[a]; B = q[(a + 1) % 4]; v = B - A; ln = float(np.linalg.norm(v))
            if ln < 2: continue
            v = v / ln
            if not HOOKS.get('no_parallel') and abs(v @ u) < math.cos(math.radians(PAR_DEG)): continue
            mid = (A + B) / 2; ta = (A - P0) @ u; tb = (B - P0) @ u; ov = min(max(ta, tb), L) - max(min(ta, tb), 0)
            if abs((mid - P0) @ n) < dist and ov > 3:
                dw = W[i, (a + 1) % 4] - W[i, a]
                rec = dict(poly=int(i), kind=K[kind[i]], overlap_px=float(ov), length_px=ln, screen_lean_deg=float(math.degrees(math.atan2(-(B - A)[0] * np.sign((B - A)[1] + 1e-12), abs((B - A)[1])))), world_a=[float(c) for c in W[i, a]], world_b=[float(c) for c in W[i, (a + 1) % 4]])
                (vert if abs(dw[0]) + abs(dw[1]) < 1e-6 else oth).append(rec)
    return dict(world_vertical=vert, other=oth, P0=[float(c) for c in P0], P1=[float(c) for c in P1])


def rails_near(D, sg, px=RAIL_PX):
    P0, P1 = seg_ends(sg); L = float(np.linalg.norm(P1 - P0)); u = (P1 - P0) / L; n = np.array([-u[1], u[0]]); out = []
    for i in range(len(D['S'])):
        if not D['kinds'][D['kind'][i]].startswith('rail'): continue
        q = D['S'][i, :, :2]; t = (q - P0) @ u; dd = np.abs((q - P0) @ n)
        if np.any((dd < px) & (t > -px) & (t < L + px)): out.append(int(i))
    return out


def top_kinds(D, sg, step=5.0):
    """The kind of the TOPMOST polygon (the last one of the painter order that contains the point) every `step` px along the segment."""
    P0, P1 = seg_ends(sg); L = float(np.linalg.norm(P1 - P0)); S = D['S'][:, :, :2]; res = []
    lo, hi = S.min(1), S.max(1)
    for t in np.arange(0, L + 1e-9, step):
        p = P0 + (P1 - P0) * t / L; cand = np.where((lo[:, 0] <= p[0]) & (hi[:, 0] >= p[0]) & (lo[:, 1] <= p[1]) & (hi[:, 1] >= p[1]))[0]; k = None
        for i in cand[::-1]:
            q = S[i]; s = 0
            for a in range(4):
                A = q[a]; B = q[(a + 1) % 4]; c = (B[0] - A[0]) * (p[1] - A[1]) - (B[1] - A[1]) * (p[0] - A[0]); s += int(c > 0) - int(c < 0)
            if abs(s) == 4: k = D['kinds'][D['kind'][i]]; break
        res.append(k or 'background')
    return res


def analyse(path=DUMP):
    D = load(path); R = json.load(open(os.path.join(REPO, 'render_final.json'))); png = cv2.imread(os.path.join(REPO, 'render_final.png'))[:, :, :3]
    diff = np.abs(D['live'].astype(int) - png.astype(int)); out = dict(live_vs_render_final=dict(max_abs=int(diff.max()), px_differing=int((diff.sum(2) > 0).sum())), edges=[])
    for sg in R['lean']['long_segments']:
        m = match(D, sg); tk = top_kinds(D, sg); rails = rails_near(D, sg)
        from collections import Counter
        out['edges'].append(dict(x_px=sg['x_px'], y_px=sg['y_px'], len_px=sg['len_px'], lean_deg=sg['lean_deg'], pred_deg=sg['pred_deg'], res_deg=sg['res_deg'],
                                 world_vertical_pieces=len(m['world_vertical']), other_pieces=len(m['other']), world_vertical_overlap_px=float(sum(r['overlap_px'] for r in m['world_vertical'])), other_overlap_px=float(sum(r['overlap_px'] for r in m['other'])),
                                 kinds_world_vertical=dict(Counter(r['kind'] for r in m['world_vertical'])), kinds_other=dict(Counter(r['kind'] for r in m['other'])), rail_polygons_near=rails, topmost_kinds=dict(Counter(tk)),
                                 pieces=m['world_vertical'] if abs(sg['x_px'] - X863[0]) < 2 else None, P0=m['P0'], P1=m['P1']))
    return out


def crop(path_png, out, res, box=(780, 70, 960, 200), z=6):
    img = cv2.imread(path_png)[:, :, :3]; x0, y0, x1, y1 = box; c = cv2.resize(img[y0:y1, x0:x1], None, fx=z, fy=z, interpolation=cv2.INTER_NEAREST)
    D = load(); e = [e for e in res['edges'] if abs(e['x_px'] - X863[0]) < 2][0]; sg = dict(x_px=e['x_px'], y_px=e['y_px'], len_px=e['len_px'], lean_deg=e['lean_deg'])
    P = lambda p: (int(round((p[0] - x0) * z)), int(round((p[1] - y0) * z)))
    cv2.line(c, P(e['P0']), P(e['P1']), (255, 255, 0), 1, cv2.LINE_AA)                     # cyan-ish: the estimator's segment (measured lean -3.16 deg)
    for r in e['pieces']:                                                                   # magenta: the four WORLD-VERTICAL polygon edges that lie on it, drawn from the dump's screen points
        i = r['poly']
        for a in range(4):
            if np.allclose(D['W'][i, a], r['world_a']) and np.allclose(D['W'][i, (a + 1) % 4], r['world_b']) or np.allclose(D['W'][i, a], r['world_b']) and np.allclose(D['W'][i, (a + 1) % 4], r['world_a']):
                cv2.line(c, P(D['S'][i, a, :2]), P(D['S'][i, (a + 1) % 4, :2]), (255, 0, 255), 2, cv2.LINE_AA)
    bar = np.zeros((34, c.shape[1], 3), np.uint8)
    cv2.putText(bar, 'cyan: the estimator segment (-3.16 deg)', (6, 13), cv2.FONT_HERSHEY_SIMPLEX, 0.42, (255, 255, 0), 1, cv2.LINE_AA)
    cv2.putText(bar, 'magenta: the world-vertical polygon edges on it (+2.8 deg each); crop x780-960, y70-200, 6x', (6, 28), cv2.FONT_HERSHEY_SIMPLEX, 0.42, (255, 0, 255), 1, cv2.LINE_AA)
    c = np.vstack([bar, c])
    cv2.imwrite(out, c)


if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('--out-json'); ap.add_argument('--crop'); a = ap.parse_args(); res = analyse()
    if a.out_json: json.dump(res, open(a.out_json, 'w'), indent=1)
    if a.crop: crop(os.path.join(REPO, 'render_final.png'), a.crop, res)
    print(json.dumps(res['live_vs_render_final']))
    for e in res['edges']:
        print('x%.0f y%.0f lean %+.2f pred %+.2f res %+.2f | world-vertical %d pieces (%.0f px of %.0f) %s | other %d (%.0f px) %s | rail polygons near %d | topmost %s' % (e['x_px'], e['y_px'], e['lean_deg'], e['pred_deg'], e['res_deg'], e['world_vertical_pieces'], e['world_vertical_overlap_px'], e['len_px'], e['kinds_world_vertical'], e['other_pieces'], e['other_overlap_px'], e['kinds_other'], len(e['rail_polygons_near']), e['topmost_kinds']))
