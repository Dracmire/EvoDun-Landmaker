/* STAGE 5 (mode 7), V15 X4: the identity oracle of the new rows (fondo / piso) with every effect OFF: md5 of the scene, the flat paint and the depth input, the five rooms + the union, PS 2, two option sets ('bare' = no option, 'page' = the page's set without the four
   effects: relief, stair fit, direct height, pillar rule, room tint, route). The committed file docs/crystallizers/07-stage5/mock/golden/xform_new_rows_hashes.json was taken from X3 (0bb3ab5, the effects of the new rows are off there): after X4 the same options
   must give the same hashes (gate G2). Same hashing as tools/test_scene25d_xform_wired.js.
     node tools/s5_new_rows_hashes.js [--write]        prints the number of hashes; --write writes the golden file (run it on the tree you want to freeze, never on X4 to "fix" a test) */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const H = (...bufs) => { const h = crypto.createHash('md5'); for (const b of bufs) { if (b == null) { h.update('null'); continue; } if (ArrayBuffer.isView(b)) h.update(Buffer.from(b.buffer, b.byteOffset, b.byteLength)); else h.update(JSON.stringify(b)); } return h.digest('hex'); };
exports.SETS = { bare: {}, page: { relief: true, stairFit: true, direct: true, pillarRule: true, roomTint: true, roomTintK: 0.4, talud: false, taludOverlap: false, taludSub: false, plates: false, rails: false, treads: false } };
exports.hashes = (fx, filter, extra) => { const { E, S, terH, IDS, route } = fx, SC = E.s5.scene, hs = {};
  for (const row of ['fondo', 'piso']) for (const [on, o] of Object.entries(exports.SETS)) for (const id of [...IDS, 'union']) { const key = `${row}|${on}|ps2|${id}`; if (filter && !filter(key)) continue;
    const sc = SC.build(S, id === 'union' ? IDS : id, { terH, ps: 2, route, ...o, conv: row, ...(extra || {}) }), p = sc.paint;
    hs[key + '|scene'] = H(p.tid, p.face, p.area, [p.OFF, p.Hp, p.Wp], sc.HT, sc.CL, sc.BASE, sc.hExp, sc.walk, sc.pillars, p.under, p.sideH, p.rail, sc.visibility, sc.perRoom || null, sc.routeStretch && sc.routeStretch.seg, sc.pauta && [sc.pauta.reachable, sc.pauta.routeTiles, sc.pauta.sameSetRegion], sc.connectors.map((e) => [e.k, e.cols, e.rows, e.fits]), sc.gates.length, sc.Wc, sc.Hc);
    const fl = E.s5.paint.flat(sc); hs[key + '|flat'] = H(fl.rgb, fl.Z, fl.face, fl.cls, fl.ht, fl.sloped, fl.g, fl.plate, fl.shade, [fl.painted, fl.faceTop, fl.faceFront, fl.faceSide || 0]);
    const di = E.s5.depth.input(sc, fl, {}); hs[key + '|depth'] = H(di.prof, di.nrm, di.ids, di.rgb, di.ht, [di.H, di.W, di.heroFeet, di.Zh, di.heroTile, di.heroVisible]); }
  return hs; };
exports.GOLDEN = path.join(__dirname, '../docs/crystallizers/07-stage5/mock/golden/xform_new_rows_hashes.json');
if (require.main === module) (async () => {
  const fx = await require('./s5_fixture.js').setup(['s5/paint', 's5/depth']), hs = exports.hashes(fx);
  console.log(`${Object.keys(hs).length} hashes`);
  if (process.argv.includes('--write')) { fs.writeFileSync(exports.GOLDEN, JSON.stringify(hs, null, 1) + '\n'); console.log('written ' + exports.GOLDEN); }
  process.exit(0);
})();
