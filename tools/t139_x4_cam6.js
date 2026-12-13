/* T139: Cam 6 (the repo's makePersp, through E.makeCam) over room X4 of the frozen 5F vessel, to be looked at beside the judge's X4 shot.
   A COMPARISON TEST, not a construction: the vessel is drawn AS IS (heights of the maqueta, camera-side walls complete), flat colour per class, no shadow / fog / depth / paint.
   The projection is the repo's: `cam.p` (screen) and `cam.depth` (1 / z for the z-buffer); this file only adds a per-pixel z-buffer polygon rasteriser over it (no painter order, so no order error).
   Frames (1323 x 746, FOV 30, pitch 25, yaw 0, hero = 0.10 of the frame height):
     A  floor in its proportion (x1.0), hero feet at 0.61 of the height     B  as A, feet at 0.55     C  as A, feet at 0.70
     D  as A with the floor DEPTH stretched x1.5 about the hero's feet (ground y' = y_feet + 1.5 (y - y_feet), heights unchanged)
   Usage:  NODE_PATH=$(npm root -g) node tools/t139_x4_cam6.js [--out <dir>] [--judge <png>] [--sheets <dir>]
   Writes <out>/frame_{A,B,C,D}.png, <out>/sheet_A.png, <out>/sheet_grid.png, <out>/medidas.json (vessel frames and the table only);
   with --judge and --sheets it also writes <sheets>/sheet_A_juez.png (A | the judge's shot: third-party material, keep it out of the repo). */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), zlib = require('zlib');
const ROOT = path.join(__dirname, '..');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i >= 0 ? process.argv[i + 1] : d; };
const OUT = arg('--out', path.join(ROOT, 'docs/crystallizers/03-stage/25d_composition_vessel/pp2/t139_x4_cam6'));
const JUDGE = arg('--judge', null), SHEETS = arg('--sheets', null);

global.window = global;
for (const f of ['png', 'fields', 'shape', 'tech', 'rooms', 'roomtypes', 's3/ns', 's3/shape', 's3/rooms', 's3/roomtypes', 's3/pocket', 'pocket', 'render', 'stage', 'orient', 's5/ns', 's5/xform', 's5/scene', 's5/paint', 's5/maqueta'])
  vm.runInThisContext(fs.readFileSync(path.join(ROOT, `src/${f}.js`), 'utf8'), { filename: `src/${f}.js` });
const E = window.EVO, MQ = E.s5.maqueta, HYP = E.s5.scene.HYP, TAL = E.s5.scene.TALUD;

// ------------------------------------------------------------------------------------------------ constants of the test
const FW = 1323, FH = 746, PITCH = 25, YAW = 0, HERO_FRAC = 0.10, FEET = { A: 0.61, B: 0.55, C: 0.70, D: 0.61 }, STRETCH_D = 1.5;
const HERO_H = HYP.HERO_CELLS, HERO_W = 0.4 * HERO_H, X4 = 4;   // 1 H = 4 cells; placeholder 1 H x 0.4 H
const CLS = { VOID: 0, FLOOR: 1, STAIR: 2, WALL: 3, PILLAR: 5, RAIL: 6, HERO: 7 };
const RGB = { 0: [22, 20, 32], 1: [190, 176, 142], 2: [232, 156, 44], 3: [92, 96, 112], 5: [168, 86, 86], 6: [64, 156, 214], 7: [64, 200, 96] };
const NAME = { 0: 'void/fondo', 1: 'suelo', 2: 'escalera', 3: 'muro', 5: 'pilar', 6: 'baranda', 7: 'heroe' };

// ------------------------------------------------------------------------------------------------ PNG writer / reader helpers
const png = (w, h, rgb) => { const raw = Buffer.alloc((w * 3 + 1) * h); for (let y = 0; y < h; y++) { raw[y * (w * 3 + 1)] = 0; rgb.copy(raw, y * (w * 3 + 1) + 1, y * w * 3, (y + 1) * w * 3); }
  const chunk = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]), c = Buffer.alloc(4); c.writeUInt32BE(zlib.crc32(td) >>> 0); return Buffer.concat([l, td, c]); };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]); };
