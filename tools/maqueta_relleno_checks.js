/* STAGE 5, 5F maqueta, PHASE B (request of [U] 2026-12-08): the CHECKS of the fill of the holes, as a function of an optional change so that tools/test_maqueta5f_relleno.js asserts them and tools/test_maqueta5f_relleno_mut.js (G4)
   can break the fill on purpose and see them go red. `run(ctx, o)` returns { name: { ok, ...numbers } }:
     G1o   the original example "Proto maqueta 5F" (node frame of its rows fondo / c / piso) = the sha256 of origin/main (E.s5.maqueta.build is untouched; the fill is a function of the CONVERTED copy)
     G3a   the pixels that change between the frame before and after the fill are exactly the filled ones (ni uno mas), and each was a hole pixel (R1)
     G3b   the holes after the fill: how many are left, and none has a surface in the 3D (an independent march, no DDA) = 0 enclosed holes with a 3D surface
     G3c   per filled pixel (cell, face, class): the same as an independent step march of the ray, and the colour = the painter's own formula for that element and that face (R2, R3)
     G3d   the five pieces by name: filled / not filled / why (R4)
     painter  the ray reproduces the painter: every painted pixel of the tile buffer is the cell and the face the painter wrote (2304864 px), and no unpainted pixel has a surface behind it
     R5    deterministic and idempotent
   o = { fill: options of K.fill (the mutations use `T`, `pick`, `px`), wrapBuild (the mutation (e) wraps E.s5.maqueta.build) }. */
'use strict';
const crypto = require('crypto');
const sha = (a) => crypto.createHash('sha256').update(Buffer.from(a.buffer, a.byteOffset, a.byteLength)).digest('hex');
exports.ORIGINAL = { fondo: '0aabfe2444a3a6be96755ac34b05443e56d3e40eaa75307ca9270b6d14e7d35d', c: 'bca0fb7a51a22aa87404450a6105cbf3b73133bee7b622641e42edc883d5051b', piso: '23a10c10c6cd68978b709cd1a74ef68f73324fb54e01d9b24f9f38487e6bd424' };   // node frames of E.s5.maqueta.build(d, { conv }) (sha256 of the RGBA of PNT.frame), the code of origin/main
exports.PIECES = [   // the five pieces of README 1.27 / holes.json, in size order: px before, bbox, the expected outcome and why
  { name: 'P1 (167, 83) 839 px: pit of void cells in front of the walls (164..168, 81..83), base 0', px: 839, bbox: [1739, 778, 1782, 808], filled: 0, why: 'under' },
  { name: 'P2 (157, 105) 166 px: slit under the wall (157, 105), base 2.0, beside the stair', px: 166, bbox: [1626, 944, 1633, 966], filled: 24, why: 'under' },
  { name: 'P3 (141, 105) 156 px: slit under the wall (141, 105), base 6.0', px: 156, bbox: [1503, 912, 1505, 966], filled: 0, why: 'under' },
  { name: 'P4 (76, 14) 131 px: notch of void cells, 4 wide', px: 131, bbox: [1211, 222, 1214, 258], filled: 0, why: 'void' },
  { name: 'P5 (110, 14) 131 px: notch of void cells, 4 wide', px: 131, bbox: [1483, 222, 1486, 258], filled: 0, why: 'void' }];

