/* STAGE 5, 5F maqueta, conversion by layers: THE THREE GUIDES of [U] (request 2026-12-08, section 5), as ONE piece of code that runs on any walking graph:
     graph = { n, label: Int32Array(n) (the group id of a node, -1 = not a node), walk: Uint8Array(n), nbrs(i) -> the neighbours of node i in the order N, S, E, W (an edge a rail crosses is not there) }.
   The same code runs on the ORIGINAL arrays (`graphFromArrays`) and on the CONVERTED layers (E.s5.maqueta.capas.graphFromConverted): the acceptance is the same answer on both.
   TIE-BREAKS (the counts of steps and the connectors on a path depend on them, that is why the criterion is on the SET of rooms / corridors and not on counts): a route from group a to group b is a breadth-first search that starts
   from ALL the cells of a (the lower id of the pair, in row-major order), visits the neighbours N, S, E, W, and ends at the nearest cell of b (the smallest index among equals); one step = one cell (8 px).
   G-1 `unions`: the pairs of groups whose cells are neighbours (the 19 unions of [U] are 5 corridors x 2 sides + 9 connectors, all inside those pairs).
   G-2 `route`: the critical path (Y16 -> h19 / h25 / h20, [U]'s "herradura"): the sequence of groups and the steps. `rooms(seq)` drops the connectors (id >= 100) and merges repeats: the sequences of [U].
   G-3 `flow`: all the pairs of the waypoints (C(8, 2) = 28), the shortest route of each, every group counted ONCE per route (ends included); X = the minimum number of uses (the parameter). */
'use strict';
const D = [[-1, 0], [1, 0], [0, 1], [0, -1]];   // N, S, E, W
exports.WAYPOINTS = [16, 19, 25, 17, 18, 23, 24, 20];   // entrances / exits Y16, h19, h25 + hubs h17, h18, h23, h24, h20 (X3 is dropped: no connections)
exports.isConnector = (g) => g >= 100;

/* the graph of the original arrays: lab (Int32Array), caminable, rails (flat f, c, side) */
exports.graphFromArrays = function (lab, cam, rails, Hc, Wc) {
  const N = Hc * Wc, label = new Int32Array(N).fill(-1), walk = new Uint8Array(N), blocked = new Set();
  for (let i = 0; i < N; i++) if (cam[i]) { walk[i] = 1; label[i] = lab[i]; }
  for (let k = 0; k < rails.length; k += 3) { const f = rails[k], c = rails[k + 1], s = rails[k + 2], g = f + D[s][0], h = c + D[s][1]; if (g < 0 || h < 0 || g >= Hc || h >= Wc) continue; const a = f * Wc + c, b = g * Wc + h; blocked.add(a * N + b); blocked.add(b * N + a); }
  const nb = new Array(N); for (let i = 0; i < N; i++) if (walk[i]) { const f = (i / Wc) | 0, c = i - f * Wc, out = []; for (const [df, dc] of D) { const g = f + df, h = c + dc; if (g < 0 || h < 0 || g >= Hc || h >= Wc) continue; const j = g * Wc + h; if (walk[j] && !blocked.has(i * N + j)) out.push(j); } nb[i] = out; }
  return { n: N, Wc, label, walk, nbrs: (i) => nb[i] || [], blocked }; };

const cellsOf = (g) => { if (g._cells) return g._cells; const m = new Map(); for (let i = 0; i < g.n; i++) if (g.walk[i] && g.label[i] >= 0) { if (!m.has(g.label[i])) m.set(g.label[i], []); m.get(g.label[i]).push(i); } return (g._cells = m); };
exports.cellsOf = cellsOf;

/* G-1 */
exports.unions = function (g) { const s = new Set(); for (let i = 0; i < g.n; i++) if (g.walk[i]) for (const j of g.nbrs(i)) { const a = g.label[i], b = g.label[j]; if (a !== b) s.add(a < b ? a + '-' + b : b + '-' + a); } return [...s].sort((p, q) => { const [a, b] = p.split('-').map(Number), [c, d] = q.split('-').map(Number); return a - c || b - d; }); };
exports.components = function (g) {   // 4-connected pieces of walkable cells (graph edges), sizes
  const seen = new Uint8Array(g.n), out = []; for (let i = 0; i < g.n; i++) if (g.walk[i] && !seen[i]) { let n = 0; const st = [i]; seen[i] = 1; while (st.length) { const u = st.pop(); n++; for (const v of g.nbrs(u)) if (!seen[v]) { seen[v] = 1; st.push(v); } } out.push(n); } return out.sort((a, b) => b - a); };
exports.groupConnected = function (g, id) {   // is the group one 4-connected set (by graph edges that stay inside the group)?
  const cs = cellsOf(g).get(id) || [], inG = new Set(cs), seen = new Set(); let comps = 0; for (const s of cs) if (!seen.has(s)) { comps++; const st = [s]; seen.add(s); while (st.length) { const u = st.pop(); for (const v of g.nbrs(u)) if (inG.has(v) && !seen.has(v)) { seen.add(v); st.push(v); } } } return comps; };

/* G-2: route from the group a to the group b */
exports.route = function (g, a, b) {
  const cs = cellsOf(g), A = cs.get(a), B = cs.get(b); if (!A || !B) return null;
  const dist = new Int32Array(g.n).fill(-1), par = new Int32Array(g.n).fill(-1), q = A.slice().sort((x, y) => x - y); for (const s of q) dist[s] = 0;
  for (let h = 0; h < q.length; h++) { const u = q[h]; for (const v of g.nbrs(u)) if (dist[v] < 0) { dist[v] = dist[u] + 1; par[v] = u; q.push(v); } }
  let best = -1; for (const j of B.slice().sort((x, y) => x - y)) if (dist[j] >= 0 && (best < 0 || dist[j] < dist[best])) best = j; if (best < 0) return { steps: -1, seq: [], cells: [] };
  const path = []; for (let p = best; p >= 0; p = par[p]) path.push(p); path.reverse();
  const seq = []; for (const p of path) { const l = g.label[p]; if (!seq.length || seq[seq.length - 1] !== l) seq.push(l); }
  return { steps: dist[best], seq, cells: path }; };
exports.rooms = (seq) => { const o = []; for (const l of seq) if (l < 100 && (!o.length || o[o.length - 1] !== l)) o.push(l); return o; };

/* G-3: flow of the 28 pairs */
exports.flow = function (g, wps) {
  wps = (wps || exports.WAYPOINTS).slice().sort((a, b) => a - b); const cnt = new Map(), routes = [];
  for (let x = 0; x < wps.length; x++) for (let y = x + 1; y < wps.length; y++) { const r = exports.route(g, wps[x], wps[y]); routes.push({ a: wps[x], b: wps[y], steps: r.steps, seq: r.seq }); for (const l of new Set(r.seq)) cnt.set(l, (cnt.get(l) || 0) + 1); }
  return { counts: cnt, routes }; };
/* the used groups at threshold X: every group (rooms + corridors; connectors apart) with at least X uses */
exports.used = (flow, X, connectors) => [...flow.counts].filter(([id, n]) => n >= X && (!!connectors === (id >= 100))).map(([id]) => id).sort((a, b) => a - b);
