/* STAGE 5, 5F maqueta, P5b "no silhouette outline" (captures and tables, not a control): the A1 pass over the windows of rooms 20 and 24 of the frame of `proto_maqueta_5f_capas` (K = 3, g = 1, halo 0.4 as the page runs it) at poses (0, 0) and (1.5, 0)
   with the edge-line strength edgeK = 1 (today: the lines of P5) | 0.5 | 0 (no lines), next to the flat frame; and the "Floor still" view of room 20 (the projection layer of V17b over the maqueta, halo -0.5 / 0 / +0.5) next to the parallax pass at three pointer poses.
   Dumps raw RGB panels + index.json (stitched by tools/maqueta_bordes_shots.py) and writes tablas.md: darkened pixels (luma below the flat frame by more than 10) per room, pose and edgeK, with the share that sits on a contour of the geometry (a pixel whose 4-neighbourhood changes id / face / z by a jump), and the floor-still checks.
   `node tools/measure_maqueta5f_bordes.js OUTDIR`  ->  OUTDIR/raw/*.rgb, OUTDIR/raw/index.json, OUTDIR/tablas.md. Nothing of the maqueta is written. */
'use strict';
const fs = require('fs'), path = require('path'), Y = require('./maqueta_depth_checks.js');
const ROOMS = [20, 24], POSES = [[0, 0], [1.5, 0]], EK = [1, 0.5, 0], KW = { core: 0.55, bl: [8, 24], ao: 0.8, ao_s: 10, fog: 0.5, edges: true, fast: true, light: 0.4 };
(async () => {
  const OUT = path.resolve(process.argv[2] || 'bordes_p5b'), RAW = path.join(OUT, 'raw'); fs.mkdirSync(RAW, { recursive: true });
  const ctx = await Y.setup(), { E, MD, DEP, cx } = ctx, PR = E.s5.project, CROP = DEP.HYP.CROP, index = { panels: [], kw: KW }, rows = [], still = [];
  const dump = (name, img, meta) => { const n = img.w * img.h, rgb = new Uint8Array(n * 3); for (let i = 0; i < n; i++) { rgb[i * 3] = img.rgba[i * 4]; rgb[i * 3 + 1] = img.rgba[i * 4 + 1]; rgb[i * 3 + 2] = img.rgba[i * 4 + 2]; } fs.writeFileSync(path.join(RAW, name + '.rgb'), Buffer.from(rgb.buffer)); index.panels.push({ name, w: img.w, h: img.h, ...meta }); };
  const luma = (a, o) => 0.299 * a[o] + 0.587 * a[o + 1] + 0.114 * a[o + 2];
  for (const room of ROOMS) {
    const inp = MD.input(cx, room, { gain: 1 }), flatInp = MD.input(cx, room, {}), flat = MD.flatCrop(flatInp), rm = DEP.prepare(inp, { K: 3 }), W = inp.W, w = flat.w, h = flat.h;
    dump(`r${room}_flat`, flat, { room, kind: 'flat' });
    // painted pixels of the window that are not the hero, and the contour pixels of the geometry (a neighbour with another id or a Z jump > 1.5 cell)
    const L0 = {}, painted = new Uint8Array(w * h), contour = new Uint8Array(w * h); let hx = 0, hy = 0, hn = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const q = (y + CROP) * W + x + CROP, z = inp.prof[q]; if (inp.ids[q] === 7) { hx += x; hy += y; hn++; } if (!Number.isFinite(z) || inp.ids[q] === 7) continue; painted[y * w + x] = 1;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x2 = x + dx, y2 = y + dy; if (x2 < 0 || y2 < 0 || x2 >= w || y2 >= h) continue; const q2 = (y2 + CROP) * W + x2 + CROP, z2 = inp.prof[q2]; if (!Number.isFinite(z2) || inp.ids[q2] !== inp.ids[q] || Math.abs(z2 - z) > 1.5) { contour[y * w + x] = 1; break; } } }
    const heroC = hn ? [Math.round(hx / hn), Math.round(hy / hn)] : [w >> 1, h >> 1];
    for (const pose of POSES) for (const ek of EK) {
      const t0 = Date.now(), fr = DEP.fx(rm, pose[0], pose[1], Object.assign({}, KW, { edgeK: ek })), ms = Date.now() - t0; dump(`r${room}_e${ek}_p${pose[0]}`, fr, { room, kind: 'pass', ek, pose, ms });
      if (pose[0] === 0) L0[ek] = fr;
      if (pose[0] === 0) { let tot = 0, dark = 0, darkC = 0, big = 0, worst = 0, wp = 0; for (let q = 0; q < w * h; q++) if (painted[q]) { tot++; const d = luma(flat.rgba, q * 4) - luma(fr.rgba, q * 4); if (d > 10) { dark++; if (contour[q]) darkC++; } if (d > worst) { worst = d; wp = q; } }
        rows.push({ room, ek, tot, dark, fr, painted, darkC, pct: 100 * dark / tot, pctC: dark ? 100 * darkC / dark : 0, worst: worst.toFixed(0), wp: [wp % w, (wp / w) | 0] }); if (ek === 1) index.spot = index.spot || {}, index.spot[room] = { hero: heroC, worst: [wp % w, (wp / w) | 0] }; }
    }
    if (room === 20) {   // the floor-still view: the projection layer (halo -0.5 / 0 / +0.5) and the parallax pass at three pointer poses
      const KS = Object.assign({}, KW, { light: 0, edgeK: 0 }), sf = DEP.fx(rm, 0, 0, KS), fill = DEP.fx(rm, 0, 0, Object.assign({}, KS, { edges: false, ao: 0 })), src = MD.projSrc(cx, room, inp, sf);
      for (const hl of [-0.5, 0, 0.5]) { const t0 = Date.now(), L = PR.layer(cx.scF, cx.flatF, sf, rm, src, hl, { fill }), ms = Date.now() - t0; dump(`r20_still_h${hl}`, L, { room, kind: 'still', halo: hl, ms, touchedPct: L.touchedPct }); still.push({ halo: hl, ms, touchedPct: L.touchedPct }); }
      for (const [px, py] of [[0, 0], [1.5, 0], [-1.5, 1]]) dump(`r20_par_${px}_${py}`, DEP.fx(rm, px, py, Object.assign({}, KW, { edgeK: 0 })), { room, kind: 'parpose', pose: [px, py] });
    }
  }
  fs.writeFileSync(path.join(RAW, 'index.json'), JSON.stringify(index));
  const f1 = (v) => v.toFixed(1), md = ['| room | edgeK | painted px | darkened > 10 luma vs flat | % of painted | % of those on a contour | px the LINES darken > 10 luma (vs edgeK 0) | darkest drop (luma) at |', '|---|---|---|---|---|---|---|---|'];
  for (const r of rows) { const z = rows.find((q) => q.room === r.room && q.ek === 0); let n = 0; for (let q = 0; q < r.painted.length; q++) if (r.painted[q] && luma(z.fr.rgba, q * 4) - luma(r.fr.rgba, q * 4) > 10) n++; r.lines = n; }
  for (const r of rows) md.push(`| ${r.room} | ${r.ek} | ${r.tot} | ${r.dark} | ${f1(r.pct)} | ${f1(r.pctC)} | ${r.lines} | ${r.worst} at (${r.wp.join(', ')}) |`);
  md.push('', 'Pose (0, 0), K = 3, g = 1, halo 0.4. "darkened" = luma(flat frame) - luma(frame) > 10 on a painted pixel that is not the hero; "contour" = a pixel with a 4-neighbour of another id or a Z jump above 1.5 cell.', '', '| floor still, room 20 | halo | ms (layer) | % of the window that leans |', '|---|---|---|---|');
  for (const s of still) md.push(`| projection layer | ${s.halo} | ${s.ms} | ${s.touchedPct.toFixed(1)} |`);
  fs.writeFileSync(path.join(OUT, 'tablas.md'), md.join('\n') + '\n'); console.log(md.join('\n'));
})().catch((e) => { console.error(e); process.exit(2); });
