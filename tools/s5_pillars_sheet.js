/* STAGE 5 (mode 7), V10 PILLAR RULE (README 1.11): a sheet for the eye, no browser. The flat Cam 9 frame (V2 painter, the page's options: relief, talud, wall under the pillars, floor steps, treads, rails, stair length 0.5) WITHOUT the rule
   (the pillars of the mock) and WITH it, side by side per room at an integer scale; the union of the five rooms (rule off above, on below); and a spacing sweep on one room. Also prints the numbers per room: pillars and the pixel shares of the
   wall and pillar classes with and without the rule.
     node tools/s5_pillars_sheet.js <outDir> [scale] [rooms...]     (default scale 3, rooms 27 20 17 6 5; PNGs written with zlib, no dependencies; PILLAR_GAP=n sets the spacing of the "with" column, default 6)
   A check of the shape for the eye, not a measurement: the checks are in tools/test_scene25d_pillars.js. */
const fs = require('fs'), path = require('path'), zlib = require('zlib');
function png(w, h, rgba) { const raw = Buffer.alloc((w * 4 + 1) * h); for (let y = 0; y < h; y++) { raw[y * (w * 4 + 1)] = 0; Buffer.from(rgba.buffer, rgba.byteOffset + y * w * 4, w * 4).copy(raw, y * (w * 4 + 1) + 1); }
  const chunk = (t, d) => { const b = Buffer.alloc(12 + d.length); b.writeUInt32BE(d.length, 0); b.write(t, 4, 'latin1'); d.copy(b, 8); b.writeUInt32BE(zlib.crc32(b.subarray(4, 8 + d.length)) >>> 0, 8 + d.length); return b; };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]); }
// frames laid out in a row or in a column on a dark background, each scaled by K (nearest neighbour)
function sheet(fr, K, vertical, GAP) {
  const w = Math.max(...fr.map((f) => f.w)), h = Math.max(...fr.map((f) => f.h)), n = fr.length;
  const W = (vertical ? w : w * n + GAP * (n - 1)) * K, H = (vertical ? h * n + GAP * (n - 1) : h) * K, img = new Uint8ClampedArray(W * H * 4);
  for (let i = 0; i < W * H; i++) { img[i * 4] = 40; img[i * 4 + 1] = 40; img[i * 4 + 2] = 46; img[i * 4 + 3] = 255; }
  fr.forEach((f, s) => { const ox = vertical ? 0 : s * (w + GAP) * K, oy = vertical ? s * (h + GAP) * K : 0;
    for (let y = 0; y < f.h * K; y++) for (let x = 0; x < f.w * K; x++) { const o = ((oy + y) * W + ox + x) * 4, q = (((y / K) | 0) * f.w + ((x / K) | 0)) * 4; img[o] = f.rgba[q]; img[o + 1] = f.rgba[q + 1]; img[o + 2] = f.rgba[q + 2]; img[o + 3] = 255; } });
  return { W, H, buf: png(W, H, img) };
}
(async () => {
  const out = process.argv[2]; if (!out) { console.error('usage: s5_pillars_sheet.js <outDir> [scale] [rooms...]'); process.exit(2); } fs.mkdirSync(out, { recursive: true });
  const K = Number(process.argv[3]) || 3, ids = process.argv.slice(4).map(Number), rooms = ids.length ? ids : [27, 20, 17, 6, 5], GAPV = process.env.PILLAR_GAP !== undefined ? Number(process.env.PILLAR_GAP) : 6;
  const fx = await require('./s5_fixture.js').setup(['s5/paint']), { E, S, terH, route, IDS } = fx;
  // the options of the page (st.s5r, st.s5t at their defaults)
  const base = { terH, ps: 2, route, stairLen: 0.5, relief: true, treads: true, treadsN: 3, rails: true, railW: 3, talud: true, taludPillar: 0.7, taludWall: 1, taludOverlap: true, taludSub: true, taludSubK: 1 };
  const build = (room, gap) => E.s5.scene.build(S, room, { ...base, ...(gap === null ? {} : { pillarRule: true, pillarGap: gap }) });
  const share = (sc) => { const fl = E.s5.paint.flat(sc), c = {}; let tot = 0; for (let p = 0; p < fl.cls.length; p++) if (fl.face[p]) { c[fl.cls[p]] = (c[fl.cls[p]] || 0) + 1; tot++; } return { wall: (c[4] || 0) / tot, pillar: (c[5] || 0) / tot, tot }; };
  const frame = (sc) => E.s5.paint.frame(E.s5.paint.flat(sc));
  const row = (label, a, b) => console.log(`${label.padEnd(10)} pillars ${String(a.sc.pillars.length).padStart(4)} -> ${String(b.sc.pillars.length).padStart(4)}  (candidates ${b.sc.pillarRule.candidates}, dropped ${b.sc.pillarRule.dropped})   walls ${(100 * a.sh.wall).toFixed(1)} % -> ${(100 * b.sh.wall).toFixed(1)} %   pillars ${(100 * a.sh.pillar).toFixed(1)} % -> ${(100 * b.sh.pillar).toFixed(1)} %   floor ${a.sc.walkableTiles}/${b.sc.walkableTiles}`);
  console.log(`rule: gap ${GAPV} cells, edge to edge; pixel shares are of the painted pixels of the flat frame`);
  for (const id of rooms) {
    const a = build(id, null), b = build(id, GAPV), A = { sc: a, sh: share(a) }, B = { sc: b, sh: share(b) }; row('room ' + id, A, B);
    const s = sheet([frame(a), frame(b)], K, false, 6); const file = path.join(out, `pillars_room${id}.png`); fs.writeFileSync(file, s.buf); console.log('  ', file, `${s.W}x${s.H}`);
  }
  { const a = build(IDS, null), b = build(IDS, GAPV), A = { sc: a, sh: share(a) }, B = { sc: b, sh: share(b) }; row('union', A, B);
    const s = sheet([frame(a), frame(b)], 1, true, 6); const file = path.join(out, 'pillars_union.png'); fs.writeFileSync(file, s.buf); console.log('  ', file, `${s.W}x${s.H}`); }
  { const id = rooms.includes(17) ? 17 : rooms[0], sw = [null, 4, 6, 10], scs = sw.map((g) => build(id, g)); console.log(`sweep room ${id}: spacing off/4/6/10 -> pillars ${scs.map((s) => s.pillars.length).join(' / ')}`);
    const s = sheet(scs.map(frame), 2, false, 6); const file = path.join(out, `pillars_sweep_room${id}.png`); fs.writeFileSync(file, s.buf); console.log('  ', file, `${s.W}x${s.H}`); }
})();
