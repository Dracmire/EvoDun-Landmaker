/* STAGE 5, 5F maqueta, P3 "LAYERS AS A PRODUCT" (request of [U] 2026-12-09, README of 07-stage5 section 1.30): the five layers of the converted maqueta (row `fondo`, Cam 9) delivered ONE BY ONE as a pack that can be read WITHOUT the viewer, and the merged frame kept as a VIEW.
   Nothing here changes the maqueta, its data or the frame: the pack is a function of E.s5.maqueta.capas (split / convert / paint({ layers }) / recover) and of the frame of main. NOTHING IS BAKED (no shadow, no halo, no talud as shading): every element keeps
   its identity and the numbers a later 2D drawing needs; any 2D shell is derived from it, disposable and regenerable (the 3D is the source; the 2D is painted at the end).
   FORMAT `evodun-maqueta-capas-pack/0.1` (D1, decided here):
     manifest.json         format, row, T (3 x 4 rows u / v / w: value = cx x + cy y + cz z + c0 in CELL coordinates, w = -T.w), the frame (OFF, OX, Wp, Hp, PS, cell px, H px, hero cells, the painter order, the crop box of the views),
                           sha256 of the npz and of the labels file, the layers with their counts and files, the function table, the sha256 of every file of the pack
     elementos/<layer>.json  COLUMNAR JSON (one array per field; floats: u v w z at 6 decimals, polygons at 3 decimals = max error 5e-4 px, said in the manifest). piso / escaleras / muros: i x y room fn k pal ter walk seq z hs he u v w top[8] south[8|null] east[8|null];
                           muros also holds `rails` (the 366 barandas travel with the walls, D3 of PR #165: i f c side room fn z h, the segment a b and its top a2 b2); etiquetas: i x y room fn walk z u v w (an attribute of the elements and a top view,
                           NOT drawn); pilares: id tipo cx cy hw z_base alto top seq room fn cap base capQuad[8].  `room` = the group id of pa_v2 (the label D4), `fn` = the function of the room (the words of [U], tools/maqueta_muros.js)
     buffers/<layer>_ids.png   RGB 8 bit, id + 1 in R (low), G, B (high); 0 = nothing. The id is the CELL index (piso, muros, escaleras) or the pillar id (pilares). `_face.png` gray 8 bit (0 none, 1 top / cap, 2 south, 3 east), `_w.png` gray 16 bit:
                           w = -T.w of the point of the pixel on its face (the Z of the frame), 0 = nothing, else w = wmin + (v - 1) * step (manifest: wmin, step; max error step / 2); the full painter buffer (Wp x Hp), so T maps a cell onto it directly
     previews/<layer>_sola.png     the layer drawn ALONE (RGBA, transparent where unpainted), the crop box of the frame;  previews/<layer>_en_cuadro.png the layer's own pixels with the colours they have in the merged frame (their union = the frame)
     vistas/cuadro_main.png    the merged frame of main (fill and pit included), byte for byte the pixels of the example `proto_maqueta_5f_capas`;  vistas/etiquetas_cenital.png the label layer from above, one colour per group
   THE UNION (compose): tile layers: per pixel the layer with the greatest `seq` (the painter order key of the cell, from the id and the order of T); then the pillars win where pillar seq >= tile seq (E.s5.maqueta.flat's own guard); = the merged buffers
   (`tid`, `face`, `seq`) of K.paint + E.s5.maqueta.flat byte for byte, and the `w` of the union = the Z of the frame (checked: tools/maqueta_capas_pack_checks.js).
   FINDING (said, not fixed): the COLOUR of a layer drawn alone is NOT the colour it has in the frame on 89 084 px (3.8 % of the painted ones), all of them side faces of walls, stairs and high floor (south 66 171, east 22 913): the shading of a face reads the
   NEIGHBOUR heights, which a layer alone does not have. Geometry, ids and w are identical; colour is derived, which is why `_en_cuadro` exists and why nothing is baked. */