const sha = (b) => require('crypto').createHash('sha256').update(b).digest('hex');

// ------------------------------------------------------------------------------------------------ the vessel
const decodeNpyLike = (m) => { const raw = zlib.inflateSync(Buffer.from(m.zb64, 'base64')); const b = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength);
  if (m.dtype === '<i8') { const dv = new DataView(b), o = new Int32Array(b.byteLength / 8); for (let i = 0; i < o.length; i++) o[i] = Number(dv.getBigInt64(i * 8, true)); return o; }
  throw new Error('dtype ' + m.dtype); };

async function main() {
  const pack = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/proto_maqueta_5f.json'), 'utf8')), et = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/proto_maqueta_5f_etiquetas.json'), 'utf8'));
  const d = await MQ.load(pack), { Wc, Hc } = d, N = Wc * Hc, cl = MQ.classes(d, { cara: 'muro' }), { CL, HT, BASE } = cl, walk = d.a.caminable;
  const pa = decodeNpyLike(et.pa_v2), own = d.a.own, lab = new Int32Array(N); for (let i = 0; i < N; i++) lab[i] = pa[i] >= 0 ? pa[i] : own[i];   // lab = where(pa_v2 >= 0, pa_v2, own)
  const labMd5 = require('crypto').createHash('md5').update(Buffer.from(lab.buffer)).digest('hex');
  // ---- X4 and the hero
  let nx = 0, nw = 0, sx = 0, sy = 0; for (let i = 0; i < N; i++) if (lab[i] === X4) { nx++; if (walk[i]) { nw++; sx += i % Wc; sy += (i / Wc) | 0; } }
  const cxm = sx / nw, cym = sy / nw; let best = -1, bd = Infinity; for (let i = 0; i < N; i++) if (lab[i] === X4 && walk[i]) { const x = i % Wc, y = (i / Wc) | 0, dd = (x - cxm) ** 2 + (y - cym) ** 2; if (dd < bd - 1e-12 || (Math.abs(dd - bd) < 1e-12 && i < best)) { bd = dd; best = i; } }
  const hx = best % Wc, hy = (best / Wc) | 0, hz = HT[best], HX = hx + 0.5, HY = hy + 0.5;   // hero stands at the centre of the tile
  const x4 = { cells: nx, walkable: nw, centroid_col_row: [+cxm.toFixed(3), +cym.toFixed(3)], hero_tile_col_row: [hx, hy], hero_dist_to_centroid: +Math.sqrt(bd).toFixed(3), hero_floor_height_cells: hz, label_md5: labMd5 };

  // ---- the geometry: polygons of 3D points (x = col, y = row, z = height in cells); each carries a class, a kind (1 top / 2 side) and an owner (cell index, -1 - pillar index, -1000 hero)
  const polys = [], push = (cls, kind, owner, pts) => polys.push({ cls, kind, owner, pts });
  const cellClass = (i) => (d.a.clase[i] === 1 ? CLS.FLOOR : d.a.clase[i] === 2 ? CLS.STAIR : CLS.WALL);   // clase 3 and 4 (cara, drawn as wall) are wall
  for (let y = 0; y < Hc; y++) for (let x = 0; x < Wc; x++) { const i = y * Wc + x, h = HT[i]; if (Number.isNaN(h)) continue; const k = CL[i], c = cellClass(i), isWall = k === 4;
    push(c, 1, i, [[x, y, h], [x + 1, y, h], [x + 1, y + 1, h], [x, y + 1, h]]);
    // the four sides; the foot of a side = the repo's rule (the `edge` of E.s5.maqueta.paint): wall / cara: its foot BASE; floor / stair: the height of the neighbour when it is lower, 2 cells at the border of the void
    for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) { const xn = x + dx, yn = y + dy, inb = xn >= 0 && yn >= 0 && xn < Wc && yn < Hc, j = inb ? yn * Wc + xn : -1, hn = inb ? HT[j] : NaN; let foot;
      if (isWall) { if (!Number.isNaN(hn) && hn >= h - 1e-6) continue; foot = BASE[i]; } else { foot = Number.isNaN(hn) ? h - 2.0 : hn; if (!(foot < h - 1e-6)) continue; }
      const a = dx === 0 ? [[x, y + (dy > 0 ? 1 : 0)], [x + 1, y + (dy > 0 ? 1 : 0)]] : [[x + (dx > 0 ? 1 : 0), y], [x + (dx > 0 ? 1 : 0), y + 1]];
      push(c, 2, i, [[a[0][0], a[0][1], h], [a[1][0], a[1][1], h], [a[1][0], a[1][1], foot], [a[0][0], a[0][1], foot]]); } }
  // the rails: a vertical plane on the edge of the cell (N S E W), from the cell's height up baranda_alto (3.0)
  for (let r = 0; r < d.a.rails.length; r += 3) { const f = d.a.rails[r], c = d.a.rails[r + 1], s = d.a.rails[r + 2], i = f * Wc + c, z = HT[i], e = [[c, f, c + 1, f], [c, f + 1, c + 1, f + 1], [c + 1, f, c + 1, f + 1], [c, f, c, f + 1]][s];
    push(CLS.RAIL, 2, i, [[e[0], e[1], z], [e[2], e[3], z], [e[2], e[3], z + d.baranda_alto], [e[0], e[1], z + d.baranda_alto]]); }
  // the pillars: 6 x 6 cap, shaft that narrows to 3.086 / 6 over the top 0.35 PILLAR_H (quadratic, E.s5.scene.TALUD), four sides in bands
  const pillars = MQ.pillars(d); pillars.forEach((q, k) => { const own = -1 - k, wAt = (z) => { const u = (q.top - z) / HYP.PILLAR_H; return q.hw * (q.pbase + (1 - q.pbase) * Math.max(0, 1 - u / TAL.PILLAR_FLARE) ** 2); };
    push(CLS.PILLAR, 1, own, [[q.cx - q.hw, q.cy - q.hw, q.top], [q.cx + q.hw, q.cy - q.hw, q.top], [q.cx + q.hw, q.cy + q.hw, q.top], [q.cx - q.hw, q.cy + q.hw, q.top]]);
    const zs = [q.top]; const zf = Math.max(q.z_base, q.top - TAL.PILLAR_FLARE * HYP.PILLAR_H); for (let s = 1; s <= 16; s++) zs.push(q.top - (q.top - zf) * s / 16); if (zf > q.z_base + 1e-9) zs.push(q.z_base);
    for (let s = 0; s + 1 < zs.length; s++) { const z0 = zs[s], z1 = zs[s + 1], w0 = wAt(z0), w1 = wAt(z1), X = q.cx, Y = q.cy;
      push(CLS.PILLAR, 2, own, [[X - w0, Y + w0, z0], [X + w0, Y + w0, z0], [X + w1, Y + w1, z1], [X - w1, Y + w1, z1]]);   // south
      push(CLS.PILLAR, 2, own, [[X + w0, Y - w0, z0], [X + w0, Y + w0, z0], [X + w1, Y + w1, z1], [X + w1, Y - w1, z1]]);   // east
      push(CLS.PILLAR, 2, own, [[X - w0, Y - w0, z0], [X - w0, Y + w0, z0], [X - w1, Y + w1, z1], [X - w1, Y - w1, z1]]);   // west
      push(CLS.PILLAR, 2, own, [[X - w0, Y - w0, z0], [X + w0, Y - w0, z0], [X + w1, Y - w1, z1], [X - w1, Y - w1, z1]]); } });   // north
  // the hero placeholder: a vertical rectangle 1 H x 0.4 H facing the camera (yaw 0: the plane y = const), feet on the floor
  const heroPoly = (stretch, y0) => [[HX - HERO_W / 2, y0, hz], [HX + HERO_W / 2, y0, hz], [HX + HERO_W / 2, y0, hz + HERO_H], [HX - HERO_W / 2, y0, hz + HERO_H]];

  // ---- the camera: the repo's Cam 6 through E.makeCam; the scale sc and the pivot depth are solved so the hero measures HERO_FRAC of the frame and its feet land at the asked row
  let hmin = Infinity, hmax = -Infinity; for (let i = 0; i < N; i++) if (!Number.isNaN(HT[i])) { hmax = Math.max(hmax, HT[i]); hmin = Math.min(hmin, Number.isNaN(BASE[i]) ? HT[i] : BASE[i]); }
  const S = { W: Wc, H: Hc, baseH: hmin, levelH: [hmin], maxFine: 0, fitH: [hmin, hmax] }, Pp = { terH: 1 }, tanH = Math.tan(15 * Math.PI / 180), f = (FH / 2) / tanH, sp = Math.sin(PITCH * Math.PI / 180), cp = Math.cos(PITCH * Math.PI / 180);
  const mkCam = (sc, Y0) => E.makeCam(S, Pp, { kind: 'persp', yaw: YAW, pitch: PITCH, zoom: 1, fitSc: sc, persH: FH, focus: [HX, Y0, hz], panX: 0, panY: 0 }, FW, FH);
  const solve = (feetFrac) => { const targetH = HERO_FRAC * FH; let lo = 4, hi = 80, cam = null, Y0 = 0;
    const at = (sc) => { const D = f / sc, dl = feetFrac * FH - FH / 2, u = dl * D / (sc * sp * D + dl * cp); Y0 = HY - u; cam = mkCam(sc, Y0); const a = cam.p(HX, HY, hz), b = cam.p(HX, HY, hz + HERO_H); return { hpx: a[1] - b[1], fy: a[1] }; };
    for (let it = 0; it < 80; it++) { const mid = (lo + hi) / 2, r = at(mid); if (r.hpx < targetH) lo = mid; else hi = mid; }
    const sc = (lo + hi) / 2, r = at(sc); return { sc, Y0, cam, hpx: r.hpx, feetY: r.fy, D: f / sc }; };

  // ---- the z-buffer rasteriser over the repo's projection
  const render = (name, cam, yStretch, Yf) => {
    const n = FW * FH, zb = new Float32Array(n).fill(-1), cls = new Uint8Array(n), kind = new Uint8Array(n), own = new Int32Array(n).fill(-5000), area = new Int32Array(N);
    const strY = (y) => (yStretch === 1 ? y : Yf + yStretch * (y - Yf)), zmin = 0.05 * cam.D; let dropped = 0, straddle = 0, straddleInFrame = 0, nTri = 0;
    const draw = (c, k, o, pts) => {
      const P = []; let bad = 0, goodInFrame = false; for (const [x, y, h] of pts) { const yy = strY(y), s = cam.p(x, yy, h), z = cam.D - cam.depth(x, yy, h); if (z < zmin) bad++; else if (s[0] >= 0 && s[0] < FW && s[1] >= 0 && s[1] < FH) goodInFrame = true; P.push([s[0], s[1], 1 / z]); }
      if (bad) { dropped++; if (bad < pts.length) { straddle++; if (goodInFrame) straddleInFrame++; } return; }
      for (const tri of [[0, 1, 2], [0, 2, 3]]) { const A = P[tri[0]], B = P[tri[1]], C = P[tri[2]]; nTri++;
        const x0 = Math.max(0, Math.floor(Math.min(A[0], B[0], C[0]))), x1 = Math.min(FW - 1, Math.ceil(Math.max(A[0], B[0], C[0]))), y0 = Math.max(0, Math.floor(Math.min(A[1], B[1], C[1]))), y1 = Math.min(FH - 1, Math.ceil(Math.max(A[1], B[1], C[1])));
        const den = (B[1] - C[1]) * (A[0] - C[0]) + (C[0] - B[0]) * (A[1] - C[1]); if (Math.abs(den) < 1e-12) continue;
        for (let py = y0; py <= y1; py++) for (let px = x0; px <= x1; px++) { const X = px + 0.5, Y = py + 0.5;
          const l1 = ((B[1] - C[1]) * (X - C[0]) + (C[0] - B[0]) * (Y - C[1])) / den, l2 = ((C[1] - A[1]) * (X - C[0]) + (A[0] - C[0]) * (Y - C[1])) / den, l3 = 1 - l1 - l2, ep = -1e-9;
          if (l1 < ep || l2 < ep || l3 < ep) continue; const p = py * FW + px, iz = l1 * A[2] + l2 * B[2] + l3 * C[2];
          if (k === 1 && o >= 0 && lab[o] === X4 && walk[o]) area[o]++;   // the own coverage of an X4 floor tile (before the depth test)
          if (iz > zb[p]) { zb[p] = iz; cls[p] = c; kind[p] = k; own[p] = o; } } } };
    for (const pl of polys) draw(pl.cls, pl.kind, pl.owner, pl.pts);
    draw(CLS.HERO, 2, -1000, heroPoly(1, HY));
    return { zb, cls, kind, own, area, dropped, straddle, straddleInFrame, nTri };
  };
  const toRgb = (R) => { const out = Buffer.alloc(FW * FH * 3); for (let p = 0; p < FW * FH; p++) { const c = RGB[R.cls[p]]; out[p * 3] = c[0]; out[p * 3 + 1] = c[1]; out[p * 3 + 2] = c[2]; } return out; };

  // ---- measurements of one frame
  const measure = (name, cam, R, cfg) => {
    const n = FW * FH, cnt = {}; for (let p = 0; p < n; p++) cnt[R.cls[p]] = (cnt[R.cls[p]] || 0) + 1;
    const pct = {}; for (const k of Object.keys(NAME)) pct[NAME[k]] = +((100 * (cnt[k] || 0)) / n).toFixed(3);
    // walkable floor of X4 visible: per tile, visible top pixels / own coverage in the frame
    const vis = new Int32Array(N); for (let p = 0; p < n; p++) if (R.kind[p] === 1 && R.own[p] >= 0 && (R.cls[p] === 1 || R.cls[p] === 2)) vis[R.own[p]]++;
    let inFrame = 0, seen = 0, half = 0, sum = 0, total = 0; for (let i = 0; i < N; i++) if (lab[i] === X4 && walk[i]) { total++; if (R.area[i] > 0) { inFrame++; const s = vis[i] / R.area[i]; sum += s; if (vis[i] > 0) seen++; if (s >= 0.5) half++; } }
    // floor visible behind / in front of the hero along the pixel column of the hero (in H = 4 cells of ground depth; the rows of the tiles whose top is the front-most pixel)
    const hs = cam.p(HX, strYof(cfg, HY), hz), col = Math.round(hs[0]); let nearRow = null, farRow = null, nearPx = 0, farPx = 0, nearRow4 = null, farRow4 = null;
    for (let y = 0; y < FH; y++) { const p = y * FW + col; if ((R.cls[p] === 1 || R.cls[p] === 2) && R.kind[p] === 1 && R.own[p] >= 0) { const r = Math.floor(R.own[p] / Wc); const in4 = lab[R.own[p]] === X4; if (y < hs[1]) { farPx++; if (farRow === null || r < farRow) farRow = r; if (in4 && (farRow4 === null || r < farRow4)) farRow4 = r; } else { nearPx++; if (nearRow === null || r > nearRow) nearRow = r; if (in4 && (nearRow4 === null || r > nearRow4)) nearRow4 = r; } } }
    // what crosses in front of the hero: wall / pillar / rail pixels nearer than the hero's feet (z of the feet), and the pillar span at the edges
    const zFeet = cam.D - cam.depth(HX, strYof(cfg, HY), hz), izFeet = 1 / zFeet; let front = 0, frontPillar = 0; const colPillar = new Uint8Array(FW);
    for (let p = 0; p < n; p++) { const c = R.cls[p]; if ((c === 3 || c === 5 || c === 6) && R.zb[p] > izFeet) { front++; if (c === 5) { frontPillar++; colPillar[p % FW] = 1; } } }
    let left = 0; while (left < FW && colPillar[left]) left++; let right = 0; while (right < FW && colPillar[FW - 1 - right]) right++;   // contiguous pillar columns touching the left / right edge
    const heroPx = cnt[7] || 0;
    const hTop = cam.p(HX, strYof(cfg, HY), hz + HERO_H), hCorner = [cam.p(HX - HERO_W / 2, strYof(cfg, HY), hz)[0], cam.p(HX + HERO_W / 2, strYof(cfg, HY), hz)[0]];
    const heroAreaFull = (hCorner[1] - hCorner[0]) * (hs[1] - hTop[1]);
    return { frame: name, hero_height_px: +(hs[1] - hTop[1]).toFixed(2), hero_height_frac: +((hs[1] - hTop[1]) / FH).toFixed(4), hero_feet_y_px: +hs[1].toFixed(2), hero_feet_frac: +(hs[1] / FH).toFixed(4), hero_x_frac: +(hs[0] / FW).toFixed(4),
      hero_visible_share: +(heroPx / Math.max(1, heroAreaFull)).toFixed(4), sc_px_per_cell_at_pivot: +cam.sc.toFixed(4), D_cells: +cam.D.toFixed(2), D_in_H: +(cam.D / HERO_H).toFixed(2), pivot: cam.pivot.map((v) => +v.toFixed(3)),
      pct_frame_by_class: pct, x4_walkable: total, x4_in_frame: inFrame, x4_seen_any_px: seen, x4_seen_any_pct: +(100 * seen / total).toFixed(2), x4_visible_share_ge_half_pct: +(100 * half / total).toFixed(2), x4_mean_visible_share_of_in_frame: +(sum / Math.max(1, inFrame)).toFixed(4),
      hero_column: { x_px: col, floor_px_behind: farPx, floor_px_in_front: nearPx, farthest_visible_floor_row: farRow, nearest_visible_floor_row: nearRow, H_behind: farRow === null ? 0 : +(((strYof(cfg, HY) - strYof(cfg, farRow + 0.5)) / HERO_H)).toFixed(2), H_behind_x4_only: farRow4 === null ? 0 : +(((strYof(cfg, HY) - strYof(cfg, farRow4)) / HERO_H)).toFixed(2), H_in_front_x4_only: nearRow4 === null ? 0 : +(((strYof(cfg, nearRow4 + 1) - strYof(cfg, HY)) / HERO_H)).toFixed(2), H_in_front: nearRow === null ? 0 : +(((strYof(cfg, nearRow + 0.5) - strYof(cfg, HY)) / HERO_H)).toFixed(2) },
      crossing_in_front: { pct_frame: +(100 * front / n).toFixed(3), pillar_pct_frame: +(100 * frontPillar / n).toFixed(3), pillar_left_edge_pct_width: +(100 * left / FW).toFixed(2), pillar_right_edge_pct_width: +(100 * right / FW).toFixed(2) },
      polys_dropped_behind_camera: R.dropped, of_them_straddling_the_near_plane: R.straddle, straddling_with_a_valid_vertex_in_frame: R.straddleInFrame };
  };
  const strYof = (cfg, y) => (cfg.stretch === 1 ? y : cfg.Yf + cfg.stretch * (y - cfg.Yf));

  fs.mkdirSync(OUT, { recursive: true }); const frames = {}, table = [], t0 = Date.now(), checks = {};
  for (const name of ['A', 'B', 'C', 'D']) {
    const sol = solve(FEET[name]), cfg = { stretch: name === 'D' ? STRETCH_D : 1, Yf: HY };
    if (name === 'D') { /* the camera of A, the world stretched about the feet: the camera is solved with the feet at 0.61 (the stretch does not move the feet) */ }
    const R = render(name, sol.cam, cfg.stretch, HY), m = measure(name, sol.cam, R, cfg); frames[name] = toRgb(R); fs.writeFileSync(path.join(OUT, `frame_${name}.png`), png(FW, FH, frames[name])); table.push(m);
    // check: a front-most FLOOR pixel unprojected on the plane of its own tile lies inside that tile (the camera's exact inverse against the id buffer), 3000 pixels
    let ok = 0, bad = 0, tried = 0; const sh = (name === 'D') ? (y) => HY + (y - HY) / STRETCH_D : (y) => y;
    for (let p = 0; p < FW * FH && tried < 3000; p += 331) if (R.kind[p] === 1 && R.own[p] >= 0 && (R.cls[p] === 1 || R.cls[p] === 2)) { tried++; const i = R.own[p], x = i % Wc, y = (i / Wc) | 0, g = sol.cam.unp((p % FW) + 0.5, ((p / FW) | 0) + 0.5, HT[i]), gy = sh(g[1]); if (g[0] >= x - 0.02 && g[0] <= x + 1.02 && gy >= y - 0.02 && gy <= y + 1.02) ok++; else bad++; }
    checks[name] = { sampled_floor_pixels: tried, inside_own_tile: ok, outside: bad, solve: { sc: +sol.sc.toFixed(5), D: +sol.D.toFixed(3), pivotY: +sol.Y0.toFixed(4), hero_height_px: +sol.hpx.toFixed(3), feet_y_px: +sol.feetY.toFixed(3) } };
  }
  // the 5 projection comparisons against makePersp: the frame uses cam.p itself, so the comparison is repo cam.p against the closed-form formula of makePersp (screen = (a, v) D / z sc + centre) at 5 points of frame A
  { const sol = solve(FEET.A), cam = sol.cam, [X0, Y0, hF] = cam.pivot, rows = []; let worst = 0;
    for (const [x, y, h] of [[HX, HY, hz], [HX + 7, HY - 9, hz + 5.81], [HX - 12, HY + 6, hz - 3], [HX + 3, HY + 20, hz + 7.77], [HX - 20, HY - 25, hz + 1]]) { const X = x - X0, Yy = y - Y0, hp = h - hF, u = Yy, v = u * sp - hp * cp, nn = u * cp + hp * sp, k = cam.D / (cam.D - nn), px = X * k * cam.sc + FW / 2, py = v * k * cam.sc + FH / 2, q = cam.p(x, y, h), dd = Math.hypot(q[0] - px, q[1] - py); worst = Math.max(worst, dd); rows.push({ point: [x, y, h], repo: q.map((v2) => +v2.toFixed(3)), formula: [+px.toFixed(3), +py.toFixed(3)], diff_px: +dd.toExponential(2) }); }
    checks.projection_5_points = { worst_px: +worst.toExponential(2), rows }; }
  checks.seconds_render = +((Date.now() - t0) / 1000).toFixed(1);

  // ---- sheets
  const font = { A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'], B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'], C: ['01111', '10000', '10000', '10000', '10000', '10000', '01111'], D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'] };
  const stamp = (buf, W, x0, y0, ch, s) => { const g = font[ch]; for (let r = 0; r < 7; r++) for (let c = 0; c < 5; c++) { const on = g[r][c] === '1'; for (let dy = 0; dy < s; dy++) for (let dx = 0; dx < s; dx++) { const X = x0 + c * s + dx, Y = y0 + r * s + dy, o = (Y * W + X) * 3; const v = on ? 255 : 0; buf[o] = v; buf[o + 1] = v; buf[o + 2] = v; } } };
  const paste = (dst, W, src, sw, sh, ox, oy) => { for (let y = 0; y < sh; y++) src.copy(dst, ((oy + y) * W + ox) * 3, y * sw * 3, (y + 1) * sw * 3); };
  fs.writeFileSync(path.join(OUT, 'sheet_A.png'), png(FW, FH, frames.A));
  { const G = 6, W = FW * 2 + G, H = FH * 2 + G, buf = Buffer.alloc(W * H * 3, 40); const pos = { A: [0, 0], B: [FW + G, 0], C: [0, FH + G], D: [FW + G, FH + G] };
    for (const k of Object.keys(pos)) paste(buf, W, frames[k], FW, FH, pos[k][0], pos[k][1]);
    for (const k of Object.keys(pos)) { // a black plate 48 x 60 with the letter, top-left of each cell
      for (let y = 0; y < 60; y++) for (let x = 0; x < 48; x++) { const o = ((pos[k][1] + 8 + y) * W + pos[k][0] + 8 + x) * 3; buf[o] = 0; buf[o + 1] = 0; buf[o + 2] = 0; }
      stamp(buf, W, pos[k][0] + 8 + 6, pos[k][1] + 8 + 8, k, 6); }
    fs.writeFileSync(path.join(OUT, 'sheet_grid.png'), png(W, H, buf)); }
  let judge = null;
  if (JUDGE && SHEETS) { const img = await E.decodePng(fs.readFileSync(JUDGE)); if (img.width !== FW || img.height !== FH) throw new Error('judge image is ' + img.width + 'x' + img.height);
    const jb = Buffer.alloc(FW * FH * 3); const ch = img.channels; for (let p = 0; p < FW * FH; p++) { jb[p * 3] = ch[0][p]; jb[p * 3 + 1] = ch[1][p]; jb[p * 3 + 2] = ch[2][p]; }
    const G = 6, W = FW * 2 + G, buf = Buffer.alloc(W * FH * 3, 40); paste(buf, W, frames.A, FW, FH, 0, 0); paste(buf, W, jb, FW, FH, FW + G, 0);
    fs.mkdirSync(SHEETS, { recursive: true }); fs.writeFileSync(path.join(SHEETS, 'sheet_A_juez.png'), png(W, FH, buf)); judge = { sheet: path.join(SHEETS, 'sheet_A_juez.png'), judge_sha256: sha(fs.readFileSync(JUDGE)) }; }

  const out = { test: 'T139', frame: [FW, FH], camera: { kind: 'Cam 6 (makePersp)', fov: 30, pitch: PITCH, yaw: YAW, hero_frac: HERO_FRAC, feet: FEET, stretch_D: STRETCH_D },
    scene: { H_cells: HERO_H, wall: d.muro_alto, rail: d.baranda_alto, pillar: HYP.PILLAR_H, hero: [HERO_W, HERO_H], polygons: polys.length, cara: 'wall' }, x4, table, checks, judge, vessel: { pack_sha256: sha(fs.readFileSync(path.join(ROOT, 'data/proto_maqueta_5f.json'))) } };
  fs.writeFileSync(path.join(OUT, 'medidas.json'), JSON.stringify(out, null, 1) + '\n');
  console.log(JSON.stringify({ x4, checks: { seconds: checks.seconds_render, projection_worst_px: checks.projection_5_points.worst_px, floor_pixels: ['A', 'B', 'C', 'D'].map((k) => [k, checks[k].inside_own_tile + '/' + checks[k].sampled_floor_pixels]) } }));
}
main().catch((e) => { console.error(e); process.exit(1); });
