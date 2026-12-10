/* STAGE 5, 5F maqueta, P7: B-G6, the FREEZE of the painting. docs/crystallizers/07-stage5/proto_maqueta_5f/pintura_pack/FREEZE.json lists the sha256 of src/s5/maqueta_pintura.js, src/s5/maqueta_pintura_prof.js, tools/maqueta_pintura_checks.js, of PT.MAT / PT.COMBOS / PT.KW, of stack.json, manifest.json,
   the two pins it cites (capas_pack manifest, CIERRE_3D.json) and of the DECODED raster of every layer. This test recomputes the files, the constants and the PAINTED layers (the depth layers need three whole-frame passes: `node tools/export_maqueta5f_pintura.js --check` does all of them, 90 s)
   and compares. It is NOT in the baseline-FAIL list. To change the painting: only with the explicit instruction of [U], in a PR of its own that updates FREEZE.json.
     node --max-old-space-size=6000 tools/test_maqueta5f_pintura_frozen.js [--full] */
'use strict';
const X = require('./export_maqueta5f_pintura.js'), fs = require('fs'), path = require('path'), K = require('./maqueta_pintura_checks.js');
(async () => {
  const t0 = Date.now(), fz = JSON.parse(fs.readFileSync(path.join(K.ROOT, 'docs/crystallizers/07-stage5/proto_maqueta_5f/pintura_pack/FREEZE.json'), 'utf8')); let bad = 0; const ck = (n, c, i) => { if (!c) bad++; console.log((c ? 'PASS ' : 'FAIL ') + n + (i ? ' ' + i : '')); };
  ck('FREEZE.json carries the unfreeze phrase', /solo con la instrucción explícita de \[U\], en un PR aparte que actualiza este archivo/.test(fz.desbloqueo)); ck('the module header says FROZEN (P7, 2026-12-10)', /FROZEN \(P7, 2026-12-10\)/.test(fs.readFileSync(path.join(K.ROOT, 'src/s5/maqueta_pintura.js'), 'utf8')));
  { // P7.1: the pack on disk (no depth PNG, every file listed with its sha, under 8 MB)
    const P = path.join(K.ROOT, 'docs/crystallizers/07-stage5/proto_maqueta_5f/pintura_pack'), man = JSON.parse(fs.readFileSync(path.join(P, 'manifest.json'), 'utf8')), all = []; const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) walk(f); else all.push(f); } }; walk(P);
    const rel = all.map((f) => path.relative(P, f).split(path.sep).join('/')), listed = Object.keys(man.archivos || {}), badSha = listed.filter((f) => !fs.existsSync(path.join(P, f)) || K.sha(fs.readFileSync(path.join(P, f))) !== man.archivos[f]);
    ck('the pack has no depth or flat PNG (they are regenerated: `--out <dir>`)', !rel.some((f) => /^(profundidad|plano)\//.test(f)), rel.filter((f) => /^(profundidad|plano)\//.test(f)).slice(0, 3));
    ck(`manifest.archivos lists ${listed.length} files (87 painted PNG, the sheets, stack.json, tablas.json) and every sha matches the file on disk`, listed.length >= 87 + 2 && listed.filter((f) => /^capas\/.*\.png$/.test(f)).length === 87 && badSha.length === 0, badSha.slice(0, 3));
    const extra = rel.filter((f) => !['manifest.json', 'FREEZE.json'].includes(f) && !listed.includes(f)); ck('every file of the pack is listed in manifest.archivos (but manifest.json and FREEZE.json, pinned by FREEZE.json)', extra.length === 0, extra.slice(0, 3));
    const bytes = all.reduce((s, f) => s + fs.statSync(f).size, 0); ck(`the pack is under 8 MB (${(bytes / 1048576).toFixed(2)} MB)`, bytes < 8 * 1048576);
    ck('FREEZE.json holds the sha of the 87 flat layers, the 87 painted and the 468 depth layers', Object.keys(fz.rasters).filter((k) => k.startsWith('plano/')).length === 87 && Object.keys(fz.rasters).filter((k) => k.startsWith('pintura/')).length === 87 && Object.keys(fz.rasters).filter((k) => k.startsWith('profundidad/')).length === 468);
  }
  const r = await X.check({ paintOnly: !process.argv.includes('--full') }); ck(`the files, the constants (PT.MAT, PT.COMBOS, PT.KW), stack.json, manifest.json, the pins and ${r.layers} decoded rasters match FREEZE.json`, r.ok, r.diffs.slice(0, 8).join(' | '));
  console.log(`\n${bad ? bad + ' failed' : 'frozen: ok'} (${((Date.now() - t0) / 1000).toFixed(0)} s)`); process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
