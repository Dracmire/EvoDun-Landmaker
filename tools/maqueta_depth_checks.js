/* STAGE 5, 5F maqueta, P5 "visible depth" (request of [U] 2026-12-09): the CHECKS of the A1 input of the maqueta (src/s5/maqueta_depth.js) and of the K / height-gain options of src/s5/depth.js, as functions of a loaded context so that
   tools/test_scene25d_depthK.js and tools/test_maqueta5f_depth.js assert them and tools/test_maqueta5f_depth_mut.js can break the SOURCE on purpose (setup({ patch })) and see them go red.
   `setup(patch)` loads src/ in a fresh vm global (the same list as tools/maqueta_capas_checks.js + s5/depth + s5/maqueta_depth), optionally with text patches [{ file, from, to }] (each `from` must occur exactly once), and builds the context of the frame the panel shows (K.fill)
   and of the frame without the fill (the union of the layers: the P3 / P4 pack's frame). Nothing here writes the maqueta (data/, the npz, the packs): everything is read.
   KEYS of the checks: K1 keys (deterministic, sorted, K of them) - K2 interpK (monotone, ends 1.0 / 0.1, K = 3 = interp3) - K3 K = 3 is the pass of before (default = K 3 byte for byte) and K changes the output - K4 K only changes the opacity, never the splat - K5 invalid K throws
   I1 windows = P4's (bbox + 40) - I2 the hero plane (Zh) of every room = P4's primary heroPlane - I3 Z finite where painted, NaN outside, Z = w - w_min + 84 - I4 normals and ids - I5 the room pixel count = P4's silhouette
   G1 gain: g = 1 exact, g scales ONLY the height term - G2 the shift of a terrace jump (figures) - P1 the pose: a near pixel moves against the pose, a far one with it, the pivot stays - X cross with P4 (poses; pose 0 uncovered = 0 enforced, the rest measured). */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..'), PD = path.join(ROOT, 'docs/crystallizers/07-stage5/proto_maqueta_5f/profundidad_pack/huecos/huecos.json');
const FILES = ['png', 'fields', 'shape', 'tech', 'rooms', 'roomtypes', 's3/ns', 's3/shape', 's3/rooms', 's3/roomtypes', 's3/pocket', 'stage', 'orient', 's5/ns', 's5/xform', 's5/scene', 's5/paint', 's5/maqueta', 's5/maqueta_capas', 's5/depth', 's5/still', 's5/project', 's5/depthview', 's5/maqueta_depth'];   // P5b: the same order as tools/build.py (the relief projection and the scheduler are needed by the edge / floor-still tests)
exports.KEYS = ['K1', 'K2', 'K3', 'K4', 'K5', 'I1', 'I2', 'I3', 'I4', 'I5', 'G1', 'G2', 'P1', 'X0'];
exports.P4 = () => JSON.parse(fs.readFileSync(PD, 'utf8'));
exports.HOLE_POSES = [[1.5, 0], [-1.5, -1]];
exports.GRID6 = [[-1, -1], [0, -1], [1, -1], [-1, 0], [0, 0], [1, 0]];

exports.setup = async function (patch) {
  global.window = global; delete global.EVO;
  for (const f of FILES) { let src = fs.readFileSync(path.join(ROOT, 'src', f + '.js'), 'utf8');
    for (const p of (patch || [])) if (p.file === f) { const n = src.split(p.from).length - 1; if (n !== 1) throw new Error(`patch of ${f}: the text occurs ${n} times, not once`); src = src.replace(p.from, () => p.to); }
    vm.runInThisContext(src, { filename: f }); }
  const E = window.EVO, MQ = E.s5.maqueta, K = MQ.capas, MD = MQ.depthin, DEP = E.s5.depth;
  const pack = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/proto_maqueta_5f.json'), 'utf8')), etq = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/proto_maqueta_5f_etiquetas.json'), 'utf8'));
  const d = await MQ.load(pack), et = await K.loadLabels(etq, d), S = K.split(d, et), C = K.convert(S, 'fondo'), scU = K.paint(C), F = K.fill(C, scU, { after: false });
  return { E, MQ, K, MD, DEP, d, et, C, scU, F, cx: MD.create(d, et, C, scU, F.scene), P4: exports.P4() };
};

