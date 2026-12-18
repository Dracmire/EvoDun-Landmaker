/* STAGE 3 · SONDA HD-2D (go stage3_sonda_hd2d, [R] v1 2026-12-17, approved by [U]): the library of the probe, in Node, on the frame F0 that tools/sonda_hd2d/dump_f0.js read from the page.
   A PROBE, NOT A FEATURE: nothing of src/ is touched or imported for writing (the engine modules are only EXECUTED, read-only: the maqueta painter data, the A1 pass of Stage 5, the paint table of P7), nothing is added to the viewer, every constant is PROV and has a name.
   THE CHAIN  F0 (the panel of the viewer) -> F1 LAYERS (class layers with a Z per pixel) -> F2 DEPTH (the A1 pass of Stage 5, unchanged, over the flat frame and its Z) -> F3 PAINT (the P7 materials PT.MAT, frozen, per class / face / height / terrace) -> F4 HD-2D
   (the painted frame through A1 + a depth-of-field per depth layer, the only thing added; it can be switched off and then the frame is the one of F3 + A1 pixel for pixel).
   THE FRAME F0r. The page draws with a canvas (anti-aliased, a 0.6 px stroke); the probe needs ownership, Z and ids per pixel, so it rasterises the SAME paint list itself (pixel-centre sampling, painter order, the colour of the polygon): F0r. The hero is the page's sprite (E.stage.drawHero on a transparent
   canvas), composited over F0r by the integer rule `over`. F0r is compared with the canvas of the page (the difference is MEASURED, not required). Z = the camera-plane distance of the point (D - cam.depth), interpolated as 1 / z affine on the screen. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), zlib = require('zlib'), crypto = require('crypto');
const ROOT = path.resolve(__dirname, '../..'), S = exports;
S.ROOT = ROOT; S.OUT = process.env.SONDA_OUT ? path.resolve(process.env.SONDA_OUT) : path.join(ROOT, 'tools/ui/out/sonda_hd2d');   // SONDA_OUT = the folder of another room (round 2: tools/ui/out/sonda_hd2d_y10)

/* ------------------------------------------------------------------------------------------------------------------------------------ PROV constants of the probe (named, none tuned) */
S.HYP = {
  CLASSES: ['piso', 'muros', 'barandas', 'pilares'],              // the layer classes of F1 (stairs are `piso`; the hero is a layer of its own)
  BG_TOP: [0x2a, 0x25, 0x40], BG_BOT: [0x17, 0x14, 0x24],         // the vertical gradient of the panel (E.s3.maqueta.render)
  Z_TIE: 1.001,                                                    // the tie rule of the z-buffer measurement of tools/ui/test_maqueta_lam_ui.js
  HERO_ALPHA: 128,                                                 // a hero pixel for A1: the sprite with alpha >= this
  POSES: [[-1, -1], [0, -1], [1, -1], [-1, 0], [0, 0], [1, 0], [-1, 1], [0, 1], [1, 1]],   // the 3 x 3 grid of the sheet (tx, ty in [-1, 1])
  WIDE: [1, 0],                                                    // "the widest pose" of the K row and the halo row
  KS: [2, 3, 4], K: 3,                                             // K = 3 by default; the sheet shows 2 / 3 / 4, K is NOT chosen
  HALOS: [-0.4, 0, 0.4],                                           // the signed halo of the pass: shadow | none | backlight
  STILL_HALO: -0.4
};
S.FOCUS = { R_MAX: 12, R_STEPS: [0, 6, 12], N_SIDE: 6, SIGMA_MIN: 0.35, R_FACTOR: 0.5 };   // F4: the maximum blur radius (px; PROV, round 2: the sheet shows OFF | 6 | 12; round 1 had 1.5 | 3, too small to see), the depth bins on each side of the hero plane, the floor of a non-zero sigma, sigma = R * R_FACTOR
S.hooks = {};                                                       // the named mutations of tools/sonda_hd2d/test_sonda.js; absent = the shipped behaviour

/* ------------------------------------------------------------------------------------------------------------------------------------ the engine (executed, read-only) */
const MODS = ['png', 'fields', 'shape', 'tech', 'rooms', 'roomtypes', 's3/ns', 's3/shape', 's3/rooms', 's3/roomtypes', 's3/pocket', 'pocket', 'render', 's3/camera', 's3/lamcam', 's3/maqueta', 's5/ns', 's5/xform', 's5/scene', 's5/paint', 's5/maqueta', 's5/maqueta_capas', 's5/depth', 's5/still', 's5/maqueta_pintura'];
S.engine = function () {
  if (S._E) return S._E;
  global.window = global; for (const f of MODS) vm.runInThisContext(fs.readFileSync(path.join(ROOT, `src/${f}.js`), 'utf8'), { filename: `src/${f}.js` });
  return (S._E = window.EVO);
};
S.model = async function () {
  if (S._model) return S._model; const E = S.engine(), MQ = E.s5.maqueta, M = E.s3.maqueta;
  const pack = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/proto_maqueta_5f.json'), 'utf8')), etq = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/proto_maqueta_5f_etiquetas.json'), 'utf8'));
  const d = await MQ.load(pack), et = await MQ.capas.loadLabels(etq, d); return (S._model = M.prepare(d, et));
};
S.sha256 = (b) => crypto.createHash('sha256').update(b).digest('hex');

/* ------------------------------------------------------------------------------------------------------------------------------------ PNG writer (8 bit gray / RGB / RGBA) */
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = (buf) => { let c = 0xffffffff; for (let i = 0; i < buf.length; i++) c = CRC[(c ^ buf[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type, 'ascii'), data]), crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td)); return Buffer.concat([len, td, crc]); };
S.png = function (w, h, data, ch) {   // data: Uint8Array w * h * ch
  const raw = Buffer.alloc((w * ch + 1) * h); for (let y = 0; y < h; y++) { raw[y * (w * ch + 1)] = 0; Buffer.from(data.buffer, data.byteOffset + y * w * ch, w * ch).copy(raw, y * (w * ch + 1) + 1); }
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = ch === 1 ? 0 : ch === 3 ? 2 : 6; ih[10] = 0; ih[11] = 0; ih[12] = 0;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', zlib.deflateSync(raw, { level: 6 })), chunk('IEND', Buffer.alloc(0))]);
};
S.writePng = (file, w, h, data, ch) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, S.png(w, h, data, ch)); };

