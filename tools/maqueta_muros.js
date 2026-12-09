/* STAGE 5, 5F maqueta, P3, part B "WALLS AND DETAILS: MEASURE AND LABEL" (request of [U] 2026-12-09, README of 07-stage5 section 1.30). Pure functions of arrays (so tools/test_maqueta5f_capas_pack.js can run them on a synthetic map with the answer worked by hand
   and the mutation test can break them). MEASURES AND LABELS, NO THRESHOLDS, NO VERDICTS. Building the thickness 0.4 / 0.8 of A1221 and deciding the "base of the pillar" are POLISH (decision of [U] 2026-12-09 01:15): not measured, not built here.
   GRID = { Wc, Hc, clase (Uint8: 0 void, 1 floor, 2 stair, 3 wall, 4 cara), lab (Int32: the group of pa_v2 of the cell, -1 none) }; fn(g) = the function of a group (the table below).
   DEFINITIONS (as implemented):
     RUN          the maximal row (or column) of consecutive wall cells (clase 3) that contains a wall cell; the cells just beyond its two ends are its ENDS: `floor` (clase 1 or 2), `void` (clase 0 or outside the map), `cara` (clase 4) or `wall` (never, by maximality).
     THICKNESS    of a wall cell = min(its horizontal run, its vertical run) in cells; ties: the horizontal run decides the class. The CLASS of the cell = the class of that run: interior = floor | floor (rooms equal or not), externo = floor | void,
                  otro = anything else (void | void, an end that is a cara). The cara (clase 4) is not a wall here. The function pair = the functions of the rooms at the two ends (externo: room | vacio).
     JUNCTION     (union) = the open contacts between two groups of pa_v2 (4-neighbour pairs of walkable cells, no rail between them): a corridor and each of its two rooms (5 corridors x 2) and each connector with its two rooms (9, both openings in ONE union);
                  an APERTURE = the open contacts of one pair grouped along the border (contiguous edges); width = its number of edges (cells); JAMBAS = the wall cells (clase 3) that are 4-neighbours of the aperture at its two ends (up to 4: the two cells beyond each end,
                  one on each side of the border); a jamba TOUCHES a pillar when its unit square meets the cap square of a pillar (closed: edge or corner contact counts; `overlap` = positive area).
     ELBOW        a wall cell with exactly two wall 4-neighbours, one in N or S and one in E or W (an L corner); `bulk` = a wall cell with three or more wall neighbours on both axes (the inside of a thick wall, a T or a cross), reported apart. The function of an elbow = the functions of the rooms on the floor / stair cells of its 3 x 3 window (several: joined with ' / '; none: `sin sala`): the label of a wall cell itself is not a room. An elbow TOUCHES a pillar as above.
     FACE HEIGHT  of a wall (clase 3 or 4 painted as wall) with a south face: z - hs in cells (x 8 px = px), the south face is VISIBLE in the frame of main when at least one pixel of face 2 of that cell is painted; the room that LOOKS = the room of the cell to the south (y + 1), `sin sala` if it is not a floor / stair cell. */
