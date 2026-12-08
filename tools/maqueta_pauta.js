/* STAGE 5, 5F maqueta, P2 "THE PAUTA" (request of [U] 2026-12-08, README of 07-stage5 section 1.29): the MEASURES of the two things of the framing that the contrast of the pauta marked as skipped, on the converted maqueta
   (example `proto_maqueta_5f_capas`, row `fondo`, with the fill and the pit): R7 SCALE AND OCCUPATION (what makes up the screen around the hero, how many screens each ambience takes) and R8 VISIBILITY OF THE WALLS (how wide and tall the
   separations between ambiences are). MEASURES, NOT VERDICTS: no threshold, no "ok / bad". Everything here is a function of arrays so that tools/test_maqueta5f_pauta.js can run it on a synthetic map with the answer worked by hand,
   and tools/test_maqueta5f_pauta_mut.js can break it on purpose. Read-only: nothing of src/ or data/ is touched.

   DEFINITIONS (as implemented; README 1.29):
   H                the hero = 4 cells tall (A1047 / A1052) = d.H x the pixel scale of the frame (|vZ| = 8 px per unit of height, = uX = 8 px per cell) = 32 px. One hero measure for everything.
   GROUP            the walkable cells (floor and stairs) whose label (pa_v2, D4) is the group id.
   DISTANCE         to the nearest cell that is not of the group (another group, wall, void, outside the map): Chebyshev (8 neighbours), a neighbour of a non-group cell is at 1.
   "centro"         the cell of the group with the greatest distance (ties: the smallest index). "pegado": among the cells at distance 1, the nearest to "centro" (squared distance in cells; ties: the smallest index); the side = the
                    4-neighbours that are not of the group (N S E W, with what they are), or the diagonal one.
   WIDTH (H)        (2 x the greatest distance - 1) cells / 4.
   SCREEN           16:9, height = round(H / f) px, width = round(height x 16 / 9), f = hero / screen heights (0.10, 0.14, 0.19: PROV); centred on the body of the hero = the feet - H / 2, the feet = the centre of the top of the cell (T.fwd).
   SIX CLASSES of a pixel of the screen (they add up to the pixels of the screen): same = floor or stair (painter class 1, 2, 3) of the hero's group; other = floor or stair of another group (or with no label); wall = wall, cara, pillar
                    (class 4, 5); pit = class 7; void = unpainted inside the frame; outside = outside the frame (NOT void). Hero marker: 16 x 32 px (2 x 4 cells; the width is mine, PROV); hero_px / screen_px.
   RUN (tramo)      a row or a column read left to right / top to bottom: a walkable cell of A, k wall cells (class 3 or 4), a walkable cell of B (B != A), 0 <= k <= 6 (MAXK). k = the WIDTH; k = 0 = the two cells are neighbours: OPEN if the
                    edge has no rail, CLOSED BY A RAIL if it has one (the CALZA counts the open ones: 31 pairs). The HEIGHT of a run = the greatest (top - foot) of its k wall cells (z - soporte; the cara is 1).
   COVERED          per group: 1 - (pixels of the top face of its cells that are visible in the frame) / (the projected area of those cells without occlusion, `sc.paint.area`); and the cells with 0 visible pixels. */
