/* STAGE 5 (mode 7), V9 "FLOW": the ROLE of every room of the incursion and the CONVERGENCE of the map around it (docs/crystallizers/07-stage5/README.md 1.10; `node tools/test_scene25d_flow.js`).
   PURE and READ-ONLY: it reads the output of `E.s3.shape` (the room graph of the whole map lives in `S.rooms`, the DAC3 rooms layer, even when the shape is a window of a few rooms) and the route of the
   incursion (tile indices of the shape, the stake first). It writes nothing into S, calls nothing of the DAC chain and draws nothing: the page reads its answer (chain strip, info line, door marks).
   WHAT IT SAYS (user's definitions, 2026-12-01 23:19):
   (1) ROLE per room, from the DIRECTION the route crosses it (A* / flow first, the direction appears when it is computed; the camera is FIXED, so there is no per-room yaw): dir = exit - entry of the route
       inside the room, in map tiles. Z = the route runs along the depth axis of the view (map y), X = across it (map x), Hub = no dominant direction or the route only grazes the room.
   (2) ENTRANCES per room of the route: the one the route comes in by (`in`), the one it leaves by (`out`) and every other open door (`false`: "only one works"), each with WHERE IT LEADS: `dead` (a branch
       that never meets the route again: a place of its own), `ahead` / `behind` (a detour that rejoins the route later / earlier, `rejoin` = the nearest route room it reaches), `shortcut` / `loop` (a door straight
       to a later / earlier room of the route). Every door leads somewhere: the path offers different experiences (convergence as misdirection).
   (3) CONVERGENCE: a room of the route with >= CONV_MIN neighbours (several branches meet in it). The route passes them in order: they are the PROGRESS POINTS; the room with the most false entrances is `central`.
   CONSTANTS (`FL.HYP`): every number is a PROVISIONAL hypothesis of ours, one named constant each, change here and nowhere else. */