'use strict';
const zlib = require('zlib'), crypto = require('crypto'), fs = require('fs'), path = require('path'), W = require('./maqueta_muros.js');
const P = exports;
P.FORMAT = 'evodun-maqueta-capas-pack/0.1'; P.TILE = ['piso', 'muros', 'escaleras']; P.LAYERS = ['piso', 'etiquetas', 'muros', 'escaleras', 'pilares']; P.PIXEL = ['piso', 'muros', 'escaleras', 'pilares'];
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex'), r3 = (v) => Math.round(v * 1e3) / 1e3, r6 = (v) => Math.round(v * 1e6) / 1e6;
P.sha = sha;

/* ---------------------------------------------------------------- PNG writer (8 / 16 bit, gray / RGB / RGBA; deterministic) */
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = (buf) => { let c = 0xffffffff; for (let i = 0; i < buf.length; i++) c = CRC[(c ^ buf[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (type, data) => { const b = Buffer.alloc(12 + data.length); b.writeUInt32BE(data.length, 0); b.write(type, 4, 'latin1'); data.copy(b, 8); b.writeUInt32BE(crc32(b.subarray(4, 8 + data.length)), 8 + data.length); return b; };
/* data: Uint8Array (8 bit, w*h*ch samples) or Uint16Array (16 bit); ch 1 gray, 3 RGB, 4 RGBA */
P.png = function (w, h, ch, depth, data) {
  const ct = { 1: 0, 3: 2, 4: 6 }[ch], bps = depth / 8, row = w * ch * bps, raw = Buffer.alloc((row + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (row + 1)] = 0; if (depth === 8) Buffer.from(data.buffer, data.byteOffset + y * row, row).copy(raw, y * (row + 1) + 1); else for (let i = 0; i < w * ch; i++) raw.writeUInt16BE(data[y * w * ch + i], y * (row + 1) + 1 + i * 2); }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = depth; ihdr[9] = ct; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]); };

/* ---------------------------------------------------------------- T as numbers: value = cx x + cy y + cz z + c0 (cell coordinates) */
P.matrix = function (T) { const f = (x, y, z) => T.fwd(x, y, z), o = f(0, 0, 0), a = f(1, 0, 0), b = f(0, 1, 0), c = f(0, 0, 1), rows = [0, 1, 2].map((k) => (k === 2 ? [-(a[k] - o[k]), -(b[k] - o[k]), -(c[k] - o[k]), -o[k]] : [a[k] - o[k], b[k] - o[k], c[k] - o[k], o[k]]));   // row 2 is w = -T.w (the Z of the frame); T.fwd returns +T.w
  let err = 0; for (const [x, y, z] of [[3.5, 7.25, 2.5], [100.5, 60.5, 11.81], [0.25, 130.75, 6]]) { const q = f(x, y, z); for (let k = 0; k < 3; k++) err = Math.max(err, Math.abs(rows[k][0] * x + rows[k][1] * y + rows[k][2] * z + rows[k][3] - (k === 2 ? -q[k] : q[k]))); }
  if (err > 1e-6) throw new Error('capas pack: T is not linear (error ' + err + ')'); return { rows, ps: T.ps, ox: T.ox, oy: T.oy, linearError: err }; };
/* the inverse at a known height, from the matrix alone (the 2 x 2 system of u, v), independent of E.s5.xform */
P.invAtZ = (M, u, v, z) => { const [[a, b, c, o1], [d, e, f, o2]] = M.rows, ru = u - c * z - o1, rv = v - f * z - o2, det = a * e - b * d; return [(ru * e - b * rv) / det, (a * rv - d * ru) / det]; };

/* ---------------------------------------------------------------- build */
/* ctx = tools/maqueta_capas_checks.js setup(); o = { conv ('fondo'), mutateC (hook on the converted layers, test only) }.  Returns { files: Map(name -> Buffer), manifest, mem } */
P.build = async function (ctx, o) {
  o = o || {}; const { E, K, MQ, d, et, S, pack, etq } = ctx, PNT = E.s5.paint, conv = o.conv || 'fondo', C = K.convert(S, conv); if (o.mutateC) o.mutateC(C);
  const T = C.T, F = C.frame, { Wc, Hc, N } = C, { Wp, Hp } = F, order = F.T0.order, M = P.matrix(T), files = new Map(), mem = { C, T, M, Wp, Hp, order, layers: {} };
  const keyOfCell = (x, y) => (order.y > 0 ? y : Hc - 1 - y) * Wc + (order.x > 0 ? x : Wc - 1 - x), fnT = W.functionTable(et.groups, o.mutateFn), fnOf = (g) => fnT.byId[g] ? fnT.byId[g].fn.join('+') || 'sin declarar' : 'sin declarar';
  // the merged frame of main (fill and pit): the view
  const scF = K.paint(C), flF = MQ.flat(scF), FILL = conv === 'fondo' ? K.fill(C, scF) : { scene: scF }, frameMain = PNT.frame(MQ.flat(FILL.scene)), box = frameMain.box, bw = frameMain.w, bh = frameMain.h; mem.scF = scF; mem.flF = flF; mem.frameMain = frameMain; mem.fill = FILL;
  const put = (name, buf) => files.set(name, buf);
  // ---- the elements (columnar)
  const cols = (rows, keys) => Object.fromEntries(keys.map((k) => [k, rows.map((r) => r[k])])), flat8 = (q, f) => (q ? q.flatMap((p) => [f(p[0]), f(p[1])]) : null), cellXY = (i) => [i % Wc, ((i - (i % Wc)) / Wc) | 0];
  const labOf = et.lab, elem = {};
  for (const n of P.TILE) elem[n] = C[n].map((e) => { const [x, y] = cellXY(e.i); return { i: e.i, x, y, room: e.lab, fn: fnOf(e.lab), k: e.k, pal: e.pal, ter: e.ter, walk: e.walk ? 1 : 0, seq: keyOfCell(x, y), z: r6(e.z), hs: r6(e.hsz), he: r6(e.hez), u: r6(e.u), v: r6(e.v), w: r6(-e.w), top: flat8(e.top, r3), south: flat8(e.south, r3), east: flat8(e.east, r3) }; });
  elem.etiquetas = C.etiquetas.map((e) => { const [x, y] = cellXY(e.i); return { i: e.i, x, y, room: e.lab, fn: fnOf(e.lab), walk: e.walk ? 1 : 0, z: r6(e.z), u: r6(e.u), v: r6(e.v), w: r6(-e.w) }; });
  const pilSeq = new Map(); for (const q of K.paint(C, { layers: ['pilares'] }).pillars) pilSeq.set(q.id, q.seq);
  elem.pilares = C.pilares.map((q) => { const g = labOf[Math.floor(q.cy) * Wc + Math.floor(q.cx)]; return { id: q.id, tipo: q.tipo, cx: q.cx, cy: q.cy, hw: q.hw, z_base: q.z_base, alto: q.alto, top: r6(q.top), seq: pilSeq.get(q.id), room: g, fn: fnOf(g), cap: [q.cap[0], q.cap[1], -q.cap[2]].map(r6), base: [q.base[0], q.base[1], -q.base[2]].map(r6), capQuad: flat8(q.capQuad, r3) }; });
  const rails = C.rails.map((e) => ({ i: e.i, f: e.f, c: e.c, side: e.side, room: e.lab, fn: fnOf(e.lab), z: r6(e.z), h: e.h, a: e.a.map(r6), b: e.b.map(r6), a2: e.a2.map(r6), b2: e.b2.map(r6) }));
  const KEYS = { piso: ['i', 'x', 'y', 'room', 'fn', 'k', 'pal', 'ter', 'walk', 'seq', 'z', 'hs', 'he', 'u', 'v', 'w', 'top', 'south', 'east'], etiquetas: ['i', 'x', 'y', 'room', 'fn', 'walk', 'z', 'u', 'v', 'w'], pilares: ['id', 'tipo', 'cx', 'cy', 'hw', 'z_base', 'alto', 'top', 'seq', 'room', 'fn', 'cap', 'base', 'capQuad'] };
  KEYS.muros = KEYS.piso; KEYS.escaleras = KEYS.piso;
  for (const n of P.LAYERS) { const j = { layer: n, count: elem[n].length, ...cols(elem[n], KEYS[n]) }; if (n === 'muros') { j.rails = cols(rails, ['i', 'f', 'c', 'side', 'room', 'fn', 'z', 'h', 'a', 'b', 'a2', 'b2']); j.railCount = rails.length; } put(`elementos/${n}.json`, Buffer.from(JSON.stringify(j) + '\n')); }
  mem.elem = elem; mem.rails = rails;
  // ---- the pixel buffers (one scene per layer: the layer ALONE)
  let wmin = Infinity, wmax = -Infinity; const lay = {};
  for (const n of P.PIXEL) { const sc = K.paint(C, { layers: [n] }), fl = MQ.flat(sc), id = new Int32Array(Wp * Hp).fill(-1), face = new Uint8Array(Wp * Hp), seq = new Int32Array(Wp * Hp).fill(-1);
    if (n === 'pilares') { for (let p = 0; p < Wp * Hp; p++) if (fl.pid[p] && fl.cls[p] === 5) { const q = sc.pillars[fl.pid[p] - 1]; id[p] = q.id; face[p] = fl.face[p]; seq[p] = q.seq; } }
    else for (let p = 0; p < Wp * Hp; p++) if (sc.paint.face[p]) { id[p] = sc.paint.tid[p]; face[p] = sc.paint.face[p]; seq[p] = sc.paint.seq[p]; }
    for (let p = 0; p < Wp * Hp; p++) if (face[p]) { if (fl.Z[p] < wmin) wmin = fl.Z[p]; if (fl.Z[p] > wmax) wmax = fl.Z[p]; }
    lay[n] = { sc, fl, id, face, seq, Z: fl.Z }; }
  mem.layers = lay;
  const step = (wmax - wmin) / 65534, qw = (z) => Math.round((z - wmin) / step) + 1;
  for (const n of P.PIXEL) { const { id, face, Z, fl } = lay[n], ids = new Uint8Array(Wp * Hp * 3), fc = new Uint8Array(Wp * Hp), w16 = new Uint16Array(Wp * Hp);
    for (let p = 0; p < Wp * Hp; p++) if (face[p]) { const v = id[p] + 1; ids[p * 3] = v & 255; ids[p * 3 + 1] = (v >> 8) & 255; ids[p * 3 + 2] = (v >> 16) & 255; fc[p] = face[p]; w16[p] = qw(Z[p]); }
    put(`buffers/${n}_ids.png`, P.png(Wp, Hp, 3, 8, ids)); put(`buffers/${n}_face.png`, P.png(Wp, Hp, 1, 8, fc)); put(`buffers/${n}_w.png`, P.png(Wp, Hp, 1, 16, w16));
    // the layer alone (own colours), cropped to the box of the frame
    const pr = new Uint8Array(bw * bh * 4); for (let r = box[0]; r < box[1]; r++) for (let c = box[2]; c < box[3]; c++) { const p = r * Wp + c, q = ((r - box[0]) * bw + (c - box[2])) * 4; if (face[p]) { pr[q] = Math.floor(fl.rgb[p * 3]); pr[q + 1] = Math.floor(fl.rgb[p * 3 + 1]); pr[q + 2] = Math.floor(fl.rgb[p * 3 + 2]); pr[q + 3] = 255; } }
    put(`previews/${n}_sola.png`, P.png(bw, bh, 4, 8, pr)); }
  // ---- the union and the layers' own pixels with the colours of the frame
  const U = P.compose(mem, {}); mem.union = U;
  for (const n of P.PIXEL) { const pr = new Uint8Array(bw * bh * 4); for (let r = box[0]; r < box[1]; r++) for (let c = box[2]; c < box[3]; c++) { const p = r * Wp + c, q = ((r - box[0]) * bw + (c - box[2])) * 4; if (U.owner[p] === n && flF.face[p]) { pr[q] = Math.floor(flF.rgb[p * 3]); pr[q + 1] = Math.floor(flF.rgb[p * 3 + 1]); pr[q + 2] = Math.floor(flF.rgb[p * 3 + 2]); pr[q + 3] = 255; } }
    put(`previews/${n}_en_cuadro.png`, P.png(bw, bh, 4, 8, pr)); }
  put('vistas/cuadro_main.png', P.png(bw, bh, 4, 8, new Uint8Array(frameMain.rgba.buffer, frameMain.rgba.byteOffset, frameMain.rgba.byteLength)));
  { const pal = W.palette(et.groups.length), idx = new Map(et.groups.map((g, k) => [g.id, k])), im = new Uint8Array(Wc * Hc * 4), sc = 4, big = new Uint8Array(Wc * sc * Hc * sc * 4);
    for (let i = 0; i < N; i++) { const g = et.lab[i]; if (g >= 0 && idx.has(g)) { const c = pal[idx.get(g)]; im[i * 4] = c[0]; im[i * 4 + 1] = c[1]; im[i * 4 + 2] = c[2]; im[i * 4 + 3] = 255; } }
    for (let y = 0; y < Hc * sc; y++) for (let x = 0; x < Wc * sc; x++) { const s = ((y / sc | 0) * Wc + (x / sc | 0)) * 4, q = (y * Wc * sc + x) * 4; big[q] = im[s]; big[q + 1] = im[s + 1]; big[q + 2] = im[s + 2]; big[q + 3] = im[s + 3]; }
    put('vistas/etiquetas_cenital.png', P.png(Wc * sc, Hc * sc, 4, 8, big)); }
  // ---- the manifest
  const fileSha = Object.fromEntries([...files].sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, v]) => [k, sha(v)]));
  const manifest = { format: P.FORMAT, row: conv, camera: 'Cam 9 (Cavalier 71, the back plane true)', note: 'a 3D that emulates a 2D under ONE camera (row fondo); nothing is baked; any 2D shell is derived',
    source: { npz_sha256: 'f977a8b800bbaf94c6ff0ecd033d00bb865b6a138eba5aa3ef75a6c6ed1f5f86', etiquetas_sha256: sha(fs.readFileSync(path.join(__dirname, '../data/proto_maqueta_5f_etiquetas.json'))), pack_sha256: sha(fs.readFileSync(path.join(__dirname, '../data/proto_maqueta_5f.json'))) },
    T: { ...M, note: 'u = cx x + cy y + cz z + c0 with (x, y) in cells and z in height units; rows = u, v, w; the third row evaluates to the w of the elements = -T.w (the frame Z)' },
    frame: { OFF: F.OFF, OX: F.OX, Wp, Hp, PS: T.ps, cellPx: Math.abs(T.uX), heightPx: Math.abs(T.vZ), H_cells: d.H, H_px: d.H * Math.abs(T.vZ), order, box: { r0: box[0], r1: box[1], c0: box[2], c1: box[3] }, viewW: bw, viewH: bh, Wc, Hc },
    w16: { wmin: wmin, step: step, maxError: step / 2, encoding: 'w = wmin + (v - 1) * step, 0 = nothing' },
    precision: { uvwz: '6 decimals', polygons: '3 decimals (max error 5e-4 px)' },
    layers: Object.fromEntries(P.LAYERS.map((n) => [n, { count: elem[n].length, ...(n === 'muros' ? { rails: rails.length, cara: elem.muros.filter((e) => e.k === 4).length, muro: elem.muros.filter((e) => e.k === 3).length } : {}), elements: `elementos/${n}.json`, ...(P.PIXEL.includes(n) ? { ids: `buffers/${n}_ids.png`, face: `buffers/${n}_face.png`, w: `buffers/${n}_w.png`, sola: `previews/${n}_sola.png`, en_cuadro: `previews/${n}_en_cuadro.png` } : { view: 'vistas/etiquetas_cenital.png', drawn: false }) }])),
    functions: fnT, views: { cuadro_main: 'vistas/cuadro_main.png', cuadro_main_sha256_pixels: sha(Buffer.from(frameMain.rgba.buffer, frameMain.rgba.byteOffset, frameMain.rgba.byteLength)) }, files: fileSha };
  put('manifest.json', Buffer.from(JSON.stringify(manifest, null, 1) + '\n'));
  return { files, manifest, mem }; };