'use strict';
const P = exports;
P.F = [0.10, 0.14, 0.19];          // PROV: hero height / screen height (the project's captures: 0.08-0.19 +- 20 %; 0.14 = heroFrac of the Stage)
P.ASPECT = 16 / 9;
P.MAXK = 6;                        // the widest wall that still pairs two groups
P.HERO_W_CELLS = 2;                // PROV: the width of the hero marker (cells); its height is H
P.POS = ['centro', 'pegado'];
const r4 = (v) => (Number.isFinite(v) ? Math.round(v * 1e4) / 1e4 : v);
const median = (a) => { if (!a.length) return null; const s = a.slice().sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const stats = (a) => (a.length ? { min: r4(Math.min(...a)), median: r4(median(a)), max: r4(Math.max(...a)) } : null);

/* ---------------------------------------------------------------- 1.1 the position of the hero in each group */
/* map = { Wc, Hc, walk: Uint8Array, lab: Int32Array (label of the walkable cells), wall (1 = class 3 or 4), clase }.  Returns { [id]: { cells, maxDist, widthCells, centre: { i, x, y, dist }, side: { i, x, y, dist, sides: ['N: wall', ...], diag } } } */
P.groupGeometry = function (map, ids) {
  const { Wc, Hc, walk, lab } = map, N = Wc * Hc, out = {}, D8 = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]], D4 = [['N', -1, 0], ['S', 1, 0], ['E', 0, 1], ['W', 0, -1]];
  for (const g of ids) {
    const inG = new Uint8Array(N), cells = []; for (let i = 0; i < N; i++) if (walk[i] && lab[i] === g) { inG[i] = 1; cells.push(i); }
    const dist = new Int16Array(N); let q = [];
    for (const i of cells) { const y = (i / Wc) | 0, x = i - y * Wc; let edge = false; for (const [dy, dx] of D8) { const yy = y + dy, xx = x + dx; if (yy < 0 || xx < 0 || yy >= Hc || xx >= Wc || !inG[yy * Wc + xx]) { edge = true; break; } } if (edge) { dist[i] = 1; q.push(i); } }
    for (let d = 1; q.length; d++) { const nx = []; for (const i of q) { const y = (i / Wc) | 0, x = i - y * Wc; for (const [dy, dx] of D8) { const yy = y + dy, xx = x + dx; if (yy < 0 || xx < 0 || yy >= Hc || xx >= Wc) continue; const j = yy * Wc + xx; if (inG[j] && !dist[j]) { dist[j] = d + 1; nx.push(j); } } } q = nx; }
    let best = -1, bi = -1; for (const i of cells) if (dist[i] > best) { best = dist[i]; bi = i; }   // cells are in index order: the first of the greatest = the smallest index
    const cx = bi % Wc, cy = (bi / Wc) | 0; let si = -1, sd = Infinity; for (const i of cells) if (dist[i] === 1) { const x = i % Wc, y = (i / Wc) | 0, dd = (x - cx) * (x - cx) + (y - cy) * (y - cy); if (dd < sd) { sd = dd; si = i; } }
    const sx = si % Wc, sy = (si / Wc) | 0, sides = []; for (const [nm, dy, dx] of D4) { const yy = sy + dy, xx = sx + dx; if (yy < 0 || xx < 0 || yy >= Hc || xx >= Wc) sides.push(nm + ': outside the map'); else { const j = yy * Wc + xx; if (!inG[j]) sides.push(nm + ': ' + (map.wall[j] ? 'wall' : map.walk[j] ? 'floor of group ' + lab[j] : 'void / not walkable')); } }
    out[g] = { cells: cells.length, maxDist: best, widthCells: 2 * best - 1, centre: { i: bi, x: cx, y: cy, dist: best }, side: { i: si, x: sx, y: sy, dist: 1, sides, diagonalOnly: sides.length === 0 } };
  }
  return out; };

