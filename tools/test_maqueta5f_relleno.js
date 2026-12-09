/* STAGE 5 (mode 7), "PROTO MAQUETA 5F, FILL OF THE HOLES" (phase B, request of [U] 2026-12-08): the tests of K.holes / K.surface / K.cast / K.fill of src/s5/maqueta_capas.js.
   G1  the originals are intact: the sha256 of the npz, data/proto_maqueta_5f.json, data/proto_maqueta_5f_etiquetas.json, src/s5/maqueta.js, tools/derive_maqueta5f.py, the npz and the csv byte for byte as in origin/main (when git can say), and the node frame of the
       example "Proto maqueta 5F" (rows fondo, c, piso) = the sha256 of origin/main (tools/maqueta_relleno_checks.js, ORIGINAL)
   the measure of the holes reproduces README 1.27: 1423 px in 5 pieces (the same flood as tools/measure_maqueta5f_capas.js, checked against the committed holes.json)
   the ray of the fill reproduces the PAINTER: for the 2304864 painted pixels of the tile buffer the first solid of the ray is the cell and the face the painter wrote (the model with no column below a drawn face)
   G3  a: the pixels that change are the filled ones and nothing else (R1); b: the holes left have no surface in the 3D (an independent march); c: cell, face, class and colour of every filled pixel; d: the five pieces by name (R4)
       PHASE B2 (request of [U] 2026-12-08 05:58): the 1399 pixels without a surface are drawn as a PIT (a pit plane, one flat colour, one more solid of K.cast): a: from the frame of phase B exactly those 1399 change; b: 0 enclosed holes left; e: the colour is in no colour of the painter
   R5  deterministic and idempotent; the fill takes no view (R6: the UI test checks the page at two zooms)
   `node tools/test_maqueta5f_relleno.js` (about 20 s). The mutations that must turn it red are in tools/test_maqueta5f_relleno_mut.js. */
