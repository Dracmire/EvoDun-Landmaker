/* T_lambda (E.s3.lamCam, src/s3/lamcam.js): the projection of the "HD-2D prototype" checkbox of Stage 3.
   (a) JS = golden_tlam.json (branch docs/fugas-topologia, commit 3ec6abef; copy in tools/data/golden_tlam.json), 5 lambda x 100 points, <= 1e-6 px;
   (b) lambda 1 = the projection of makePersp (Cam 6) on the same 100 points (<= 1e-6) and the same face decisions (nrm);
   (c) properties: the pivot lands on the centre at scale sc for every lambda, the horizon row is oy - f0 t for every lambda, lambda 0 keeps the verticals vertical, the tilt of the verticals (atan(dx lam t / f));
   (d) round trip unp(p(...)) <= 0.01 tile at three lambda and three heights, also with a pan and with zScale / vScale; D - depth = z; panFor centres the point;
   (e) the lambda of a room (declared > role > 0.75) and the cut between rooms of different role (max image movement, REPORTED);
   (f) the common offset (lambdaEff, lambdaFor 4th argument): cap, floor, 20 rooms, pivot / scale / horizon do not move, +1 = Cam 6, -1 = vertical;
   MUTATIONS (the checks above must turn red): the offset without cap / without floor / sign inverted / ignored by lambdaFor; pp = 0; the role ignored (lambda 1 always); unp with the constants of Cam 6 while p keeps T_lambda; the height term of p using the ground focal (the vertical not kept).
     node tools/test_lamcam.js */
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const GOLDEN = JSON.parse(fs.readFileSync(path.join(__dirname, 'data/golden_tlam.json'), 'utf8'));
const MODS = ['png', 'fields', 'shape', 'tech', 'rooms', 'roomtypes', 's3/ns', 's3/shape', 's3/rooms', 's3/roomtypes', 's3/pocket', 'pocket', 'render', 's3/camera'];

function load(lamSrcEdit) {
  const ctx = { console, Math, Float32Array, Float64Array, Int32Array, Uint8Array, Uint16Array, Uint32Array, Int8Array, Map, Set, JSON, Object, Array };
  ctx.window = ctx; vm.createContext(ctx);
  for (const f of MODS) vm.runInContext(fs.readFileSync(path.join(ROOT, `src/${f}.js`), 'utf8'), ctx, { filename: `src/${f}.js` });
  let src = fs.readFileSync(path.join(ROOT, 'src/s3/lamcam.js'), 'utf8'); if (lamSrcEdit) { const out = lamSrcEdit(src); if (out === src) throw new Error('mutation did not change the source'); src = out; }
  vm.runInContext(src, ctx, { filename: 'src/s3/lamcam.js' }); return ctx.EVO;
}

const S = { W: 300, H: 300, baseH: -2, levelH: [-2, 0, 5], maxFine: 2, fitH: [-2, 8] }, P = { terH: 1 };
const [PW, PH] = GOLDEN.params.panel, K = GOLDEN.params.K, PIV = [100, 200, 5];
const viewOf = (extra) => Object.assign({ kind: 'persp', yaw: 0, pitch: GOLDEN.params.pitch, zoom: 1, fitSc: K, persH: PH, focus: PIV, panX: 0, panY: 0 }, extra);
const toWorld = (xr, gr, h) => [PIV[0] + xr, PIV[1] - gr, PIV[2] + h];   // xr lateral, gr = -u (ground depth AWAY from the viewer), h above the pivot

