/* STAGE 5 (mode 7), X1 "XFORM" (PR stage5-x1-xform; request of [U] 2026-12-04 05:42): the tests of the ONE coordinate conversion `E.s5.xform` (src/s5/xform.js). Nothing in the viewer uses it yet: this is X1 (T and its tests, not wired).
   P2 round trip (100 000 random points + every vertex of the five rooms and of their union, in each row), P4 the sine (a unit column painted with a z-buffer by w: top / south / east area against the cross products of the images of its axes), P5 control (the row c is the matrix
   measured by CC and its depth is the Z of today, bit for bit, with ZH 3 and 1), the three rows of the table (images, kernel, face multipliers, visible faces), the yaw maps, and MUTATIONS of src/s5/xform.js that must turn each family of checks red.
   Not here (X2 / X3): P1 (one function), P3 (anchors on the canvas), P6 (identity of the viewer), P7 (orientation derived from d), P8 (yaw in the scene).
     node tools/test_scene25d_xform.js */
const fs = require('fs'), path = require('path');
const fx = require('./s5_fixture.js');
const SRC = fs.readFileSync(path.join(__dirname, '../src/s5/xform.js'), 'utf8');

// a fresh copy of xform.js (optionally mutated) in a private window: { EVO: { s5: {} } }
const load = (src) => { const w = { EVO: { s5: {} } }; new Function('window', src)(w); return w.EVO.s5.xform; };

// the painted area (px^2 per tile) of the top / south (+y) / east (+x) faces of a unit column (1 x 1 tile, ps cells of height), supersampled z-buffer by w
function columnAreas(T, SS = 8) {
  const h = T.ps, P = (x, y, z) => [T.u(x, y, z), T.v(x, y, z), T.w(x, y, z)];
  const F = [['top', [[0, 0, h], [1, 0, h], [1, 1, h], [0, 1, h]]], ['bottom', [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0]]],
    ['south', [[0, 1, 0], [1, 1, 0], [1, 1, h], [0, 1, h]]], ['north', [[0, 0, 0], [1, 0, 0], [1, 0, h], [0, 0, h]]],
    ['east', [[1, 0, 0], [1, 1, 0], [1, 1, h], [1, 0, h]]], ['west', [[0, 0, 0], [0, 1, 0], [0, 1, h], [0, 0, h]]]].map(([n, q]) => [n, q.map((p) => P(...p))]);
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [, q] of F) for (const p of q) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  const Wd = Math.ceil((x1 - x0) * SS) + 2, Hd = Math.ceil((y1 - y0) * SS) + 2, zb = new Float64Array(Wd * Hd).fill(-Infinity), id = new Int8Array(Wd * Hd).fill(-1);
  F.forEach(([, q], fi) => { for (const [a, b, c] of [[q[0], q[1], q[2]], [q[0], q[2], q[3]]]) {
    const den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]); if (Math.abs(den) < 1e-12) continue;
    const ya = Math.max(0, Math.floor((Math.min(a[1], b[1], c[1]) - y0) * SS)), yb = Math.min(Hd - 1, Math.ceil((Math.max(a[1], b[1], c[1]) - y0) * SS)), xa = Math.max(0, Math.floor((Math.min(a[0], b[0], c[0]) - x0) * SS)), xb = Math.min(Wd - 1, Math.ceil((Math.max(a[0], b[0], c[0]) - x0) * SS));
    for (let j = ya; j <= yb; j++) for (let i = xa; i <= xb; i++) { const px = x0 + (i + 0.5) / SS, py = y0 + (j + 0.5) / SS;
      const l1 = ((b[1] - c[1]) * (px - c[0]) + (c[0] - b[0]) * (py - c[1])) / den, l2 = ((c[1] - a[1]) * (px - c[0]) + (a[0] - c[0]) * (py - c[1])) / den, l3 = 1 - l1 - l2;
      if (l1 < -1e-12 || l2 < -1e-12 || l3 < -1e-12) continue; const w = l1 * a[2] + l2 * b[2] + l3 * c[2]; if (w > zb[j * Wd + i]) { zb[j * Wd + i] = w; id[j * Wd + i] = fi; } } } });
  const cnt = {}; for (let i = 0; i < id.length; i++) if (id[i] >= 0) cnt[F[id[i]][0]] = (cnt[F[id[i]][0]] || 0) + 1;
  const o = {}; for (const k of ['top', 'south', 'east']) o[k] = (cnt[k] || 0) / (SS * SS); return o;
}