/* ---------------------------------------------------------------- the union of the layers (works on the in-memory buffers or on the ones read back from the pack) */
/* mem.layers[n] = { id (Int32, -1 none), face (Uint8), seq (Int32), Z (Float32) }; o.omit = layers left out of the union (test only).  Returns { tid, face, seq, Z, owner (layer name per pixel, '' none), pid } */
P.compose = function (mem, o) {
  o = o || {}; const { Wp, Hp } = mem, n = Wp * Hp, L = mem.layers, omit = new Set(o.omit || []), tid = new Int32Array(n).fill(-1), face = new Uint8Array(n), seq = new Int32Array(n).fill(-1), Z = new Float32Array(n), owner = new Array(n).fill(''), pid = new Int32Array(n).fill(-1);
  for (const name of P.TILE) { if (omit.has(name) || !L[name]) continue; const l = L[name]; for (let p = 0; p < n; p++) if (l.face[p] && l.seq[p] > seq[p]) { tid[p] = l.id[p]; face[p] = l.face[p]; seq[p] = l.seq[p]; Z[p] = l.Z[p]; owner[p] = name; } }
  if (L.pilares && !omit.has('pilares')) { const l = L.pilares; for (let p = 0; p < n; p++) if (l.face[p] && l.seq[p] >= seq[p]) { face[p] = l.face[p]; seq[p] = l.seq[p]; Z[p] = l.Z[p]; owner[p] = 'pilares'; pid[p] = l.id[p]; } }   // tid stays the tile under it, as in E.s5.maqueta.flat
  return { tid, face, seq, Z, owner, pid }; };

