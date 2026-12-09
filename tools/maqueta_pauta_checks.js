/* STAGE 5, 5F maqueta, P2 "THE PAUTA": the CHECKS of tools/maqueta_pauta.js as a function of the context and of the options, so that tools/test_maqueta5f_pauta.js runs them as they are and tools/test_maqueta5f_pauta_mut.js runs them
   again on a measure broken on purpose (the measure takes its options from `o.measure`: outsideAsVoid, maxK, heroH, conv, noPit; none of them is used by the real run).
     G1f  the frame the measure reads (row fondo, fill, pit) = the sha256 of the frame of origin/main (the capas example as drawn today)
     G3a  the six percentages of every screen add up to 100 and its integer pixels add up to the pixels of the screen; the screen is centred on the body of the hero
     G3b  two runs give the same bytes of pauta.json; the committed file = a fresh run (checked by the test file)
     G3c  OUTSIDE the frame is not VOID: an independent recount (rectangle arithmetic for outside, a loop over the painted buffer for void / pit / wall / same / other) of the six classes of every one of the 174 screens
     G3d  a synthetic map with the answers worked by hand: gaps 0, 1, 3, 2, one gap of 8 cells that does not pair (cap 6), different wall heights, a rail, a vertical run, a reversed run (symmetry); width, height, % hard, % open exact
     G3e  the open contacts of the table = the CALZA of tools/maqueta_capas_checks.js (the 31 pairs and their counts); X4-X5, X5-X6, X4-X6 are in the table
     G3f  a screen over the WHOLE frame: 1399 pit pixels, 0 unpainted pixels enclosed (an independent flood from the border of the frame)
     G3g  the screen height = 32 / f (+-1 px) and the hero is 32 px = 4 cells x the 8 px of the frame
     G3h  the group geometry: for the 29 groups the centre is the greatest Chebyshev ball inside the group (a summed-area table), the pegado is at distance 1, nothing of the group has a bigger ball */
'use strict';
const crypto = require('crypto'), P = require('./maqueta_pauta.js'), M = require('./measure_maqueta5f_pauta.js'), X = require('./maqueta_capas_checks.js');
const sha = (a) => crypto.createHash('sha256').update(Buffer.from(a.buffer, a.byteOffset, a.byteLength)).digest('hex');
exports.FRAME = 'e7e349b857a93327906e59c173070981404f59f920b38560a8cc5090ae6918b7';   // h20 patch (2026-12-09), before it 46f7cfa24c9f6831..   // the frame of the capas example (fondo, fill and pit), the same on origin/main 086a4c5
exports.HERO_PX = 32;

/* the synthetic map (30 x 16 cells; every row of runs is alone in its row, the rows between are void, so the columns do not read them) */
exports.synthetic = function () {
  const Wc = 30, Hc = 16, N = Wc * Hc, walk = new Uint8Array(N), lab = new Int32Array(N).fill(-1), wall = new Uint8Array(N), wallH = new Float32Array(N), blocked = new Set();
  const W = (r, c, g) => { walk[r * Wc + c] = 1; lab[r * Wc + c] = g; }, K = (r, c, h) => { wall[r * Wc + c] = 1; wallH[r * Wc + c] = h; };
  W(0, 0, 1); W(0, 1, 2);                                                                 // k 0, open
  W(2, 0, 1); K(2, 1, 3); W(2, 2, 2);                                                     // k 1, h 3
  W(4, 0, 1); K(4, 1, 2); K(4, 2, 5); K(4, 3, 4); W(4, 4, 2);                             // k 3, h 5 (the tallest of the three)
  W(6, 0, 1); for (let c = 1; c <= 8; c++) K(6, c, 9); W(6, 9, 3);                        // k 8: does not pair (cap 6)
  W(8, 0, 2); K(8, 1, 4); K(8, 2, 4); W(8, 3, 3);                                         // pair 2-3, k 2, h 4
  W(10, 0, 1); W(10, 1, 2); blocked.add(10 * Wc + 0 + ',' + (10 * Wc + 1)); blocked.add((10 * Wc + 1) + ',' + (10 * Wc + 0));   // k 0 closed by a rail
  W(12, 0, 1); K(12, 1, 7); W(12, 2, 2);                                                  // k 1, h 7
  W(14, 0, 2); K(14, 1, 2); W(14, 2, 1);                                                  // the reverse order: 2 W 1, k 1, h 2
  W(0, 20, 4); K(1, 20, 2); W(2, 20, 5);                                                  // a column: 4 / wall / 5, k 1, h 2
  for (let r = 1; r <= 5; r++) for (let c = 22; c <= 26; c++) W(r, c, 7);                 // a 5 x 5 block of the group 7
  return { Wc, Hc, walk, lab, wall, wallH, open: (i, j) => !blocked.has(i + ',' + j) }; };
