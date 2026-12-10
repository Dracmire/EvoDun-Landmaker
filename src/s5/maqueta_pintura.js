/* STAGE 5 (mode 7), 5F maqueta, P7 "PAINTING BY LAYERS" (request of [U] 2026-12-09 22:50, "el pase de pinturas debe ser hecho por capas, y despues superpuestos como si fueran capas photoshop"; README of 07-stage5 section 1.36).
   PURE AND READ-ONLY: it reads the converted layers of E.s5.maqueta.capas (C), the union scene (K.paint) and the fill (K.fill); it writes none of them. It does NOT import or read the depth pass (src/s5/depth.js), the depth buffer Z or the camera's `w`:
   the paint of a layer is a function of the IDENTITY, the FACE, the HEIGHT, the TERRACE and the SUB-LEVEL of its own elements and of the position of the pixel inside its own face (tests B-G3c, B-G3d). The depth layers live in src/s5/maqueta_pintura_prof.js.
   WHAT IT BUILDS
     ELEMENTS   every cell of piso / escaleras / muros (the P3 layers), the 373 rails (they travel with the walls), the 44 pillars of v4.6, the pixels K.fill added (they belong to the element the ray hit) and the structural pit (a pseudo element of the floor).
                Each element has a painter order `ov` (the tile key of the painter; a rail goes after its cell, a pillar after the tiles of its key: the rule of E.s5.maqueta.flat) and the polygons it covers (the SAME polygons, in the same order, as K.paint / E.s5.maqueta.flat).
     FOOTPRINT  the FULL footprint of a layer = every pixel its elements cover, also where another layer covers them (P7 B2).
     GROUPS     the P3 layers are split into connected groups (4-connected cells of a class; every pillar alone) only as much as the painter order needs: groups are the nodes of the graph "A below B" (B in front of A at some pixel), the graph is cut
                (a group of a cycle is split in two by painter order) until it has no cycle, a topological order is taken (it stays in a class while it can) and consecutive groups of one class are merged into ONE layer (a merge of neighbours in the order is exact).
     STACKS     `stack(ctx, 'flat')` = the layers with the colours of the fused flat frame (E.s5.maqueta.flat of a scene with only that layer's tiles): their composite is the fused frame byte for byte (B-G2). `stack(ctx, 'paint')` = the painted layers (PT.MAT);
                their composite is F_pint, the colour of the element each pixel sees (B3), computed independently by `paintFrame` (one buffer, elements in painter order).
   EVERY NUMBER OF PT.MAT AND PT.COMBOS IS PROVISIONAL (it is [U]'s eye that decides). FORBIDDEN in a painted layer (decision of [U] in P5b): contact shadow, AO, halo, fog, distance darkening, silhouette outline.
   FROZEN (P7, 2026-12-10): see docs/crystallizers/07-stage5/proto_maqueta_5f/pintura_pack/FREEZE.json. Changing a number here needs the explicit instruction of [U], in a PR of its own that updates that file. */
