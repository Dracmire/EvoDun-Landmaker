/* STAGE 5 (mode 7), V15 X4 round 2 (T2 b, c, d; informative, nothing is judged, no viewer is said to be better):
     node tools/s5_effects_measures.js [--sizes] [--visible] [--depth [--runs N]]
   --visible  mean visible share of a walkable floor tile (E.s5 scene.visibility.mean, the measure of X3), tiles with no visible top, below 50 %: effects off | on, room 17, room 6 and the union, fondo and piso;
   --sizes    the on-screen size, measured on the pixels, of the talud inset, the rail strip and the rim band in the row c, fondo and piso (tools/s5_effect_sizes.js), room 17 + room 6;
   --depth    seconds of the depth pass (input + prepare + one frame, one thread), effects off | on, exact | fast, rooms 17 and 6, fondo and piso, median of N runs (default 3), and with each effect alone (plates, talud, treads, rails) + the polygons each effect adds.
              The effects-off build is X3 byte for byte (gate G2), so "off" is the time of 0bb3ab5 on the same machine; tools/s5_depth_secs.js is the same timing without the effects, for a tree that has none (run it in the X3 tree to compare in one session). */
const argv = process.argv.slice(2), has = (f) => argv.includes(f);
const BASE = { relief: true, stairFit: true, direct: true, pillarRule: true, roomTint: true, roomTintK: 0.4 };
const OFF = { ...BASE, talud: false, taludOverlap: false, taludSub: false, plates: false, rails: false, treads: false };
const FXO = { talud: true, taludOverlap: true, taludPillar: 0.7, taludWall: 1, plates: { RIM: 5, TONE: 0.08, SHADOW_K: 0.4 }, rails: true, railW: 3, treads: true, treadsN: 3 };
const ONLY = { plates: { plates: FXO.plates }, talud: { talud: true, taludOverlap: true, taludPillar: 0.7, taludWall: 1 }, treads: { treads: true, treadsN: 3 }, rails: { rails: true, railW: 3 } };
const med = (a) => { const s = a.slice().sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
(async () => {
  const fx = await require('./s5_fixture.js').setup(['s5/paint', 's5/depth']), { E, S, terH, route, IDS } = fx, SC = E.s5.scene, PNT = E.s5.paint, D = E.s5.depth;
  const build = (id, row, o, extra) => SC.build(S, id === 'union' ? IDS : id, { terH, ps: 2, route, ...o, ...(row !== 'c' ? { conv: row } : {}), ...(extra || {}) });
  if (has('--visible')) { console.log('MEASURE visible share of a walkable floor tile: mean % | tiles with no visible top | below 50 %  (effects off -> on)');
    for (const id of [17, 6, 'union']) for (const row of ['fondo', 'piso']) { const a = build(id, row, OFF).visibility, b = build(id, row, { ...BASE, ...FXO }).visibility; console.log(`  ${String(id).padEnd(6)} ${row.padEnd(5)} mean ${(100 * a.mean).toFixed(1)} -> ${(100 * b.mean).toFixed(1)} % | hidden ${a.fullyHidden} -> ${b.fullyHidden} of ${a.tiles} | below 50 % ${a.below50} -> ${b.below50}`); } }
  if (has('--sizes')) { const SZ = require('./s5_effect_sizes.js'); console.log('MEASURE on-screen size in px of the effects at ps 2, measured on the pixels (median over tiles; n tiles; rim also the widest run): intention talud inset 2, rail strip 3, rim band 5');
    for (const row of ['c', 'fondo', 'piso']) { const r = SZ.sizes(fx, row, [17, 6], FXO, BASE); console.log(`  ${row.padEnd(5)} talud inset ${r.inset.median.toFixed(2)} (n ${r.inset.n}) | rail strip ${r.rail.median.toFixed(2)} (n ${r.rail.n}) | rim band median ${r.rim.median.toFixed(2)}, widest ${r.rim.max} (n ${r.rim.n})`); } }
  if (has('--depth')) { const N = +(argv[argv.indexOf('--runs') + 1]) || 3, KW = { light: 0.4, core: 0.55, bl: [8, 24], ao: 0.8, ao_s: 10, fog: 0.5, edges: true };
    const time = (id, row, o, fast) => { const t = []; for (let k = 0; k < N; k++) { const s = build(id, row, o), fl = PNT.flat(s), t0 = process.hrtime.bigint(), inp = D.input(s, fl), rm = D.prepare(inp); D.fx(rm, 0, 0, fast ? { ...KW, fast: true } : KW); t.push(Number(process.hrtime.bigint() - t0) / 1e9); } return med(t); };
    const polys = (id, row, o) => { const log = []; build(id, row, o, { polyLog: log }); return log.length; };
    console.log(`MEASURE depth pass seconds (this machine, one thread; input + prepare + one frame; median of ${N}), effects off | on, exact | fast, and the polygons of the scene`);
    for (const id of [17, 6]) for (const row of ['fondo', 'piso']) { const on = { ...BASE, ...FXO };
      console.log(`  room ${id} ${row.padEnd(5)}: off exact ${time(id, row, OFF, false).toFixed(2)} fast ${time(id, row, OFF, true).toFixed(2)} | on exact ${time(id, row, on, false).toFixed(2)} fast ${time(id, row, on, true).toFixed(2)} | polygons ${polys(id, row, OFF)} -> ${polys(id, row, on)}`);
      console.log('     each effect alone (exact s, polygons): ' + Object.entries(ONLY).map(([k, o]) => `${k} ${time(id, row, { ...OFF, ...o }, false).toFixed(2)} s, ${polys(id, row, { ...OFF, ...o })}`).join(' | ')); } }
  process.exit(0);
})();
