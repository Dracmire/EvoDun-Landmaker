/* STAGE 5, 5F maqueta, P7 "PINTURA POR CAPAS, CON CAPAS DE PROFUNDIDAD, CONGELADA" (request of [U] 2026-12-09 22:50): writes / checks docs/crystallizers/07-stage5/proto_maqueta_5f/pintura_pack/
   (manifest.json `evodun-maqueta-pintura-pack/0.1`, stack.json, capas/, hojas/ (the composites too), tablas.json, FREEZE.json). The pack carries the 87 PAINTED layers as full-frame RGBA PNGs (the frozen painting, 1.75 MB); the 3 x 156 depth layers and the 87 layers of the FLAT stack
   ("Modelo 1 solo", P7.1) are NOT in the repo (P7.1, [U] 2026-12-10: "¿son necesarios 573 png?"): FREEZE.json keeps the sha256 of the DECODED raster of every one of the 555 + 87, the viewer computes them, `--check` regenerates them (deterministic) and `--out` writes them when [U] needs them.
     node --max-old-space-size=7000 tools/export_maqueta5f_pintura.js              write the pack (the painted PNGs, hojas, stack.json, manifest, tablas, FREEZE; about 2 minutes: the three whole-frame passes of A1 dominate)
     node ... --check                       recompute everything and compare with FREEZE.json (exit 1 on any difference); `--paint` = only the painted + flat layers and the files (no depth pass)
     node ... --out <dir> [--combo <id>] [--flat]   writes the depth layers PNG (dir/profundidad/<combo>/<id>.png, only the combo asked or all three) and, with --flat, the flat stack (dir/plano/<id>.png) OUTSIDE the repo, and checks each one against the sha of FREEZE.json (exit 1 on a difference)
     node ... --no-rasters | --solas <dir>  the painted PNGs are skipped / every depth layer alone on mid-grey is written to <dir>/solas (5.7 MB, never uploaded)
   FROZEN (P7, 2026-12-10): FREEZE.json lists the hashes; it changes only on the explicit instruction of [U], in a PR of its own that updates that file. Nothing of the maqueta, capas_pack or profundidad_pack is written. */
'use strict';
const fs = require('fs'), path = require('path'), zlib = require('zlib'), crypto = require('crypto');
const K = require('./maqueta_pintura_checks.js');
const arg = (k) => { const i = process.argv.indexOf(k); return i < 0 ? null : (process.argv[i + 1] || true); };
const ROOT = K.ROOT, REL = 'docs/crystallizers/07-stage5/proto_maqueta_5f', PACK = path.join(ROOT, REL, 'pintura_pack'), sha = K.sha, u8 = (a) => Buffer.from(a.buffer, a.byteOffset, a.byteLength);
const FREEZE_FILES = ['src/s5/maqueta_pintura.js', 'src/s5/maqueta_pintura_prof.js', 'tools/maqueta_pintura_checks.js'];
const FREEZE_PHRASE = 'solo con la instrucción explícita de [U], en un PR aparte que actualiza este archivo';

