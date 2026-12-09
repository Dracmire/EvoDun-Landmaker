/* STAGE 5, 5F maqueta, P4: the CHECKS of the depth pack (tools/measure_maqueta5f_profundidad.js, tools/maqueta_profundidad.js) as a function of the context and of the options, so that tools/test_maqueta5f_profundidad.js runs them as they are and
   tools/test_maqueta5f_profundidad_mut.js runs them again on a measure broken on purpose (o: shift {flip, byZ}, zhOther, mutateCut, conv + packFiles, rooms; none is used by the real run).
     G1v  the fused frame the pack sees = the frame of main (sha256 of the `cuadro_main` of P3) and the P3 manifest sha is the one the folder cites
     G1r  the room of every wall READ from the pack = the rule P4 used to derive (first 4-neighbour floor, S N E W, else -1): the same 7 077 values (7 091 before the h20 patch); no wall and no pillar of the pack without a room entry (-1 only where no floor touches)
     G2a  every partition covers EVERY ELEMENT exactly once (the column of the file: a valid cajon of every element of the P3 pack)
     G2b  every partition covers EVERY PAINTED PIXEL exactly once and the union of its cajones = the fused frame of P3, byte for byte (tid, face, seq, Z, pillar ownership), against a reference built from a clean row `fondo`
     G2c  the w of the cajones = the w of the pack: every element lies in the interval of w that the FILE gives for its cajon (the layer partition: in its own layer)
     G2d  the rigid-plane residue is 0 with one cajon per distinct w
     G2e  two builds give the same sha256 of every file of the folder (only when o.determinism)
     G2g  the deep fragments reproduce the frame: the winner of every pixel (layer, element, face) is the one of the pack (0 differences) and w agrees within the 16-bit step
     G3a  a synthetic frame with the answers worked by hand: displacement and width of the hole, grieta / ancho, data behind / no data, four poses
     G3b  two builds give the same huecos.json (only when o.determinism)
     G3c  the hero plane does not move in any pose (synthetic: all 13 poses; real: the Zh used by every room = the w of its hero cell)
     G3d  the jump rule and the creases on a strip worked by hand */
'use strict';
const crypto = require('crypto'), PK = require('./maqueta_capas_pack.js'), D = require('./maqueta_profundidad.js'), M = require('./measure_maqueta5f_profundidad.js'), Y3 = require('./maqueta_capas_pack_checks.js');
exports.FRAME = Y3.FRAME;
exports.KEYS = ['G1v', 'G1r', 'G2a', 'G2b', 'G2c', 'G2d', 'G2e', 'G2g', 'G3a', 'G3b', 'G3c', 'G3d'];
const sha = (a) => crypto.createHash('sha256').update(Buffer.from(a.buffer, a.byteOffset, a.byteLength)).digest('hex');

/* ---------------------------------------------------------------- the synthetic frame (40 x 12), by hand.  zmin = -100, Z = w + 184:
   far plane Z 200 (w 16), near A Z 50 (w -134) at columns 10-13, near B (a STEP of the near plane) Z 200 / 3 (w -117.3333) at columns 14-17, hero plane Z 100 (w -84) at columns 30-31, rows 4-7.  Zh = 100, Kc = 600.
   m = -Kc (1 / Z - 1 / Zh): far +3 px, A -6 px, B -3 px, hero 0, per unit of tx (ty the same on the rows). */
exports.synth = function (hiddenCols) {
  const W = 40, H = 12, win = { W, H }, vx = [], vy = [], vz = [], hx = [], hy = [], hz = [], sil = new Uint8Array(W * H).fill(1), ZF = 200, ZA = 50, ZB = 200 / 3, ZH = 100;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let z = ZF; if (x >= 10 && x <= 13) z = ZA; else if (x >= 14 && x <= 17) z = ZB; else if (x >= 30 && x <= 31 && y >= 4 && y <= 7) z = ZH; vx.push(x); vy.push(y); vz.push(z);
    if (z !== ZF) { const behind = (x >= 10 && x <= 17 && (!hiddenCols || (x >= hiddenCols[0] && x <= hiddenCols[1]))) || (z === ZH); if (behind) { hx.push(x); hy.push(y); hz.push(ZF); } } }
  return { win, vis: { n: vx.length, x: Int32Array.from(vx), y: Int32Array.from(vy), Z: Float64Array.from(vz) }, hid: { n: hx.length, x: Int32Array.from(hx), y: Int32Array.from(hy), Z: Float64Array.from(hz) }, sil, par: { Zh: ZH, Kc: 600 }, wHero: -84, zmin: -100 }; };
