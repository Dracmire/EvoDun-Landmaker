/* STAGE 5 (mode 7), V17c: the sheet of the stairs under the projection (informative). node tools/s5_v17c_sheets.js --out <dir>; python3 tools/s5_v17c_sheets.py <dir> */
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const argv = process.argv.slice(2), arg = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : d; };
const OUT = path.resolve(arg('out', '/tmp/v17csheets')), WHICH = arg('sheet', 'all'), H = require('./s5_v16_hashes.js');
const crcT = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc = (b) => { let c = 0xffffffff; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]), cr = Buffer.alloc(4); cr.writeUInt32BE(crc(td)); return Buffer.concat([len, td, cr]); };
const png = (w, h, rgba) => { const raw = Buffer.alloc((w * 4 + 1) * h); for (let y = 0; y < h; y++) { raw[y * (w * 4 + 1)] = 0; Buffer.from(rgba.buffer, rgba.byteOffset + y * w * 4, w * 4).copy(raw, y * (w * 4 + 1) + 1); }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6; return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]); };
const crop = (F, x, y, w, h, s) => { const W = w * s, Hh = h * s, o = new Uint8ClampedArray(W * Hh * 4); for (let yy = 0; yy < Hh; yy++) for (let xx = 0; xx < W; xx++) { const sx = Math.min(F.w - 1, Math.max(0, x + (xx / s | 0))), sy = Math.min(F.h - 1, Math.max(0, y + (yy / s | 0))), i = (sy * F.w + sx) * 4, j = (yy * W + xx) * 4; o[j] = F.rgba[i]; o[j + 1] = F.rgba[i + 1]; o[j + 2] = F.rgba[i + 2]; o[j + 3] = 255; } return { w: W, h: Hh, rgba: o }; };
const cells = []; const put = (sheet, row, col, label, F) => { const f = `${sheet}_${cells.length}.png`; fs.writeFileSync(path.join(OUT, f), png(F.w, F.h, F.rgba)); cells.push({ sheet, row, col, label, file: f, w: F.w, h: F.h }); };
const KW = H.KW, WW = 96, WH = 72;
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const fx = await require('./s5_fixture.js').setup(['s5/paint', 's5/depth', 's5/still', 's5/project']), { E, S, terH, route, IDS } = fx, SC = E.s5.scene, PNT = E.s5.paint, D = E.s5.depth, PR = E.s5.project;
  const O = (row) => ({ terH, subH: +(0.22 * terH).toFixed(4), ps: 2, route, ...H.BASE, ...H.FXO, direct: true, conv: row });
  for (const room of [17, 6, 'union']) {
    const sc = SC.build(S, room === 'union' ? IDS : room, O('fondo')), fl = PNT.flat(sc), rm = D.prepare(D.input(sc, fl, {})), base = D.fx(rm, 0, 0, { ...KW, light: 0 }), clean = D.fx(rm, 0, 0, { ...KW, light: 0, edges: false, ao: 0 }), src = PR.prepare(sc, fl, base, rm), { w, h: fh, org } = base;
    const walk = []; for (let i = 0; i < sc.walk.length; i++) if (sc.walk[i]) walk.push([i % sc.Wc, (i / sc.Wc) | 0]); let mx = 0, my = 0; for (const [x, y] of walk) { mx += x; my += y; } mx /= walk.length; my /= walk.length; let hero = null, bs = 1e9; for (const t of walk) { const d = Math.hypot(t[0] - mx, t[1] - my); if (d < bs) { bs = d; hero = [t[0] + 0.5, t[1] + 0.5]; } }
    const lay = (ps, prot, fill) => { const ps0 = sc.ps, pr0 = src.prot, f0 = PR.HYP.FILL; sc.ps = ps; if (!prot) src.prot = new Uint8Array(w * fh); PR.HYP.FILL = fill; const f = PR.layer(sc, fl, base, rm, src, 0, { hero, fill: clean }); sc.ps = ps0; src.prot = pr0; PR.HYP.FILL = f0; return f; };
    const fr = [['static layer', base], ['V17b: unit x2, static fill, no protection', lay(1, false, 'static')], ['literal 71, no protection', lay(2, false, 'clean')], ['V17c: literal 71 + protection, clean fill', lay(2, true, 'clean')]];
    // the window with most stair pixels
    let best = -1, bx = 0, by = 0; const WW = 96, WH = 72;
    for (let y = 0; y + WH <= fh; y += 8) for (let x = 0; x + WW <= w; x += 8) { let n = 0; for (let yy = y; yy < y + WH; yy += 2) for (let xx = x; xx < x + WW; xx += 2) { const bp = (yy + org[1]) * fl.Wp + xx + org[0]; if (fl.face[bp] && (fl.cls[bp] === 3 || (fl.sloped && fl.sloped[bp]) || (sc.paint.under && sc.paint.under[bp]))) n++; } if (n > best) { best = n; bx = x; by = y; } }
    fr.forEach(([label, F], k) => put('1_' + room, `room ${room}, hero at the centre, window with the most stair pixels (${bx}, ${by})`, k, label, crop(F, bx, by, WW, WH, 3)));
  }
  fs.writeFileSync(path.join(OUT, 'layout.json'), JSON.stringify(cells, null, 1)); console.log(cells.length + ' cells in ' + OUT); process.exit(0);
})();