/* ---------------------------------------------------------------------------------------------------------------------------------------------- PNG + helpers */
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc = (b) => { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]), c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
const png = (w, h, ch, data, level) => { const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = ch === 4 ? 6 : 2; const raw = Buffer.alloc((w * ch + 1) * h); for (let y = 0; y < h; y++) { raw[y * (w * ch + 1)] = 0; Buffer.from(data.buffer, data.byteOffset + y * w * ch, w * ch).copy(raw, y * (w * ch + 1) + 1); }
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', zlib.deflateSync(raw, { level: level == null ? 9 : level })), chunk('IEND', Buffer.alloc(0))]); };
exports.png = png;
/* the decoded full-frame RGBA raster of a cropped layer, as a hash (rows outside the bbox are zeros) */
const layerSha = (L, W, H) => { const h = crypto.createHash('sha256'), z = Buffer.alloc(W * 4), row = Buffer.alloc(W * 4);
  for (let y = 0; y < H; y++) { if (y < L.y0 || y >= L.y0 + L.h) { h.update(z); continue; } row.fill(0); Buffer.from(L.rgba.buffer, L.rgba.byteOffset + (y - L.y0) * L.w * 4, L.w * 4).copy(row, L.x0 * 4); h.update(row); } return h.digest('hex'); };
const fullRgba = (L, W, H) => { const out = new Uint8Array(W * H * 4); for (let y = 0; y < L.h; y++) out.set(L.rgba.subarray(y * L.w * 4, (y + 1) * L.w * 4), ((y + L.y0) * W + L.x0) * 4); return out; };
const median = (a) => { if (!a.length) return null; const s = Float64Array.from(a).sort(), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const r3 = (v) => (v == null ? null : +v.toFixed(3));
/* box-filter reduction of an RGB frame (n x n blocks) */
const reduce = (rgb, W, H, f, x0, y0, w, h) => { x0 = x0 || 0; y0 = y0 || 0; w = w == null ? W - x0 : w; h = h == null ? H - y0 : h; const ow = Math.floor(w / f), oh = Math.floor(h / f), out = new Uint8Array(ow * oh * 3);
  for (let y = 0; y < oh; y++) for (let x = 0; x < ow; x++) for (let c = 0; c < 3; c++) { let s = 0; for (let j = 0; j < f; j++) for (let i = 0; i < f; i++) s += rgb[((y0 + y * f + j) * W + x0 + x * f + i) * 3 + c]; out[(y * ow + x) * 3 + c] = Math.round(s / (f * f)); } return { w: ow, h: oh, rgb: out }; };
const hstack = (panels, gap, bg) => { const h = Math.max(...panels.map((p) => p.h)), w = panels.reduce((s, p) => s + p.w, 0) + gap * (panels.length - 1), out = new Uint8Array(w * h * 3); for (let i = 0; i < out.length; i += 3) { out[i] = bg[0]; out[i + 1] = bg[1]; out[i + 2] = bg[2]; }
  let x0 = 0; for (const p of panels) { for (let y = 0; y < p.h; y++) out.set(p.rgb.subarray(y * p.w * 3, (y + 1) * p.w * 3), (y * w + x0) * 3); x0 += p.w + gap; } return { w, h, rgb: out }; };

/* ---------------------------------------------------------------------------------------------------------------------------------------------- the stack.json entries */
function wStats(S, geo, L, ownerK, painted) {   // w of the pixels of `L` (alpha > 0) in the g = 1 depth buffer of the whole frame
  const { ctx } = S, CROP = S.DEP.HYP.CROP, W = geo.W, ws = []; let mn = Infinity, mx = -Infinity;
  for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) { if (!L.rgba[(y * L.w + x) * 4 + 3]) continue; const p = (y + L.y0) * ctx.Wp + x + L.x0; if (!geo.painted[p]) continue; const q = (y + L.y0 + CROP) * W + x + L.x0 + CROP, w = geo.prof[q] - S.DEP.HYP.Z_NEAR + geo.wmin; ws.push(w); if (w < mn) mn = w; if (w > mx) mx = w; }
  return ws.length ? { wMediana: r3(median(ws)), wMin: r3(mn), wMax: r3(mx) } : { wMediana: null, wMin: null, wMax: null };
}
function paintedEntries(S, geo1, times) {
  const { ctx } = S, owner = S.paintComp.owner, seenCount = new Int32Array(S.paint.layers.length); for (let p = 0; p < ctx.n; p++) if (owner[p] >= 0) seenCount[owner[p]]++;
  return S.paint.layers.map((L, k) => ({ id: L.id, nombre: L.nombre, grupo: L.grupo, clase: L.clase, tipo: 'pintura', modo: 'normal', opacidad: 100, visible: true, orden: k, bbox: L.bbox, elementos: L.elems, rails: L.rails, pilares: L.pillars,
    px: L.count, pxVisibles: seenCount[k], ...wStats(S, geo1, L), ms: times ? r3(times[k]) : null, sha256: layerSha(L, ctx.Wp, ctx.Hp) }));
}
function flatEntries(S, geo1) {   // the flat stack (P7.1): the same 87 layers in the colours of the model 1, ids `plano_<id>`
  const { ctx } = S, fl = S.flatStack().layers;
  return fl.map((L, k) => ({ id: 'plano_' + L.id, nombre: L.nombre, grupo: L.grupo, clase: L.clase, tipo: 'plano', modo: 'normal', opacidad: 100, visible: true, orden: k, capa: L.id, bbox: L.bbox, elementos: L.elems, pilares: L.pillars, px: L.count, ...wStats(S, geo1, L), sha256: layerSha(L, ctx.Wp, ctx.Hp) }));
}
function depthEntries(S, run, geo1) {
  const { ctx } = S, owner = S.paintComp.owner, vis = new Int32Array(S.paint.layers.length); for (let p = 0; p < ctx.n; p++) if (owner[p] >= 0) vis[owner[p]]++;
  return run.all.map((L, orden) => { if (L.tipo === 'pintura') return null; let na = 0, sa = 0; for (let q = 3; q < L.rgba.length; q += 4) if (L.rgba[q]) { na++; sa += L.rgba[q]; }
    return { id: L.id, nombre: L.nombre, grupo: L.grupo, clase: L.clase, tipo: 'profundidad', modo: 'normal', opacidad: 100, visible: true, orden, combo: run.combo.id, capa: S.paint.layers[L.capaIndex].id, ajuste: !!L.ajuste, bbox: [L.x0, L.y0, L.x0 + L.w, L.y0 + L.h],
      px: na, pctAlfaSobreCapaVisible: r3(100 * na / Math.max(1, vis[L.capaIndex])), alfaMedia: na ? r3(sa / na) : 0, ...wStats(S, geo1, L), ms: r3(run.times[orden]), sha256: layerSha(L, ctx.Wp, ctx.Hp) }; }).filter(Boolean);
}

/* ---------------------------------------------------------------------------------------------------------------------------------------------- build */
exports.build = async function (o) {
  o = o || {}; const t0 = Date.now(), S = await K.setup(o.patch), { PT, PTP, ctx } = S; S.DEP = S.E.s5.depth; const T = { setup: Date.now() - t0 };
  const geo1 = PTP.geometry(ctx, S.fp, 1), times = []; PT.compose(ctx, S.paint.layers, null, times);
  const out = { S, painted: paintedEntries(S, geo1, times), combos: {}, sheets: {}, times: T, stackIds: { pintura: S.paint.layers.map((l) => l.id) }, fileShas: {} }; out.flat = flatEntries(S, geo1); out.stackIds.plana = out.flat.map((e) => e.id); if (o.paintOnly) return out;
  const frames = { flat: PT.fusedFrame(ctx), pintura: S.fp.rgb }, Ys = {}, rasterBytes = { capas: 0, profundidad: 0, solas: 0, n: 0 }, rdir = o.rasters;
  const sdir = o.solas, odir = o.out && o.out.dir; if (rdir) fs.mkdirSync(path.join(rdir, 'capas'), { recursive: true }); if (sdir) fs.mkdirSync(path.join(sdir, 'solas'), { recursive: true });
  if (odir && o.out.flat) { fs.mkdirSync(path.join(odir, 'plano'), { recursive: true }); S.flatStack().layers.forEach((L, k) => { const b = png(ctx.Wp, ctx.Hp, 4, fullRgba(L, ctx.Wp, ctx.Hp)); fs.writeFileSync(path.join(odir, 'plano', 'plano_' + L.id + '.png'), b); rasterBytes.plano = (rasterBytes.plano || 0) + b.length; rasterBytes.n++; }); }
  if (rdir) for (const L of S.paint.layers) { const b = png(ctx.Wp, ctx.Hp, 4, fullRgba(L, ctx.Wp, ctx.Hp)); fs.writeFileSync(path.join(rdir, 'capas', L.id + '.png'), b); out.fileShas['capas/' + L.id + '.png'] = sha(b); rasterBytes.capas += b.length; rasterBytes.n++; }
  for (const c of PT.COMBOS) { if (o.out && o.out.combos && !o.out.combos.includes(c.id)) continue; const r = K.run(S, c.id); const entries = depthEntries(S, r, geo1); out.combos[c.id] = { nombre: c.nombre, K: c.K, g: c.g, edgeK: c.edgeK, info: r.res.info, stats: r.dec.stats, ms: r.ms, capas: entries }; out.stackIds[c.id] = r.all.map((l) => l.id);
    frames[c.id] = r.comp.rgb; Ys[c.id] = r.res.Y; T[c.id] = r.ms;
    // the depth layers of the combination alone on mid-grey (one image) and, with --rasters, every raster
    const grey = new Uint8Array(ctx.n * 3).fill(128); for (const L of r.dec.layers) for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) { const q = (y * L.w + x) * 4, a = L.rgba[q + 3]; if (!a) continue; const p = ((y + L.y0) * ctx.Wp + x + L.x0) * 3; for (let k = 0; k < 3; k++) grey[p + k] = Math.round((L.rgba[q + k] * a + grey[p + k] * (255 - a)) / 255); }
    out.sheets['prof_sola_' + c.id] = reduce(grey, ctx.Wp, ctx.Hp, 3);
    if (odir || sdir) { if (odir) fs.mkdirSync(path.join(odir, 'profundidad', c.id), { recursive: true }); if (sdir) fs.mkdirSync(path.join(sdir, 'solas', c.id), { recursive: true });
      for (const L of r.dec.layers) { if (odir) { const b = png(ctx.Wp, ctx.Hp, 4, fullRgba(L, ctx.Wp, ctx.Hp)); fs.writeFileSync(path.join(odir, 'profundidad', c.id, L.id + '.png'), b); rasterBytes.profundidad += b.length; rasterBytes.n++; }
        if (sdir) { const g1 = new Uint8Array(ctx.n * 3).fill(128); for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) { const q = (y * L.w + x) * 4, a = L.rgba[q + 3]; if (!a) continue; const p = ((y + L.y0) * ctx.Wp + x + L.x0) * 3; for (let k = 0; k < 3; k++) g1[p + k] = Math.round((L.rgba[q + k] * a + 128 * (255 - a)) / 255); }
        const s = png(L.w, L.h, 3, (() => { const c = new Uint8Array(L.w * L.h * 3); for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) { const p = ((y + L.y0) * ctx.Wp + x + L.x0) * 3, q = (y * L.w + x) * 3; c[q] = g1[p]; c[q + 1] = g1[p + 1]; c[q + 2] = g1[p + 2]; } return c; })(), 6); fs.writeFileSync(path.join(sdir, 'solas', c.id, L.id + '.png'), s); rasterBytes.solas += s.length; } } }
    // the heavy buffers are not needed any more (the sheets keep the composite and the pass)
    delete S.runs[c.id]; r.res.geo = null; r.res.Yb = r.res.Yw = null; r.dec.layers.length = 0; r.all.length = 0; if (global.gc) global.gc(); }
  out.rasterBytes = rdir || odir ? rasterBytes : null; if (o.outOnly) return out;
  // the diff table between combinations (mean |dY| of the three channels over the painted pixels, % of pixels with |d| > 4) and the amplified difference maps
  const ids = PT.COMBOS.map((c) => c.id), painted = new Uint8Array(ctx.n); for (let p = 0; p < ctx.n; p++) if (S.fp.seen[p] >= 0) painted[p] = 1; out.diff = [];
  for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) { let sum = 0, gt = 0, tot = 0; const A = Ys[ids[i]], B = Ys[ids[j]], dm = new Uint8Array(ctx.n * 3);
    for (let p = 0; p < ctx.n; p++) { if (!painted[p]) continue; let e = 0; for (let c = 0; c < 3; c++) e += Math.abs(A[p * 3 + c] - B[p * 3 + c]); e /= 3; sum += e; if (e > 4) gt++; tot++; const v = Math.min(255, Math.round(e * 8)); dm[p * 3] = v; dm[p * 3 + 1] = v; dm[p * 3 + 2] = v; }
    out.diff.push({ a: ids[i], b: ids[j], mediaAbsDY: r3(sum / tot), pctMayor4: r3(100 * gt / tot) }); out.sheets[`diferencia_${ids[i]}_${ids[j]}`] = reduce(dm, ctx.Wp, ctx.Hp, 3); }
  // the room sheets: [flat | painted | +c1 | +c2 | +c3] at pose 0 (half scale), rooms 19, 20, 24, 11, 0, 17 (the window of P4), and a game-scale crop
  const wins = new Map(); for (const w of S.P4.windows) if (!wins.has(w.room)) wins.set(w.room, w.window); const names = ['flat', 'pintura'].concat(ids);
  for (const room of [19, 20, 24, 11, 0, 17]) { const w = wins.get(room); if (!w) continue; const [x0, y0, ww, hh] = w; out.sheets['sala_' + room] = hstack(names.map((nm) => reduce(frames[nm], ctx.Wp, ctx.Hp, 2, x0, y0, Math.min(ww, ctx.Wp - x0), Math.min(hh, ctx.Hp - y0))), 6, [26, 22, 38]); }
  { const w = wins.get(19) || [600, 600, 700, 400], cw = 560, ch = 336, x0 = Math.min(ctx.Wp - cw, w[0] + 120), y0 = Math.min(ctx.Hp - ch, w[1] + 40); out.sheets.escala_juego = hstack(['pintura', 'c2_base', 'c3_marcado'].map((nm) => reduce(frames[nm], ctx.Wp, ctx.Hp, 1, x0, y0, cw, ch)), 6, [26, 22, 38]); out.gameCrop = { room: 19, x0, y0, w: cw, h: ch, panels: ['pintura', 'c2_base', 'c3_marcado'] }; }
  for (const nm of names) out.sheets['compuesto_' + nm] = reduce(frames[nm], ctx.Wp, ctx.Hp, 3);
  return out;
};