const fbits = (a) => { let h = 2166136261 >>> 0; const u = new Uint8Array(a.buffer, a.byteOffset, a.byteLength); for (let i = 0; i < u.length; i++) { h ^= u[i]; h = Math.imul(h, 16777619) >>> 0; } return h; };
exports.fbits = fbits;
const sameArr = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
const same = (a, b) => { if (a.length !== b.length) return false; for (let i = 0; i < a.length; i++) if (!(a[i] === b[i] || (Number.isNaN(a[i]) && Number.isNaN(b[i])))) return false; return true; };

/* the pass on a room (cached by room / K / g / fill in `ctx._c`) */
exports.prep = function (ctx, room, K, g, fill) {
  const key = [room, K, g, fill].join('|'), c = ctx._c || (ctx._c = new Map()); if (c.has(key)) return c.get(key);
  const inp = ctx.MD.input(ctx.cx, room, { gain: g, fill }), rm = ctx.DEP.prepare(inp, { K }); const r = { inp, rm }; c.set(key, r); return r;
};

/* the pixels of the room in the window (the id of the room per pixel) */
exports.inRoom = function (ctx, room) {
  const w = ctx.MD.window(ctx.cx, room), m = new Uint8Array(w.W * w.H); for (let y = 0; y < w.H; y++) for (let x = 0; x < w.W; x++) if (ctx.cx.proom[(y + w.y0) * ctx.cx.Wp + x + w.x0] === room) m[y * w.W + x] = 1; return m;
};

/* uncovered pixels of the room at a pose: cov == 0 (no sub-sample lands), all and WITHOUT the pixels of the hero billboard at pose 0 (the baseline the billboard hides) */
exports.uncovered = function (ctx, room, pose, K) {
  const { inp, rm } = exports.prep(ctx, room, K || 3, 1, false), m = exports.inRoom(ctx, room), wp = ctx.DEP.warp(rm, pose[0], pose[1]); let n = 0, sil = 0; for (let i = 0; i < m.length; i++) if (m[i]) { sil++; if (wp.cov[i] === 0) n++; } return { uncovered: n, silhouettePx: sil };
};