const fs = require('fs'), path = require('path'), crypto = require('crypto'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'), DIR = path.join(ROOT, 'docs/crystallizers/07-stage5/proto_maqueta_5f'), X = require('./maqueta_capas_checks.js'), Y = require('./maqueta_relleno_checks.js');
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
(async () => {
  let pass = 0, fail = 0; const ok = (name, cond, extra) => { if (cond) { pass++; console.log('PASS ' + name); } else { fail++; console.log('FAIL ' + name, extra === undefined ? '' : JSON.stringify(extra).slice(0, 1200)); } };
  const t0 = Date.now(), lap = (s) => console.log(`  [${((Date.now() - t0) / 1000).toFixed(1)} s] ${s}`);
  const ctx = await X.setup(), { K, MQ, d } = ctx; lap('setup');
  /* ---------------------------------------------------------------- G1 */
  ok('G1 sha256 of the npz', sha(fs.readFileSync(path.join(DIR, 'vessel_prueba_B_5F.npz'))) === 'f977a8b800bbaf94c6ff0ecd033d00bb865b6a138eba5aa3ef75a6c6ed1f5f86');
  { const same = (f) => require('./maqueta5f_h20_patch.js').guard(ROOT, f);   // origin/main, or the pinned sha256 for the files the h20 patch changes
    for (const f of ['data/proto_maqueta_5f.json', 'data/proto_maqueta_5f_etiquetas.json', 'src/s5/maqueta.js', 'tools/derive_maqueta5f.py', 'docs/crystallizers/07-stage5/proto_maqueta_5f/vessel_prueba_B_5F.npz', 'docs/crystallizers/07-stage5/proto_maqueta_5f/pilares_v46.csv']) { const r = same(f); ok(`G1 ${f} is byte for byte as in origin/main` + (r === null ? ' (git cannot say here: skipped)' : ''), r !== false); } }
  /* ---------------------------------------------------------------- the checks */
  const R = Y.run(ctx, {}); lap('checks (fill, independent march, five pieces, idempotence)');
  const show = (k) => { const v = { ...R[k] }; delete v.first; return JSON.stringify(v).slice(0, 900); }; for (const k of ['G1o', 'painter', 'G3a', 'G3b', 'G3c', 'G3d', 'R5']) console.log(`  ${k}: ${show(k)}`);
  ok('G1 the node frame of the example "Proto maqueta 5F" (rows fondo, c, piso) = the sha256 of origin/main: the fill does not reach the original', R.G1o.ok, R.G1o);
  { const F = R.F, H = F.before; ok('the holes of the converted frame: 1423 px in 5 pieces (README 1.27)', H.px.length === 1423 && H.pieces.length === 5 && H.pieces.map((p) => p.px.length).join() === '839,166,156,131,131', { px: H.px.length, pieces: H.pieces.map((p) => p.px.length) });
    const hj = JSON.parse(fs.readFileSync(path.join(DIR, 'capas/holes.json'), 'utf8')).layers.conjunto; ok('the same pieces as the committed holes.json of PR #165 (px and bbox, one by one)', hj.top.length === 5 && hj.top.every((t, k) => t.px === H.pieces[k].px.length && t.bbox.join() === H.pieces[k].bbox.join()) && hj.holePx === H.px.length, { hj: hj.top.map((t) => [t.px, t.bbox.join(',')]) }); }
  ok(`the ray reproduces the painter: the first solid of the ray is the cell and the face of every one of the ${R.painter.painted} painted pixels, and no unpainted pixel has a surface behind it (nothing is lost to the rounding or the shear of the polygons)`, R.painter.ok, R.painter);
  /* ---------------------------------------------------------------- G3 */
  ok('G3a from the frame of phase B exactly 1399 pixels change (the pit pixels, none more, none of the 24 filled); from the unfilled frame exactly the 1423 hole pixels change = 24 filled + 1399 pit', R.G3a.ok && R.G3a.changedFromPhaseB === 1399 && R.G3a.changedFromUnfilled === 1423 && R.G3a.filled === 24 && R.G3a.pit === 1399, R.G3a);
  ok('G3b 0 enclosed holes left unpainted, and none of the 1399 pit pixels has a surface in the 3D (an independent step march of every one)', R.G3b.ok && R.G3b.holesAfter === 0 && R.G3b.pit === 1399 && R.G3b.pitWithSurface === 0, R.G3b);
  ok('G3c every filled pixel: the cell and the face of an independent march of its ray, the class of that element and the colour the painter gives that element and that face (the same 24 pixels as phase B)', R.G3c.ok && R.G3c.filled === 24, R.G3c);
  ok('G3d the five pieces by name (filled + pit = the piece, nothing left): P1 839 pit, P2 24 filled + 142 pit, P3 156 pit, P4 and P5 131 pit each (void notch)', R.G3d.ok, R.G3d);
  for (const r of R.G3d.pieces) console.log(`    ${r.ok ? 'ok ' : 'BAD'} ${r.name}: ${r.px} px, filled ${r.filled}, pit ${r.pit}, left ${r.left}`);
  ok('G3e the pit colour is ONE flat colour, in no colour of the painter frame (586 distinct), of its palette or of the background; every pit pixel has it and the pit marks of the flat', R.G3e.ok, R.G3e);
  ok('R5 deterministic (a fresh fill gives the same pixels and the same frame) and idempotent (filling the filled scene fills 0 and digs 0)', R.R5.ok, R.R5);
  /* the plane is a SOLID of K.cast: a ray that meets no column reaches it (face 4, z = lowest column bottom - DEPTH, at the plan point of the ray at that z); without it (the default of K.surface, the phase B model) the same ray is a real void */
  { const C = K.convert(ctx.S, 'fondo'), T = C.T, sc = K.paint(C), H = K.holes(MQ.flat(sc), sc.paint.Wp, sc.paint.Hp), p = H.pieces[3].px[0], r = (p / sc.paint.Wp) | 0, c = p - r * sc.paint.Wp, sNo = K.surface(C), sPit = K.surface(C, null, { pit: true });
    const h0 = K.cast(T, sNo, c + 0.5, r + 0.5), h1 = K.cast(T, sPit, c + 0.5, r + 0.5), q = T.invAtZ(c + 0.5, r + 0.5, sPit.pit), nearDeep = K.cast(T, sPit, 1739 + 0.5, 778 + 0.5);
    console.log(`  pit plane: z ${sPit.pit} (lowest column bottom ${sPit.zmin}, depth ${K.PIT.DEPTH}), highest top ${sPit.zmax}; the notch ray: ${JSON.stringify(h1)}`);
    ok('the pit plane is a solid of K.cast: without it a void ray is null, with it the ray reaches face 4 (cell -1) at z = lowest bottom - DEPTH, at the plan point of T.invAtZ at that z', h0 === null && h1 && h1.face === K.PIT.FACE && h1.i === -1 && h1.z === sPit.zmin - K.PIT.DEPTH && Math.abs(h1.x - q[0]) < 1e-9 && Math.abs(h1.y - q[1]) < 1e-9 && sNo.pit === null, { h0, h1 });
    ok('the plane is under every column: it never shadows a column hit (every pixel of the 24 filled still hits its column, and the painted pixels of the tile buffer give the same hit with and without the plane over a stride of 997)', (() => { let bad = 0, n = 0; for (let p2 = 0; p2 < sc.paint.Wp * sc.paint.Hp; p2 += 997) { const rr = (p2 / sc.paint.Wp) | 0, cc = p2 - rr * sc.paint.Wp; if (!sc.paint.face[p2]) continue; n++; const a = K.cast(T, sNo, cc + 0.5, rr + 0.5), b = K.cast(T, sPit, cc + 0.5, rr + 0.5); if (!a || !b || a.i !== b.i || a.face !== b.face) bad++; } return bad === 0 && n > 1000; })()); }
  /* what the surface model says about the sensitivity: it is a model, the numbers are in README 1.28 */
  { const C = K.convert(ctx.S, 'fondo'), sc = K.paint(C), H = K.holes(MQ.flat(sc), sc.paint.Wp, sc.paint.Hp), count = (o) => { const s = K.surface(C, null, o); let t = 0; for (const p of H.px) { const r = (p / sc.paint.Wp) | 0, c = p - r * sc.paint.Wp; if (K.cast(C.T, s, c + 0.5, r + 0.5)) t++; } return t; };
    const v = { painter: count({ wallBase: false }), d1: count({}), slab2: count({ slab: 2 }), solid20: count({ slab: 20, wallDeep: 20 }) }; console.log('  sensitivity (hole px with a surface behind them):', JSON.stringify(v));
    ok('the sensitivity of the model of the solids is the one of README 1.28: 0 (only the faces the painter draws), 24 (D1: + walls down to their base), 75 (+ floor slab of 2), 1161 (solid 20 down: pieces 1-3 whole, the void notches never)', v.painter === 0 && v.d1 === 24 && v.slab2 === 75 && v.solid20 === 1161, v); }
  /* the converted layers and the guides are the ones of PR #165: the tests of that PR are run apart (G5) */
  console.log(`\n${pass} passed, ${fail} failed, ${((Date.now() - t0) / 1000).toFixed(1)} s`); process.exit(fail ? 1 : 0);
})();
