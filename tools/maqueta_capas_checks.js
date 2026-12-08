/* STAGE 5, 5F maqueta, conversion by layers: the CHECKS (request of [U] 2026-12-08, sections 4 and 5), as functions of a converted copy `C` so that tools/test_maqueta5f_capas.js asserts them and
   tools/test_maqueta5f_capas_mut.js (G4) can break the converted copy on purpose and see them go red. `checks(ctx, C)` returns { name: { ok, ...numbers } }; nothing here touches the maqueta (ctx.d, ctx.et are read only).
   Calza per layer (the lecture of [U]'s table, section 4, taken literally):
     piso       every walkable / floor cell lands on its own converted cell (no loss, no duplicate, inverse = identity) and under its own converted centre there is its own tile and its own room label
     etiquetas  each group stays ONE connected set (graph of the converted layers), the pairs of groups that touch are the same pairs with the same number of neighbouring cell pairs, the 19 unions are there, h19-h20 apart, X3 isolated
     muros      each wall cell keeps being on the border between two labels (or void) exactly as before; the 366 rails cross the same 366 pairs of cells
     escaleras  each stair cell keeps its room neighbours, and the height jump of every connector is the same (z stays vertical in `fondo`)
     pilares    the 44 are on the same ring cell with the same z_base / alto; the % of floor / wall / void under the base, read in the converted layers, is the table's (frame check: more than 4 of 44 off by more than 15 points = STOP)
   The guides G-1 / G-2 / G-3 run tools/maqueta_guias.js on the graph of the original arrays and on the graph of the converted layers: the same code, the same tie-breaks. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), G = require('./maqueta_guias.js');
const ROOT = path.join(__dirname, '..');
exports.USER_SEQ = { 19: [16, 23, 10, 5, 14, 19], 25: [16, 23, 10, 5, 4, 6, 11, 24, 9, 25], 20: [16, 23, 10, 5, 4, 6, 15, 20] };
exports.USER_STEPS = { 19: 196, 25: 422, 20: 252 };
exports.CORRIDORS = { 12: [17, 5], 13: [18, 6], 14: [5, 19], 15: [6, 20], 9: [25, 24] };
exports.CONNECTORS = { 103: [0, 17], 104: [0, 18], 116: [16, 23], 202: [4, 5], 203: [4, 6], 204: [6, 11], 205: [5, 10], 206: [10, 23], 207: [11, 24] };
exports.BASELINE_FLOW = { 5: 20, 6: 20, 4: 15, 23: 13, 24: 13, 10: 12, 11: 12, 12: 6, 13: 6, 14: 7, 15: 7, 9: 7, 16: 7, 19: 7, 25: 7, 17: 7, 18: 7, 20: 7, 0: 1 };   // [R]'s table (rooms and corridors)

exports.setup = async function () {
  global.window = global;
  for (const f of ['png', 'fields', 'shape', 'tech', 'rooms', 'roomtypes', 's3/ns', 's3/shape', 's3/rooms', 's3/roomtypes', 's3/pocket', 'stage', 'orient', 's5/ns', 's5/xform', 's5/scene', 's5/paint', 's5/maqueta', 's5/maqueta_capas'])
    vm.runInThisContext(fs.readFileSync(path.join(ROOT, 'src', f + '.js'), 'utf8'), { filename: f });
  const E = window.EVO, MQ = E.s5.maqueta, K = MQ.capas, pack = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/proto_maqueta_5f.json'), 'utf8')), etq = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/proto_maqueta_5f_etiquetas.json'), 'utf8'));
  const d = await MQ.load(pack), et = await K.loadLabels(etq, d), S = K.split(d, et), g0 = G.graphFromArrays(et.lab, d.a.caminable, d.a.rails, d.Hc, d.Wc);
  const base = { unions: G.unions(g0), pairCount: pairCount(g0), routes: {}, flow: G.flow(g0) };
  for (const t of [19, 25, 20]) base.routes[t] = G.route(g0, 16, t);
  return { E, MQ, K, pack, etq, d, et, S, g0, base }; };

function pairCount(g) { const m = new Map(); for (let i = 0; i < g.n; i++) if (g.walk[i]) for (const j of g.nbrs(i)) if (i < j) { const a = g.label[i], b = g.label[j], k = a < b ? a + '-' + b : b + '-' + a; m.set(k, (m.get(k) || 0) + 1); } return m; }
exports.pairCount = pairCount;
const eqMap = (a, b) => a.size === b.size && [...a].every(([k, v]) => b.get(k) === v);
const eqArr = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
const idKey = (a) => a.map((e) => e.i);

/* a converted copy with the layers independent (a mutation edits one without touching the others) */
exports.copy = (C) => ({ ...C, piso: C.piso.slice(), muros: C.muros.slice(), escaleras: C.escaleras.slice(), etiquetas: C.etiquetas.slice(), rails: C.rails.slice(), pilares: C.pilares.slice() });

