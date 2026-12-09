/* STAGE 5, 5F maqueta, PHASE B (request of [U] 2026-12-08): the CHECKS of the fill of the holes, as a function of an optional change so that tools/test_maqueta5f_relleno.js asserts them and tools/test_maqueta5f_relleno_mut.js (G4)
   can break the fill on purpose and see them go red. `run(ctx, o)` returns { name: { ok, ...numbers } }:
     G1o   the original example "Proto maqueta 5F" (node frame of its rows fondo / c / piso) = the sha256 of origin/main (E.s5.maqueta.build is untouched; the fill is a function of the CONVERTED copy)
     G3a   the pixels that change between the frame of phase B (the fill without the pit) and the frame with the pit are exactly the pit pixels (1399, none more), and the pixels that change from the unfilled frame are exactly the hole pixels = filled + pit (R1)
     G3b   the holes after the fill: 0 enclosed unpainted pixels, and no pit pixel has a surface in the 3D (an independent march, no DDA)
     G3e   the pit colour: one flat colour, the one of K.PIT, in no colour of the painter's frame, of its palette or of the background (checked on the colours, not by eye); the pit pixels carry the pit marks of the flat
     G3c   per filled pixel (cell, face, class): the same as an independent step march of the ray, and the colour = the painter's own formula for that element and that face (R2, R3)
     G3d   the five pieces by name: filled / not filled / why (R4)
     painter  the ray reproduces the painter: every painted pixel of the tile buffer is the cell and the face the painter wrote (2304864 px), and no unpainted pixel has a surface behind it
     R5    deterministic and idempotent
   o = { fill: options of K.fill (pit: false = the fill of phase B) (the mutations use `T`, `pick`, `px`), wrapBuild (the mutation (e) wraps E.s5.maqueta.build) }. */
'use strict';
const crypto = require('crypto');
const sha = (a) => crypto.createHash('sha256').update(Buffer.from(a.buffer, a.byteOffset, a.byteLength)).digest('hex');
exports.ORIGINAL = { fondo: 'a31681df4590bf9885dce00d762ecbdc3a7ab23f8d34e194690ff0eeec2307ac', c: 'ad1db8bd0ad288f8923ebfb72d1613196a8dccb55527d406ad65c6f65a693481', piso: 'c9e97988edf6df89768daacaa5a01095ea8db92448a52b3e9a5cbcea671b066a' };   // h20 patch (2026-12-09): before it fondo 0aabfe24.. / c bca0fb7a.. / piso 23a10c10..   // node frames of E.s5.maqueta.build(d, { conv }) (sha256 of the RGBA of PNT.frame), the code of origin/main
exports.PIECES = [   // the five pieces of README 1.27 / holes.json, in size order: px before, bbox, the expected outcome and why
  { name: 'P1 (167, 83) 839 px: pit of void cells in front of the walls (164..168, 81..83), base 0', px: 839, bbox: [1739, 778, 1782, 808], filled: 0, pit: 839, why: 'under' },
  { name: 'P2 (157, 105) 166 px: slit under the wall (157, 105), base 2.0, beside the stair', px: 166, bbox: [1626, 944, 1633, 966], filled: 24, pit: 142, why: 'under' },
  { name: 'P3 (141, 105) 156 px: slit under the wall (141, 105), base 6.0', px: 156, bbox: [1503, 912, 1505, 966], filled: 0, pit: 156, why: 'under' },
  { name: 'P4 (76, 14) 131 px: notch of void cells, 4 wide', px: 131, bbox: [1211, 222, 1214, 258], filled: 0, pit: 131, why: 'void' },
  { name: 'P5 (110, 14) 131 px: notch of void cells, 4 wide', px: 131, bbox: [1483, 222, 1486, 258], filled: 0, pit: 131, why: 'void' }];

