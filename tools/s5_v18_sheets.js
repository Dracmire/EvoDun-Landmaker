/* STAGE 5 (mode 7), V18a: the options sheet of the stairs under the vertical exaggeration (informative; [U] chooses looking at it). node tools/s5_v18_sheets.js --out <dir> [--sheet 17]; python3 tools/s5_v18_sheets.py <dir>
   rows = the options A / B / C / D, columns = exag 1 / 2 / 3, one sheet per room and pose (centre / Parallax (1, 0)); crops of 140 x 105 px at 2x around the stairs of the room. */
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const argv = process.argv.slice(2), arg = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : d; };
const OUT = path.resolve(arg('out', '/tmp/v18sheets')), WHICH = arg('sheet', 'all'), H = require('./s5_v16_hashes.js');
const crcT = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc = (b) => { let c = 0xffffffff; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]), cr = Buffer.alloc(4); cr.writeUInt32BE(crc(td)); return Buffer.concat([len, td, cr]); };
const png = (w, h, rgba) => { const raw = Buffer.alloc((w * 4 + 1) * h); for (let y = 0; y < h; y++) { raw[y * (w * 4 + 1)] = 0; Buffer.from(rgba.buffer, rgba.byteOffset + y * w * 4, w * 4).copy(raw, y * (w * 4 + 1) + 1); }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6; return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]); };
const crop = (F, x, y, w, h, s) => { const W = w * s, Hh = h * s, o = new Uint8ClampedArray(W * Hh * 4); for (let yy = 0; yy < Hh; yy++) for (let xx = 0; xx < W; xx++) { const sx = Math.min(F.w - 1, Math.max(0, x + (xx / s | 0))), sy = Math.min(F.h - 1, Math.max(0, y + (yy / s | 0))), i = (sy * F.w + sx) * 4, j = (yy * W + xx) * 4; o[j] = F.rgba[i]; o[j + 1] = F.rgba[i + 1]; o[j + 2] = F.rgba[i + 2]; o[j + 3] = 255; } return { w: W, h: Hh, rgba: o }; };
const cells = []; const put = (sheet, row, col, label, F) => { const f = `${sheet}_${cells.length}.png`; fs.writeFileSync(path.join(OUT, f), png(F.w, F.h, F.rgba)); cells.push({ sheet, row, col, label, file: f, w: F.w, h: F.h }); };
const KW = H.KW, CW = 140, CH = 105, SC_ = 2;
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const fx = await require('./s5_fixture.js').setup(['s5/paint', 's5/depth']), { E, S, terH, route, IDS } = fx, SC = E.s5.scene, PNT = E.s5.paint, D = E.s5.depth, HY = SC.HYP;
  const PAGE = { terH, route, subH: fx.P.subH, direct: true, stairFit: true, relief: true, treads: true, treadsN: 3, rails: true, railW: 3, talud: true, taludPillar: 0.7, taludWall: 1, taludOverlap: true, taludSub: true, taludSubK: 1, pillarRule: true, pillarGap: 6, stairLen: 0.75, conv: 'fondo' };
  const OPT = { A: [0, false, 'A: length of today'], B: [0.5, false, 'B: length x (1 + 0.5 (exag - 1))'], C: [1, false, 'C: length x exag (the slope of exag 1)'], D: [0, true, 'D: length of today, treads per tile x exag'] };
  for (const room of (WHICH === 'all' ? [20, 17, 6, 5, 'union'] : [Number(WHICH)])) for (const opt of ['A', 'B', 'C', 'D']) for (const ex of [1, 2, 3]) {
    HY.STAIR_EXAG_K = OPT[opt][0]; HY.STAIR_EXAG_TREADS = OPT[opt][1];
    const sc = SC.build(S, room === 'union' ? IDS : room, { ...PAGE, exag: ex }), fl = PNT.flat(sc), rm = D.prepare(D.input(sc, fl, {}));
    for (const [pi, pose] of [[0, [0, 0]], [1, [1, 0]]]) {
      const F = D.fx(rm, pose[0], pose[1], { ...KW }), { w, h: fh, org } = F; let best = -1, bx = 0, by = 0;   // the window with most stair pixels (the same rule at every cell: the stairs move with the option, the window follows them)
      for (let y = 0; y + CH <= fh; y += 8) for (let x = 0; x + CW <= w; x += 8) { let n = 0; for (let yy = y; yy < y + CH; yy += 2) for (let xx = x; xx < x + CW; xx += 2) { const bp = (yy + org[1]) * fl.Wp + xx + org[0]; if (fl.face[bp] && fl.cls[bp] === 3) n++; } if (n > best) { best = n; bx = x; by = y; } }
      const cx = bx + CW / 2, cy = by + CH / 2;
      put('1_' + room + (pi ? '_parallax' : '_centre'), `${OPT[opt][2]}`, ex - 1, `exag ${ex}, ${pi ? 'Parallax pose (1, 0)' : 'centre pose'}`, crop(F, cx - CW / 2, cy - CH / 2, CW, CH, SC_));
    }
  }
  HY.STAIR_EXAG_K = 0; HY.STAIR_EXAG_TREADS = false;
  fs.writeFileSync(path.join(OUT, 'layout.json'), JSON.stringify(cells, null, 1)); console.log(cells.length + ' cells in ' + OUT); process.exit(0);
})();