exports.checks = function (ctx, C, o) {
  o = o || {}; const { K, d, et, S, g0, base, MQ } = ctx, T = C.T, Wc = d.Wc, N = C.N, R = {}, rasAll = K.gRaster(C), g1 = K.graphFromConverted(C, K.gRaster(C, ['piso', 'muros', 'escaleras']));
  const clase = d.a.clase, lab = et.lab;
  const labC = new Int32Array(N).fill(-1); for (const e of C.etiquetas) labC[e.i] = e.lab;                       // the converted label layer, by identity
  const tileK = new Int8Array(N).fill(-1); for (const n of ['piso', 'muros', 'escaleras']) for (const e of C[n]) tileK[e.i] = e.k;   // the class of the tile of every converted element
  const gOf = (e) => K.g(T, e.u, e.v, e.z);
  /* ------------------------------------------------------------ the row */
  const c71 = Math.cos(71 * Math.PI / 180), s71 = Math.sin(71 * Math.PI / 180);
  R.fila = { ok: C.frame.conv === 'fondo' && T.id === 'fondo' && T.uX === 8 && T.vX === 0 && Math.abs(T.uY + 8 * c71) < 1e-12 && Math.abs(T.vY - 8 * s71) < 1e-12 && T.uZ === 0 && T.vZ === -8, conv: T.id, uX: T.uX, vX: T.vX, uY: T.uY, vY: T.vY, uZ: T.uZ, vZ: T.vZ };
  /* ------------------------------------------------------------ 6.1 the inverse over every element of the five layers */
  { let ex = 0, ey = 0, ez = 0, n = 0; const upd = (x, y, z, X, Y, Z) => { n++; ex = Math.max(ex, Math.abs(x - X)); ey = Math.max(ey, Math.abs(y - Y)); ez = Math.max(ez, Math.abs(z - Z)); };
    for (const name of ['piso', 'muros', 'escaleras', 'etiquetas']) for (const e of C[name]) { const x = e.i % Wc, y = (e.i - x) / Wc, a = T.invAtZ(e.u, e.v, e.z), b = T.inv(e.u, e.v, e.w); upd(a[0], a[1], b[2], x + 0.5, y + 0.5, e.z); upd(b[0], b[1], b[2], x + 0.5, y + 0.5, e.z); }
    for (const q of C.pilares) { const r = K.recoverPillar(T, q); upd(r.cx, r.cy, r.top, q.cx, q.cy, q.top); upd(r.bx, r.by, r.z_base, q.cx, q.cy, q.z_base); }
    for (const r of C.rails) { const a = T.inv(r.a[0], r.a[1], r.a[2]), x = r.c + [0.5, 0.5, 1, 0][r.side], y = r.f + [0, 1, 0.5, 0.5][r.side]; upd(a[0], a[1], a[2], r.side < 2 ? r.c : x, r.side < 2 ? y : r.f, r.z); }
    R.inversa = { ok: ex < 1e-6 && ey < 1e-6 && ez < 1e-6, elements: n, maxX: ex, maxY: ey, maxZ: ez }; }
  /* ------------------------------------------------------------ PISO */
  { const P = C.piso, ids = new Set(idKey(P)), want = []; for (let i = 0; i < N; i++) if (clase[i] === 1) want.push(i);
    let rec = 0, own = 0, labOk = 0, dup = 0; const seen = new Set();
    for (const e of P) { if (K.recoverCell(T, e, Wc).i === e.i) rec++; const g = gOf(e), k = Math.round(g[0] * 1e6) + ',' + Math.round(g[1] * 1e6); if (seen.has(k)) dup++; seen.add(k);
      if (rasAll.at(g[0], g[1]) === e.i) own++; if (labC[e.i] === lab[e.i] && e.lab === lab[e.i]) labOk++; }
    const walkP = P.filter((e) => e.walk).length, walkS = C.escaleras.filter((e) => e.walk).length;
    R.piso = { ok: P.length === want.length && ids.size === want.length && want.every((i) => ids.has(i)) && rec === P.length && dup === 0 && own === P.length && labOk === P.length && walkP === 27858 && walkP + walkS === 29524,
      elements: P.length, expected: want.length, walkable: walkP, walkablePlusStairs: walkP + walkS, recovered: rec, ownCell: own, ownLabel: labOk, duplicates: dup }; }
  /* ------------------------------------------------------------ ETIQUETAS and G-1 */
  { const cnt = new Map(); for (const e of C.etiquetas) cnt.set(e.lab, (cnt.get(e.lab) || 0) + 1); const want = new Map(et.groups.map((g) => [g.id, g.cells]));
    const un1 = G.unions(g1), pc1 = pairCount(g1), conn0 = {}, conn1 = {}; let connOk = true; for (const g of want.keys()) { conn0[g] = G.groupConnected(g0, g); conn1[g] = G.groupConnected(g1, g); if (conn0[g] !== conn1[g]) connOk = false; }
    const adj = (pc, a, b) => pc.has(a < b ? a + '-' + b : b + '-' + a); let structural = 0; const miss = [];
    for (const [c, [a, b]] of Object.entries(exports.CORRIDORS)) for (const x of [a, b]) { if (adj(pc1, +c, x)) structural++; else miss.push(c + '-' + x); }   // a corridor: one union per side
    for (const [c, [a, b]] of Object.entries(exports.CONNECTORS)) { if (adj(pc1, +c, a) && adj(pc1, +c, b)) structural++; else miss.push(c); }                 // a connector: one union, both ends
    const comp1 = G.components(g1), comp0 = G.components(g0), x3 = (G.cellsOf(g1).get(3) || []), x3nb = x3.every((i) => g1.nbrs(i).every((j) => g1.label[j] === 3));
    R.etiquetas = { ok: eqMap(cnt, want) && C.etiquetas.length === 29649 && connOk && structural === 19 && !adj(pc1, 19, 20) && x3nb,
      elements: C.etiquetas.length, groups: cnt.size, groupsOneSet: Object.values(conn1).filter((n) => n === 1).length, groupsMoreThanOnePiece: Object.entries(conn1).filter(([g, n]) => n !== 1).map(([g, n]) => g + ':' + n + ' (original ' + conn0[g] + ')'), unionsSides: structural, missing: miss, h19h20Adjacent: adj(pc1, 19, 20), x3Isolated: x3nb, x3Cells: x3.length, components: comp1.slice(0, 3) };
    R.G1 = { ok: eqArr(un1, base.unions) && eqMap(pc1, base.pairCount) && eqArr(comp1, comp0) && !adj(pc1, 19, 20) && structural === 19 && x3nb && R.etiquetas.ok,
      pairs: un1.length, pairsOriginal: base.unions.length, samePairs: eqArr(un1, base.unions), sameCounts: eqMap(pc1, base.pairCount), unions: structural, componentsOriginal: comp0.slice(0, 3), componentsConverted: comp1.slice(0, 3) }; }
  /* ------------------------------------------------------------ MUROS */
  { const W = C.muros, wantW = []; for (let i = 0; i < N; i++) if (clase[i] === 3 || clase[i] === 4) wantW.push(i);
    const bord = (idAt, labAt) => ({}), border0 = new Map(), border1 = new Map(); const st = K.steps(T);
    for (const i of wantW) { const x = i % Wc, y = (i - x) / Wc, S0 = new Set(); let v = false; for (const [dy, dx] of [[-1, 0], [1, 0], [0, 1], [0, -1]]) { const a = y + dy, b = x + dx; if (a < 0 || b < 0 || a >= d.Hc || b >= Wc || clase[a * Wc + b] === 0) v = true; else if (lab[a * Wc + b] >= 0) S0.add(lab[a * Wc + b]); } border0.set(i, S0.size >= 2 || v); }
    let rec = 0; for (const e of W) { if (K.recoverCell(T, e, Wc).i === e.i) rec++; const g = gOf(e), S1 = new Set(); let v = false;
      for (const s of [st[0], st[1], st[2], st[3]]) { const j = rasAll.at(g[0] + s[0], g[1] + s[1]); if (j < 0) v = true; else if (labC[j] >= 0) S1.add(labC[j]); } border1.set(e.i, S1.size >= 2 || v); }
    let same = 0, b0 = 0, b1 = 0; for (const i of wantW) { if (border0.get(i) === border1.get(i)) same++; if (border0.get(i)) b0++; if (border1.get(i)) b1++; }
    const key = (a, b) => a < b ? a + '-' + b : b + '-' + a, railsO = new Set(), railsC = new Set(), D4 = [[-1, 0], [1, 0], [0, 1], [0, -1]];
    for (const r of C.rails) { const [dy, dx] = D4[r.side]; railsO.add(key(r.i, (r.f + dy) * Wc + r.c + dx)); }
    for (const r of C.rails) { const a = K.g(T, r.a[0], r.a[1], r.z), b = K.g(T, r.b[0], r.b[1], r.z), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], s = r.side < 2 ? st[1] : st[2], p = rasAll.at(m[0] + s[0] / 2, m[1] + s[1] / 2), q = rasAll.at(m[0] - s[0] / 2, m[1] - s[1] / 2); railsC.add(key(p, q)); }
    const wantRails = new Set(); for (let k = 0; k < d.a.rails.length; k += 3) { const f = d.a.rails[k], c = d.a.rails[k + 1], s = d.a.rails[k + 2], [dy, dx] = D4[s]; wantRails.add(key(f * Wc + c, (f + dy) * Wc + c + dx)); }
    R.muros = { ok: W.length === wantW.length && W.length === 7091 && rec === W.length && same === wantW.length && b0 === b1 && C.rails.length === 366 && railsC.size === wantRails.size && [...wantRails].every((k) => railsC.has(k)) && [...railsO].every((k) => wantRails.has(k)),
      elements: W.length, expected: wantW.length, recovered: rec, borderSame: same, borderOriginal: b0, borderConverted: b1, rails: C.rails.length, railPairsOriginal: wantRails.size, railPairsConverted: railsC.size, railPairsEqual: [...wantRails].every((k) => railsC.has(k)) }; }
  /* ------------------------------------------------------------ ESCALERAS */
  { const Sx = C.escaleras, want = []; for (let i = 0; i < N; i++) if (clase[i] === 2) want.push(i); const st = K.steps(T);
    let rec = 0, nbOk = 0; const dz0 = new Map(), dz1 = new Map(), seen = (m, l, z) => { const r = m.get(l) || [Infinity, -Infinity]; m.set(l, [Math.min(r[0], z), Math.max(r[1], z)]); };
    for (const e of Sx) { if (K.recoverCell(T, e, Wc).i === e.i) rec++; const g = gOf(e), x = e.i % Wc, y = (e.i - x) / Wc, S1 = new Set(), S0 = new Set();
      for (const s of st) { const j = rasAll.at(g[0] + s[0], g[1] + s[1]); if (j >= 0 && labC[j] >= 0) S1.add(labC[j]); }
      for (const [dy, dx] of [[-1, 0], [1, 0], [0, 1], [0, -1]]) { const a = y + dy, b = x + dx; if (a >= 0 && b >= 0 && a < d.Hc && b < Wc && clase[a * Wc + b] !== 0 && lab[a * Wc + b] >= 0) S0.add(lab[a * Wc + b]); }
      if (S0.size === S1.size && [...S0].every((l) => S1.has(l))) nbOk++;
      seen(dz0, e.lab, d.a.altura[e.i]); seen(dz1, e.lab, T.inv(e.u, e.v, e.w)[2]); }
    let dzMax = 0; const table = {}; for (const [l, r] of dz0) { const q = dz1.get(l), j0 = r[1] - r[0], j1 = q[1] - q[0]; dzMax = Math.max(dzMax, Math.abs(j0 - j1)); table[l] = { jump: +j0.toFixed(4), jumpConverted: +j1.toFixed(4) }; }
    let faces = 0, bent = 0; for (const e of Sx) for (const f of [e.south, e.east]) if (f) { faces++; if (Math.abs(f[0][0] - f[3][0]) > 1e-9 || Math.abs(f[1][0] - f[2][0]) > 1e-9) bent++; }   // in fondo the height is vertical: the side edges of a face have the same u at the top and at the foot
    R.escaleras = { ok: Sx.length === want.length && Sx.length === 1666 && rec === Sx.length && nbOk === Sx.length && dzMax < 1e-6 && faces > 0 && bent === 0, elements: Sx.length, recovered: rec, sameRoomNeighbours: nbOk, maxJumpDiff: dzMax, faces, facesWithLeaningEdges: bent, groupsWithStairs: Object.keys(table).length, table }; }
  /* ------------------------------------------------------------ PILARES */
  { const Q = C.pilares, csv = d.pilares; let ring = 0, dim = 0, vert = 0, big = 0, worst = 0; const rows = [];
    const ex = [T.uX, T.vX], ey = [T.uY, T.vY], h = MQ.BASE_W / 2, M = 120, kc = (k) => (k === 1 || k === 2 ? 0 : k === 3 ? 1 : k === 4 ? 0 : 2);
    Q.forEach((q, n) => { const r = K.recoverPillar(T, q), p = csv[n]; if (Math.floor(r.cy + 1e-9) === Math.floor(p.fila + 1e-9) && Math.floor(r.cx + 1e-9) === Math.floor(p.col + 1e-9) && Math.abs(r.cx - p.col) < 1e-9 && Math.abs(r.cy - p.fila) < 1e-9) ring++;
      if (Math.abs(r.z_base - p.z_base) < 1e-9 && Math.abs(r.top - r.z_base - p.alto) < 1e-6) dim++; if (Math.abs(q.cap[0] - q.base[0]) < 1e-9) vert++;
      const gc = K.g(T, q.base[0], q.base[1], r.z_base), acc = [0, 0, 0]; for (let a = 0; a < M; a++) for (let b = 0; b < M; b++) { const s = ((a + 0.5) / M * 2 - 1) * h, t = ((b + 0.5) / M * 2 - 1) * h, id = rasAll.at(gc[0] + s * ex[0] + t * ey[0], gc[1] + s * ex[1] + t * ey[1]); acc[id < 0 ? 2 : kc(tileK[id])]++; }
      const pc = acc.map((v) => 100 * v / (M * M)), dd = Math.max(Math.abs(pc[0] - p.piso), Math.abs(pc[1] - p.muro), Math.abs(pc[2] - p.vacio)); if (dd > 15) big++; worst = Math.max(worst, dd); rows.push({ id: p.id, pct: pc.map((v) => +v.toFixed(1)), table: [p.piso, p.muro, p.vacio], diff: +dd.toFixed(1) }); });
    const by = { simple: 0, medio: 0, doble: 0 }; for (const q of Q) by[q.tipo]++;
    R.pilares = { ok: Q.length === 44 && ring === 44 && dim === 44 && vert === 44 && big <= 4 && by.simple === 26 && by.medio === 12 && by.doble === 6, elements: Q.length, sameRingCell: ring, sameZbaseAlto: dim, zVertical: vert, over15points: big, worstPoints: +worst.toFixed(1), tipos: by, frameStop: big > 4, rows }; }
  /* ------------------------------------------------------------ G-2 and G-3 on the converted graph */
  { const out = { ok: true, routes: {} }; for (const t of [19, 25, 20]) { const r1 = G.route(g1, 16, t), r0 = base.routes[t], red = G.rooms(r1.seq), sameSeq = eqArr(r1.seq, r0.seq), sameSteps = r1.steps === r0.steps, user = eqArr(red, exports.USER_SEQ[t]) && r1.steps === exports.USER_STEPS[t];
      out.routes[t] = { steps: r1.steps, stepsOriginal: r0.steps, seq: red.join(','), full: r1.seq.join(','), sameSeq, sameSteps, equalsUser: user }; if (!(sameSeq && sameSteps && user)) out.ok = false; } R.G2 = out; }
  { const f1 = G.flow(g1), f0 = base.flow, out = { ok: true, X: {} };
    for (const X of [1, 2]) { const u0 = G.used(f0, X), u1 = G.used(f1, X), c0 = G.used(f0, X, true), c1 = G.used(f1, X, true); out.X[X] = { used: u1.join(','), usedOriginal: u0.join(','), same: eqArr(u0, u1), connectors: c1.join(','), connectorsOriginal: c0.join(',') }; if (!eqArr(u0, u1)) out.ok = false; }
    const cnt1 = Object.fromEntries([...f1.counts].filter(([k]) => k < 100)), cnt0 = Object.fromEntries([...f0.counts].filter(([k]) => k < 100)), want = exports.BASELINE_FLOW;
    out.countsSame = JSON.stringify(Object.entries(cnt1).sort((a, b) => a[0] - b[0])) === JSON.stringify(Object.entries(cnt0).sort((a, b) => a[0] - b[0]));
    out.baselineReproduced = Object.keys(want).every((k) => cnt0[k] === want[k]) && Object.keys(cnt0).every((k) => want[k] !== undefined) && !('3' in cnt0);
    out.x0 = { x1: f1.counts.get(0) || 0, x2: (f1.counts.get(0) || 0) >= 2 }; out.routes = f1.routes.length; out.counts = cnt1; out.connectorCounts = Object.fromEntries([...f1.counts].filter(([k]) => k >= 100)); out.connectorCountsOriginal = Object.fromEntries([...f0.counts].filter(([k]) => k >= 100));
    if (!out.countsSame || !out.baselineReproduced || !(out.X[1].used.split(',').includes('0') && !out.X[2].used.split(',').includes('0')) || f1.routes.length !== 28) out.ok = false; R.G3 = out; }
  R._g1 = g1; return R; };
