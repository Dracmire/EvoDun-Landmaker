/* STAGE 5 (mode 7), V1: a picture of the scene geometry of src/s5/scene.js (no browser, no Python): the tile-painter ID buffer of a room painted with a flat colour per class (floor low / floor high / connector / wall or rail / pillar / doorway), tops full, fronts darker,
   side by side with the plan (one square per tile). It is a CHECK of the geometry for the eye, not the 2.5D look (that is V2 and V3, with the camera Cam 9 and the depth pass).
     node tools/scene25d_shot.js <outDir> [roomIds...]        (default 27 20 17 6 5, PS 2; the PNG are written with zlib, no dependencies) */
const fs = require('fs'), path = require('path'), vm = require('vm'), zlib = require('zlib');
global.window = global;
for (const f of ['png', 'fields', 'shape', 'tech', 'rooms', 'roomtypes', 's3/ns', 's3/shape', 's3/rooms', 's3/roomtypes', 's3/pocket', 'stage', 'orient', 's5/ns', 's5/xform', 's5/scene']) vm.runInThisContext(fs.readFileSync(path.join(__dirname, `../src/${f}.js`), 'utf8'));
const E = window.EVO;
const PAL = { 1: [150, 136, 112], 2: [172, 158, 130], 3: [226, 196, 120], 4: [66, 60, 76], 5: [150, 120, 190], 6: [255, 236, 190] }, BG = [26, 22, 38];
function png(w, h, rgb) { const raw = Buffer.alloc((w * 3 + 1) * h); for (let y = 0; y < h; y++) { raw[y * (w * 3 + 1)] = 0; rgb.copy(raw, y * (w * 3 + 1) + 1, y * w * 3, (y + 1) * w * 3); }
  const chunk = (t, d) => { const b = Buffer.alloc(12 + d.length); b.writeUInt32BE(d.length, 0); b.write(t, 4, 'latin1'); d.copy(b, 8); b.writeUInt32BE(zlib.crc32(b.subarray(4, 8 + d.length)) >>> 0, 8 + d.length); return b; };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]); }
(async () => {
  const out = process.argv[2]; if (!out) { console.error('usage: scene25d_shot.js <outDir> [rooms...]'); process.exit(2); } fs.mkdirSync(out, { recursive: true });
  const ids = process.argv.slice(3).map(Number); const rooms = ids.length ? ids : [27, 20, 17, 6, 5];
  const { mk } = await require('./real_pack.js').load(E); const RT = require('./room_types_table.js');
  const TPH = 2, terH = 2 * TPH, P = { ...RT.BASE, terraces: 5, roomsMinCore: 100, rRadius: 5, minPlateau: 120, terH, subH: +(0.22 * terH).toFixed(4), stairStyle: 0, tread: 1, rampPreferFill: true };
  const S = E.s3.shape(mk(), P, { rooms: [27, 20, 17, 6, 5], margin: P.margin });
  for (const id of rooms) {
    const sc = E.s5.scene.build(S, id, { terH }), { tid, face, OFF, Hp, Wp } = sc.paint; let r0 = Hp, r1 = -1, c0 = Wp, c1 = -1;
    for (let r = 0; r < Hp; r++) for (let c = 0; c < Wp; c++) if (face[r * Wp + c]) { if (r < r0) r0 = r; if (r > r1) r1 = r; if (c < c0) c0 = c; if (c > c1) c1 = c; }
    const pad = 10, X0 = Math.max(0, c0 - pad), X1 = Math.min(Wp - 1, c1 + pad), Y0 = Math.max(0, r0 - pad), Y1 = Math.min(Hp - 1, r1 + pad), w = X1 - X0 + 1, h = Y1 - Y0 + 1, K = 2;
    const img = Buffer.alloc(w * K * h * K * 3);
    for (let y = 0; y < h * K; y++) for (let x = 0; x < w * K; x++) { const p = (Y0 + (y / K | 0)) * Wp + X0 + (x / K | 0), f = face[p]; let col = BG; if (f) { const cl = sc.CL[tid[p]], b = PAL[cl] || [255, 0, 255], k = f === 2 ? 0.72 : 1; col = [b[0] * k, b[1] * k, b[2] * k]; } const o = (y * w * K + x) * 3; img[o] = col[0]; img[o + 1] = col[1]; img[o + 2] = col[2]; }
    fs.writeFileSync(path.join(out, `scene_room${id}_painter.png`), png(w * K, h * K, img));
    const T = 10, pw = sc.Wc * T, ph = sc.Hc * T, plan = Buffer.alloc(pw * ph * 3);
    for (let y = 0; y < ph; y++) for (let x = 0; x < pw; x++) { const i = ((y / T) | 0) * sc.Wc + ((x / T) | 0); let col = BG; if (sc.walk[i]) col = PAL[sc.CL[i]]; else if (sc.CL[i]) col = PAL[sc.CL[i]].map((v) => v * 0.8); if (sc.pillars.some((q) => q.x === ((x / T) | 0) && q.y === ((y / T) | 0))) col = PAL[5]; const o = (y * pw + x) * 3; plan[o] = col[0]; plan[o + 1] = col[1]; plan[o + 2] = col[2]; }
    fs.writeFileSync(path.join(out, `scene_room${id}_plan.png`), png(pw, ph, plan));
    console.log(`room ${id}: painter ${w * K}x${h * K}, plan ${pw}x${ph}, ${sc.pillars.length} pillars, ${sc.wallTiles} wall tiles, hidden ${sc.visibility.fullyHidden}/${sc.visibility.tiles}`);
  }
})().catch((e) => { console.error(e); process.exit(1); });
