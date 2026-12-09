/* STAGE 5 (mode 7), V17 "STILL SCENE" (E.s5.still + the still path of E.s5.depthview): the scene does not move with the pose; the pose only tilts the shadow (halo < 0) and the light edge (halo > 0). Gates:
   S1   the static layer = the A1 depth pass at pose (0, 0) with halo 0 (the frame of E.s5.depth.fx(rm, 0, 0, { light: 0 }), byte for byte) and the still frame at halo 0 IS that layer;
   S2   halo 0: the frame is the same at the poses (1,0), (-1,0), (0,-1), (0,1), (0.5,0.5); halo != 0: the pixels that differ from the static layer are only inside the layer mask (shadow: top faces; edge: painted pixels), the hero (id 7) never changes;
   S3   continuity and monotonicity over halo in {-1, -0.5, -0.2, -0.05, 0, 0.05, 0.2, 0.4, 0.7, 1} (the mean change against halo 0 grows with |halo| on each side, 0.05 is a small step);
   S4   sign and mask: a shadow never raises a pixel, an edge never lowers one; the core of the umbra at halo -1 is <= SHAD + 3 in luma; |v| = 0 (the centre pose with v0 = 0) = no shadow and no edge at any halo;
   S5   (a synthetic tower, exact geometry) the shadow falls on the side of v, its length is height x |v|, it grows with the height and with |v|, it is zero at |v| = 0, and the light edge is on the side that looks toward the light (the cast side is the opposite one);
   S6   the frame of the still scene reports a zero shift at every pose (hero, route, marks and click read it: they do not move); through the viewer's scheduler: still ON and OFF do not share a frame (OFF = the splat of main, byte for byte the golden frame (1,0)), the pose of the still frame is cached per halo;
   S7   named mutations (each must turn the suite red): the floor moves with the pose, the sign inverted, v independent of the pose, a face-2 receiver treated as face 1, the pose layer stored under the key of the splat frames.   node tools/test_scene25d_still.js */
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');
const md5 = (a) => crypto.createHash('md5').update(Buffer.from(a.buffer, a.byteOffset, a.byteLength)).digest('hex');
const gold = (fr) => { const h = crypto.createHash('md5'); h.update(Buffer.from(fr.rgba.buffer, fr.rgba.byteOffset, fr.rgba.byteLength)); h.update(JSON.stringify([fr.w, fr.h])); return h.digest('hex'); };   // the hash of tools/s5_v17_hashes.js: the pixels AND [w, h]
const luma = (a, o) => 0.299 * a[o] + 0.587 * a[o + 1] + 0.114 * a[o + 2];
const SRC = (f) => fs.readFileSync(path.join(__dirname, '../src/s5/' + f), 'utf8');
(async () => {
  const fx = await require('./s5_fixture.js').setup(['s5/paint', 's5/depth', 's5/still', 's5/depthview']), { E, S, terH, route, ok } = fx, MODEL = (E.s5.still.HYP.MODEL = 'shadow'), H = require('./s5_v16_hashes.js'), SC = E.s5.scene, PNT = E.s5.paint;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const load = (file, patch) => { let s = SRC(file); if (file === 'still.js') s = s.replace("MODEL: 'projection'", "MODEL: 'shadow'"); /* V17b: this suite reads the SHADOW / EDGE model of V17, a test flag now (HYP.MODEL) */ if (patch) { if (!s.includes(patch[0])) throw new Error('mutation anchor missing: ' + patch[0].slice(0, 50)); s = s.replace(patch[0], patch[1]); } vm.runInThisContext(s, { filename: 'src/s5/' + file }); };
  const reload = () => { load('depth.js'); load('still.js'); load('depthview.js'); };
  const build = (id) => { const sc = SC.build(S, id, { terH, ps: 2, route, ...H.BASE, ...H.FXO, conv: 'fondo' }), fl = PNT.flat(sc), inp = E.s5.depth.input(sc, fl, {}); return { sc, fl, inp, rm: E.s5.depth.prepare(inp) }; };
  const KW = H.KW, kw0 = { ...KW, light: 0 };

  /* ---------- the real room (17, fondo) ---------- */
  const R = build(17), D = () => E.s5.depth, ST = () => E.s5.still;
  const base = D().fx(R.rm, 0, 0, kw0), zero = [0, 0];
  const lay = (pose, halo, o) => ST().layer(R.sc, R.fl, base, R.rm, pose, halo, o);
  ok('S1 the static layer = the A1 pass at pose (0, 0) with halo 0 (E.s5.still.baseFrame)', md5(ST().baseFrame(R.rm, KW).rgba) === md5(base.rgba));
  ok('S1 the still frame at halo 0 IS the static layer (any pose, same bytes)', md5(lay([0, 0], 0).rgba) === md5(base.rgba) && md5(lay([1, 0], 0).rgba) === md5(base.rgba));
  { const POSES = [[1, 0], [-1, 0], [0, -1], [0, 1], [0.5, 0.5]], hs = POSES.map((p) => md5(lay(p, 0).rgba)); ok('S2 halo 0: the frame is identical at the five poses', hs.every((h) => h === md5(base.rgba)), hs); }
  const z = base.rgba, n = z.length / 4, CROP = D().HYP.CROP, inp = R.inp, face = R.fl.face, Wp = R.fl.Wp, org = base.org, w = base.w;
  const faceAt = (i) => { const x = i % w, y = (i - x) / w; return face[(y + org[1]) * Wp + x + org[0]]; }, idAt = (i) => { const x = i % w, y = (i - x) / w; return inp.ids[(y + CROP) * inp.W + x + CROP]; };
  const diffs = (a) => { const out = []; for (let i = 0; i < n; i++) { const o = i * 4; if (a[o] !== z[o] || a[o + 1] !== z[o + 1] || a[o + 2] !== z[o + 2]) out.push(i); } return out; };
  { const A = lay([1, 0], -1), B = lay([1, 0], 0.7), da = diffs(A.rgba), db = diffs(B.rgba);
    ok('S2 halo -1 at (1, 0): something changes, and only on the top faces (face 1), never on the hero', da.length > 0 && da.every((i) => faceAt(i) === 1 && idAt(i) !== 7), { n: da.length });
    ok('S2 halo 0.7 at (1, 0): something changes, only on painted pixels, never on the hero', db.length > 0 && db.every((i) => faceAt(i) > 0 && idAt(i) !== 7), { n: db.length });
    console.log(`   room 17 fondo (1, 0): shadow ${da.length} px (${A.shadowPct.toFixed(2)} % of the frame in umbra), edge ${db.length} px (${B.rimPct.toFixed(2)} %)`); }
  /* S1 / S2 on every scene of the fixed set: the five rooms + the union, fondo and piso (fast blurs, the page's KW) */
  { const IDS = fx.IDS, bad = [], rows = []; for (const row of ['fondo', 'piso']) for (const id of [...IDS, 'union']) { const sc = SC.build(S, id === 'union' ? IDS : id, { terH, ps: 2, route, ...H.BASE, ...H.FXO, conv: row }), fl = PNT.flat(sc), rm = E.s5.depth.prepare(E.s5.depth.input(sc, fl, {})), b0 = E.s5.depth.fx(rm, 0, 0, kw0), z0 = b0.rgba, n0 = z0.length / 4, w0 = b0.w, o0 = b0.org, key = `${row}|${id}`;
      if (md5(ST().baseFrame(rm, KW).rgba) !== md5(z0)) bad.push('S1 ' + key);
      for (const p of [[1, 0], [-1, 0], [0, -1], [0, 1], [0.5, 0.5]]) if (md5(ST().layer(sc, fl, b0, rm, p, 0).rgba) !== md5(z0)) bad.push('S2 halo 0 ' + key + ' ' + p);
      for (const [halo, pp] of [[-1, [1, 0]], [-1, [-1, 0]], [0.7, [1, 0]], [0.7, [0, -1]]]) { const f = ST().layer(sc, fl, b0, rm, pp, halo); let out = 0, hero = 0, cnt = 0;
        for (let i = 0; i < n0; i++) { const o = i * 4; if (f.rgba[o] === z0[o] && f.rgba[o + 1] === z0[o + 1] && f.rgba[o + 2] === z0[o + 2]) continue; cnt++; const x = i % w0, y = (i - x) / w0, fc = fl.face[(y + o0[1]) * fl.Wp + x + o0[0]]; if (halo < 0 ? fc !== 1 : !fc) out++; if (rm.inp.ids[(y + CROP) * rm.inp.W + x + CROP] === 7) hero++; }
        if (out || hero) bad.push(`S2 mask ${key} halo ${halo} ${pp}: ${out} outside, ${hero} hero`); }
      rows.push(key); }
    ok(`S1 / S2 on ${rows.length} scenes (five rooms + union, fondo and piso): the static layer = the A1 pass at pose 0, halo 0 identical at five poses, the pixels that change lie inside the layer mask (0 outside, 0 on the hero)`, bad.length === 0, bad.slice(0, 5)); }
  /* S3 */
  const HS = [-1, -0.5, -0.2, -0.05, 0, 0.05, 0.2, 0.4, 0.7, 1], POSE = [1, 0], RR = {}, mean = {}, mx = {};
  for (const h of HS) { RR[h] = lay(POSE, h); const a = RR[h].rgba; let s = 0, m = 0; for (let i = 0; i < n; i++) { const o = i * 4; let d = 0; for (let c = 0; c < 3; c++) d = Math.max(d, Math.abs(a[o + c] - z[o + c])); s += d; if (d > m) m = d; } mean[h] = s / n; mx[h] = m; }
  const mono = (hs) => hs.every((h, k) => k === 0 || mean[h] > mean[hs[k - 1]]);
  ok('S3 monotonic: the change from halo 0 grows with |halo| on both sides', mono([0, 0.05, 0.2, 0.4, 0.7, 1]) && mono([0, -0.05, -0.2, -0.5, -1]), mean);
  ok('S3 continuous: halo +-0.05 is a small step (max <= 1/4 of the max at +-1 + 1, mean < 20 % of the mean at +-0.4 / -0.5)', mx[0.05] <= 0.25 * mx[1] + 1 && mx[-0.05] <= 0.25 * mx[-1] + 1 && mean[0.05] < 0.2 * mean[0.4] && mean[-0.05] < 0.2 * mean[-0.5], { mx, mean });
  /* S4 */
  { const N = RR[-0.5].rgba, Pp = RR[0.7].rgba, M1 = RR[-1].rgba; let up = true, down = true, tn = 0, tp = 0, minL = 1e9;
    for (let i = 0; i < n; i++) { const o = i * 4, ln = luma(N, o), lp = luma(Pp, o), l0 = luma(z, o); if (ln !== l0) { tn++; if (ln > l0 + 1e-9) down = false; } if (lp !== l0) { tp++; if (lp < l0 - 1e-9) up = false; } if (M1[o] !== z[o]) minL = Math.min(minL, luma(M1, o)); }
    const SH = ST().HYP.SHAD, ls = 0.299 * SH[0] + 0.587 * SH[1] + 0.114 * SH[2];
    ok('S4 a shadow never raises a pixel, an edge never lowers one', up && down && tn > 0 && tp > 0, { tn, tp });
    ok('S4 the core of the umbra at halo -1 is SHAD (luma <= SHAD + 3)', minL <= ls + 3, { minL, ls });
    let none = true; for (const h of [-1, -0.4, 0.4, 1]) { const f = ST().layer(R.sc, R.fl, base, R.rm, [0, 0], h); if (md5(f.rgba) !== md5(z) || f.shadowPct || f.rimPct) none = false; }
    ok('S4 |v| = 0 (centre pose, v0 = 0): no shadow and no edge at any halo', none);
    ok('S4 the frame has no NaN and every sample is in 0..255 at halo -1 and 1', [-1, 1].every((h) => RR[h].rgba.every((v) => v >= 0 && v <= 255))); }
  /* S6 */
  ok('S6 the shift of the still frame is zero at every pose (hero, route, marks and click do not move)', [[1, 0], [-1, 0], [0, -1], [0.5, 0.5]].every((p) => { const f = lay(p, -1), d = f.shift(37, 91); return d[0] === 0 && d[1] === 0 && f.still === true; }));
  ok('S6 the frame keeps the geometry of the static layer (w, h, org)', RR[-1].w === base.w && RR[-1].h === base.h && RR[-1].org.join() === base.org.join());
  /* the scheduler */
  const drive = async (c, f, tx, ty, light, opts) => { let r = c.request(R.sc, f, tx, ty, light, undefined, opts); for (let k = 0; k < 4000 && c.pending(); k++) { await sleep(5); r = c.request(R.sc, f, tx, ty, light, undefined, opts); } return r; };
  const viewer = async (tag) => { const c = E.s5.depthview.create({}), out = {};
    out.s1 = await drive(c, R.fl, 1, 0, -1, { still: true }); out.s0 = await drive(c, R.fl, 0, 0, 0, { still: true }); out.sAgain = c.request(R.sc, R.fl, 1, 0, -1, undefined, { still: true }); out.sOn = c.request(R.sc, R.fl, -1, 0, -1, undefined, { still: true });
    out.off = await drive(c, R.fl, 1, 0, 0.4, undefined); out.on4 = c.request(R.sc, R.fl, 1, 0, 0.4, undefined, { still: true }); c.dispose(); return out; };
  const V = await viewer('base'), G = JSON.parse(fs.readFileSync(require('./s5_v17_hashes.js').GOLDEN, 'utf8'));
  ok('S6 the scheduler serves the still frame: the static layer is computed once (pose (0,0), halo 0 = the A1 pass), the pose layer is cached', V.s1 && V.s1.still && md5(V.s0.rgba) === md5(z) && V.sAgain === V.s1);
  ok('S6 still ON and still OFF do not share a frame: OFF at (1, 0) is the golden splat frame of main (frame_1_0), ON is not', gold(V.off) === G['fondo|page|ps2|17|frame_1_0'] && !V.off.still && V.on4.still && md5(V.on4.rgba) !== md5(V.off.rgba));
  ok('S2 through the scheduler: the static layer is the same object at every pose (the pose layer only differs where the halo acts)', V.s1.rgba !== V.sOn.rgba && md5(V.s0.rgba) === md5(z));

  /* ---------- the synthetic tower (exact geometry) ---------- */
  const synth = (heights, pose, halo, o) => { const N = 32, PS = 8, w2 = N * PS, CR = D().HYP.CROP, HT = new Float32Array(N * N); for (const [tx, ty, h] of heights) HT[ty * N + tx] = h;
    const tid = new Int32Array(w2 * w2), face = new Uint8Array(w2 * w2); for (let y = 0; y < w2; y++) for (let x = 0; x < w2; x++) { tid[y * w2 + x] = Math.floor(y / PS) * N + Math.floor(x / PS); face[y * w2 + x] = 1; }
    const sc = { T: { invAtZ: (px, py) => [px / PS, py / PS] }, HT, Wc: N, Hc: N, paint: {}, sideDir: 1 }, fl = { face, tid, Wp: w2, ht: null }, rgba = new Uint8ClampedArray(w2 * w2 * 4); for (let i = 0; i < rgba.length; i += 4) { rgba[i] = rgba[i + 1] = rgba[i + 2] = 128; rgba[i + 3] = 255; }
    const bs = { w: w2, h: w2, org: [0, 0], rgba }, rm = { inp: { ids: new Uint8Array((w2 + 2 * CR) * (w2 + 2 * CR)), W: w2 + 2 * CR } }, f = ST().layer(sc, fl, bs, rm, pose, halo, o);
    const ch = []; for (let i = 0; i < w2 * w2; i++) if (f.rgba[i * 4] !== 128) ch.push(i); return { f, ch, PS, w2, N }; };
  const ext = (r) => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const i of r.ch) { const x = (i % r.w2 + 0.5) / r.PS, y = (Math.floor(i / r.w2) + 0.5) / r.PS; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return { x0, x1, y0, y1 }; };
  const T8 = [[20, 20, 8]], T4 = [[20, 20, 4]], KX = ST().HYP.K, tol = 0.6;
  { const a = ext(synth(T8, [1, 0], -1)), b = ext(synth(T4, [1, 0], -1)), c = ext(synth(T8, [2, 0], -1)), d = ext(synth(T8, [-1, 0], -1)), e = ext(synth(T8, [0, -1], -1)), L8 = 8 * KX, L4 = 4 * KX, L16 = 8 * 2 * KX, Ly = 8 * KX * ST().HYP.KY;
    ok(`S5 the shadow falls on the side of v: pose (1, 0) casts to +x, from the east edge of the tower (x = 21) to 21 + height x |v| = ${(21 + L8).toFixed(2)} (measured ${a.x1.toFixed(2)}), nothing west of the tower (the penumbra reaches its sides, never past its west edge)`, Math.abs(a.x1 - (21 + L8)) < tol && a.x0 >= 20, a);
    ok(`S5 the shadow grows with the height (4 cells: ${(21 + L4).toFixed(2)}, measured ${b.x1.toFixed(2)}) and with |v| (pose 2: ${(21 + L16).toFixed(2)}, measured ${c.x1.toFixed(2)})`, Math.abs(b.x1 - (21 + L4)) < tol && b.x1 < a.x1 - 0.8 && Math.abs(c.x1 - (21 + L16)) < tol && c.x1 > a.x1 + 1.5);
    ok(`S5 pose (-1, 0) casts to -x (x0 ${d.x0.toFixed(2)} ~ ${(20 - L8).toFixed(2)}), pose (0, -1) casts to -y (y0 ${e.y0.toFixed(2)} ~ ${(20 - Ly).toFixed(2)}, shorter: KY)`, Math.abs(d.x0 - (20 - L8)) < tol && d.x1 <= 21 && Math.abs(e.y0 - (20 - Ly)) < tol && e.y1 <= 21); }
  ok('S5 |v| = 0: no shadow (the same tower at the centre pose, halo -1)', synth(T8, [0, 0], -1).ch.length === 0 && synth(T8, [0, 0], 1).ch.length === 0);
  { const r = synth(T8, [1, 0], 1), e = ext(r), r2 = synth(T8, [-1, 0], 1), e2 = ext(r2), inner = (x) => x > 1 && x < 31;
    const east = (rr) => rr.ch.filter((i) => inner((i % rr.w2) / rr.PS) && inner(Math.floor(i / rr.w2) / rr.PS)).map((i) => (i % rr.w2 + 0.5) / rr.PS);
    const ex = east(r), ex2 = east(r2);
    ok('S5 the light edge is on the side that faces the light: pose (1, 0) lights the WEST edge of the tower (the shadow side is the east one), pose (-1, 0) the east one', ex.length > 0 && Math.max(...ex) < 20.9 && ex2.length > 0 && Math.min(...ex2) > 20.1, { ex: [Math.min(...ex), Math.max(...ex)], ex2: [Math.min(...ex2), Math.max(...ex2)] }); }
  /* ---------- the mutations ---------- */
  const hashSuite = async () => { // the cheap, decisive part of the suite on a fresh load: returns the names of the gates that fail
    const bad = []; const Rm = build(17), b0 = E.s5.depth.fx(Rm.rm, 0, 0, kw0), L = (p, h) => E.s5.still.layer(Rm.sc, Rm.fl, b0, Rm.rm, p, h);
    const poses = [[1, 0], [-1, 0], [0, -1]], h0 = poses.map((p) => md5(L(p, 0).rgba)); if (!h0.every((h) => h === md5(b0.rgba))) bad.push('S2 floor still');
    const sh = L([1, 0], -1), le = L([-1, 0], -1); if (sh.shadowPct <= 0 || md5(sh.rgba) === md5(le.rgba)) bad.push('S5 pose changes the shadow');
    { const q = synth(T8, [1, 0], -1), e = ext(q); if (!(e.x1 > 21.5 && e.x0 >= 20)) bad.push('S5 side'); const q0 = synth(T8, [0, 0], -1); if (q0.ch.length) bad.push('S5 zero at |v| = 0'); const q4 = ext(synth(T4, [1, 0], -1)); if (!(q4.x1 < e.x1 - 0.8)) bad.push('S5 height'); }
    { const c = E.s5.depthview.create({}), r0 = await drive2(c, Rm, 1, 0, 0, { still: true }); if (!r0 || md5(r0.rgba) !== md5(b0.rgba)) bad.push('S2 static layer = pose (0, 0)'); c.dispose(); }
    { const f = ST().layer(Rm.sc, Rm.fl, b0, Rm.rm, [1, 0], -1); const zz = b0.rgba; let off = 0; for (let i = 0; i < f.rgba.length / 4; i++) { const o = i * 4; if (f.rgba[o] !== zz[o] || f.rgba[o + 1] !== zz[o + 1] || f.rgba[o + 2] !== zz[o + 2]) { const x = i % f.w, y = (i - x) / f.w; if (Rm.fl.face[(y + b0.org[1]) * Rm.fl.Wp + x + b0.org[0]] !== 1) off++; } } if (off) bad.push('S2 receivers are face 1 only'); }
    { const f = ST().layer(Rm.sc, Rm.fl, b0, Rm.rm, [1, 0], -0.5), g = ST().layer(Rm.sc, Rm.fl, b0, Rm.rm, [1, 0], -0.5); let up = true; for (let i = 0; i < f.rgba.length; i += 4) if (luma(f.rgba, i) > luma(b0.rgba, i) + 1e-9) up = false; if (!up) bad.push('S4 sign'); }
    { const c = E.s5.depthview.create({}), s1 = await drive2(c, Rm, 1, 0, 0.4, { still: true }), s2 = await drive2(c, Rm, 1, 0, 0.4, undefined); if (s1 === s2 || (s2 && s2.still)) bad.push('S6 keys'); c.dispose(); }
    return bad; };
  const drive2 = async (c, Rm, tx, ty, light, opts) => { let r = c.request(Rm.sc, Rm.fl, tx, ty, light, undefined, opts); for (let k = 0; k < 4000 && c.pending(); k++) { await sleep(5); r = c.request(Rm.sc, Rm.fl, tx, ty, light, undefined, opts); } return r; };
  const MUT = [
    ['a the floor moves with the pose (the static layer is the pass at the pose)', 'depthview.js', ["{ still: true, tx: 0, ty: 0 }", "{ still: true, tx: want.tx, ty: want.ty }"]],
    ['b the sign inverted (a shadow lightens, an edge darkens)', 'still.js', ["const v2 = rgba[o4 + c] * (1 - a) + SH[c] * a; if (v2 < rgba[o4 + c]) rgba[o4 + c] = v2;", "rgba[o4 + c] = rgba[o4 + c] * (1 - a) + (255 - SH[c]) * a;"]],
    ['c v independent of the pose (a fixed tilt)', 'still.js', ["return [v0[0] + HYP.K * tx, v0[1] + HYP.K * HYP.KY * ty];", "return [v0[0] + HYP.K * 1, v0[1] + HYP.K * HYP.KY * 0];"]],
    ['d a face-2 receiver is treated as face 1 (a wall front gets the shadow of a floor)', 'still.js', ["if (face[bp] !== 1 || inp.ids[ip] === 7) continue;", "if (!face[bp] || inp.ids[ip] === 7) continue;"]],
    ['e the pose layer stored under the key of the splat frames', 'depthview.js', ["+ base + '|' + ek; let fr = s.lay.get(lk);", "+ base + '|' + ek; let fr = s.frames.get(fkey(tx, ty, light, base, ek));"], 'frames']
  ];
  const results = [];
  for (const [name, file, patch, kind] of MUT) {
    let s = SRC(file); if (!s.includes(patch[0])) { ok('S7 mutation anchor present: ' + name, false); continue; }
    if (kind === 'frames') { s = s.replace(patch[0], patch[1]); { const A = "s.lay.set(lk, fr); while (s.lay.size > 8) s.lay.delete(s.lay.keys().next().value);", i = s.lastIndexOf(A); s = s.slice(0, i) + "s.frames.set(fkey(tx, ty, light, base, ek), fr);" + s.slice(i + A.length); } } else s = s.replace(patch[0], patch[1]);
    if (file === 'still.js') s = s.replace("MODEL: 'projection'", "MODEL: 'shadow'");
    vm.runInThisContext(s, { filename: 'src/s5/' + file });
    let bad = []; try { bad = await hashSuite(); } catch (e) { bad = ['threw: ' + e.message]; }
    ok(`S7 mutation ${name}: the suite turns red (${bad.join(', ') || 'NOT DETECTED'})`, bad.length > 0); results.push([name, bad]);
    reload(); // the next mutation starts from the clean sources
  }
  { const bad = await hashSuite(); ok('S7 the clean sources pass the same suite (control: no gate red without a mutation)', bad.length === 0, bad); }
  fx.done();
})();