/* the answers, by hand (H = 4 cells): pair 1-2 = rows 0, 2, 4, 10, 12, 14: widths 0 1 3 0 1 1, hard 1 3 1 1, heights 3 5 7 2; pair 2-3 = row 8; pair 4-5 = the column; 1-3 = nothing */
exports.EXPECT = {
  '1-2': { n: 6, open: 1, hard: 4, rail: 1, pctOpen: 16.6667, pctHard: 66.6667, width: { min: 0, median: 1, max: 3 }, widthHard: { min: 1, median: 1, max: 3 }, heightCells: { min: 2, median: 4, max: 7 }, heightH: { min: 0.5, median: 1, max: 1.75 } },
  '2-3': { n: 1, open: 0, hard: 1, rail: 0, pctOpen: 0, pctHard: 100, width: { min: 2, median: 2, max: 2 }, widthHard: { min: 2, median: 2, max: 2 }, heightCells: { min: 4, median: 4, max: 4 }, heightH: { min: 1, median: 1, max: 1 } },
  '4-5': { n: 1, open: 0, hard: 1, rail: 0, pctOpen: 0, pctHard: 100, width: { min: 1, median: 1, max: 1 }, widthHard: { min: 1, median: 1, max: 1 }, heightCells: { min: 2, median: 2, max: 2 }, heightH: { min: 0.5, median: 0.5, max: 0.5 } } };