(function (E0) {
  const E = E0.s5; if (!E || !E.maqueta || !E.maqueta.capas || !E.paint || !E.scene) throw new Error('src/s5/maqueta_pintura.js must be loaded after src/s5/maqueta_capas.js');
  const M = E.maqueta, K = M.capas, SC = E.scene, PNT = E.paint, HYP = SC.HYP, PT = M.pintura = {};
  PT.LAYERS = ['piso', 'escaleras', 'muros', 'pilares'];                       // the classes, in the order a tie is broken
  const RANK = { piso: 0, escaleras: 1, muros: 2, pilares: 3 };
  const NAME = { piso: 'Piso', escaleras: 'Escaleras', muros: 'Muros y barandas', pilares: 'Pilares' };

  /* ------------------------------------------------------------------------------------------------------------------------------ constants (PROV) */
  PT.MAT = {
    TERR: 0.15,                                  // luma step per terrace of the floors: 1 + TERR (ter - 2) (= E.s5.paint RELIEF.TERR, checked by the test)
    CHECK: [0.94, 1.0],                          // the 8 px checker of the floor / stair tops: tile (x + y) % 2
    SUB: 0.08,                                   // tone of the sub-level: 1 + SUB * (2 rank / (n - 1) - 1) over the distinct heights of a terrace
    RAMP: { 1: [0.92, 0.98, 1.08], 2: [1, 1, 1], 3: [1.08, 1.0, 0.90] },   // N8: the cold -> warm colour ramp per terrace (luma kept: each triplet is divided by its luma)
    FRONT: [0.92, 0.30], LATERAL: 0.70,          // the tone of a front face from its top to its foot (as E.s5.paint) and the factor of the east face
    TREAD: { PER_TILE: 3, LIP: 0.10, LIP_W: 0.15, RISER: 0.18, RISER_W: 0.28 },   // = PNT.TREAD
    WALL: { CAP: [120, 110, 134], HI: [152, 128, 116], LO: [70, 58, 64], LIP_PX: 2, LIP_K: 1.18, CARA: [0.96, 0.98, 1.04] },
    RAIL: { BAR_PX: 2, POST_PX: 2, BAR: [208, 194, 178], POST: [152, 140, 130] },
    PILLAR: { CAP: [158, 150, 168], HI: [172, 148, 128], LO: [86, 72, 70], CAPITAL: 0.10, CAPITAL_K: 1.12, BASE: 0.06, BASE_K: 0.72 }
  };
  /* the three combinations of the depth layers (PROV, deterministic, pose (0, 0), the whole frame; the other constants of the pass are those of E.s5.depth HYP.KW, listed in `KW` and checked by the test) */
  PT.COMBOS = [
    { id: 'c1_sutil', nombre: 'Sutil', K: 2, g: 1, edgeK: 0 },
    { id: 'c2_base', nombre: 'Base', K: 3, g: 1, edgeK: 0 },
    { id: 'c3_marcado', nombre: 'Marcado', K: 4, g: 4.242640687119286, edgeK: 0.5 }     // g = 3 sqrt(2): the height gain that makes the maqueta's w answer like the DAC pass (README 1.31)
  ];
  PT.KW = { light: 0.4, core: 0.55, bl: [8, 24], ao: 0.8, ao_s: 10, fog: 0.5, edges: true, fast: true, kj: 0.65, kc: 0.45, efloor: 0.35, dark_max: 0.5 };

  /* ------------------------------------------------------------------------------------------------------------------------------ the context */
  /* PT.create(C, scU, fill): C = K.convert, scU = K.paint(C) (the union, no fill), fill = K.fill(C, scU, { after: false }). Reads only. */
  PT.create = function (C, scU, fill) {
    const { Wc, Hc, N } = C, { Wp, Hp } = scU.paint, order = C.frame.conv !== 'c' ? C.frame.T0.order : { x: 1, y: 1 };
    return { C, scU, fill, Wc, Hc, N, Wp, Hp, n: Wp * Hp, T: C.T, order, keyOf: (x, y) => (order.y > 0 ? y : Hc - 1 - y) * Wc + (order.x > 0 ? x : Wc - 1 - x) };
  };

  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const loc = (pts, u, v) => { const e1x = pts[1][0] - pts[0][0], e1y = pts[1][1] - pts[0][1], e2x = pts[3][0] - pts[0][0], e2y = pts[3][1] - pts[0][1], dx = u - pts[0][0], dy = v - pts[0][1], det = e1x * e2y - e1y * e2x;
    if (!det) return [0.5, 0.5]; return [clamp01((dx * e2y - dy * e2x) / det), clamp01((e1x * dy - e1y * dx) / det)]; };   // (s, t) inside a parallelogram: s along p0 -> p1, t along p0 -> p3

  /* ------------------------------------------------------------------------------------------------------------------------------ elements */
  PT.elements = function (ctx) {
    const { C, scU, fill, Wc, T } = ctx, P = (a, b, z) => T.fwd(a, b, z), els = [], fillBy = new Map();
    for (const f of fill.filled) { let l = fillBy.get(f.i); if (!l) fillBy.set(f.i, l = []); l.push(f); }
    // the sub-level of a floor: the rank of its height among the distinct heights of its terrace
    const hts = { 1: new Set(), 2: new Set(), 3: new Set() }; for (const e of C.piso) hts[e.ter].add(e.z);
    const rankOf = {}; for (const t of [1, 2, 3]) { const a = [...hts[t]].sort((p, q) => p - q), m = new Map(); a.forEach((h, k) => m.set(h, a.length > 1 ? k / (a.length - 1) : 0.5)); rankOf[t] = m; }
    for (const layer of ['piso', 'escaleras', 'muros']) for (const e of C[layer]) {
      const x = e.i % Wc, y = (e.i - x) / Wc, key = ctx.keyOf(x, y), polys = [{ pts: e.top, face: 1 }], east = e.east ? { pts: e.east, face: 3 } : null, south = e.south ? { pts: e.south, face: 2 } : null;
      if (e.hez < e.hsz) { if (east) polys.push(east); if (south) polys.push(south); } else { if (south) polys.push(south); if (east) polys.push(east); }
      els.push({ kind: 'cell', layer, i: e.i, x, y, e, key, ov: key * 4, polys, extra: fillBy.get(e.i) || null, sub: layer === 'piso' ? rankOf[e.ter].get(e.z) : 0.5 }); }
    C.rails.forEach((r, k) => { const x = r.i % Wc, y = (r.i - x) / Wc, key = ctx.keyOf(x, y), h = C.d.baranda_alto, a = [r.a[0], r.a[1]], b = [r.b[0], r.b[1]], a2 = [r.a2[0], r.a2[1]], b2 = [r.b2[0], r.b2[1]], MR = PT.MAT.RAIL, pb = MR.BAR_PX, pp = MR.POST_PX;
      const polys = [{ pts: [a2, b2, [b2[0], b2[1] + pb], [a2[0], a2[1] + pb]], face: 2, rail: 'bar' }, { pts: [a2, [a2[0] + pp, a2[1]], [a[0] + pp, a[1]], a], face: 2, rail: 'post' }, { pts: [[b2[0] - pp, b2[1]], b2, b, [b[0] - pp, b[1]]], face: 2, rail: 'post' }];
      els.push({ kind: 'rail', layer: 'muros', i: r.i, x, y, r, h, key, ov: key * 4 + 1 + k * 1e-4, polys, extra: null }); });
    scU.pillars.forEach((q, rank) => { const { cx, cy, hw, top, z_base: zb, pbase } = q, polys = [], wAt = (z) => { const u = (top - z) / HYP.PILLAR_H; return hw * (pbase + (1 - pbase) * Math.max(0, 1 - u / SC.TALUD.PILLAR_FLARE) ** 2); };
      polys.push({ pts: [P(cx - hw, cy - hw, top), P(cx + hw, cy - hw, top), P(cx + hw, cy + hw, top), P(cx - hw, cy + hw, top)].map((p) => [p[0], p[1]]), face: 1 });
      const dz = 1 / HYP.CELL, WEST = scU.sideDir === -1, visS = scU.conv === 'c' ? true : T.vis(0, 1), visE = scU.conv === 'c' ? false : (T.vis(1, 0) || T.vis(-1, 0));
      const bands = (quad, f) => { for (let zt = top; zt > zb + 1e-9; zt -= dz) { const zl = Math.max(zb, zt - dz), wt = wAt(zt), wl = wAt(zl); polys.push({ pts: quad(zt, zl, wt, wl).map((p) => [p[0], p[1]]), face: f, band: clamp01((top - (zt + zl) / 2) / Math.max(top - zb, 1e-6)) }); } };
      if (visS && top - zb > 1e-6) bands((zt, zl, wt, wl) => [P(cx - wt, cy + wt, zt), P(cx + wt, cy + wt, zt), P(cx + wl, cy + wl, zl), P(cx - wl, cy + wl, zl)], 2);
      if (visE && top - zb > 1e-6) bands(WEST ? (zt, zl, wt, wl) => [P(cx - wt, cy - wt, zt), P(cx - wt, cy + wt, zt), P(cx - wl, cy + wl, zl), P(cx - wl, cy - wl, zl)] : (zt, zl, wt, wl) => [P(cx + wt, cy - wt, zt), P(cx + wt, cy + wt, zt), P(cx + wl, cy + wl, zl), P(cx + wl, cy - wl, zl)], 3);
      els.push({ kind: 'pillar', layer: 'pilares', q, id: q.id, key: q.seq, ov: q.seq * 4 + 2 + rank * 1e-4, polys, extra: null }); });
    if (fill.pit.length) els.push({ kind: 'pit', layer: 'piso', ov: -1, key: -1, polys: [], px: fill.pit.map((q) => q.p), extra: null });
    return els;
  };

  /* the pixels of an element: cb(p, polygon (or the one of the face the fill hit, or null), face), in the painter's drawing order of the element (the last call of a pixel wins) */
  const visit = (ctx, el, cb) => {
    const { Hp, Wp } = ctx;
    if (el.kind === 'pit') { for (const p of el.px) cb(p, null, 4); return; }
    for (const pl of el.polys) SC.polyRows(pl.pts, Hp, Wp, (r, c) => cb(r * Wp + c, pl, pl.face));
    if (el.extra) for (const f of el.extra) cb(f.p, el.polys.find((pl) => pl.face === f.face) || null, f.face);
  };
  PT.visit = visit; PT.footprint = (ctx, els, ids) => footprint(ctx, els, ids);

  /* ------------------------------------------------------------------------------------------------------------------------------ groups, order, layers */
  const components = (ctx, els, layer, pred) => {   // 4-connected groups of the cell elements of a class (the rails by their cell; a cell may carry several rails)
    const { Wc } = ctx, byCell = new Map(); els.forEach((el, k) => { if (el.layer === layer && pred(el)) { let l = byCell.get(el.i); if (!l) byCell.set(el.i, l = []); l.push(k); } });
    const seen = new Set(), out = [];
    for (const i0 of [...byCell.keys()].sort((a, b) => a - b)) { if (seen.has(i0)) continue; const st = [i0], g = []; seen.add(i0);
      while (st.length) { const i = st.pop(); g.push(...byCell.get(i)); const x = i % Wc; for (const j of [i - 1, i + 1, i - Wc, i + Wc]) { if (j < 0 || (j === i - 1 && x === 0) || (j === i + 1 && x === Wc - 1)) continue; if (byCell.has(j) && !seen.has(j)) { seen.add(j); st.push(j); } } }
      out.push(g.sort((a, b) => els[a].ov - els[b].ov)); }
    return out;
  };
  const bboxOf = (ctx, els, ids) => { let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const k of ids) { const el = els[k]; for (const pl of el.polys) for (const q of pl.pts) { if (q[0] < x0) x0 = q[0]; if (q[0] > x1) x1 = q[0]; if (q[1] < y0) y0 = q[1]; if (q[1] > y1) y1 = q[1]; }
      if (el.kind === 'pit') for (const p of el.px) { const r = (p / ctx.Wp) | 0, c = p - r * ctx.Wp; if (c < x0) x0 = c; if (c + 1 > x1) x1 = c + 1; if (r < y0) y0 = r; if (r + 1 > y1) y1 = r + 1; }
      if (el.extra) for (const f of el.extra) { const r = (f.p / ctx.Wp) | 0, c = f.p - r * ctx.Wp; if (c < x0) x0 = c; if (c + 1 > x1) x1 = c + 1; if (r < y0) y0 = r; if (r + 1 > y1) y1 = r + 1; } }
    x0 = Math.max(0, Math.floor(x0) - 1); y0 = Math.max(0, Math.floor(y0) - 1); x1 = Math.min(ctx.Wp, Math.ceil(x1) + 2); y1 = Math.min(ctx.Hp, Math.ceil(y1) + 2); return { x0, y0, w: x1 - x0, h: y1 - y0 }; };

  /* the footprint of a group as { p: Int32Array, ov: Float64Array } (one entry per pixel: the largest painter order of its elements there) */
  const footprint = (ctx, els, ids) => {
    const bb = bboxOf(ctx, els, ids), loc0 = new Float64Array(bb.w * bb.h).fill(-Infinity), Wp = ctx.Wp; let cnt = 0;
    for (const k of ids) { const el = els[k], ov = el.ov; visit(ctx, el, (p, pl, f) => { const r = (p / Wp) | 0, c = p - r * Wp, q = (r - bb.y0) * bb.w + (c - bb.x0); if (loc0[q] === -Infinity) cnt++; if (ov > loc0[q]) loc0[q] = ov; }); }
    const P = new Int32Array(cnt), O = new Float64Array(cnt); let m = 0;
    for (let q = 0; q < loc0.length; q++) if (loc0[q] > -Infinity) { const r = (q / bb.w | 0) + bb.y0, c = (q % bb.w) + bb.x0; P[m] = r * Wp + c; O[m] = loc0[q]; m++; }
    return { p: P, ov: O };
  };

  const edgesOf = (ctx, groups, els) => {   // adj: Map a -> Map b -> pixels, "b is drawn above a"
    const n = ctx.n, G = groups.length, fps = groups.map((g) => footprint(ctx, els, g.ids)), cnt = new Uint8Array(n); let tot = 0;
    for (const f of fps) for (let k = 0; k < f.p.length; k++) { if (cnt[f.p[k]] < 255) cnt[f.p[k]]++; tot++; }
    const off = new Int32Array(n + 1); for (let p = 0; p < n; p++) off[p + 1] = off[p] + cnt[p];
    const gi = new Int16Array(off[n]), ov = new Float64Array(off[n]), fillp = new Int32Array(n);
    fps.forEach((f, g) => { for (let k = 0; k < f.p.length; k++) { const p = f.p[k], q = off[p] + fillp[p]++; gi[q] = g; ov[q] = f.ov[k]; } });
    const adj = new Map(), add = (a, b) => { let m = adj.get(a); if (!m) adj.set(a, m = new Map()); m.set(b, (m.get(b) || 0) + 1); };
    for (let p = 0; p < n; p++) { const a = off[p], b = off[p + 1]; if (b - a < 2) continue; for (let i = a; i < b; i++) for (let j = i + 1; j < b; j++) { if (gi[i] === gi[j]) continue; if (ov[i] < ov[j]) add(gi[i], gi[j]); else add(gi[j], gi[i]); } }
    return { adj, G };
  };
  const sccs = (G, adj) => {
    let idx = 0; const I = new Int32Array(G).fill(-1), Lo = new Int32Array(G), on = new Uint8Array(G), stk = [], out = [];
    const go = (v) => { I[v] = Lo[v] = idx++; stk.push(v); on[v] = 1; for (const w of (adj.get(v) || new Map()).keys()) { if (I[w] < 0) { go(w); Lo[v] = Math.min(Lo[v], Lo[w]); } else if (on[w]) Lo[v] = Math.min(Lo[v], I[w]); }
      if (Lo[v] === I[v]) { const c = []; let w; do { w = stk.pop(); on[w] = 0; c.push(w); } while (w !== v); out.push(c); } };
    for (let v = 0; v < G; v++) if (I[v] < 0) go(v);
    return out.filter((c) => c.length > 1);
  };

  /* PT.groups(ctx, els): the groups, split until the graph of the painter order has no cycle, and the layers (topological order, consecutive groups of one class merged).
     Returns { groups, layers: [{ cls, ids (element indices), groups }], rounds, inversions: [{ a, b, pixels, ... }] } */
  PT.groups = function (ctx, els) {
    let groups = []; for (const layer of ['piso', 'escaleras', 'muros']) { const comps = components(ctx, els, layer, (el) => el.kind === 'cell'); comps.forEach((ids) => groups.push({ cls: layer, ids }));
      if (layer === 'muros') components(ctx, els, layer, (el) => el.kind === 'rail').forEach((ids) => groups.push({ cls: layer, ids, rails: true })); }
    const pit = els.findIndex((el) => el.kind === 'pit'); if (pit >= 0) groups.push({ cls: 'piso', ids: [pit] });
    els.forEach((el, k) => { if (el.kind === 'pillar') groups.push({ cls: 'pilares', ids: [k] }); });
    const first = groups.length; let rounds = 0, adj, cyc;
    for (;;) { const R = edgesOf(ctx, groups, els); adj = R.adj; cyc = sccs(groups.length, adj); if (!cyc.length) break; rounds++;
      const cut = new Set(); for (const c of cyc) for (const g of c) if (groups[g].ids.length > 1) cut.add(g);
      if (!cut.size) throw new Error('E.s5.maqueta.pintura.groups: a cycle of single elements (the painter order is not a total order)');
      const next = []; groups.forEach((g, k) => { if (!cut.has(k)) { next.push(g); return; } const ids = g.ids.slice().sort((a, b) => els[a].ov - els[b].ov), h = ids.length >> 1; next.push({ ...g, ids: ids.slice(0, h) }, { ...g, ids: ids.slice(h) }); });
      groups = next; }
    // topological order (Kahn); it keeps the class of the last group while a ready group of it exists, else the lowest class
    const G = groups.length, indeg = new Int32Array(G); for (const m of adj.values()) for (const b of m.keys()) indeg[b]++;
    const minOv = groups.map((g) => Math.min(...g.ids.map((k) => els[k].ov))), ready = []; for (let g = 0; g < G; g++) if (!indeg[g]) ready.push(g);
    const seq = []; let cur = null, bestKey = null;
    const keyOfG = (g) => [groups[g].cls === cur ? 0 : 1, RANK[groups[g].cls], minOv[g]], less = (p, q) => { for (let i = 0; i < 3; i++) if (p[i] !== q[i]) return p[i] < q[i]; return false; };
    while (ready.length) { let best = 0; for (let i = 1; i < ready.length; i++) if (less(keyOfG(ready[i]), keyOfG(ready[best]))) best = i;
      const g = ready.splice(best, 1)[0]; seq.push(g); cur = groups[g].cls; for (const b of (adj.get(g) || new Map()).keys()) if (--indeg[b] === 0) ready.push(b); }
    if (seq.length !== G) throw new Error('E.s5.maqueta.pintura.groups: the order has a cycle');
    const layers = []; for (const g of seq) { const last = layers[layers.length - 1]; if (last && last.cls === groups[g].cls) { last.groups.push(g); last.ids.push(...groups[g].ids); } else layers.push({ cls: groups[g].cls, groups: [g], ids: groups[g].ids.slice() }); }
    const per = {}; for (const l of layers) per[l.cls] = (per[l.cls] || 0) + 1; const seen = {};
    for (const l of layers) { l.ids.sort((a, b) => els[a].ov - els[b].ov); seen[l.cls] = (seen[l.cls] || 0) + 1; l.id = per[l.cls] > 1 ? l.cls + '_' + seen[l.cls] : l.cls; l.nombre = NAME[l.cls] + (per[l.cls] > 1 ? ' ' + seen[l.cls] : ''); }
    return { groups, layers, rounds, initial: first, edges: adj };
  };

  /* inversions of the FIXED class order (piso, escaleras, muros, pilares) by painter order (B1: the numbers that say why the layers are split): per pair of classes, the pixels both cover and the pixels where the class below is in front */
  PT.inversions = function (ctx, els) {
    const byCls = {}; for (const c of PT.LAYERS) byCls[c] = els.map((e, k) => (e.layer === c ? k : -1)).filter((k) => k >= 0);
    const F = {}; for (const c of PT.LAYERS) F[c] = footprint(ctx, els, byCls[c]); const n = ctx.n, M1 = {}; const res = [];
    for (const c of PT.LAYERS) { const a = new Float64Array(n).fill(-Infinity); for (let k = 0; k < F[c].p.length; k++) a[F[c].p[k]] = F[c].ov[k]; M1[c] = a; }
    for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) { const A = M1[PT.LAYERS[i]], B = M1[PT.LAYERS[j]]; let both = 0, inv = 0; for (let p = 0; p < n; p++) if (A[p] > -Infinity && B[p] > -Infinity) { both++; if (A[p] > B[p]) inv++; } res.push({ below: PT.LAYERS[i], above: PT.LAYERS[j], overlap: both, inversions: inv }); }
    return res;
  };

  /* ------------------------------------------------------------------------------------------------------------------------------ painted colours */
  const MAT = PT.MAT, mul = (c, k) => [c[0] * k, c[1] * k, c[2] * k], lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const luma = (c) => 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2], RAMPN = {}; for (const t of [1, 2, 3]) { const r = MAT.RAMP[t], l = luma(r); RAMPN[t] = [r[0] / l, r[1] / l, r[2] / l]; }
  const front = (c, t) => mul(c, MAT.FRONT[0] - (MAT.FRONT[0] - MAT.FRONT[1]) * t);
  /* the colour of a pixel: el = the element, pl = its polygon (null for the pit), face (1 top, 2 south, 3 east, 4 pit), u / v = the pixel centre. Only (identity, face, height, terrace, sub-level) and the place inside the face are read. */
  PT.colour = function (ctx, el, pl, face, u, v) {
    if (el.kind === 'pit') return K.PIT.RGB;
    const [s, t] = pl ? loc(pl.pts, u, v) : [0.5, 0.5];
    if (el.kind === 'pillar') { const Pm = MAT.PILLAR; if (face === 1) return Pm.CAP;
      let c = lerp(Pm.HI, Pm.LO, pl.band); if (pl.band < Pm.CAPITAL) c = mul(c, Pm.CAPITAL_K); else if (pl.band > 1 - Pm.BASE) c = mul(c, Pm.BASE_K); return face === 3 ? mul(c, MAT.LATERAL) : c; }
    if (el.kind === 'rail') return pl.rail === 'bar' ? MAT.RAIL.BAR : MAT.RAIL.POST;
    const e = el.e, ly = el.layer, lat = face === 3 ? MAT.LATERAL : 1;
    if (ly === 'muros') { const W = MAT.WALL, tint = e.k === 4 ? W.CARA : [1, 1, 1];
      if (face === 1) return [W.CAP[0] * tint[0], W.CAP[1] * tint[1], W.CAP[2] * tint[2]];
      const lenPx = pl ? Math.hypot(pl.pts[3][0] - pl.pts[0][0], pl.pts[3][1] - pl.pts[0][1]) : 8; let c = lerp(W.HI, W.LO, t); c = [c[0] * tint[0], c[1] * tint[1], c[2] * tint[2]]; if (t * lenPx < W.LIP_PX) c = mul(c, W.LIP_K); return mul(c, lat); }
    if (ly === 'escaleras') { const base = PNT.PAL[3];
      if (face === 1) { let k = MAT.CHECK[(el.x + el.y) & 1]; const Tr = MAT.TREAD, a = e.hez < e.hsz ? s : t, f = (a * Tr.PER_TILE) % 1; if (f >= 1 - Tr.RISER_W) k *= 1 - Tr.RISER; else if (f >= 1 - Tr.RISER_W - Tr.LIP_W) k *= 1 + Tr.LIP; return mul(base[0], k); }
      return mul(front(base[1], t), lat); }
    // piso
    const ter = e.ter, luma0 = 1 + MAT.TERR * (ter - 2), sub = 1 + MAT.SUB * (2 * el.sub - 1), rp = RAMPN[ter], pal = PNT.PAL[2];
    if (face === 1) { const k = MAT.CHECK[(el.x + el.y) & 1] * luma0 * sub; return [Math.min(255, pal[0][0] * k * rp[0]), Math.min(255, pal[0][1] * k * rp[1]), Math.min(255, pal[0][2] * k * rp[2])]; }
    const c = front(pal[1], t); return [c[0] * luma0 * rp[0] * lat, c[1] * luma0 * rp[1] * lat, c[2] * luma0 * rp[2] * lat];
  };

  /* ------------------------------------------------------------------------------------------------------------------------------ rasters */
  const BG = PNT.BG;
  /* F_pint: the colour of the element each pixel sees, by painter order, in ONE buffer (it does not use the layers). { rgb: Uint8ClampedArray(n * 3), seen: Int32Array (element index, -1 = nothing), face } */
  PT.paintFrame = function (ctx, els) {
    const { n, Wp } = ctx, rgb = new Uint8ClampedArray(n * 3), seen = new Int32Array(n).fill(-1), face = new Uint8Array(n); for (let p = 0; p < n; p++) { rgb[p * 3] = BG[0]; rgb[p * 3 + 1] = BG[1]; rgb[p * 3 + 2] = BG[2]; }
    const order = els.map((el, k) => k).sort((a, b) => els[a].ov - els[b].ov || a - b);
    for (const k of order) { const el = els[k]; visit(ctx, el, (p, pl, f) => { const r = (p / Wp) | 0, c = p - r * Wp, col = PT.colour(ctx, el, pl, f, c + 0.5, r + 0.5); rgb[p * 3] = col[0]; rgb[p * 3 + 1] = col[1]; rgb[p * 3 + 2] = col[2]; seen[p] = k; face[p] = f; }); }
    return { rgb, seen, face };
  };

  const cropOf = (ctx, els, ids) => bboxOf(ctx, els, ids);
  /* a layer raster: RGBA (alpha 0 / 255) cropped to the bbox of the layer. mode 'paint' = PT.colour; 'flat' = the colours of E.s5.maqueta.flat of a scene with only the tiles (and pillars) of the layer */
  PT.rasterLayer = function (ctx, els, layer, mode) {
    const bb = cropOf(ctx, els, layer.ids.filter((k) => mode === 'paint' || els[k].kind !== 'rail')), { Wp, Hp, n } = ctx; if (bb.w <= 0 || bb.h <= 0) return { x0: 0, y0: 0, w: 0, h: 0, rgba: new Uint8ClampedArray(0), face: new Uint8Array(0), count: 0 };
    const rgba = new Uint8ClampedArray(bb.w * bb.h * 4), face = new Uint8Array(bb.w * bb.h), ids = layer.ids.filter((k) => mode === 'paint' || els[k].kind !== 'rail');
    if (mode === 'paint') {
      for (const k of ids) { const el = els[k]; visit(ctx, el, (p, pl, f) => { const r = (p / Wp) | 0, c = p - r * Wp, q = (r - bb.y0) * bb.w + (c - bb.x0), col = PT.colour(ctx, el, pl, f, c + 0.5, r + 0.5); rgba[q * 4] = col[0]; rgba[q * 4 + 1] = col[1]; rgba[q * 4 + 2] = col[2]; rgba[q * 4 + 3] = 255; face[q] = f; }); }
    } else {
      const tid = new Int32Array(n).fill(-1), fc = new Uint8Array(n), seq = new Int32Array(n).fill(-1), pil = [], pitPx = [];
      for (const k of ids) { const el = els[k]; if (el.kind === 'pillar') { pil.push(el.q); continue; } if (el.kind === 'pit') { for (const q of ctx.fill.pit) pitPx.push(q); continue; }
        visit(ctx, el, (p, pl, f) => { tid[p] = el.i; fc[p] = f; seq[p] = el.key; }); }
      const sc = Object.assign({}, ctx.scU, { paint: { tid, face: fc, area: ctx.scU.paint.area, OFF: ctx.scU.paint.OFF, Hp, Wp, seq }, pillars: pil, pitPx, filled: true });
      if (pitPx.length) K.dig(sc); const fl = M.flat(sc);
      for (let y = 0; y < bb.h; y++) for (let x = 0; x < bb.w; x++) { const p = (y + bb.y0) * Wp + x + bb.x0, q = y * bb.w + x; if (!fl.face[p]) continue; rgba[q * 4] = Math.floor(fl.rgb[p * 3]); rgba[q * 4 + 1] = Math.floor(fl.rgb[p * 3 + 1]); rgba[q * 4 + 2] = Math.floor(fl.rgb[p * 3 + 2]); rgba[q * 4 + 3] = 255; face[q] = fl.face[p]; }
    }
    let count = 0; for (let q = 0; q < face.length; q++) if (rgba[q * 4 + 3]) count++;
    return { x0: bb.x0, y0: bb.y0, w: bb.w, h: bb.h, rgba, face, count };
  };

  /* PT.stack(ctx, mode, plan): the layers of the stack, bottom to top. plan = PT.groups(...) (computed once per ctx and cached). */
  PT.stack = function (ctx, mode, plan) {
    const els = ctx._els || (ctx._els = PT.elements(ctx)); plan = plan || ctx._plan || (ctx._plan = PT.groups(ctx, els));
    const layers = plan.layers.map((l, k) => { const rs = PT.rasterLayer(ctx, els, l, mode); let nr = 0, np = 0; for (const id of l.ids) { if (els[id].kind === 'rail') nr++; else if (els[id].kind === 'pillar') np++; }
      let wl = 0; return { id: l.id, nombre: l.nombre, clase: l.cls, grupo: NAME[l.cls], tipo: 'pintura', modo: 'normal', opacidad: 100, visible: true, orden: k, elems: l.ids.length, rails: nr, pillars: np, ...rs, bbox: [rs.x0, rs.y0, rs.x0 + rs.w, rs.y0 + rs.h] }; });
    return { layers, plan, els, mode, Wp: ctx.Wp, Hp: ctx.Hp };
  };

  /* the integer compositor of the NORMAL mode, over the background (the one canvas `source-over` does, within 1 level for the partial alphas): { rgb: Uint8ClampedArray(n * 3), owner: Int16Array (the last layer with alpha > 0, -1 = none) }.
     opts[k] = { visible, opacidad } per layer (default visible, 100) */
  PT.compose = function (ctx, layers, opts, times) {
    const { n, Wp } = ctx, rgb = new Uint8ClampedArray(n * 3), owner = new Int16Array(n).fill(-1); for (let p = 0; p < n; p++) { rgb[p * 3] = BG[0]; rgb[p * 3 + 1] = BG[1]; rgb[p * 3 + 2] = BG[2]; }
    layers.forEach((L, k) => { const o = opts && opts[k], t0 = times ? performance.now() : 0; if (o && o.visible === false) return; const op = o && o.opacidad != null ? o.opacidad / 100 : 1;
      for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) { const q = (y * L.w + x) * 4, a0 = L.rgba[q + 3]; if (!a0) continue; const p = (y + L.y0) * Wp + x + L.x0, a = a0 * op;
        if (a >= 255) { rgb[p * 3] = L.rgba[q]; rgb[p * 3 + 1] = L.rgba[q + 1]; rgb[p * 3 + 2] = L.rgba[q + 2]; } else for (let c = 0; c < 3; c++) rgb[p * 3 + c] = Math.round((L.rgba[q + c] * a + rgb[p * 3 + c] * (255 - a)) / 255);
        if (a > 0) owner[p] = k; }
      if (times) times[k] = performance.now() - t0; });
    return { rgb, owner };
  };

  /* the fused frame the panel shows, as full-frame RGB bytes (what the flat stack must give) */
  PT.fusedFrame = function (ctx) {
    const fl = M.flat(ctx.fill.scene), { n } = ctx, rgb = new Uint8ClampedArray(n * 3);
    for (let p = 0; p < n; p++) { const on = fl.face[p] !== 0; rgb[p * 3] = on ? Math.floor(fl.rgb[p * 3]) : BG[0]; rgb[p * 3 + 1] = on ? Math.floor(fl.rgb[p * 3 + 1]) : BG[1]; rgb[p * 3 + 2] = on ? Math.floor(fl.rgb[p * 3 + 2]) : BG[2]; }
    return rgb;
  };
})(window.EVO);
