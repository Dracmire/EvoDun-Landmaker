/* STAGE 5, 5F maqueta, P3: the CHECKS of the layer pack (tools/maqueta_capas_pack.js) and of the wall measures (tools/maqueta_muros.js, tools/measure_maqueta5f_muros.js) as a function of the context and of the options, so that
   tools/test_maqueta5f_capas_pack.js runs them as they are and tools/test_maqueta5f_capas_pack_mut.js runs them again on a pack / measure broken on purpose (o: conv, mutateC, omit, mutateFn, agg; none is used by the real run).
     G1v  the view `cuadro_main` of the pack = the frame of main (sha256 of its pixels)
     G2a  counts per layer: piso 27997, etiquetas 29663, muros 6434 + 643 cara + 373 barandas, escaleras 1666, pilares 44 (manifest, elements, files)
     G2b  the UNION of the layers read from the pack FILES alone, by seq = the merged buffers of K.paint + E.s5.maqueta.flat (tid, face, seq; the pillar ownership), byte for byte
     G2c  w per pixel: the union (in memory: exact; from the files: within the 16-bit step / 2) = the Z of the merged frame of main (-T.w) on every painted pixel
     G2d  `recover`: every element gives back its cell (0 change; the greatest error of the inverse), in memory (K.recoverCell / recoverPillar) and from the PACK (the matrix of the manifest alone)
     G2e  two builds give the same sha256 of every file of the pack
     G2f  with T and the frame of the manifest alone one pixel of each layer is reproduced; T and the frame are the numbers of the row fondo (Cavalier 71, 2105 x 2067)
     G3a  a synthetic map with the answers worked by hand: thickness 1, 2, 4, an external wall, an L elbow, jambas with and without a pillar, apertures, widths
     G3b  two runs give the same muros.json
     G3c  the table of functions = the words of [U], id by id, with the contradictions registered (a-e)
     G3d  the 19 junctions are there (5 corridors x 2 + 9 connectors) and h19 - h20 are not joined */
'use strict';
const crypto = require('crypto'), PK = require('./maqueta_capas_pack.js'), W = require('./maqueta_muros.js'), MM = require('./measure_maqueta5f_muros.js');
const sha = (a) => crypto.createHash('sha256').update(Buffer.from(a.buffer, a.byteOffset, a.byteLength)).digest('hex');
exports.FRAME = 'e7e349b857a93327906e59c173070981404f59f920b38560a8cc5090ae6918b7';   // h20 patch (2026-12-09), before it 46f7cfa24c9f6831..
const FLOAT32 = 2e-5;   // two float32 roundings at |w| < 256 (the buffers of the frame are Float32Array); the quantisation itself is step / 2
exports.COUNTS = { piso: 27997, etiquetas: 29663, muro: 6434, cara: 643, rails: 373, escaleras: 1666, pilares: 44 };
/* the row fondo (Cavalier 71): the numbers of T and of the frame, as the viewer has them today */
exports.FONDO = { rows: [[8, -2.604545235657254, 0, 646], [0, 7.564148604794534, -8, 158]], Wp: 2105, Hp: 2067, OFF: 158, OX: 646, PS: 1, cell: 8, H_px: 32 };
/* the words of [U] (25-nov) written again here, id by id, independent of tools/maqueta_muros.js */
exports.FN = { 0: ['avanzar'], 1: ['captura'], 2: ['captura'], 3: ['captura'], 4: ['mostrar'], 5: ['mostrar'], 6: ['mostrar'], 9: ['captura'], 10: ['avanzar'], 11: ['avanzar'], 12: ['avanzar'], 13: ['avanzar'], 17: ['captura'], 18: ['captura'], 19: ['captura'], 20: ['captura'], 24: ['avanzar'], 25: ['captura', 'mostrar'] };

