/* STAGE 5 (mode 7), V1 "SCENE" (src/s5/scene.js, no browser): the geometry of the 2.5D pass for ONE room of the chain 27 > 20 > 17 > 6 > 5, ported from the mock
   docs/crystallizers/07-stage5/mock/gen25d_chain.py (stages A-D: crop + yaw 180, terraces from levelH, expanded connectors with local vessel growth, walls + rails + doorways, pillars by rule, tile-painter id buffer).
   GATE = the golden numbers of docs/crystallizers/07-stage5/mock/golden/report_room<id>_ps<PS>.json (the numbers the Python mock printed): walkable tiles, pillar count, wall tiles, floor visibility (mean, below 50 %, below 90 %,
   fully hidden), the DAC route stretch (valid on converted and on native heights), the pauta check (reach sets), the connectors (rule w x run, fits, grown tiles, terrace bases) and the gates.
   The scene is built from the LIVE DAC3 shape (E.s3.shape, the same setup as mock/dump2.js, window [27,20,17,6,5], real map, Balanced types, terH 4 = 2 H x 2 tiles); the route is the DAC3 route stake proxy -> goal proxy (mock/dump3.js).
   Also checked: the shape S is never modified (hash before / after), the build is deterministic, and loading src/s5 adds NOTHING to window.EVO except `s5` (the other modes cannot see it) and E.s5 throws on the names of the original DAC chain.
     node tools/test_scene25d.js */
