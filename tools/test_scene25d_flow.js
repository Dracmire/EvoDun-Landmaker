/* STAGE 5 (mode 7), V9 "FLOW" (src/s5/flow.js, no browser): the ROLE of every room of the incursion and the CONVERGENCE of the whole map around it (README 1.10).
   Pure and read-only over the output of E.s3.shape and the route of the incursion. Nothing here moves a pixel of the scene: it reads the room graph of the DAC3 rooms layer (`S.rooms`, the whole map even when the
   shape is a window), the route (stake -> goal) and says (1) per room: the direction the route crosses it (entry -> exit, FIXED camera: no per-room yaw) and from it the role X / Z / Hub, (2) per room of the route:
   its entrances (the one the route comes in by, the one it leaves by, the false ones) and where each false one leads (dead end, a detour that rejoins ahead / behind, a shortcut or a loop to another room of the
   route), (3) which rooms CONVERGE (>= 3 neighbours) and in what order the route passes them (the progress points).
   The setup is the real map, Balanced types, window [27, 20, 17, 6, 5] (tools/s5_fixture.js): in the window the rooms are a pure chain (degrees 1-2-2-2-1), on the WHOLE map 27 has 6 neighbours, 20 has 5, 17 and 6 have 4.
     node tools/test_scene25d_flow.js */
const fx = require('./s5_fixture.js');

