// Ray conversion, the same as the toy. A perspective camera that only translates, with a shifted lens. Not T.
// Frame 779 x 438 px. See ../conversion.md.
// World: x = sideways, y = height, z = depth.
const CX = 389.5, YF = 292, WU = 48.7, D1 = 310, D2 = 800, D3 = 4400.6;
function fugas(c) {                                  // c = {f1, f2, f3, fov}
  const y1 = c.f1 > 0 ? 219 - D1 / c.f1 : null;      // row of the depth vanishing point
  const x2 = c.f1 > 0 && c.f2 ? CX + D2 / c.f2 : null; // column of the side vanishing point
  const y3 = c.f1 > 0 && c.f3 ? 219 + D3 / c.f3 : null; // row of the vertical vanishing point
  let f = CX / Math.tan(c.fov * Math.PI / 360), P = 219, beta = Math.PI / 6;
  if (y1 !== null) {
    if (y3 === null) { P = y1; beta = 0; }
    else {
      const gap = Math.abs(y3 - y1);
      if (2 * f > gap) f = gap / 2;
      const d = (gap - Math.sqrt(Math.max(0, gap * gap - 4 * f * f))) / 2;
      P = y1 + Math.sign(y3 - y1) * d;
      beta = Math.atan((P - y1) / f);
    }
  }
  return { y1, x2, y3, f, P, beta };
}
function camara(c, ver = { x: 0, z: 0 }) {           // ver = camera offset (translation only)
  const k = fugas(c), { y1, x2, f, P, beta } = k, persp = y1 !== null;
  const sb = Math.sin(beta), cb = Math.cos(beta);
  const He = persp ? cb * (YF - y1) / WU : 0, t = (P - YF) / f;
  const E = [ver.x, He, persp ? ver.z - He * (cb + t * sb) / (sb - t * cb) : 0];
  const phi = x2 === null ? 0 : Math.atan(f / (cb * (x2 - CX)));
  const xe = x2 === null ? 0 : ver.x - Math.sign(x2 - CX) * CX / WU;
  const M = (p) => [xe + (p[0] - xe) * Math.cos(phi), p[1], p[2] + (p[0] - xe) * Math.sin(phi)];
  const Mi = (p) => { const x = xe + (p[0] - xe) / Math.cos(phi); return [x, p[1], p[2] - (x - xe) * Math.sin(phi)]; };
  const depth = (p) => { const q = M(p); return persp ? -(q[1] - E[1]) * sb + (q[2] - E[2]) * cb : 1; };
  function fwd(p) {                                  // forward: world -> screen
    const q = M(p);
    if (!persp) return [CX + WU * (q[0] - ver.x), YF - WU * (q[1] * cb + (q[2] - ver.z) * sb)];
    const rx = q[0] - E[0], ry = q[1] - E[1], rz = q[2] - E[2], w = -ry * sb + rz * cb;
    return [CX + f * rx / w, P - f * (ry * cb + rz * sb) / w];
  }
  function toFloor(px, py, h = 0) {                  // back: screen -> horizontal plane at height h
    if (!persp) return Mi([ver.x + (px - CX) / WU, h, ver.z + ((YF - py) / WU - h * cb) / sb]);
    const a = (px - CX) / f, b = (P - py) / f, d = [a, cb * b - sb, sb * b + cb];
    const s = (h - He) / d[1];
    if (!(s > 0)) return null;
    return Mi([E[0] + d[0] * s, h, E[2] + d[2] * s]);
  }
  return { fwd, toFloor, depth, k };
}
const JUEGOS = {
  ot2:      { f1: 1,     f2: 0, f3: 1,     fov: 53.4 },
  dq3:      { f1: 0.775, f2: 0, f3: 1.799, fov: 43 },
  lal:      { f1: 0.541, f2: 0, f3: 0.669, fov: 25.7 },
  cocinero: { f1: 0.502, f2: 0, f3: 1.428, fov: 33.6 },
};
if (typeof module !== 'undefined') module.exports = { fugas, camara, JUEGOS };
