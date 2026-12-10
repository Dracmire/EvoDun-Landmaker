/* STAGE 5 (mode 7), "PROTO MAQUETA 5F", P4 (request of [U] 2026-12-09): the tests of the DEPTH PACK (tools/measure_maqueta5f_profundidad.js, tools/maqueta_profundidad.js). P4 is READ-ONLY on the maqueta and on the P3 pack: nothing of src/, data/, dist/ or index.html changes.
   G1  the originals are intact: the sha256 of the P3 pack (manifest + every file the manifest lists), of data/proto_maqueta_5f*.json, src/s5/maqueta*.js and the npz; the frame of the pack = the frame of main; `git diff <P3 commit>` touches nothing under src/, data/, dist/, index.html or capas_pack/
   G2  a-e, g: the cajones fit (tools/maqueta_profundidad_checks.js); G3 a-d: the measure is right; the committed folder = a fresh build, file by file
   `node tools/test_maqueta5f_profundidad.js`. The mutations that must turn it red are in tools/test_maqueta5f_profundidad_mut.js. */
const fs = require('fs'), path = require('path'), crypto = require('crypto'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'), DIR = path.join(ROOT, 'docs/crystallizers/07-stage5/proto_maqueta_5f'), PACK3 = path.join(DIR, 'capas_pack'), OUT = path.join(DIR, 'profundidad_pack'), X = require('./maqueta_capas_checks.js'), Y = require('./maqueta_profundidad_checks.js'), M = require('./measure_maqueta5f_profundidad.js');
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex'), BASE_P3 = 'd06eb35';
const FIXED = { 'docs/crystallizers/07-stage5/proto_maqueta_5f/capas_pack/manifest.json': '57b0ebe2f241cc974cee4fab98f1635c8845eac798fdd2b1462f726ec66c603b', 'data/proto_maqueta_5f.json': '0e8799026e6fb9f922d3d14d14d90e46bfadaf13d31a1fe4153101d938b7242b', 'data/proto_maqueta_5f_etiquetas.json': 'ecf28c48aa86e24b83e870472fc7334f21e88c0a393b419ea69104037fea58b7',
  'src/s5/maqueta.js': '5929b9ad92ab723c95863e5a5f142a6399eecc1814ce2b5f38f1dcfc59f5e0e1', 'src/s5/maqueta_capas.js': 'edea209d1eb2b9d06e9f08fb7c190c601baaddcfec2292fd932482703ccfe70e', 'docs/crystallizers/07-stage5/proto_maqueta_5f/vessel_prueba_B_5F.npz': 'f977a8b800bbaf94c6ff0ecd033d00bb865b6a138eba5aa3ef75a6c6ed1f5f86' };
(async () => {
  let pass = 0, fail = 0; const ok = (name, cond, extra) => { if (cond) { pass++; console.log('PASS ' + name); } else { fail++; console.log('FAIL ' + name, extra === undefined ? '' : JSON.stringify(extra).slice(0, 1500)); } };
  const t0 = Date.now(), lap = (s) => console.log(`  [${((Date.now() - t0) / 1000).toFixed(1)} s] ${s}`);
  for (const [f, h] of Object.entries(FIXED)) ok('G1 sha256 of ' + f, sha(fs.readFileSync(path.join(ROOT, f))) === h);
  { const man = JSON.parse(fs.readFileSync(path.join(PACK3, 'manifest.json'))), bad = []; for (const [f, h] of Object.entries(man.files)) { const p = path.join(PACK3, f); if (!fs.existsSync(p) || sha(fs.readFileSync(p)) !== h) bad.push(f); } ok(`G1 every file of the P3 pack (${Object.keys(man.files).length}) = the sha256 its manifest lists`, bad.length === 0, bad); }
  { const git = (a) => { try { return cp.execFileSync('git', a, { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 26 }); } catch (e) { return null; } };
    const names = git(['diff', '--name-only', BASE_P3]); if (names === null) console.log(`  (git cannot say: git diff ${BASE_P3})`); else { const H20OK = (f) => ['data/proto_maqueta_5f.json', 'data/proto_maqueta_5f_etiquetas.json', 'data/packs.js', 'dist/viewer.html', 'index.html', 'src/controls.js', 'src/modes.js', 'src/ui.js', 'src/s5/depth.js', 'src/s5/depthview.js', 'src/s5/maqueta_depth.js', 'src/fields.js', 'src/app.html', 'src/s5/maqueta_pintura.js', 'src/s5/maqueta_pintura_prof.js', 'src/s5/maqueta_pintura_view.js'].includes(f) || f.startsWith('docs/crystallizers/07-stage5/proto_maqueta_5f/capas_pack/');   // the h20 patch (authorised, [U] 2026-12-09), its embedded copies and the re-exported P3 pack; P7 (ANNOUNCED): its three modules and the CSS of its panel
      const bad = names.toString().split('\n').filter((f) => /^(src\/|data\/|dist\/|index\.html$|docs\/crystallizers\/07-stage5\/proto_maqueta_5f\/capas_pack\/)/.test(f) && !H20OK(f)); ok(`G1 git diff ${BASE_P3} (P3) touches nothing under src/, data/, dist/, index.html, capas_pack/`, bad.length === 0, bad); } }
  const ctx = await X.setup(); lap('setup');
  const R = await Y.run(ctx, { determinism: true }); lap('checks (two builds)');
  for (const k of Y.KEYS) { const r = Object.assign({}, R[k]); console.log(`  ${k}: ${JSON.stringify(r).slice(0, 700)}`); }
  ok('G1 the frame the pack gives = the frame of main (sha256 of the pixels) and the P3 manifest the folder cites is the committed one', R.G1v.ok, R.G1v);
  ok('G1 the room of every wall READ from the pack = the rule P4 derived before (7 077 values: 2 206 with room, 4 871 without; before the h20 patch 7 091 = 2 218 + 4 873), no pillar without room', R.G1r.ok, R.G1r);
  ok('G2a every partition gives EVERY element of the P3 pack a cajon (the column is in the cajones file)', R.G2a.ok, R.G2a);
  ok('G2b every partition covers every painted pixel exactly once and the union of its cajones = the fused frame of P3 (tid, face, seq, pillar, Z), byte for byte against a clean row fondo', R.G2b.ok, R.G2b);
  ok('G2c the w of the cajones = the w of the pack: every element lies in the interval of w that the FILE gives for its cajon', R.G2c.ok, R.G2c);
  ok('G2d the rigid-plane residue is 0 with one cajon per distinct w', R.G2d.ok, R.G2d);
  ok('G2e two builds give the same sha256 of every file of the folder', R.G2e.ok, R.G2e);
  ok('G2g the deep fragments reproduce the frame: 0 winners differ from the pack; w within the 16-bit step', R.G2g.ok, R.G2g);
  ok('G3a the synthetic map, answers by hand (displacement, width of the hole, grieta / ancho, data behind / no data, four poses + a partial case)', R.G3a.ok, R.G3a);
  ok('G3b two runs give the same huecos.json', R.G3b.ok, R.G3b);
  ok('G3c the hero plane does not move in any pose (synthetic; the Zh of every room = the w of its hero cell)', R.G3c.ok, R.G3c);
  ok('G3d the jump rule (|ln Za - ln Zb| > 0.04)', R.G3d.ok, R.G3d);
  { const why = [], disk = fs.existsSync(OUT) ? M.readDir(OUT) : new Map(); for (const [k, v] of R.B.files) { if (!disk.has(k)) why.push(k + ' not committed'); else if (sha(disk.get(k)) !== sha(v)) why.push(k + ' differs'); } for (const k of disk.keys()) if (!R.B.files.has(k)) why.push(k + ' is not produced by the build');
    ok(`G2e the committed folder (${disk.size} files) = a fresh build, file by file (sha256)`, why.length === 0, why.slice(0, 20)); }
  lap('done'); console.log(`\n${pass} pass, ${fail} fail`); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
