/* STAGE 5 (mode 7), V19b: the ring from the technique (opts.ringTech, R1-delta with guard; README 1.23) measured against Box k = 2 on the five rooms; no browser.
   Per room and technique (A, B, C) against Box k2 (the same option on): sub-tiles of ring added / removed / guarded, % of the painted pixels that differ (rgb, Z or class) and % of the wall pixels (class 4 / 5 of Box) that differ,
   where the differing pixels fall (class of Box -> class of the technique; the floor, classes 1 and 2, must give 0 in both directions), frame, walkable, stairs, route, floor visibility, pillars, walls, time of refine / build / flat.
     NODE_PATH=$(npm root -g) node tools/s5_v19b_measure.js [--json out.json] [--rooms 20,17] */
const fx = require('./s5_fixture.js');
(async () => {
  const f = await fx.setup(['render', 'curves', 's5/paint', 's5/model']), { E, S, P, terH, route } = f, SC = E.s5.scene, MD = E.s5.model, PNT = E.s5.paint, W = S.W;
  const PAGE = { terH, subH: P.subH, direct: true, stairFit: true, relief: true, treads: true, treadsN: 3, rails: true, railW: 3, talud: true, taludPillar: 0.7, taludWall: 1, taludOverlap: true, taludSub: true, taludSubK: 1, pillarRule: true, pillarGap: 6, stairLen: 0.75, conv: 'fondo' };
  const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
  const rooms = arg('rooms', '27,20,17,6,5').split(',').map(Number), out = [], NAME = ['bg', 'floor1', 'floor2', 'stair', 'wall', 'pillar', 'door'];
  const run = (room, tech, ring) => { const t0 = Date.now(), Sk = MD.refine(S, P, tech, 2, { rigid: 'walk', route }), tr = Date.now() - t0, t1 = Date.now(), sc = SC.build(Sk, room, { ...PAGE, route: MD.refineRoute(route, W, 2), k: 2, ...(ring ? { ringTech: true } : {}) }), tb = Date.now() - t1, t2 = Date.now(), fl = PNT.flat(sc), tf = Date.now() - t2; return { sc, fl, tr, tb, tf }; };
  console.log('room | tech | ring +/-/guarded | painted diff % | wall diff % | floor px changed | frame | walkable | stairs | route | vis | walls | pillars | refine / build / flat ms');
  for (const room of rooms) {
    const base = run(room, 'box', true), base0 = run(room, 'box', false), same = (a, b) => a.sc.paint.Wp === b.sc.paint.Wp && a.sc.paint.Hp === b.sc.paint.Hp && Buffer.compare(Buffer.from(a.fl.rgb.buffer), Buffer.from(b.fl.rgb.buffer)) === 0 && Buffer.compare(Buffer.from(a.fl.cls), Buffer.from(b.fl.cls)) === 0;
    const bw = (() => { let n = 0; for (let p = 0; p < base.fl.cls.length; p++) if (base.fl.face[p] && (base.fl.cls[p] === 4 || base.fl.cls[p] === 5)) n++; return n; })();
    out.push({ room, tech: 'box', boxEqualsOff: same(base, base0), painted: base.fl.painted, wallPx: bw });
    console.log(`${room} | box (ring on) == box (ring off, #159): ${same(base, base0)} | painted ${base.fl.painted}, wall px ${bw}`);
    for (const tech of ['A', 'B', 'C']) {
      const r = run(room, tech, true), a = base.fl, b = r.fl, n = a.cls.length, trans = {}; let diff = 0, wallDiff = 0, floorChanged = 0;
      if (a.cls.length !== b.cls.length) { console.log(`${room} | ${tech} | FRAME SIZE DIFFERS ${base.sc.paint.Wp}x${base.sc.paint.Hp} vs ${r.sc.paint.Wp}x${r.sc.paint.Hp}`); out.push({ room, tech, frameDiffers: true }); continue; }
      for (let p = 0; p < n; p++) { const pa = a.face[p] ? a.cls[p] : 0, pb = b.face[p] ? b.cls[p] : 0;
        const d = pa !== pb || Math.abs(a.rgb[p * 3] - b.rgb[p * 3]) > 0 || Math.abs(a.rgb[p * 3 + 1] - b.rgb[p * 3 + 1]) > 0 || Math.abs(a.rgb[p * 3 + 2] - b.rgb[p * 3 + 2]) > 0 || a.Z[p] !== b.Z[p];
        if (!d) continue; diff++; const key = NAME[pa] + '>' + NAME[pb]; trans[key] = (trans[key] || 0) + 1;
        if (pa === 4 || pa === 5 || pb === 4 || pb === 5) wallDiff++;
        if (pa === 1 || pa === 2) { if (pb !== 4 && pb !== 5 && pb !== 0) floorChanged++; else if (pb === 4 || pb === 5) floorChanged++; } }
      const sc = r.sc, bs = base.sc, placed = (x) => x.connectors.filter((e) => e.fits).length;
      const row = { room, tech, ring: [sc.ringTech.added, sc.ringTech.removed, sc.ringTech.guarded], paintedPct: +(100 * diff / base.fl.painted).toFixed(3), wallPct: +(100 * wallDiff / bw).toFixed(3), diffPx: diff, floorChanged, trans,
        frame: [sc.paint.Wp, sc.paint.Hp], frameBox: [bs.paint.Wp, bs.paint.Hp], walkable: [sc.walkableTiles, bs.walkableTiles], stairs: [placed(sc), sc.connectors.length, placed(bs)], routeOk: [!!sc.pauta.reachable, sc.routeStretch.validConverted, !!bs.pauta.reachable, bs.routeStretch.validConverted],
        vis: [+sc.visibility.mean.toFixed(4), +bs.visibility.mean.toFixed(4)], walls: [sc.wallTiles, bs.wallTiles], pillars: [sc.pillars.length, bs.pillars.length], ms: { refine: r.tr, build: r.tb, flat: r.tf, boxBuild: base.tb } };
      out.push(row);
      console.log(`${room} | ${tech} | +${row.ring[0]}/-${row.ring[1]}/g${row.ring[2]} | ${row.paintedPct} | ${row.wallPct} | ${row.floorChanged} | ${row.frame.join('x')} (box ${row.frameBox.join('x')}) | ${row.walkable.join('/')} | ${row.stairs.join('/')} | ${row.routeOk.join('/')} | ${row.vis.join(' vs ')} | ${row.walls.join('/')} | ${row.pillars.join('/')} | ${row.ms.refine} / ${row.ms.build} / ${row.ms.flat}   ${JSON.stringify(trans)}`);
    }
  }
  const ji = process.argv.indexOf('--json'); if (ji > 0) require('fs').writeFileSync(process.argv[ji + 1], JSON.stringify(out));
})();
