/* STAGE 5 (mode 7), V18a: the stairs under the vertical exaggeration, measured on the scene (no browser). Options A / B / C / D of the request of [R] 2026-12-06:
     A = the length of today (HYP.STAIR_EXAG_K 0); B = K 0.5; C = K 1 (the slope of exag 1); D = the length of today with the treads per tile growing with exag (HYP.STAIR_EXAG_TREADS).
   Per option, exag 1 / 2 / 3, stairLen 0.25 .. 1, the union of the five rooms and each room alone: stairs placed, rows of each stair (wanted / got), slope (rise of the ramp in cells over its length in cells, centre column),
   floor eaten by the stairs (the tiles of the footprints), walkable tiles, route reachable (every route tile walkable).      NODE_PATH=$(npm root -g) node tools/s5_v18_stairs_measure.js [--json out.json] */
const fx = require('./s5_fixture.js');
(async () => {
  const f = await fx.setup(['render', 'curves', 's5/paint', 's5/model']), { E, S, terH, IDS, route } = f, SC = E.s5.scene, ps = SC.HYP.PS, W = S.W;
  const PAGE = { terH, route, subH: f.P.subH, direct: true, stairFit: true, relief: true, treads: true, treadsN: 3, rails: true, railW: 3, talud: true, taludPillar: 0.7, taludWall: 1, taludOverlap: true, taludSub: true, taludSubK: 1, pillarRule: true, pillarGap: 6, stairLen: 0.75 };
  const OPT = { A: [0, false], B: [0.5, false], C: [1, false], D: [0, true] };
  const out = [], H = SC.HYP;
  const measure = (room, exag, opt, stairLen) => {
    H.STAIR_EXAG_K = OPT[opt][0]; H.STAIR_EXAG_TREADS = OPT[opt][1];
    const sc = SC.build(S, room, { ...PAGE, stairLen, exag }), Wc = sc.Wc, rows = [];
    for (const e of sc.connectors) {
      if (!e.fits) { rows.push({ k: e.k, fits: false }); continue; }
      const [r0, r1] = e.rows, n = r1 - r0 + 1, x = Math.round((e.cols[0] + e.cols[1]) / 2), a = sc.hExp[r0 * Wc + x], b = sc.hExp[r1 * Wc + x], step = n > 1 ? (a - b) / (n - 1) : 0, rise = Math.abs(a - b) + Math.abs(step);   // the rise over the whole run: first row to last row + one more step
      rows.push({ k: e.k, fits: true, n, wanted: e.lenInfo ? e.lenInfo.wanted : n, w: e.cols[1] - e.cols[0] + 1, rise: +rise.toFixed(2), slope: +(rise / (n * ps)).toFixed(3), fp: e.footprint.length, abort: !!(e.fit && e.fit.abort) });
    }
    const rt = route.map((t) => { const [cx, cy] = sc.toC(t % W, (t / W) | 0); return cy * Wc + cx; }).filter((i) => i >= 0 && i < sc.walk.length);
    const inRoom = (Array.isArray(room) ? room : [room]);
    return { placed: rows.filter((r) => r.fits).length, of: sc.connectors.length, rows, eaten: rows.reduce((a, r) => a + (r.fp || 0), 0), walk: sc.walk.reduce((a, v) => a + (v ? 1 : 0), 0), walls: sc.wallTiles, pillars: sc.pillars.length, routeOk: Array.isArray(room) ? rt.every((i) => sc.walk[i]) : null, treads: sc.treadsN, ex: sc.exagTreads || 1 };
  };
  console.log('scene | stairLen | exag | opt | stairs | run rows (got/wanted) per stair | slope per stair | slope exag/1 (max) | floor eaten (tiles) | walk | walls, pillars | route');
  for (const [name, room] of [['union', IDS], ...IDS.map((r) => ['room ' + r, r])]) for (const sl of [0.75, 1]) {
    const base = {};
    for (const opt of ['A', 'B', 'C', 'D']) for (const ex of [1, 2, 3]) {
      const m = measure(room, ex, opt, sl); if (ex === 1) base[opt] = m;
      const ratio = base[opt].rows.length === m.rows.length && m.rows.length ? Math.max(...m.rows.map((r, i) => r.fits && base[opt].rows[i].fits && base[opt].rows[i].slope > 0 ? r.slope / base[opt].rows[i].slope : 0)) : null;
      out.push({ scene: name, sl, ex, opt, ...m, ratio });
      console.log(`${name} | ${sl} | ${ex} | ${opt} | ${m.placed}/${m.of} | ${m.rows.map((r) => r.fits ? r.n + '/' + r.wanted : 'x').join(',')} | ${m.rows.map((r) => r.fits ? r.slope : '-').join(',')} | ${ratio === null ? '-' : ratio.toFixed(2)} | ${m.eaten} | ${m.walk} | walls ${m.walls} pillars ${m.pillars} | ${m.routeOk === null ? '-' : m.routeOk}${opt === 'D' ? ' | treads/tile ' + m.treads * m.ex : ''}`);
    }
  }
  const ji = process.argv.indexOf('--json'); if (ji > 0) require('fs').writeFileSync(process.argv[ji + 1], JSON.stringify(out));
})();