'use strict';
const W = exports;
const r4 = (v) => (Number.isFinite(v) ? Math.round(v * 1e4) / 1e4 : v), median = (a) => { if (!a.length) return null; const s = a.slice().sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const stats = (a) => (a.length ? { n: a.length, min: r4(Math.min(...a)), median: r4(median(a)), max: r4(Math.max(...a)) } : { n: 0, min: null, median: null, max: null });

/* ---------------------------------------------------------------- the functions of the rooms: the words of [U] of 25-nov (PASE_2_5D_muros.md, message 6), as they were written */
W.WORDS = {
  hubCaptura: { ids: [19, 20, 25, 3, 17, 1, 18, 2], fn: 'captura', text: 'hub 19, 20, 25, y 3 y los pares [17, 1] y [18,2], estos son 100% captura' },
  mostrar: { ids: [4, 5, 6, 25], fn: 'mostrar', text: '4,5,6, 25 son terreno elevado -> funcion mostrar o POI' },
  captura: { ids: [9, 20, 25, 3, 17, 1, 18, 2], fn: 'captura', text: '9, 20, 25, 3, [17, 1] y [18,2] son cuartos de captura -> funcion captura' },
  avanzar: { ids: [0, 10, 11, 12, 13, 24], fn: 'avanzar', text: '0,10,11,12,13, 24 son corredores -> funcion avanzar' } };
/* groups = et.groups ({ id, name, kind, ... }).  The table: one row per group of pa_v2 plus the ids named by [U] that pa_v2 does not have; the CONTRADICTIONS as found (registered, not resolved) */
W.functionTable = function (groups, mutate) {
  const byId = {}, rows = [], ids = new Set(groups.map((g) => g.id)), all = new Set(groups.map((g) => g.id)); for (const k of Object.keys(W.WORDS)) for (const id of W.WORDS[k].ids) all.add(id);
  for (const id of [...all].sort((a, b) => a - b)) { const g = groups.find((x) => x.id === id), src = [], fn = []; for (const [k, w] of Object.entries(W.WORDS)) if (w.ids.includes(id)) { src.push(k); if (!fn.includes(w.fn)) fn.push(w.fn); }
    const row = { id, name: g ? g.name : null, kind: g ? g.kind : null, cells: g ? g.cells || g.n || null : null, inPaV2: ids.has(id), fn: fn.sort(), sources: src, status: !ids.has(id) ? 'sin resolver' : fn.length ? 'declarado' : 'sin declarar', notes: [] };
    if (id === 19 || id === 9) row.notes.push('a'); if (fn.length > 1) row.notes.push('b'); if (!ids.has(id)) row.notes.push('c'); if (ids.has(id) && !fn.length) row.notes.push('d'); rows.push(row); byId[id] = row; }
  if (mutate) { mutate(rows); for (const r of rows) byId[r.id] = r; }   // test hook (the mutation test swaps functions)
  const g = (id) => groups.find((x) => x.id === id), contradictions = [
    { code: 'a', text: `"19" in the hub phrase and "9" in the capture phrase: in pa_v2 19 = ${g(19) ? g(19).name + ' (room, ' + (g(19).cells || g(19).n) + ' cells)' : 'absent'} and 9 = ${g(9) ? g(9).name + ' (' + g(9).kind + ', ' + (g(9).cells || g(9).n) + ' cells)' : 'absent'}; 19 is not in the capture list and 9 is not in the hub list; both are labelled with the function of the phrase that names them (not resolved)` },
    { code: 'b', text: `25 (${g(25) ? g(25).name : 'absent'}) is named as "mostrar" (elevated terrain) and as "captura" (hub and capture rooms): labelled with BOTH functions (the function is not exclusive)` },
    { code: 'c', text: `the pairs [17, 1] and [18, 2]: the ids 1 and 2 do not exist in pa_v2 (groups ${groups.map((x) => x.id).join(', ')}); h17 and h18 are labelled captura (named), 1 and 2 stay "sin resolver"` },
    { code: 'd', text: `not declared: ${groups.filter((x) => !(all.has(x.id) && Object.values(W.WORDS).some((w) => w.ids.includes(x.id)))).map((x) => x.id).join(', ')} (14, 15, 16, 23 and the connectors); not inferred` }];
  const kindFn = {}; for (const r of rows) if (r.inPaV2) for (const f of r.fn.length ? r.fn : ['sin declarar']) { const k = r.kind + ' / ' + f; kindFn[k] = (kindFn[k] || []).concat(r.id); }
  contradictions.push({ code: 'e', text: 'kind of pa_v2 against the declared function (found, not resolved): ' + Object.entries(kindFn).map(([k, v]) => `${k}: ${v.join(', ')}`).join('; '), kindFunction: kindFn });
  return { source: '[U] 2026-11-25, PASE_2_5D_muros.md message 6 (taken from a session summary, not from the chat)', words: W.WORDS, rows, byId, contradictions }; };
W.fnKey = (table, g) => (g >= 0 && table.byId[g] && table.byId[g].fn.length ? table.byId[g].fn.join('+') : 'sin declarar');
W.palette = (n) => { const out = []; for (let k = 0; k < n; k++) { const h = (k * 0.61803398875) % 1, s = 0.55 + 0.25 * ((k * 7) % 3) / 2, v = 0.95 - 0.2 * ((k * 5) % 3) / 2, i = Math.floor(h * 6), f = h * 6 - i, p = v * (1 - s), q = v * (1 - f * s), t = v * (1 - (1 - f) * s), c = [[v, t, p], [q, v, p], [p, v, t], [p, q, v], [t, p, v], [v, p, q]][i % 6]; out.push(c.map((x) => Math.round(x * 255))); } return out; };
W.FN_COLOUR = { captura: [230, 90, 70], avanzar: [70, 140, 230], mostrar: [235, 200, 60], 'captura+mostrar': [235, 140, 60], 'sin declarar': [130, 130, 130] };

/* ---------------------------------------------------------------- 2.1 thickness */
const endClass = (G, x, y) => (x < 0 || y < 0 || x >= G.Wc || y >= G.Hc || G.clase[y * G.Wc + x] === 0 ? 'void' : G.clase[y * G.Wc + x] <= 2 ? 'floor' : G.clase[y * G.Wc + x] === 4 ? 'cara' : 'wall');
/* o.agg = 'min' (the definition) | 'max' (the mutation test).  Returns the cells: { i, x, y, h, v, t, dir, end: [classA, classB], cls, roomA, roomB } */
W.thickness = function (G, o) {
  o = o || {}; const { Wc, Hc, clase, lab } = G, wall = (x, y) => x >= 0 && y >= 0 && x < Wc && y < Hc && clase[y * Wc + x] === 3, hr = new Int32Array(Wc * Hc), hs = new Int32Array(Wc * Hc), vr = new Int32Array(Wc * Hc), vs = new Int32Array(Wc * Hc), out = [];
  for (let y = 0; y < Hc; y++) for (let x = 0; x < Wc; x++) if (wall(x, y) && !hr[y * Wc + x]) { let e = x; while (wall(e + 1, y)) e++; for (let k = x; k <= e; k++) { hr[y * Wc + k] = e - x + 1; hs[y * Wc + k] = x; } }
  for (let x = 0; x < Wc; x++) for (let y = 0; y < Hc; y++) if (wall(x, y) && !vr[y * Wc + x]) { let e = y; while (wall(x, e + 1)) e++; for (let k = y; k <= e; k++) { vr[k * Wc + x] = e - y + 1; vs[k * Wc + x] = y; } }
  for (let y = 0; y < Hc; y++) for (let x = 0; x < Wc; x++) if (wall(x, y)) { const i = y * Wc + x, h = hr[i], v = vr[i], horiz = o.agg === 'max' ? h >= v : h <= v, t = o.agg === 'max' ? Math.max(h, v) : Math.min(h, v);
    const a = horiz ? [hs[i] - 1, y] : [x, vs[i] - 1], b = horiz ? [hs[i] + h, y] : [x, vs[i] + v], ca = endClass(G, a[0], a[1]), cb = endClass(G, b[0], b[1]), n = [ca, cb].sort().join('|');
    const cls = ca === 'floor' && cb === 'floor' ? 'interior' : (ca === 'floor' && cb === 'void') || (ca === 'void' && cb === 'floor') ? 'externo' : 'otro';
    const room = (p, c) => (c === 'floor' ? lab[p[1] * Wc + p[0]] : -1);
    out.push({ i, x, y, h, v, t, dir: horiz ? 'h' : 'v', end: [ca, cb], cls, roomA: room(a, ca), roomB: room(b, cb), key: n }); }
  return out; };
/* the tables: histogram per class, per group (the room of either floor end), per pair of functions */
W.thicknessTables = function (cells, table) {
  const hist = (list) => { const h = {}; for (const c of list) h[c.t] = (h[c.t] || 0) + 1; return h; }, st = (list) => ({ cells: list.length, hist: hist(list), ...stats(list.map((c) => c.t)) }), byClass = {}, byGroup = {}, byPair = {};
  for (const cls of ['interior', 'externo', 'otro']) byClass[cls] = st(cells.filter((c) => c.cls === cls));
  for (const c of cells) { if (c.cls === 'otro') continue; const gs = new Set([c.roomA, c.roomB].filter((g) => g >= 0)); for (const g of gs) { const k = g + '|' + c.cls; (byGroup[k] = byGroup[k] || []).push(c); }
    const fa = W.fnKey(table, c.roomA), fb = W.fnKey(table, c.roomB), room = c.roomA >= 0 ? c.roomA : c.roomB, key = c.cls === 'externo' ? 'externo | ' + W.fnKey(table, room) + ' / vacio' : 'interior | ' + [fa, fb].sort().join(' / '); (byPair[key] = byPair[key] || []).push(c); }
  const map = (o) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, v]) => [k, st(v)]));
  return { byClass, byGroup: map(byGroup), byPair: map(byPair) }; };

