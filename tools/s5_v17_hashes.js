/* STAGE 5 (mode 7), V17 step 0.2: the identity oracle of the frames of the page defaults before and after the still scene (gate G1 of the round "still scene, the pose only moves the shadow and the halo").
   The 48 hashes of tools/s5_v16_hashes.js (scene, flat paint, depth input and the depth frame at the base pose, five rooms + the union, fondo and piso) PLUS the depth frame at an off-centre pose (1, 0), page KW (halo 0.4, fast blurs): 12 more.
     node tools/s5_v17_hashes.js [--write]     without --write: the number of hashes that differ from the golden file
   Golden: docs/crystallizers/07-stage5/mock/golden/v17_page_frames_hashes.json (taken from main 0ff4ba0, before any V17 change). */
const fs = require('fs'), path = require('path'), crypto = require('crypto'), V16 = require('./s5_v16_hashes.js');
const H = (...bufs) => { const h = crypto.createHash('md5'); for (const b of bufs) { if (ArrayBuffer.isView(b)) h.update(Buffer.from(b.buffer, b.byteOffset, b.byteLength)); else h.update(JSON.stringify(b)); } return h.digest('hex'); };
exports.GOLDEN = path.join(__dirname, '../docs/crystallizers/07-stage5/mock/golden/v17_page_frames_hashes.json');
exports.hashes = (fx) => { const hs = V16.hashes(fx), { E, S, terH, IDS, route } = fx, SC = E.s5.scene;
  for (const row of ['fondo', 'piso']) for (const id of [...IDS, 'union']) { const key = `${row}|page|ps2|${id}`, sc = SC.build(S, id === 'union' ? IDS : id, { terH, ps: 2, route, ...V16.BASE, ...V16.FXO, conv: row }), fl = E.s5.paint.flat(sc), di = E.s5.depth.input(sc, fl, {});
    const fr = E.s5.depth.fx(E.s5.depth.prepare(di), 1, 0, { ...V16.KW }); hs[key + '|frame_1_0'] = H(fr.rgba, [fr.w, fr.h]); }
  return hs; };
if (require.main === module) (async () => {
  const fx = await require('./s5_fixture.js').setup(['s5/paint', 's5/depth']), t0 = Date.now(), hs = exports.hashes(fx);
  console.log(`${Object.keys(hs).length} hashes (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
  if (process.argv.includes('--write')) { fs.writeFileSync(exports.GOLDEN, JSON.stringify(hs, null, 1) + '\n'); console.log('written ' + exports.GOLDEN); }
  else if (fs.existsSync(exports.GOLDEN)) { const g = JSON.parse(fs.readFileSync(exports.GOLDEN, 'utf8')); const bad = Object.keys(g).filter((k) => g[k] !== hs[k]); console.log(`${bad.length} of ${Object.keys(g).length} differ from the golden file` + (bad.length ? ': ' + bad.slice(0, 6).join(', ') : '')); process.exit(bad.length ? 1 : 0); }
  process.exit(0);
})();
