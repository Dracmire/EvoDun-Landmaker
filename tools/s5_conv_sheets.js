/* STAGE 5 (mode 7), V14 X3: the sheets and the measures of the three conversion rows (no browser; the PNG are written with zlib, no dependencies; the pictures are third-party free: the scene of this repo only).
     node tools/s5_conv_sheets.js <outDir>
   Sheet 1  rooms 27, 20, 17, 6, 5 in three columns c | fondo | piso, the flat paint with the effects of the row c OFF in the three (like for like), 1/2 scale;
   Sheet 2  the union of the five rooms, three rows c / fondo / piso, 1/2 scale;
   Sheet 3  crops 4x of a wall, a stair and a pillar of room 17, three rows c / fondo / piso (columns: wall, stair, pillar);
   Sheet 4  the depth pass (fast mode of the page) of rooms 17 and 6, poses base and der, three rows; and, for the new rows, w(a) (the unit kernel of the camera) | w(b) (the depth of the row c, the diagnostic `convWGrad`) on the same pose;
   Measures (printed): hidden floor per room and union per row, pixels per face of room 17, the depth pass seconds of room 6 per row (exact and fast). Informative: nothing is judged here. */
const fs = require('fs'), path = require('path'), zlib = require('zlib');
(async () => {
  const out = process.argv[2]; if (!out) { console.error('usage: s5_conv_sheets.js <outDir>'); process.exit(2); } fs.mkdirSync(out, { recursive: true });
  const fx = await require('./s5_fixture.js').setup(['s5/paint', 's5/depth']), { E, S, terH, route, IDS } = fx, SC = E.s5.scene, PNT = E.s5.paint, D = E.s5.depth;
  const BG = [26, 22, 38], ROWS = ['c', 'fondo', 'piso'];
  const png = (w, h, rgb) => { const raw = Buffer.alloc((w * 3 + 1) * h); for (let y = 0; y < h; y++) { raw[y * (w * 3 + 1)] = 0; rgb.copy(raw, y * (w * 3 + 1) + 1, y * w * 3, (y + 1) * w * 3); }
    const chunk = (t, d) => { const b = Buffer.alloc(12 + d.length); b.writeUInt32BE(d.length, 0); b.write(t, 4, 'latin1'); d.copy(b, 8); b.writeUInt32BE(zlib.crc32(b.subarray(4, 8 + d.length)) >>> 0, 8 + d.length); return b; };
    const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
    return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]); };
  const img = (w, h, f) => ({ w, h, d: f }); // d: Buffer RGB w*h*3
  const FLAT = { relief: true, talud: false, taludOverlap: false, taludSub: false, plates: false, rails: false, treads: false, stairFit: true, direct: true, pillarRule: true, roomTint: true, roomTintK: 0.4 };   // the effects of the row c OFF in all three
  const build = (id, row, extra) => SC.build(S, id === 'union' ? IDS : id, { terH, ps: 2, route, ...FLAT, ...(row !== 'c' ? { conv: row } : {}), ...(extra || {}) });
  const picture = (sc) => { const fl = PNT.flat(sc), { Wp, Hp } = fl; const d = Buffer.alloc(Wp * Hp * 3); for (let p = 0; p < Wp * Hp; p++) { const o = p * 3; if (fl.face[p]) { d[o] = Math.max(0, Math.min(255, fl.rgb[o])); d[o + 1] = Math.max(0, Math.min(255, fl.rgb[o + 1])); d[o + 2] = Math.max(0, Math.min(255, fl.rgb[o + 2])); } else { d[o] = BG[0]; d[o + 1] = BG[1]; d[o + 2] = BG[2]; } } return { w: Wp, h: Hp, d, fl }; };
  const bbox = (im, face) => { let r0 = im.h, r1 = -1, c0 = im.w, c1 = -1; for (let r = 0; r < im.h; r++) for (let c = 0; c < im.w; c++) if (face[r * im.w + c]) { if (r < r0) r0 = r; if (r > r1) r1 = r; if (c < c0) c0 = c; if (c > c1) c1 = c; } return [c0, r0, c1 + 1, r1 + 1]; };
  const crop = (im, x0, y0, x1, y1) => { const w = x1 - x0, h = y1 - y0, d = Buffer.alloc(w * h * 3); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const sx = x0 + x, sy = y0 + y, o = (y * w + x) * 3; if (sx >= 0 && sy >= 0 && sx < im.w && sy < im.h) { const q = (sy * im.w + sx) * 3; d[o] = im.d[q]; d[o + 1] = im.d[q + 1]; d[o + 2] = im.d[q + 2]; } else { d[o] = BG[0]; d[o + 1] = BG[1]; d[o + 2] = BG[2]; } } return { w, h, d }; };
  const half = (im) => { const w = im.w >> 1, h = im.h >> 1, d = Buffer.alloc(w * h * 3); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let k = 0; k < 3; k++) { let s = 0; for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) s += im.d[((2 * y + j) * im.w + 2 * x + i) * 3 + k]; d[(y * w + x) * 3 + k] = Math.round(s / 4); } return { w, h, d }; };
  const up = (im, K) => { const w = im.w * K, h = im.h * K, d = Buffer.alloc(w * h * 3); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const q = (((y / K) | 0) * im.w + ((x / K) | 0)) * 3, o = (y * w + x) * 3; d[o] = im.d[q]; d[o + 1] = im.d[q + 1]; d[o + 2] = im.d[q + 2]; } return { w, h, d }; };
  const sheet = (grid, name, gap = 6) => { const nr = grid.length, nc = Math.max(...grid.map((r) => r.length)), cw = Array(nc).fill(0), rh = Array(nr).fill(0); grid.forEach((r, i) => r.forEach((im, j) => { cw[j] = Math.max(cw[j], im.w); rh[i] = Math.max(rh[i], im.h); }));
    const W = cw.reduce((a, b) => a + b, 0) + gap * (nc + 1), Hh = rh.reduce((a, b) => a + b, 0) + gap * (nr + 1), d = Buffer.alloc(W * Hh * 3); for (let p = 0; p < W * Hh; p++) { d[p * 3] = 60; d[p * 3 + 1] = 60; d[p * 3 + 2] = 70; }
    let y0 = gap; grid.forEach((r, i) => { let x0 = gap; r.forEach((im, j) => { for (let y = 0; y < im.h; y++) im.d.copy(d, ((y0 + y) * W + x0) * 3, y * im.w * 3, (y + 1) * im.w * 3); x0 += cw[j] + gap; }); y0 += rh[i] + gap; });
    const file = path.join(out, name); fs.writeFileSync(file, png(W, Hh, d)); console.log(`SHEET ${file} ${W}x${Hh} ${(fs.statSync(file).size / 1024).toFixed(0)} KB`); };
  const room = (id, row) => { const sc = build(id, row), p = picture(sc); const [x0, y0, x1, y1] = bbox(p, p.fl.face); return { sc, p, c: crop(p, x0 - 4, y0 - 4, x1 + 4, y1 + 4) }; };
  // ---- measures
  console.log('MEASURE hidden floor (E.s5 scene.visibility: walkable tiles; mean visible share; below 50 %; fully hidden), row c | fondo | piso');
  for (const id of [...IDS, 'union']) console.log('  ' + (id === 'union' ? 'union' : 'room ' + id).padEnd(9) + ROWS.map((r) => { const v = build(id, r).visibility; return `${r}: ${v.tiles} tiles, mean ${(100 * v.mean).toFixed(1)} %, <50 % ${v.below50}, hidden ${v.fullyHidden} (${(100 * v.fullyHidden / v.tiles).toFixed(1)} %)`; }).join(' | '));
  console.log('MEASURE ring tiles by class (low rail / wall / pillars) and tiles whose class or wall height differs from the row c, per row (floor and route tiles that change: must be 0):');
  for (const id of [...IDS, 'union']) { const S0 = build(id, 'c'); console.log('  ' + (id === 'union' ? 'union' : 'room ' + id).padEnd(9) + ROWS.map((r) => { const s = build(id, r); let rail = 0, wall = 0, chg = 0, fl = 0; const rt = new Set(((s.pauta && s.pauta.route) || []).map(([x, y]) => y * s.Wc + x)); let rt0 = 0;
    for (let i = 0; i < s.CL.length; i++) { if (s.CL[i] === 4) { if (s.HT[i] - s.BASE[i] < (E.s5.scene.HYP.RAIL_H + E.s5.scene.HYP.WALL_H) / 2) rail++; else wall++; } if (s.CL[i] !== S0.CL[i] || (s.CL[i] === 4 && s.HT[i] !== S0.HT[i])) { chg++; if (s.walk[i] || S0.walk[i]) fl++; if (rt.has(i)) rt0++; } }
    return `${r}: rail ${rail} wall ${wall} pillars ${(s.pillars || []).length}, changed vs c ${chg} (floor ${fl}, route ${rt0})`; }).join(' | ')); }
  console.log('MEASURE pixels per face of room 17 (top / front / side):'); for (const r of ROWS) { const fl = PNT.flat(build(17, r)); console.log(`  ${r}: ${fl.faceTop} / ${fl.faceFront} / ${fl.faceSide || 0}`); }
  // ---- sheets 1, 2
  { const g = []; for (const id of IDS) g.push(ROWS.map((r) => half(room(id, r).c))); sheet(g, 'sheet1_rooms_c_fondo_piso.png'); }
  { const g = ROWS.map((r) => [half(room('union', r).c)]); sheet(g, 'sheet2_union_c_fondo_piso.png'); }
  // ---- sheet 3: crops of a wall, a stair and a pillar of room 17
  { const g = [], R = {}; for (const r of ROWS) R[r] = room(17, r); const sc0 = R.c.sc, T = (sc, x, y) => PNT.tilePx(sc, x, y);
    const wall = (() => { let best = null, bd = 1e9; const cx = sc0.Wc / 2, cy = sc0.Hc / 2; for (let i = 0; i < sc0.CL.length; i++) if (sc0.CL[i] === 4 && !Number.isNaN(sc0.HT[i]) && sc0.walk[i - sc0.Wc] ) { const x = i % sc0.Wc, y = (i / sc0.Wc) | 0, d = Math.hypot(x - cx, y - cy); if (d < bd) { bd = d; best = [x, y]; } } return best; })();
    const stair = sc0.connectors[0].footprint[Math.floor(sc0.connectors[0].footprint.length / 2)], pil = sc0.pillars[Math.floor(sc0.pillars.length / 2)], pt = [pil.x + 1, pil.y + 1];
    console.log('CROPS room 17 wall tile', wall, 'stair tile', stair, 'pillar', pt);
    for (const r of ROWS) { const row = []; for (const spot of [wall, stair, pt]) { const sc = R[r].sc, b = T(sc, spot[0], spot[1]); row.push(up(crop(R[r].p, Math.round(b[0]) - 24, Math.round(b[1]) - 32, Math.round(b[0]) + 24, Math.round(b[1]) + 16), 4)); } g.push(row); } sheet(g, 'sheet3_crops_wall_stair_pillar.png'); }
  // ---- sheet 4: the depth pass
  const KW = { light: 0.4, core: 0.55, bl: [8, 24], ao: 0.8, ao_s: 10, fog: 0.5, edges: true }, POSES = { base: [0, 0], der: [1, 0] };
  const frame = (id, row, pose, extra, fast) => { const sc = build(id, row, extra), fl = PNT.flat(sc), inp = D.input(sc, fl), rm = D.prepare(inp), t0 = process.hrtime.bigint(), fr = D.fx(rm, POSES[pose][0], POSES[pose][1], fast ? { ...KW, fast: true } : KW), ms = Number(process.hrtime.bigint() - t0) / 1e6; const d = Buffer.alloc(fr.w * fr.h * 3); for (let p = 0; p < fr.w * fr.h; p++) { d[p * 3] = fr.rgba[p * 4]; d[p * 3 + 1] = fr.rgba[p * 4 + 1]; d[p * 3 + 2] = fr.rgba[p * 4 + 2]; } return { w: fr.w, h: fr.h, d, ms }; };
  { const g = []; for (const id of [17, 6]) for (const r of ROWS) g.push(['base', 'der'].map((pose) => half(frame(id, r, pose, {}, true)))); sheet(g, 'sheet4a_depth_rooms17_6_poses.png'); }
  { const g = []; for (const id of [17, 6]) for (const r of ['fondo', 'piso']) g.push(['base', 'der'].flatMap((pose) => [half(frame(id, r, pose, {}, true)), half(frame(id, r, pose, { convWGrad: 'c' }, true))])); sheet(g, 'sheet4b_depth_w_a_vs_w_b.png'); }
  // ---- depth seconds of room 6
  console.log('MEASURE depth pass of room 6 (this machine, one thread; input + prepare + one frame; today in the row c 1.4-1.6 s exact):');
  for (const r of ROWS) { const t = []; for (const [fast, name] of [[false, 'exact'], [true, 'fast']]) { const sc = build(6, r), fl = PNT.flat(sc), t0 = process.hrtime.bigint(), inp = D.input(sc, fl), rm = D.prepare(inp), fr = D.fx(rm, 0, 0, fast ? { ...KW, fast: true } : KW); t.push(`${name} ${(Number(process.hrtime.bigint() - t0) / 1e9).toFixed(2)} s (${fr.w}x${fr.h})`); } console.log(`  ${r}: ${t.join(', ')}`); }
  fx.done();
})().catch((e) => { console.error(e); process.exit(1); });