/* ---------------------------------------------------------------- 2.4 junctions and elbows */
const touch = (x, y, q) => { const x0 = q.cx - q.hw, x1 = q.cx + q.hw, y0 = q.cy - q.hw, y1 = q.cy + q.hw; return { touch: x + 1 >= x0 && x <= x1 && y + 1 >= y0 && y <= y1, overlap: x + 1 > x0 && x < x1 && y + 1 > y0 && y < y1 }; };
W.touchesPillar = (x, y, pillars) => { let t = false, o = false; for (const q of pillars) { const r = touch(x, y, q); t = t || r.touch; o = o || r.overlap; } return { touch: t, overlap: o }; };
/* open edges between two groups: { a (cell of group A), b (cell of group B), dx, dy } with b = a + (dx, dy); `open(i, j)` false when a rail closes the edge */
W.openEdges = function (G, A, B, open) {
  const { Wc, Hc, clase, lab } = G, out = [], walk = (i) => clase[i] === 1 || clase[i] === 2;
  for (let y = 0; y < Hc; y++) for (let x = 0; x < Wc; x++) { const i = y * Wc + x; if (!walk(i) || lab[i] !== A) continue; for (const [dx, dy] of [[0, -1], [0, 1], [1, 0], [-1, 0]]) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= Wc || yy >= Hc) continue; const j = yy * Wc + xx; if (walk(j) && lab[j] === B && (!open || open(i, j))) out.push({ a: i, b: j, dx, dy }); } }
  return out; };
