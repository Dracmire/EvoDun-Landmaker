/* STAGE 5 (mode 7), P6 "CIERRE DEL 3D": green = nothing of the 3D changed since the closing (the photo that the painting P7 sits on: docs/crystallizers/07-stage5/proto_maqueta_5f/cierre/CIERRE_3D.json).
   C1 CIERRE_3D.json = what the tree gives now (every pin: maqueta data, labels, npz, csv, maqueta.js, maqueta_capas.js, maqueta_depth.js, the manifests of capas_pack / profundidad_pack and every file they list, the pixels of the frame of `proto_maqueta_5f_capas`)
   C2 the pins are the sha256 of the files of `origin/main` at the closing (git show; skipped without git) - the closing commit itself is the first one that holds the file, so this one compares with HEAD
   C3 NAMED MUTATION (must turn C1 red): one byte of the manifest of `capas_pack/` changed IN MEMORY (an override of the read, nothing is written) -> the pins differ; and one byte of maqueta.js, and of a file listed by the profundidad pack
   C4 `git diff <base> --stat` touches nothing under src/, data/, dist/, index.html in the P6 branch (informative: the branch of P7 changes src/ on purpose and then this line is skipped by an env var EVO_P7=1).
   `node tools/test_maqueta5f_cierre.js` */
const fs = require('fs'), path = require('path'), cp = require('child_process'), X = require('./export_maqueta5f_cierre.js');
const ROOT = path.join(__dirname, '..'), PIN = path.join(ROOT, 'docs/crystallizers/07-stage5/proto_maqueta_5f/cierre/CIERRE_3D.json');
(async () => {
  let pass = 0, fail = 0; const ok = (name, cond, extra) => { if (cond) { pass++; console.log('PASS ' + name); } else { fail++; console.log('FAIL ' + name, extra === undefined ? '' : JSON.stringify(extra).slice(0, 1200)); } };
  const t0 = Date.now(), pin = JSON.parse(fs.readFileSync(PIN, 'utf8')), cur = await X.compute(ROOT);
  { const d = X.diff(pin, Object.assign({}, cur, { canvas: pin.canvas })); ok('C1 CIERRE_3D.json = the pins of the tree (7 files, 2 packs, the frame)', d.length === 0, d); }
  ok('C1b every file the two packs list matches its sha256 (27 + 38)', cur.packs.capas_pack.listedFilesMatch && cur.packs.profundidad_pack.listedFilesMatch && cur.packs.capas_pack.files === 27 && cur.packs.profundidad_pack.files === 38, cur.packs);
  ok('C1c the canvas of the page is pinned (checked by `node tools/export_maqueta5f_cierre.js --check --canvas`, needs Playwright)', !!(pin.canvas && pin.canvas.proto_maqueta_5f_capas && /^1220x767:[0-9a-f]{64}$/.test(pin.canvas.proto_maqueta_5f_capas)), pin.canvas);
  // C3 named mutations: one byte of a pinned file changed in memory
  const flip = (f) => { const b = Buffer.from(fs.readFileSync(path.join(ROOT, f))); b[b.length >> 1] ^= 1; return b; };
  const MUT = [['one byte of the manifest of capas_pack/', 'docs/crystallizers/07-stage5/proto_maqueta_5f/capas_pack/manifest.json'], ['one byte of src/s5/maqueta.js', 'src/s5/maqueta.js'], ['one byte of data/proto_maqueta_5f.json', 'data/proto_maqueta_5f.json'], ['one byte of a file listed by the profundidad pack', 'docs/crystallizers/07-stage5/proto_maqueta_5f/profundidad_pack/cajones/cajones_capa.json']];
  for (const [name, f] of MUT) { const m = await X.compute(ROOT, { [f]: flip(f) }), d = X.diff(pin, Object.assign({}, m, { canvas: pin.canvas })); ok(`C3 mutation: ${name} turns the pins red`, d.length > 0, d); }
  { const git = (a) => { try { return cp.execFileSync('git', a, { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 26 }).toString(); } catch (e) { return null; } };
    const base = git(['merge-base', 'HEAD', 'origin/main']); if (base === null || process.env.EVO_P7) console.log('  (C4 skipped: ' + (process.env.EVO_P7 ? 'EVO_P7' : 'git cannot say') + ')');
    else { const names = git(['diff', '--name-only', base.trim()]) || '', bad = names.split('\n').filter((f) => /^(src\/|data\/|dist\/|index\.html$)/.test(f)); ok('C4 git diff <merge-base with origin/main> touches nothing under src/, data/, dist/, index.html', bad.length === 0, bad); } }
  console.log(`\n${pass} pass, ${fail} fail  [${((Date.now() - t0) / 1000).toFixed(1)} s]`); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