/* ------------------------------------------------------------------------------------------------------------------------------------ the dump of the page */
const dec = (s, T) => { const b = Buffer.from(s, 'base64'), ab = b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength); return new T(ab); };
S.readDump = function (file) {
  const j = JSON.parse(fs.readFileSync(file || path.join(S.OUT, 'f0.json'), 'utf8'));
  return { ...j, w: j.w, h: j.h, wp: dec(j.wpts, Float64Array), sp: dec(j.spts, Float64Array), col: dec(j.rgb, Uint8Array), kd: dec(j.kind, Uint8Array), ti: dec(j.tagI, Int32Array), live: dec(j.live, Uint8Array), noHero: dec(j.noHero, Uint8Array), heroRgba: dec(j.heroRgba, Uint8Array) };
};

/* ------------------------------------------------------------------------------------------------------------------------------------ rasteriser: the polygons of the paint list as pixel lists (pixel centres, both triangles of the quad) */
S.raster = function (D) {
  const { w, h, n } = D, sp = D.sp, off = new Int32Array(n + 1), stamp = new Int32Array(w * h).fill(-1); let cap = 1 << 22, px = new Int32Array(cap), pz = new Float32Array(cap), m = 0;
  for (let j = 0; j < n; j++) { off[j] = m; const o = j * 12;
    for (const [a, b, c] of [[0, 1, 2], [0, 2, 3]]) {
      const ax = sp[o + a * 3], ay = sp[o + a * 3 + 1], az = sp[o + a * 3 + 2], bx = sp[o + b * 3], by = sp[o + b * 3 + 1], bz = sp[o + b * 3 + 2], cx = sp[o + c * 3], cy = sp[o + c * 3 + 1], cz = sp[o + c * 3 + 2];
      const x0 = Math.max(0, Math.floor(Math.min(ax, bx, cx))), x1 = Math.min(w - 1, Math.ceil(Math.max(ax, bx, cx))), y0 = Math.max(0, Math.floor(Math.min(ay, by, cy))), y1 = Math.min(h - 1, Math.ceil(Math.max(ay, by, cy)));
      const den = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy); if (Math.abs(den) < 1e-12) continue; const iA = 1 / az, iB = 1 / bz, iC = 1 / cz;
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const X = x + 0.5, Y = y + 0.5, l1 = ((by - cy) * (X - cx) + (cx - bx) * (Y - cy)) / den, l2 = ((cy - ay) * (X - cx) + (ax - cx) * (Y - cy)) / den, l3 = 1 - l1 - l2;
        if (l1 < -1e-9 || l2 < -1e-9 || l3 < -1e-9) continue; const p = y * w + x; if (stamp[p] === j) continue; const den2 = l1 * iA + l2 * iB + l3 * iC; if (!(den2 > 0)) continue; stamp[p] = j;
        if (m === cap) { cap *= 2; const np = new Int32Array(cap), nz = new Float32Array(cap); np.set(px); nz.set(pz); px = np; pz = nz; } px[m] = p; pz[m] = 1 / den2; m++; } } }
  off[n] = m; return { off, px: px.subarray(0, m), pz: pz.subarray(0, m), total: m };
};

/* ------------------------------------------------------------------------------------------------------------------------------------ classes of the polygons */
/* the class of every polygon of the paint list: piso (floor, stair, the strip tops of the low walls) / muros (wall, cara, the faces of the low walls and their strips) / barandas / pilares; `mat` = the finer material class (escaleras) */
S.classify = function (D, model) {
  const n = D.n, cls = new Uint8Array(n), kinds = D.kinds, CL = model.CL, ci = { piso: 0, muros: 1, barandas: 2, pilares: 3 };
  for (let j = 0; j < n; j++) { const k = kinds[D.kd[j]], i = D.ti[j]; let c;
    if (k.startsWith('shaft') || k === 'cap') c = 'pilares'; else if (k.startsWith('rail')) c = 'barandas'; else if (k === 'strip-top') c = 'piso'; else if (k.startsWith('strip-')) c = 'muros';
    else c = CL[i] >= 1 && CL[i] <= 3 ? 'piso' : 'muros';
    if (S.hooks.swapClasses && (c === 'muros' || c === 'barandas')) c = c === 'muros' ? 'barandas' : 'muros';   // (mutation: the classes of the walls and the rails exchanged)
    cls[j] = ci[c]; }
  return cls;
};
S.CLASS_NAMES = ['piso', 'muros', 'barandas', 'pilares'];

/* ------------------------------------------------------------------------------------------------------------------------------------ the background and the integer compositor */
S.background = function (w, h) {
  const bg = new Uint8Array(w * h * 3), T = S.HYP.BG_TOP, B = S.HYP.BG_BOT;
  for (let y = 0; y < h; y++) { const t = (y + 0.5) / h; for (let x = 0; x < w; x++) for (let c = 0; c < 3; c++) bg[(y * w + x) * 3 + c] = Math.round(T[c] + (B[c] - T[c]) * t); }
  return bg;
};
/* source-over of a non-premultiplied RGBA pixel over an opaque one, rounded: the rule of the probe (the canvas does the same within 1 level) */
const over = (c, a, u) => Math.round((c * a + u * (255 - a)) / 255);
S.addHero = function (rgb, heroRgba) { const out = Uint8Array.from(rgb), n = rgb.length / 3; for (let p = 0; p < n; p++) { const a = heroRgba[p * 4 + 3]; if (!a) continue; for (let c = 0; c < 3; c++) out[p * 3 + c] = a === 255 ? heroRgba[p * 4 + c] : over(heroRgba[p * 4 + c], a, out[p * 3 + c]); } return out; };