/* the apertures of a list of open edges (same orientation, contiguous along the border) with their jambas.  pillars = [{ cx, cy, hw }] */
W.apertures = function (G, edges, pillars) {
  const { Wc } = G, key = (e) => `${e.dx},${e.dy}`, groups = new Map(); for (const e of edges) { const k = key(e); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(e); }
  const out = []; for (const [k, list] of groups) { const [dx, dy] = k.split(',').map(Number), alongX = dx === 0, pos = (e) => { const x = e.a % Wc, y = (e.a - x) / Wc; return alongX ? [x, y] : [y, x]; };   // (along, across): the border runs along x when the edge steps in y
    // contiguous = the same across coordinate and consecutive along coordinates
    const byAcross = new Map(); for (const e of list) { const [al, ac] = pos(e); if (!byAcross.has(ac)) byAcross.set(ac, []); byAcross.get(ac).push([al, e]); }
    for (const [ac, arr] of byAcross) { arr.sort((p, q) => p[0] - q[0]); let s = 0; for (let t = 1; t <= arr.length; t++) if (t === arr.length || arr[t][0] !== arr[t - 1][0] + 1) { const seg = arr.slice(s, t), lo = seg[0], hi = seg[seg.length - 1];
          const cellAt = (e, along) => { const x = e.a % Wc, y = (e.a - x) / Wc, ax = alongX ? [x + along, y] : [x, y + along], bx = [ax[0] + e.dx, ax[1] + e.dy]; return [ax, bx]; };
          const jam = []; for (const [end, along] of [[lo[1], -1], [hi[1], 1]]) for (const c of cellAt(end, along)) jam.push(c);
          const isWall = (c) => c[0] >= 0 && c[1] >= 0 && c[0] < Wc && c[1] < G.Hc && G.clase[c[1] * Wc + c[0]] === 3, isCara = (c) => c[0] >= 0 && c[1] >= 0 && c[0] < Wc && c[1] < G.Hc && G.clase[c[1] * Wc + c[0]] === 4;
          const jw = jam.filter(isWall), tp = jw.map((c) => W.touchesPillar(c[0], c[1], pillars));
          out.push({ dir: `${dx},${dy}`, across: ac, from: lo[0], to: hi[0], width: seg.length, jambas: jw.length, jambasCara: jam.filter(isCara).length, jambasTouch: tp.filter((r) => r.touch).length, jambasOverlap: tp.filter((r) => r.overlap).length, jambaCells: jw.map((c) => c.join(',')) }); s = t; } } }
  return out; };
W.elbows = function (G, pillars) {
  const { Wc, Hc, clase, lab } = G, wall = (x, y) => x >= 0 && y >= 0 && x < Wc && y < Hc && clase[y * Wc + x] === 3, out = [];
  for (let y = 0; y < Hc; y++) for (let x = 0; x < Wc; x++) if (wall(x, y)) { const n = wall(x, y - 1), s = wall(x, y + 1), e = wall(x + 1, y), w = wall(x - 1, y), cnt = n + s + e + w, vert = n || s, hor = e || w;
    const kind = cnt === 2 && (n || s) && (e || w) ? 'elbow' : cnt >= 3 && vert && hor ? 'bulk' : null; if (!kind) continue; const t = W.touchesPillar(x, y, pillars), rooms = new Set(); for (let yy = y - 1; yy <= y + 1; yy++) for (let xx = x - 1; xx <= x + 1; xx++) if (xx >= 0 && yy >= 0 && xx < Wc && yy < Hc && clase[yy * Wc + xx] >= 1 && clase[yy * Wc + xx] <= 2) rooms.add(lab[yy * Wc + xx]);
    out.push({ i: y * Wc + x, x, y, kind, rooms: [...rooms].sort((a, b) => a - b), touch: t.touch, overlap: t.overlap }); }
  return out; };