exports.checks = function (ctx, o) {
  o = o || {}; const { MD, DEP, cx, P4 } = ctx, R = {}, rooms = cx.rooms.map((b) => b.room), T = cx.T, rec = (room) => P4.windows.find((w) => w.room === room);
  const quick = o.rooms || [17, 20], big = o.big || [11, 19, 20, 24, 0, 17];
  /* ---------------------------------------------------------------- K1 keys */
  { const bad = [], rows = []; for (const room of quick) for (const K of [2, 3, 4]) { const a = ctx.DEP.prepare(MD.input(cx, room, {}), { K }), b = ctx.DEP.prepare(MD.input(cx, room, {}), { K });
      const sorted = a.keys.every((v, i) => i === 0 || v >= a.keys[i - 1]), det = sameArr(a.keys, b.keys), inr = a.keys.every((v) => v >= a.zlo - 1e-9 && v <= a.zhi + 1e-9); rows.push({ room, K, keys: a.keys.map((v) => +v.toFixed(3)), zlo: +a.zlo.toFixed(3), zhi: +a.zhi.toFixed(3), inRange: inr });
      if (a.K !== K || a.keys.length !== K || !sorted || !det || !inr || !a.keyOp || a.keyOp.length !== K) bad.push({ room, K, sorted, det, inr, gotK: a.K, n: a.keys.length }); }
    R.K1 = { ok: bad.length === 0, bad, rows }; }
  /* ---------------------------------------------------------------- K2 interpK */
  { const ops = DEP.HYP.KEY_OP_K, bad = []; const rm0 = exports.prep(ctx, quick[0], 3, 1, true).rm; let mono = true, ends = true;
    for (const K of [2, 3, 4]) { const keys = DEP.prepare(MD.input(cx, quick[0], {}), { K }).keys, y = ops[K]; let prev = Infinity; for (let i = 0; i <= 400; i++) { const x = keys[0] - 5 + (keys[K - 1] - keys[0] + 10) * i / 400, v = DEP.interpK(x, keys, y); if (v > prev + 1e-12) mono = false; prev = v; }
      if (DEP.interpK(keys[0] - 1, keys, y) !== 1.0 || DEP.interpK(keys[K - 1] + 1, keys, y) !== 0.1 || y[0] !== 1.0 || y[K - 1] !== 0.1) ends = false; }
    let eq3 = true, n3 = 0; { const ks = rm0.keys, y = DEP.HYP.KEY_OP; for (let i = 0; i <= 300; i++) { const x = ks[0] - 3 + (ks[2] - ks[0] + 6) * i / 300; n3++; if (DEP.interp3(x, ks, y) !== DEP.interpK(x, ks, y)) eq3 = false; } }
    R.K2 = { ok: mono && ends && eq3, monotone: mono, ends, interpK_eq_interp3_K3: eq3, samples: n3 }; }
  /* ---------------------------------------------------------------- K3 the default is K = 3, K changes the output */
  { const room = quick[0], pose = [1, 0], A = exports.prep(ctx, room, 3, 1, true), def = DEP.prepare(MD.input(cx, room, {}), {}), fx = (rm, kw) => DEP.fx(rm, pose[0], pose[1], kw), kw = { light: 0.4, core: 0.55, ao: 0.8, edges: true, fog: 0.5 };
    const a = fx(A.rm, kw), b = fx(def, kw), c2 = fx(exports.prep(ctx, room, 2, 1, true).rm, kw), c4 = fx(exports.prep(ctx, room, 4, 1, true).rm, kw), c3b = fx(exports.prep(ctx, room, 3, 1, true).rm, kw);
    const km = ctx.DEP.kmeansK(Array.from({ length: 500 }, (_, i) => 1 / (90 + (i * 37 % 211) * 0.3)), 3), km3 = ctx.DEP.kmeans3(Array.from({ length: 500 }, (_, i) => 1 / (90 + (i * 37 % 211) * 0.3)));
    R.K3 = { ok: fbits(a.rgba) === fbits(b.rgba) && sameArr(def.keys, A.rm.keys) && def.K === 3 && fbits(a.rgba) === fbits(c3b.rgba) && fbits(a.rgba) !== fbits(c2.rgba) && fbits(a.rgba) !== fbits(c4.rgba) && fbits(c2.rgba) !== fbits(c4.rgba) && sameArr(km, km3),
      defaultIsK3: fbits(a.rgba) === fbits(b.rgba), k2Differs: fbits(a.rgba) !== fbits(c2.rgba), k4Differs: fbits(a.rgba) !== fbits(c4.rgba), kmeansK3EqKmeans3: sameArr(km, km3) }; }
  /* ---------------------------------------------------------------- K4 K only changes the opacity: the splat is the same */
  { const room = quick[0], w3 = DEP.warp(exports.prep(ctx, room, 3, 1, true).rm, 1.5, 0), w2 = DEP.warp(exports.prep(ctx, room, 2, 1, true).rm, 1.5, 0), w4 = DEP.warp(exports.prep(ctx, room, 4, 1, true).rm, 1.5, 0);
    R.K4 = { ok: same(w3.cs, w2.cs) && same(w3.cs, w4.cs) && same(w3.cov, w2.cov) && same(w3.cov, w4.cov) && same(w3.u, w4.u), csEqual: same(w3.cs, w2.cs) && same(w3.cs, w4.cs), covEqual: same(w3.cov, w2.cov) && same(w3.cov, w4.cov) }; }
  /* ---------------------------------------------------------------- K5 invalid K */
  { const inp = MD.input(cx, quick[0], {}), bad = []; for (const K of [1, 5, 0, 2.5, '3', null]) { let thrown = false; try { DEP.prepare(inp, { K }); } catch (e) { thrown = true; } if (!thrown) bad.push(K); } let keysOk = false; try { DEP.prepare(inp, { K: 3, keys: [1, 2] }); } catch (e) { keysOk = true; }
    R.K5 = { ok: bad.length === 0 && keysOk, notRejected: bad, keysMismatchRejected: keysOk }; }
  /* ---------------------------------------------------------------- I1 windows */
  { const bad = [], ids = rooms.join(','), want = P4.windows.map((w) => w.room).sort((a, b) => a - b).join(','); for (const w of P4.windows) { const m = MD.window(cx, w.room); if (!m || m.x0 !== w.window[0] || m.y0 !== w.window[1] || m.W !== w.window[2] || m.H !== w.window[3]) bad.push({ room: w.room, mine: m && [m.x0, m.y0, m.W, m.H], p4: w.window }); }
    R.I1 = { ok: bad.length === 0 && ids === want && rooms.length === 29, rooms: rooms.length, bad: bad.slice(0, 5) }; }
  /* ---------------------------------------------------------------- I2 the hero plane = P4's primary */
  { const bad = [], recs = P4.records; let n = 0, maxDz = 0, fallback = 0; for (const w of P4.windows) { const room = w.room, inp = MD.input(cx, room, { fill: false }), h = MD.hero(cx, room), r = recs.find((q) => q.room === room && q.variant === 'primary');
      n++; if (w.heroFallbackToControl) { fallback++; const ok = !h.cell; if (!ok) bad.push({ room, why: 'P4 falls back to the control but a walkable cell exists' }); continue; }
      const cellOk = h.cell && h.cell.x === w.hero.cell[0] && h.cell.y === w.hero.cell[1], wOk = h.cell && Math.abs(h.w - w.hero.w) < 6e-5, dz = r ? Math.abs(inp.Zh - r.Zh) : NaN; if (r && dz > maxDz) maxDz = dz;
      if (!cellOk || !wOk || !(dz < 2.5e-3)) bad.push({ room, cell: h.cell && [h.cell.x, h.cell.y], p4cell: w.hero.cell, w: h.w, p4w: w.hero.w, Zh: inp.Zh, p4Zh: r && r.Zh }); }
    R.I2 = { ok: bad.length === 0 && n === 29, rooms: n, fallbackRooms: fallback, maxZhDiff: maxDz, bad: bad.slice(0, 5) }; }
  /* ---------------------------------------------------------------- I3 Z */
  { const bad = [], rows = []; for (const room of big) { const inp = MD.input(cx, room, { fill: false }), win = MD.window(cx, room), fl = cx.flatU, { W, H } = inp; let nP = 0, nNaN = 0, mism = 0, mn = Infinity, wrong = 0;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const p = (y + win.y0) * cx.Wp + x + win.x0, q = y * W + x, fin = Number.isFinite(inp.prof[q]); if (fl.face[p]) { nP++; if (!fin) wrong++; else { const z = fl.Z[p] - inp.maq.wmin + 84; if (Math.abs(z - inp.prof[q]) > 1e-3 && inp.ids[q] !== 7) mism++; if (inp.prof[q] < mn) mn = inp.prof[q]; } } else { nNaN++; if (fin && inp.ids[q] !== 7) wrong++; } }
      if (wrong || mism || Math.abs(mn - 84) > 1e-3) bad.push({ room, wrong, mism, min: mn }); rows.push({ room, painted: nP, empty: nNaN, minZ: +mn.toFixed(4) }); }
    R.I3 = { ok: bad.length === 0, bad, rows }; }
  /* ---------------------------------------------------------------- I4 normals / ids */
  { const bad = []; for (const room of big.slice(0, 3)) { const inp = MD.input(cx, room, {}), { W, H } = inp; let nz = 0, hero = 0, off = 0; for (let q = 0; q < W * H; q++) { if (inp.ids[q] === 0) { if (Number.isFinite(inp.prof[q])) off++; continue; } if (inp.ids[q] === 7) { hero++; continue; }
        const l = Math.hypot(inp.nrm[q * 3], inp.nrm[q * 3 + 1], inp.nrm[q * 3 + 2]); if (Math.abs(l - 1) > 1e-6) nz++; if (![1, 3, 5, 8].includes(inp.ids[q])) off++; }
      if (nz || off || !(inp.heroVisible > 0 && hero === inp.heroVisible)) bad.push({ room, nonUnit: nz, badIds: off, hero, visible: inp.heroVisible }); }
    R.I4 = { ok: bad.length === 0, bad }; }
  /* ---------------------------------------------------------------- I5 the silhouette */
  { const bad = []; for (const w of P4.windows) { const mine = cx.byRoom.get(w.room); if (!mine || mine.px !== w.silhouettePx) bad.push({ room: w.room, mine: mine && mine.px, p4: w.silhouettePx }); } R.I5 = { ok: bad.length === 0, bad: bad.slice(0, 5) }; }
  /* ---------------------------------------------------------------- G1 gain */
  { const room = quick[0], inp1 = MD.input(cx, room, {}), inpU = MD.input(cx, room, { gain: 1 }), g = 3, ig = MD.input(cx, room, { gain: g }), fl = cx.flatF, win = MD.window(cx, room), gz = cx.gz;
    const exact = same(inp1.prof, inpU.prof) && same(inp1.rgb, inpU.rgb) && inp1.Zh === inpU.Zh; let maxRes = 0, n = 0, byH = new Map(), spread = 0, wrongPx = 0;
    for (let y = 0; y < win.H; y += 3) for (let x = 0; x < win.W; x += 3) { const p = (y + win.y0) * cx.Wp + x + win.x0; if (!fl.face[p] || fl.cls[p] !== 2 || fl.face[p] !== 1) continue; const t = fl.tid[p]; if (t < 0) continue; const h = cx.scU.HT[t]; if (Number.isNaN(h)) continue;
      const res = MD.wGain(cx, p, fl, g) - fl.Z[p], want = -(g - 1) * gz * h; n++; maxRes = Math.max(maxRes, Math.abs(res - want)); const k = h.toFixed(4), v = byH.get(k); if (v === undefined) byH.set(k, res); else spread = Math.max(spread, Math.abs(v - res)); if (Math.abs(res) < 1e-9 && Math.abs(h) > 1e-6) wrongPx++; }
    // g only moves the points that have a height: a pixel at height 0 does not change
    const onGround = (() => { let m = 0, c = 0; for (let y = 0; y < win.H; y += 3) for (let x = 0; x < win.W; x += 3) { const p = (y + win.y0) * cx.Wp + x + win.x0; if (!fl.face[p] || fl.cls[p] !== 2 || fl.face[p] !== 1) continue; const t = fl.tid[p]; if (t < 0 || cx.scU.HT[t] !== 0) continue; c++; m = Math.max(m, Math.abs(MD.wGain(cx, p, fl, g) - fl.Z[p])); } return { n: c, maxDiff: m }; })();
    R.G1 = { ok: exact && n > 100 && maxRes < 1e-4 && spread < 1e-4 && onGround.maxDiff < 1e-4 && ig.maq.gain === g && MD.dacGain(T) > 4.2 && MD.dacGain(T) < 4.3, exact, samples: n, maxResidual: maxRes, sameHeightSpread: spread, groundPx: onGround, dacGain: MD.dacGain(T) }; }
  /* ---------------------------------------------------------------- G2 the shift of a terrace jump (5.81 cells) at pose 1.5, Z0 100 */
  { const Kc = P4.records.find((r) => r.room === 20).Kc, h = 5.81, s1 = MD.jumpShift(T, h, 1, 1.5, 100, Kc), g4 = MD.dacGain(T), sD = MD.jumpShift(T, h, g4, 1.5, 100, Kc), sh = MD.jumpShift(T, h, 1, 1.5, 100, 1);
    R.G2 = { ok: s1 > 0 && sD > s1 * 3.5 && sD < s1 * 4.3 && Math.abs(g4 - 3 * Math.SQRT2) < 1e-9, Kc, shiftExact: s1, shiftDac: sD, ratio: sD / s1, dacGain: g4, perKc1: sh }; }
  /* ---------------------------------------------------------------- P1 the pose */
  { const room = quick[0], { rm } = exports.prep(ctx, room, 3, 1, true), tx = 1.5, ty = 0, wp = DEP.warp(rm, tx, ty), { NW, NH, ss, W } = rm, win = rm._win; let sn = 0, dn = 0, sf = 0, df = 0, nn = 0, nf = 0; const uhub = rm.uh, thr = 0.2 * (rm.Kc ? 24 / rm.Kc : 1);
    for (let idx = 0; idx < win.length; idx += 7) { const w = win[idx]; if (w < 0) continue; const sy = w >>> 16, sx = w & 0xffff, p = ((sy / ss) | 0) * W + ((sx / ss) | 0); if (!rm.V[p] || rm.hero[p]) continue; const du = rm.uimg[p] - uhub, d = (idx % NW) - sx;
      if (du > thr) { dn += d; nn++; } else if (du < -thr) { df += d; nf++; } }
    const meanNear = nn ? dn / nn : NaN, meanFar = nf ? df / nf : NaN, sNear = DEP.shiftOf(rm, 0, 0, tx, ty);
    // the pivot: pixels of the hero billboard do not move at any pose
    const hp = rm.hero; let hmove = 0; { const w0 = DEP.warp(rm, 0, 0); let c0 = 0, c1 = 0; for (let i = 0; i < hp.length; i++) { if (w0.hero[i] > 0.5) c0++; if (wp.hero[i] > 0.5) c1++; } hmove = Math.abs(c0 - c1); }
    R.P1 = { ok: nn > 50 && meanNear < -1 && (!nf || meanFar > 1) && hmove < 5, meanShiftNearSub: meanNear, meanShiftFarSub: meanFar, nearSamples: nn, farSamples: nf, heroPxDiffPose0vsPose: hmove }; void NH; void sNear; }
  /* ---------------------------------------------------------------- X0 cross with P4 */
  { const bad = [], tab = [], at0 = []; const list = o.cross || big; for (const room of list) { const U = exports.uncovered(ctx, room, [0, 0]); const r0 = P4.records.find((q) => q.room === room && q.variant === 'primary' && q.pose[0] === 0 && q.pose[1] === 0);
      // pose 0: nothing is uncovered except what the hero billboard hides
      const { rm } = exports.prep(ctx, room, 3, 1, false), wp = DEP.warp(rm, 0, 0), m = exports.inRoom(ctx, room); let hidden = 0, notHero = 0; for (let i = 0; i < m.length; i++) if (m[i] && wp.cov[i] === 0) { hidden++; } void notHero;
      const geo = exports.geometryUncovered(ctx, room, [0, 0]); if (hidden !== 0) bad.push({ room, pose: [0, 0], uncovered: hidden }); at0.push({ room, uncovered: hidden, geometryOnly: geo }); void r0; void U;
      for (const pose of (o.poses || exports.HOLE_POSES)) { const u = exports.uncovered(ctx, room, pose), p = P4.records.find((q) => q.room === room && q.variant === 'primary' && q.pose[0] === pose[0] && q.pose[1] === pose[1]); tab.push({ room, pose, A1: u.uncovered, P4: p ? p.holePx : null, sil: u.silhouettePx }); } }
    R.X0 = { ok: bad.length === 0, bad, pose0: at0, table: tab }; }
  return R;
};