/* the frame as the painter order makes it: a one-buffer raster. colours = Uint8Array(n * 3) per polygon (default: the paint list's own). Returns { rgb, vis, vz, zb, cov } */
S.paintFrame = function (D, R, colours, pc) {   // pc = { rgb: Uint8Array(total * 3), miss: Uint8Array(total) } = a colour per polygon-pixel entry (F3), instead of one per polygon
  const { w, h, n } = D, N = w * h, bg = S.background(w, h), rgb = Uint8Array.from(bg), vis = new Int32Array(N).fill(-1), vz = new Float32Array(N).fill(NaN), zb = new Float32Array(N).fill(Infinity), cov = new Uint8Array(N), col = colours || D.col, nomat = new Uint8Array(N);
  for (let j = 0; j < n; j++) for (let k = R.off[j]; k < R.off[j + 1]; k++) { const p = R.px[k], z = R.pz[k]; vis[p] = j; vz[p] = z; if (z < zb[p]) zb[p] = z; if (cov[p] < 255) cov[p]++; nomat[p] = 0;
    if (pc) { if (pc.miss[k]) { nomat[p] = 1; continue; } rgb[p * 3] = pc.rgb[k * 3]; rgb[p * 3 + 1] = pc.rgb[k * 3 + 1]; rgb[p * 3 + 2] = pc.rgb[k * 3 + 2]; continue; }
    if (col[j * 3] == null) { nomat[p] = 1; continue; } rgb[p * 3] = col[j * 3]; rgb[p * 3 + 1] = col[j * 3 + 1]; rgb[p * 3 + 2] = col[j * 3 + 2]; }
  return { rgb, vis, vz, zb, cov, bg, nomat };
};

/* ------------------------------------------------------------------------------------------------------------------------------------ F0r vs the canvas of the page (measured) */
S.diffRgbRgba = function (A, B, n) { let d = 0, d24 = 0, mx = 0; for (let p = 0; p < n; p++) { let m = 0; for (let c = 0; c < 3; c++) m = Math.max(m, Math.abs(A[p * 3 + c] - B[p * 4 + c])); if (m > 0) d++; if (m > 24) d24++; if (m > mx) mx = m; } return { px: d, pct: +(100 * d / n).toFixed(3), over24: d24, pct24: +(100 * d24 / n).toFixed(3), max: mx }; };
S.rgbaToRgb = (a) => { const n = a.length / 4, o = new Uint8Array(n * 3); for (let p = 0; p < n; p++) { o[p * 3] = a[p * 4]; o[p * 3 + 1] = a[p * 4 + 1]; o[p * 3 + 2] = a[p * 4 + 2]; } return o; };
S.rgbToRgba = (a, alpha) => { const n = a.length / 3, o = new Uint8Array(n * 4); for (let p = 0; p < n; p++) { o[p * 4] = a[p * 3]; o[p * 4 + 1] = a[p * 3 + 1]; o[p * 4 + 2] = a[p * 3 + 2]; o[p * 4 + 3] = alpha ? alpha[p] : 255; } return o; };

/* ================================================================================================================================ F1 · LAYERS */
/* S.layers(D, R, cls, fr): the slices of the stack by the painter order. A polygon goes to the layer of ITS class that is the lowest one above the highest layer it overlaps (the same class as that layer: into it), so
   stacking the slices in index order gives the painter's frame (proof: at every pixel the polygons that cover it get non-decreasing layer indices and keep their order inside a layer). Returns { slices: [{ cls, polys, x0, y0, bw, bh, alpha, rgb, z, pj }], top } */
S.layers = function (D, R, cls, colours, pc) {
  const { w, h, n } = D, N = w * h, top = new Int32Array(N).fill(-1), assign = new Int32Array(n), L = [];   // L: { cls, polys: [] }
  for (let j = 0; j < n; j++) { let t = -1; for (let k = R.off[j]; k < R.off[j + 1]; k++) { const v = top[R.px[k]]; if (v > t) t = v; }
    let tgt = -1; if (t >= 0 && L[t].cls === cls[j]) tgt = t; else { for (let q = t + 1; q < L.length; q++) if (L[q].cls === cls[j]) { tgt = q; break; } }
    if (tgt < 0) { L.push({ cls: cls[j], polys: [] }); tgt = L.length - 1; }
    L[tgt].polys.push(j); assign[j] = tgt; for (let k = R.off[j]; k < R.off[j + 1]; k++) { const p = R.px[k]; if (tgt > top[p]) top[p] = tgt; } }
  const col = colours || D.col, slices = [];
  for (let li = 0; li < L.length; li++) { const G = L[li]; let x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (const j of G.polys) for (let k = R.off[j]; k < R.off[j + 1]; k++) { const p = R.px[k], x = p % w, y = (p - x) / w; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) { slices.push({ cls: G.cls, polys: G.polys, x0: 0, y0: 0, bw: 0, bh: 0, alpha: new Uint8Array(0), rgb: new Uint8Array(0), z: new Float32Array(0), pj: new Int32Array(0), n: 0 }); continue; }
    const bw = x1 - x0 + 1, bh = y1 - y0 + 1, alpha = new Uint8Array(bw * bh), rgb = new Uint8Array(bw * bh * 3), z = new Float32Array(bw * bh).fill(NaN), pj = new Int32Array(bw * bh).fill(-1);
    for (const j of G.polys) for (let k = R.off[j]; k < R.off[j + 1]; k++) { const p = R.px[k], x = p % w, y = (p - x) / w, q = (y - y0) * bw + (x - x0); alpha[q] = 255; z[q] = R.pz[k]; pj[q] = j;
      if (pc) { if (pc.miss[k]) alpha[q] = 0; else { rgb[q * 3] = pc.rgb[k * 3]; rgb[q * 3 + 1] = pc.rgb[k * 3 + 1]; rgb[q * 3 + 2] = pc.rgb[k * 3 + 2]; } }
      else if (col[j * 3] !== undefined && col[j * 3] !== null) { rgb[q * 3] = col[j * 3]; rgb[q * 3 + 1] = col[j * 3 + 1]; rgb[q * 3 + 2] = col[j * 3 + 2]; } else alpha[q] = 0; }   // a polygon with no colour (F3: no material) leaves a hole in the layer
    let cnt = 0; for (let q = 0; q < alpha.length; q++) if (alpha[q]) cnt++;
    slices.push({ cls: G.cls, polys: G.polys, x0, y0, bw, bh, alpha, rgb, z, pj, n: cnt }); }
  return { slices, top, assign };
};
/* the stack: the slices composited in `order` over the background (the integer rule; the slices are opaque, alpha 0 / 255) */
S.stack = function (D, slices, order) {
  const { w, h } = D, out = S.background(w, h);
  const nat = slices.map((s, k) => k); for (const li of order || (S.hooks.reverseOrder ? nat.slice().reverse() : nat)) {   // (mutation: the layers stacked in the reverse order)
   const s = slices[li]; for (let y = 0; y < s.bh; y++) for (let x = 0; x < s.bw; x++) { const q = y * s.bw + x; if (!s.alpha[q]) continue; const p = (y + s.y0) * w + x + s.x0; out[p * 3] = s.rgb[q * 3]; out[p * 3 + 1] = s.rgb[q * 3 + 1]; out[p * 3 + 2] = s.rgb[q * 3 + 2]; } }
  return out;
};
/* a class layer = the union of the slices of one class: the topmost slice of the class at each pixel (the layer "alone", full footprint); `visible` = the pixels where that class is what the frame shows */
S.classLayers = function (D, F, slices, cls) {
  const { w, h } = D, N = w * h, out = [];
  for (let c = 0; c < S.CLASS_NAMES.length; c++) { const alpha = new Uint8Array(N), rgb = new Uint8Array(N * 3), z = new Float32Array(N).fill(NaN), vis = new Uint8Array(N);
    slices.forEach((s) => { if (s.cls !== c) return; for (let y = 0; y < s.bh; y++) for (let x = 0; x < s.bw; x++) { const q = y * s.bw + x; if (!s.alpha[q]) continue; const p = (y + s.y0) * w + x + s.x0; alpha[p] = 255; rgb[p * 3] = s.rgb[q * 3]; rgb[p * 3 + 1] = s.rgb[q * 3 + 1]; rgb[p * 3 + 2] = s.rgb[q * 3 + 2]; z[p] = s.z[q]; } });
    let nv = 0, na = 0; for (let p = 0; p < N; p++) { if (alpha[p]) na++; if (F.vis[p] >= 0 && cls[F.vis[p]] === c) { vis[p] = 255; nv++; } }
    out.push({ name: S.CLASS_NAMES[c], alpha, rgb, z, vis, footprint: na, visible: nv }); }
  return out;
};
/* Z against the independent z-buffer (the rule of tools/ui/test_maqueta_lam_ui.js): the pixels covered where the painter's polygon is farther than the nearest by more than Z_TIE */
S.zMeasure = function (D, F) {
  const N = D.w * D.h; let covered = 0, diff = 0, tie = 0; for (let p = 0; p < N; p++) { if (F.vis[p] < 0) continue; covered++; if (F.vz[p] <= F.zb[p] * S.HYP.Z_TIE) { if (F.vz[p] > F.zb[p]) tie++; continue; } diff++; }
  return { covered, diff, tie, pct: +(100 * diff / covered).toFixed(3) };
};
/* the hero: where the sprite is (alpha >= HERO_ALPHA) */
S.heroMask = function (heroRgba) { const n = heroRgba.length / 4, m = new Uint8Array(n); for (let p = 0; p < n; p++) if (heroRgba[p * 4 + 3] >= S.HYP.HERO_ALPHA) m[p] = 1; return m; };