/* ---------------------------------------------------------------- 1.1 the screen and what is in it */
/* a screen of the fraction f around the point (cx, cy) of the frame (px of the buffer): { x0, y0, w, h } whole pixels */
P.screen = function (cx, cy, f, heroH, aspect) { const h = Math.round(heroH / f), w = Math.round(h * (aspect || P.ASPECT)); return { x0: Math.round(cx - w / 2), y0: Math.round(cy - h / 2), w, h }; };
/* fr = { Wp, Hp, box: [r0, r1, c0, c1] (the frame), cls, face, grp (Int16, -1 none) }.  The six counts of a screen for the group g. `o.outsideAsVoid` is for the mutation test only. */
P.count = function (fr, s, g, o) {
  o = o || {}; const { Wp, box, cls, face, grp } = fr, r0 = box[0], r1 = box[1], c0 = box[2], c1 = box[3], R = { same: 0, other: 0, wall: 0, pit: 0, void: 0, outside: 0 };
  for (let y = s.y0; y < s.y0 + s.h; y++) for (let x = s.x0; x < s.x0 + s.w; x++) {
    if (y < r0 || y >= r1 || x < c0 || x >= c1) { if (o.outsideAsVoid) R.void++; else R.outside++; continue; }
    const p = y * Wp + x; if (!face[p]) { R.void++; continue; } const c = cls[p];
    if (c === 7) R.pit++; else if (c === 4 || c === 5) R.wall++; else if (grp[p] === g) R.same++; else R.other++; }
  return R; };

/* ---------------------------------------------------------------- 1.2a the runs between the groups */
/* map as above plus wallH (Float32Array: top - foot of each wall cell) and open(i, j) -> true when the edge between the neighbouring walkable cells i, j has no rail.  Returns the list of runs. */
P.runs = function (map, o) {
  o = o || {}; const maxK = o.maxK === undefined ? P.MAXK : o.maxK, { Wc, Hc, walk, lab, wall, wallH } = map, out = [], open = map.open || (() => true);
  const scan = (axis) => { const L1 = axis === 'row' ? Hc : Wc, L2 = axis === 'row' ? Wc : Hc, at = (a, b) => (axis === 'row' ? a * Wc + b : b * Wc + a);
    for (let a = 0; a < L1; a++) for (let b = 0; b < L2; b++) { const i = at(a, b); if (!walk[i] || lab[i] < 0) continue; let k = 0, h = 0, e = b + 1;
      while (e < L2 && wall[at(a, e)] && k <= maxK + 1) { k++; h = Math.max(h, wallH[at(a, e)]); e++; }
      if (e >= L2 || k > maxK) continue; const j = at(a, e); if (!walk[j] || lab[j] < 0 || lab[j] === lab[i]) continue;
      const A = lab[i], B = lab[j]; out.push({ a: Math.min(A, B), b: Math.max(A, B), k, h: k ? h : 0, axis, i, j, rail: k === 0 && !open(i, j) }); } };
  scan('row'); scan('col'); return out; };
/* the table of the pairs: n, open / hard / rail, width and height */
P.pairs = function (runs, H) {
  const m = new Map(); for (const r of runs) { const k = r.a + '-' + r.b; if (!m.has(k)) m.set(k, { a: r.a, b: r.b, runs: [] }); m.get(k).runs.push(r); }
  const rows = []; for (const [key, v] of [...m].sort((p, q) => p[1].a - q[1].a || p[1].b - q[1].b)) { const R = v.runs, n = R.length, open = R.filter((r) => r.k === 0 && !r.rail).length, rail = R.filter((r) => r.rail).length, hard = R.filter((r) => r.k >= 1), hh = hard.map((r) => r.h);
    rows.push({ pair: key, a: v.a, b: v.b, n, open, hard: hard.length, rail, pctOpen: r4(100 * open / n), pctHard: r4(100 * hard.length / n), pctRail: r4(100 * rail / n), width: stats(R.map((r) => r.k)), widthHard: stats(hard.map((r) => r.k)),
      heightCells: stats(hh), heightH: hh.length ? { min: r4(Math.min(...hh) / H), median: r4(median(hh) / H), max: r4(Math.max(...hh) / H) } : null }); }
  return rows; };