(function (E0) {
  const E = E0.s5; if (!E) throw new Error('src/s5/flow.js must be loaded after src/s5/ns.js');
  const FL = E.flow = {};
  const HYP = FL.HYP = {
    RATIO: 1.5,      // PROV: |dx| >= RATIO |dy| = X, |dy| >= RATIO |dx| = Z, else Hub (the 1.5 of mode 3's orientation by room, kept so the names mean the same)
    MIN_DISP: 6,     // PROV: tiles; a route that moves less than this inside a room only grazes it: Hub
    MIN_FRAC: 0.3,   // PROV: ... or less than this share of the room's longest side: Hub
    CONV_MIN: 3,     // PROV: neighbouring rooms from which a room is a convergence room (the route in, the route out and at least one more door)
    LEAD_HOPS: 3,    // PROV: doors a false entrance is followed for, off the route, to say where it leads (the map is full of loops: with no limit every door would lead everywhere)
    MAX_DOORS: 3     // door marks per entrance (the largest groups of door tiles first)
  };
  const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]], N8 = N4.concat([[1, 1], [1, -1], [-1, 1], [-1, -1]]);

  /* The room graph of the WHOLE map: nodes = rooms, an edge where the walking graph steps from one room to the other. The rooms layer of the shape (`S.rooms`) knows the open ground of the whole map (same terrace,
     the pair may pass, nobody forbidden), even when the shape is a window of a few rooms; what it does not know is a ramp carved across a border (that lives in the shape's walking graph, inside the window only).
     `nb` (optional) = the walking-neighbours function of the shape (`E.s3.walkGraph(S, P)`, passed by the caller so this module calls nothing of the DAC chain): its steps between two rooms of the window are merged in.
     G.adj = Map room -> Map neighbour -> edge; the SAME edge object hangs on both ends: { n: tile pairs, tiles: { [a]: map indices of a's door tiles, [b]: ... } }. null without a rooms layer. */
  FL.graph = function (S, nb) {
    const RL = S && S.rooms; if (!RL || !RL.room || !RL.ter || !RL.forb || typeof RL.pass !== 'function') return null;
    const MW = RL.mapW, MH = RL.mapH, room = RL.room, ter = RL.ter, forb = RL.forb, adj = new Map(), seen = new Set();
    const edge = (a, b) => { let m = adj.get(a); if (!m) adj.set(a, m = new Map()); let e = m.get(b); if (!e) { e = { n: 0, tiles: { [a]: [], [b]: [] } }; m.set(b, e); let m2 = adj.get(b); if (!m2) adj.set(b, m2 = new Map()); m2.set(a, e); } return e; };
    const step = (i, j) => { const ri = room[i], rj = room[j], k = i < j ? i * 65536 + j : j * 65536 + i; if (seen.has(k)) return; seen.add(k); const e = edge(ri, rj); e.tiles[ri].push(i); e.tiles[rj].push(j); e.n++; };
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) { const i = y * MW + x, ri = room[i]; if (!ri) continue;
      for (let d = 0; d < 2; d++) { const xx = x + (d === 0 ? 1 : 0), yy = y + (d === 1 ? 1 : 0); if (xx >= MW || yy >= MH) continue; const j = yy * MW + xx, rj = room[j]; if (!rj || rj === ri) continue;
        if (ter[i] === ter[j] && !forb[i] && !forb[j] && RL.pass(i, j)) step(i, j); } }
    if (typeof nb === 'function') { const W = S.W, ox = S.ox | 0, oy = S.oy | 0, mi = (i) => (((i / W) | 0) + oy) * MW + (i % W) + ox;   // window index -> map index
      for (let i = 0; i < S.n; i++) { const ri = S.roomMap[i]; if (!ri) continue; for (const j of nb(i)) { const rj = S.roomMap[j]; if (rj && rj !== ri) step(mi(i), mi(j)); } } }
    return { adj, rooms: [...adj.keys()].sort((a, b) => a - b) };
  };

  /* The entrances of every room of a route over a room graph (pure graph logic). `adj` = Map room -> Set (or Map) of neighbours, `seq` = the rooms of the route in order. Returns, per position of `seq`, the list of
     { room, kind: 'in' | 'out' | 'false', lead, rejoin, skips, branch } (neighbours in ascending order). A false entrance into a room OFF the route is followed through up to LEAD_HOPS doors off the route (`branch` = the
     rooms it reached): if it touches the route again at a later position the lead is `ahead` (`rejoin` = the FARTHEST route room it reaches, `skips` = how many route rooms that jumps over), if only at an earlier
     one `behind`, and if it never does it is `dead` (a place of its own). A door straight to another room of the route is a `shortcut` (later) or a `loop` (earlier). */
  FL.classify = function (adj, seq, hops) {
    hops = hops || HYP.LEAD_HOPS;
    const nbrs = (r) => { const v = adj.get(r); return v ? (v instanceof Map ? [...v.keys()] : [...v]).sort((a, b) => a - b) : []; };
    const pos = new Map(); seq.forEach((r, k) => { if (!pos.has(r)) pos.set(r, k); });
    return seq.map((R, k) => nbrs(R).filter((Q) => Q !== R).map((Q) => {
      if (Q === seq[k - 1]) return { room: Q, kind: 'in', lead: null, rejoin: null, skips: 0, branch: 0 };
      if (Q === seq[k + 1]) return { room: Q, kind: 'out', lead: null, rejoin: null, skips: 0, branch: 0 };
      if (pos.has(Q)) { const m = pos.get(Q); return { room: Q, kind: 'false', lead: m > k ? 'shortcut' : 'loop', rejoin: Q, skips: Math.abs(m - k) - 1, branch: 0 }; }
      const reach = new Set([Q]), touch = new Set(); let fr = [Q];   // the rooms off the route within `hops` doors of Q, and the positions of the route they touch
      for (let d = 1; fr.length; d++) { const nx = []; for (const u of fr) for (const v of nbrs(u)) { if (pos.has(v)) { if (pos.get(v) !== k) touch.add(pos.get(v)); } else if (!reach.has(v) && d < hops) { reach.add(v); nx.push(v); } } fr = nx; }
      const T = [...touch], ahead = T.filter((m) => m > k), behind = T.filter((m) => m < k);
      if (!T.length) return { room: Q, kind: 'false', lead: 'dead', rejoin: null, skips: 0, branch: reach.size };
      if (ahead.length) { const m = Math.max(...ahead); return { room: Q, kind: 'false', lead: 'ahead', rejoin: seq[m], skips: m - k - 1, branch: reach.size }; }
      const m = Math.min(...behind); return { room: Q, kind: 'false', lead: 'behind', rejoin: seq[m], skips: k - m - 1, branch: reach.size }; }));
  };

  /* The analysis of the incursion: `route` = tile indices of the shape (the stake first, the goal last); `opts.nb` = the walking-neighbours function of the shape (see `graph`). null without a route or a rooms layer.
     { sequence, rooms: { id: { index, role, dir, disp, entry, exit, extent, entrances, degree, falseCount, convergence, step } }, progress, central, doors }
     entry / exit / door x, y are MAP coordinates. `doors` = one mark per group of door tiles of an entrance (the tile of the group nearest its centre; kind in / out / false, or `alt` for another door of an in / out neighbour that the route does not cross), for the page to draw. */
  FL.analyse = function (S, route, opts) {
    if (!route || !route.length) return null; const G = FL.graph(S, opts && opts.nb); if (!G) return null;
    const W = S.W, ox = S.ox | 0, oy = S.oy | 0, RL = S.rooms, MW = RL.mapW, MH = RL.mapH, toMap = (t) => [(t % W) + ox, ((t / W) | 0) + oy];
    const onFloor = (m) => { const x = (m % MW) - ox, y = ((m / MW) | 0) - oy; if (x < 0 || y < 0 || x >= W || y >= S.H) return false; const w = y * W + x; return !S.block[w] && !(S.nowalk && S.nowalk[w]) && !(S.void && S.void[w]); };   // a door MARK only stands on floor of the shape (the entrance exists on the whole map; the window may cut its ground off)
    const seq = [], run = new Map(); let cur = 0, curRun = null;   // the FIRST contiguous stretch of the route inside each room (a room entered again later is flagged `repeat`)
    for (const t of route) { const r = S.roomMap[t]; if (!r) continue;
      if (r !== cur) { if (curRun) curRun.closed = true; cur = r; seq.push(r); if (!run.has(r)) { curRun = { a: t, b: t, tiles: 1 }; run.set(r, curRun); } else { run.get(r).repeat = true; curRun = null; } }
      else if (curRun) { curRun.b = t; curRun.tiles++; } }
    for (let k = 0; k + 1 < seq.length; k++) { const a = seq[k], b = seq[k + 1]; if (a !== b && !(G.adj.get(a) && G.adj.get(a).has(b))) { const e = { n: 0, tiles: { [a]: [], [b]: [] } }; for (const [p, q] of [[a, b], [b, a]]) { if (!G.adj.has(p)) G.adj.set(p, new Map()); G.adj.get(p).set(q, e); } } }   // the route itself always steps from a room to the next: the edge exists even if the layer did not see it
    const ext = new Map(seq.map((r) => [r, [1e9, -1, 1e9, -1]]));   // x0, x1, y0, y1 (map tiles) of the WALKABLE ground of every room of the route in the shape (isolated scraps are not walkable there, so they do not count)
    for (let w = 0; w < S.n; w++) { const b = ext.get(S.roomMap[w]); if (!b || S.block[w] || (S.nowalk && S.nowalk[w]) || (S.void && S.void[w])) continue; const x = (w % W) + ox, y = ((w / W) | 0) + oy; if (x < b[0]) b[0] = x; if (x > b[1]) b[1] = x; if (y < b[2]) b[2] = y; if (y > b[3]) b[3] = y; }
    const mapIdx = (t) => { const [x, y] = toMap(t); return y * MW + x; }, steps = new Map();   // the tiles where the route STEPS from a room to the next: 'a>b' -> the map indices of its tiles of a (and 'b>a' -> those of b)
    const stepAdd = (key, m) => { let q = steps.get(key); if (!q) steps.set(key, q = new Set()); q.add(m); };
    for (let k = 0; k + 1 < route.length; k++) { const ra = S.roomMap[route[k]], rb = S.roomMap[route[k + 1]]; if (ra && rb && ra !== rb) { stepAdd(ra + '>' + rb, mapIdx(route[k])); stepAdd(rb + '>' + ra, mapIdx(route[k + 1])); } }
    const crosses = (g, a, b) => { const q = steps.get(a + '>' + b); return !!q && g.some((u) => q.has(u)); };   // does the route step over this group of door tiles?
    const ent = FL.classify(G.adj, seq), rooms = {}, doors = [];
    seq.forEach((id, k) => { if (rooms[id]) return; const rn = run.get(id), a = toMap(rn.a), b = toMap(rn.b), dir = [b[0] - a[0], b[1] - a[1]], disp = Math.hypot(dir[0], dir[1]), bb = ext.get(id), extent = [bb[1] - bb[0] + 1, bb[3] - bb[2] + 1];
      let role = 'Hub'; if (disp >= HYP.MIN_DISP && disp >= HYP.MIN_FRAC * Math.max(extent[0], extent[1])) { const ax = Math.abs(dir[0]), ay = Math.abs(dir[1]); role = ax >= HYP.RATIO * ay ? 'X' : ay >= HYP.RATIO * ax ? 'Z' : 'Hub'; }
      const entrances = ent[k].map((e) => { const edge = G.adj.get(id).get(e.room); return { ...e, doors: edge ? edge.n : 0 }; });
      rooms[id] = { index: k, role, dir, disp, entry: a, exit: b, extent, entrances, degree: entrances.length, falseCount: entrances.filter((e) => e.kind === 'false').length, convergence: entrances.length >= HYP.CONV_MIN, step: 0, ...(rn.repeat ? { repeat: true } : {}) };
      for (const e of entrances) { const edge = G.adj.get(id).get(e.room); if (!edge) continue;   // the groups of door tiles of this room toward that one: 8-connected, the largest first, the tile nearest the centre of each
        const set = new Set(edge.tiles[id].filter(onFloor)), seen = new Set(), groups = [];
        for (const t0 of [...set].sort((p, q) => p - q)) { if (seen.has(t0)) continue; const g = [], st = [t0]; seen.add(t0);
          while (st.length) { const u = st.pop(); g.push(u); const ux = u % MW, uy = (u / MW) | 0; for (const [dx, dy] of N8) { const v = (uy + dy) * MW + ux + dx; if (ux + dx >= 0 && ux + dx < MW && set.has(v) && !seen.has(v)) { seen.add(v); st.push(v); } } }
          groups.push(g); }
        groups.sort((p, q) => q.length - p.length || p[0] - q[0]);
        for (const g of groups.slice(0, HYP.MAX_DOORS)) { let cx = 0, cy = 0; for (const u of g) { cx += u % MW; cy += (u / MW) | 0; } cx /= g.length; cy /= g.length;
          let best = g[0], bd = 1e18; for (const u of g) { const d = Math.hypot((u % MW) - cx, ((u / MW) | 0) - cy); if (d < bd - 1e-9 || (Math.abs(d - bd) < 1e-9 && u < best)) { bd = d; best = u; } }
          doors.push({ room: id, to: e.room, kind: e.kind !== 'false' && !crosses(g, id, e.room) ? 'alt' : e.kind, lead: e.lead, rejoin: e.rejoin, x: best % MW, y: (best / MW) | 0, n: g.length }); } } });   // `alt` = one more door into the room the route goes through anyway: it works, the route just does not use it
    const uniq = seq.filter((r, k) => seq.indexOf(r) === k), progress = uniq.filter((r) => rooms[r].convergence);
    progress.forEach((r, k) => { rooms[r].step = k + 1; });
    let central = null, most = 0; for (const r of uniq) if (rooms[r].falseCount > most) { most = rooms[r].falseCount; central = r; }
    return { sequence: uniq, rooms, progress, central, doors };
  };

  /* The text of the readouts. `summary` = the whole route (roles in order, convergence rooms with their false entrances, the central room); `roomText` = one room of it. */
  FL.summary = function (A) {
    if (!A) return ''; const R = A.rooms;
    return `flow ${A.sequence.map((r) => R[r].role).join(' ')} · convergence ${A.progress.length ? A.progress.map((r) => `${r} (${R[r].falseCount} false)`).join(', ') : 'none'}${A.central ? ' · central ' + A.central : ''}`;
  };
  FL.roomText = function (A, id) {
    const r = A && A.rooms[id]; if (!r) return ''; const f = r.entrances.filter((e) => e.kind === 'false');
    const lead = (e) => e.lead === 'dead' ? 'dead end' : `${e.lead} to ${e.rejoin}`;
    return `room ${id}: ${r.role} (${r.dir[0] >= 0 ? '+' : ''}${r.dir[0]}, ${r.dir[1] >= 0 ? '+' : ''}${r.dir[1]})${r.step ? ` · progress point ${r.step}` : ''} · ${r.degree} door${r.degree === 1 ? '' : 's'}${f.length ? ` · false: ${f.map((e) => `${e.room} (${lead(e)})`).join(', ')}` : ''}`;
  };
})(window.EVO);
