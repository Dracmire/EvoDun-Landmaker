/* STAGE 5 (mode 7), V17: the three sheets of the round (informative; nothing here is judged). The Node side renders the cells (scene, depth pass and still layer run in Node, no browser) and writes them as PNG + layout.json; tools/s5_v17_sheets.py puts the labels on.
     NODE_PATH=$(npm root -g) node tools/s5_v17_sheets.js --out <dir> [--sheet 1|2|3|all] */
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const argv = process.argv.slice(2), arg = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : d; };
const OUT = path.resolve(arg('out', '/tmp/v17sheets')), WHICH = arg('sheet', 'all'), H = require('./s5_v16_hashes.js');
const crcT = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc = (b) => { let c = 0xffffffff; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]), cr = Buffer.alloc(4); cr.writeUInt32BE(crc(td)); return Buffer.concat([len, td, cr]); };
const png = (w, h, rgba) => { const raw = Buffer.alloc((w * 4 + 1) * h); for (let y = 0; y < h; y++) { raw[y * (w * 4 + 1)] = 0; Buffer.from(rgba.buffer, rgba.byteOffset + y * w * 4, w * 4).copy(raw, y * (w * 4 + 1) + 1); }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6; return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]); };
const crop = (F, x, y, w, h, s) => { const W = w * s, Hh = h * s, o = new Uint8ClampedArray(W * Hh * 4); for (let yy = 0; yy < Hh; yy++) for (let xx = 0; xx < W; xx++) { const sx = Math.min(F.w - 1, Math.max(0, x + (xx / s | 0))), sy = Math.min(F.h - 1, Math.max(0, y + (yy / s | 0))), a = (sy * F.w + sx) * 4, b = (yy * W + xx) * 4; o[b] = F.rgba[a]; o[b + 1] = F.rgba[a + 1]; o[b + 2] = F.rgba[a + 2]; o[b + 3] = 255; } return { w: W, h: Hh, rgba: o }; };
const cells = []; const put = (sheet, row, col, label, F) => { const f = `${sheet}_${cells.length}.png`; fs.writeFileSync(path.join(OUT, f), png(F.w, F.h, F.rgba)); cells.push({ sheet, row, col, label, file: f, w: F.w, h: F.h }); };
const KW = H.KW, V0S = [0.12, 0.07];
/* The cells of the three sheets of V17 (informative; nothing here is judged):
   sheet 1 (shadow and edge): rooms 17 and 6, fondo / piso, a 3x crop of the window with the most umbra pixels (halo -1, pose (1, 0), the small v0), poses (1, 0) and (-1, 0), halo -1, -0.5, 0, 0.4, 1 in one row, with v0 = 0 and with v0 = (0.12, 0.07);
   sheet 2 (still): room 17, fondo / piso, a strip of 7 poses (-1.5 .. 1.5 step 0.5) at halo -1 on the same crop (v0 = 0: the centre pose has no shadow);
   sheet 3 (before / after): room 17, the same crop with today's splat (still off) and with still on, at pose (1, 0), halo 0 and halo 0.4. */
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const fx = await require('./s5_fixture.js').setup(['s5/paint', 's5/depth', 's5/still']), { E, S, terH, route } = fx, SC = E.s5.scene, PNT = E.s5.paint, D = E.s5.depth, ST = E.s5.still;
  const O = (row) => ({ terH, subH: +(0.22 * terH).toFixed(4), ps: 2, route, ...H.BASE, ...H.FXO, direct: true, conv: row });
  const bestWindow = (sc, fl, base, rm, WW, WH) => { const f = ST.layer(sc, fl, base, rm, [1, 0], -1, { v0: V0S }), z = base.rgba, mx = Math.round(0.06 * base.w), my = Math.round(0.06 * base.h); let best = -1, bx = 0, by = 0;
    for (let y = my; y + WH <= base.h - my; y += 8) for (let x = mx; x + WW <= base.w - mx; x += 8) { let n = 0; for (let yy = y; yy < y + WH; yy += 2) for (let xx = x; xx < x + WW; xx += 2) { const i = (yy * base.w + xx) * 4; if (f.rgba[i] !== z[i]) n++; } if (n > best) { best = n; bx = x; by = y; } }
    return { bx, by, best }; };
  const WW = 96, WH = 72;
  for (const room of [17, 6]) for (const row of ['fondo', 'piso']) {
    const sc = SC.build(S, room, O(row)), fl = PNT.flat(sc), rm = D.prepare(D.input(sc, fl, {})), base = D.fx(rm, 0, 0, { ...KW, light: 0 }), win = bestWindow(sc, fl, base, rm, WW, WH), L = (pose, h, v0) => ST.layer(sc, fl, base, rm, pose, h, { v0 });
    if (WHICH === 'all' || WHICH === '1') {
      for (const [vn, v0] of [['v0 = 0', undefined], ['v0 = (0.12, 0.07)', V0S]]) for (const pose of [[1, 0], [-1, 0]]) [-1, -0.5, 0, 0.4, 1].forEach((h, k) => put('1_' + room + '_' + row, `pose (${pose}), ${vn}`, k, 'halo ' + h, crop(L(pose, h, v0), win.bx, win.by, WW, WH, 3)));
      console.log(`sheet 1 room ${room} ${row}: window (${win.bx}, ${win.by}) ${WW}x${WH}, ${win.best} sampled umbra pixels`); }
    if ((WHICH === 'all' || WHICH === '2') && room === 17) {
      [-1.5, -1, -0.5, 0, 0.5, 1, 1.5].forEach((tx, k) => put('2_' + row, 'room 17, halo -1, v0 = 0', k, `pose (${tx}, 0)`, crop(L([tx, 0], -1), win.bx, win.by, WW, WH, 3)));
      [-1.5, -1, -0.5, 0, 0.5, 1, 1.5].forEach((tx, k) => put('2_' + row, 'room 17, halo 0.7 (the light edge), v0 = 0', k, `pose (${tx}, 0)`, crop(L([tx, 0], 0.7), win.bx, win.by, WW, WH, 3))); }
    if ((WHICH === 'all' || WHICH === '3') && room === 17) {
      for (const h of [0, 0.4]) { const sp = D.fx(rm, 1, 0, { ...KW, light: h }), sl = L([1, 0], h);
        // the splat frame has its own crop origin (the same org: the frame geometry is the same), so the same window is the same scene point
        put('3_' + row, `pose (1, 0), halo ${h}`, 0, 'splat (still off)', crop(sp, win.bx, win.by, WW, WH, 3)); put('3_' + row, `pose (1, 0), halo ${h}`, 1, 'still on', crop(sl, win.bx, win.by, WW, WH, 3)); } }
  }
  fs.writeFileSync(path.join(OUT, 'layout.json'), JSON.stringify(cells, null, 1)); console.log(cells.length + ' cells in ' + OUT); process.exit(0);
})();
