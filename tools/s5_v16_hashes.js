/* STAGE 5 (mode 7), V16 step 0: the identity oracle of the FRAMES of the page defaults (gate G1 of the round "signed halo, four 2D-HD controls, wall dressing").
   md5 of the scene, the flat paint, the depth input AND one depth frame (fast blurs, the base pose (0, 0), the KW of the page: halo 0.4, core 0.55, bl [8, 24], ao 0.8, ao_s 10, fog 0.5, edges on) for the five rooms + the union,
   rows fondo and piso, with the options of the page by default (the effects of X4 ON: relief, stair fit, direct height, pillar rule, room tint, plates, talud, treads, rails). tools/s5_new_rows_hashes.js keeps the
   effects-OFF oracle (the 72 hashes); this one is the effects-ON one and adds the frame of the depth pass.
     node tools/s5_v16_hashes.js [--write]      prints the number of hashes (and, without --write, the number that differ from the golden file); --write freezes the golden file of the tree you run it on
   Golden: docs/crystallizers/07-stage5/mock/golden/v16_page_frames_hashes.json (taken from the base, main 1121b83, before any V16 change). */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const H = (...bufs) => { const h = crypto.createHash('md5'); for (const b of bufs) { if (b == null) { h.update('null'); continue; } if (ArrayBuffer.isView(b)) h.update(Buffer.from(b.buffer, b.byteOffset, b.byteLength)); else h.update(JSON.stringify(b)); } return h.digest('hex'); };
exports.BASE = { relief: true, stairFit: true, direct: true, pillarRule: true, roomTint: true, roomTintK: 0.4 };
exports.FXO = { talud: true, taludOverlap: true, taludPillar: 0.7, taludWall: 1, plates: { RIM: 5, TONE: 0.08, SHADOW_K: 0.4 }, rails: true, railW: 3, treads: true, treadsN: 3 };
exports.KW = { light: 0.4, core: 0.55, bl: [8, 24], ao: 0.8, ao_s: 10, fog: 0.5, edges: true, fast: true };
exports.hashes = (fx, filter, kw, extra) => { const { E, S, terH, IDS, route } = fx, SC = E.s5.scene, hs = {};
  for (const row of ['fondo', 'piso']) for (const id of [...IDS, 'union']) { const key = `${row}|page|ps2|${id}`; if (filter && !filter(key)) continue;
    const sc = SC.build(S, id === 'union' ? IDS : id, { terH, ps: 2, route, ...exports.BASE, ...exports.FXO, conv: row, ...(extra || {}) }), p = sc.paint;
    hs[key + '|scene'] = H(p.tid, p.face, p.area, [p.OFF, p.Hp, p.Wp], sc.HT, sc.CL, sc.BASE, sc.hExp, sc.walk, sc.pillars, p.under, p.sideH, p.rail, sc.visibility);
    const fl = E.s5.paint.flat(sc); hs[key + '|flat'] = H(fl.rgb, fl.Z, fl.face, fl.cls, fl.ht, fl.sloped, fl.g, fl.plate, fl.shade, [fl.painted, fl.faceTop, fl.faceFront, fl.faceSide || 0]);
    const di = E.s5.depth.input(sc, fl, {}); hs[key + '|depth'] = H(di.prof, di.nrm, di.ids, di.rgb, di.ht, [di.H, di.W, di.heroFeet, di.Zh, di.heroTile, di.heroVisible]);
    const fr = E.s5.depth.fx(E.s5.depth.prepare(di), 0, 0, { ...exports.KW, ...(kw || {}) }); hs[key + '|frame'] = H(fr.rgba, [fr.w, fr.h]); }
  return hs; };
exports.GOLDEN = path.join(__dirname, '../docs/crystallizers/07-stage5/mock/golden/v16_page_frames_hashes.json');
if (require.main === module) (async () => {
  const fx = await require('./s5_fixture.js').setup(['s5/paint', 's5/depth']), t0 = Date.now(), hs = exports.hashes(fx);
  console.log(`${Object.keys(hs).length} hashes (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
  if (process.argv.includes('--write')) { fs.writeFileSync(exports.GOLDEN, JSON.stringify(hs, null, 1) + '\n'); console.log('written ' + exports.GOLDEN); }
  else if (fs.existsSync(exports.GOLDEN)) { const g = JSON.parse(fs.readFileSync(exports.GOLDEN, 'utf8')); const bad = Object.keys(g).filter((k) => g[k] !== hs[k]); console.log(`${bad.length} of ${Object.keys(g).length} differ from the golden file` + (bad.length ? ': ' + bad.slice(0, 6).join(', ') : '')); process.exit(bad.length ? 1 : 0); }
  process.exit(0);
})();