/* THE ANSWERS WORKED BY HAND (window 40 x 12, silhouette = all of it, Kc 600, Zh 100: m = -600 (1/Z - 1/100) = far +3, A -6, B -3, hero 0 px per unit of t; every shift is an integer, so the sub-samples move by exact multiples of 3):
   pose (1,0):  covered cols 3-14 and 21-39 (hero rows 4-7: also 30-31); not covered: cols 0-2 (3 wide, no 4x4 square fits: grieta, no data) = 36, cols 15-20 (6 x 12: ancho; the far plane hidden behind A and B lands on 13-20: data) = 72,
                cols 33-34 of the hero rows 4-7 (the far plane behind the hero went there: grieta WITH data) = 8.      -> gd 8, gs 36, ad 72, as 0   (116 px)
   pose (-1,0): far -3, A +6, B +3: not covered cols 7-14 (8 x 12, ancho, hidden far -3 lands on 7-14: data) = 96, cols 37-39 (3 wide, no data) = 36, cols 27-28 of the hero rows (grieta with data) = 8.  -> gd 8, gs 36, ad 96, as 0   (140 px)
   pose (0,-1): far y-3, A y+6, B y+3: rows 9-11 of cols 0-9 and 18-39 (3 high: grieta, no data) = 96; cols 10-13 rows 0-5 (4 x 6: ancho, data) = 24; cols 14-17 rows 0-2 (3 high: grieta with data) = 12; cols 30-31 rows 1-3 (grieta with data) = 6.
                -> gd 18, gs 96, ad 24, as 0   (138 px)
   pose (0,0):  nothing moves: 0.
   partial data (hidden far only behind A, cols 10-13) at pose (1,0): it lands on 13-16, so of cols 15-20 only 15-16 have data: ad 24, as 48; the others as in the full case. -> gd 8, gs 36, ad 24, as 48 */
exports.SYN = {
  full: { '1,0': { gd: 8, gs: 36, ad: 72, as: 0 }, '-1,0': { gd: 8, gs: 36, ad: 96, as: 0 }, '0,-1': { gd: 18, gs: 96, ad: 24, as: 0 }, '0,0': { gd: 0, gs: 0, ad: 0, as: 0 } },
  partial: { '1,0': { gd: 8, gs: 36, ad: 24, as: 48 } } };