/* ---------------------------------------------------------------------------------------------------------------------------------------------- the files */
const matSha = (S) => sha(Buffer.from(JSON.stringify({ MAT: S.PT.MAT, COMBOS: S.PT.COMBOS, KW: S.PT.KW })));
function documents(b) {
  const { S } = b, ctx = S.ctx, now = '2026-12-10';
  const stack = { format: 'evodun-maqueta-pintura-stack/0.1', frame: { w: ctx.Wp, h: ctx.Hp, offX: ctx.scU.paint.OFF, cell: 8, h32: 32 }, apilado: b.stackIds,
    grupos: ['Piso', 'Escaleras', 'Muros y barandas', 'Pilares'].concat(S.PT.COMBOS.map((c) => 'Profundidad ' + c.nombre)), pintura: b.painted, plana: b.flat, profundidad: Object.fromEntries(S.PT.COMBOS.map((c) => [c.id, b.combos[c.id].capas])) };
  const capasMan = sha(fs.readFileSync(path.join(ROOT, REL, 'capas_pack/manifest.json'))), cierre = sha(fs.readFileSync(path.join(ROOT, REL, 'cierre/CIERRE_3D.json')));
  const manifest = { format: 'evodun-maqueta-pintura-pack/0.1', fecha: now, citas: { capas_pack_manifest_sha256: capasMan, CIERRE_3D_sha256: cierre },
    frame: stack.frame, capas: { pintura: b.painted.length, plana: b.flat.length, profundidad: Object.fromEntries(Object.keys(b.combos).map((c) => [c, b.combos[c].capas.length])) },
    combos: S.PT.COMBOS, kw: S.PT.KW, mat: S.PT.MAT, grupos: { piso: 14, escaleras: 32, muros: 36, pilares: 5 }, plan: { elementos: S.els.length, gruposIniciales: S.plan.initial, rondas: S.plan.rounds, gruposFinales: S.plan.groups.length, capas: S.plan.layers.length },
    rasters: { subidos: 'solo las capas PINTADAS (capas/<id>.png)', formato: 'PNG RGBA 8 bit de cuadro completo (' + ctx.Wp + 'x' + ctx.Hp + '), alfa recta', nota: 'stack.json lleva el sha256 de cada raster DECODIFICADO (los bytes del PNG dependen de la version de zlib): pintura, plana y profundidad. Las capas de PROFUNDIDAD (3 x 156) y las de la pila PLANA (87) NO estan en el repo (P7.1): el visor las calcula, `--check` las regenera y `node tools/export_maqueta5f_pintura.js --out <dir> [--combo <id>] [--flat]` las escribe fuera del repo comprobando cada sha contra FREEZE.json', solas_sobre_gris: 'no se suben (5.7 MB, solo para el ojo): `--solas <dir>`' },
    archivos: b.archivos, hojas: Object.keys(b.sheets).map((k) => 'hojas/' + k + '.png'), stack: 'stack.json', tablas: 'tablas.json' };
  const tablas = { diff_combos: b.diff, combos: Object.fromEntries(Object.keys(b.combos).map((c) => [c, { info: b.combos[c].info, stats: b.combos[c].stats, ms: b.combos[c].ms }])), recorte_juego: b.gameCrop, tiempos_ms: b.times };
  return { stack, manifest, tablas };
}
function freezeDoc(b, st, man) {
  const { S } = b, files = {}; for (const f of FREEZE_FILES) files[f] = sha(fs.readFileSync(path.join(ROOT, f)));
  const rasters = {}; for (const L of b.painted) rasters['pintura/' + L.id] = L.sha256; for (const L of b.flat) rasters['plano/' + L.id] = L.sha256; for (const c of Object.keys(b.combos)) for (const L of b.combos[c].capas) rasters['profundidad/' + c + '/' + L.id] = L.sha256;
  return { format: 'evodun-maqueta-pintura-freeze/0.1', congelado: '2026-12-10', motivo: 'Orden de [U] 2026-12-09 22:50: «una vez la pintura esta lista no lo tocas mas». La pintura por capas y las capas de profundidad quedan fijas; la hoja de capas es lo que se pinta encima en 2D.',
    desbloqueo: FREEZE_PHRASE, files, matYCombos: matSha(S), stack_json: sha(Buffer.from(JSON.stringify(st, null, 1) + '\n')), manifest_json: sha(Buffer.from(JSON.stringify(man, null, 1) + '\n')), capas_pack_manifest: man.citas.capas_pack_manifest_sha256, CIERRE_3D: man.citas.CIERRE_3D_sha256, rasters };
}
const diffObj = (a, b, p) => { const o = []; p = p || ''; for (const k of new Set([...Object.keys(a || {}), ...Object.keys(b || {})])) { const x = (a || {})[k], y = (b || {})[k]; if (x && y && typeof x === 'object' && typeof y === 'object') o.push(...diffObj(x, y, p + k + '.')); else if (x !== y) o.push(`${p}${k}: ${String(x).slice(0, 14)} != ${String(y).slice(0, 14)}`); } return o; };
exports.diffObj = diffObj;
/* check(over): recompute and compare with the committed FREEZE.json. over = { <relative path>: Buffer } replaces what is read (the mutation test changes one byte in memory). paintOnly: the painted layers and the files only. */
exports.check = async function (o) {
  o = o || {}; const fz = o.freeze || JSON.parse(fs.readFileSync(path.join(PACK, 'FREEZE.json'), 'utf8')), b = await exports.build({ paintOnly: !!o.paintOnly, patch: o.patch }), cur = { files: {}, rasters: {} };
  for (const f of FREEZE_FILES) cur.files[f] = sha((o.over && o.over[f]) || fs.readFileSync(path.join(ROOT, f)));
  cur.matYCombos = matSha(b.S); for (const L of b.painted) cur.rasters['pintura/' + L.id] = L.sha256; for (const L of b.flat) cur.rasters['plano/' + L.id] = L.sha256;
  if (!o.paintOnly) for (const c of Object.keys(b.combos)) for (const L of b.combos[c].capas) cur.rasters['profundidad/' + c + '/' + L.id] = L.sha256;
  const want = { files: fz.files, matYCombos: fz.matYCombos, rasters: o.paintOnly ? Object.fromEntries(Object.entries(fz.rasters).filter(([k]) => !k.startsWith('profundidad/'))) : fz.rasters };
  const rd = (f) => (o.over && o.over[f]) || fs.readFileSync(path.join(PACK, f)), extra = {};
  extra['stack.json'] = sha(rd('stack.json')) === fz.stack_json ? undefined : 'differs'; extra['manifest.json'] = sha(rd('manifest.json')) === fz.manifest_json ? undefined : 'differs';
  extra['capas_pack_manifest'] = sha(fs.readFileSync(path.join(ROOT, REL, 'capas_pack/manifest.json'))) === fz.capas_pack_manifest ? undefined : 'differs'; extra['CIERRE_3D'] = sha(fs.readFileSync(path.join(ROOT, REL, 'cierre/CIERRE_3D.json'))) === fz.CIERRE_3D ? undefined : 'differs';
  const d = diffObj(want, cur); for (const k of Object.keys(extra)) if (extra[k]) d.push(k + ' ' + extra[k]); return { ok: d.length === 0, diffs: d, layers: Object.keys(cur.rasters).length, build: b };
};