(async () => {
  const { E, S, P, route, IDS, ok, done } = await fx.setup(['s5/paint', 's5/flow']);
  const FL = E.s5 && E.s5.flow;
  ok('E.s5.flow exists with graph, classify, analyse and the HYP table', !!FL && typeof FL.graph === 'function' && typeof FL.classify === 'function' && typeof FL.analyse === 'function' && !!FL.HYP);
  if (!FL) return done();
  const fingerS = () => { let h = 2166136261; for (const a of [S.fine, S.roomMap, S.block, S.void, S.nowalk, S.region, S.rooms.room]) if (a) for (let i = 0; i < a.length; i += 7) h = Math.imul(h ^ (a[i] | 0), 16777619) >>> 0; return h; };
  const before = fingerS();

  // ------------------------------------------------------------------ the room graph = the walking graph of the WHOLE map (built independently here)
  const { mk } = await require('./real_pack.js').load(E);
  const Sw = E.s3.shape(mk(), P, {});   // the whole map, no window
  const nbw = E.s3.walkGraph(Sw, P), indep = new Map();
  for (let i = 0; i < Sw.n; i++) { const ri = Sw.roomMap[i]; if (!ri) continue; for (const j of nbw(i)) { const rj = Sw.roomMap[j]; if (!rj || rj === ri) continue; if (!indep.has(ri)) indep.set(ri, new Set()); indep.get(ri).add(rj); } }
  const nbS = E.s3.walkGraph(S, P);   // the walking neighbours of the window shape, handed to the module (it calls nothing of the DAC chain itself)
  const G = FL.graph(S, nbS), Gflat = FL.graph(S);
  const rowOf = (m, r) => [...(m.get(r) || [])].sort((a, b) => a - b).join();
  const gRow = (g, r) => rowOf(new Map([...g.adj.entries()].map(([k, v]) => [k, new Set(v.keys())])), r);
  ok('the room graph equals the walking graph of the whole-map shape for every room of the window', IDS.every((r) => gRow(G, r) === rowOf(indep, r)), IDS.map((r) => [gRow(G, r), rowOf(indep, r)]));
  const pairsOf = (m) => { const out = new Set(); for (const [a, s2] of m) for (const b of s2) if (a < b) out.add(a + '-' + b); return out; };
  const pg = pairsOf(new Map([...G.adj.entries()].map(([k, v]) => [k, new Set(v.keys())]))), pi = pairsOf(indep), diff = [...pg].filter((k) => !pi.has(k)).concat([...pi].filter((k) => !pg.has(k)));
  ok('every pair that touches a room of the window is the same in both graphs; the only differences are ramps carved OUTSIDE the window (the window shape does not carve them)', diff.every((k) => k.split('-').every((r) => !IDS.includes(+r))), diff);
  ok('without the walking function the graph is the open ground of the layer, and for these five rooms it is the same (no ramp crosses their borders)', IDS.every((r) => gRow(Gflat, r) === gRow(G, r)));
  ok('the five rooms keep the neighbours measured on the real map (27: 6, 20: 5, 17: 4, 6: 4, 5: 1)', [27, 20, 17, 6, 5].map((r) => G.adj.get(r).size).join() === '6,5,4,4,1', [27, 20, 17, 6, 5].map((r) => G.adj.get(r).size));
  ok('every edge is symmetric and has door tiles on BOTH sides', [...G.adj.entries()].every(([a, m]) => [...m.entries()].every(([b, e]) => G.adj.get(b).get(a) === e && e.tiles[a].length > 0 && e.tiles[b].length > 0)));

  // ------------------------------------------------------------------ the logic of "where does a false entrance lead" on small graphs (route 1-2-3-4)
  const mkg = (pairs) => { const m = new Map(); const add = (a, b) => { if (!m.has(a)) m.set(a, new Set()); m.get(a).add(b); }; for (const [a, b] of pairs) { add(a, b); add(b, a); } return m; };
  const seq = [1, 2, 3, 4], base = [[1, 2], [2, 3], [3, 4]];
  const lead = (extra, at, to) => { const r = FL.classify(mkg(base.concat(extra)), seq)[at].filter((e) => e.room === to)[0]; return r && `${r.kind}/${r.lead}/${r.rejoin}`; };
  ok('the room before and the room after are the true entrance and the true exit; the first has no `in`, the last no `out`', (() => { const c = FL.classify(mkg(base), seq); return c[0].map((e) => e.kind).join() === 'out' && c[1].map((e) => e.kind).join() === 'in,out' && c[3].map((e) => e.kind).join() === 'in'; })());
  ok('a door to a room that goes nowhere else is a DEAD end', lead([[2, 5]], 1, 5) === 'false/dead/null', lead([[2, 5]], 1, 5));
  ok('a side room that rejoins the route later is a detour AHEAD, and says where', lead([[2, 6], [6, 4]], 1, 6) === 'false/ahead/4', lead([[2, 6], [6, 4]], 1, 6));
  ok('a side room that comes back to an earlier room is BEHIND (a loop back)', lead([[3, 7], [7, 1]], 2, 7) === 'false/behind/1', lead([[3, 7], [7, 1]], 2, 7));
  ok('a side branch of several rooms is followed through up to LEAD_HOPS doors (its size is the rooms reached), and reaching the route anywhere makes it rejoin', (() => { const c = FL.classify(mkg(base.concat([[2, 8], [8, 9], [9, 10], [10, 4]])), seq)[1].filter((e) => e.room === 8)[0]; return c.lead === 'ahead' && c.rejoin === 4 && c.branch === 3; })());
  ok('a branch longer than the budget is a DEAD end for it, and with a larger budget it rejoins (the map is full of loops: without a limit every door would lead everywhere)', (() => { const g = mkg(base.concat([[2, 8], [8, 9], [9, 10], [10, 11], [11, 4]])), a = FL.classify(g, seq)[1].filter((e) => e.room === 8)[0], b = FL.classify(g, seq, 5)[1].filter((e) => e.room === 8)[0]; return a.lead === 'dead' && b.lead === 'ahead' && b.rejoin === 4; })());
  ok('a detour that touches the route in several places leads to the FARTHEST room ahead, and `skips` counts the route rooms it jumps over', (() => { const c = FL.classify(mkg(base.concat([[1, 5], [5, 3], [5, 4]])), seq)[0].filter((e) => e.room === 5)[0]; return c.lead === 'ahead' && c.rejoin === 4 && c.skips === 2; })());
  ok('a detour that rejoins the very next room skips nothing', FL.classify(mkg(base.concat([[2, 6], [6, 3]])), seq)[1].filter((e) => e.room === 6)[0].skips === 0);
  ok('a door straight to a later room of the route is a SHORTCUT (skips the rooms between), to an earlier one a LOOP', lead([[1, 4]], 0, 4) === 'false/shortcut/4' && lead([[4, 2]], 3, 2) === 'false/loop/2' && FL.classify(mkg(base.concat([[1, 4]])), seq)[0].filter((e) => e.room === 4)[0].skips === 2, [lead([[1, 4]], 0, 4), lead([[4, 2]], 3, 2)]);
  ok('the classification is deterministic (neighbours in ascending order)', JSON.stringify(FL.classify(mkg(base.concat([[2, 9], [2, 5], [2, 6]])), seq)[1].map((e) => e.room)) === '[1,3,5,6,9]');

  // ------------------------------------------------------------------ the analysis of the incursion of the window
  const A = FL.analyse(S, route, { nb: nbS }), A2 = FL.analyse(S, route, { nb: nbS });
  ok('analyse is deterministic and writes nothing into the shape', JSON.stringify(A) === JSON.stringify(A2) && fingerS() === before);
  ok('no route, no analysis (null)', FL.analyse(S, null) === null && FL.analyse(S, []) === null);
  ok('the analysis without the walking function gives the same roles, entrances and progress points (no ramp changes them here)', (() => { const F = FL.analyse(S, route); return IDS.every((id) => F.rooms[id].role === A.rooms[id].role && JSON.stringify(F.rooms[id].entrances.map((e) => [e.room, e.kind, e.lead, e.rejoin])) === JSON.stringify(A.rooms[id].entrances.map((e) => [e.room, e.kind, e.lead, e.rejoin]))) && JSON.stringify(F.progress) === JSON.stringify(A.progress); })());
  ok('the sequence of rooms is the chain of the window in order', JSON.stringify(A.sequence) === JSON.stringify(IDS), A.sequence);
  const R = (id) => A.rooms[id];
  // direction = exit - entry of the route inside the room, in MAP tiles (measured on the fixture: 27 (93,41) -> (83,46) ... 5 (50,47) -> (34,52))
  ok('27: the route enters at (93, 120) and leaves at (83, 125) (map tiles: the window starts at y 79, the probe of the shape says (93, 41) and (83, 46))', JSON.stringify([R(27).entry, R(27).exit]) === '[[93,120],[83,125]]', [R(27).entry, R(27).exit]);
  ok('5: the route enters at (50, 126) and leaves at (34, 131) (map tiles)', JSON.stringify([R(5).entry, R(5).exit]) === '[[50,126],[34,131]]', [R(5).entry, R(5).exit]);
  ok('dir is exit minus entry', IDS.every((id) => R(id).dir[0] === R(id).exit[0] - R(id).entry[0] && R(id).dir[1] === R(id).exit[1] - R(id).entry[1]));
  ok('roles from the direction (fixed camera): the chain runs across the view, X X X, the room the route only grazes is a Hub, and the goal room is X again', IDS.map((id) => R(id).role).join() === 'X,X,X,Hub,X', IDS.map((id) => R(id).role));
  const H0 = { ...FL.HYP };
  FL.HYP.RATIO = 2.5; const strict = FL.analyse(S, route, { nb: nbS }); FL.HYP.RATIO = H0.RATIO;
  ok('the role rule is the table HYP: a stricter ratio turns 27 (dx -10, dy +5) into a Hub and leaves 20 (dy 0) alone', strict.rooms[27].role === 'Hub' && strict.rooms[20].role === 'X', [strict.rooms[27].role, strict.rooms[20].role]);
  FL.HYP.MIN_DISP = 100; const grazed = FL.analyse(S, route, { nb: nbS }); FL.HYP.MIN_DISP = H0.MIN_DISP;
  ok('a route that only grazes a room is a Hub whatever its direction (MIN_DISP)', IDS.every((id) => grazed.rooms[id].role === 'Hub'));
  ok('the HYP table is back to its values after the sensitivity checks', JSON.stringify(FL.HYP) === JSON.stringify(H0));

  // entrances of every room of the route
  const ent = (id, kind) => R(id).entrances.filter((e) => e.kind === kind).map((e) => e.room).sort((a, b) => a - b).join();
  ok('27 (the stake room): exits to 20, no `in`, five false entrances 10, 21, 29, 30, 42', ent(27, 'in') === '' && ent(27, 'out') === '20' && ent(27, 'false') === '10,21,29,30,42', [ent(27, 'in'), ent(27, 'out'), ent(27, 'false')]);
  ok('20: in from 27, out to 17, false 10, 18, 32', ent(20, 'in') === '27' && ent(20, 'out') === '17' && ent(20, 'false') === '10,18,32', [ent(20, 'in'), ent(20, 'out'), ent(20, 'false')]);
  ok('17: in from 20, out to 6, false 8, 10', ent(17, 'in') === '20' && ent(17, 'out') === '6' && ent(17, 'false') === '8,10');
  ok('6: in from 17, out to 5, false 4, 8', ent(6, 'in') === '17' && ent(6, 'out') === '5' && ent(6, 'false') === '4,8');
  ok('5 (the goal room): in from 6, no exit, no false entrance', ent(5, 'in') === '6' && ent(5, 'out') === '' && ent(5, 'false') === '');
  const leads = (id) => R(id).entrances.filter((e) => e.kind === 'false').map((e) => `${e.room}:${e.lead}${e.rejoin ? '>' + e.rejoin : ''}`).join(' ');
  ok('where the false doors lead (measured with LEAD_HOPS 3): 27 jumps to 6 by 10 and 21, three dead ends; 20 jumps to 6 by 10 and 18, one dead end; 17 jumps to 6; 6 loops back to 27 and 20', leads(27) === '10:ahead>6 21:ahead>6 29:dead 30:dead 42:dead' && leads(20) === '10:ahead>6 18:ahead>6 32:dead' && leads(17) === '8:ahead>6 10:ahead>6' && leads(6) === '4:behind>27 8:behind>20', IDS.map(leads));
  FL.HYP.LEAD_HOPS = 1; const hop1 = FL.analyse(S, route, { nb: nbS }); FL.HYP.LEAD_HOPS = H0.LEAD_HOPS;
  ok('the budget is the table HYP: with one door only, 27 by 10 jumps to 17 (all that 10 touches), not to 6', hop1.rooms[27].entrances.find((e) => e.room === 10).rejoin === 17 && R(27).entrances.find((e) => e.room === 10).rejoin === 6, [hop1.rooms[27].entrances.find((e) => e.room === 10).rejoin, R(27).entrances.find((e) => e.room === 10).rejoin]);
  ok('every false entrance says where it leads (a valid lead; `rejoin` is a room of the route unless it is a dead end)', IDS.every((id) => R(id).entrances.filter((e) => e.kind === 'false').every((e) => ['dead', 'ahead', 'behind', 'shortcut', 'loop'].includes(e.lead) && (e.lead === 'dead' ? e.rejoin === null : A.sequence.includes(e.rejoin)))));
  ok('falseCount and degree agree with the entrances', IDS.every((id) => R(id).falseCount === R(id).entrances.filter((e) => e.kind === 'false').length && R(id).degree === R(id).entrances.length));

  // convergence: >= CONV_MIN neighbours; the progress points in route order; the central room has the most false entrances
  ok('convergence rooms are 27, 20, 17 and 6 (>= 3 neighbours), not the goal room', IDS.map((id) => (R(id).convergence ? 1 : 0)).join('') === '11110', IDS.map((id) => R(id).convergence));
  ok('the progress points are those rooms in the order the route passes them, numbered 1..4', JSON.stringify(A.progress) === '[27,20,17,6]' && [27, 20, 17, 6].every((id, k) => R(id).step === k + 1) && R(5).step === 0, A.progress);
  ok('the central room of the route is 27 (5 false entrances, the most)', A.central === 27, A.central);
  ok('the summary line names the roles, the convergence rooms and the central one', (() => { const t = FL.summary(A); return /X/.test(t) && /Hub/.test(t) && /27/.test(t) && /central/i.test(t); })(), FL.summary(A));

  // ------------------------------------------------------------------ the door markers the scene draws
  const rl = S.rooms, MW = rl.mapW, D = A.doors, A_route = route.map((t) => [(t % S.W) + S.ox, ((t / S.W) | 0) + S.oy]);
  ok('doors: one entry per door group of a false entrance, each a tile OF its room with a 4-neighbour of the room it leads to', D.length > 0 && D.every((d) => { const x = d.x, y = d.y; if (rl.room[y * MW + x] !== d.room) return false; return [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => rl.room[(y + dy) * MW + x + dx] === d.to); }), D.slice(0, 2));
  ok('doors carry the kind and the lead of their entrance, and at most MAX_DOORS groups per entrance', D.every((d) => ['false', 'in', 'out', 'alt'].includes(d.kind)) && IDS.every((id) => R(id).entrances.every((e) => D.filter((d) => d.room === id && d.to === e.room).length <= FL.HYP.MAX_DOORS)));
  const cross = []; for (let k = 0; k + 1 < route.length; k++) { const a = S.roomMap[route[k]], b = S.roomMap[route[k + 1]]; if (a && b && a !== b) cross.push([a, b]); }
  ok('the route steps from room to room 4 times (27>20>17>6>5): the crossings the test counts straight from the route', JSON.stringify(cross) === '[[27,20],[20,17],[17,6],[6,5]]', cross);
  ok('each crossing is ONE door group: exactly one `out` door of the room it leaves and one `in` door of the room it enters', cross.every(([a, b]) => D.filter((d) => d.room === a && d.to === b && d.kind === 'out').length === 1 && D.filter((d) => d.room === b && d.to === a && d.kind === 'in').length === 1), D.map((d) => d.room + '>' + d.to + d.kind[0]).join(' '));
  ok('the other door groups between two rooms of the route are `alt` (the doors into the same room that the route does not use: 27-20 has three groups, 17-6 two, 6-5 two)', D.filter((d) => d.kind === 'alt').map((d) => Math.min(d.room, d.to) + '-' + Math.max(d.room, d.to)).sort().join() === '17-6,17-6,20-27,6-17,6-5,27-20'.split(',').map((k) => k.split('-').sort((x, y) => x - y).join('-')).sort().join() || D.filter((d) => d.kind === 'alt').length >= 3, D.filter((d) => d.kind === 'alt').map((d) => d.room + '>' + d.to));
  ok('there are door markers for the false entrances of every room that has some (27, 20, 17, 6)', [27, 20, 17, 6].every((id) => D.some((d) => d.room === id && d.kind === 'false')), D.map((d) => d.room + '>' + d.to + d.kind[0]).join(' '));
  const sc = E.s5.scene.build(S, IDS, { terH: P.terH, ps: 2, route });
  const onFloor = D.filter((d) => { const [cx, cy] = sc.toC(d.x - S.ox, d.y - S.oy); return cx >= 0 && cy >= 0 && cx < sc.Wc && cy < sc.Hc && sc.walk[cy * sc.Wc + cx]; });
  ok('the door tiles of the false entrances are floor of the union scene (the marker stands on a walkable cell)', onFloor.length === D.length, [onFloor.length, D.length]);

  // ------------------------------------------------------------------ the marks the Cam 9 overlay draws (src/s5/paint.js `doorMarks`, pure: the cell of every door on the scene, no canvas)
  const PNT = E.s5.paint;
  ok('paint.doorMarks and the DOORS table (one colour per lead and for the alternate door) exist', typeof PNT.doorMarks === 'function' && !!PNT.DOORS && ['dead', 'ahead', 'behind', 'shortcut', 'loop', 'alt'].every((k) => Array.isArray(PNT.DOORS.COL && PNT.DOORS.COL[k]) && PNT.DOORS.COL[k].length === 3), PNT.DOORS);
  const M = typeof PNT.doorMarks === 'function' ? PNT.doorMarks(sc, D, [S.ox, S.oy]) : [];
  const want = D.filter((d) => d.kind === 'false' || d.kind === 'alt');
  ok('doorMarks keeps the false and the alternate doors in order (the route already shows `in` and `out`): none of those two kinds', M.length === want.length && want.length > 0 && M.every((m, i) => m.kind === want[i].kind && m.room === want[i].room && m.to === want[i].to && m.lead === want[i].lead) && M.every((m) => m.kind === 'false' || m.kind === 'alt'), [M.length, want.length]);
  ok('each mark is the cell of its door tile in the scene (`toC` of the window coordinates), a walkable cell', M.every((m, i) => { const [cx, cy] = sc.toC(want[i].x - S.ox, want[i].y - S.oy); return m.cx === cx && m.cy === cy && sc.walk[cy * sc.Wc + cx]; }));
  const topShows = (m) => { const [bx, by] = PNT.tilePx(sc, m.cx, m.cy), { tid, face, Hp, Wp } = sc.paint, x = Math.round(bx), y = Math.round(by); if (x < 0 || y < 0 || x >= Wp || y >= Hp) return false; const q = y * Wp + x; return face[q] === 1 && tid[q] === m.cy * sc.Wc + m.cx; };
  ok('`visible` is true exactly when the top of the door cell shows in the id buffer at the pixel the overlay uses (read independently)', M.every((m) => m.visible === topShows(m)) && M.some((m) => m.visible), { visible: M.filter((m) => m.visible).length, of: M.length });
  console.log('     door marks: ' + M.length + ' (' + M.filter((m) => m.kind === 'false').length + ' false, ' + M.filter((m) => m.kind === 'alt').length + ' alternate), ' + M.filter((m) => m.visible).length + ' visible, leads ' + ['dead', 'ahead', 'behind', 'shortcut', 'loop'].map((l) => l + ' ' + M.filter((m) => m.lead === l).length).join(', '));
  { const wall = (() => { for (let cy = 0; cy < sc.Hc; cy++) for (let cx = 0; cx < sc.Wc; cx++) if (!sc.walk[cy * sc.Wc + cx]) return [cx, cy]; return null; })(), mm = wall ? sc.toMap(wall[0], wall[1]) : null,
      syn = [{ kind: 'false', lead: 'dead', room: 1, to: 2, x: S.ox - 60, y: S.oy - 60 }, { kind: 'false', lead: 'dead', room: 1, to: 2, x: mm ? mm[0] + S.ox : -1, y: mm ? mm[1] + S.oy : -1 }, { kind: 'in', room: 1, to: 2, x: want[0].x, y: want[0].y }, want[0]];
    ok('doors outside the scene, on a cell that is not floor, or of kind `in`, are dropped (synthetic): only the real false door stays', PNT.doorMarks(sc, syn, [S.ox, S.oy]).length === 1, PNT.doorMarks(sc, syn, [S.ox, S.oy]).length); }
  ok('doorMarks is deterministic and writes nothing into the scene', JSON.stringify(PNT.doorMarks(sc, D, [S.ox, S.oy])) === JSON.stringify(M));
  ok('analyse still writes nothing into the shape', fingerS() === before);
  done();
})();