/* ================================================================================================================================ F2 · DEPTH (A1 of Stage 5, unchanged, over the flat frame of F0r and its Z) */
/* the input of A1 (the same record as E.s5.depth.input makes for the Stage 5 scenes, built here from F0r because the Stage 3 frame has no `sc` / `fl`):
   window = the whole panel (the painted box + PAD is the panel itself: the room fills it), rgb = the frame (the hero included, as the page shows it), prof = Z - zmin + Z_NEAR (zmin = the nearest geometry pixel, the hero excluded), NaN where nothing is painted;
   ids = 1 floor, 3 stair, 5 wall / rail, 8 pillar, 7 hero (alpha >= HERO_ALPHA); nrm by the tag of the face (top (0, 0, 1), south (0, -1, 0), lateral (+-1, 0, 0) towards the camera side of the pivot). Zh = the hero's Z on the same scale. `o.zFlip` = a test hook (the Z given to A1 with its sign flipped). */
S.a1input = function (D, F, cls, model, heroRgba, o) {
  o = Object.assign({}, o); if (S.hooks.zFlip) o.zFlip = true; const { w, h } = D, N = w * h, DEP = S.engine().s5.depth, ZN = DEP.HYP.Z_NEAR, hm = S.heroMask(heroRgba), CL = model.CL, kinds = D.kinds;
  const rgbF = S.addHero(F.rgb, heroRgba); let zmin = Infinity; for (let p = 0; p < N; p++) if (F.vis[p] >= 0 && !hm[p] && F.vz[p] < zmin) zmin = F.vz[p];
  const rgb = new Float32Array(N * 3), prof = new Float32Array(N).fill(NaN), nrm = new Float32Array(N * 3), ids = new Uint8Array(N), zh = D.hero.z - zmin + ZN, px0 = D.pivot[0];
  const nOf = new Float32Array(D.n * 3), idOf = new Uint8Array(D.n);
  for (let j = 0; j < D.n; j++) { const k = kinds[D.kd[j]], i = D.ti[j], c = cls[j];
    idOf[j] = c === 0 ? (CL[i] === 3 && !k.startsWith('strip') ? 3 : 1) : c === 3 ? 8 : 5;
    if (k === 'top' || k === 'cap' || k === 'strip-top' || k === 'rail-top') nOf[j * 3 + 2] = 1; else if (k.endsWith('south') || k === 'shaft-s') nOf[j * 3 + 1] = -1;
    else { let mx = 0; for (let v = 0; v < 4; v++) mx += D.wp[j * 12 + v * 3]; mx /= 4; nOf[j * 3] = mx > px0 ? -1 : 1; } }
  for (let p = 0; p < N; p++) { const bg = F.vis[p] < 0; for (let c = 0; c < 3; c++) rgb[p * 3 + c] = bg ? DEP.HYP.BG[c] : rgbF[p * 3 + c]; if (bg) { rgb[p * 3] = F.bg[p * 3]; rgb[p * 3 + 1] = F.bg[p * 3 + 1]; rgb[p * 3 + 2] = F.bg[p * 3 + 2]; }
    if (hm[p]) { prof[p] = zh; ids[p] = 7; nrm[p * 3 + 1] = -1; for (let c = 0; c < 3; c++) rgb[p * 3 + c] = rgbF[p * 3 + c]; continue; }
    if (bg) continue; const j = F.vis[p]; prof[p] = (o.zFlip ? -F.vz[p] : F.vz[p]) - (o.zFlip ? -zmin : zmin) + ZN; if (o.zFlip) prof[p] = Math.abs(prof[p]) < 1 ? 1 : prof[p]; ids[p] = idOf[j]; nrm[p * 3] = nOf[j * 3]; nrm[p * 3 + 1] = nOf[j * 3 + 1]; nrm[p * 3 + 2] = nOf[j * 3 + 2]; }
  return { H: h, W: w, rgb, prof, nrm, ids, heroFeet: [D.hero.base[0], D.hero.base[1]], Zh: Math.fround(zh), zNear: ZN, box: [0, h, 0, w], zmin, ht: null };
};
S.PT = () => S.engine().s5.maqueta.pintura;
S.KW = (light) => { const kw = Object.assign({}, S.PT().KW, light === undefined ? {} : { light }); if (!S.hooks.edgeKIgnored) kw.edgeK = 0; return kw; };   // round 2: edgeK 0 = no outline of the silhouette (the viewer's default since P5b, [U]: "no silhouette outline"); the round 1 left A1's lines on by omission   // the settings of the viewer / P7 (read-only), the signed halo = `light`