/* the cross with P4's huecos.json: per room and pose, the pixels of the room that the A1 splat leaves uncovered (cov == 0, `all`; `geo` = the ones no GEOMETRY pixel reaches, the hero billboard not counted) against P4's holePx (primary hero plane) */
exports.cross = function (ctx, rooms, poses) {
  const rows = []; for (const room of rooms) for (const pose of poses) { const u = exports.uncovered(ctx, room, pose), p = ctx.P4.records.find((q) => q.room === room && q.variant === 'primary' && q.pose[0] === pose[0] && q.pose[1] === pose[1]);
    rows.push({ room, pose, A1: u.uncovered, geo: exports.geometryUncovered(ctx, room, pose), P4: p ? p.holePx : null, sil: u.silhouettePx }); } return rows;
};

/* the pixels of the room that NO geometry pixel reaches (the winner table of the last warp: a destination sub-sample won by a source that is the hero billboard does not count as geometry): the figure P4's holePx is about */
exports.geometryUncovered = function (ctx, room, pose) {
  const { inp, rm } = exports.prep(ctx, room, 3, 1, false), m = exports.inRoom(ctx, room); ctx.DEP.warp(rm, pose[0], pose[1]); const { ss, NW, W, H } = rm, win = rm._win; let n = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (!m[i]) continue; let c = 0; for (let a = 0; a < ss && !c; a++) for (let q = 0; q < ss; q++) { const wv = win[(y * ss + a) * NW + x * ss + q]; if (wv < 0) continue; const sy = wv >>> 16, sx = wv & 0xffff, p = ((sy / ss) | 0) * W + ((sx / ss) | 0); if (rm.V[p] && !rm.hero[p]) { c = 1; break; } } if (!c) n++; }
  void inp; return n;
};