exports.run = function (ctx, o) {
  o = o || {}; const { E, K, MQ, d, S } = ctx, PNT = E.s5.paint, R = {}, C = K.convert(S, 'fondo'), T = C.T, Wc = d.Wc, Hc = d.Hc, sc = K.paint(C), { Wp, Hp } = sc.paint;
  const orig = o.wrapBuild ? o.wrapBuild(MQ.build, C) : MQ.build;
  { const h = {}; for (const conv of ['fondo', 'c', 'piso']) h[conv] = sha(PNT.frame(MQ.flat(orig(d, { conv }))).rgba); R.G1o = { ok: h.fondo === exports.ORIGINAL.fondo && h.c === exports.ORIGINAL.c && h.piso === exports.ORIGINAL.piso, hashes: h }; }
  const fopt = typeof o.fill === 'function' ? o.fill(sc, MQ.flat(sc), C) : o.fill, F = K.fill(C, sc, fopt), FB = K.fill(C, sc, { pit: false, after: false }), fl0 = MQ.flat(sc), flB = MQ.flat(FB.scene), fl1 = MQ.flat(F.scene), H0 = F.before, H1 = F.after, n = Wp * Hp;   // FB = the fill of phase B (no pit plane): 24 filled, 1399 voided
  const differs = (a, b, p) => a.face[p] !== b.face[p] || a.tid[p] !== b.tid[p] || a.rgb[p * 3] !== b.rgb[p * 3] || a.rgb[p * 3 + 1] !== b.rgb[p * 3 + 1] || a.rgb[p * 3 + 2] !== b.rgb[p * 3 + 2];
  // G3a: (1) from the frame of phase B: exactly the pit pixels change (the 24 filled ones and everything else stay); (2) from the unfilled frame: exactly the hole pixels change = filled + pit
  { const changedB = [], changed0 = []; for (let p = 0; p < n; p++) { if (differs(flB, fl1, p)) changedB.push(p); if (differs(fl0, fl1, p)) changed0.push(p); }
    const pset = new Set(F.pit.map((q) => q.p)), vset = new Set(FB.voided), fset = new Set(F.filled.map((f) => f.p)), bset = new Set(changedB), c0 = new Set(changed0);
    const bNotPit = changedB.filter((p) => !pset.has(p)).length, pitNotB = F.pit.filter((q) => !bset.has(q.p)).length, bNotVoided = changedB.filter((p) => !vset.has(p)).length, voidedNotB = FB.voided.filter((p) => !bset.has(p)).length,
      zeroNotHole = changed0.filter((p) => !H0.mask[p]).length, holeNotChanged = H0.px.filter((p) => !c0.has(p)).length, zeroNotFP = changed0.filter((p) => !pset.has(p) && !fset.has(p)).length;
    const fr0 = PNT.frame(fl0), frB = PNT.frame(flB), fr1 = PNT.frame(fl1); let frameDiffB = 0; for (let i = 0; i < frB.rgba.length; i += 4) if (frB.rgba[i] !== fr1.rgba[i] || frB.rgba[i + 1] !== fr1.rgba[i + 1] || frB.rgba[i + 2] !== fr1.rgba[i + 2]) frameDiffB++;
    R.G3a = { ok: changedB.length === F.pit.length && bNotPit === 0 && pitNotB === 0 && bNotVoided === 0 && voidedNotB === 0 && changed0.length === F.filled.length + F.pit.length && zeroNotHole === 0 && holeNotChanged === 0 && zeroNotFP === 0 && fr0.w === fr1.w && fr0.h === fr1.h && frB.w === fr1.w && frB.h === fr1.h,
      changedFromPhaseB: changedB.length, pit: F.pit.length, filled: F.filled.length, changedFromUnfilled: changed0.length, changedNotPit: bNotPit, pitNotChanged: pitNotB, changedNotVoidedOfB: bNotVoided, voidedOfBNotChanged: voidedNotB, changedNotHole: zeroNotHole, holeNotChanged, frameDiffPx: frameDiffB }; }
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
  // G3b: no enclosed hole is left unpainted, and no pit pixel has a surface in the 3D (an independent march of every one)
  { let withSurface = 0, ex = []; const stride = Math.max(1, Math.ceil(F.pit.length / 3000)); for (const q of F.pit.filter((_, k) => k % stride === 0)) { const r = (q.p / Wp) | 0, c = q.p - r * Wp; if (march(c + 0.5, r + 0.5)) { withSurface++; if (ex.length < 5) ex.push([c, r]); } }
    R.G3b = { ok: withSurface === 0 && H1.px.length === 0 && F.voided.length === 0, holesBefore: H0.px.length, holesAfter: H1.px.length, pit: F.pit.length, pitWithSurface: withSurface, voided: F.voided.length, examples: ex }; }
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
  { const byPiece = H0.pieces.map((pc) => { const pset = new Set(pc.px); const filled = F.filled.filter((f) => pset.has(f.p)).length, pit = F.pit.filter((q) => pset.has(q.p)).length; return { px: pc.px.length, bbox: pc.bbox, filled, pit, left: pc.px.length - filled - pit }; });
    let okAll = byPiece.length === exports.PIECES.length; const rows = []; exports.PIECES.forEach((e, k) => { const b = byPiece[k]; const row = { name: e.name, px: b && b.px, filled: b && b.filled, pit: b && b.pit, left: b && b.left, expectedFilled: e.filled, expectedPit: e.pit, bbox: b && b.bbox.join(',') }; const good = !!b && b.px === e.px && b.bbox.join(',') === e.bbox.join(',') && b.filled === e.filled && b.pit === e.pit && b.left === 0; okAll = okAll && good; row.ok = good; rows.push(row); });
    const left = H1.pieces.map((pc) => pc.px.length); R.G3d = { ok: okAll && left.length === 0, pieces: rows, leftAfter: left }; }
  // G3e: the pit colour. The colours of the painter's frame (the unfilled one, pillars included, background included) and the palette itself (every class, top and front, at k = 1) must not contain it; the pit pixels all have it and the pit marks
  { const fr0 = PNT.frame(fl0), fr1 = PNT.frame(fl1), key = (r, g, b) => (r << 16) | (g << 8) | b, used = new Set(); for (let i = 0; i < fr0.rgba.length; i += 4) used.add(key(fr0.rgba[i], fr0.rgba[i + 1], fr0.rgba[i + 2]));
    const pal = new Set(); for (const c of Object.keys(PNT.PAL)) for (const t of PNT.PAL[c]) pal.add(key(Math.floor(t[0]), Math.floor(t[1]), Math.floor(t[2]))); pal.add(key(PNT.BG[0], PNT.BG[1], PNT.BG[2]));
    const pc = K.PIT.RGB.map(Math.floor), pk = key(pc[0], pc[1], pc[2]), inFrame = used.has(pk), inPal = pal.has(pk); let wrong = 0, badMark = 0, ex = [];
    for (const q of F.pit) { const p = q.p, r = (p / Wp) | 0, c = p - r * Wp, ic = ((r - fr1.box[0]) * fr1.w + (c - fr1.box[2])) * 4; if (key(fr1.rgba[ic], fr1.rgba[ic + 1], fr1.rgba[ic + 2]) !== pk) { wrong++; if (ex.length < 3) ex.push([c, r]); } if (fl1.face[p] !== K.PIT.FACE || fl1.cls[p] !== K.PIT.CLASS) badMark++; }
    // the nearest colour of the painter's frame (the smallest distance), so that "different" is also "not nearly the same"
    let near = Infinity; for (const k of used) { const dr = (k >> 16) - pc[0], dg = ((k >> 8) & 255) - pc[1], db = (k & 255) - pc[2]; near = Math.min(near, Math.sqrt(dr * dr + dg * dg + db * db)); }
    R.G3e = { ok: !inFrame && !inPal && wrong === 0 && badMark === 0 && F.pit.length > 0, pitColour: pc, inPainterFrame: inFrame, inPalette: inPal, pitPixelsWrongColour: wrong, pitPixelsWithoutMarks: badMark, distinctColoursOfThePainterFrame: used.size, nearestPainterColourDistance: +near.toFixed(1), examples: ex }; }
  // R5: deterministic and idempotent
  { const F2 = K.fill(C, F.scene, fopt && (fopt.T || fopt.px || fopt.pick) ? undefined : fopt), sc3 = K.paint(C), F3 = K.fill(C, sc3, typeof o.fill === 'function' ? o.fill(sc3, MQ.flat(sc3), C) : o.fill), hs = (X) => X.filled.length + ':' + X.pit.length + ':' + sha(Int32Array.from(X.filled.map((f) => f.p * 4 + f.face))) + ':' + sha(Int32Array.from(X.pit.map((q) => q.p))),
      a = hs(F), b = hs(F3), same = sha(PNT.frame(MQ.flat(F.scene)).rgba) === sha(PNT.frame(MQ.flat(F3.scene)).rgba);
    R.R5 = { ok: a === b && same && F2.filled.length === 0 && F2.pit.length === 0 && sha(PNT.frame(MQ.flat(F2.scene)).rgba) === sha(PNT.frame(MQ.flat(F.scene)).rgba), secondFilled: F2.filled.length, secondPit: F2.pit.length, sameAsFresh: a === b && same }; }
  // the ray reproduces the painter (the model with no column below a drawn face): every painted pixel of the tile buffer is the cell and the face the painter wrote, and no unpainted pixel has a surface behind it
  { const cast = o.cast || K.cast, surf = K.surface(C, null, { wallBase: false }), tid = sc.paint.tid, face = sc.paint.face; let painted = 0, same = 0, unpHit = 0; const bad = [];
    for (let p = 0; p < n; p++) { const r = (p / Wp) | 0, c = p - r * Wp, h = cast(T, surf, c + 0.5, r + 0.5); if (face[p]) { painted++; if (h && h.i === tid[p] && h.face === face[p]) same++; else if (bad.length < 3) bad.push([c, r]); } else if (h) unpHit++; }
    R.painter = { ok: painted === 2304864 && same === painted && unpHit === 0, painted, same, unpaintedWithSurface: unpHit, first: bad }; }
  R.F = F; return R; };
