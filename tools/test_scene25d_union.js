/* STAGE 5 (mode 7), V8 "PLANO COMUN" (src/s5/scene.js, no browser): `E.s5.scene.build(S, rooms, opts)` takes a SET of rooms and builds ONE scene over all of them (README 1.9).
   A number is the scene of one room exactly as before (V1-V7.6: nothing of the per-room path changes: the goldens of tools/test_scene25d.js and the paint / depth tests stay green and this file checks that a number gives
   no new key); an array is the union. The five rooms of the window [27, 20, 17, 6, 5] are ONE continuous plane of the DAC3 shape (global terraces, open transitions that are flat), so the union is the scene of the map itself:
   there are no doorways, the floor is the sum of the rooms, the walls only close what is not floor, and the route is ONE stretch.
   MEASURED on the throwaway spike of 2026-12-01 (page options, PS 2): floor 2105 (2104 + 1 grown tile), gates 0 (23 in the five scenes: every border is counted from both sides), connectors 4, walls 345 (367), pillars 236 (257), fully hidden 395 (396),
   route 71 tiles in one stretch, the DAC region of the stake fully reached (onlyDac 0).
     node tools/test_scene25d_union.js */
const fx = require('./s5_fixture.js');
const NB = [[1, 0], [-1, 0], [0, 1], [0, -1]];