/* ---------------------------------------------------------------- read the pack back from the files alone (no viewer): { manifest, elements, layers (buffers as compose wants them) } */
P.read = async function (files, E) {
  const get = (name) => { const b = files.get(name); if (!b) throw new Error('pack: missing ' + name); return b; }, manifest = JSON.parse(get('manifest.json').toString()), Wp = manifest.frame.Wp, Hp = manifest.frame.Hp, Wc = manifest.frame.Wc, Hc = manifest.frame.Hc, ord = manifest.frame.order;
  const out = { manifest, Wp, Hp, order: ord, elements: {}, layers: {}, M: manifest.T }; for (const n of P.LAYERS) out.elements[n] = JSON.parse(get(`elementos/${n}.json`).toString());
  const wmin = manifest.w16.wmin, step = manifest.w16.step, keyOfCell = (i) => { const x = i % Wc, y = (i - x) / Wc; return (ord.y > 0 ? y : Hc - 1 - y) * Wc + (ord.x > 0 ? x : Wc - 1 - x); };
  const pilSeq = new Map(out.elements.pilares.id.map((id, k) => [id, out.elements.pilares.seq[k]]));
  for (const n of P.PIXEL) { const ids = await E.decodePng(get(`buffers/${n}_ids.png`)), fc = await E.decodePng(get(`buffers/${n}_face.png`)), w = await E.decodePng(get(`buffers/${n}_w.png`)), id = new Int32Array(Wp * Hp).fill(-1), seq = new Int32Array(Wp * Hp).fill(-1), Z = new Float32Array(Wp * Hp), face = new Uint8Array(fc.channels[0]);
    for (let p = 0; p < Wp * Hp; p++) if (face[p]) { id[p] = (ids.channels[0][p] | (ids.channels[1][p] << 8) | (ids.channels[2][p] << 16)) - 1; seq[p] = n === 'pilares' ? pilSeq.get(id[p]) : keyOfCell(id[p]); Z[p] = wmin + (w.channels[0][p] - 1) * step; }
    out.layers[n] = { id, face, seq, Z }; }
  out.Wp = Wp; out.Hp = Hp; return out; };
P.write = function (dir, files) { for (const [name, buf] of files) { const f = path.join(dir, name); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, buf); } };
P.readDir = function (dir) { const m = new Map(), add = (rel) => m.set(rel, fs.readFileSync(path.join(dir, rel))); add('manifest.json'); for (const d of ['elementos', 'buffers', 'previews', 'vistas']) for (const f of fs.readdirSync(path.join(dir, d)).sort()) add(d + '/' + f); return m; };
