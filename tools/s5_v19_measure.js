/* STAGE 5 (mode 7), V19: the model chosen by the technique (E.s5.model.refine) measured on the five rooms of the chain; no browser.
   Per room, technique (box / A / B / C) and k (1 / 2): crop, frame, walkable tiles, stairs (placed of fitted), route, visibility, walls, pillars, sub-tiles changed, time of refine / build / flat.
     NODE_PATH=$(npm root -g) node tools/s5_v19_measure.js [--json out.json] [--rooms 20,17] */
const fx = require('./s5_fixture.js');
(async () => {
  const f = await fx.setup(['render', 'curves', 's5/paint', 's5/model']), { E, S, P, terH, IDS, route } = f, SC = E.s5.scene, MD = E.s5.model, PNT = E.s5.paint, W = S.W;
  const PAGE = { terH, subH: P.subH, direct: true, stairFit: true, relief: true, treads: true, treadsN: 3, rails: true, railW: 3, talud: true, taludPillar: 0.7, taludWall: 1, taludOverlap: true, taludSub: true, taludSubK: 1, pillarRule: true, pillarGap: 6, stairLen: 0.75, conv: 'fondo' };
  const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
  const RIGID = arg('rigid', 'walk'), rooms = arg('rooms', '27,20,17,6,5').split(',').map(Number), out = [];
  console.log('room | tech | k | crop WxH | frame WxH | walkable | stairs (placed/fit) | route | vis mean / <50% | walls | pillars | sub-tiles (changed up/down, inconsistent) | refine ms | build ms | flat ms');
  for (const room of rooms) for (const tech of ['box', 'A', 'B', 'C']) for (const k of [1, 2]) {
    if (k === 1 && tech !== 'box') continue;
    const t0 = Date.now(), Sk = MD.refine(S, P, tech, k, { rigid: RIGID, route }), tr = Date.now() - t0, rt = MD.refineRoute(route, W, k);
    const t1 = Date.now(), sc = SC.build(Sk, room, { ...PAGE, route: rt, k }), tb = Date.now() - t1, t2 = Date.now(), fl = PNT.flat(sc), tf = Date.now() - t2;
    const placed = sc.connectors.filter((e) => e.fits).length, m = Sk.model || { changed: 0, up: 0, down: 0, inconsistent: 0, subTiles: 0 };
    const row = { room, tech, k, crop: [sc.Wc, sc.Hc], frame: [sc.paint.Wp, sc.paint.Hp], walkable: sc.walkableTiles, stairs: [placed, sc.connectors.length], routeOk: sc.pauta ? !!sc.pauta.reachable : null, routeValid: sc.routeStretch ? sc.routeStretch.validConverted : null, vis: [+sc.visibility.mean.toFixed(4), sc.visibility.below50], walls: sc.wallTiles, pillars: sc.pillars.length, model: m, ms: [tr, tb, tf] };
    out.push(row);
    console.log(`${room} | ${tech} | ${k} | ${row.crop.join('x')} | ${row.frame.join('x')} | ${row.walkable} | ${placed}/${sc.connectors.length} | ${row.routeOk}/${row.routeValid} | ${row.vis[0]} / ${row.vis[1]} | ${row.walls} | ${row.pillars} | ${m.changed} (+${m.up}/-${m.down}, ${m.inconsistent}) of ${m.subTiles} | ${tr} | ${tb} | ${tf}`);
  }
  const ji = process.argv.indexOf('--json'); if (ji > 0) require('fs').writeFileSync(process.argv[ji + 1], JSON.stringify(out));
})();
