/* STAGE 5 (mode 7), V16: the three sheets of the round (informative; nothing here is judged). The Node side renders the cells (the scene and the depth pass run in Node, no browser) and writes them as PNG + layout.json; tools/s5_v16_sheets.py puts the labels on and glues them.
     NODE_PATH=$(npm root -g) node tools/s5_v16_sheets.js --out <dir> [--sheet 1|2|3|all]
   Sheet 1 (halo): rooms 17 and 6, fondo / piso, an off-centre pose (1, 0), 4x crops of the window with the most halo pixels (halo 0.4 against 0), halo -1, -0.5, -0.2, 0, 0.2, 0.4, 1.
   Sheet 2 (the four controls): room 17, fondo / piso (one file each), a row per control: hero 1.5 / 2 / 3 / 4 (Measures in H, the terrace follows), terrace 1.5 / 2 / 3 / 4 H, sub-terrace 0.05 / 0.12 / 0.22 of the terrace (the DAC cap), exaggeration 1 / 1.5 / 2 / 3; depth frames at the base pose, page KW.
   Sheet 3 (dressing): room 17 fondo / piso, 4x crops off | on of the highest cliff, a middle wall and a pillar of the room. */
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const argv = process.argv.slice(2), arg = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : d; };
const OUT = path.resolve(arg('out', '/tmp/v16sheets')), WHICH = arg('sheet', 'all'), H = require('./s5_v16_hashes.js');
const crcT = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc = (b) => { let c = 0xffffffff; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]), cr = Buffer.alloc(4); cr.writeUInt32BE(crc(td)); return Buffer.concat([len, td, cr]); };
const png = (w, h, rgba) => { const raw = Buffer.alloc((w * 4 + 1) * h); for (let y = 0; y < h; y++) { raw[y * (w * 4 + 1)] = 0; Buffer.from(rgba.buffer, rgba.byteOffset + y * w * 4, w * 4).copy(raw, y * (w * 4 + 1) + 1); }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6; return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]); };
const crop = (F, x, y, w, h, s) => { const W = w * s, Hh = h * s, o = new Uint8ClampedArray(W * Hh * 4); for (let yy = 0; yy < Hh; yy++) for (let xx = 0; xx < W; xx++) { const sx = Math.min(F.w - 1, Math.max(0, x + (xx / s | 0))), sy = Math.min(F.h - 1, Math.max(0, y + (yy / s | 0))), a = (sy * F.w + sx) * 4, b = (yy * W + xx) * 4; o[b] = F.rgba[a]; o[b + 1] = F.rgba[a + 1]; o[b + 2] = F.rgba[a + 2]; o[b + 3] = 255; } return { w: W, h: Hh, rgba: o }; };
const cells = []; const put = (sheet, row, col, label, F) => { const f = `${sheet}_${cells.length}.png`; fs.writeFileSync(path.join(OUT, f), png(F.w, F.h, F.rgba)); cells.push({ sheet, row, col, label, file: f, w: F.w, h: F.h }); };
const KW = H.KW;
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const fx = await require('./s5_fixture.js').setup(['s5/paint', 's5/depth']), { E, S, terH, route, IDS } = fx, SC = E.s5.scene, PNT = E.s5.paint, D = E.s5.depth;
  const O = (extra) => ({ terH, subH: +(0.22 * terH).toFixed(4), ps: 2, route, ...H.BASE, ...H.FXO, direct: true, ...(extra || {}) });
  const depthFrame = (sc, kw, tx, ty, input) => D.fx(D.prepare(D.input(sc, PNT.flat(sc), input || {})), tx || 0, ty || 0, { ...KW, fast: false, ...(kw || {}) });
  if (WHICH === 'all' || WHICH === '1') {
    const HAL = [-1, -0.5, -0.2, 0, 0.2, 0.4, 1];
    for (const room of [17, 6]) for (const row of ['fondo', 'piso']) { const sc = SC.build(S, room, O({ conv: row })), rm = D.prepare(D.input(sc, PNT.flat(sc), {})), fr = (l) => D.fx(rm, 1, 0, { ...KW, fast: false, light: l }), F = {}; for (const l of HAL) F[l] = fr(l);
      const a = F[0.4], b = F[0], WW = 64, WH = 48; let best = -1, bx = 0, by = 0; const mx = Math.round(0.08 * a.w), my = Math.round(0.08 * a.h), tot = (WH / 2) * (WW / 2);   // INTERIOR windows only (the parallax always leaves a strip of void at the border of the frame); a pixel counts as halo when halo 0.4 and 0 differ by more than 20 (sum of |dR|+|dG|+|dB|), and the window must be at least a third scene (not the dark background of the frame): the part of the frame the control changes next to real terrain
      for (let y = my; y + WH <= a.h - my; y += 8) for (let x = mx; x + WW <= a.w - mx; x += 8) { let n = 0, sc3 = 0; for (let yy = y; yy < y + WH; yy += 2) for (let xx = x; xx < x + WW; xx += 2) { const i = (yy * a.w + xx) * 4; if (Math.abs(a.rgba[i] - b.rgba[i]) + Math.abs(a.rgba[i + 1] - b.rgba[i + 1]) + Math.abs(a.rgba[i + 2] - b.rgba[i + 2]) > 20) n++; if (b.rgba[i] + b.rgba[i + 1] + b.rgba[i + 2] > 140) sc3++; } if (sc3 >= tot / 3 && n > best) { best = n; bx = x; by = y; } }
      HAL.forEach((l, k) => put('1', `room ${room} ${row}, pose (1, 0), window (${bx}, ${by}) ${WW}x${WH} at 4x`, k, 'halo ' + l, crop(F[l], bx, by, WW, WH, 4)));
      console.log(`sheet 1 room ${room} ${row}: frame ${a.w}x${a.h}, window (${bx}, ${by}), ${best} of ${tot} sampled pixels change by more than 20`); } }
  if (WHICH === 'all' || WHICH === '2') {
    const ROWS = [['hero (tilesPerH, the terrace follows)', [1.5, 2, 3, 4], 'tp'], ['terrace H', [1.5, 2, 3, 4], 'ter'], ['sub-terrace share', [0.05, 0.12, 0.22], 'sub'], ['vertical exaggeration', [1, 1.5, 2, 3], 'ex']];
    const cache = {}; const fxOf = async (terH2, subH2) => { const k = terH2 + '|' + subH2; if (!cache[k]) cache[k] = await require('./s5_fixture.js').setup(['s5/paint', 's5/depth'], { terH: terH2, subH: subH2 }); return cache[k]; };
    for (const row of ['fondo', 'piso']) for (const [name, vals, kind] of ROWS) { let c = 0; for (const v of vals) { let tH = 4, sF = 0.22, ex = 1, hs = 1, lab;
        if (kind === 'tp') { tH = 2 * v; hs = v / 2; lab = `tilesPerH ${v} (terH ${tH})`; } else if (kind === 'ter') { tH = 2 * v; lab = `${v} H (terH ${tH})`; } else if (kind === 'sub') { sF = v; lab = `${v} x terH`; } else { ex = v; lab = `x${v}`; }
        const subH = +(sF * tH).toFixed(4), f2 = await fxOf(tH, subH), sc = f2.E.s5.scene.build(f2.S, 17, { terH: tH, subH, ps: 2, route: f2.route, ...H.BASE, ...H.FXO, direct: true, conv: row, ...(ex !== 1 ? { exag: ex } : {}) }), D2 = f2.E.s5.depth, fl = f2.E.s5.paint.flat(sc);
        const F = D2.fx(D2.prepare(D2.input(sc, fl, hs !== 1 ? { heroScale: hs } : {})), 0, 0, { ...KW, fast: true }); put('2_' + row, name, c++, lab, F); console.log(`sheet 2 ${row} ${name} ${lab}: ${F.w}x${F.h}`); } } }
  if (WHICH === 'all' || WHICH === '3') {
    for (const row of ['fondo', 'piso']) { const off = SC.build(S, 17, O({ conv: row })), on = SC.build(S, 17, O({ conv: row, dress: true })), fo = PNT.frame(PNT.flat(off)), fn = PNT.frame(PNT.flat(on)), items = on.dressInfo.items.filter((it) => it.k === 'lip' && it.kind === 'S'), Wc = on.Wc;
      const jump = (it) => it.wh - on.HT[(it.cy + 1) * Wc + it.cx], vis = items.filter((it) => { const [px, py] = PNT.tilePx(on, it.cx, it.cy); const x = Math.round(px), y = Math.round(py + 0), q = y * on.paint.Wp + x; return x >= 0 && y >= 0 && x < on.paint.Wp && y < on.paint.Hp; }).sort((a, b) => jump(b) - jump(a));
      const cliff = vis[0], wall = vis[Math.floor(vis.length / 2)], pil = on.pillars[Math.floor(on.pillars.length / 2)];
      const targets = [['highest cliff (jump ' + (jump(cliff) / (on.terH * on.hyp.KSC)).toFixed(2) + ' terH)', PNT.tilePx(on, cliff.cx, cliff.cy + 1)], ['a middle wall', PNT.tilePx(on, wall.cx, wall.cy + 1)], ['a pillar', PNT.tilePx(on, pil.x + 1, pil.y + 1)]]; let c = 0;
      for (const [lab, [px, py]] of targets) { const WW = 56, WH = 42, x = Math.round(px - fo.box[2] - WW / 2), y = Math.round(py - fo.box[0] - WH / 2); put('3_' + row, lab, c++, 'off', crop(fo, x, y, WW, WH, 4)); put('3_' + row, lab, c++, 'on', crop(fn, x, y, WW, WH, 4)); }
      console.log(`sheet 3 ${row}: ${items.length} south lips, cliff at (${cliff.cx}, ${cliff.cy}), wall (${wall.cx}, ${wall.cy}), pillar (${pil.x}, ${pil.y})`); } }
  fs.writeFileSync(path.join(OUT, 'layout.json'), JSON.stringify(cells, null, 1)); console.log(cells.length + ' cells in ' + OUT); process.exit(0);
})();
