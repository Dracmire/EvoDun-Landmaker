/* STAGE 5 (mode 7), "PROTO MAQUETA 5F, FILL OF THE HOLES" (phase B, request of [U] 2026-12-08): the tests of K.holes / K.surface / K.cast / K.fill of src/s5/maqueta_capas.js.
   G1  the originals are intact: the sha256 of the npz, data/proto_maqueta_5f.json, data/proto_maqueta_5f_etiquetas.json, src/s5/maqueta.js, tools/derive_maqueta5f.py, the npz and the csv byte for byte as in origin/main (when git can say), and the node frame of the
       example "Proto maqueta 5F" (rows fondo, c, piso) = the sha256 of origin/main (tools/maqueta_relleno_checks.js, ORIGINAL)
   the measure of the holes reproduces README 1.27: 1423 px in 5 pieces (the same flood as tools/measure_maqueta5f_capas.js, checked against the committed holes.json)
   the ray of the fill reproduces the PAINTER: for the 2304864 painted pixels of the tile buffer the first solid of the ray is the cell and the face the painter wrote (the model with no column below a drawn face)
   G3  a: the pixels that change are the filled ones and nothing else (R1); b: the holes left have no surface in the 3D (an independent march); c: cell, face, class and colour of every filled pixel; d: the five pieces by name (R4)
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
  { const same = (f) => { try { const o = cp.execFileSync('git', ['show', 'origin/main:' + f], { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 26 }); return Buffer.compare(o, fs.readFileSync(path.join(ROOT, f))) === 0; } catch (e) { return null; } };
    for (const f of ['data/proto_maqueta_5f.json', 'data/proto_maqueta_5f_etiquetas.json', 'src/s5/maqueta.js', 'tools/derive_maqueta5f.py', 'docs/crystallizers/07-stage5/proto_maqueta_5f/vessel_prueba_B_5F.npz', 'docs/crystallizers/07-stage5/proto_maqueta_5f/pilares_v46.csv']) { const r = same(f); ok(`G1 ${f} is byte for byte as in origin/main` + (r === null ? ' (git cannot say here: skipped)' : ''), r !== false); } }
  /* ---------------------------------------------------------------- the checks */
  const R = Y.run(ctx, {}); lap('checks (fill, independent march, five pieces, idempotence)');
  const show = (k) => { const v = { ...R[k] }; delete v.first; return JSON.stringify(v).slice(0, 900); }; for (const k of ['G1o', 'painter', 'G3a', 'G3b', 'G3c', 'G3d', 'R5']) console.log(`  ${k}: ${show(k)}`);
  ok('G1 the node frame of the example "Proto maqueta 5F" (rows fondo, c, piso) = the sha256 of origin/main: the fill does not reach the original', R.G1o.ok, R.G1o);
  { const F = R.F, H = F.before; ok('the holes of the converted frame: 1423 px in 5 pieces (README 1.27)', H.px.length === 1423 && H.pieces.length === 5 && H.pieces.map((p) => p.px.length).join() === '839,166,156,131,131', { px: H.px.length, pieces: H.pieces.map((p) => p.px.length) });
    const hj = JSON.parse(fs.readFileSync(path.join(DIR, 'capas/holes.json'), 'utf8')).layers.conjunto; ok('the same pieces as the committed holes.json of PR #165 (px and bbox, one by one)', hj.top.length === 5 && hj.top.every((t, k) => t.px === H.pieces[k].px.length && t.bbox.join() === H.pieces[k].bbox.join()) && hj.holePx === H.px.length, { hj: hj.top.map((t) => [t.px, t.bbox.join(',')]) }); }
  ok(`the ray reproduces the painter: the first solid of the ray is the cell and the face of every one of the ${R.painter.painted} painted pixels, and no unpainted pixel has a surface behind it (nothing is lost to the rounding or the shear of the polygons)`, R.painter.ok, R.painter);
  /* ---------------------------------------------------------------- G3 */
  ok('G3a the pixels that change between the frame before and after are the filled ones, no more (and each was a hole pixel)', R.G3a.ok && R.G3a.changed === 24, R.G3a);
  ok('G3b the holes left: 1399 px in 5 pieces, none has a surface in the 3D (an independent step march): 0 enclosed holes with a 3D surface', R.G3b.ok && R.G3b.holesAfter === 1399 && R.G3b.piecesAfter === 5 && R.G3b.afterWithSurface === 0, R.G3b);
  ok('G3c every filled pixel: the cell and the face of an independent march of its ray, the class of that element and the colour the painter gives that element and that face (24 pixels)', R.G3c.ok && R.G3c.filled === 24, R.G3c);
  ok('G3d the five pieces by name: P1 not filled (pit of void), P2 24 px filled and 142 left, P3 not filled, P4 and P5 not filled (void notch)', R.G3d.ok, R.G3d);
  for (const r of R.G3d.pieces) console.log(`    ${r.ok ? 'ok ' : 'BAD'} ${r.name}: ${r.px} px, filled ${r.filled}, left ${r.left}`);
  ok('R5 deterministic (a fresh fill gives the same pixels and the same frame) and idempotent (filling the filled scene fills 0)', R.R5.ok, R.R5);
  /* what the surface model says about the sensitivity: it is a model, the numbers are in README 1.28 */
  { const C = K.convert(ctx.S, 'fondo'), sc = K.paint(C), H = K.holes(MQ.flat(sc), sc.paint.Wp, sc.paint.Hp), count = (o) => { const s = K.surface(C, null, o); let t = 0; for (const p of H.px) { const r = (p / sc.paint.Wp) | 0, c = p - r * sc.paint.Wp; if (K.cast(C.T, s, c + 0.5, r + 0.5)) t++; } return t; };
    const v = { painter: count({ wallBase: false }), d1: count({}), slab2: count({ slab: 2 }), solid20: count({ slab: 20, wallDeep: 20 }) }; console.log('  sensitivity (hole px with a surface behind them):', JSON.stringify(v));
    ok('the sensitivity of the model of the solids is the one of README 1.28: 0 (only the faces the painter draws), 24 (D1: + walls down to their base), 75 (+ floor slab of 2), 1161 (solid 20 down: pieces 1-3 whole, the void notches never)', v.painter === 0 && v.d1 === 24 && v.slab2 === 75 && v.solid20 === 1161, v); }
  /* the converted layers and the guides are the ones of PR #165: the tests of that PR are run apart (G5) */
  console.log(`\n${pass} passed, ${fail} failed, ${((Date.now() - t0) / 1000).toFixed(1)} s`); process.exit(fail ? 1 : 0);
})();
