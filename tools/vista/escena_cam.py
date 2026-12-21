"""STAGE 3 · RÉPLICA (go stage3_vista_replica): the camera of mode 3 (Cam 6 + a `vista`) as a Python object, so a scene can be AUTHORED from annotated pixels of a shot.
It is a port of makePersp / unp of src/render.js (yaw 0 only) and of nothing else; the numbers (sc, D, pivot, zScale, pitch, panel size) are the ones the VIEWER reports for a vista
(tools/vista/render_y10.js answers them in `cam`), never typed by hand. The scene files are built from these functions by tools/vista/escena_*.py."""
import json, math, os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
CROP = (5, 6)   # the estimator's crop of the OT2 frame (tools/vista/juez.py); Y10 uses (1, 1)


class Cam:
    def __init__(self, c):
        self.sc, self.D, self.X0, self.Y0, self.hF = c['sc'], c['D'], c['pivot'][0], c['pivot'][1], c['pivot'][2]
        self.zS, self.vS = c['zScale'], c['vScale']; self.w, self.h = c['w'], c['h']
        p = math.radians(c['pitch']); self.sp, self.cp = math.sin(p), math.cos(p); assert abs(c['yaw']) < 1e-9
        self.ox, self.oy = self.w / 2, self.h / 2

    def proj(self, x, y, z):
        X, Y = x - self.X0, y - self.Y0; hp = (z - self.hF) * self.vS; u = Y * self.zS
        a, v, n = X, u * self.sp - hp * self.cp, u * self.cp + hp * self.sp
        k = self.D / max(self.D - n, 0.05 * self.D)
        return a * k * self.sc + self.ox, v * k * self.sc + self.oy

    def unp(self, px, py, z):
        xs, vs = (px - self.ox) / self.sc, (py - self.oy) / self.sc; hp = (z - self.hF) * self.vS
        u = (vs * (self.D - hp * self.sp) + self.D * hp * self.cp) / (self.D * self.sp + vs * self.cp)
        zz = self.D - u * self.cp - hp * self.sp; a = xs * zz / self.D
        return a + self.X0, u / self.zS + self.Y0

    def height_at(self, x, y, z0, py):
        """z of the point above (x, y) (starting at z0) whose screen row is py (bisection: the row falls as z rises)"""
        lo, hi = z0 - 200, z0 + 200
        for _ in range(80):
            m = (lo + hi) / 2
            if self.proj(x, y, m)[1] > py: lo = m
            else: hi = m
        return (lo + hi) / 2


def cam_of(vista, example, room, viewport, extra=None):
    """ask the viewer for the camera of a vista (one request to the render server; nothing is drawn by hand)"""
    env = dict(os.environ); env['NODE_PATH'] = subprocess.check_output(['npm', 'root', '-g']).decode().strip()
    req = json.dumps(dict(vista=vista, out='/tmp/_cam_of.png'))
    r = subprocess.run(['node', os.path.join(HERE, 'render_y10.js'), '--viewport', viewport, '--example', example, '--room', room], input=req + '\n', capture_output=True, text=True, cwd=ROOT, env=env)
    ln = [l for l in r.stdout.splitlines() if l.startswith('{') and '"cam"' in l]
    if not ln: raise RuntimeError(r.stdout + r.stderr)
    return json.loads(ln[0])


class Author:
    """Back-projection of annotated pixels (of the shot, in the coordinates of the FULL image) through a Cam, in the world of the hero: the hero's feet (the pixel `hero_px`) are the world point `hero_w`.
    Everything is relative to the hero, so the scene is the same wherever the hero cell is; `shift` puts the hero at the cell of the pack."""
    def __init__(self, cam, hero_px, hero_w, crop=CROP, hero_cell=(200.5, 200.5)):
        self.c, self.crop = cam, crop
        hx, hy = cam.unp(hero_px[0] - crop[0], hero_px[1] - crop[1], 0)
        self.dx, self.dy = hero_cell[0] - hx, hero_cell[1] - hy       # world of the pack = the camera's world + (dx, dy)
        self.hero_cell = hero_cell

    def px(self, x, y):
        return x - self.crop[0], y - self.crop[1]

    def at(self, x, y, z=0.0):
        """world (x, y) of the image pixel (x, y) on the plane z"""
        a, b = self.c.unp(*self.px(x, y), z); return a + self.dx, b + self.dy

    def X(self, x, y, z=0.0): return self.at(x, y, z)[0]
    def Y(self, y, z=0.0): return self.at(660, y, z)[1]     # y of a row does not depend on the column (yaw 0)

    def z_of(self, wx, wy, base_z, row):
        """height above (wx, wy) (world of the pack) whose image row is `row`"""
        return self.c.height_at(wx - self.dx, wy - self.dy, base_z, row - self.crop[1])

    def project(self, wx, wy, z):
        a, b = self.c.proj(wx - self.dx, wy - self.dy, z); return a + self.crop[0], b + self.crop[1]

    def solve(self, px, py, known):
        """the two unknown world coordinates among ('x', 'y', 'z') of the point that projects to the image pixel (px, py); `known` = {'z': 0.5} or {'x': ..} or {'y': ..} (world of the pack). Newton with finite differences."""
        names = [n for n in 'xyz' if n not in known]; assert len(names) == 2
        v = {'x': self.at(px, py, known.get('z', 0.0))[0] if 'z' in known else 200.0, 'y': self.at(px, py, known.get('z', 0.0))[1] if 'z' in known else 200.0, 'z': 0.0}
        v.update(known)
        def f(vv):
            sx, sy = self.project(vv['x'], vv['y'], vv['z']); return [sx - px, sy - py]
        for _ in range(60):
            r = f(v); 
            if abs(r[0]) + abs(r[1]) < 1e-7: break
            J = []
            for n in names:
                w = dict(v); w[n] += 1e-4; rr = f(w); J.append([(rr[0] - r[0]) / 1e-4, (rr[1] - r[1]) / 1e-4])
            a, b, c, d = J[0][0], J[1][0], J[0][1], J[1][1]; det = a * d - b * c
            if abs(det) < 1e-12: break
            d0 = (d * r[0] - b * r[1]) / det; d1 = (-c * r[0] + a * r[1]) / det
            v[names[0]] -= d0; v[names[1]] -= d1
        return v