if (require.main === module) (async () => {
  const t0 = Date.now();
  if (process.argv.includes('--check')) { const r = await exports.check({ paintOnly: process.argv.includes('--paint') }); console.log(r.ok ? `FREEZE ok (${r.layers} rasters recomputed, ${((Date.now() - t0) / 1000).toFixed(1)} s)` : 'FREEZE differs:\n  ' + r.diffs.slice(0, 20).join('\n  ')); process.exit(r.ok ? 0 : 1); }
  const od = arg('--out'), cb = arg('--combo'), sd = arg('--solas');
  if (od && od !== true) {   // --out <dir>: the depth layers (and with --flat the flat stack) PNG OUTSIDE the repo, each one checked against FREEZE.json
    if (path.resolve(od).startsWith(ROOT + path.sep)) { console.error('--out must be outside the repo: ' + od); process.exit(2); }
    if (cb && cb !== true && !['c1_sutil', 'c2_base', 'c3_marcado'].includes(cb)) { console.error('unknown --combo ' + cb); process.exit(2); }
    const b = await exports.build({ out: { dir: od, combos: cb && cb !== true ? [cb] : null, flat: process.argv.includes('--flat') }, outOnly: true }), fz = JSON.parse(fs.readFileSync(path.join(PACK, 'FREEZE.json'), 'utf8')); let n = 0; const bad = [];
    const want = (k, v) => { n++; if (fz.rasters[k] !== v) bad.push(k); };
    for (const c of Object.keys(b.combos)) for (const L of b.combos[c].capas) want('profundidad/' + c + '/' + L.id, L.sha256); if (process.argv.includes('--flat')) for (const L of b.flat) want('plano/' + L.id, L.sha256);
    console.log(bad.length ? `--out ${od}: ${bad.length} of ${n} layers differ from FREEZE.json: ${bad.slice(0, 5).join(', ')}` : `--out ${od}: ${n} layers written (${b.rasterBytes ? (((b.rasterBytes.profundidad || 0) + (b.rasterBytes.plano || 0)) / 1048576).toFixed(1) : 0} MB) and equal to FREEZE.json, ${((Date.now() - t0) / 1000).toFixed(1)} s`); process.exit(bad.length ? 1 : 0);
  }
  const b = await exports.build({ rasters: process.argv.includes('--no-rasters') ? null : PACK, solas: sd && sd !== true ? sd : null });
  fs.mkdirSync(path.join(PACK, 'hojas'), { recursive: true }); const wr = (f, s) => fs.writeFileSync(path.join(PACK, f), s); b.archivos = {};
  for (const [k, im] of Object.entries(b.sheets)) { const pb = png(im.w, im.h, 3, im.rgb); wr('hojas/' + k + '.png', pb); b.fileShas['hojas/' + k + '.png'] = sha(pb); }
  const D = documents(b);
  wr('tablas.json', JSON.stringify(D.tablas, null, 1) + '\n'); // tablas.json is part of `archivos`, so it is written first
  b.fileShas['tablas.json'] = sha(fs.readFileSync(path.join(PACK, 'tablas.json'))); const stT = JSON.stringify(D.stack, null, 1) + '\n'; wr('stack.json', stT); b.fileShas['stack.json'] = sha(Buffer.from(stT));
  b.archivos = Object.fromEntries(Object.keys(b.fileShas).sort().map((k) => [k, b.fileShas[k]])); D.manifest.archivos = b.archivos;
  if (b.rasterBytes) D.manifest.rasters.medido = { pngBytesPintadas: b.rasterBytes.capas, n: b.rasterBytes.n, MB: +(b.rasterBytes.capas / 1048576).toFixed(2) };
  const manT = JSON.stringify(D.manifest, null, 1) + '\n'; wr('manifest.json', manT); wr('FREEZE.json', JSON.stringify(freezeDoc(b, D.stack, D.manifest), null, 1) + '\n');
  const sz = fs.readdirSync(path.join(PACK, 'hojas')).reduce((s, f) => s + fs.statSync(path.join(PACK, 'hojas', f)).size, 0);
  console.log(`wrote ${path.relative(process.cwd(), PACK)}: ${b.painted.length} painted layers, ${b.flat.length} flat, depth ${Object.entries(b.combos).map(([c, v]) => c + ' ' + v.capas.length).join(', ')} (hashes only); hojas ${(sz / 1048576).toFixed(2)} MB; ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  console.log('diff combos', JSON.stringify(b.diff));
})().catch((e) => { console.error(e); process.exit(2); });
