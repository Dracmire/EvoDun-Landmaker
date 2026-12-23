/* STAGE 3 · POLAR COORDINATE CHANGE (E.s3.polar, src/s3/polar.js; go docs/crystallizers/03-stage/conversion_polar/GO.md section 6): tests of the CODE, none judges how it looks.
   (a) the hero lands on (ox, oy) with sc px per cell (lateral sc, along the ground sc sin tau, up sc cos tau, to first order);
   (b) round trip forward -> inverse on planes of known height (<= 1e-9 cells) for several tilts, turns and heights, and cam.unp(cam.p) on the real camera;
   (c) the FORWARD map does not divide: the source of `forward`, without comments, has no "/" at all; and polar.js names none of T, T_lambda or vista (E0.xf, lamCam, vista, 1 - k X);
   (d) the eye: cam.eyeX / eyeY / the height r sin tau give zc = 0 (the eye is where the faces and the paint order come from);
   (e) the pieces mode: the anchor does not move, a vertex 1 cell away moves like the points mode to first order, the factors of the layers scale f of that layer only;
   (f) the layer of a tag (floor / walls / pillars / rails);
   MUTATIONS (a-e must turn red): the turn psi ignored, r = f instead of f / sc, the sign of the tilt flipped in the inverse, the forward dividing by depth (x / z), the layer factor ignored.
     node tools/test_polar.js */
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const MODS = ['png', 'fields', 'shape', 'tech', 'rooms', 'roomtypes', 's3/ns', 's3/shape', 's3/rooms', 's3/roomtypes', 's3/pocket', 'pocket', 'render', 's3/camera'];
function load(edit) {
  const ctx = { console, Math, Float32Array, Float64Array, Int32Array, Uint8Array, Uint16Array, Uint32Array, Int8Array, Map, Set, JSON, Object, Array };
  ctx.window = ctx; vm.createContext(ctx);
  for (const f of MODS) vm.runInContext(fs.readFileSync(path.join(ROOT, `src/${f}.js`), 'utf8'), ctx, { filename: `src/${f}.js` });
  let src = fs.readFileSync(path.join(ROOT, 'src/s3/polar.js'), 'utf8'); if (edit) { const out = edit(src); if (out === src) throw new Error('mutation did not change the source'); src = out; }
  vm.runInContext(src, ctx, { filename: 'src/s3/polar.js' }); return { E: ctx.EVO, src };
}
const S = { W: 300, H: 300, baseH: -2, levelH: [-2, 0, 5], maxFine: 2, fitH: [-2, 8] }, P = { terH: 1 };
const PW = 1200, PH = 700, SC = 12, PIV = [100, 200, 5];
const viewOf = (po) => Object.assign({ kind: 'persp', yaw: 0, pitch: 25, zoom: 1, fitSc: SC, persH: PH, focus: PIV, panX: 0, panY: 0 }, po ? { polar: po } : {});
function suite(edit) {
  const { E, src } = load(edit), PL = E.s3.polar, out = [], chk = (name, ok, note) => out.push({ name, ok: !!ok, note });
  // (a) the hero
  for (const [tau, psi] of [[10, 0], [25, 0], [10, 30], [45, -20]]) {
    const q = PL.params({ fW: 2.05, tau, psi }, PW, SC, PW / 2, PH / 2), f0 = PL.forward(q, 0, 0, 0, 1), a1 = PL.forward(q, 1, 0, 0, 1), z1 = PL.forward(q, 0, 1, 0, 1), h1 = PL.forward(q, 0, 0, 1, 1);
    // along the turned axes: the turn psi rotates the ground, the lateral step of the TURNED frame is (cos psi, -sin psi) ... use the unit vectors that psi maps to (1, 0) and (0, 1)
    const cp = Math.cos(psi * Math.PI / 180), sp = Math.sin(psi * Math.PI / 180), la = PL.forward(q, cp, -sp, 0, 1), de = PL.forward(q, sp, cp, 0, 1), t = tau * Math.PI / 180;
    chk(`(a) hero at (ox, oy), tau ${tau} psi ${psi}`, Math.abs(f0[0] - PW / 2) < 1e-9 && Math.abs(f0[1] - PH / 2) < 1e-9, `${f0}`);
    chk(`(a) sc px per cell sideways, tau ${tau} psi ${psi}`, Math.abs(la[0] - f0[0] - SC) < 0.02 && Math.abs(la[1] - f0[1]) < 0.02, `dx ${la[0] - f0[0]}`);
    chk(`(a) along the ground sc sin tau, tau ${tau} psi ${psi}`, Math.abs(de[1] - f0[1] + SC * Math.sin(t)) < 0.05 && Math.abs(de[0] - f0[0]) < 0.05, `dy ${de[1] - f0[1]}`);
    chk(`(a) up sc cos tau, tau ${tau} psi ${psi}`, Math.abs(h1[1] - f0[1] + SC * Math.cos(t)) < 0.05, `dy ${h1[1] - f0[1]}`);
  }
  // (b) round trip
  let worst = 0;
  for (const tau of [1, 10, 25, 60]) for (const psi of [-45, 0, 17, 45]) for (const fW of [0.8, 2.05, 8]) for (const hh of [-6, 0, 3.7]) for (const [a, z] of [[0, 0], [5, 9], [-23, 40], [14, -12], [40, 80]]) {
    const q = PL.params({ fW, tau, psi }, PW, SC, PW / 2, PH / 2), v = PL.forward(q, a, z, hh, 1), b = PL.inverse(q, v[0], v[1], hh); worst = Math.max(worst, Math.hypot(b[0] - a, b[1] - z)); }
  chk('(b) round trip forward -> inverse <= 1e-9 cells (960 points)', worst < 1e-9, `worst ${worst}`);
  const cam = E.makeCam(S, P, Object.assign(viewOf({ fW: 2.05, tau: 10, psi: 20 }), { proj: E.s3.polar }), PW, PH); let w2 = 0;
  for (const [x, y, hh] of [[100, 200, 5], [110, 150, 5], [90, 260, 8], [140, 190, 0], [70, 100, 2]]) { const p = cam.p(x, y, hh), u = cam.unp(p[0], p[1], hh); w2 = Math.max(w2, Math.hypot(u[0] - x, u[1] - y)); }
  chk('(b) cam.unp(cam.p(x, y, h)) <= 1e-6 tile on the camera of makeCam (psi 20)', w2 < 1e-6, `worst ${w2}`);
  const c0 = cam.p(PIV[0], PIV[1], PIV[2]); chk('(b) the pivot is the centre of the panel', Math.abs(c0[0] - PW / 2) < 1e-9 && Math.abs(c0[1] - PH / 2) < 1e-9, `${c0}`);
  // (c) no division in the forward map; no T
  const i0 = src.indexOf('PL.forward = function forward'), i1 = src.indexOf('PL.forwardEnd'), body = src.slice(i0, i1).replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  chk('(c) the source of `forward` has no "/" (no divide by depth)', i0 > 0 && i1 > i0 && body.indexOf('/') < 0, `slash at ${body.indexOf('/')}`);
  const code = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  chk('(c) polar.js uses no E0.xf, lamCam, vista nor makePersp', !/E0\.xf|lamCam|\.vista|makePersp|1 - k/.test(code), 'found a name of T / T_lambda / vista');
  // (d) the eye
  const q2 = PL.params({ fW: 2.05, tau: 10, psi: 30 }, PW, SC, PW / 2, PH / 2), c2 = E.makeCam(S, P, Object.assign(viewOf({ fW: 2.05, tau: 10, psi: 30 }), { proj: E.s3.polar }), PW, PH);
  const ea = -q2.r * q2.ct * q2.sp, ez = -q2.r * q2.ct * q2.cp, ev = PL.forward(q2, ea, ez, q2.r * q2.st, 1);
  chk('(d) the eye (a = -r cos tau sin psi, z = -r cos tau cos psi, h = r sin tau) has zc = 0', Math.abs(ev[2]) < 1e-9, `zc ${ev[2]}`);
  chk('(d) cam.eyeX / eyeY = the eye in map coordinates (yaw 0: x0 + a, y0 - z)', Math.abs(c2.eyeX - (PIV[0] + ea)) < 1e-9 && Math.abs(c2.eyeY - (PIV[1] - ez)) < 1e-9, `${c2.eyeX} ${c2.eyeY}`);
  // (e) pieces
  const cp = E.makeCam(S, P, Object.assign(viewOf({ fW: 2.05, tau: 10, psi: 0, mode: 'pieces', k: { floor: 1, walls: 1.5, pillars: 1, rails: 1 } }), { proj: E.s3.polar }), PW, PH), cq = E.makeCam(S, P, Object.assign(viewOf({ fW: 2.05, tau: 10, psi: 0, mode: 'points', k: { floor: 1, walls: 1.5, pillars: 1, rails: 1 } }), { proj: E.s3.polar }), PW, PH);
  const model = { W: 300, CL: new Uint8Array(300 * 300).fill(1), HT: new Float32Array(300 * 300).fill(5), pillars: [{ id: 7, cx: 101, cy: 201, z_base: 5 }] }; model.CL[200 * 300 + 100] = 3;
  const sq = [[100, 200, 5], [101, 200, 5], [101, 201, 5], [100, 201, 5]], tagF = { k: 'top', i: 201 * 300 + 101 }, pf = cp.poly(sq, tagF, model), pt = cq.poly(sq, tagF, model);
  const an = PL.anchor(cp.polar, ...[(100.5 - PIV[0]), -(200.5 - PIV[1]), 0], 1);
  let dd = 0; for (let k = 0; k < 4; k++) dd = Math.max(dd, Math.hypot(pf[k][0] - pt[k][0], pf[k][1] - pt[k][1]));
  chk('(e) pieces vs points on a floor cell (1 cell) differ by < 0.5 px at the hero (first order: a cell away from its anchor)', dd < 0.5, `${dd}`);
  chk('(e) the anchor of a piece is where the points mode puts it', Math.abs(an.X - cq.p(100.5, 200.5, 5)[0]) < 1e-9 && Math.abs(an.Y - cq.p(100.5, 200.5, 5)[1]) < 1e-9, '');
  const sw = [[100, 160, 5], [101, 160, 5], [101, 160, 8], [100, 160, 8]], tagW = { k: 'south', i: 200 * 300 + 100 }, cd = E.makeCam(S, P, Object.assign(viewOf({ fW: 2.05, tau: 10, psi: 0, mode: 'points' }), { proj: E.s3.polar }), PW, PH);
  const wk = cq.poly(sw, tagW, model), wd = cd.poly(sw, tagW, model), fk = cq.poly(sq, tagF, model), fd = cd.poly(sq, tagF, model);
  let mw = 0, mf = 0; for (let k = 0; k < 4; k++) { mw = Math.max(mw, Math.hypot(wk[k][0] - wd[k][0], wk[k][1] - wd[k][1])); mf = Math.max(mf, Math.hypot(fk[k][0] - fd[k][0], fk[k][1] - fd[k][1])); }
  chk('(e) the layer factor of the walls (1.5) moves a wall polygon 40 cells from the hero (> 1 px) and does not move a floor polygon (0)', mw > 1 && mf < 1e-9, `walls ${mw} floor ${mf}`);
  // (g) the layer factor: f AND r scale together, so every layer meets at the hero (brief section 8, item 2)
  { const q3 = PL.params({ fW: 2.05, tau: 25, psi: 20 }, PW, SC, PW / 2, PH / 2); let wh = 0;
    for (const g of [0.5, 1, 1.5, 2]) { const v = PL.forward(q3, 0, 0, 0, g); wh = Math.max(wh, Math.hypot(v[0] - PW / 2, v[1] - PH / 2)); }
    chk('(g) the hero lands on (ox, oy) for every layer factor 0.5 / 1 / 1.5 / 2 (<= 1e-9 px)', wh < 1e-9, `worst ${wh}`);
    let ws = 0; for (const g of [0.5, 1, 1.5, 2]) { const v = PL.forward(q3, 0, 0, 0, g), u = PL.forward(q3, 1, 0, 0, g), up = PL.forward(q3, 0, 0, 1, g); ws = Math.max(ws, Math.abs(u[0] - v[0] - SC), Math.abs(v[1] - up[1] - SC * Math.cos(25 * Math.PI / 180))); }
    chk('(g) sc px per cell at the hero for every layer factor (r scales with f, so the layers have the same size at the hero; first order: the second-order term is about sc / r, < 1 px)', ws < 1, `worst ${ws}`);
    const c3 = (k) => E.makeCam(S, P, Object.assign(viewOf({ fW: 2.05, tau: 25, psi: 0, mode: 'points', k }), { proj: E.s3.polar }), PW, PH); const cA = c3({ floor: 1, walls: 1.5, pillars: 0.7, rails: 2 });
    const mdl = { W: 300, CL: new Uint8Array(300 * 300).fill(1), HT: new Float32Array(300 * 300).fill(5), pillars: [] }; mdl.CL[200 * 300 + 100] = 3; mdl.CL[200 * 300 + 101] = 1;
    const quad = (x, y) => [[x, y, 5], [x + 0.0001, y, 5], [x + 0.0001, y + 0.0001, 5], [x, y + 0.0001, 5]], hf = cA.poly(quad(100, 200), { k: 'top', i: 200 * 300 + 101 }, mdl), hw = cA.poly(quad(100, 200), { k: 'top', i: 200 * 300 + 100 }, mdl), hr = cA.poly(quad(100, 200), { k: 'rail-top', i: 0 }, mdl);
    chk('(g) the pivot cell drawn as floor, wall and rail lands at the same screen point', hf && hw && hr && Math.hypot(hf[0][0] - hw[0][0], hf[0][1] - hw[0][1]) < 1e-6 && Math.hypot(hf[0][0] - hr[0][0], hf[0][1] - hr[0][1]) < 1e-6, hf && hw ? `${hf[0]} ${hw[0]}` : 'culled'); }
  // (h) the near / behind cull (brief section 8, item 3): a polygon with a vertex at zc < 0.05 r is not drawn
  { const cc = E.makeCam(S, P, Object.assign(viewOf({ fW: 0.8, tau: 25, psi: 0 }), { proj: E.s3.polar }), PW, PH), q4 = cc.polar, mdl = { W: 300, CL: new Uint8Array(300 * 300).fill(1), HT: new Float32Array(300 * 300).fill(5), pillars: [] };
    const nearX = cc.eyeX, nearY = cc.eyeY, farX = PIV[0], farY = PIV[1] - 3, mk = (x, y, hh) => [[x, y, hh], [x + 1, y, hh], [x + 1, y + 1, hh], [x, y + 1, hh]];
    chk('(h) the eye is inside the map at f/W 0.8 (the case of the brief)', nearX > 0 && nearX < 300 && nearY > 0 && nearY < 300, `eye ${nearX},${nearY}`);
    chk('(h) a polygon around the eye is culled (null)', cc.poly(mk(nearX - 0.5, nearY - 0.5, q4.r * q4.st), { k: 'top', i: 0 }, mdl) === null, '');
    chk('(h) a polygon behind the eye is culled (null)', cc.poly(mk(nearX - 0.5, nearY + 20, 5), { k: 'top', i: 0 }, mdl) === null, '');
    chk('(h) a polygon in front of the hero is drawn', cc.poly(mk(farX, farY, 5), { k: 'top', i: 0 }, mdl) !== null, ''); }
  // (f) layers
  chk('(f) layerOf: top of a floor cell, a wall cell, a pillar, a rail, a strip', PL.layerOf({ k: 'top', i: 0 }, model) === 'floor' && PL.layerOf({ k: 'south', i: 200 * 300 + 100 }, model) === 'walls' && PL.layerOf({ k: 'cap', i: 7 }, model) === 'pillars' && PL.layerOf({ k: 'rail-top', i: 0 }, model) === 'rails' && PL.layerOf({ k: 'strip-top', i: 200 * 300 + 100 }, model) === 'floor', '');
  return out;
}
const base = suite(), bad = base.filter((c) => !c.ok); for (const c of base) console.log((c.ok ? 'PASS ' : 'FAIL ') + c.name + (c.ok ? '' : '  ' + c.note));
let mfail = 0;
const MUT = [['the turn psi ignored', (s) => s.replace('const a = a0 * q.cp - z0 * q.sp, z = a0 * q.sp + z0 * q.cp, up = h - q.r * q.st', 'const a = a0, z = z0, up = h - q.r * q.st')],
  ['r = f instead of f / sc', (s) => s.replace('r: f / sc,', 'r: f,')],
  ['the sign of the tilt flipped in the inverse', (s) => s.replace('ahead = -y * q.st + ww * q.ct, t = ', 'ahead = y * q.st + ww * q.ct, t = ')],
  ['the forward divides by depth (x / z)', (s) => s.replace('const th = Math.atan2(a, Math.max(zc, 1e-6))', 'const th = a / Math.max(zc, 1e-6)')],
  ['the layer factor ignored', (s) => s.replace("const factor = (layer) => (layer ? K[layer] : 1);", "const factor = () => 1;")],
  ['the layer factor scales f but not r (the error of the first brief)', (s) => s.replace('const rg = q.r * g, a = a0 * q.cp - z0 * q.sp, z = a0 * q.sp + z0 * q.cp, up = h - rg', 'const rg = q.r, a = a0 * q.cp - z0 * q.sp, z = a0 * q.sp + z0 * q.cp, up = h - rg')],
  ['no near cull', (s) => s.replace('< lim) return null;', '< -1e9) return null;')]];
for (const [name, ed] of MUT) { let r; try { r = suite(ed); } catch (e) { r = [{ ok: false }]; } const red = r.filter((c) => !c.ok).length; console.log((red ? 'RED   ' : 'NOT RED ') + 'mutation: ' + name + ' (' + red + ' checks fail)'); if (!red) mfail++; }
console.log(`${base.length - bad.length} passed, ${bad.length} failed; mutations: ${MUT.length - mfail} of ${MUT.length} caught`);
process.exit(bad.length || mfail ? 1 : 0);
