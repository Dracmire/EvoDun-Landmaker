/* STAGE 5, 5F maqueta, conversion by layers: G5 (the captures) and section 8 (the HOLES, measured and reported, NOT filled: the fill with the 3D base is phase B, another go).
   `node tools/measure_maqueta5f_capas.js OUTDIR` writes in OUTDIR: layer_<name>.rgba (+ a .json with the size) of every layer alone and of the set in the row fondo, label colours, the top view of `clase` with the converted layers read back
   over it (topview_<name>.rgba), and holes.json. tools/maqueta_capas_shots.py turns the .rgba into .png. A HOLE = an unpainted pixel that is not 4-connected to the border of the buffer through unpainted pixels (enclosed by painted ones);
   "row gaps" = unpainted pixels between the first and the last painted pixel of their row (it includes the void of the map: it is the looser number). Where: the tiles that border each hole (their class, their room) and a cell read back by the inverse. */
const fs = require('fs'), path = require('path'), X = require('./maqueta_capas_checks.js');
(async () => {
  const O = process.argv[2] || path.join(__dirname, '../../shots'); fs.mkdirSync(O, { recursive: true });
  const ctx = await X.setup(), { E, K, MQ, d, et, S } = ctx, C = K.convert(S, 'fondo'), T = C.T, Wc = d.Wc, PNT = E.s5.paint, out = { size: null, layers: {} };
  const kOf = new Int8Array(C.N).fill(-1); for (const n of ['piso', 'muros', 'escaleras']) for (const e of C[n]) kOf[e.i] = e.k; const KN = { 1: 'floor', 2: 'stair', 3: 'wall', 4: 'cara' };
  const stairs = [], walls = []; for (const e of C.escaleras) stairs.push([e.i % Wc, (e.i / Wc) | 0]); for (const e of C.muros) if (e.k === 3) walls.push([e.i % Wc, (e.i / Wc) | 0]);
  const holes = (sc, name, fl) => {
    const { Wp, Hp } = sc.paint, face = fl.face, tid = fl.tid, n = Wp * Hp, out0 = new Uint8Array(n); const q = []; const push = (p) => { if (!face[p] && !out0[p]) { out0[p] = 1; q.push(p); } };
    for (let c = 0; c < Wp; c++) { push(c); push((Hp - 1) * Wp + c); } for (let r = 0; r < Hp; r++) { push(r * Wp); push(r * Wp + Wp - 1); }
    for (let h = 0; h < q.length; h++) { const p = q[h], r = (p / Wp) | 0, c = p - r * Wp; if (c > 0) push(p - 1); if (c < Wp - 1) push(p + 1); if (r > 0) push(p - Wp); if (r < Hp - 1) push(p + Wp); }
    const seen = new Uint8Array(n); let total = 0, comps = []; let painted = 0; for (let p = 0; p < n; p++) if (face[p]) painted++;
    for (let p = 0; p < n; p++) if (!face[p] && !out0[p] && !seen[p]) { const st = [p]; seen[p] = 1; let size = 0, r0 = 1e9, r1 = -1, c0 = 1e9, c1 = -1; const border = new Map();
      while (st.length) { const u = st.pop(); size++; const r = (u / Wp) | 0, c = u - r * Wp; if (r < r0) r0 = r; if (r > r1) r1 = r; if (c < c0) c0 = c; if (c > c1) c1 = c;
        for (const v of [c > 0 ? u - 1 : -1, c < Wp - 1 ? u + 1 : -1, r > 0 ? u - Wp : -1, r < Hp - 1 ? u + Wp : -1]) { if (v < 0) continue; if (face[v]) { const id = tid[v]; if (id >= 0) border.set(id, (border.get(id) || 0) + 1); } else if (!seen[v] && !out0[v]) { seen[v] = 1; st.push(v); } } }
      total += size; const byClass = {}; for (const [id] of border) { const k = KN[kOf[id]] || '?'; byClass[k] = (byClass[k] || 0) + 1; }
      let best = -1, bn = 0; for (const [id, v] of border) if (v > bn) { bn = v; best = id; }
      const cc = best >= 0 ? [best % Wc, (best - best % Wc) / Wc] : null; let dSt = null, dWall = null; if (cc) { dSt = 1e9; dWall = 1e9; for (const t of stairs) dSt = Math.min(dSt, Math.max(Math.abs(t[0] - cc[0]), Math.abs(t[1] - cc[1]))); for (const t of walls) dWall = Math.min(dWall, Math.max(Math.abs(t[0] - cc[0]), Math.abs(t[1] - cc[1]))); }
      comps.push({ nearestStairCells: dSt, nearestWallCells: dWall, px: size, bbox: [c0, r0, c1, r1], borderTiles: border.size, byClass, cell: best >= 0 ? [best % Wc, (best - best % Wc) / Wc] : null, room: best >= 0 ? et.lab[best] : null }); }
    comps.sort((a, b) => b.px - a.px);
    let rowGap = 0; for (let r = 0; r < Hp; r++) { let a = -1, b = -1; for (let c = 0; c < Wp; c++) if (face[r * Wp + c]) { if (a < 0) a = c; b = c; } if (a >= 0) for (let c = a; c <= b; c++) if (!face[r * Wp + c]) rowGap++; }
    const byClass = {}, byRoom = {}; for (const c of comps) { for (const [k, v] of Object.entries(c.byClass)) byClass[k] = (byClass[k] || 0) + c.px; if (c.room !== null) byRoom[c.room] = (byRoom[c.room] || 0) + c.px; }
    const hist = { '1': 0, '2-3': 0, '4-15': 0, '16-99': 0, '100+': 0 }; for (const c of comps) hist[c.px === 1 ? '1' : c.px <= 3 ? '2-3' : c.px <= 15 ? '4-15' : c.px < 100 ? '16-99' : '100+']++;
    return { name, buffer: [Wp, Hp], paintedPx: painted, holePx: total, holeComponents: comps.length, holeShareOfPainted: +(100 * total / painted).toFixed(5), rowGapPx: rowGap, sizeHistogram: hist, holePxByBorderingClass: byClass, top: comps.slice(0, 6), holeRoomsTop: Object.entries(byRoom).sort((a, b) => b[1] - a[1]).slice(0, 6) }; };
  const raw = (file, w, h, rgba) => { fs.writeFileSync(path.join(O, file + '.rgba'), Buffer.from(rgba.buffer, rgba.byteOffset, rgba.byteLength)); fs.writeFileSync(path.join(O, file + '.json'), JSON.stringify({ w, h })); };
  // the layers alone and the set; every image is pasted on the canvas of the SET so that they line up (the same offset, the same size)
  const runs = { conjunto: ['piso', 'muros', 'escaleras', 'pilares'], piso: ['piso'], muros: ['muros'], escaleras: ['escaleras'], pilares: ['pilares'] };
  let REF = null; const pad = (fr) => { if (!REF) return fr; const out = new Uint8ClampedArray(REF.w * REF.h * 4); for (let p = 0; p < REF.w * REF.h; p++) { out[p * 4] = 23; out[p * 4 + 1] = 20; out[p * 4 + 2] = 36; out[p * 4 + 3] = 255; }
    const dx = fr.box[2] - REF.box[2], dy = fr.box[0] - REF.box[0]; for (let r = 0; r < fr.h; r++) for (let c = 0; c < fr.w; c++) { const x = c + dx, y = r + dy; if (x < 0 || y < 0 || x >= REF.w || y >= REF.h) continue; const o = (y * REF.w + x) * 4, q = (r * fr.w + c) * 4; out[o] = fr.rgba[q]; out[o + 1] = fr.rgba[q + 1]; out[o + 2] = fr.rgba[q + 2]; } return { w: REF.w, h: REF.h, rgba: out, box: REF.box }; };
  for (const [name, layers] of Object.entries(runs)) { const sc = K.paint(C, { layers }), fl = MQ.flat(sc), fr0 = PNT.frame(fl); if (!REF) REF = fr0; const fr = pad(fr0); raw('layer_' + name, fr.w, fr.h, fr.rgba); out.layers[name] = { ...holes(sc, name, fl), frame: [fr.w, fr.h], pixelsByClass: MQ.pixelsByClass(fl) }; }
  // the label layer: the tiles coloured by room (a fixed palette by id), the set of tiles of piso + escaleras
  { const sc = K.paint(C, { layers: ['piso', 'escaleras', 'muros'] }), { tid, face, Wp, Hp } = sc.paint, rgba = new Uint8ClampedArray(Wp * Hp * 4), col = (g) => { const h = (g * 2654435761 >>> 0), k = g >= 100 ? 0.55 : 1; return [(60 + (h & 127)) * k | 0, (60 + ((h >> 7) & 127)) * k | 0, (60 + ((h >> 14) & 127)) * k | 0]; };
    const labC = new Int32Array(C.N).fill(-1); for (const e of C.etiquetas) labC[e.i] = e.lab;
    for (let p = 0; p < Wp * Hp; p++) { const o = p * 4; if (!face[p] || tid[p] < 0) { rgba[o] = 23; rgba[o + 1] = 20; rgba[o + 2] = 36; rgba[o + 3] = 255; continue; } const l = labC[tid[p]], c = l < 0 ? [90, 90, 96] : col(l), s = face[p] === 1 ? 1 : face[p] === 2 ? 0.8 : 0.62; rgba[o] = c[0] * s; rgba[o + 1] = c[1] * s; rgba[o + 2] = c[2] * s; rgba[o + 3] = 255; }
    const fl = MQ.flat(sc), fr = PNT.frame(fl); // crop to the frame of the flat paint so that it lines up with the other layers
    const crop = new Uint8ClampedArray(fr.w * fr.h * 4), [x0, , y0] = [fr.box[2], 0, fr.box[0]]; for (let r = 0; r < fr.h; r++) for (let c = 0; c < fr.w; c++) { const p = (r + y0) * Wp + c + x0, o = (r * fr.w + c) * 4, s = p * 4; crop[o] = rgba[s]; crop[o + 1] = rgba[s + 1]; crop[o + 2] = rgba[s + 2]; crop[o + 3] = 255; }
    const pc = pad({ w: fr.w, h: fr.h, rgba: crop, box: fr.box }); raw('layer_etiquetas', pc.w, pc.h, pc.rgba); out.layers.etiquetas = { labelsColoured: C.etiquetas.length }; }
  // the top view of `clase` (k = 4) with each converted layer read back by the inverse over it: a dot per element at the cell it recovers to; the pillars as the square of their cap
  { const k = 4, td = MQ.topDown(d, k), w = td.w, h = td.h, ring = (rgba, cx, cy, hw, col) => { const x0 = Math.round((cx - hw) * k), x1 = Math.round((cx + hw) * k), y0 = Math.round((cy - hw) * k), y1 = Math.round((cy + hw) * k); for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { if (x < 0 || y < 0 || x >= w || y >= h) continue; if (x === x0 || x === x1 - 1 || y === y0 || y === y1 - 1) { const o = (y * w + x) * 4; rgba[o] = col[0]; rgba[o + 1] = col[1]; rgba[o + 2] = col[2]; } } };
    const dot = (rgba, x, y, col) => { for (let a = 1; a <= 2; a++) for (let b = 1; b <= 2; b++) { const px = Math.floor(x) * k + a, py = Math.floor(y) * k + b, o = (py * w + px) * 4; rgba[o] = col[0]; rgba[o + 1] = col[1]; rgba[o + 2] = col[2]; } };
    const COL = { piso: [255, 255, 255], etiquetas: [0, 255, 120], muros: [255, 60, 220], escaleras: [255, 230, 0] }; const report = {};
    for (const name of ['piso', 'etiquetas', 'muros', 'escaleras', 'pilares', 'todo']) { const rgba = new Uint8ClampedArray(td.rgba), names = name === 'todo' ? ['piso', 'etiquetas', 'muros', 'escaleras', 'pilares'] : [name]; let off = 0, n = 0;
      for (const nm of names) { if (nm === 'pilares') { for (const q of C.pilares) { const r = K.recoverPillar(T, q); ring(rgba, r.cx, r.cy, q.hw, [255, 80, 80]); ring(rgba, r.cx, r.cy, MQ.BASE_W / 2, [255, 255, 255]); n++; } continue; }
        for (const e of C[nm]) { const rc = K.recoverCell(T, e, Wc); if (rc.i !== e.i) off++; dot(rgba, rc.fx, rc.fy, COL[nm]); n++; } }
      raw('topview_' + name, w, h, rgba); report[name] = { elements: n, off }; }
    out.topview = report; }
  out.size = { Wc: d.Wc, Hc: d.Hc }; fs.writeFileSync(path.join(O, 'holes.json'), JSON.stringify(out, null, 1));
  for (const [k, v] of Object.entries(out.layers)) if (v.holePx !== undefined) console.log(`${k.padEnd(10)} buffer ${v.buffer.join('x')} painted ${v.paintedPx} px | holes ${v.holePx} px in ${v.holeComponents} pieces (${v.holeShareOfPainted} %) | row gaps ${v.rowGapPx} | sizes ${JSON.stringify(v.sizeHistogram)} | by class ${JSON.stringify(v.holePxByBorderingClass)}`);
  console.log('topview', JSON.stringify(out.topview));
})();