(async () => {
  const { E, S, terH, route, IDS, ok, done } = await fx.setup(['s5/paint']);
  const SC = E.s5.scene, W = S.W, H = S.H;
  const free = (i) => !S.block[i] && !(S.nowalk && S.nowalk[i]) && !(S.void && S.void[i]);
  const hash = (sc) => { let h = 2166136261; const add = (a) => { for (let i = 0; i < a.length; i++) { h = Math.imul(h ^ (a[i] | 0), 16777619) >>> 0; } }; add(sc.CL); add(sc.ter); add(sc.walk); add(sc.paint.tid); add(sc.paint.face); add(Int32Array.from(sc.HT, (v) => Math.round(v * 1000))); return h; };
  const fingerS = () => { let h = 2166136261; for (const a of [S.fine, S.roomMap, S.block, S.void, S.nowalk, S.region]) if (a) for (let i = 0; i < a.length; i += 7) h = Math.imul(h ^ (a[i] | 0), 16777619) >>> 0; return h; };
  const OPT = { terH, ps: 2, route };
  const PAGE = { ...OPT, relief: true, talud: true, taludOverlap: true, taludSub: true, treads: true, rails: true, stairLen: 0.5 };   // the options the page runs with

  // ------------------------------------------------------------------ a number is the scene of one room, as before; a list of one room is the same scene
  const one = SC.build(S, 17, OPT), list1 = (() => { try { return SC.build(S, [17], OPT); } catch (e) { return { error: e.message }; } })();
  ok('a number builds the scene of one room with no new key (no `rooms`, no `perRoom`)', !('rooms' in one) && !('perRoom' in one) && one.room === 17, Object.keys(one));
  ok('a list of ONE room gives the very scene of that room (same classes, heights, floor, painter ids)', !list1.error && hash(list1) === hash(one) && list1.Wc === one.Wc && list1.Hc === one.Hc, list1.error);
  ok('a list of rooms says which: `rooms` is the list, `room` the first', !list1.error && Array.isArray(list1.rooms) && list1.rooms.length === 1 && list1.rooms[0] === 17 && list1.room === 17);

  // ------------------------------------------------------------------ the union of the window
  const sBefore = fingerS();
  const U = SC.build(S, IDS, OPT), U2 = SC.build(S, IDS, OPT);
  ok('the union is deterministic (the same scene twice)', hash(U) === hash(U2));
  ok('the union writes nothing into the shape', fingerS() === sBefore);
  ok('`rooms` is the five rooms of the window in order', JSON.stringify(U.rooms) === JSON.stringify(IDS), U.rooms);

  // the floor of the union = the free tiles of the five rooms (read from the shape, not from the scenes)
  let freeTiles = 0; for (let i = 0; i < W * H; i++) if (IDS.includes(S.roomMap[i]) && free(i)) freeTiles++;
  let nat = 0; for (let i = 0; i < U.walkNative.length; i++) nat += U.walkNative[i];
  ok(`the native floor is the free tiles of the five rooms (${freeTiles})`, nat === freeTiles, [nat, freeTiles]);
  const sumRooms = IDS.reduce((a, id) => a + SC.build(S, id, OPT).walkableTiles, 0);
  ok(`the converted floor equals the five scenes' floors (${sumRooms}) up to the stair tiles a room grows into the neighbour's`, Math.abs(U.walkableTiles - sumRooms) <= 3, [U.walkableTiles, sumRooms]);

  // the crop contains every tile of the five rooms
  let inside = true; for (let i = 0; i < W * H; i++) if (IDS.includes(S.roomMap[i])) { const x = i % W, y = (i / W) | 0; if (x < U.x0 || x > U.x1 || y < U.y0 || y > U.y1) inside = false; }
  ok('the crop holds every tile of the five rooms', inside, [U.x0, U.x1, U.y0, U.y1]);

  // no doorways, no gates: the borders between the rooms of the window are floor
  ok('no gates and no doorway tiles (class 6): the rooms of the set are one floor', U.gates.length === 0 && !Array.from(U.CL).includes(6), U.gates.length);
  // every pair of 4-neighbour free tiles of two rooms of the window is floor on both sides, in the same terrace or one sub-level
  let pairs = 0, bad = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, a = S.roomMap[i]; if (!IDS.includes(a) || !free(i)) continue;
    for (const [dx, dy] of NB) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue; const j = yy * W + xx, b = S.roomMap[j]; if (b === a || !IDS.includes(b) || !free(j)) continue;
      pairs++; const [ca, ra] = U.toC(x, y), [cb, rb] = U.toC(xx, yy), ia = ra * U.Wc + ca, ib = rb * U.Wc + cb; if (!U.walk[ia] || !U.walk[ib] || U.ring[ia] || U.ring[ib]) bad++; } }
  ok(`every open border between two rooms of the set (${pairs} pairs) is floor on both sides, with no wall on it`, pairs > 0 && bad === 0, [pairs, bad]);
  // the walls only close what is not floor: no ring tile is a walkable tile
  let ringOnFloor = 0; for (let i = 0; i < U.ring.length; i++) if (U.ring[i] && U.walk[i]) ringOnFloor++;
  ok('no wall on a floor tile', ringOnFloor === 0, ringOnFloor);
  ok('fewer walls and pillars than the five scenes together (the borders between rooms need none)', U.wallTiles < IDS.reduce((a, id) => a + SC.build(S, id, OPT).wallTiles, 0) && U.pillars.length < IDS.reduce((a, id) => a + SC.build(S, id, OPT).pillars.length, 0), [U.wallTiles, U.pillars.length]);

  // connectors: the stairs of the five rooms are the stairs of the union
  const connSum = IDS.reduce((a, id) => a + SC.build(S, id, OPT).connectors.length, 0);
  ok(`the union has the connectors of the five rooms (${connSum})`, U.connectors.length === connSum, [U.connectors.length, connSum]);

  // ------------------------------------------------------------------ the route: ONE stretch over the five rooms
  const rs = U.routeStretch, p = U.pauta;
  ok(`the route is one stretch of ${route.length} tiles inside the union`, !!rs && rs.stretches === 1 && rs.tiles === route.length, rs && [rs.stretches, rs.tiles]);
  ok('the converted route is walkable and within the climb limit (valid on the 2.5D heights)', !!rs && rs.validConverted === true);
  ok('the 2.5D BFS reaches the goal from the stake over the five rooms', !!p && p.reachable === true && p.routeTiles >= route.length, p && [p.reachable, p.routeTiles]);
  ok('the whole DAC region of the stake is reached in the 2.5D (nothing of it is lost); the extra tiles are the grown ones', !!p && p.onlyDac === 0 && p.only25 <= U.connectors.reduce((a, c) => a + c.grown.length, 0), p && [p.onlyDac, p.only25]);

  // ------------------------------------------------------------------ the numbers per room (for the chain strip)
  const pr = U.perRoom;
  ok('`perRoom` has one entry per room of the set', !!pr && IDS.every((id) => pr[id]) && Object.keys(pr).length === IDS.length, pr && Object.keys(pr));
  const sum = (k) => IDS.reduce((a, id) => a + (pr ? pr[id][k] : 0), 0);
  ok('the floor tiles per room add up to the union visibility count', !!pr && sum('tiles') === U.visibility.tiles, pr && [sum('tiles'), U.visibility.tiles]);
  ok('the fully hidden tiles per room add up to the union total', !!pr && sum('fullyHidden') === U.visibility.fullyHidden, pr && [sum('fullyHidden'), U.visibility.fullyHidden]);
  ok('the pillars per room add up to the union pillars', !!pr && sum('pillars') === U.pillars.length, pr && [sum('pillars'), U.pillars.length]);
  ok('the route tiles per room add up to the route', !!pr && sum('route') === route.length, pr && [sum('route'), route.length]);
  const per = {}; for (let i = 0; i < W * H; i++) if (IDS.includes(S.roomMap[i]) && free(i)) per[S.roomMap[i]] = (per[S.roomMap[i]] || 0) + 1;
  ok('each room reports its own floor (the free tiles of the shape, plus the tiles a stair grew into it)', !!pr && IDS.every((id) => pr[id].tiles >= per[id] - 0 && pr[id].tiles <= per[id] + 3), pr && IDS.map((id) => [id, pr[id].tiles, per[id]]));

  // ------------------------------------------------------------------ the page options
  const UP = SC.build(S, IDS, PAGE);
  ok('with the page options (relief, talud, treads, rails, short stairs) the union builds and the route stays valid', !!UP.routeStretch && UP.routeStretch.validConverted === true && UP.routeStretch.stretches === 1 && UP.pauta.reachable === true);
  ok('the page options change the union (they are not ignored)', hash(UP) !== hash(U));


  // ------------------------------------------------------------------ FOLLOW PAN: the union is wider than the panel, zoomed in the view follows the hero (paint.js `followPan`)
  { const PNT = E.s5.paint, flat = PNT.flat(UP), fr = PNT.frame(flat), PW = 1220, PH = 770, org = [fr.box[2], fr.box[0]];
    const cells = []; for (let i = 0; i < UP.Wc * UP.Hc && cells.length < 4000; i += 7) if (UP.walk[i]) cells.push([i % UP.Wc, (i / UP.Wc) | 0]);
    const land = (cell, zoom) => { const fp = PNT.followPan(UP, cell, PW, PH, zoom, fr), fit = PNT.fit(fr.w, fr.h, PW, PH), s = fit.scale * zoom, [bx, by] = PNT.tilePx(UP, cell[0], cell[1]);
      return { fp, s, x: (PW - fr.w * s) / 2 + fp.panX + (bx - org[0]) * s, y: (PH - fr.h * s) / 2 + fp.panY + (by - org[1]) * s }; };   // where `render` puts the tile: its own formula, not the one of followPan
    ok('the painted union is wider than the panel at scale 1 (the reason for the follow): it fits only at a fraction', PNT.fit(fr.w, fr.h, PW, PH).scale < 1, [fr.w, fr.h, PNT.fit(fr.w, fr.h, PW, PH)]);
    let worst = 0; for (const z of [1.5, 2, 3, 4]) for (const c of cells.slice(0, 400)) { const r = land(c, z); worst = Math.max(worst, Math.abs(r.x - PW / 2), Math.abs(r.y - PH / 2)); }
    ok('followPan puts the hero cell at the centre of the panel for zoom 1.5 / 2 / 3 / 4 and 400 cells (worst error ' + worst.toFixed(6) + ' px)', worst < 1e-6, worst);
    ok('followPan reports the scale it assumed: fit scale x zoom', (() => { const r = land(cells[0], 2); return Math.abs(r.fp.scale - r.s) < 1e-9; })());
    ok('followPan at two zoom levels for the same cell: the pan grows with the zoom, the cell stays at the centre', (() => { const a = land(cells[10], 2), b = land(cells[10], 4); return Math.abs(a.x - b.x) < 1e-6 && (Math.abs(a.fp.panX) !== Math.abs(b.fp.panX) || Math.abs(a.fp.panY) !== Math.abs(b.fp.panY)); })());
    ok('followPan writes nothing into the scene', hash(UP) === hash(SC.build(S, IDS, PAGE)));
    // a cell of the left end and of the right end of the union need different pans (the view really travels)
    const xs = cells.map((c) => c[0]), lo = cells[xs.indexOf(Math.min(...xs))], hi = cells[xs.indexOf(Math.max(...xs))];
    ok('the two ends of the window need pans that differ by about the width between them', (() => { const a = PNT.followPan(UP, lo, PW, PH, 2, fr), b = PNT.followPan(UP, hi, PW, PH, 2, fr); return a.panX - b.panX > 100; })()); }
  // ------------------------------------------------------------------ errors
  const thrown = (f) => { try { f(); return null; } catch (e) { return e.message; } };
  ok('an empty list is an error, not an empty scene', /room/.test(thrown(() => SC.build(S, [], OPT)) || ''), thrown(() => SC.build(S, [], OPT)));
  ok('a list whose rooms have no tile in the shape is an error', /no tile/.test(thrown(() => SC.build(S, [9999], OPT)) || ''), thrown(() => SC.build(S, [9999], OPT)));
  ok('a list with one room of the shape and one that is not builds the room that exists', (() => { const s = SC.build(S, [17, 9999], OPT); return hash(s) === hash(one); })());

  // ------------------------------------------------------------------ the module adds nothing to the page's namespace
  ok('E.s5.scene keeps its API (build, HYP) and nothing else of the folder changed shape', typeof SC.build === 'function' && !!SC.HYP && !!SC.RELIEF && !!SC.TALUD);
  done();
})();