exports.run = function (ctx, o) {
  o = o || {}; const mo = o.measure || {}, { d, et } = ctx, R = {}, M0 = P.measure(ctx, mo), fr = M0._fr, fl = M0._fl, box = fr.box, Wp = fr.Wp;
  const entries = M0.occupancy;
  // G1f
  { const h = sha(M0._frame.rgba); R.G1f = { ok: h === exports.FRAME, hash: h, expected: exports.FRAME }; }
  // G3a
  { let bad = 0, first = null, off = 0; for (const e of entries) { const s = e.same + e.other + e.wall + e.pit + e.void + e.outside, ps = Math.abs(e.sumPct - 100); if (s !== e.screenPx || e.screenPx !== e.screen.w * e.screen.h || ps > 0.0006) { bad++; first = first || { group: e.group, pos: e.pos, f: e.f, s, px: e.screenPx, sumPct: e.sumPct }; }
      const cx = e.screen.x0 + e.screen.w / 2, cy = e.screen.y0 + e.screen.h / 2; if (Math.abs(cx - e.feet[0]) > 0.51 || Math.abs(cy - (e.feet[1] - exports.HERO_PX / 2)) > 0.51) off++; }
    R.G3a = { ok: bad === 0 && off === 0 && entries.length === 29 * 2 * 3, entries: entries.length, bad, notCentred: off, first }; }
  // G3b: a second measure of the same context
  { const a = M.json(M0), b = M.json(P.measure(ctx, mo)); R.G3b = { ok: a === b, sha: crypto.createHash('sha256').update(a).digest('hex') }; R.json = a; }
  // G3c: the independent recount
  { const { Hc, Wc } = ctx.d, N = Wc * Hc, labOf = et.lab, r0 = box[0], r1 = box[1], c0 = box[2], c1 = box[3]; let bad = 0, first = null, outsideAny = 0, voidFromOutside = 0;
    for (const e of entries) { const s = e.screen, cnt = { same: 0, other: 0, wall: 0, pit: 0, void: 0 }; const ix0 = Math.max(s.x0, c0), ix1 = Math.min(s.x0 + s.w, c1), iy0 = Math.max(s.y0, r0), iy1 = Math.min(s.y0 + s.h, r1);
      const inside = Math.max(0, ix1 - ix0) * Math.max(0, iy1 - iy0), outside = s.w * s.h - inside; if (outside > 0) outsideAny++;
      for (let y = iy0; y < iy1; y++) for (let x = ix0; x < ix1; x++) { const p = y * Wp + x; if (!fl.face[p]) { cnt.void++; continue; } const c = fl.cls[p];
        if (c === 7) cnt.pit++; else if (c === 4 || c === 5) cnt.wall++; else if (labOf[fl.tid[p]] === e.group) cnt.same++; else cnt.other++; }
      const ok = cnt.same === e.same && cnt.other === e.other && cnt.wall === e.wall && cnt.pit === e.pit && cnt.void === e.void && outside === e.outside; if (outside > 0 && e.void > cnt.void) voidFromOutside++;
      if (!ok) { bad++; first = first || { group: e.group, pos: e.pos, f: e.f, got: { same: e.same, other: e.other, wall: e.wall, pit: e.pit, void: e.void, outside: e.outside }, want: { ...cnt, outside } }; } }
    R.G3c = { ok: bad === 0 && outsideAny > 0, bad, screensWithOutside: outsideAny, voidInflatedByOutside: voidFromOutside, first }; }
  // G3d: the synthetic map
  { const m = exports.synthetic(), runs = P.runs(m, { maxK: mo.maxK }), rows = P.pairs(runs, 4), by = Object.fromEntries(rows.map((r) => [r.pair, r])), why = []; const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    for (const [k, w] of Object.entries(exports.EXPECT)) { const r = by[k]; if (!r) { why.push(k + ' missing'); continue; } for (const f of Object.keys(w)) if (!eq(r[f], w[f])) why.push(`${k}.${f}: ${JSON.stringify(r[f])} != ${JSON.stringify(w[f])}`); }
    if (by['1-3']) why.push('1-3 paired through a wall of 8 cells (cap ' + P.MAXK + '): ' + JSON.stringify(by['1-3'].width)); if (rows.length !== 3) why.push('pairs ' + rows.length + ' (expected 3: 1-2, 2-3, 4-5)');
    // symmetry: the same runs read with the groups swapped (labels 1<->2) give the same table with the pair names exchanged
    { const sw = { ...m, lab: m.lab.map((g) => (g === 1 ? 2 : g === 2 ? 1 : g)) }, rs = P.pairs(P.runs(sw, { maxK: mo.maxK }), 4), by2 = Object.fromEntries(rs.map((r) => [r.pair, r])); if (!by2['1-2'] || by2['1-2'].n !== by['1-2'].n || !eq(by2['1-2'].width, by['1-2'].width) || !eq(by2['1-2'].heightCells, by['1-2'].heightCells)) why.push('the table is not symmetric under 1 <-> 2'); }
    // the geometry of the block 7 (5 x 5): centre (24, 3) distance 3, width 5 cells = 1.25 H, pegado = the ring cell nearest the centre with the lowest index = (24, 1), its north is void
    const G = P.groupGeometry(m, [7])[7]; if (!(G.cells === 25 && G.maxDist === 3 && G.widthCells === 5 && G.centre.x === 24 && G.centre.y === 3 && G.side.x === 24 && G.side.y === 1 && G.side.sides.join() === 'N: void / not walkable')) why.push('block 7: ' + JSON.stringify(G));
    R.G3d = { ok: why.length === 0, why, pairs: rows.map((r) => r.pair) }; }
  // G3e: the CALZA
  { const pc = ctx.base.pairCount, calza = new Map([...pc].filter(([k]) => { const [a, b] = k.split('-'); return a !== b; })), open = new Map(M0.pairs.filter((r) => r.open > 0).map((r) => [r.pair, r.open])), why = [];
    for (const [k, v] of calza) if (open.get(k) !== v) why.push(`${k}: calza ${v} measured ${open.get(k)}`); for (const [k, v] of open) if (!calza.has(k)) why.push(`${k}: measured ${v} not in the calza`); const has = (p) => M0.pairs.some((r) => r.pair === p);
    R.G3e = { ok: why.length === 0 && calza.size === 31 && has('4-5') && has('5-6') && has('4-6'), calzaPairs: calza.size, why: why.slice(0, 5), tableRows: M0.pairs.length, withRails: M0.pairs.filter((r) => r.rail).length }; }
  // G3f: a screen over the whole frame
  { const s = { x0: box[2], y0: box[0], w: box[3] - box[2], h: box[1] - box[0] }, c = P.count(fr, s, -2, {}), { Hp } = fr;
    // the unpainted pixels of the frame that no flood from its border reaches (enclosed holes), independent of K.holes
    const reach = new Uint8Array(Wp * Hp), q = []; const seed = (p) => { if (!fl.face[p] && !reach[p]) { reach[p] = 1; q.push(p); } };
    for (let x = box[2]; x < box[3]; x++) { seed(box[0] * Wp + x); seed((box[1] - 1) * Wp + x); } for (let y = box[0]; y < box[1]; y++) { seed(y * Wp + box[2]); seed(y * Wp + box[3] - 1); }
    while (q.length) { const p = q.pop(), y = (p / Wp) | 0, x = p - y * Wp; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const xx = x + dx, yy = y + dy; if (xx < box[2] || xx >= box[3] || yy < box[0] || yy >= box[1]) continue; const pp = yy * Wp + xx; if (!fl.face[pp] && !reach[pp]) { reach[pp] = 1; q.push(pp); } } }
    let enclosed = 0, voidOutside = 0; for (let y = box[0]; y < box[1]; y++) for (let x = box[2]; x < box[3]; x++) { const p = y * Wp + x; if (!fl.face[p]) { if (reach[p]) voidOutside++; else enclosed++; } }
    R.G3f = { ok: c.pit === 1399 && enclosed === 0 && c.outside === 0 && c.void === voidOutside, pit: c.pit, enclosed, void: c.void, voidReachingTheBorder: voidOutside, outside: c.outside }; }
  // G3g
  { const px8 = Math.abs(ctx.K.convert(ctx.S, 'fondo').T.uX), px8z = Math.abs(ctx.K.convert(ctx.S, 'fondo').T.vZ); let bad = 0; for (const e of entries) if (Math.abs(e.screen.h - exports.HERO_PX / e.f) > 1) bad++;
    R.G3g = { ok: bad === 0 && M0.meta.H_px === exports.HERO_PX && d.H * px8z === 32 && px8 === 8 && M0.meta.heroMarker[0] === 16 && M0.meta.heroMarker[1] === 32 && entries.every((e) => e.heroPx === 16 * 32), bad, H_px: M0.meta.H_px, pxPerCell: px8, pxPerHeight: px8z, hero: M0.meta.heroMarker }; }
  // G3h: the group geometry, independent: the Chebyshev ball by a summed-area table
  { const { Wc, Hc } = d, N = Wc * Hc, walk = M0._map.walk, lab = M0._map.lab, why = [];
    for (const g of M0.groups) { const sat = new Int32Array((Wc + 1) * (Hc + 1)); for (let y = 0; y < Hc; y++) for (let x = 0; x < Wc; x++) { const i = y * Wc + x; sat[(y + 1) * (Wc + 1) + x + 1] = (walk[i] && lab[i] === g.id ? 1 : 0) + sat[y * (Wc + 1) + x + 1] + sat[(y + 1) * (Wc + 1) + x] - sat[y * (Wc + 1) + x]; }
      const full = (x, y, r) => { const x0 = x - r, y0 = y - r, x1 = x + r, y1 = y + r; if (x0 < 0 || y0 < 0 || x1 >= Wc || y1 >= Hc) return false; const s = sat[(y1 + 1) * (Wc + 1) + x1 + 1] - sat[y0 * (Wc + 1) + x1 + 1] - sat[(y1 + 1) * (Wc + 1) + x0] + sat[y0 * (Wc + 1) + x0]; return s === (2 * r + 1) * (2 * r + 1); };
      let best = 0, bi = -1; for (let i = 0; i < N; i++) if (walk[i] && lab[i] === g.id) { const x = i % Wc, y = (i / Wc) | 0; let r = 0; while (full(x, y, r)) r++; if (r > best) { best = r; bi = i; } }     // r = the distance (the ball of radius r - 1 is in the group)
      if (g.maxDist !== best || g.centre.i !== bi || g.widthCells !== 2 * best - 1) why.push(`${g.name}: maxDist ${g.maxDist} vs ${best}, centre ${g.centre.i} vs ${bi}`);
      const sx = g.side.i % Wc, sy = (g.side.i / Wc) | 0; if (!(walk[g.side.i] && lab[g.side.i] === g.id && !full(sx, sy, 1))) why.push(`${g.name}: pegado ${g.side.i} is not at distance 1`);
      let nearest = Infinity; for (let i = 0; i < N; i++) if (walk[i] && lab[i] === g.id) { const x = i % Wc, y = (i / Wc) | 0; if (!full(x, y, 1)) nearest = Math.min(nearest, (x - g.centre.x) ** 2 + (y - g.centre.y) ** 2); }
      if ((sx - g.centre.x) ** 2 + (sy - g.centre.y) ** 2 !== nearest) why.push(`${g.name}: pegado is not the nearest ring cell to the centre`); }
    R.G3h = { ok: why.length === 0 && M0.groups.length === 29, groups: M0.groups.length, why: why.slice(0, 5) }; }
  R.M = M0; return R; };
exports.KEYS = ['G1f', 'G3a', 'G3b', 'G3c', 'G3d', 'G3e', 'G3f', 'G3g', 'G3h'];