/* the synthetic map (28 x 15) and its answers, by hand (see the table in the README 1.30): '.' void, F floor, W wall, c cara */
exports.synthetic = function () {
  const rows = [
    '............................',   // y0
    '.FFFWFFFWWFFFWWWWFFFW.......',   // y1..y3: bar x4 (1), x8-9 (2), x13-16 (4), x20 (external)
    '.FFFWFFFWWFFFWWWWFFFW.......',
    '.FFFWFFFWWFFFWWWWFFFW...FFFW'.slice(0, 22) + 'FFFW.' + '',   // placeholder replaced below
  ]; void rows;
  const Wc = 28, Hc = 15, clase = new Uint8Array(Wc * Hc), lab = new Int32Array(Wc * Hc).fill(-1), set = (x, y, k, l) => { clase[y * Wc + x] = k; lab[y * Wc + x] = l == null ? -1 : l; };
  for (let y = 1; y <= 8; y++) { for (let x = 1; x <= 3; x++) set(x, y, 1, 1); set(4, y, 3); for (let x = 5; x <= 7; x++) set(x, y, 1, 2); set(8, y, 3); set(9, y, 3); for (let x = 10; x <= 12; x++) set(x, y, 1, 3); for (let x = 13; x <= 16; x++) set(x, y, 3); for (let x = 17; x <= 19; x++) set(x, y, 1, 4); set(20, y, 3); }
  set(4, 4, 1, 1); set(4, 5, 1, 1);                                                                       // the door of the bar x4: aperture between lab 1 and lab 2, y4..y5, jambas (4,3) and (4,6)
  for (let x = 22; x <= 24; x++) { for (let y = 1; y <= 3; y++) set(x, y, 1, 5); for (let y = 4; y <= 6; y++) set(x, y, 1, 6); }   // rooms 5 and 6 one above the other: aperture of width 3 along x (dy = 1)
  set(25, 3, 3); set(25, 4, 3);                                                                            // two jambas at the east end of that aperture (an external bar of 2 cells)
  set(2, 12, 1, 1); set(3, 12, 3); set(4, 12, 3); set(5, 12, 1, 2); set(2, 13, 1, 1); set(3, 13, 3); set(4, 13, 1, 1);   // the L: (3,12) is the elbow
  return { Wc, Hc, clase, lab, pillars: [{ cx: 5, cy: 2, hw: 1.5 }, { cx: 9, cy: 1, hw: 1 }] }; };
exports.SYN = {
  byClass: { interior: { cells: 56, hist: { 1: 7, 2: 17, 4: 32 }, min: 1, median: 4, max: 4 }, externo: { cells: 11, hist: { 1: 11 }, min: 1, median: 1, max: 1 }, otro: { cells: 0 } },
  byPair: { 'interior | captura / captura': 24, 'interior | captura / mostrar': 32, 'externo | mostrar / vacio': 10, 'externo | captura / vacio': 1 },
  apertures: [{ pair: '1-2', width: 2, jambas: 2, jambasTouch: 1, jambasOverlap: 1 }, { pair: '5-6', width: 3, jambas: 2, jambasTouch: 0, jambasOverlap: 0 }],
  elbows: 9, elbowsTouch: 2, elbowsOverlap: 2, bulk: 40 };

