/* STAGE 3 · the frozen data of the three DAC rooms as maquetas (go "tres salas DAC en HD-2D"): writes data/stage3_sala_dac_<id>.json for the rooms 27, 6 and 5 of the window of dac_stage.
     node tools/export_sala_dac.js            writes the files
     node tools/export_sala_dac.js --check    rebuilds them in memory and compares byte for byte with the files (exit 1 on any difference)  */
const fs = require('fs'), L = require('./sala_dac_lib.js');
(async () => {
  const check = process.argv.includes('--check'), { E, S, P, orient } = await L.setup(); let bad = 0;
  for (const r of L.ROOMS) {
    const { doc, conv } = L.serialise(E, S, P, orient, r.id, r.label), txt = L.json(doc), f = L.file(r.id);
    if (check) { const same = fs.existsSync(f) && fs.readFileSync(f, 'utf8') === txt; console.log(`${same ? 'SAME ' : 'DIFF '} ${f.replace(L.ROOT + '/', '')} (${conv.Wc} x ${conv.Hc} cells)`); if (!same) bad++; }
    else { fs.writeFileSync(f, txt); console.log(`wrote ${f.replace(L.ROOT + '/', '')}: room ${r.id} ${conv.dir} yaw ${conv.yaw}, ${conv.Wc} x ${conv.Hc} cells, ${conv.tiles.walk} walkable tiles = ${conv.tiles.cells} cells, ${(txt.length / 1024).toFixed(0)} KB`); }
  }
  process.exit(bad ? 1 : 0);
})();
