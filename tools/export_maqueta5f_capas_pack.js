/* STAGE 5, 5F maqueta, P3: writes the LAYER PACK of the converted maqueta (format evodun-maqueta-capas-pack/0.1, tools/maqueta_capas_pack.js) in docs/crystallizers/07-stage5/proto_maqueta_5f/capas_pack/.
   `node tools/export_maqueta5f_capas_pack.js [OUTDIR]`           writes manifest.json, elementos/, buffers/, previews/, vistas/ (the folder muros/ is the measure of tools/measure_maqueta5f_muros.js and is not touched)
   `node tools/export_maqueta5f_capas_pack.js --check [OUTDIR]`   builds the pack in memory and compares every file with the ones on disk byte for byte (exit 1 on any difference, 0 on none): the pack is regenerated bit by bit */
'use strict';
const fs = require('fs'), path = require('path'), X = require('./maqueta_capas_checks.js'), PK = require('./maqueta_capas_pack.js');
(async () => {
  const args = process.argv.slice(2), check = args.includes('--check'), OUT = args.find((a) => !a.startsWith('--')) || path.join(__dirname, '../docs/crystallizers/07-stage5/proto_maqueta_5f/capas_pack');
  const t0 = Date.now(), ctx = await X.setup(), { files, manifest } = await PK.build(ctx);
  if (!check) { fs.mkdirSync(OUT, { recursive: true }); PK.write(OUT, files); let tot = 0; for (const b of files.values()) tot += b.length; console.log(`pack written: ${files.size} files, ${(tot / 1e6).toFixed(2)} MB -> ${OUT} (${Date.now() - t0} ms)`); return; }
  let bad = 0; for (const [name, buf] of files) { const f = path.join(OUT, name); if (!fs.existsSync(f)) { bad++; console.log('MISSING', name); } else if (PK.sha(fs.readFileSync(f)) !== PK.sha(buf)) { bad++; console.log('DIFFERS', name); } }
  console.log(bad ? `check FAILED: ${bad} of ${files.size} files` : `check ok: ${files.size} files identical (${Date.now() - t0} ms)`); process.exit(bad ? 1 : 0); })().catch((e) => { console.error(e); process.exit(2); });