function runChecks(E) {
  const out = []; const ok = (name, cond, extra) => out.push({ name, ok: !!cond, extra });
  const worst = { a: 0, aD: 0, b: 0, c6z: 0 }; let nA = 0;
  const c6 = E.makeCam(S, P, viewOf(), PW, PH);
  ok('setup: the golden panel gives K = sc and D = D_tiles in the viewer\'s Cam 6', Math.abs(c6.sc - K) < 1e-9 && Math.abs(c6.D - GOLDEN.params.D_tiles) < 1e-9, [c6.sc, c6.D]);
  for (const lamKey of Object.keys(GOLDEN.lams)) {
    const g = GOLDEN.lams[lamKey], lam = +lamKey, cam = E.s3.lamCam(S, P, viewOf({ lam }), PW, PH);
    for (let i = 0; i < GOLDEN.points.length; i++) { const [xr, gr, h] = GOLDEN.points[i], [x, y, hh] = toWorld(xr, gr, h), q = cam.p(x, y, hh), e = g.uvz[i], z = cam.D - cam.depth(x, y, hh);
      worst.a = Math.max(worst.a, Math.hypot(q[0] - e[0], q[1] - e[1])); worst.aD = Math.max(worst.aD, Math.abs(z - e[2])); nA++; }
    for (const k of ['alpha', 'f', 'pp', 'b', 'c']) worst['const_' + k] = Math.max(worst['const_' + k] || 0, Math.abs(cam[k] - g[k]));
  }
  ok(`(a) JS = golden, 5 lambda x 100 points: worst ${worst.a.toExponential(2)} px, depth ${worst.aD.toExponential(2)} (${nA} points)`, worst.a <= 1e-6 && worst.aD <= 1e-6, worst);
  ok(`(a) the constants alpha, f, pp, b, c = golden (worst ${Math.max(worst.const_alpha, worst.const_f, worst.const_pp, worst.const_b, worst.const_c).toExponential(2)})`, Math.max(worst.const_alpha, worst.const_f, worst.const_pp, worst.const_b, worst.const_c) <= 1e-9);
  // (b) lambda 1 = Cam 6
  { const cam = E.s3.lamCam(S, P, viewOf({ lam: 1 }), PW, PH); let wp = 0, wg = 0, wz = 0, flips = 0, nn = 0, wu = 0;
    for (let i = 0; i < GOLDEN.points.length; i++) { const [xr, gr, h] = GOLDEN.points[i], [x, y, hh] = toWorld(xr, gr, h), a = cam.p(x, y, hh), b = c6.p(x, y, hh), uv = GOLDEN.cam6_viewer_formula_uv[i];
      wp = Math.max(wp, Math.hypot(a[0] - b[0], a[1] - b[1])); wg = Math.max(wg, Math.hypot(b[0] - uv[0], b[1] - uv[1])); wz = Math.max(wz, Math.abs(cam.depth(x, y, hh) - c6.depth(x, y, hh))); }
    let seed = 5; const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
    for (let i = 0; i < 4000; i++) { const px = PIV[0] + (rnd() - 0.5) * 120, py = PIV[1] + (rnd() - 0.5) * 120, ang = rnd() * 2 * Math.PI, nx = Math.cos(ang), ny = Math.sin(ang), a = cam.nrm(nx, ny, px, py), b = c6.nrm(nx, ny, px, py); nn++; if ((a[1] > 0.001) !== (b[1] > 0.001)) flips++; wu = Math.max(wu, Math.abs(a[0] - b[0])); }
    ok(`(b) lambda 1 = makePersp (Cam 6): p ${wp.toExponential(2)} px, depth ${wz.toExponential(2)}, the viewer formula of the golden ${wg.toExponential(2)} px; face tests ${flips} of ${nn} differ`, wp <= 1e-6 && wz <= 1e-6 && wg <= 1e-6 && flips === 0 && wu <= 1e-12, { wp, wz, wg, flips }); }
  // (c) properties
  for (const lam of [0, 0.5, 0.75, 0.81, 1]) { const cam = E.s3.lamCam(S, P, viewOf({ lam }), PW, PH), t = Math.tan(25 * Math.PI / 180), f0 = c6.sc * c6.D, pv = cam.p(PIV[0], PIV[1], PIV[2]), side = cam.p(PIV[0] + 1, PIV[1], PIV[2]);
    ok(`(c) lambda ${lam}: the pivot is on the centre (${pv.map((v) => v.toFixed(6))}) and one tile at the pivot is sc px wide (${(side[0] - pv[0]).toFixed(6)})`, Math.hypot(pv[0] - PW / 2, pv[1] - PH / 2) < 1e-9 && Math.abs(side[0] - pv[0] - cam.sc) < 1e-9);
    const far = cam.p(PIV[0], PIV[1] - 1e8, PIV[2]); ok(`(c) lambda ${lam}: the horizon row is oy - f0 t = ${(PH / 2 - f0 * t).toFixed(4)} (got ${far[1].toFixed(4)})`, Math.abs(far[1] - (PH / 2 - f0 * t)) < 1e-3);
    if (lam === 0) { let wx = 0; for (const [dx, dy, h] of [[5, -10, 3], [-12, 7, 6], [30, 40, -2]]) wx = Math.max(wx, Math.abs(cam.p(PIV[0] + dx, PIV[1] + dy, PIV[2] + h)[0] - cam.p(PIV[0] + dx, PIV[1] + dy, PIV[2])[0])); ok(`(c) lambda 0: the x of p(x, y, h) is the x of p(x, y, 0) (worst ${wx.toExponential(1)} px)`, wx < 1e-9); }
    // tilt of a vertical at the principal-point row, dx px from the centre column
    if (lam > 0) { const pr = PH / 2 + cam.pp; let tilt = 0, want = 0; for (const dx of [200, 661]) { const g = cam.unp(PW / 2 + dx, pr, PIV[2]), a = cam.p(g[0], g[1], PIV[2] - 0.01), b = cam.p(g[0], g[1], PIV[2] + 0.01); tilt = Math.max(tilt, Math.abs(Math.atan2(b[0] - a[0], a[1] - b[1]) * (dx > 0 ? 1 : -1) - Math.atan(dx * lam * t / cam.f))); if (dx === 661) want = Math.atan(dx * lam * t / cam.f) * 180 / Math.PI; }
    ok(`(c) lambda ${lam}: the verticals tilt atan(dx lam t / f) (at dx = 661 px: ${want.toFixed(2)} deg, worst error ${tilt.toExponential(1)} rad)`, tilt < 1e-6, tilt); }
  }
  // (d) round trip, with a pan and with zScale / vScale
  { let w = 0, n = 0; for (const lam of [0.5, 0.75, 1]) for (const hh of [PIV[2] - 3, PIV[2], PIV[2] + 6]) for (const ex of [{}, { panX: 37, panY: -21 }, { zScale: 1.3, vScale: 1.2 }]) { const cam = E.s3.lamCam(S, P, viewOf(Object.assign({ lam }, ex)), PW, PH);
    for (let i = 0; i < 40; i++) { const x = PIV[0] + (i % 8 - 4) * 4.5, y = PIV[1] + (((i / 8) | 0) - 2) * 6; const [px, py] = cam.p(x, y, hh), [gx, gy] = cam.unp(px, py, hh); w = Math.max(w, Math.hypot(gx - x, gy - y)); n++; } }
    ok(`(d) unp(p(x, y, h)) = (x, y) at 3 lambda x 3 heights x (pan, zScale / vScale): worst ${w.toExponential(2)} tile (${n} points)`, w <= 0.01 && n > 300, w); }
  { let wc = 0; for (const lam of [0.5, 0.81]) { const cam = E.s3.lamCam(S, P, viewOf({ lam, panX: 20, panY: 15 }), PW, PH);
      for (const [dx, dy, dh] of [[10, -20, 2], [-30, 15, 0], [0, 0, 4]]) { const x = PIV[0] + dx, y = PIV[1] + dy, hh = PIV[2] + dh, pf = cam.panFor(x, y, hh), c2 = E.s3.lamCam(S, P, viewOf({ lam, panX: pf[0], panY: pf[1] }), PW, PH), r = c2.p(x, y, hh); wc = Math.max(wc, Math.hypot(r[0] - PW / 2, r[1] - PH / 2)); } }
    ok(`(d) panFor brings the point to the centre of the panel (worst ${wc.toExponential(2)} px)`, wc < 1e-6, wc); }
  { const cam = E.s3.lamCam(S, P, viewOf({ lam: 0.75 }), PW, PH); let w = 0; for (const [dx, dy, dh] of [[10, -20, 2], [-30, 15, 0], [0, 0, 4]]) { const x = PIV[0] + dx, y = PIV[1] + dy, hh = PIV[2] + dh, q = cam.b - (y - PIV[1]), r = hh - PIV[2] - cam.c, z = q * Math.cos(cam.alpha) - r * Math.sin(cam.alpha); w = Math.max(w, Math.abs(cam.D - cam.depth(x, y, hh) - z)); }
    ok(`(d) D - depth(x, y, h) = z of the conversion (worst ${w.toExponential(1)}); D = f / sc = ${cam.D.toFixed(4)}`, w < 1e-9 && Math.abs(cam.D - cam.f / cam.sc) < 1e-9); }
  // (e) the lambda of a room
  { const L = E.s3.lamCam, d = (id, role, by) => L.lambdaFor(id, role, by);
    ok('(e) lambda of a room: declared (lambdaByRoom) > role (Z 0.76, X 0.79, Hub 0.81) > 0.75', d(7, 'Z') === 0.76 && d(7, 'X') === 0.79 && d(7, 'Hub') === 0.81 && d(7, undefined) === 0.75 && d(7, 'Z', { 7: 0.5 }) === 0.5 && d(8, 'Z', { 7: 0.5 }) === 0.76, [d(7, 'Z'), d(7, 'X'), d(7, 'Hub')]);
    // the cut between rooms of different role: how far the image moves for the same hero (feet and head), over the points of a 40 x 40 tile patch at the hero's depth range
    const sets = {}; for (const [a, b] of [['Z', 'X'], ['Z', 'Hub'], ['X', 'Hub']]) { const ca = E.s3.lamCam(S, P, viewOf({ lam: d(1, a) }), PW, PH), cb = E.s3.lamCam(S, P, viewOf({ lam: d(1, b) }), PW, PH); let mf = 0, mh = 0;
      for (let dx = -20; dx <= 20; dx += 2) for (let dy = -12; dy <= 12; dy += 2) { const x = PIV[0] + dx, y = PIV[1] + dy; const f0 = ca.p(x, y, PIV[2]), f1 = cb.p(x, y, PIV[2]), h0 = ca.p(x, y, PIV[2] + 4), h1 = cb.p(x, y, PIV[2] + 4); mf = Math.max(mf, Math.hypot(f0[0] - f1[0], f0[1] - f1[1])); mh = Math.max(mh, Math.hypot(h0[0] - h1[0], h0[1] - h1[1])); }
      sets[a + '->' + b] = { feetPx: +mf.toFixed(2), headPx: +mh.toFixed(2) }; }
    ok('(e) REPORTED: the cut of lambda between rooms of different role moves the image (patch of 41 x 25 tiles around the hero, 1322 px panel): ' + JSON.stringify(sets), true); }
  // (e) REPORTED, NOT FIXED (go v2: the clamp of the window, E.stage.clamp, keeps the Cam 6 formula; src/stage.js is not touched): the near distance of the clamp is the ground distance from the target to the point at the BOTTOM edge of the panel; under T_lambda that point moves
  { const FOV = 30 * Math.PI / 180, p = GOLDEN.params.pitch * Math.PI / 180, dst = c6.D, near6 = dst * Math.cos(p) - dst * Math.sin(p) / Math.tan(p + FOV / 2), dev = {};
    for (const lam of [0.75, 0.81, 0.5, 1]) { const cam = E.s3.lamCam(S, P, viewOf({ lam }), PW, PH), g = cam.unp(PW / 2, PH, PIV[2]); dev[lam] = +(Math.abs((g[1] - PIV[1]) - near6)).toFixed(3); }
    ok('(e) REPORTED: |bottom-edge ground distance under T_lambda - the near distance of the Cam 6 clamp| in tiles (' + near6.toFixed(3) + ' tiles in Cam 6, 1322 x 745 panel): ' + JSON.stringify(dev), Math.abs(dev[1]) < 1e-6, dev); }
  // (f) the common OFFSET (go stage3_lam_offset): lambda_eff = clamp(lambda + offset, 0, 1), ONE function (E.s3.lamCam.lambdaEff); lambdaFor takes it as an optional 4th argument
  { const L = E.s3.lamCam, near = (a, b) => Math.abs(a - b) < 1e-12;
    ok('(f) lambdaEff: (0.79, +0.5) -> 1 (cap), (0.76, -0.9) -> 0 (floor), (0.80, +0.10) -> 0.90, (x, 0) -> x', L.lambdaEff(0.79, 0.5) === 1 && L.lambdaEff(0.76, -0.9) === 0 && near(L.lambdaEff(0.8, 0.1), 0.9) && [0.75, 0.76, 0.79, 0.81, 0, 1].every((x) => L.lambdaEff(x, 0) === x && L.lambdaEff(x) === x), [L.lambdaEff(0.79, 0.5), L.lambdaEff(0.76, -0.9), L.lambdaEff(0.8, 0.1)]);
    const BY = {}; const NAMES = [['X', [0, 3, 4, 5, 6, 9], 0.79], ['Y', [10, 11, 12, 13, 14, 15, 16], 0.76], ['h', [17, 18, 19, 20, 23, 24, 25], 0.81]]; for (const [, ids, l] of NAMES) for (const id of ids) BY[id] = l;
    let same = 0, n = 0; for (const id of Object.keys(BY)) { n++; if (L.lambdaFor(+id, undefined, BY) === BY[id] && L.lambdaFor(+id, undefined, BY, 0) === BY[id] && L.lambdaFor(+id, undefined, BY, undefined) === BY[id]) same++; }
    ok(`(f) lambdaFor without the 4th argument (or 0) is the lambda of #177 in the ${n} rooms of the maqueta (${same} of ${n})`, same === n && n === 20 && L.lambdaFor(7, 'Z') === 0.76 && L.lambdaFor(7, 'X') === 0.79 && L.lambdaFor(7, 'Hub') === 0.81 && L.lambdaFor(7, undefined) === 0.75, [same, n]);
    let eff = 0, tot = 0; for (const id of Object.keys(BY)) for (const off of [-1, -0.5, -0.05, 0.05, 0.1, 0.5, 1]) { tot++; const want = Math.min(1, Math.max(0, BY[id] + off)); if (near(L.lambdaFor(+id, undefined, BY, off), want)) eff++; }
    ok(`(f) lambdaFor with an offset = clamp(lambda + offset, 0, 1) in the 20 rooms x 7 offsets (${eff} of ${tot}); +1 puts every room at exactly 1, -1 at exactly 0`, eff === tot && Object.keys(BY).every((id) => L.lambdaFor(+id, undefined, BY, 1) === 1 && L.lambdaFor(+id, undefined, BY, -1) === 0), [eff, tot]);
    ok('(f) the role table gets the offset too: Z 0.76 + 0.10 = 0.86, X 0.79 - 0.10 = 0.69, the default 0.75 + 0.5 = 1', near(L.lambdaFor(1, 'Z', undefined, 0.1), 0.86) && near(L.lambdaFor(1, 'X', undefined, -0.1), 0.69) && L.lambdaFor(1, undefined, undefined, 0.5) === 1);
    // (c) again, with the offset: the pivot, the scale at the pivot and the horizon row do not depend on the offset (it only shares out the vertical convergence)
    let wp = 0, ws = 0, wh = 0, nn = 0; const t = Math.tan(25 * Math.PI / 180), f0 = c6.sc * c6.D;
    for (const off of [-1, -0.5, 0, 0.5, 1]) for (const id of [0, 10, 17, 25]) { const lam = L.lambdaFor(id, undefined, BY, off), cam = E.s3.lamCam(S, P, viewOf({ lam }), PW, PH), pv = cam.p(PIV[0], PIV[1], PIV[2]), side = cam.p(PIV[0] + 1, PIV[1], PIV[2]), far = cam.p(PIV[0], PIV[1] - 1e8, PIV[2]);
      wp = Math.max(wp, Math.hypot(pv[0] - PW / 2, pv[1] - PH / 2)); ws = Math.max(ws, Math.abs((side[0] - pv[0]) - c6.sc)); wh = Math.max(wh, Math.abs(far[1] - (PH / 2 - f0 * t))); nn++; }
    ok(`(f) offsets -1, -0.5, 0, +0.5, +1 x 4 rooms: the pivot on the centre (worst ${wp.toExponential(1)} px), the scale at the pivot sc (${ws.toExponential(1)}) and the horizon row (${wh.toExponential(1)}) do not move (${nn} cameras)`, wp < 1e-6 && ws < 1e-6 && wh < 1e-3 && nn === 20, [wp, ws, wh]);
    // offset +1: every room is Cam 6 exactly; offset -1: every vertical stays vertical
    let w1 = 0, w0 = 0; { const cam1 = E.s3.lamCam(S, P, viewOf({ lam: L.lambdaFor(0, undefined, BY, 1) }), PW, PH), cam0 = E.s3.lamCam(S, P, viewOf({ lam: L.lambdaFor(0, undefined, BY, -1) }), PW, PH);
      for (const [dx, dy, h] of [[5, -10, 3], [-12, 7, 6], [30, 40, -2], [0, 0, 4]]) { const a = cam1.p(PIV[0] + dx, PIV[1] + dy, PIV[2] + h), b = c6.p(PIV[0] + dx, PIV[1] + dy, PIV[2] + h); w1 = Math.max(w1, Math.hypot(a[0] - b[0], a[1] - b[1])); w0 = Math.max(w0, Math.abs(cam0.p(PIV[0] + dx, PIV[1] + dy, PIV[2] + h)[0] - cam0.p(PIV[0] + dx, PIV[1] + dy, PIV[2])[0])); } }
    ok(`(f) offset +1 gives exactly the projection of Cam 6 (worst ${w1.toExponential(1)} px); offset -1 keeps the verticals vertical (worst x shift ${w0.toExponential(1)} px)`, w1 <= 1e-6 && w0 <= 1e-6, [w1, w0]); }
  return out;
}