// the families of checks that the mutations must break (pure: they need only the module and the constants of today's scene)
function checks(X, HYP) {
  const out = {}, CELL = HYP.CELL, SIN = Math.sin(71 * Math.PI / 180), COS = Math.cos(71 * Math.PI / 180);
  for (const ps of [2, 1]) {
    const DYT = CELL * SIN * ps, CT = CELL * ps, OFF = 117;
    // P5: the row c = the matrix of today, and its depth is the Z of today (paint.js / depth.js), bit for bit
    for (const zg of [3, 1]) {
      const T = X.make('c', { ps, zGain: zg, oy: OFF });
      let exact = true, hs = 0; for (let n = 0; n < 10000; n++) { const x = Math.floor(Math.random() * 80), y = Math.floor(Math.random() * 80) + 0.5 * (n & 1), h = Math.random() * 40 - 2;
        const Zold = -y * ps * COS - h * SIN * zg, Zx = -T.w(x, y, h);
        if (!Object.is(Zold, Zx)) exact = false;
        const vold = DYT * y - CELL * h + OFF, uold = x * CT; if (!Object.is(vold, T.v(x, y, h)) || !Object.is(uold, T.u(x, y, h))) exact = false; hs++; }
      out[`P5 c depth = today's Z, bit for bit (ps ${ps}, ZH ${zg}, ${hs} pts)`] = exact;
    }
    const T1 = X.make('c', { ps });
    out[`P5 c matrix = x (${CT}, 0), y (0, ${DYT.toFixed(3)}), z (0, -8) (ps ${ps})`] = T1.uX === CT && T1.vX === 0 && T1.uY === 0 && T1.vY === DYT && T1.uZ === 0 && T1.vZ === -CELL;
    if (ps === 2) out['P5 c matrix in px per tile = (16, 0), (0, 15.128), (0, -8) per cell'] = Math.abs(T1.uX - 16) < 1e-12 && Math.abs(T1.vY - 15.128297209589068) < 1e-9 && T1.vZ === -8;
    // P4: the sine. The painted area of the three faces of a unit column against the cross products of the images of the axes
    for (const id of X.IDS) {
      const T = X.make(id, { ps, zGain: 3 }), m = columnAreas(T), CT2 = CT * CT, exp = { top: T.faceMul.tapa * CT2, south: T.faceMul.frente * CT2, east: T.faceMul.lado * CT2 };
      const cross = (a, b) => Math.abs(a[0] * b[1] - a[1] * b[0]), ex = [T.uX, T.vX], ey = [T.uY, T.vY], ez = [T.uZ * ps, T.vZ * ps];
      const raw = { top: cross(ex, ey), south: cross(ex, ez), east: cross(ey, ez) };
      let good = true; const rep = {}; for (const k of ['top', 'south', 'east']) { const e = raw[k]; rep[k] = [+m[k].toFixed(2), +e.toFixed(2)]; if (e < 1e-9) { if (m[k] > 0.5) good = false; } else if (Math.abs(m[k] - e) / e > 0.01) good = false; if (Math.abs(exp[k] - e) > 1e-6) good = false; }
      out[`P4 ${id} the painted faces = the cross products within 1 % (ps ${ps}: ${JSON.stringify(rep)})`] = good;
    }
  }
  // the table of the request: kernel d (unit, towards the camera) and the face multipliers (top, south, east) of each row
  const want = { c: { d: [0, 0.7266, 0.6870], f: [0.9455, 1, 0] }, fondo: { d: [0.2302, 0.7071, 0.6686], f: [0.9455, 1, 0.3256] }, piso: { d: [0.2302, 0.6686, 0.7071], f: [1, 0.9455, 0.3256] } };
  for (const id of X.IDS) { const T = X.make(id, { ps: 2, zGain: 3 }), w = want[id];
    out[`table ${id}: d = ${w.d.join(', ')} (unit) and the face multipliers = ${w.f.join(', ')}`] = T.d.every((v, i) => Math.abs(v - w.d[i]) < 5e-5) && Math.abs(Math.hypot(...T.d) - 1) < 1e-12 && [T.faceMul.tapa, T.faceMul.frente, T.faceMul.lado].every((v, i) => Math.abs(v - w.f[i]) < 5e-5); }
  // P2 (a light version for the mutations): round trip
  for (const id of X.IDS) { const T = X.make(id, { ps: 2, ox: 31, oy: -7, zGain: id === 'c' ? 3 : 1 }); let e = 0; for (let n = 0; n < 2000; n++) { const p = [Math.random() * 90 - 20, Math.random() * 90 - 20, Math.random() * 50 - 5], q = T.inv(...T.fwd(...p)); e = Math.max(e, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]), Math.abs(q[2] - p[2])); } out[`P2 ${id} round trip (2000 pts, ${e.toExponential(1)})`] = e < 1e-9; }
  return out;
}