exports.run = async function (ctx, o) {
  o = o || {}; const { E, K, MQ, d, et, S } = ctx, R = {}, PNT = E.s5.paint;
  // the reference: the standard frame of main, built apart from the pack
  const C0 = K.convert(S, 'fondo'), sc0 = K.paint(C0), fl0 = MQ.flat(sc0), { Wp, Hp } = sc0.paint, n = Wp * Hp;
  const B = await PK.build(ctx, { conv: o.conv, mutateC: o.mutateC, mutateFn: o.mutateFn, salas: o.salas, mutateElem: o.mutateElem }), files = B.files, mem = B.mem, man = B.manifest, rd = await PK.read(files, E);
  // G1v: the view of the pack = the frame of main
  { const img = await E.decodePng(files.get('vistas/cuadro_main.png')), buf = new Uint8Array(img.width * img.height * 4); for (let p = 0; p < img.width * img.height; p++) for (let k = 0; k < 4; k++) buf[p * 4 + k] = img.channels[k][p];
    R.G1v = { ok: sha(buf) === exports.FRAME && man.views.cuadro_main_sha256_pixels === exports.FRAME, hash: sha(buf) }; }
  // G2a
  { const m = man.layers, el = (k) => JSON.parse(files.get(`elementos/${k}.json`).toString()), mu = el('muros'), why = [];
    const want = { piso: exports.COUNTS.piso, etiquetas: exports.COUNTS.etiquetas, escaleras: exports.COUNTS.escaleras, pilares: exports.COUNTS.pilares };
    for (const [k, v] of Object.entries(want)) if (m[k].count !== v || el(k).count !== v || el(k).i && el(k).i.length !== v || (k === 'pilares' && el(k).id.length !== v)) why.push(`${k}: ${m[k].count} / ${el(k).count}`);
    const cara = mu.k.filter((k) => k === 4).length, muro = mu.k.filter((k) => k === 3).length; if (muro !== exports.COUNTS.muro || cara !== exports.COUNTS.cara || mu.railCount !== exports.COUNTS.rails || mu.rails.i.length !== exports.COUNTS.rails || m.muros.muro !== muro || m.muros.cara !== cara || m.muros.rails !== mu.railCount) why.push(`muros ${muro} + ${cara} cara + ${mu.railCount} rails`);
    R.G2a = { ok: why.length === 0, why, muro, cara, rails: mu.railCount }; }
  // G2b: the union from the FILES (and from memory), by seq, against the merged buffers of K.paint + flat
  { const U = PK.compose(rd, { omit: o.omit }), Um = PK.compose(mem, { omit: o.omit }); let bad = 0, badM = 0, first = null, pill = 0;
    for (let p = 0; p < n; p++) { let tid, face, seq, pid = -1; face = fl0.face[p];
      if (fl0.pid[p] && fl0.cls[p] === 5) { const q = sc0.pillars[fl0.pid[p] - 1]; pid = q.id; seq = q.seq; tid = sc0.paint.tid[p]; pill++; } else { tid = sc0.paint.tid[p]; seq = sc0.paint.seq[p]; }
      if (!face && !sc0.paint.face[p]) { tid = -1; seq = -1; pid = -1; }
      for (const [u, c] of [[U, 0], [Um, 1]]) { const same = u.face[p] === face && u.tid[p] === tid && u.seq[p] === seq && u.pid[p] === pid; if (!same) { if (c) badM++; else { bad++; if (!first) first = { p, got: [u.face[p], u.tid[p], u.seq[p], u.pid[p]], want: [face, tid, seq, pid] }; } } } }
    R.G2b = { ok: bad === 0 && badM === 0, badFromFiles: bad, badInMemory: badM, pillarPixels: pill, first }; R._U = U; R._Um = Um; }
  // G2c: w = the Z of the frame
  { const U = R._U, Um = R._Um, step = man.w16.step; let badM = 0, badF = 0, maxF = 0, painted = 0;
    for (let p = 0; p < n; p++) if (fl0.face[p]) { painted++; if (Um.Z[p] !== fl0.Z[p]) badM++; const e = Math.abs(U.Z[p] - fl0.Z[p]); if (e > maxF) maxF = e; if (e > step / 2 + FLOAT32 || !U.face[p]) badF++; /* float32 slack: see FLOAT32 */ }
    R.G2c = { ok: badM === 0 && badF === 0 && painted > 0, painted, badInMemory: badM, badFromFiles: badF, maxErrorFiles: maxF, step }; }
  // G2d: recover
  { const T = mem.T, Wc = d.Wc, why = []; let moved = 0, maxErr = 0, tot = 0;
    for (const nme of ['piso', 'etiquetas', 'muros', 'escaleras']) for (const e of mem.C[nme]) { const r = K.recoverCell(T, e, Wc); tot++; if (r.i !== e.i) moved++; const x = e.i % Wc, y = (e.i - x) / Wc; maxErr = Math.max(maxErr, Math.abs(r.fx - (x + 0.5)), Math.abs(r.fy - (y + 0.5))); }
    let pMoved = 0, pErr = 0; for (let k = 0; k < mem.C.pilares.length; k++) { const q = mem.C.pilares[k], r = K.recoverPillar(T, q); tot++; const e = Math.max(Math.abs(r.cx - q.cx), Math.abs(r.cy - q.cy), Math.abs(r.top - q.top), Math.abs(r.z_base - q.z_base)); if (e > 1e-6) pMoved++; pErr = Math.max(pErr, e); }
    // from the pack: the matrix of the manifest and the rounded columns
    let moved2 = 0, maxErr2 = 0, tot2 = 0; const M = man.T; for (const nme of ['piso', 'etiquetas', 'muros', 'escaleras']) { const c = rd.elements[nme]; for (let k = 0; k < c.i.length; k++) { const q = PK.invAtZ(M, c.u[k], c.v[k], c.z[k]); tot2++; if (Math.floor(q[0]) !== c.x[k] || Math.floor(q[1]) !== c.y[k]) moved2++; maxErr2 = Math.max(maxErr2, Math.abs(q[0] - (c.x[k] + 0.5)), Math.abs(q[1] - (c.y[k] + 0.5))); } }
    R.G2d = { ok: moved === 0 && pMoved === 0 && moved2 === 0, elements: tot, moved, maxErrorCell: maxErr, pillarsMoved: pMoved, maxErrorPillar: pErr, fromPack: { elements: tot2, moved: moved2, maxErrorCell: maxErr2 } }; }
  // G2e: a second build, the same sha256 of every file
  { const B2 = await PK.build(ctx, { conv: o.conv, mutateC: o.mutateC, mutateFn: o.mutateFn, salas: o.salas, mutateElem: o.mutateElem }), diff = []; for (const [k, v] of B.files) if (PK.sha(v) !== PK.sha(B2.files.get(k))) diff.push(k); R.G2e = { ok: diff.length === 0 && B.files.size === B2.files.size, files: B.files.size, diff, manifestSha: PK.sha(files.get('manifest.json')) }; }
  // G2f: T and the frame of the manifest alone reproduce a pixel of each layer; they are the numbers of the row fondo
  { const M = man.T, F = man.frame, why = [], eq = (a, b) => Math.abs(a - b) < 1e-9; const fo = exports.FONDO;
    if (!(eq(M.rows[0][0], fo.rows[0][0]) && eq(M.rows[0][1], fo.rows[0][1]) && eq(M.rows[0][2], fo.rows[0][2]) && eq(M.rows[1][0], fo.rows[1][0]) && eq(M.rows[1][1], fo.rows[1][1]) && eq(M.rows[1][2], fo.rows[1][2]))) why.push('T rows ' + JSON.stringify(M.rows.slice(0, 2)));
    if (!(F.Wp === fo.Wp && F.Hp === fo.Hp && F.OFF === fo.OFF && F.OX === fo.OX && F.PS === fo.PS && F.cellPx === fo.cell && F.H_px === fo.H_px && M.ox === fo.OX && M.oy === fo.OFF)) why.push('frame ' + JSON.stringify([F.Wp, F.Hp, F.OFF, F.OX, F.PS, F.cellPx, F.H_px]));
    const ok = {}; for (const nme of PK.PIXEL) { const L = rd.layers[nme], c = rd.elements[nme], isP = nme === 'pilares'; let found = false;
      for (let k = 0; k < (isP ? c.id.length : c.i.length) && !found; k++) { const x = isP ? c.cx[k] : c.x[k] + 0.5, y = isP ? c.cy[k] : c.y[k] + 0.5, z = isP ? c.top[k] : c.z[k], id = isP ? c.id[k] : c.i[k];
        const u = M.rows[0][0] * x + M.rows[0][1] * y + M.rows[0][2] * z + M.rows[0][3], v = M.rows[1][0] * x + M.rows[1][1] * y + M.rows[1][2] * z + M.rows[1][3], w = M.rows[2][0] * x + M.rows[2][1] * y + M.rows[2][2] * z + M.rows[2][3], p = Math.floor(v) * F.Wp + Math.floor(u);
        if (L.face[p] === 1 && L.id[p] === id && Math.abs(L.Z[p] - w) <= 0.25) found = true; }   // the pixel under the centre of the top (the cap of a pillar) is the element's own, at the w of its plane; the pixel is within one px of the point and w changes by ~0.1 per px: 0.25 is the one-pixel slack
      ok[nme] = found; if (!found) why.push('no pixel of ' + nme + ' reproduced'); }
    R.G2f = { ok: why.length === 0, why, layers: ok }; }
  // ---------------------------------------------------------------- part B
  const MR = MM.measure(ctx, { agg: o.agg, mutateFn: o.mutateFn });
  // G3a: the synthetic map with the answers by hand
  { const g = exports.synthetic(), G = { Wc: g.Wc, Hc: g.Hc, clase: g.clase, lab: g.lab }, groups = [1, 2, 3, 4, 5, 6].map((id) => ({ id })), table = W.functionTable(groups), th = W.thickness(G, { agg: o.agg }), T = W.thicknessTables(th, table), why = [], S0 = exports.SYN;
    for (const cls of ['interior', 'externo']) { const a = T.byClass[cls], b = S0.byClass[cls]; if (a.cells !== b.cells || JSON.stringify(a.hist) !== JSON.stringify(b.hist) || a.min !== b.min || a.median !== b.median || a.max !== b.max) why.push(`${cls}: ${JSON.stringify(a)} != ${JSON.stringify(b)}`); }
    if (T.byClass.otro.cells !== 0) why.push('otro ' + T.byClass.otro.cells);
    for (const [k, v] of Object.entries(S0.byPair)) if (!T.byPair[k] || T.byPair[k].cells !== v) why.push(`pair ${k}: ${T.byPair[k] && T.byPair[k].cells} != ${v}`); if (Object.keys(T.byPair).length !== Object.keys(S0.byPair).length) why.push('pairs ' + Object.keys(T.byPair).join(' ; '));
    const open = () => true, aps = []; for (const [A, B] of [[1, 2], [5, 6]]) for (const ap of W.apertures(G, W.openEdges(G, A, B, open), g.pillars)) aps.push({ pair: `${A}-${B}`, width: ap.width, jambas: ap.jambas, jambasTouch: ap.jambasTouch, jambasOverlap: ap.jambasOverlap });
    if (JSON.stringify(aps) !== JSON.stringify(S0.apertures)) why.push('apertures ' + JSON.stringify(aps));
    const el = W.elbows(G, g.pillars), e = el.filter((q) => q.kind === 'elbow'), bk = el.filter((q) => q.kind === 'bulk'); if (e.length !== S0.elbows || e.filter((q) => q.touch).length !== S0.elbowsTouch || e.filter((q) => q.overlap).length !== S0.elbowsOverlap || bk.length !== S0.bulk) why.push(`elbows ${e.length} touch ${e.filter((q) => q.touch).length} overlap ${e.filter((q) => q.overlap).length} bulk ${bk.length}`);
    R.G3a = { ok: why.length === 0, why }; }
  // G3b: two runs, the same muros.json
  { const a = MM.json(MR), b = MM.json(MM.measure(ctx, { agg: o.agg, mutateFn: o.mutateFn })); R.G3b = { ok: a === b, sha: PK.sha(Buffer.from(a)) }; R.json = a; }
  // G3c: the table of functions = the words of [U]
  { const rows = MR.functions.rows, why = [], tab = (id) => rows.find((r) => r.id === id), codes = MR.functions.contradictions.map((c) => c.code).join('');
    for (const g of et.groups) { const w = exports.FN[g.id] || [], r = tab(g.id); if (!r || r.fn.join('+') !== w.join('+')) why.push(`${g.id}: ${r && r.fn} != ${w}`); if (r && r.status !== (w.length ? 'declarado' : 'sin declarar')) why.push(`${g.id} status ${r.status}`); }
    for (const id of [1, 2]) { const r = tab(id); if (!r || r.inPaV2 || r.status !== 'sin resolver' || r.fn.join() !== 'captura') why.push(`id ${id} must be sin resolver`); }
    if (codes !== 'abcde') why.push('contradictions ' + codes); const pk = man.functions.rows.map((r) => r.id + ':' + r.fn.join('+')).join(); if (pk !== MR.functions.rows.map((r) => r.id + ':' + r.fn.join('+')).join()) why.push('the pack and the measure disagree');
    for (const r of man.functions.rows) { const w = exports.FN[r.id] || []; if (r.fn.join('+') !== w.join('+')) why.push(`pack ${r.id}`); }
    R.G3c = { ok: why.length === 0, why, rows: rows.length, contradictions: codes }; }
  // G3d: the 19 junctions, h19 - h20 not joined
  { const X = require('./maqueta_capas_checks.js'), G = MR._G, why = [], ids = MR.junctions.map((j) => j.id); if (MR.junctions.length !== 19 || MR.junctionTotals.corredores !== 10 || MR.junctionTotals.conectores !== 9) why.push(`junctions ${MR.junctions.length}`);
    if (Object.keys(X.CORRIDORS).length !== 5 || Object.keys(X.CONNECTORS).length !== 9) why.push('the lists of the checks changed'); const e1920 = W.openEdges(G, 19, 20, null).length + W.openEdges(G, 20, 19, null).length; if (e1920 !== 0) why.push('h19 - h20 touch: ' + e1920);
    if (MR.junctions.some((j) => j.pairs.includes('19-20') || j.pairs.includes('20-19'))) why.push('a junction joins h19 and h20'); if (MR.junctions.some((j) => j.apertures === 0)) why.push('a junction without an aperture: ' + MR.junctions.filter((j) => j.apertures === 0).map((j) => j.id));
    R.G3d = { ok: why.length === 0, why, junctions: ids.length, totals: { apertures: MR.junctionTotals.apertures, jambas: MR.junctionTotals.jambas, jambasTouch: MR.junctionTotals.jambasTouch } }; }

  // ---------------------------------------------------------------- G4 (P3-fix): the room and the function of the walls, cara, rails and pillars
  const jf = (k) => JSON.parse(B.files.get(`elementos/${k}.json`).toString()), M4 = jf('muros'), P4 = jf('pilares'), fnRows = Object.fromEntries(man.functions.rows.map((r) => [r.id, r.fn.join('+') || 'sin declarar'])), fnOf4 = (r) => (r >= 0 ? (fnRows[r] || 'sin declarar') : 'sin sala');
  // G4a: nobody has a null room; room is one of rooms; fn is the table of room; room -1 -> `sin sala`
  { const why = [], chk = (name, J) => { for (let k = 0; k < J.room.length; k++) { const r = J.room[k], rs = J.rooms[k]; if (r === null || r === undefined || !Number.isInteger(r)) { why.push(`${name}[${k}] room ${r}`); break; } if (rs.length && !rs.includes(r)) { why.push(`${name}[${k}] room ${r} not in ${rs}`); break; } if (!rs.length && r !== -1) { why.push(`${name}[${k}] room ${r} with no rooms`); break; } if (J.fn[k] !== fnOf4(r)) { why.push(`${name}[${k}] fn ${J.fn[k]} != ${fnOf4(r)}`); break; } if (rs.some((q, j) => j && rs[j - 1] >= q)) { why.push(`${name}[${k}] rooms not ascending`); break; } } };
    chk('muros', M4); chk('rails', M4.rails); chk('pilares', P4); R.G4a = { ok: why.length === 0, why, muros: M4.room.length, rails: M4.rails.room.length, pilares: P4.room.length }; }
  // G4b: the synthetic grids with the answers by hand
  { const why = [], mk = (rows) => { const Hc = rows.length, Wc = rows[0].length, cl = new Uint8Array(Wc * Hc), lab = new Int32Array(Wc * Hc).fill(-1); rows.forEach((r, y) => r.forEach((v, x) => { if (Array.isArray(v)) { cl[y * Wc + x] = v[0]; lab[y * Wc + x] = v[1]; } else cl[y * Wc + x] = v; })); return { cl, lab, Wc, Hc }; };
    const eq = (a, b, what) => { if (JSON.stringify(a) !== JSON.stringify(b)) why.push(`${what}: ${JSON.stringify(a)} != ${JSON.stringify(b)}`); };
    // 8 x 6: wall A (2,1) with a floor on every side (S 9, N 4, E 7, W 5): room 9 (S first), rooms 4 5 7 9, near 4 (the source of the smallest cell index, (2,0), arrives first), dist 1; wall B (6,1) with one floor (E, room 3); chain C (1,4) (2,4) (3,4) after the floor (0,4) room 6;
    // a lone wall (6,4); rails: (1,1) side W with floor (0,1) room 2 -> room 5 via i, rooms 2 5; i = empty (4,0) side E with floor (5,0) room 1 -> via j; i = wall A side N (j = floor (2,0) room 4) -> via j; i = wall B side N (j empty) -> adjacency of B: room 3 via adj; a rail on nothing -> none
    const F = (l) => [1, l], g = mk([[0, 0, F(4), 0, 0, F(1), 0, 0], [F(2), F(5), 3, F(7), 0, 0, 3, F(3)], [0, 0, F(9), 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0], [F(6), 3, 3, 3, 0, 0, 3, 0], [0, 0, 0, 0, 0, 0, 0, 0]]), SA = PK.salas(g.cl, g.lab, g.Wc, g.Hc, o.salas), NE = SA.nearest(), ix = (x, y) => y * g.Wc + x;
    eq(SA.adjacency(ix(2, 1)), { room: 9, rooms: [4, 5, 7, 9] }, 'wall A'); eq([NE.near[ix(2, 1)], NE.dist[ix(2, 1)]], [4, 1], 'wall A near / dist'); eq(SA.adjacency(ix(6, 1)), { room: 3, rooms: [3] }, 'wall B');
    eq(SA.adjacency(ix(1, 4)), { room: 6, rooms: [6] }, 'chain 1'); eq(SA.adjacency(ix(2, 4)), { room: -1, rooms: [] }, 'chain 2'); eq(SA.adjacency(ix(3, 4)), { room: -1, rooms: [] }, 'chain 3');
    eq([NE.near[ix(1, 4)], NE.dist[ix(1, 4)], NE.near[ix(2, 4)], NE.dist[ix(2, 4)], NE.near[ix(3, 4)], NE.dist[ix(3, 4)]], [6, 1, 6, 2, 6, 3], 'chain near / dist'); eq([NE.near[ix(6, 4)], NE.dist[ix(6, 4)]], [-1, -1], 'lone wall');
    eq(SA.rail(1, 1, 3), { room: 5, rooms: [2, 5], via: 'i' }, 'rail i'); eq(SA.rail(0, 4, 2), { room: 1, rooms: [1], via: 'j' }, 'rail j (i empty)'); eq(SA.rail(1, 2, 0), { room: 4, rooms: [4], via: 'j' }, 'rail j (i wall)'); eq(SA.rail(1, 6, 0), { room: 3, rooms: [3], via: 'adj' }, 'rail adj'); eq(SA.rail(3, 3, 0), { room: -1, rooms: [], via: 'none' }, 'rail none');
    // pillars: the cell (4,2) of 9 x 5 grids
    const pg = (cells) => { const rows = Array.from({ length: 5 }, () => new Array(9).fill(0)); for (const [x, y, l] of cells) rows[y][x] = F(l); const q = mk(rows); return PK.salas(q.cl, q.lab, q.Wc, q.Hc, o.salas).pillar(4.5, 2.5); };
    eq(pg([[2, 2, 9], [6, 2, 2]]), { room: 2, rooms: [2, 9], step: 'r2' }, 'pillar r2 (door cross: the lowest room)'); eq(pg([[3, 1, 5], [5, 3, 1]]), { room: 1, rooms: [1, 5], step: 'r1' }, 'pillar r1'); eq(pg([[3, 2, 9], [4, 1, 4]]), { room: 4, rooms: [4, 9], step: 'v4' }, 'pillar v4'); eq(pg([[4, 2, 7]]), { room: 7, rooms: [7], step: 'own' }, 'pillar own'); eq(pg([[0, 0, 5]]), { room: -1, rooms: [], step: 'none' }, 'pillar none');
    eq(pg([[3, 2, 9], [2, 2, 3]]).room, 9, 'v4 beats r2 (the nearer step decides)');
    const SB = PK.salas(g.cl, g.lab, g.Wc, g.Hc, o.salas), SB2 = PK.salas(g.cl, g.lab, g.Wc, g.Hc, o.salas); eq(SB.nearest().near.join(), SB2.nearest().near.join(), 'two runs');
    R.G4b = { ok: why.length === 0, why }; }
  // G4c: the real pack (numbers measured by this implementation; [R] measured 2 218 / 4 873 / 245 with the same rule BEFORE the h20 patch of 2026-12-09: 7 091 walls; the patch removes 14 walls that had a room and gives a room to 2 walls that had none, (173,111) and (181,111), which now touch the new floor of h24: 7 077 = 2 206 + 4 871, 247 with two rooms)
  { const why = [], eqn = (a, b, what) => { if (JSON.stringify(a) !== JSON.stringify(b)) why.push(`${what}: ${JSON.stringify(a)} != ${JSON.stringify(b)}`); }, cl = ctx.d.a.clase, lab = ctx.et.lab, Wc = ctx.d.Wc, Hc = ctx.d.Hc, fl = (x, y) => x >= 0 && y >= 0 && x < Wc && y < Hc && (cl[y * Wc + x] === 1 || cl[y * Wc + x] === 2) && lab[y * Wc + x] >= 0;
    const con = M4.room.filter((r) => r >= 0).length, sin = M4.room.filter((r) => r < 0).length, dos = M4.rooms.filter((r) => r.length > 1).length; eqn([M4.room.length, con, sin, dos], [7077, 2206, 4871, 247], 'muros [total, con sala, sin sala, con dos salas]');
    const h = { 3: {}, 4: {} }; M4.room.forEach((r, k) => { if (r < 0) { const c = M4.k[k]; h[c][M4.dist[k]] = (h[c][M4.dist[k]] || 0) + 1; } }); eqn(h, { 3: { 2: 1244, 3: 777, 4: 477, 5: 179, 6: 188, 7: 174, 8: 160, 9: 151, 10: 151, 11: 150, 12: 149, 13: 135, 14: 133, 15: 125, 16: 121, 17: 117, 18: 20, 19: 16, 20: 12, 21: 8, 22: 6, 23: 4, 24: 2 }, 4: { 2: 208, 3: 99, 4: 33, 5: 32 } }, 'dist histogram of the walls without room (clase 3 / 4)');
    eqn([M4.near.filter((v) => v < 0).length, M4.dist.filter((v) => v < 0).length], [0, 0], 'walls not reached'); if (M4.room.some((r, k) => r >= 0 && (M4.dist[k] !== 1 || !M4.rooms[k].includes(M4.near[k])))) why.push('a wall with a room has dist != 1 or near not in rooms');
    // the rails, from the ORIGINAL source (d.a.rails), by an independent reading of the rule: the floor of cell i, else the floor across the edge
    const D4 = [[-1, 0], [1, 0], [0, 1], [0, -1]], RL = ctx.d.a.rails; let badR = 0; if (M4.rails.room.length * 3 !== RL.length) badR = -1; else for (let k = 0; k < RL.length; k += 3) { const f = RL[k], c = RL[k + 1], s = RL[k + 2], [dy, dx] = D4[s], want = fl(c, f) ? lab[f * Wc + c] : fl(c + dx, f + dy) ? lab[(f + dy) * Wc + c + dx] : -2, got = M4.rails.room[k / 3]; if (want !== got || M4.rails.i[k / 3] !== f * Wc + c) badR++; } if (badR !== 0) why.push('rails: ' + badR + ' differ from the rule read on d.a.rails'); if (M4.rails.room.some((r) => r === null || r < 0)) why.push('a rail without room');
    // the 11 pillars of the ring (id, room, rooms, step) as measured; the other 33 keep their own room
    const ring = [[2, 3, [3], 'v4'], [4, 3, [3], 'v4'], [26, 20, [20], 'v4'], [27, 19, [19, 23], 'r2'], [30, 17, [17], 'v4'], [31, 18, [18], 'v4'], [32, 17, [17], 'v4'], [39, 0, [0], 'v4'], [44, 0, [0, 18], 'r2'], [46, 17, [17], 'v4'], [47, 18, [18], 'v4']], got = ring.map(([id]) => { const k = P4.id.indexOf(id); return [id, P4.room[k], P4.rooms[k], man.rooms_rule.counts.pilares.find((q) => q.id === id).step]; }); eqn(got, ring, 'the 11 ring pillars'); if (P4.room.some((r) => r < 0)) why.push('a pillar without room'); eqn(man.rooms_rule.counts.pilares.length, 11, 'pillars that needed a ring step'); eqn(man.rooms_rule.counts.rails, { i: 373, j: 0, adj: 0, none: 0 }, 'rails by the cell used');
    R.G4c = { ok: why.length === 0, why, walls: { total: M4.room.length, withRoom: con, without: sin, twoRooms: dos } }; }
  // G4d: nothing else moved: every file the request lists is byte for byte the one of the committed pack (sha256 of the old manifest), and every other column of muros / rails / pilares is the old column
  { const G = require('./maqueta_capas_pack_guard.json'), why = [], h16 = (v) => crypto.createHash('sha256').update(JSON.stringify(v)).digest('hex').slice(0, 16);
    for (const [k, v] of Object.entries(G.files)) { const b = B.files.get(k); if (!b || PK.sha(b) !== v) why.push(k); }
    for (const [name, J] of [['muros', M4], ['pilares', P4], ['rails', M4.rails]]) for (const [col, v] of Object.entries(G.columns[name])) if (h16(J[col]) !== v) why.push(`${name}.${col}`);
    R.G4d = { ok: why.length === 0 && Object.keys(G.files).length === 25, why: why.slice(0, 12), files: Object.keys(G.files).length }; }
  R.B = B; R.MR = MR; delete R._U; delete R._Um; return R; };
exports.KEYS = ['G1v', 'G2a', 'G2b', 'G2c', 'G2d', 'G2e', 'G2f', 'G3a', 'G3b', 'G3c', 'G3d', 'G4a', 'G4b', 'G4c', 'G4d'];