const fs = require('fs'), path = require('path'), vm = require('vm');
global.window = global;
const ROOT = path.join(__dirname, '..');
const load = (f) => vm.runInThisContext(fs.readFileSync(path.join(ROOT, `src/${f}.js`), 'utf8'), { filename: `src/${f}.js` });
for (const f of ['png', 'fields', 'shape', 'tech', 'rooms', 'roomtypes', 's3/ns', 's3/shape', 's3/rooms', 's3/roomtypes', 's3/pocket', 'stage', 'orient']) load(f);
const E = window.EVO; let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('PASS ' + name); } else { fail++; console.log('FAIL ' + name, extra === undefined ? '' : JSON.stringify(extra).slice(0, 600)); } };
const keysBefore = Object.keys(E).sort();
for (const f of ['s5/ns', 's5/xform', 's5/scene']) load(f);
const GOLD = path.join(ROOT, 'docs/crystallizers/07-stage5/mock/golden');
const IDS = [27, 20, 17, 6, 5];
const num = (a) => a.map(Number);
(async () => {
  // isolation: loading src/s5 adds only `s5`; the original DAC chain names are traps on E.s5
  const added = Object.keys(E).sort().filter((k) => !keysBefore.includes(k));
  ok('loading src/s5 adds only `s5` to window.EVO (modes 1-4 and 6 cannot see it)', JSON.stringify(added) === '["s5"]', added);
  ok('E.s5 throws on every name of the original DAC chain (mode 7 never calls it; it consumes E.s3 output as data)', E.s3.CHAIN_NAMES.every((n) => { try { void E.s5[n]; return false; } catch (e) { return /E\.s5\./.test(e.message); } }));
  ok('the original E.shape of window.EVO is untouched by src/s5 (still the original function)', typeof E.shape === 'function' && E.shape !== E.s3.shape);

  const { mk } = await require('./real_pack.js').load(E);
  const RT = require('./room_types_table.js');
  const TPH = 2, terH = 2 * TPH;
  const P = { ...RT.BASE, terraces: 5, roomsMinCore: 100, rRadius: 5, minPlateau: 120, terH, subH: +(0.22 * terH).toFixed(4), stairStyle: 0, tread: 1, rampPreferFill: true };
  const S = E.s3.shape(mk(), P, { rooms: IDS, margin: P.margin });
  const T = E.orient.compute(S, P, IDS, TPH);
  const w = S.W, h = S.H;
  // the chain route of mock/dump3.js (stake proxy: the tile of the first room farthest from its exit; goal proxy: the tile of the last room farthest from its entry)
  const tiles = new Map(IDS.map((i) => [i, []]));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const id = S.roomMap[y * w + x]; if (tiles.has(id) && !(S.nowalk && S.nowalk[y * w + x])) tiles.get(id).push([x, y]); }
  const far = (id, from) => { let b = null, bd = -1; for (const t of tiles.get(id)) { const d = Math.hypot(t[0] - from[0], t[1] - from[1]); if (d > bd) { bd = d; b = t; } } return b; };
  const stake = far(IDS[0], T.byId.get(IDS[0]).exit), goal = far(IDS[IDS.length - 1], T.byId.get(IDS[IDS.length - 1]).entry);
  const R = E.s3.route(S, P, stake[1] * w + stake[0], goal[1] * w + goal[0]);
  const route = Array.from(R.path || R.tiles || R);
  ok(`the DAC3 route of the chain has ${route.length} tiles (the mock's route.json has 71)`, route.length === 71, route.length);

  const hashS = () => { let a = 2166136261; for (const k of ['fine', 'block', 'void', 'nowalk', 'roomMap', 'region']) for (let i = 0; i < S[k].length; i++) a = Math.imul(a ^ (S[k][i] | 0), 16777619) >>> 0; for (const v of S.levelH) a = Math.imul(a ^ Math.round(v * 1000), 16777619) >>> 0; return a; };
  const h0 = hashS();

  for (const ps of [2, 1]) {
    for (const id of IDS) {
      const g = JSON.parse(fs.readFileSync(path.join(GOLD, `report_room${id}_ps${ps}.json`), 'utf8'));
      let sc = null, err = null;
      try { sc = E.s5.scene.build(S, id, { ps, terH, route }); } catch (e) { err = e; }
      if (!sc) { ok(`room ${id}, PS ${ps}: E.s5.scene.build runs`, false, err && err.message); continue; }
      const tag = `room ${id}, PS ${ps}`;
      ok(`${tag}: walkable tiles ${g.room_tiles_walkable}`, sc.walkableTiles === g.room_tiles_walkable, sc.walkableTiles);
      ok(`${tag}: pillars ${g.pillars.count} (rule, no hand declarations)`, sc.pillars.length === g.pillars.count, sc.pillars.length);
      ok(`${tag}: wall tiles ${g.wall_tiles}`, sc.wallTiles === g.wall_tiles, sc.wallTiles);
      const v = g.floor_visibility;
      ok(`${tag}: floor visibility tiles ${v.tiles}, mean ${v.mean}, <50 % ${v.tiles_below_50pct}, <90 % ${v.tiles_below_90pct}, fully hidden ${v.fully_hidden}`,
        sc.visibility.tiles === v.tiles && Math.round(sc.visibility.mean * 1000) / 1000 === v.mean && sc.visibility.below50 === v.tiles_below_50pct && sc.visibility.below90 === v.tiles_below_90pct && sc.visibility.fullyHidden === v.fully_hidden, sc.visibility);
      const rs = g.dac_route_stretch;
      ok(`${tag}: DAC route stretch ${rs.tiles} tiles, valid converted ${rs.valid_on_converted_heights}, native ${rs.valid_on_native_heights}, terraces ${JSON.stringify(rs.terraces)}`,
        sc.routeStretch && sc.routeStretch.tiles === rs.tiles && sc.routeStretch.validConverted === rs.valid_on_converted_heights && sc.routeStretch.validNative === rs.valid_on_native_heights && JSON.stringify(sc.routeStretch.terraces) === JSON.stringify(rs.terraces), sc.routeStretch);
      const p = g.pauta_check;
      ok(`${tag}: pauta check (reach ${p.reach_2_5D_tiles}, native ${p.reach_native_dac_heights_tiles}, DAC region ${p.dac_region_tiles_of_room}, route ${p.route_tiles} tiles)`,
        sc.pauta && JSON.stringify(sc.pauta.entry) === JSON.stringify(num(p.from_entry_tile)) && JSON.stringify(sc.pauta.exit) === JSON.stringify(num(p.to_exit_tile)) && sc.pauta.reachable === p.reachable_in_2_5D && sc.pauta.routeTiles === p.route_tiles
        && sc.pauta.reach25 === p.reach_2_5D_tiles && sc.pauta.reachNative === p.reach_native_dac_heights_tiles && sc.pauta.dacRegion === p.dac_region_tiles_of_room && sc.pauta.sameSetRegion === p.same_set_as_DAC_region
        && sc.pauta.sameSetNative === p.same_set_as_native_DAC_heights_inside_room && sc.pauta.only25 === p.only_in_2_5D && sc.pauta.onlyDac === p.only_in_DAC, sc.pauta);
      const cg = g.connectors.map((c) => [Number(c.k), c.dac_native_w_x_run, c.rule_w_x_run, c.fits, c.vessel_grown_tiles, c.from_terrace_base, c.to_terrace_base]);
      const cs = sc.connectors.map((c) => [c.k, c.native, c.rule, c.fits, c.grown.length, c.lowb, c.highb]);
      ok(`${tag}: connectors ${JSON.stringify(cg)}`, JSON.stringify(cs) === JSON.stringify(cg), cs);
      const gg = g.gates.map((q) => [q.rooms.map(Number), q.tiles]), gs = sc.gates.map((q) => [q.rooms, q.tiles.length]);
      ok(`${tag}: gates ${JSON.stringify(gg)}`, JSON.stringify(gs) === JSON.stringify(gg), gs);
    }
  }
  // determinism and non-mutation
  const a = E.s5.scene.build(S, 17, { ps: 2, terH, route }), b = E.s5.scene.build(S, 17, { ps: 2, terH, route });
  ok('the build is deterministic (room 17: pillars, wall tiles, heights, visibility identical on two runs)', JSON.stringify(a.pillars) === JSON.stringify(b.pillars) && a.wallTiles === b.wallTiles && Buffer.from(a.HT.buffer).equals(Buffer.from(b.HT.buffer)) && JSON.stringify(a.visibility) === JSON.stringify(b.visibility));
  { // structure the golden numbers do not see: the wall heights (the visibility does not depend on them: nothing is drawn behind a north wall) and the pillars
    const sc = E.s5.scene.build(S, 17, { ps: 2, terH, route }), H = E.s5.scene.HYP; let rail = 0, wall = 0, other = 0, pil = 0, bad = 0;
    for (let i = 0; i < sc.CL.length; i++) { if (sc.CL[i] === 4) { const d = sc.HT[i] - sc.BASE[i]; if (Math.abs(d - H.RAIL_H) < 1e-9) rail++; else if (Math.abs(d - H.WALL_H) < 1e-9) wall++; else other++; } if (sc.CL[i] === 5) pil++; if (sc.CL[i] === 5 && !(sc.HT[i] > sc.BASE[i])) bad++; }
    ok(`room 17: every wall tile stands RAIL_H (${H.RAIL_H}) or WALL_H (${H.WALL_H}) cells over its base, both occur (${rail} rails, ${wall} walls, ${other} other)`, other === 0 && rail > 0 && wall > 0, { rail, wall, other });
    const PT = sc.hyp.PT; ok(`room 17: the ${sc.pillars.length} pillars cover ${sc.pillars.length * PT * PT} pillar tiles (${PT} x ${PT} each at PS 2: one DAC tile is 2 cells, the 2-cell pillar base) and stand above the wall they replace (${pil} tiles, ${bad} not higher)`, pil === sc.pillars.length * PT * PT && bad === 0, { pil, bad, PT });
    ok('the SNES numbers are pinned (A1052 / A1060, in cells of 8 px): wall 5.81, pillar 7.77, rail 3, terrace jump = one wall height, PS 2', H.WALL_H === 5.81 && H.PILLAR_H === 7.77 && H.RAIL_H === 3 && H.TER_JUMP === H.WALL_H && H.PS === 2 && H.CELL === 8, H);
    ok('room 17 at PS 2: the doorway tiles are 2 per gate pair beyond the gate (class 6 exists), the connector is class 3', sc.CL.some((c) => c === 6) && sc.connectors.length === 1 && sc.connectors[0].footprint.every(([x, y]) => sc.CL[y * sc.Wc + x] === 3));
  }
  ok('the shape S is not modified by the scene (hash of fine / block / void / nowalk / roomMap / region / levelH before and after)', hashS() === h0);
  ok('a room that is not in the window has no walkable tile: build throws a clear error', (() => { try { E.s5.scene.build(S, 999, { ps: 2, terH }); return false; } catch (e) { return /999/.test(e.message); } })());
  console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