/* holes of one pose with P4's definitions (tools/maqueta_profundidad.js, read-only): the visible fragments (the winner of every pixel, Z on A1's scale), the hidden ones (every other polygon pixel: the data behind), the silhouette = the painted pixels */
S.P4 = () => require(path.join(S.ROOT, 'tools/maqueta_profundidad.js'));
S.fragments = function (D, F, R, inp) {
  const { w, h } = D, N = w * h, zmin = inp.zmin, ZN = inp.zNear; let nv = 0; for (let p = 0; p < N; p++) if (F.vis[p] >= 0) nv++;
  const vis = { n: nv, x: new Float32Array(nv), y: new Float32Array(nv), Z: new Float32Array(nv) }; let q = 0; for (let p = 0; p < N; p++) if (F.vis[p] >= 0) { vis.x[q] = p % w; vis.y[q] = (p / w) | 0; vis.Z[q] = inp.prof[p]; q++; }
  let nh = 0; for (let j = 0; j < D.n; j++) for (let k = R.off[j]; k < R.off[j + 1]; k++) if (F.vis[R.px[k]] !== j) nh++;
  const hid = { n: nh, x: new Float32Array(nh), y: new Float32Array(nh), Z: new Float32Array(nh) }; q = 0;
  for (let j = 0; j < D.n; j++) for (let k = R.off[j]; k < R.off[j + 1]; k++) { const p = R.px[k]; if (F.vis[p] === j) continue; hid.x[q] = p % w; hid.y[q] = (p / w) | 0; hid.Z[q] = Math.max(R.pz[k] - zmin + ZN, 1); q++; }
  const sil = new Uint8Array(N); for (let p = 0; p < N; p++) if (F.vis[p] >= 0) sil[p] = 1;
  return { vis, hid, sil };
};
S.holeStats = function (D, fr, inp, rm, tx, ty) {   // holes are counted inside the CROP of A1 (26 px each side: what the pass shows); `window` = the whole panel, where the fragments that leave through the edge also count
  const P4 = S.P4(), C = S.engine().s5.depth.HYP.CROP, { w, h } = D, r = P4.holes(fr.vis, fr.hid, { W: w, H: h }, { Zh: inp.Zh, Kc: rm.Kc }, tx, ty, fr.sil); const acc = () => ({ sil: 0, holes: 0, grieta: 0, ancho: 0, grietaData: 0, anchoData: 0 }), A = acc(), Wn = acc();
  for (let p = 0; p < w * h; p++) { const x = p % w, y = (p - x) / w, inC = x >= C && x < w - C && y >= C && y < h - C; for (const [T, on] of [[Wn, true], [A, inC]]) { if (!on) continue; if (fr.sil[p]) T.sil++; if (!r.unc[p]) continue; T.holes++; if (r.cls[p] === 1) { T.grieta++; if (r.data[p]) T.grietaData++; } else { T.ancho++; if (r.data[p]) T.anchoData++; } } }
  const fin = (T) => ({ sil: T.sil, holes: T.holes, pct: +(100 * T.holes / T.sil).toFixed(4), grieta: T.grieta, ancho: T.ancho, withData: T.grietaData + T.anchoData, noData: T.holes - T.grietaData - T.anchoData, grietaData: T.grietaData, anchoData: T.anchoData });
  return Object.assign({ pose: [tx, ty] }, fin(A), { window: fin(Wn) });
};

