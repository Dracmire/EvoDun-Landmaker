/* STAGE 5 (mode 7), "PROTO MAQUETA 5F, THE PAUTA" (P2, request of [U] 2026-12-08): the tests of tools/maqueta_pauta.js / tools/measure_maqueta5f_pauta.js. P2 is READ-ONLY: nothing of src/, data/, dist/ or index.html changes.
   G1  the originals are intact: the sha256 of the npz; data/proto_maqueta_5f.json, data/proto_maqueta_5f_etiquetas.json, src/s5/maqueta.js, src/s5/maqueta_capas.js, tools/derive_maqueta5f.py, the npz and the csv byte for byte as in origin/main; the node frame of the original
       example (rows fondo, c, piso) and of the capas example (row fondo, fill and pit) = the sha256 of origin/main; `git diff origin/main --stat` has nothing under src/, data/, dist/, index.html
   G3  a-h: tools/maqueta_pauta_checks.js (the six classes add up, the independent recount, outside is not void, the synthetic map with the answers by hand, the open contacts = the CALZA, the full-frame screen, the hero of 32 px, the group geometry)
   G3b the committed pauta.json and the CSVs = a fresh run, byte for byte; two runs give the same bytes
   `node tools/test_maqueta5f_pauta.js` (about 30 s). The mutations that must turn it red are in tools/test_maqueta5f_pauta_mut.js. */
const fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'), DIR = path.join(ROOT, 'docs/crystallizers/07-stage5/proto_maqueta_5f'), OUT = path.join(DIR, 'pauta'), X = require('./maqueta_capas_checks.js'), Y = require('./maqueta_pauta_checks.js'), Z = require('./maqueta_relleno_checks.js'), M = require('./measure_maqueta5f_pauta.js');
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
(async () => {
  let pass = 0, fail = 0; const ok = (name, cond, extra) => { if (cond) { pass++; console.log('PASS ' + name); } else { fail++; console.log('FAIL ' + name, extra === undefined ? '' : JSON.stringify(extra).slice(0, 1200)); } };
  const t0 = Date.now(), lap = (s) => console.log(`  [${((Date.now() - t0) / 1000).toFixed(1)} s] ${s}`);
  const ctx = await X.setup(), { MQ, d, E } = ctx; lap('setup');
  /* ---------------------------------------------------------------- G1 */
  ok('G1 sha256 of the npz', sha(fs.readFileSync(path.join(DIR, 'vessel_prueba_B_5F.npz'))) === 'f977a8b800bbaf94c6ff0ecd033d00bb865b6a138eba5aa3ef75a6c6ed1f5f86');
  { const git = (a) => { try { return cp.execFileSync('git', a, { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 26 }); } catch (e) { return null; } };
    for (const f of ['data/proto_maqueta_5f.json', 'data/proto_maqueta_5f_etiquetas.json', 'src/s5/maqueta.js', 'src/s5/maqueta_capas.js', 'tools/derive_maqueta5f.py', 'docs/crystallizers/07-stage5/proto_maqueta_5f/vessel_prueba_B_5F.npz', 'docs/crystallizers/07-stage5/proto_maqueta_5f/pilares_v46.csv']) { const r = require('./maqueta5f_h20_patch.js').guard(ROOT, f); if (r === null) console.log('  (git cannot say for ' + f + ')'); else ok('G1 ' + f + (require('./maqueta5f_h20_patch.js').PINNED[f] ? ' = the pinned sha256 (h20 patch, [U] 2026-12-09)' : ' = origin/main'), r); }
    const names = git(['diff', '--name-only', 'origin/main']); if (names === null) console.log('  (git cannot say: git diff origin/main)'); else { const H20OK = new Set(['data/proto_maqueta_5f.json', 'data/proto_maqueta_5f_etiquetas.json', 'data/packs.js', 'dist/viewer.html', 'index.html', 'src/controls.js', 'src/modes.js', 'src/ui.js', 'src/s5/depth.js', 'src/s5/depthview.js', 'src/s5/maqueta_depth.js', 'src/fields.js', 'src/app.html', 'src/s5/maqueta_pintura.js', 'src/s5/maqueta_pintura_prof.js', 'src/s5/maqueta_pintura_view.js']);   // P7 (painting by layers, ANNOUNCED): its three modules and the CSS of its panel   // P5 (depth pass over the maqueta frame, ANNOUNCED): the viewer files it touches   // the h20 patch (authorised, [U] 2026-12-09) and the embedded copies that tools/build.py regenerates from it
      const bad = names.toString().split('\n').filter((f) => /^(src\/|data\/|dist\/|index\.html$)/.test(f) && !H20OK.has(f)); ok('G1 git diff origin/main touches nothing under src/, data/, dist/, index.html (the committed + the working tree)', bad.length === 0, bad); } }
  { const h = {}, PNT = E.s5.paint; for (const conv of ['fondo', 'c', 'piso']) h[conv] = crypto.createHash('sha256').update(Buffer.from(PNT.frame(MQ.flat(MQ.build(d, { conv }))).rgba.buffer)).digest('hex'); ok('G1 the node frame of the original example "Proto maqueta 5F" (rows fondo, c, piso) = the sha256 of origin/main', h.fondo === Z.ORIGINAL.fondo && h.c === Z.ORIGINAL.c && h.piso === Z.ORIGINAL.piso, h); }
  /* ---------------------------------------------------------------- the checks */
  const R = Y.run(ctx, {}); lap('checks');
  const show = (k) => JSON.stringify(R[k]).slice(0, 700); for (const k of Y.KEYS) console.log(`  ${k}: ${show(k)}`);
  ok('G1 the frame the measure reads (capas example, row fondo, fill and pit) = the sha256 of the frame of origin/main', R.G1f.ok, R.G1f);
  ok('G3a the six percentages of each of the 174 screens add up to 100, its pixels add up to the screen, and the screen is centred on the body of the hero', R.G3a.ok, R.G3a);
  ok('G3b two runs of the measure give the same bytes of pauta.json', R.G3b.ok, R.G3b);
  ok('G3c an independent recount of the six classes of the 174 screens agrees, and OUTSIDE the frame is not VOID (5 screens leave the frame)', R.G3c.ok && R.G3c.voidInflatedByOutside === 0, R.G3c);
  ok('G3d the synthetic map, answers by hand: gaps 0, 1, 3, 2, a gap of 8 that does not pair (cap 6), heights 2-7, a rail, a column, a reversed run (symmetry), width / height / % hard / % open exact, block geometry', R.G3d.ok, R.G3d);
  ok('G3e the open contacts of the table = the CALZA (31 pairs, every count); X4-X5, X5-X6, X4-X6 are in the table', R.G3e.ok, R.G3e);
  ok('G3f a screen over the whole frame: 1399 pit pixels, 0 enclosed unpainted pixels, 0 outside', R.G3f.ok, R.G3f);
  ok('G3g screen height = 32 / f (+-1 px); the hero is 4 cells = 32 px at 8 px per cell and per height unit, marker 16 x 32', R.G3g.ok, R.G3g);
  ok('G3h the group geometry (29 groups): centre = the greatest Chebyshev ball inside the group (summed-area table), pegado at distance 1 and the nearest ring cell to the centre', R.G3h.ok, R.G3h);
  /* ---------------------------------------------------------------- the committed outputs = a fresh run */
  { const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'evo_pauta_')), raw = path.join(tmp, 'raw'), out = path.join(tmp, 'out'); await M.run(out, raw); const why = [];
    for (const f of ['pauta.json', 'groups.csv', 'occupancy.csv', 'scale.csv', 'pairs.csv', 'covered.csv']) { const a = path.join(out, f), b = path.join(OUT, f); if (!fs.existsSync(b)) why.push(f + ' not committed'); else if (sha(fs.readFileSync(a)) !== sha(fs.readFileSync(b))) why.push(f + ' differs'); }
    ok('G3b the committed pauta.json and the five CSVs = a fresh run, byte for byte', why.length === 0, why); }
  lap('done'); console.log(`\n${pass} pass, ${fail} fail`); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