exports.run = async function (ctx, o) {
  o = o || {}; const { E, K, MQ, S } = ctx, R = {};
  const B = M.finish(await M.build(ctx, { rooms: o.rooms, shift: o.shift, zhOther: o.zhOther, mutateCut: o.mutateCut, conv: o.conv, packFiles: o.packFiles })), mem = B.mem, rd = mem.rd, { Wp, Hp, n, U, lay, eid, face } = mem, Rm = B.R;
  // the reference frame from a clean row fondo (as P3 G2b)
  const C0 = K.convert(S, 'fondo'), sc0 = K.paint(C0), fl0 = MQ.flat(sc0), ref = { tid: new Int32Array(n).fill(-1), face: new Uint8Array(n), seq: new Int32Array(n).fill(-1), pid: new Int32Array(n).fill(-1), Z: new Float32Array(n) };
  for (let p = 0; p < n; p++) { const f = fl0.face[p]; if (!f) continue; ref.face[p] = f; ref.Z[p] = fl0.Z[p]; if (fl0.pid[p] && fl0.cls[p] === 5) { const q = sc0.pillars[fl0.pid[p] - 1]; ref.pid[p] = q.id; ref.seq[p] = q.seq; ref.tid[p] = sc0.paint.tid[p]; } else { ref.tid[p] = sc0.paint.tid[p]; ref.seq[p] = sc0.paint.seq[p]; } }
  // G1v
  { const img = await E.decodePng(rd.files3 ? rd.files3.get('vistas/cuadro_main.png') : (o.packFiles || PK.readDir(M.P3)).get('vistas/cuadro_main.png')), buf = new Uint8Array(img.width * img.height * 4); for (let p = 0; p < img.width * img.height; p++) for (let k = 0; k < 4; k++) buf[p * 4 + k] = img.channels[k][p];
    R.G1v = { ok: sha(buf) === exports.FRAME && rd.manifest.views.cuadro_main_sha256_pixels === exports.FRAME && B.manifest.source.p3_manifest_sha256 === M.sha((o.packFiles || PK.readDir(M.P3)).get('manifest.json')), hash: sha(buf) }; }
  // G1r: the room the pack gives the walls = the rule P4 derived before the P3-fix put it in the pack
  { const der = D.wallRoomsDerived(rd, ctx), c = rd.elements.muros; let bad = 0, withRoom = 0, none = 0; for (let k = 0; k < c.i.length; k++) { if (c.room[k] !== der.get(c.i[k])) bad++; if (c.room[k] >= 0) withRoom++; else none++; }
    R.G1r = { ok: bad === 0 && c.i.length === 7077 && withRoom === 2206 && none === 4871 && rd.elements.pilares.room.every((r) => r >= 0), differ: bad, walls: c.i.length, withRoom, withoutRoom: none }; }
  // the cajones read back from the FILES
  const cj = {}; for (const [k, v] of B.files) { const m = /^cajones\/cajones_(.+)\.json$/.exec(k); if (m) cj[m[1]] = JSON.parse(v.toString()); }
  const idToK = mem.idToK, boxPx = (c) => { const out = new Int16Array(n).fill(-1); for (let p = 0; p < n; p++) if (face[p]) { const nm = D.LNAME[lay[p]], k = idToK[nm].get(eid[p]); out[p] = c.elements[nm].box[k]; } return out; };
  // G2a
  { const why = []; for (const [id, c] of Object.entries(cj)) { for (const nm of D.LAYERS) { const e = c.elements[nm], N_ = rd.elements[nm][nm === 'pilares' ? 'id' : 'i'].length; if (e.box.length !== N_ || e.id.length !== N_) why.push(`${id}/${nm}: ${e.box.length} != ${N_}`); else for (let k = 0; k < N_; k++) { const b = e.box[k]; if (!(b >= 0 && b < c.boxes.length)) { why.push(`${id}/${nm}[${k}] box ${b}`); break; } } } }
    R.G2a = { ok: why.length === 0 && Object.keys(cj).length === 5, partitions: Object.keys(cj), why }; }
  // G2b
  { const why = [], per = {}; for (const [id, c] of Object.entries(cj)) { const pb = boxPx(c), cnt = new Uint8Array(n), out = { tid: new Int32Array(n).fill(-1), face: new Uint8Array(n), seq: new Int32Array(n).fill(-1), pid: new Int32Array(n).fill(-1), Z: new Float32Array(n) };
      let painted = 0, bad = 0, first = null; for (let b = 0; b < c.boxes.length; b++) for (let p = 0; p < n; p++) if (pb[p] === b) { cnt[p]++; out.tid[p] = U.tid[p]; out.face[p] = U.face[p]; out.seq[p] = U.seq[p]; out.pid[p] = U.pid[p]; out.Z[p] = U.Z[p]; }
      let twice = 0, missing = 0, diff = 0; for (let p = 0; p < n; p++) { if (cnt[p] > 1) twice++; if (face[p] && cnt[p] !== 1) missing++; if (!face[p] && cnt[p]) missing++; if (face[p]) painted++;
        if (out.tid[p] !== ref.tid[p] || out.face[p] !== ref.face[p] || out.seq[p] !== ref.seq[p] || out.pid[p] !== ref.pid[p]) { diff++; if (!first) first = { p, got: [out.tid[p], out.face[p], out.seq[p], out.pid[p]], want: [ref.tid[p], ref.face[p], ref.seq[p], ref.pid[p]] }; } else if (ref.face[p] && Math.abs(out.Z[p] - ref.Z[p]) > rd.manifest.w16.step / 2 + 2e-5) diff++; }
      per[id] = { painted, twice, missing, diff, first }; if (twice || missing || diff) why.push(id); }
    R.G2b = { ok: why.length === 0 && Object.keys(per).length === 5, why, per }; }
  // G2c
  { const why = []; for (const [id, c] of Object.entries(cj)) { const lo = c.boxes.map((b) => (b.lo === null ? -Infinity : b.lo)), hi = c.boxes.map((b) => (b.hi === null ? Infinity : b.hi)); let bad = 0;
      for (const nm of D.LAYERS) { const w = nm === 'pilares' ? rd.elements.pilares.cap.map((q) => q[2]) : rd.elements[nm].w; for (let k = 0; k < w.length; k++) { const b = c.elements[nm].box[k]; if (c.method === 'layer') { if (b !== D.LAYERS.indexOf(nm)) bad++; } else if (!(w[k] >= lo[b] && w[k] < hi[b])) bad++; } }
      if (bad) why.push(`${id}: ${bad} elements outside the interval of their cajon`); }
    R.G2c = { ok: why.length === 0, why }; }
  // G2d: one cajon per distinct w -> residue 0
  { const idx = new Map(), Z = [], box = []; for (let p = 0; p < n; p++) if (face[p]) { const w = U.Z[p]; let k = idx.get(w); if (k === undefined) { k = idx.size; idx.set(w, k); } Z.push(w - mem.zminG + D.HYP.Z_NEAR); box.push(k); }
    const med = new Array(idx.size); for (const [w, k] of idx) med[k] = w - mem.zminG + D.HYP.Z_NEAR; const res = D.residue({ n: Z.length, Z: Float64Array.from(Z), box: Int32Array.from(box) }, med, mem.parG, D.POSES); let mx = 0; for (const r of res) for (const b of r.boxes) if (b.max > mx) mx = b.max;
    R.G2d = { ok: mx === 0 && idx.size > 1, cajones: idx.size, maxResidue: mx }; }
  // G2g
  { const d = Rm.deep, pilPx = (() => { let c = 0; for (let p = 0; p < n; p++) if (lay[p] === 3) c++; return c; })();
    R.G2g = { ok: d.winnersMismatch === 0 && d.winnersCompared > 0 && d.pillarsVisible === pilPx && d.wMaxErrorWinners.piso <= rd.manifest.w16.step / 2 + 2e-5 && d.wMaxErrorWinners.muros <= rd.manifest.w16.step / 2 + 2e-5 && d.wMaxErrorWinners.escaleras <= rd.manifest.w16.step / 2 + 2e-5, deep: d, pillarPixelsOfTheFrame: pilPx }; }
  // G2e / G3b
  if (o.determinism) { const B2 = M.finish(await M.build(ctx, { rooms: o.rooms, shift: o.shift, zhOther: o.zhOther, mutateCut: o.mutateCut, conv: o.conv, packFiles: o.packFiles })), diff = []; for (const [k, v] of B.files) if (M.sha(v) !== M.sha(B2.files.get(k))) diff.push(k);
    R.G2e = { ok: diff.length === 0 && B.files.size === B2.files.size, files: B.files.size, diff, manifestSha: M.sha(B.files.get('manifest.json')) }; R.G3b = { ok: M.sha(B.files.get('huecos/huecos.json')) === M.sha(B2.files.get('huecos/huecos.json')), sha: M.sha(B.files.get('huecos/huecos.json')) }; }
  // G3a: the synthetic frame, four poses, two variants of the data behind
  { const why = [], got = {}, S0 = exports.synth(), poses = [[1, 0], [-1, 0], [0, -1], [0, 0]];
    const hp = D.heroPlane([{ x: 30, y: 4, id: 0, w: S0.wHero }], 16, { zhOther: o.zhOther }), Zh = hp.w - S0.zmin + D.HYP.Z_NEAR, par = { Zh, Kc: 600 };
    const count = (S1, [tx, ty]) => { const h = D.holes(S1.vis, S1.hid, S1.win, par, tx, ty, S1.sil, o.shift); const c = { gd: 0, gs: 0, ad: 0, as: 0 }; for (let p = 0; p < S1.win.W * S1.win.H; p++) if (h.unc[p]) { const wide = h.cls[p] === 2, dat = h.data[p] === 1; if (wide) c[dat ? 'ad' : 'as']++; else c[dat ? 'gd' : 'gs']++; } return c; };
    for (const [tx, ty] of poses) { const k = tx + ',' + ty, c = count(S0, [tx, ty]); got[k] = c; const w = exports.SYN.full[k]; if (JSON.stringify(c) !== JSON.stringify(w)) why.push(`pose ${k}: ${JSON.stringify(c)} != ${JSON.stringify(w)}`); }
    const S1 = exports.synth([10, 13]), c1 = count(S1, [1, 0]); if (JSON.stringify(c1) !== JSON.stringify(exports.SYN.partial['1,0'])) why.push(`partial: ${JSON.stringify(c1)} != ${JSON.stringify(exports.SYN.partial['1,0'])}`);
    // the displacement of each plane: -Kc (1 / Z - 1 / Zh) (tx, ty)
    const sh = (Z, t) => D.shift(Z, par.Zh, par.Kc, t[0], t[1], o.shift).map((v) => Math.round(v * 1e6) / 1e6), want = [[200, [1, 0], [3, 0]], [50, [1, 0], [-6, 0]], [200 / 3, [1, 0], [-3, 0]], [200, [0, -1], [0, -3]], [50, [-1, -1], [6, 6]]];
    for (const [Z, t, w] of want) { const g = sh(Z, t); if (Math.abs(g[0] - w[0]) > 1e-4 || Math.abs(g[1] - w[1]) > 1e-4) why.push(`shift Z ${Z} pose ${t}: ${g} != ${w}`); }
    R.G3a = { ok: why.length === 0, why, got, partial: c1 }; }
  // G3c: the hero plane does not move
  { const why = [], S0 = exports.synth(), hp = D.heroPlane([{ x: 30, y: 4, id: 0, w: S0.wHero }], 16, { zhOther: o.zhOther }), Zh = hp.w - S0.zmin + D.HYP.Z_NEAR;
    for (const [tx, ty] of D.POSES) { const s = D.shift(100, Zh, 600, tx, ty, o.shift); if (Math.abs(s[0]) > 1e-9 || Math.abs(s[1]) > 1e-9) { why.push(`synthetic hero moves at pose ${tx},${ty}: ${s}`); break; } }
    let checked = 0; for (const w of Rm.windows) { if (!w.hero || w.heroFallbackToControl) continue; const heroZ = w.hero.w - w.zmin + D.HYP.Z_NEAR; for (const r of Rm.holes.filter((q) => q.room === w.room && q.variant === 'primary')) { checked++; if (Math.abs(r.Zh - heroZ) > 2e-3) { why.push(`room ${w.room}: Zh ${r.Zh} != the hero cell ${heroZ.toFixed(4)}`); break; } } }
    R.G3c = { ok: why.length === 0, why, realRecordsChecked: checked }; }
  // G3d: the jump rule and the creases (A1's JUMP_LN 0.04): Z 100 / 104.2 jumps (ln 0.0412), 100 / 103.9 does not (0.0383); 100 / 96 (ln 0.0408) jumps
  { const why = [], t = [[100, 104.2, true], [100, 103.9, false], [100, 96, true], [100, 100, false], [84, 90, true]]; for (const [a, b, w] of t) if (D.jump(a, b) !== w) why.push(`jump ${a}/${b}`);
    R.G3d = { ok: why.length === 0, why }; }
  R.B = B; return R; };