/* ================================================================================================================================ F3 · PAINT (P7's PT.colour, frozen, applied per pixel of every polygon of the paint list: the FULL footprint of every element) */
const terOfZ = (z) => (z < -0.75 ? 1 : z < 3 ? 2 : 3);
const EPS = 1e-6, ekey = (a, b, kind, i) => `${kind}|${i}|${a[0].toFixed(5)},${a[1].toFixed(5)},${a[2].toFixed(5)}|${b[0].toFixed(5)},${b[1].toFixed(5)},${b[2].toFixed(5)}`;
S.mergeGroups = function (D) {   // vertically stacked slices of one face -> one quad (the tone gradient of a face runs over the whole face, not over a slice)
  const n = D.n, grp = new Int32Array(n), first = [], last = [], open = new Map(), wv = (j, v) => [D.wp[j * 12 + v * 3], D.wp[j * 12 + v * 3 + 1], D.wp[j * 12 + v * 3 + 2]];
  for (let j = 0; j < n; j++) { const k = D.kinds[D.kd[j]], i = D.ti[j]; let g = -1;
    if (/south|lateral|shaft/.test(k)) { const key = ekey(wv(j, 0), wv(j, 1), k, i); if (open.has(key)) { g = open.get(key); open.delete(key); } }
    if (g < 0) { g = first.length; first.push(j); } last[g] = j; grp[j] = g;
    if (/south|lateral|shaft/.test(k)) open.set(ekey(wv(j, 3), wv(j, 2), k, i), g); }
  return { grp, first, last };
};
/* the element record of PT.colour for every polygon, and its quad (screen points of the merged face) */
S.elementsOf = function (D, model, cls) {
  const E = S.engine(), { W } = model, HT = model.HT, CL = model.CL, ter = model.ter, clase = model.d.a.clase, kinds = D.kinds, pillars = new Map(model.pillars.map((q) => [q.id, q])), G = S.mergeGroups(D), out = new Array(D.n);
  const hts = { 1: new Set(), 2: new Set(), 3: new Set() }; for (let i = 0; i < model.N; i++) if (CL[i] === 1 || CL[i] === 2) hts[ter[i]].add(HT[i]);
  const rank = {}; for (const t of [1, 2, 3]) { const a = [...hts[t]].sort((p, q) => p - q), m = new Map(); a.forEach((h, k) => m.set(h, a.length > 1 ? k / (a.length - 1) : 0.5)); rank[t] = m; }
  const px0 = D.pivot[0];
  for (let j = 0; j < D.n; j++) { const k = kinds[D.kd[j]], i = D.ti[j], g = G.grp[j], a = G.first[g], b = G.last[g], sp = (jj, v) => [D.sp[jj * 12 + v * 3], D.sp[jj * 12 + v * 3 + 1]];
    const pts = [sp(a, 0), sp(a, 1), sp(b, 2), sp(b, 3)], face = k === 'top' || k === 'cap' || k === 'strip-top' || k === 'rail-top' ? 1 : /south|shaft-s/.test(k) ? 2 : 3;
    let zc = 0, mx = 0; for (let v = 0; v < 4; v++) { zc += D.wp[j * 12 + v * 3 + 2] / 4; mx += D.wp[j * 12 + v * 3] / 4; }
    let el, pl = { pts };
    if (k.startsWith('shaft') || k === 'cap') { const q = pillars.get(i); const top = q ? q.top : zc, base = q ? q.z_base : 0; pl.band = Math.min(1, Math.max(0, (top - zc) / Math.max(1e-6, top - base))); el = { kind: 'pillar' }; if (k === 'cap') pl.band = 0; }
    else if (k.startsWith('rail')) { el = { kind: 'rail' }; pl.rail = k === 'rail-top' ? 'bar' : 'post'; }
    else { const x = i % W, y = (i - x) / W; let layer, e;
      if (k === 'strip-top') { layer = 'piso'; e = { ter: terOfZ(zc), k: 1, hez: 0, hsz: 0, z: zc }; }
      else if (k.startsWith('strip-')) { layer = 'muros'; e = { ter: 2, k: 3, hez: 0, hsz: 0 }; }
      else if (CL[i] === 1 || CL[i] === 2) { layer = 'piso'; e = { ter: ter[i], k: 1, hez: 0, hsz: 0, z: HT[i] }; }
      else if (CL[i] === 3) { layer = 'escaleras'; const west = x + 0.5 >= px0, nb = (ii) => (ii >= 0 && ii < model.N && HT[ii] === HT[ii] ? HT[ii] : HT[i]); e = { ter: ter[i], k: 1, hez: nb(west ? i - 1 : i + 1), hsz: nb(i + W), z: HT[i] }; }
      else { layer = 'muros'; e = { ter: 2, k: clase[i] === 4 ? 4 : 3, hez: 0, hsz: 0 }; }
      if (S.hooks.swapMat && (layer === 'piso' || layer === 'muros')) layer = layer === 'piso' ? 'muros' : 'piso';   // (mutation: the materials of two classes exchanged)
      el = { kind: 'cell', layer, x, y, e, sub: layer === 'piso' && e.z !== undefined && rank[e.ter] ? (rank[e.ter].get(e.z) !== undefined ? rank[e.ter].get(e.z) : 0.5) : 0.5 }; }
    out[j] = { el, pl, face, cls: cls[j] }; }
  return out;
};
S.paintPixels = function (D, R, model, cls) {
  const PT = S.PT(), els = S.elementsOf(D, model, cls), rgb = new Uint8Array(R.total * 3), miss = new Uint8Array(R.total), w = D.w; let nMiss = 0;
  for (let j = 0; j < D.n; j++) { const { el, pl, face } = els[j], c = cls[j], noMat = S.hooks.noMaterial !== undefined && S.hooks.noMaterial === c;
    for (let k = R.off[j]; k < R.off[j + 1]; k++) { if (noMat) { miss[k] = 1; nMiss++; continue; } const p = R.px[k], x = p % w, y = (p - x) / w, col = PT.colour({}, el, pl, face, x + 0.5, y + 0.5);
      if (!col || !(col[0] >= 0) || !(col[1] >= 0) || !(col[2] >= 0)) { miss[k] = 1; nMiss++; continue; } rgb[k * 3] = Math.max(0, Math.min(255, Math.round(col[0]))); rgb[k * 3 + 1] = Math.max(0, Math.min(255, Math.round(col[1]))); rgb[k * 3 + 2] = Math.max(0, Math.min(255, Math.round(col[2]))); } }
  return { rgb, miss, nMiss, els };
};

/* ================================================================================================================================ F4 · FOCUS (the only thing the probe adds to A1) */
/* depth of field on a frame (Uint8 RGB w x h) given u = 1 / Z per pixel (NaN / <= 0: no data = hero plane), the hero plane uh, the hero mask. R = the maximum radius in px (0 / absent = OFF: the frame is returned UNTOUCHED, no pass runs).
   Depth bins symmetric around the hero plane in u (FOCUS.N_SIDE per side; bin 0 = the plane itself, never blurred), sigma_k = max(SIGMA_MIN, R * R_FACTOR * |k| / N_SIDE); every bin is blurred as a premultiplied layer (alpha = its mask) and composited far -> near;
   the hero is composited last, sharp. `umax` = the largest |u - uh| of the frame (the bin width scale). Hooks: `focusUniform` (the radius ignores Z), `focusHero` (the hero is blurred with the rest), `focusOffTiny` (OFF runs the pass with R = 0.001). */
const gauss1 = (k, h) => { const ks = k.length; return { k, h, ks }; };
const kern = (sigma) => { const ks = Math.round(sigma * 8 + 1) | 1, h = ks >> 1, k = new Float32Array(ks); let s = 0; for (let i = 0; i < ks; i++) { const t = i - h; k[i] = Math.exp(-t * t / (2 * sigma * sigma)); s += k[i]; } for (let i = 0; i < ks; i++) k[i] /= s; return k; };
const blurPlane = (src, w, h, sigma) => {
  const k = kern(sigma), r = k.length >> 1, tmp = new Float32Array(w * h), dst = new Float32Array(w * h), cl = (i, n) => (i < 0 ? 0 : i >= n ? n - 1 : i);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let a = 0; for (let t = -r; t <= r; t++) a += k[t + r] * src[y * w + cl(x + t, w)]; tmp[y * w + x] = a; }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let a = 0; for (let t = -r; t <= r; t++) a += k[t + r] * tmp[cl(y + t, h) * w + x]; dst[y * w + x] = a; }
  return dst; };
