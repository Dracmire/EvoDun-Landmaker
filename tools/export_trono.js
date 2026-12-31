/* STAGE 3 · the frozen data of the throne room of Aliahan as a maqueta (go "sala nueva en HD-2D, copia de la sala del trono"): data/stage3_sala_trono.json.
     node tools/export_trono.js            writes the file
     node tools/export_trono.js --check    rebuilds it in memory and compares byte for byte (exit 1 on a difference) */
const fs = require('fs'), L = require('./trono_lib.js');
(async () => {
  const ctx = await L.setup(), { doc, conv } = L.serialise(ctx), txt = L.json(doc);
  if (process.argv.includes('--check')) { const same = fs.existsSync(L.FILE) && fs.readFileSync(L.FILE, 'utf8') === txt; console.log(`${same ? 'SAME ' : 'DIFF '} data/stage3_sala_trono.json (${conv.Wc} x ${conv.Hc} cells)`); process.exit(same ? 0 : 1); }
  fs.writeFileSync(L.FILE, txt); console.log(`wrote data/stage3_sala_trono.json: zone ${ctx.rec.id} ${conv.dir} yaw ${conv.yaw}, ${conv.Wc} x ${conv.Hc} cells, floor ${conv.roomBox.w} x ${conv.roomBox.h} tiles, ${conv.tiles.walk} walkable tiles = ${conv.tiles.cells} cells, ${(txt.length / 1024).toFixed(0)} KB`);
})();