const base = runChecks(load()); let fail = 0;
for (const r of base) { console.log((r.ok ? 'PASS ' : 'FAIL ') + r.name + (r.ok ? '' : ' ' + JSON.stringify(r.extra))); if (!r.ok) fail++; }
// MUTATIONS: each one must turn at least one check red
const MUT = [
  ['pp = 0 (the principal point on the centre)', (s) => s.replace('pp = -f0 * t + f * lam * t,', 'pp = 0,')],
  ['the role ignored (lambda 1 always)', (s) => s.replace('(L.LAMBDA[role] !== undefined ? L.LAMBDA[role] : L.DEFAULT)', '1')],
  ['unp with the constants of Cam 6 (p keeps T_lambda)', (s) => s.replace('const hp = (hh - hF) * vS, r = hp - c, X = (px - ox) / f, Y = (py - oy - pp) / f,', 'const hp = (hh - hF) * vS, r = hp - c, X = (px - ox) / f, Y = (py - oy) / f,')],
  ['the offset without the cap at 1 (lambda 1.2)', (s) => s.replace('Math.min(1, Math.max(0, lam + (offset || 0)))', 'Math.max(0, lam + (offset || 0))')],
  ['the offset without the floor at 0', (s) => s.replace('Math.min(1, Math.max(0, lam + (offset || 0)))', 'Math.min(1, lam + (offset || 0))')],
  ['the offset with the sign inverted', (s) => s.replace('Math.min(1, Math.max(0, lam + (offset || 0)))', 'Math.min(1, Math.max(0, lam - (offset || 0)))')],
  ['lambdaFor ignores the 4th argument', (s) => s.replace('return offset ? L.lambdaEff(l, offset) : l;', 'return l;')],
  ['the height term of p without the vertical constant c (the vertical is not kept)', (s) => s.replace('p: (x, y, hh) => { const [a, u, hp] = rel(x, y, hh), q = b - u, r = hp - c,', 'p: (x, y, hh) => { const [a, u, hp] = rel(x, y, hh), q = b - u, r = hp,')]
];
let mutFail = 0;
for (const [name, ed] of MUT) { let res; try { res = runChecks(load(ed)); } catch (e) { res = [{ name: 'throws ' + e.message, ok: false }]; } const red = res.filter((r) => !r.ok).length; if (red > 0) console.log(`PASS mutation "${name}": ${red} check(s) turn red`); else { console.log(`FAIL mutation "${name}": every check stays green`); mutFail++; } }
console.log(`\n${base.filter((r) => r.ok).length} checks passed, ${fail} failed; mutations: ${MUT.length - mutFail} of ${MUT.length} caught`);
process.exit(fail || mutFail ? 1 : 0);
