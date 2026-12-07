/* STAGE 5 (mode 7), V19: the sheet of the model chosen by the technique (informative; [U] decides looking at it). node tools/s5_v19_sheets.js --out <dir> [--rooms 27,20,17,6,5] [--ring: V19b, rigid walk + opts.ringTech, sheets named <room>_ring]; python3 tools/s5_v19_sheets.py <dir>
   columns = Box k1 (today), Box k2, A k2, B k2, C k2; one sheet per room, rigid footprint ('walk' = proposal, 'stairs' = measured alternative), flat frame and depth pass (centre pose), crop 150 x 112 px at 2x on the window where
   the variants differ most from Box k2. The pixels per cell are the same in every column (the frame of each build is cropped, not resized). */
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const argv = process.argv.slice(2), arg = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : d; };
const RING = argv.includes('--ring'), OUT = path.resolve(arg('out', RING ? '/tmp/v19bsheets' : '/tmp/v19sheets')), ROOMS = arg('rooms', '27,20,17,6,5').split(',').map(Number), H = require('./s5_v16_hashes.js');
const crcT = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc = (b) => { let c = 0xffffffff; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]), cr = Buffer.alloc(4); cr.writeUInt32BE(crc(td)); return Buffer.concat([len, td, cr]); };
const png = (w, h, rgba) => { const raw = Buffer.alloc((w * 4 + 1) * h); for (let y = 0; y < h; y++) { raw[y * (w * 4 + 1)] = 0; Buffer.from(rgba.buffer, rgba.byteOffset + y * w * 4, w * 4).copy(raw, y * (w * 4 + 1) + 1); }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6; return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]); };
const crop = (F, x, y, w, h, s) => { const W = w * s, Hh = h * s, o = new Uint8ClampedArray(W * Hh * 4); for (let yy = 0; yy < Hh; yy++) for (let xx = 0; xx < W; xx++) { const sx = Math.min(F.w - 1, Math.max(0, x + (xx / s | 0))), sy = Math.min(F.h - 1, Math.max(0, y + (yy / s | 0))), i = (sy * F.w + sx) * 4, j = (yy * W + xx) * 4; o[j] = F.rgba[i]; o[j + 1] = F.rgba[i + 1]; o[j + 2] = F.rgba[i + 2]; o[j + 3] = 255; } return { w: W, h: Hh, rgba: o }; };
const KW = H.KW, CW = 150, CH = 112, SC_ = 2;
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const fx = await require('./s5_fixture.js').setup(['render', 'curves', 's5/paint', 's5/depth', 's5/model']), { E, S, P, terH, route } = fx, SC = E.s5.scene, PNT = E.s5.paint, D = E.s5.depth, MD = E.s5.model;
  const PAGE = { terH, subH: P.subH, direct: true, stairFit: true, relief: true, treads: true, treadsN: 3, rails: true, railW: 3, talud: true, taludPillar: 0.7, taludWall: 1, taludOverlap: true, taludSub: true, taludSubK: 1, pillarRule: true, pillarGap: 6, stairLen: 0.75, conv: 'fondo' };
  const VAR = [['box', 1, 'Box k1 (today)'], ['box', 2, 'Box k2'], ['A', 2, 'A k2'], ['B', 2, 'B "Distance" k2'], ['C', 2, 'C "Curves" k2']];
  const diff = (a, b, x, y, w, h) => { let n = 0; for (let yy = y; yy < y + h; yy += 2) for (let xx = x; xx < x + w; xx += 2) { if (xx >= a.w || yy >= a.h || xx >= b.w || yy >= b.h) continue; const p = (yy * a.w + xx) * 4, q = (yy * b.w + xx) * 4; n += Math.abs(a.rgba[p] - b.rgba[q]) + Math.abs(a.rgba[p + 1] - b.rgba[q + 1]) + Math.abs(a.rgba[p + 2] - b.rgba[q + 2]); } return n; };
  const cells = [];
  for (const room of ROOMS) { let win = null; for (const rigid of RING ? ['walk'] : ['stairs', 'walk']) {   // 'stairs' first: its window (where the techniques differ most) is the one both sheets of the room show
    const fr = VAR.map(([tech, k]) => { const Sk = MD.refine(S, P, tech, k, { rigid, route }), sc = SC.build(Sk, room, { ...PAGE, route: MD.refineRoute(route, S.W, k), k, ...(RING && k > 1 ? { ringTech: true } : {}) }), fl = PNT.flat(sc), rm = D.prepare(D.input(sc, fl, {}));
      return { flat: PNT.frame(fl), depth: D.fx(rm, 0, 0, { ...KW }) }; });
    const ref = fr[1], dW = ref.flat.w - CW, dH = ref.flat.h - CH; let best = -1, bx = 0, by = 0;
    if (win) { [bx, by] = win; best = 0; for (let i = 2; i < 5; i++) best += diff(ref.flat, fr[i].flat, bx, by, CW, CH); } else
    for (let y = 0; y <= dH; y += 8) for (let x = 0; x <= dW; x += 8) { let n = 0; for (let i = 2; i < 5; i++) n += diff(ref.flat, fr[i].flat, x, y, CW, CH); if (n > best) { best = n; bx = x; by = y; } }
    VAR.forEach(([, , label], i) => { for (const [kind, F] of [['flat', fr[i].flat], ['depth', fr[i].depth]]) { const f = `${room}_${RING ? 'ring' : rigid}_${kind}_${i}.png`; const cropF = crop({ w: F.w, h: F.h, rgba: F.rgba }, bx, by, CW, CH, SC_); fs.writeFileSync(path.join(OUT, f), png(cropF.w, cropF.h, cropF.rgba)); cells.push({ sheet: `${room}_${RING ? 'ring' : rigid}`, row: kind, col: i, label, file: f, w: cropF.w, h: cropF.h }); } });
    win = [bx, by]; console.log(room, rigid, 'window', bx, by, 'diff score', best);
  } }
  fs.writeFileSync(path.join(OUT, 'layout.json'), JSON.stringify(cells, null, 1)); console.log(cells.length + ' cells in ' + OUT); process.exit(0);
})();
