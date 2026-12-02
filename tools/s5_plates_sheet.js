/* STAGE 5 (mode 7), V13: sheets of the flat 2.5D frame, the page's default (V11) on the LEFT and the same scene with the V13 options on the RIGHT, no browser needed (the scene and the painter run in Node).
   Default right side = opts.plates (the floor-step lean of V7.2 is switched off there: the rim replaces it). RIGHT='{"stairFit":true,"direct":true}' replaces that: the right side is the page options + that JSON (and PLATES is ignored unless RIGHT has "plates").
   FOCUS=<stair k> centres the detail window on that DAC stair instead of on the densest rim.
   Per room: sheet_room<id>.png = both frames at 1x side by side, detail_room<id>.png = both at 3x on the window with the most rim pixels. Extra variants with TONE / RIM / SHADOW / LIP / MIN_DROP from the environment: PLATES='{"RIM":4,"SHADOW":6}'.
     NODE_PATH=$(npm root -g) node tools/s5_plates_sheet.js [--rooms 17,20,6] [--out docs/crystallizers/07-stage5/shots/v13] [--scale 3] */
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const fx = require('./s5_fixture.js');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const ROOMS = arg('rooms', '17,20,6').split(',').map((v) => (v === 'union' ? 'union' : +v)), OUT = path.resolve(arg('out', path.join(__dirname, '../docs/crystallizers/07-stage5/shots/v13'))), SCALE = +arg('scale', 3);
const EXTRA = process.env.PLATES ? JSON.parse(process.env.PLATES) : true, RIGHT = process.env.RIGHT ? JSON.parse(process.env.RIGHT) : null, FOCUS = process.env.FOCUS ? +process.env.FOCUS : null;
const crcT = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc = (b) => { let c = 0xffffffff; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]), cr = Buffer.alloc(4); cr.writeUInt32BE(crc(td)); return Buffer.concat([len, td, cr]); };
const png = (w, h, rgba) => { const raw = Buffer.alloc((w * 4 + 1) * h); for (let y = 0; y < h; y++) { raw[y * (w * 4 + 1)] = 0; Buffer.from(rgba.buffer, rgba.byteOffset + y * w * 4, w * 4).copy(raw, y * (w * 4 + 1) + 1); }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6; return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]); };
const side = (A, B, gap) => { const w = A.w + gap + B.w, h = Math.max(A.h, B.h), o = new Uint8ClampedArray(w * h * 4); for (let i = 0; i < w * h; i++) { o[i * 4] = 23; o[i * 4 + 1] = 20; o[i * 4 + 2] = 36; o[i * 4 + 3] = 255; }
  const put = (F, x0) => { for (let y = 0; y < F.h; y++) o.set(F.rgba.subarray(y * F.w * 4, (y + 1) * F.w * 4), (y * w + x0) * 4); }; put(A, 0); put(B, A.w + gap); return { w, h, rgba: o }; };
const crop = (F, x, y, w, h, s) => { const W = w * s, H = h * s, o = new Uint8ClampedArray(W * H * 4); for (let yy = 0; yy < H; yy++) for (let xx = 0; xx < W; xx++) { const sx = Math.min(F.w - 1, x + (xx / s | 0)), sy = Math.min(F.h - 1, y + (yy / s | 0)), a = (sy * F.w + sx) * 4, b = (yy * W + xx) * 4; o[b] = F.rgba[a]; o[b + 1] = F.rgba[a + 1]; o[b + 2] = F.rgba[a + 2]; o[b + 3] = 255; } return { w: W, h: H, rgba: o }; };
(async () => {
  const f = await fx.setup(['render', 's5/paint']), { E, S, terH, IDS, route } = f, PNT = E.s5.paint;
  const PAGE = { terH, ps: 2, relief: true, treads: true, rails: true, talud: true, taludOverlap: true, taludSub: true, pillarRule: true, pillarGap: 6, stairLen: 0.5, route };
  fs.mkdirSync(OUT, { recursive: true });
  for (const room of ROOMS) {
    const rooms = room === 'union' ? IDS : room, A = PNT.flat(E.s5.scene.build(S, rooms, PAGE)), scB = E.s5.scene.build(S, rooms, RIGHT ? { ...PAGE, ...RIGHT } : { ...PAGE, taludSub: false, plates: EXTRA }), B = PNT.flat(scB);
    const fa = PNT.frame(A), fb = PNT.frame(B), tag = room === 'union' ? 'union' : 'room' + room;
    fs.writeFileSync(path.join(OUT, `sheet_${tag}.png`), png(...(() => { const s = side(fa, fb, 12); return [s.w, s.h, s.rgba]; })()));
    // the 150 x 110 window (frame px) with the most rim + lip pixels, or centred on the stair FOCUS
    const [r0, , c0] = fa.box, WW = 150, WH = 110; let best = -1, bx = 0, by = 0; const hit = new Int32Array(fb.w * fb.h);
    const foc = FOCUS !== null ? scB.connectors.find((q) => q.k === FOCUS) || sc0.connectors.find((q) => q.k === FOCUS) : null;
    if (foc) { const fp = foc.footprint, mx = fp.reduce((t, q) => t + q[0], 0) / fp.length + 0.5, my = fp.reduce((t, q) => t + q[1], 0) / fp.length + 0.5, [px, py] = PNT.tilePx(scB, mx, my); bx = Math.max(0, Math.min(fb.w - WW, Math.round(px - fb.box[2] - WW / 2))); by = Math.max(0, Math.min(fb.h - WH, Math.round(py - fb.box[0] - WH / 2))); best = 0; }
    else {
    for (let r = 0; r < fb.h; r++) for (let c = 0; c < fb.w; c++) { const p = (r + r0) * B.Wp + (c + c0); hit[r * fb.w + c] = B.plate && (B.plate[p] === 1 || B.plate[p] === 3) ? 1 : 0; }
    for (let y = 0; y + WH <= fb.h; y += 10) for (let x = 0; x + WW <= fb.w; x += 10) { let n = 0; for (let yy = y; yy < y + WH; yy += 2) for (let xx = x; xx < x + WW; xx += 2) n += hit[yy * fb.w + xx]; if (n > best) { best = n; bx = x; by = y; } } }
    const d = side(crop(fa, bx, by, WW, WH, SCALE), crop(fb, bx, by, WW, WH, SCALE), 16);
    fs.writeFileSync(path.join(OUT, `detail_${tag}.png`), png(d.w, d.h, d.rgba));
    let rim = 0, sh = 0, lp = 0; if (B.plate) for (let p = 0; p < B.plate.length; p++) { if (B.plate[p] === 1) rim++; else if (B.plate[p] === 2) sh++; else if (B.plate[p] === 3) lp++; }
    console.log(`${tag}: frame ${fb.w} x ${fb.h}, rim ${rim}, shadow ${sh}, lip ${lp} px; detail window at (${bx}, ${by}) ${WW} x ${WH} at ${SCALE}x`);
  }
  process.exit(0);
})();
