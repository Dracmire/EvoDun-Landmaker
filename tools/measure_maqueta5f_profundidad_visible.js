/* STAGE 5, 5F maqueta, P5 "visible depth" (captures and tables, not a control): runs the A1 pass over the windows of rooms 19, 20, 24, 11, 0 and 17 of the frame of `proto_maqueta_5f_capas`, K = 2, 3, 4 at g = 1 (the pass the page runs: the KW of src/s5/depthview.js with the halo 0.4),
   poses (0, 0) and (1.5, 0), plus K = 3 with the DAC-equivalent g = 3 sqrt(2) for rooms 19, 20 and 24; dumps the raw panels (RGB + index.json) that tools/maqueta_profundidad_visible_shots.py stitches into the sheets, and writes the tables
   (per K and room: % of the painted pixels per opacity band, mean luma of the near / mid / far third at pose 0 against the flat frame, ms of one frame in Node at pose (1.5, 0)).
   `node tools/measure_maqueta5f_profundidad_visible.js OUTDIR`  ->  OUTDIR/raw/*.rgb, OUTDIR/raw/index.json, OUTDIR/tablas.md, OUTDIR/tablas.csv. Nothing of the maqueta is written. */
'use strict';
const fs = require('fs'), path = require('path'), Y = require('./maqueta_depth_checks.js');
const ROOMS = (process.env.EVO_ROOMS || '19,20,24,11,0,17').split(',').map(Number), POSES = [[0, 0], [1.5, 0]], KW = { core: 0.55, bl: [8, 24], ao: 0.8, ao_s: 10, fog: 0.5, edges: true, fast: true, light: 0.4 };   // depthview.js HYP.KW + the halo default
(async () => {
  const OUT = path.resolve(process.argv[2] || 'profundidad_visible'), RAW = path.join(OUT, 'raw'); fs.mkdirSync(RAW, { recursive: true });
  const ctx = await Y.setup(), { MD, DEP, cx } = ctx, CROP = DEP.HYP.CROP, dacG = MD.dacGain(cx.T), index = { panels: [], kw: KW, dacGain: dacG }, rows = [];
  const dump = (name, img, meta) => { const rgb = new Uint8Array(img.w * img.h * 3); for (let i = 0; i < img.w * img.h; i++) { rgb[i * 3] = img.rgba[i * 4]; rgb[i * 3 + 1] = img.rgba[i * 4 + 1]; rgb[i * 3 + 2] = img.rgba[i * 4 + 2]; } fs.writeFileSync(path.join(RAW, name + '.rgb'), Buffer.from(rgb.buffer)); index.panels.push({ name, w: img.w, h: img.h, ...meta }); };
  const luma = (r, g, b) => 0.299 * r + 0.587 * g + 0.114 * b, BANDS = [['>= 0.85', 0.85, 2], ['0.55 - 0.85', 0.55, 0.85], ['0.25 - 0.55', 0.25, 0.55], ['< 0.25', -1, 0.25]];
  for (const room of ROOMS) {
    const flatInp = MD.input(cx, room, {}), flat = MD.flatCrop(flatInp); dump(`r${room}_flat`, flat, { room, kind: 'flat' });
    // terciles of Z of the painted geometry (not the hero) of the window: the near / mid / far third, the same for every K
    const zs = []; for (let q = 0; q < flatInp.W * flatInp.H; q++) if (Number.isFinite(flatInp.prof[q]) && flatInp.ids[q] !== 7) zs.push(flatInp.prof[q]); zs.sort((a, b) => a - b); const t1 = zs[Math.floor(zs.length / 3)], t2 = zs[Math.floor(2 * zs.length / 3)];
    const thirdOf = (z) => z <= t1 ? 0 : z <= t2 ? 1 : 2, lumaThirds = (img) => { const s = [0, 0, 0], n = [0, 0, 0]; for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) { const q = (y + CROP) * flatInp.W + x + CROP, z = flatInp.prof[q]; if (!Number.isFinite(z) || flatInp.ids[q] === 7) continue; const t = thirdOf(z), o = (y * img.w + x) * 4; s[t] += luma(img.rgba[o], img.rgba[o + 1], img.rgba[o + 2]); n[t]++; } return s.map((v, i) => v / n[i]); };
    const fl = lumaThirds(flat), variants = [[2, 1], [3, 1], [4, 1]]; if ([19, 20, 24].includes(room)) variants.push([3, dacG]);
    for (const [K, g] of variants) {
      const inp = MD.input(cx, room, { gain: g }), rm = DEP.prepare(inp, { K }); let ms = null, l0 = null;
      for (const pose of POSES) { const t0 = Date.now(), fr = DEP.fx(rm, pose[0], pose[1], KW), dt = Date.now() - t0; if (pose[0] === 1.5) ms = dt; if (pose[0] === 0) l0 = lumaThirds(fr); dump(`r${room}_K${K}_g${g === 1 ? 1 : 'dac'}_p${pose[0]}`, fr, { room, kind: 'pass', K, g, pose, ms: dt, holesPct: fr.holesPct, heroPx: fr.heroPx }); }
      // % of the painted geometry pixels per opacity band (the opacity of a pixel = interpK of its Z at the keys, the darkening of the pass)
      const cnt = [0, 0, 0, 0]; let tot = 0; for (let q = 0; q < inp.W * inp.H; q++) { const z = inp.prof[q]; if (!Number.isFinite(z) || inp.ids[q] === 7) continue; const op = DEP.interpK(1 / z, rm.keys.map((k) => 1 / k).reverse(), rm.keyOp.slice().reverse()); tot++; for (let b = 0; b < 4; b++) if (op >= BANDS[b][1] && op < BANDS[b][2] || (b === 0 && op >= 0.85)) { cnt[b]++; break; } }
      rows.push({ room, K, g, band: cnt.map((c) => 100 * c / tot), luma: l0, flat: fl, ms, keys: rm.keys.map((v) => +v.toFixed(2)), window: [inp.W - 2 * CROP, inp.H - 2 * CROP], thirds: [t1, t2] });
      console.log(`room ${room} K ${K} g ${g === 1 ? 1 : g.toFixed(3)}: bands ${cnt.map((c) => (100 * c / tot).toFixed(1)).join(' / ')} %  luma near/mid/far ${l0.map((v) => v.toFixed(1)).join(' / ')} (flat ${fl.map((v) => v.toFixed(1)).join(' / ')})  ${ms} ms`);
    }
  }
  fs.writeFileSync(path.join(RAW, 'index.json'), JSON.stringify(index));
  const f1 = (v) => v.toFixed(1), md = ['| room | K | g | window | keys (Z) | % >= .85 | % .55-.85 | % .25-.55 | % < .25 | luma near | luma mid | luma far | ms (pose 1.5) |', '|---|---|---|---|---|---|---|---|---|---|---|---|---|'];
  for (const r of rows) md.push(`| ${r.room} | ${r.K} | ${r.g === 1 ? '1' : r.g.toFixed(4)} | ${r.window.join(' x ')} | ${r.keys.join(' / ')} | ${r.band.map(f1).join(' | ')} | ${r.luma.map(f1).join(' | ')} | ${r.ms} |`);
  md.push('', 'luma of the flat frame (the same pixels without the pass), near / mid / far third of the painted geometry by Z: ' + [...new Set(rows.map((r) => r.room))].map((room) => { const r = rows.find((q) => q.room === room); return `room ${room}: ${r.flat.map(f1).join(' / ')}`; }).join('; '));
  fs.writeFileSync(path.join(OUT, 'tablas.md'), md.join('\n') + '\n');
  fs.writeFileSync(path.join(OUT, 'tablas.csv'), 'room,K,g,window_w,window_h,key1,key2,key3,key4,pct_ge085,pct_055_085,pct_025_055,pct_lt025,luma_near,luma_mid,luma_far,flat_near,flat_mid,flat_far,ms_pose15\n' + rows.map((r) => [r.room, r.K, r.g === 1 ? 1 : r.g.toFixed(4), ...r.window, ...[0, 1, 2, 3].map((i) => r.keys[i] === undefined ? '' : r.keys[i]), ...r.band.map((v) => v.toFixed(2)), ...r.luma.map((v) => v.toFixed(2)), ...r.flat.map((v) => v.toFixed(2)), r.ms].join(',')).join('\n') + '\n');
})().catch((e) => { console.error(e); process.exit(2); });
