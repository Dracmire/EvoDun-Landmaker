/* STAGE 5, 5F maqueta, P4, G6 (captures, not controls): dumps the RAW PANELS of the depth sheets (RGB + index.json) that tools/maqueta_profundidad_shots.py stitches with labels.
   `node tools/measure_maqueta5f_profundidad_shots.js OUTDIR`  ->  OUTDIR/raw/*.rgb, OUTDIR/raw/index.json
   panels: w in false colour per layer (half scale); every cajon of every partition alone on a neutral background (0.4 scale); per room the frame at pose 0 and at the four extreme poses of the wide V6 range, displaced with the SAME splat as the measure (nearest wins),
   holes marked in two colours: cyan = a hidden fragment of the maqueta lands there (data behind), magenta = no data. Only the holes inside the room are marked. Nothing is added to the maqueta; the displaced frame is a view of the measure, not a render of the product. */
'use strict';
const fs = require('fs'), path = require('path'), X = require('./maqueta_capas_checks.js'), M = require('./measure_maqueta5f_profundidad.js'), D = require('./maqueta_profundidad.js'), PK = require('./maqueta_capas_pack.js');
(async () => {
  const OUT = path.resolve(process.argv[2] || 'profundidad_hojas'), RAW = path.join(OUT, 'raw'); fs.mkdirSync(RAW, { recursive: true });
  const ctx = await X.setup(), { E } = ctx, B = await M.build(ctx, {}), { mem, R } = B, { Wp, Hp, n, face, lay, eid, fz, proom, parts } = mem, files3 = PK.readDir(M.P3);
  const img = await E.decodePng(files3.get('vistas/cuadro_main.png')), rgba = new Uint8Array(n * 4); for (let p = 0; p < n; p++) for (let k = 0; k < 4; k++) rgba[p * 4 + k] = img.channels[k][p];
  const index = { panels: [], wRange: [R.global.wMin, null] }, dump = (name, w, h, rgb, meta) => { fs.writeFileSync(path.join(RAW, name + '.rgb'), Buffer.from(rgb.buffer, rgb.byteOffset, rgb.byteLength)); index.panels.push({ name, w, h, ...meta }); };
  const wMin = mem.wmin; let wMax = -Infinity; for (let p = 0; p < n; p++) if (face[p] && fz[p] > wMax) wMax = fz[p]; index.wRange = [wMin, wMax];
  const ramp = (t) => { t = Math.max(0, Math.min(1, t)); const S = [[68, 1, 84], [59, 82, 139], [33, 145, 140], [94, 201, 98], [253, 231, 37]], x = t * (S.length - 1), i = Math.min(S.length - 2, Math.floor(x)), f = x - i; return S[i].map((v, k) => Math.round(v + (S[i + 1][k] - v) * f)); };
  // 1. w in false colour per layer (half scale, nearest); the layer-alone buffers of the P3 pack; etiquetas has none (it is the labels of the floor cells: the w of piso)
  { const sc = 2, w = Math.ceil(Wp / sc), h = Math.ceil(Hp / sc);
    const layerW = { fused: { face, Z: fz } }; for (const nm of ['piso', 'muros', 'escaleras', 'pilares']) { const L = mem.rd.layers[nm]; layerW[nm] = { face: L.face, Z: L.Z }; }
    for (const [nm, L] of Object.entries(layerW)) { const out = new Uint8Array(w * h * 3).fill(235); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const p = y * sc * Wp + x * sc; if (!L.face[p]) continue; const c = ramp((L.Z[p] - wMin) / (wMax - wMin)); out.set(c, (y * w + x) * 3); } dump('w_' + nm, w, h, out, { kind: 'wfalse', layer: nm, scale: 1 / sc }); } }
  // 2. every cajon alone on a neutral background (0.4 scale)
  { const sc = 2.5, w = Math.ceil(Wp / sc), h = Math.ceil(Hp / sc); for (const p of parts) for (let k = 0; k < p.boxes.length; k++) { const out = new Uint8Array(w * h * 3).fill(205); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const q = Math.floor(y * sc) * Wp + Math.floor(x * sc); if (p.px[q] === k) { const o = (y * w + x) * 3; out[o] = rgba[q * 4]; out[o + 1] = rgba[q * 4 + 1]; out[o + 2] = rgba[q * 4 + 2]; } } dump(`cajon_${p.id}_${k}`, w, h, out, { kind: 'cajon', partition: p.id, box: k, scale: 1 / sc }); } }
  // 3. per room: pose 0 and the four extreme poses
  const masks = {}, POSES = [[-1.5, -1], [1.5, -1], [-1.5, 0.5], [1.5, 0.5]]; for (const [tx, ty] of POSES) { const f = `huecos/mascaras/mask_${(tx + ',' + ty).replace(',', '_').replace('-', 'm').replace('-', 'm')}.png`, m = await E.decodePng(B.files.get(f)); masks[tx + ',' + ty] = m.channels[0]; }
  for (const wi of R.windows) { const [x0, y0, Ww, Hh] = wi.window, r = wi.room, vx = [], vy = [], vz = [], vp = [], rec = (tx, ty) => R.holes.find((q) => q.room === r && q.variant === 'primary' && q.pose[0] === tx && q.pose[1] === ty);
    for (let y = 0; y < Hh; y++) for (let x = 0; x < Ww; x++) { const p = (y0 + y) * Wp + x0 + x; if (!face[p]) continue; vx.push(x); vy.push(y); vz.push(fz[p] - wi.zmin + D.HYP.Z_NEAR); vp.push(p); }
    const vis = { n: vx.length, x: Int32Array.from(vx), y: Int32Array.from(vy), Z: Float64Array.from(vz) };
    const panel = (tx, ty, name, meta) => { const rc = rec(tx, ty) || rec(0, 0), par = { Zh: rc.Zh, Kc: rc.Kc }, sp = D.splat(vis, { W: Ww, H: Hh }, par, tx, ty, { render: true }), out = new Uint8Array(Ww * Hh * 3).fill(48), ss = D.HYP.SS;
      for (let y = 0; y < Hh; y++) for (let x = 0; x < Ww; x++) { let best = -1, bz = -1; for (let j = 0; j < ss; j++) for (let i = 0; i < ss; i++) { const q = (y * ss + j) * sp.NW + x * ss + i; if (sp.wn[q] >= 0 && sp.zb[q] > bz) { bz = sp.zb[q]; best = sp.wn[q]; } }
        const o = (y * Ww + x) * 3, gp = (y0 + y) * Wp + x0 + x; if (best >= 0) { const p = vp[best]; out[o] = rgba[p * 4]; out[o + 1] = rgba[p * 4 + 1]; out[o + 2] = rgba[p * 4 + 2]; } else if (tx || ty) { const m = masks[tx + ',' + ty][gp]; if (proom[gp] === r && m) { const c = (m === 1 || m === 3) ? [0, 200, 255] : [255, 0, 150]; out.set(c, o); } } }
      dump(name, Ww, Hh, out, { kind: 'room', room: r, pose: [tx, ty], ...meta }); };
    panel(0, 0, `room${r}_p0`, { fn: wi.fn }); for (const [tx, ty] of POSES) { const rc = rec(tx, ty); panel(tx, ty, `room${r}_${tx}_${ty}`, { fn: wi.fn, holePx: rc.holePx, silhouettePx: rc.silhouettePx, grietaDatos: rc.grietaDatos, grietaSinDatos: rc.grietaSinDatos, anchoDatos: rc.anchoDatos, anchoSinDatos: rc.anchoSinDatos, Zh: rc.Zh, Kc: rc.Kc }); } }
  index.partitions = R.partitions.map((p) => ({ id: p.id, name: p.name, boxes: p.boxes.map((b) => ({ name: b.name, lo: b.lo, hi: b.hi, pct: b.pctPixels })) }));
  fs.writeFileSync(path.join(RAW, 'index.json'), JSON.stringify(index)); console.log(`raw panels: ${index.panels.length} -> ${RAW}`);
})().catch((e) => { console.error(e); process.exit(2); });