exports.run = function (ctx, o) {
  o = o || {}; const { E, K, MQ, d, S } = ctx, PNT = E.s5.paint, R = {}, C = K.convert(S, 'fondo'), T = C.T, Wc = d.Wc, Hc = d.Hc, sc = K.paint(C), { Wp, Hp } = sc.paint;
  const orig = o.wrapBuild ? o.wrapBuild(MQ.build, C) : MQ.build;
  { const h = {}; for (const conv of ['fondo', 'c', 'piso']) h[conv] = sha(PNT.frame(MQ.flat(orig(d, { conv }))).rgba); R.G1o = { ok: h.fondo === exports.ORIGINAL.fondo && h.c === exports.ORIGINAL.c && h.piso === exports.ORIGINAL.piso, hashes: h }; }
  const fopt = typeof o.fill === 'function' ? o.fill(sc, MQ.flat(sc), C) : o.fill, F = K.fill(C, sc, fopt), fl0 = MQ.flat(sc), fl1 = MQ.flat(F.scene), H0 = F.before, H1 = F.after, n = Wp * Hp;
  // G3a
  { const changed = []; for (let p = 0; p < n; p++) if (fl0.face[p] !== fl1.face[p] || fl0.tid[p] !== fl1.tid[p] || fl0.rgb[p * 3] !== fl1.rgb[p * 3] || fl0.rgb[p * 3 + 1] !== fl1.rgb[p * 3 + 1] || fl0.rgb[p * 3 + 2] !== fl1.rgb[p * 3 + 2]) changed.push(p);
    const fset = new Set(F.filled.map((f) => f.p)), cset = new Set(changed), notHole = changed.filter((p) => !H0.mask[p]).length, notFilled = changed.filter((p) => !fset.has(p)).length, fNotChanged = F.filled.filter((f) => !cset.has(f.p)).length;
    const fr0 = PNT.frame(fl0), fr1 = PNT.frame(fl1); let frameDiff = 0; for (let i = 0; i < fr0.rgba.length; i += 4) if (fr0.rgba[i] !== fr1.rgba[i] || fr0.rgba[i + 1] !== fr1.rgba[i + 1] || fr0.rgba[i + 2] !== fr1.rgba[i + 2]) frameDiff++;
    R.G3a = { ok: changed.length === F.filled.length && notHole === 0 && notFilled === 0 && fNotChanged === 0 && fr0.w === fr1.w && fr0.h === fr1.h, changed: changed.length, filled: F.filled.length, changedNotHole: notHole, changedNotFilled: notFilled, filledNotChanged: fNotChanged, frameDiffPx: frameDiff }; }
  // the independent march: z in steps of 1/1024 from the top, cell read through T.invAtZ; the solids = the elements of the converted layers (their z, base, drops), the same model D1 written again
  const el = new Array(C.N).fill(null); for (const nm of ['piso', 'muros', 'escaleras']) for (const e of C[nm]) el[e.i] = e;
  let zmax = -Infinity, zmin = Infinity; for (const e of el) if (e) { if (e.z > zmax) zmax = e.z; const b = Math.min(e.pal === 4 ? e.base : e.z, e.hsz, e.hez); if (b < zmin) zmin = b; }
  const march = (pu, pv) => { let px = -1, py = -1, pz = 0; const DZ = 1 / 1024;
    for (let z = zmax + 1; z > zmin - 1; z -= DZ) { const q = T.invAtZ(pu, pv, z), x = Math.floor(q[0]), y = Math.floor(q[1]); if (x < 0 || y < 0 || x >= Wc || y >= Hc) { px = -1; continue; }
      const i = y * Wc + x, e = el[i]; if (e && z <= e.z) {
        if (px === x && py === y) { if (pz > e.z) return { i, face: 1, z }; }
        else if (px >= 0) { const south = py > y, east = px > x, low = e.pal === 4 ? e.base : e.z; if (south || east) { const bottom = Math.min(low, south ? e.hsz : e.hez); if (z >= bottom) return { i, face: south ? 2 : 3, z }; } }
        else if (z <= e.z && pz > e.z) return { i, face: 1, z }; }
      px = x; py = y; pz = z; }
    return null; };
  // G3b
  { let withSurface = 0, ex = []; for (const p of H1.px) { const r = (p / Wp) | 0, c = p - r * Wp; if (march(c + 0.5, r + 0.5)) { withSurface++; if (ex.length < 5) ex.push([c, r]); } }
    R.G3b = { ok: withSurface === 0 && H1.px.length === F.voided.length, holesBefore: H0.px.length, holesAfter: H1.px.length, piecesAfter: H1.pieces.length, afterWithSurface: withSurface, voided: F.voided.length, examples: ex }; }
  // G3c: the cell and the face of every filled pixel, and its colour
  { const PAL = PNT.PAL, LAT = PNT.TALUD.LATERAL, FT = 0.92, FF = 0.30, CHK = [0.94, 0.06], bad = [], det = [];
    const stride = Math.max(1, Math.ceil(F.filled.length / 3000));   // every filled pixel when there are few (the real fill: 24); a stride only when a mutation fills millions
    for (const f of F.filled.filter((_, k) => k % stride === 0)) { const r = (f.p / Wp) | 0, c = f.p - r * Wp, m = march(c + 0.5, r + 0.5), e = el[f.i];
      const sameHit = !!m && m.i === f.i && m.face === f.face, cls = e ? e.pal : -1; let exp = null;
      if (e) { const x = f.i % Wc, y = (f.i / Wc) | 0, pal = PAL[cls];
        if (f.face === 1) { const k = cls === 4 ? 1 : CHK[0] + CHK[1] * ((x + y) % 2); exp = [pal[0][0] * k, pal[0][1] * k, pal[0][2] * k]; }
        else { const q = f.face === 2 ? T.invAtY(c + 0.5, r + 0.5, y + 1) : T.invAtX(c + 0.5, r + 0.5, x + 1), zc = f.face === 2 ? q[1] : q[1], hh = e.z, below = f.face === 2 ? e.hsz : e.hez, nbHT = null;
          // the painter's own drop under the face: the height of the neighbour on that side (or its default at the void), as `below` / `belowE` of E.s5.paint.flat
          const nb = f.face === 2 ? (y + 1 < Hc ? el[f.i + Wc] : null) : (x + 1 < Wc ? el[f.i + 1] : null), drop = nb ? nb.z : below, t = Math.max(0, Math.min(1, (hh - zc) / Math.max(hh - drop, 1e-6))), k = (FT - FF * t) * (f.face === 3 ? LAT : 1);
          exp = [pal[1][0] * k, pal[1][1] * k, pal[1][2] * k]; } }
      const got = [fl1.rgb[f.p * 3], fl1.rgb[f.p * 3 + 1], fl1.rgb[f.p * 3 + 2]], sameColour = !!exp && exp.every((v, j) => Math.abs(v - got[j]) < 1e-3), sameCls = fl1.cls[f.p] === cls && fl1.tid[f.p] === f.i && fl1.face[f.p] === f.face;
      if (!(sameHit && sameColour && sameCls)) bad.push({ p: f.p, px: [c, r], stored: [f.i % Wc, (f.i / Wc) | 0, f.face], march: m ? [m.i % Wc, (m.i / Wc) | 0, m.face] : null, sameHit, sameColour, sameCls });
      if (det.length < 3) det.push({ px: [c, r], cell: [f.i % Wc, (f.i / Wc) | 0], face: ['', 'top', 'south', 'east'][f.face], cls, rgb: got.map((v) => +v.toFixed(2)) }); }
    R.G3c = { ok: bad.length === 0 && F.filled.length > 0, filled: F.filled.length, mismatches: bad.length, first: bad.slice(0, 3), sample: det }; }
  // G3d: the five pieces by name
  { const byPiece = H0.pieces.map((pc) => { const pset = new Set(pc.px); const filled = F.filled.filter((f) => pset.has(f.p)).length; return { px: pc.px.length, bbox: pc.bbox, filled, left: pc.px.length - filled }; });
    let okAll = byPiece.length === exports.PIECES.length; const rows = []; exports.PIECES.forEach((e, k) => { const b = byPiece[k]; const row = { name: e.name, px: b && b.px, filled: b && b.filled, left: b && b.left, expectedFilled: e.filled, bbox: b && b.bbox.join(',') }; const good = !!b && b.px === e.px && b.bbox.join(',') === e.bbox.join(',') && b.filled === e.filled; okAll = okAll && good; row.ok = good; rows.push(row); });
    const left = H1.pieces.map((pc) => pc.px.length); R.G3d = { ok: okAll && left.join() === '839,156,142,131,131', pieces: rows, leftAfter: left }; }
  // R5: deterministic and idempotent
  { const F2 = K.fill(C, F.scene, fopt && (fopt.T || fopt.px) ? undefined : fopt), sc3 = K.paint(C), F3 = K.fill(C, sc3, typeof o.fill === 'function' ? o.fill(sc3, MQ.flat(sc3), C) : o.fill), a = F.filled.length + ':' + sha(Int32Array.from(F.filled.map((f) => f.p * 4 + f.face))), b = F3.filled.length + ':' + sha(Int32Array.from(F3.filled.map((f) => f.p * 4 + f.face))), same = sha(PNT.frame(MQ.flat(F.scene)).rgba) === sha(PNT.frame(MQ.flat(F3.scene)).rgba);
    R.R5 = { ok: a === b && same && F2.filled.length === 0 && sha(PNT.frame(MQ.flat(F2.scene)).rgba) === sha(PNT.frame(MQ.flat(F.scene)).rgba), second: F2.filled.length, sameAsFresh: a === b && same }; }
  // the ray reproduces the painter (the model with no column below a drawn face): every painted pixel of the tile buffer is the cell and the face the painter wrote, and no unpainted pixel has a surface behind it
  { const cast = o.cast || K.cast, surf = K.surface(C, null, { wallBase: false }), tid = sc.paint.tid, face = sc.paint.face; let painted = 0, same = 0, unpHit = 0; const bad = [];
    for (let p = 0; p < n; p++) { const r = (p / Wp) | 0, c = p - r * Wp, h = cast(T, surf, c + 0.5, r + 0.5); if (face[p]) { painted++; if (h && h.i === tid[p] && h.face === face[p]) same++; else if (bad.length < 3) bad.push([c, r]); } else if (h) unpHit++; }
    R.painter = { ok: painted === 2304864 && same === painted && unpHit === 0, painted, same, unpaintedWithSurface: unpHit, first: bad }; }
  R.F = F; return R; };