S.focus = function (rgb, w, h, u, uh, heroMask, R) {
  const F = S.FOCUS; if (S.hooks.focusOffTiny && !R) R = 0.001; if (!R) return { rgb: Uint8Array.from(rgb), skipped: true, bins: 0 };
  const N = w * h; let umax = 0; for (let p = 0; p < N; p++) { const d = Math.abs(u[p] - uh); if (u[p] > 0 && d > umax) umax = d; }
  const bin = new Int8Array(N), used = new Map(), sigmas = [];
  for (let p = 0; p < N; p++) { if (!(u[p] > 0)) { bin[p] = 0; continue; } const q = Math.min(1, Math.abs(u[p] - uh) / umax), k = S.hooks.focusUniform ? F.N_SIDE : Math.round(q * F.N_SIDE); bin[p] = (u[p] < uh ? -k : k); }
  if (S.hooks.focusHero) for (let p = 0; p < N; p++) if (heroMask[p]) bin[p] = F.N_SIDE + 1;   // (mutation: the hero is one more layer, blurred like the nearest one and composited last)
  const heroBlur = !!S.hooks.focusHero; let acc = null; const order = []; for (let k = -F.N_SIDE; k <= F.N_SIDE + 1; k++) order.push(k);   // far (u small) -> near (u large)
  // the accumulated frame in premultiplied float planes
  const A = new Float32Array(N), P = [new Float32Array(N), new Float32Array(N), new Float32Array(N)]; const tmpA = new Float32Array(N);
  for (const k of order) { let cnt = 0; const m = new Float32Array(N); for (let p = 0; p < N; p++) if (bin[p] === k && (heroBlur || !heroMask[p])) { m[p] = 1; cnt++; } if (!cnt) continue; used.set(k, cnt);
    const sigma = k === 0 && !S.hooks.focusUniform ? 0 : Math.max(F.SIGMA_MIN, R * F.R_FACTOR * Math.abs(k) / F.N_SIDE), pc = [0, 1, 2].map((c) => { const a = new Float32Array(N); for (let p = 0; p < N; p++) a[p] = m[p] * rgb[p * 3 + c]; return a; });
    sigmas.push(+sigma.toFixed(3)); const ba = sigma ? blurPlane(m, w, h, sigma) : m, bc = pc.map((a) => (sigma ? blurPlane(a, w, h, sigma) : a));
    for (let p = 0; p < N; p++) { const a = ba[p]; if (a <= 0) continue; for (let c = 0; c < 3; c++) P[c][p] = P[c][p] * (1 - a) + bc[c][p]; A[p] = A[p] * (1 - a) + a; } }
  const out = new Uint8Array(N * 3);
  for (let p = 0; p < N; p++) { if (!heroBlur && heroMask[p]) { for (let c = 0; c < 3; c++) out[p * 3 + c] = rgb[p * 3 + c]; continue; } const a = A[p]; for (let c = 0; c < 3; c++) out[p * 3 + c] = a > 1e-6 ? Math.round(Math.max(0, Math.min(255, P[c][p] / a))) : rgb[p * 3 + c]; }
  return { rgb: out, skipped: false, bins: used.size, umax, sigmaMax: sigmas.length ? Math.max(...sigmas) : 0, sigmaNominalMax: R * F.R_FACTOR };
};

/* ================================================================================================================================ F2 · the second mode: STILL scene (E.s5.still.layer, the shadow / light-edge model of V17, executed unchanged through an adapter) */
/* What the model asks of the scene `sc` and the flat paint `fl` (src/s5/still.js) and what the adapter gives it from the Stage 3 frame:
   sc.T.invAtZ(u, v, z) = the ground (x, y) under pixel (u, v) at height z -> the homography of the quad that the pixel belongs to (4 corners screen <-> world, exact for the plane of that quad);
   sc.HT[cell] = the height of the cell's top AS DRAWN (the top / strip-top polygon of the paint list, so the low walls cast what they show), NaN = not drawn (culled: casts nothing: a limit of the probe);
   fl.face / fl.tid = 1 top, 2 south, 3 lateral of a CELL polygon (pillars, caps and rails get face 0: they neither receive nor show an edge: a limit); sc.sideDir 1; no `under`, no `fht`. */
const solve8 = (A, b) => { const n = 8, M = A.map((r, i) => r.concat([b[i]])); for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; [M[c], M[p]] = [M[p], M[c]]; const d = M[c][c]; if (Math.abs(d) < 1e-12) return null; for (let k = c; k <= n; k++) M[c][k] /= d; for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c]; if (f) for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; } } return M.map((r) => r[n]); };
S.stillAdapter = function (D, F, model) {
  const N = D.w * D.h, kinds = D.kinds, HT = new Float32Array(model.N).fill(NaN), face = new Uint8Array(N), tid = new Int32Array(N), hom = new Map();
  for (let j = 0; j < D.n; j++) { const k = kinds[D.kd[j]]; if (k === 'top' || k === 'strip-top') { let z = 0; for (let v = 0; v < 4; v++) z += D.wp[j * 12 + v * 3 + 2] / 4; const i = D.ti[j]; if (!(HT[i] >= z)) HT[i] = z; } }
  const cellKind = (k) => (/^(top|strip-top)$/.test(k) ? 1 : /^(south|strip-south)$/.test(k) ? 2 : /^(lateral|strip-lateral)$/.test(k) ? 3 : 0);
  for (let p = 0; p < N; p++) { const j = F.vis[p]; if (j < 0) continue; face[p] = cellKind(kinds[D.kd[j]]); tid[p] = D.ti[j]; }
  const homOf = (j) => { let H = hom.get(j); if (H !== undefined) return H; const A = [], b = []; for (let v = 0; v < 4; v++) { const u = D.sp[j * 12 + v * 3], w = D.sp[j * 12 + v * 3 + 1], x = D.wp[j * 12 + v * 3], y = D.wp[j * 12 + v * 3 + 1];
      A.push([u, w, 1, 0, 0, 0, -u * x, -w * x]); b.push(x); A.push([0, 0, 0, u, w, 1, -u * y, -w * y]); b.push(y); } H = solve8(A, b); hom.set(j, H); return H; };
  const T = { invAtZ: (u, v, z) => { const p = Math.floor(v) * D.w + Math.floor(u), j = F.vis[p]; if (j < 0) return [NaN, NaN]; const h = homOf(j); if (!h) return [NaN, NaN]; const d = h[6] * u + h[7] * v + 1; return [(h[0] * u + h[1] * v + h[2]) / d, (h[3] * u + h[4] * v + h[5]) / d]; } };
  return { sc: { T, HT, Wc: model.W, Hc: model.H, paint: { under: null }, WTOP: null, sideDir: 1 }, fl: { face, tid, Wp: D.w, ht: null } };
};
S.stillFrame = function (ad, base, rm, pose, halo) { const ST = S.engine().s5.still; return ST.layer(ad.sc, ad.fl, base, rm, pose, halo, {}); };

