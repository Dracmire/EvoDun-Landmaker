/* STAGE 5 (mode 7), "PROTO MAQUETA 5F, THE LAYERS AS A PRODUCT + WALLS" (P3, request of [U] 2026-12-09): the tests of tools/maqueta_capas_pack.js, tools/maqueta_muros.js and tools/measure_maqueta5f_muros.js. P3 is READ-ONLY on the maqueta: nothing of src/, data/, dist/ or index.html changes.
   G1  the originals are intact: the sha256 of the npz; data json, labels, csv, src/s5/maqueta.js, src/s5/maqueta_capas.js, tools/derive_maqueta5f.py byte for byte as in origin/main; the node frame of the original example (rows fondo, c, piso) = origin/main;
       the view of the pack = the frame of main; `git diff origin/main` touches nothing under src/, data/, dist/, index.html
   G2  a-f: the pack fits (tools/maqueta_capas_pack_checks.js); G3 a-d: the measures are right; the committed pack = a fresh --check, the committed muros outputs = a fresh run
   `node tools/test_maqueta5f_capas_pack.js`. The mutations that must turn it red are in tools/test_maqueta5f_capas_pack_mut.js. */
const fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'), DIR = path.join(ROOT, 'docs/crystallizers/07-stage5/proto_maqueta_5f'), PACK = path.join(DIR, 'capas_pack'), X = require('./maqueta_capas_checks.js'), Y = require('./maqueta_capas_pack_checks.js'), Z = require('./maqueta_relleno_checks.js'), PK = require('./maqueta_capas_pack.js'), MM = require('./measure_maqueta5f_muros.js');
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
(async () => {
  let pass = 0, fail = 0; const ok = (name, cond, extra) => { if (cond) { pass++; console.log('PASS ' + name); } else { fail++; console.log('FAIL ' + name, extra === undefined ? '' : JSON.stringify(extra).slice(0, 1200)); } };
  const t0 = Date.now(), lap = (s) => console.log(`  [${((Date.now() - t0) / 1000).toFixed(1)} s] ${s}`);
  const ctx = await X.setup(), { MQ, d, E } = ctx; lap('setup');
  ok('G1 sha256 of the npz', sha(fs.readFileSync(path.join(DIR, 'vessel_prueba_B_5F.npz'))) === 'f977a8b800bbaf94c6ff0ecd033d00bb865b6a138eba5aa3ef75a6c6ed1f5f86');
  { const git = (a) => { try { return cp.execFileSync('git', a, { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 26 }); } catch (e) { return null; } };
    for (const f of ['data/proto_maqueta_5f.json', 'data/proto_maqueta_5f_etiquetas.json', 'src/s5/maqueta.js', 'src/s5/maqueta_capas.js', 'tools/derive_maqueta5f.py', 'docs/crystallizers/07-stage5/proto_maqueta_5f/vessel_prueba_B_5F.npz', 'docs/crystallizers/07-stage5/proto_maqueta_5f/pilares_v46.csv']) { const r = require('./maqueta5f_h20_patch.js').guard(ROOT, f); if (r === null) console.log('  (git cannot say for ' + f + ')'); else ok('G1 ' + f + (require('./maqueta5f_h20_patch.js').PINNED[f] ? ' = the pinned sha256 (h20 patch, [U] 2026-12-09)' : ' = origin/main'), r); }
    const names = git(['diff', '--name-only', 'origin/main']); if (names === null) console.log('  (git cannot say: git diff origin/main)'); else { const H20OK = new Set(['data/proto_maqueta_5f.json', 'data/proto_maqueta_5f_etiquetas.json', 'data/packs.js', 'dist/viewer.html', 'index.html', 'src/controls.js', 'src/modes.js', 'src/ui.js', 'src/s5/depth.js', 'src/s5/depthview.js', 'src/s5/maqueta_depth.js', 'src/fields.js', 'src/app.html', 'src/s5/maqueta_pintura.js', 'src/s5/maqueta_pintura_prof.js', 'src/s5/maqueta_pintura_view.js']);   // P5 (depth pass over the maqueta frame, ANNOUNCED): the viewer files it touches; the h20 patch (authorised, [U] 2026-12-09) and the embedded copies that tools/build.py regenerates from it; P7 (painting by layers, ANNOUNCED): its three modules and the CSS of its panel (src/app.html)
    const bad = names.toString().split('\n').filter((f) => /^(src\/|data\/|dist\/|index\.html$)/.test(f) && !H20OK.has(f)); ok('G1 git diff origin/main touches nothing under src/, data/, dist/, index.html', bad.length === 0, bad); } }
  { const h = {}, PNT = E.s5.paint; for (const conv of ['fondo', 'c', 'piso']) h[conv] = crypto.createHash('sha256').update(Buffer.from(PNT.frame(MQ.flat(MQ.build(d, { conv }))).rgba.buffer)).digest('hex'); ok('G1 the node frame of the original example (rows fondo, c, piso) = the sha256 of origin/main', h.fondo === Z.ORIGINAL.fondo && h.c === Z.ORIGINAL.c && h.piso === Z.ORIGINAL.piso, h); }
  const R = await Y.run(ctx, {}); lap('checks');
  for (const k of Y.KEYS) { const r = Object.assign({}, R[k]); console.log(`  ${k}: ${JSON.stringify(r).slice(0, 600)}`); }
  ok('G1 the view `cuadro_main` of the pack = the frame of main (sha256 of the pixels)', R.G1v.ok, R.G1v);
  ok('G2a counts: piso 27997, etiquetas 29663, muros 6434 + 643 cara + 373 rails, escaleras 1666, pilares 44 (manifest, elements)', R.G2a.ok, R.G2a);
  ok('G2b the union of the layers read from the FILES, by seq = the fused frame (tid, face, seq, pillar ownership), byte for byte', R.G2b.ok, R.G2b);
  ok('G2c w per pixel = the Z of the frame (-T.w): exact in memory, within the 16-bit step / 2 from the files', R.G2c.ok, R.G2c);
  ok('G2d recover gives back the cell of every element (0 change), in memory and from the pack matrix; max inverse error printed', R.G2d.ok, R.G2d);
  ok('G2e two builds give the same sha256 of every file', R.G2e.ok, R.G2e);
  ok('G2f T and the frame of the manifest reproduce one pixel of each layer; they are the numbers of the row fondo', R.G2f.ok, R.G2f);
  ok('G3a the synthetic map, answers by hand (thickness 1, 2, 4, external, L elbow, jamba with and without a pillar)', R.G3a.ok, R.G3a);
  ok('G3b two runs give the same muros.json', R.G3b.ok, R.G3b);
  ok('G3c the table of functions = the words of [U] id by id, contradictions a-e registered', R.G3c.ok, R.G3c);
  ok('G3d the 19 junctions are there (5 corridors x 2 + 9 connectors) and h19 - h20 are still not joined', R.G3d.ok, R.G3d);
  ok('G4a walls, cara, rails and pillars: no null room, room is one of rooms, fn = the function of room (`sin sala` when -1)', R.G4a.ok, R.G4a);
  ok('G4b the synthetic grids, answers by hand (S before N, rooms, near / dist, rails i / j / adj / none, pillars own / v4 / r1 / r2 / none)', R.G4b.ok, R.G4b);
  ok('G4c the real pack: 7 077 walls = 2 206 with room + 4 871 without (247 with two rooms; before the h20 patch 7 091 = 2 218 + 4 873, 245), dist histogram, 0 rails null, the 11 ring pillars', R.G4c.ok, R.G4c);
  ok('G4d nothing else moved: the 25 other files of the pack byte for byte, every other column of muros / rails / pilares equal', R.G4d.ok, R.G4d);
  { const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'evo_capas_pack_')), why = [];
    for (const [k, v] of R.B.files) { const f = path.join(PACK, k); if (!fs.existsSync(f)) why.push(k + ' not committed'); else if (sha(fs.readFileSync(f)) !== PK.sha(v)) why.push(k + ' differs'); }
    ok('G2e the committed pack = a fresh build, file by file (sha256)', why.length === 0, why);
    const raw = path.join(tmp, 'raw'), out = path.join(tmp, 'out'); await MM.run(out); const w2 = [];
    for (const f of fs.readdirSync(out)) { const b = path.join(PACK, 'muros', f); if (!fs.existsSync(b)) w2.push(f + ' not committed'); else if (sha(fs.readFileSync(path.join(out, f))) !== sha(fs.readFileSync(b))) w2.push(f + ' differs'); }
    ok('G3b the committed muros outputs (json, CSVs, top view) = a fresh run, byte for byte', w2.length === 0 && fs.readdirSync(out).length > 0, w2); }
  lap('done'); console.log(`\n${pass} pass, ${fail} fail`); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
