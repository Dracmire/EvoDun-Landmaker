/* STAGE 5 (mode 7), TALUD (README 1.8): a sheet for the eye, no browser: for each room the flat Cam 9 frame (V2 painter, V6 relief on, the way the page draws it) WITHOUT and WITH the talud side by side, at an integer scale.
     node tools/s5_talud_sheet.js <outDir> [scale] [rooms...]     (default scale 3, rooms 27 20 17 6 5; PNGs written with zlib, no dependencies; TALUD_WALL=n overrides E.s5.scene.TALUD.WALL; TALUD_OVERLAP=1 renders two columns, the V7 talud and the same with the continuous wall under the pillars (V7.1; TALUD_WALLK=n sets taludWall); TALUD_SUB=1 renders two columns, V7.1 and the same with the lean of the floor steps (V7.2); TALUD_TREADS=1 renders two columns, V7.2 and the same with the stair treads (V7.3a); TALUD_RAILS=1 renders two columns, V7.3a and the same with the stair rails (V7.3b); TALUD_STAIRLEN=f renders two columns, the DAC stair length (1) and the same with stairLen f (V7.6); TALUD_V74=1 renders two columns, everything at the defaults and the same with the three V7.4 sliders raised (floor steps 2, rail width 4, treads 5); TALUD_PILLAR=a,b,c renders the talud once per PILLAR_BASE value, columns: off | a | b | c)
   A check of the shape for the eye, not a measurement: the numbers are in tools/test_scene25d_talud.js. */
const fs = require('fs'), path = require('path'), zlib = require('zlib');
function png(w, h, rgba) { const raw = Buffer.alloc((w * 4 + 1) * h); for (let y = 0; y < h; y++) { raw[y * (w * 4 + 1)] = 0; Buffer.from(rgba.buffer, rgba.byteOffset + y * w * 4, w * 4).copy(raw, y * (w * 4 + 1) + 1); }
  const chunk = (t, d) => { const b = Buffer.alloc(12 + d.length); b.writeUInt32BE(d.length, 0); b.write(t, 4, 'latin1'); d.copy(b, 8); b.writeUInt32BE(zlib.crc32(b.subarray(4, 8 + d.length)) >>> 0, 8 + d.length); return b; };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]); }
(async () => {
  const out = process.argv[2]; if (!out) { console.error('usage: s5_talud_sheet.js <outDir> [scale] [rooms...]'); process.exit(2); } fs.mkdirSync(out, { recursive: true });
  const K = Number(process.argv[3]) || 3, ids = process.argv.slice(4).map(Number), rooms = ids.length ? ids : [27, 20, 17, 6, 5];
  const fx = await require('./s5_fixture.js').setup(['s5/paint']), { E, S, terH, route } = fx, GAP = 6;
  const PIL = (process.env.TALUD_PILLAR || '').split(',').filter(Boolean).map(Number);
  if (process.env.TALUD_WALL) E.s5.scene.TALUD.WALL = Number(process.env.TALUD_WALL);   // to try "talud 1" / "talud 2" by eye: TALUD_WALL=1 node tools/s5_talud_sheet.js ...
  for (const id of rooms) {
    const frame = (talud, overlap, sub, treads, rails, extra) => { const sc = E.s5.scene.build(S, id, { terH, ps: 2, route, relief: true, talud, ...(treads ? { treads: true } : {}), ...(rails ? { rails: true } : {}), ...(extra || {}), ...(overlap ? { taludOverlap: true } : {}), ...(sub ? { taludSub: true } : {}), ...(process.env.TALUD_WALLK ? { taludWall: Number(process.env.TALUD_WALLK) } : {}) }); return E.s5.paint.frame(E.s5.paint.flat(sc)); };
    const fr = process.env.TALUD_STAIRLEN ? [frame(true, true, true, true, true), frame(true, true, true, true, true, { stairLen: Number(process.env.TALUD_STAIRLEN) })]   // V7.6: the DAC length | the shortened stairs
      : process.env.TALUD_V74 ? [frame(true, true, true, true, true), frame(true, true, true, true, true, { taludSubK: 2, railW: 4, treadsN: 5 })]   // V7.4: the defaults | the three sliders raised
      : process.env.TALUD_RAILS ? [frame(true, true, true, true, false), frame(true, true, true, true, true)]   // V7.3b: V7.3a (treads) | the same with the stair rails
      : process.env.TALUD_TREADS ? [frame(true, true, true, false), frame(true, true, true, true)]   // V7.3: V7.2 (the stair as one tinted slope) | the same with the treads
      : process.env.TALUD_SUB ? [frame(true, true, false), frame(true, true, true)]   // V7.2: V7.1 (flat floor steps) | the same with the lean of the floor steps
      : process.env.TALUD_OVERLAP ? [frame(true, false), frame(true, true)]   // V7.1: the V7 talud (notches beside the pillars) | the same with the continuous wall under the pillars
      : [frame(false)].concat(PIL.length ? PIL.map((v) => { E.s5.scene.TALUD.PILLAR_BASE = v; return frame(true); }) : [frame(true)]);
    const w = fr[0].w, h = Math.max(...fr.map((f) => f.h)), W = (w * fr.length + GAP * (fr.length - 1)) * K, H = h * K, img = new Uint8ClampedArray(W * H * 4);
    for (let i = 0; i < W * H; i++) { img[i * 4] = 40; img[i * 4 + 1] = 40; img[i * 4 + 2] = 46; img[i * 4 + 3] = 255; }
    fr.forEach((f, s) => { for (let y = 0; y < f.h * K; y++) for (let x = 0; x < f.w * K; x++) { const o = (y * W + s * (w + GAP) * K + x) * 4, q = (((y / K) | 0) * f.w + ((x / K) | 0)) * 4; img[o] = f.rgba[q]; img[o + 1] = f.rgba[q + 1]; img[o + 2] = f.rgba[q + 2]; } });
    const file = path.join(out, `talud_room${id}.png`); fs.writeFileSync(file, png(W, H, img)); console.log(file, `${W}x${H}`);
  }
})();
