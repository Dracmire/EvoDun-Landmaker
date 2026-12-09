/* STAGE 5, 5F maqueta, P4: writes the DEPTH PACK (format evodun-maqueta-profundidad-pack/0.1, tools/measure_maqueta5f_profundidad.js) in docs/crystallizers/07-stage5/proto_maqueta_5f/profundidad_pack/ (a folder of its own; the P3 folder capas_pack/ is read, never written).
   `node tools/export_maqueta5f_profundidad.js [OUTDIR]`           writes the folder (manifest.json cites the sha256 of the P3 manifest)
   `node tools/export_maqueta5f_profundidad.js --check [OUTDIR]`   builds in memory and compares every file with the ones on disk byte for byte (exit 1 on any difference, 0 on none)
   `--only 17,18` restricts the per-room measures (a fast run; never written over the committed folder: --only forces --check off and a temporary OUTDIR is required) */
'use strict';
const fs = require('fs'), path = require('path'), X = require('./maqueta_capas_checks.js'), M = require('./measure_maqueta5f_profundidad.js');
(async () => {
  const args = process.argv.slice(2), check = args.includes('--check'), oi = args.indexOf('--only'), only = oi >= 0 ? args[oi + 1].split(',').map(Number) : null, rest = args.filter((a, i) => !a.startsWith('--') && !(oi >= 0 && i === oi + 1)),
    OUT = rest[0] || path.join(__dirname, '../docs/crystallizers/07-stage5/proto_maqueta_5f/profundidad_pack');
  if (only && !rest[0]) { console.error('--only needs an explicit OUTDIR (it never overwrites the committed folder)'); process.exit(2); }
  const t0 = Date.now(), ctx = await X.setup(), B = M.finish(await M.build(ctx, { rooms: only })), files = B.files;
  if (!check) { fs.mkdirSync(OUT, { recursive: true }); M.write(OUT, files); let tot = 0; for (const b of files.values()) tot += b.length; console.log(`depth pack written: ${files.size} files, ${(tot / 1e6).toFixed(2)} MB -> ${OUT} (${Date.now() - t0} ms)`); return; }
  let bad = 0; for (const [name, buf] of files) { const f = path.join(OUT, name); if (!fs.existsSync(f)) { bad++; console.log('MISSING', name); } else if (M.sha(fs.readFileSync(f)) !== M.sha(buf)) { bad++; console.log('DIFFERS', name); } }
  console.log(bad ? `check FAILED: ${bad} of ${files.size} files` : `check ok: ${files.size} files identical (${Date.now() - t0} ms)`); process.exit(bad ? 1 : 0); })().catch((e) => { console.error(e); process.exit(2); });