(async () => {
  const f = await fx.setup(['s5/xform']), { E, S, terH, IDS, route, ok } = f, SC = E.s5.scene, X = E.s5.xform;
  const same = (a, b) => Math.abs(a - b) < 1e-9;
  ok('the module exists and exposes the three rows', X && X.IDS.join() === 'c,fondo,piso' && X.ANGLE === 71);
  ok('CELL of the module = HYP.CELL of the scene; ANGLE = HYP.PITCH (until X2 removes the second copy)', X.CELL === SC.HYP.CELL && X.ANGLE === SC.HYP.PITCH, [X.CELL, SC.HYP.CELL, X.ANGLE, SC.HYP.PITCH]);
  for (const id of X.IDS) { const T = X.make(id, { ps: 2, zGain: 3 });
    ok(`${id}: invertible (det ${T.det.toExponential(2)}) and w grows towards the camera (d.z > 0, +y and the top are seen)`, Math.abs(T.det) > 1e-6 && T.d[2] > 0 && T.vis(0, 1) && T.visTop); }
  { const c = X.make('c', { ps: 2 }), a = X.make('fondo', { ps: 2 }), b = X.make('piso', { ps: 2 });
    ok('visible side faces: c = south only; fondo and piso = south and east (d has the three components positive)', c.vis(0, 1) && !c.vis(1, 0) && !c.vis(-1, 0) && a.vis(0, 1) && a.vis(1, 0) && !a.vis(-1, 0) && b.vis(0, 1) && b.vis(1, 0) && !b.vis(-1, 0));
    ok('fondo = c + a shear of y: same row pitch (15.128 px per tile), same height scale (-8 per cell), same x', same(a.vY, c.vY) && a.vZ === c.vZ && a.uX === c.uX && a.uZ === 0 && same(a.uY, -5.2088) === false && Math.abs(a.uY + 5.2087) < 1e-3, [a.uY, a.vY]);
    ok('piso: the tile grid is exact (x -> 16, y -> 16 px) and the height leans 19 deg: z -> (-2.605, -7.564) per cell', same(b.uX, 16) && same(b.vY, 16) && b.uY === 0 && Math.abs(b.uZ + 2.6051) < 1e-3 && Math.abs(b.vZ + 7.5644) < 1e-3, [b.uZ, b.vZ]);
    const m = X.make('fondo', { ps: 2, mirror: true }), mp = X.make('piso', { ps: 2, mirror: true });
    ok('mirror flips the lateral sign of both new rows (d.x < 0, the east face becomes the west one) and leaves c alone', m.d[0] < 0 && mp.d[0] < 0 && m.vis(-1, 0) && !m.vis(1, 0) && mp.vis(-1, 0) && X.make('c', { ps: 2, mirror: true }).uX === c.uX && m.order.x === -1 && mp.order.x === -1, [m.d, mp.d]);
    const g = X.make('fondo', { ps: 2, wGrad: 'c', zGain: 3 });
    ok('wGrad "c" gives the new rows the depth of today (0, cos, 3 sin): the diagnostic of the depth pass', g.legacyW && g.w(0, 1, 0) === X.make('c', { ps: 2 }).w(0, 1, 0) && Math.abs(g.w(0, 0, 1) - 3 * X.SIN) < 1e-12 && g.u(3, 4, 5) === a.u(3, 4, 5)); }

  // ---------------------------------------------------------------- P2: round trip, random points and every vertex of the five rooms and of their union
  { const rng = (() => { let s = 12345; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; })();
    const mkScene = (rooms) => SC.build(S, rooms, { terH, ps: 2, route, relief: true, rails: true, talud: true, taludOverlap: true, taludSub: true, pillarRule: true, pillarGap: 6, plates: true });
    const scenes = [...IDS.map((r) => [String(r), mkScene(r)]), ['union', mkScene(IDS)]];
    const verts = [[]]; verts.length = 0; const pts = [];
    for (const [, sc] of scenes) for (let y = 0; y < sc.Hc; y++) for (let x = 0; x < sc.Wc; x++) { const i = y * sc.Wc + x; if (Number.isNaN(sc.HT[i])) continue; const lo = Number.isNaN(sc.BASE[i]) ? sc.HT[i] : sc.BASE[i];
      for (const [dx, dy] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { pts.push([x + dx, y + dy, sc.HT[i]]); pts.push([x + dx, y + dy, lo]); } }
    for (const id of X.IDS) { const T = X.make(id, { ps: 2, ox: 13, oy: 211, zGain: id === 'c' ? 3 : 1 }); let e1 = 0, e2 = 0, e3 = 0;
      for (let n = 0; n < 100000; n++) { const p = [rng() * 120 - 30, rng() * 120 - 30, rng() * 60 - 10], q = T.inv(...T.fwd(...p)); e1 = Math.max(e1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]), Math.abs(q[2] - p[2])); }
      for (const p of pts) { const q = T.inv(...T.fwd(...p)); e2 = Math.max(e2, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]), Math.abs(q[2] - p[2])); const r = T.invAtZ(T.u(...p), T.v(...p), p[2]); e3 = Math.max(e3, Math.abs(r[0] - p[0]), Math.abs(r[1] - p[1])); }
      ok(`P2 ${id}: T.inv(T.fwd(p)) = p, 100000 random points (worst ${e1.toExponential(1)}) and ${pts.length} vertices of the five rooms and the union (worst ${e2.toExponential(1)})`, e1 < 1e-9 && e2 < 1e-9, [e1, e2]);
      ok(`P2 ${id}: invAtZ (a pixel and a known height) = the vertex (worst ${e3.toExponential(1)})`, e3 < 1e-9, e3);
      // a sloped surface z = z0 + k (y - y0): the point found lies on the plane and projects back to the pixel
      let e4 = 0; for (let n = 0; n < 5000; n++) { const z0 = rng() * 30, k = rng() * 8 - 4, y0 = Math.floor(rng() * 40), u = rng() * 800, v = rng() * 800, r = T.invAtPlane(u, v, z0, k, y0); e4 = Math.max(e4, Math.abs(r[2] - (z0 + k * (r[1] - y0))), Math.abs(T.u(...r) - u), Math.abs(T.v(...r) - v)); }
      ok(`P2 ${id}: invAtPlane (a sloped surface) closes on the plane and on the pixel (worst ${e4.toExponential(1)})`, e4 < 1e-8, e4); } }

  // ---------------------------------------------------------------- P4 and P5 on the real module (the same family of checks as the mutations)
  const base = checks(X, SC.HYP); for (const [k, v] of Object.entries(base)) ok(k, v);

  // ---------------------------------------------------------------- yaw maps: a bijection of the crop for each k; k = 2 is today's frame
  { const box = { x0: 3, x1: 17, y0: 5, y1: 22 };
    for (const k of [0, 1, 2, 3]) { const Y = X.yaw(k, box); let good = true; const seen = new Set(); for (let cy = 0; cy < Y.Hc; cy++) for (let cx = 0; cx < Y.Wc; cx++) { const [x, y] = Y.toMap(cx, cy), [bx, by] = Y.toC(x, y); if (bx !== cx || by !== cy || x < box.x0 || x > box.x1 || y < box.y0 || y > box.y1) good = false; seen.add(y * 1000 + x); }
      ok(`yaw ${90 * k}: toMap / toC are inverse bijections of the crop (${Y.Wc} x ${Y.Hc})`, good && seen.size === (box.x1 - box.x0 + 1) * (box.y1 - box.y0 + 1)); }
    const Y2 = X.yaw(2, box); ok('yaw 180 is today\'s turn of scene.js (x = x1 - cx, y = y1 - cy)', Y2.toMap(0, 0).join() === '17,22' && Y2.toMap(14, 17).join() === '3,5');
    const a = X.yaw(1, box), b = X.yaw(3, box); let opp = true; for (let cy = 0; cy < a.Hc; cy++) for (let cx = 0; cx < a.Wc; cx++) { const p = a.toMap(cx, cy), q = b.toMap(cx, cy); if (p[0] + q[0] !== box.x0 + box.x1 || p[1] + q[1] !== box.y0 + box.y1) opp = false; }
    ok('yaw 90 and 270 are opposite turns: the two maps of a cell are symmetric through the centre of the crop', opp); }

  // ---------------------------------------------------------------- MUTATIONS: each one must turn the checks red (shown red, then green on the real file)
  const mut = [
    ['fondo: the lateral sign of y flipped (-COS -> +COS)', (s) => s.replace("Y: [-COS, SIN], Z: [0, -1], lat: 'Y'", "Y: [COS, SIN], Z: [0, -1], lat: 'Y'")],
    ['piso: the image of z loses its lateral part', (s) => s.replace("Z: [-COS, -SIN], lat: 'Z'", "Z: [0, -SIN], lat: 'Z'")],
    ['c: the row pitch uses the wrong trigonometric function (SIN -> COS)', (s) => s.replace("c: { id: 'c', name: 'Stage 5 today (control)', X: [1, 0], Y: [0, SIN]", "c: { id: 'c', name: 'Stage 5 today (control)', X: [1, 0], Y: [0, COS]")],
    ['c: the depth drops the zGain (ZH)', (s) => s.replace('w += (z * gz) * zk;', 'w += (z * gz);')],
    ['the camera direction is not normalised', (s) => s.replace('d = d.map((q) => q / dn);', 'd = d.map((q) => q / 1);')],
    ['the angle is 61 instead of 71', (s) => s.replace('const ANGLE = 71;', 'const ANGLE = 61;')]
  ];
  for (const [name, fn] of mut) { const src = fn(SRC); if (src === SRC) { ok(`MUTATION "${name}" applies to the source`, false); continue; }
    let r; try { r = checks(load(src), SC.HYP); } catch (e) { r = { 'threw': false }; }
    const red = Object.entries(r).filter(([, v]) => !v).map(([k]) => k);
    ok(`MUTATION "${name}" turns ${red.length} check${red.length === 1 ? '' : 's'} red (e.g. ${red[0] ? red[0].slice(0, 70) : 'none'})`, red.length > 0); }
  const real = checks(load(SRC), SC.HYP); ok('the same checks on a fresh copy of the real file: all green', Object.values(real).every(Boolean), Object.entries(real).filter(([, v]) => !v).map(([k]) => k));
  f.done();
})();