/* ---------------------------------------------------------------- 1.2b the covered floor of a group */
/* cells = [{ i, lab }] (walkable), tid / face / cls of the flat, area[i] (the projected area of a cell without occlusion).  Per group: cells, visible px, area, % covered, cells with 0 visible px */
P.covered = function (fr, cells, area, ids) {
  const vis = new Map(); const { Wp, Hp, tid, face, cls } = fr; for (let p = 0; p < Wp * Hp; p++) if (face[p] === 1 && cls[p] >= 1 && cls[p] <= 3 && tid[p] >= 0) vis.set(tid[p], (vis.get(tid[p]) || 0) + 1);
  const out = {}; for (const g of ids) out[g] = { cells: 0, visible: 0, area: 0, zero: 0 };
  for (const c of cells) { const o = out[c.lab]; if (!o) continue; const v = vis.get(c.i) || 0, a = area[c.i] || 0; o.cells++; o.visible += v; o.area += a; if (v === 0) o.zero++; }
  for (const g of ids) { const o = out[g]; o.pctCovered = o.area ? r4(100 * (1 - o.visible / o.area)) : null; o.pctVisible = o.area ? r4(100 * o.visible / o.area) : null; }
  return out; };

/* ---------------------------------------------------------------- the whole measure on the converted maqueta */
/* ctx = tools/maqueta_capas_checks.js setup(); o = { conv ('fondo'), noPit, heroH, maxK, outsideAsVoid } (the options are for the mutation test; the real run uses none). */
P.measure = function (ctx, o) {
  o = o || {}; const { E, K, MQ, d, et, S } = ctx, PNT = E.s5.paint, conv = o.conv || 'fondo', C = K.convert(S, conv), T = C.T, Wc = C.Wc, Hc = C.Hc, N = C.N, sc = K.paint(C);
  const F = conv === 'fondo' ? K.fill(C, sc, { pit: !o.noPit, after: false }) : { scene: sc, filled: [], pit: [], voided: [] }, fl = MQ.flat(F.scene), frame = PNT.frame(fl), box = frame.box, { Wp, Hp } = sc.paint;
  const pxPerCell = Math.abs(T.uX), pxPerHeight = Math.abs(T.vZ), heroH = o.heroH || d.H * pxPerHeight;
  // the maps of the converted layers (identity = the cell index)
  const walk = new Uint8Array(N), lab = new Int32Array(N).fill(-1), wall = new Uint8Array(N), wallH = new Float32Array(N), clase = new Uint8Array(N), cellsW = [];
  for (const e of C.etiquetas) lab[e.i] = e.lab; for (const n of ['piso', 'escaleras']) for (const e of C[n]) { clase[e.i] = e.k; if (e.walk) { walk[e.i] = 1; cellsW.push({ i: e.i, lab: e.lab, e }); } }
  for (const e of C.muros) { clase[e.i] = e.k; wall[e.i] = 1; wallH[e.i] = e.z - e.base; }
  const blocked = new Set(); for (const r of C.rails) { const g = r.f + [-1, 1, 0, 0][r.side], h = r.c + [0, 0, 1, -1][r.side]; if (g < 0 || h < 0 || g >= Hc || h >= Wc) continue; const a = r.f * Wc + r.c, b = g * Wc + h; blocked.add(a * N + b); blocked.add(b * N + a); }
  const map = { Wc, Hc, walk, lab, wall, wallH, clase, open: (i, j) => !blocked.has(i * N + j) };
  const ids = et.groups.filter((g) => g.id < 100 || true).map((g) => g.id), name = Object.fromEntries(et.groups.map((g) => [g.id, g.name]));
  // the frame: class, face, group of every pixel of the buffer
  const grp = new Int16Array(Wp * Hp).fill(-1); for (let p = 0; p < Wp * Hp; p++) if (fl.face[p] && fl.tid[p] >= 0 && fl.cls[p] >= 1 && fl.cls[p] <= 3) grp[p] = et.lab[fl.tid[p]];
  const fr = { Wp, Hp, box, cls: fl.cls, face: fl.face, grp, tid: fl.tid };
  const geo = P.groupGeometry(map, ids), elOf = new Map(cellsW.map((c) => [c.i, c.e]));
  const R = { meta: { frame: { w: frame.w, h: frame.h, box }, pxPerCell, pxPerHeight, H_cells: d.H, H_px: heroH, heroMarker: [P.HERO_W_CELLS * pxPerCell, heroH], f: P.F, aspect: '16:9', maxK: o.maxK === undefined ? P.MAXK : o.maxK, groups: ids.length, conv, pit: !o.noPit, painted: fl.painted, pitPx: F.pit.length, filledPx: F.filled.length } };
  // pixels of each group's floor / stairs in the frame (bbox, count)
  const gpx = {}; for (const g of ids) gpx[g] = { px: 0, x0: Infinity, y0: Infinity, x1: -1, y1: -1 };
  for (let y = box[0]; y < box[1]; y++) for (let x = box[2]; x < box[3]; x++) { const g = grp[y * Wp + x]; if (g >= 0 && gpx[g]) { const q = gpx[g]; q.px++; if (x < q.x0) q.x0 = x; if (x > q.x1) q.x1 = x; if (y < q.y0) q.y0 = y; if (y > q.y1) q.y1 = y; } }
  R.groups = ids.map((g) => { const G = geo[g], q = gpx[g]; return { id: g, name: name[g], cells: G.cells, px: q.px, bboxPx: q.px ? [q.x1 - q.x0 + 1, q.y1 - q.y0 + 1] : null, maxDist: G.maxDist, widthCells: G.widthCells, widthH: r4(G.widthCells / d.H), centre: G.centre, side: G.side }; });
  R.occupancy = []; R.scale = [];
  for (const g of ids) { const G = geo[g], q = gpx[g];
    for (const f of P.F) { const s0 = P.screen(0, 0, f, heroH); R.scale.push({ group: g, name: name[g], f, screenW: s0.w, screenH: s0.h, screensWide: q.px ? r4((q.x1 - q.x0 + 1) / s0.w) : null, screensTall: q.px ? r4((q.y1 - q.y0 + 1) / s0.h) : null, widthH: r4(G.widthCells / d.H) }); }
    for (const pos of P.POS) { const cell = pos === 'centro' ? G.centre : G.side, e = elOf.get(cell.i), feetU = e.u, feetV = e.v;
      for (const f of P.F) { const s = P.screen(feetU, feetV - heroH / 2, f, heroH), c = P.count(fr, s, g, { outsideAsVoid: o.outsideAsVoid }), tot = s.w * s.h, hero = P.HERO_W_CELLS * pxPerCell * heroH;
        const pct = (v) => r4(100 * v / tot); R.occupancy.push({ group: g, name: name[g], pos, cell: [cell.x, cell.y], feet: [r4(feetU), r4(feetV)], f, screen: s, screenPx: tot, ...c, pct: { same: pct(c.same), other: pct(c.other), wall: pct(c.wall), pit: pct(c.pit), void: pct(c.void), outside: pct(c.outside) }, sumPct: r4(pct(c.same) + pct(c.other) + pct(c.wall) + pct(c.pit) + pct(c.void) + pct(c.outside)), heroPx: hero, heroOverScreen: r4(hero / tot) }); } } }
  // 1.2
  const runs = P.runs(map, { maxK: o.maxK }); R.pairs = P.pairs(runs, d.H); R.runsTotal = runs.length;
  R.covered = ids.map((g) => ({ id: g, name: name[g], ...P.covered(fr, cellsW.map((c) => ({ i: c.i, lab: c.lab })), sc.paint.area, ids)[g] }));
  R._fr = fr; R._map = map; R._runs = runs; R._C = C; R._fl = fl; R._frame = frame; R._geo = geo; R._F = F; R._sc = sc;   // the test reads these; they are not written to pauta.json
  return R; };
P.toJSON = (R) => { const o = { ...R }; for (const k of Object.keys(o)) if (k[0] === '_') delete o[k]; return o; };