/* ROUND 3, part B (go stage3_sonda_hd2d_ronda3, authorised by [U]): LIGHT AND COLOUR, three steps of the tool AFTER A1 and the focus (A1 and the focus are not touched), each one with OFF. The constants are PROV and named, one starting value each, not tuned by eye.
   1. EXPOSURE: ONE gain on the whole frame (keeps the contrast between layers). The starting gain undoes the global darkening of A1: mean luma of the F3 painted frame over the covered pixels / mean luma of A1's output over the same pixels (hero excluded). The go names F2 and F3;
      F2 is A1 over the FLAT frame, so F3 / F2 mixes the paint with the darkening: the figure of that literal ratio is reported next to the one used (`exposureGain`).
   2. GRADING: saturation x LOOK.SAT around the luma and a soft split tone (lights toward warm, shadows toward cool) of ONE intensity LOOK.TONE.
   3. BLOOM: the pixels at or above the percentile LOOK.BLOOM_PCT of the frame luma (the whole frame, hero excluded from the source), a gaussian of sigma LOOK.BLOOM_SIGMA x the panel height, added with LOOK.BLOOM.
   The hero (heroMask) is never modified (its pixels are copied back after every step). Hooks (the named mutations): `expHero` (the exposure also takes the hero), `bloomTiny` (OFF runs the bloom with intensity 0.01: 0.001 cannot change a byte of an 8-bit frame), `satInvert` (the saturation is 2 - SAT). */
S.LOOK = { SAT: 1.3, TONE: 0.06, WARM: [1, 0.45, -0.8], COOL: [-0.7, -0.1, 1], BLOOM: 0.35, BLOOM_PCT: 95, BLOOM_SIGMA: 0.02 };
const lumaOf = (r, g, b) => 0.299 * r + 0.587 * g + 0.114 * b, clamp8 = (v) => (v < 0 ? 0 : v > 255 ? 255 : Math.round(v));
S.meanLuma = (rgb, mask) => { let a = 0, n = 0; for (let p = 0; p < rgb.length / 3; p++) if (mask[p]) { a += lumaOf(rgb[p * 3], rgb[p * 3 + 1], rgb[p * 3 + 2]); n++; } return { mean: n ? a / n : 0, n }; };
S.look = function (rgb, w, h, heroMask, ops) {
  const L = S.LOOK, N = w * h, out = Float32Array.from(rgb), info = { steps: [] }, restoreHero = (arr) => { for (let p = 0; p < N; p++) if (heroMask[p]) for (let c = 0; c < 3; c++) arr[p * 3 + c] = rgb[p * 3 + c]; };
  if (ops.exposure) { const g = ops.exposure; for (let p = 0; p < N; p++) if (!heroMask[p] || S.hooks.expHero) for (let c = 0; c < 3; c++) out[p * 3 + c] = clamp8(out[p * 3 + c] * g); info.steps.push('exposure x' + g.toFixed(4)); }
  if (ops.grade) {
    const sat = S.hooks.satInvert ? 2 - L.SAT : L.SAT, T = L.TONE * 255, ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    for (let p = 0; p < N; p++) { if (heroMask[p]) continue; let r = out[p * 3], g = out[p * 3 + 1], b = out[p * 3 + 2]; const y = lumaOf(r, g, b); r = y + (r - y) * sat; g = y + (g - y) * sat; b = y + (b - y) * sat;
      const t = y / 255, wh = ss(0.5, 1, t), wl = 1 - ss(0, 0.5, t); out[p * 3] = clamp8(r + T * (wh * L.WARM[0] + wl * L.COOL[0])); out[p * 3 + 1] = clamp8(g + T * (wh * L.WARM[1] + wl * L.COOL[1])); out[p * 3 + 2] = clamp8(b + T * (wh * L.WARM[2] + wl * L.COOL[2])); }
    info.steps.push('grade sat ' + sat + ' tone ' + L.TONE); }
  const bk = ops.bloom ? L.BLOOM : S.hooks.bloomTiny ? 0.01 : 0;
  if (bk) {
    const ys = new Float32Array(N); for (let p = 0; p < N; p++) ys[p] = lumaOf(out[p * 3], out[p * 3 + 1], out[p * 3 + 2]); const sorted = Float32Array.from(ys).sort(), thr = sorted[Math.min(N - 1, Math.floor(N * L.BLOOM_PCT / 100))];
    const src = [0, 1, 2].map((c) => { const a = new Float32Array(N); for (let p = 0; p < N; p++) a[p] = !heroMask[p] && ys[p] >= thr ? out[p * 3 + c] : 0; return a; }), sg = L.BLOOM_SIGMA * h, bl = src.map((a) => blurPlane(a, w, h, sg));
    for (let p = 0; p < N; p++) if (!heroMask[p]) for (let c = 0; c < 3; c++) out[p * 3 + c] = clamp8(out[p * 3 + c] + bk * bl[c][p]); info.steps.push(`bloom thr ${thr.toFixed(1)} sigma ${sg.toFixed(2)} px k ${bk}`); info.bloomThr = thr; info.bloomSigmaPx = sg; }
  const res = new Uint8Array(N * 3); for (let i = 0; i < res.length; i++) res[i] = out[i]; if (!ops.exposure && !ops.grade && !bk) return { rgb: res, info }; if (!S.hooks.expHero) restoreHero(res); return { rgb: res, info };
};
