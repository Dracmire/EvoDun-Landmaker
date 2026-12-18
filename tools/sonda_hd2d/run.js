/* STAGE 3 · SONDA HD-2D: runs the chain F1 -> F4 on the frame F0 of room h24 (tools/sonda_hd2d/dump_f0.js made tools/ui/out/sonda_hd2d/f0.json), writes the layer / pose / painted / final frames as PNG and the figures as medidas.json,
   both in tools/ui/out/sonda_hd2d/ (outside the repo; tools/sonda_hd2d/sheets.py composes the sheets). Usage: node tools/sonda_hd2d/run.js. PROBE, nothing of src/ is touched. */
'use strict';
const fs = require('fs'), path = require('path'), S = require('./sonda.js');
const OUT = S.OUT, J = (f) => path.join(OUT, f), ms = () => Number(process.hrtime.bigint() / 1000000n), time = {}, med = { time_ms: time };
const lap = (name, t0) => { time[name] = ms() - t0; return time[name]; };
const crop = (rgb, W, H, C, ch) => { const w2 = W - 2 * C, h2 = H - 2 * C, o = new (rgb.constructor)(w2 * h2 * ch); for (let y = 0; y < h2; y++) for (let x = 0; x < w2; x++) for (let c = 0; c < ch; c++) o[(y * w2 + x) * ch + c] = rgb[((y + C) * W + x + C) * ch + c]; return o; };
const rgbaToRgb = S.rgbaToRgb, eqBytes = (a, b) => { let d = 0; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) d++; return d; };

(async () => {
  let t = ms(); const model = await S.model(), D = S.readDump(); lap('load', t);
  t = ms(); const R = S.raster(D), cls = S.classify(D, model); lap('raster', t);
  t = ms(); const F0 = S.paintFrame(D, R); lap('paintFrame', t);
  const hero = D.heroRgba, N = D.w * D.h; med.panel = [D.w, D.h]; med.polygons = D.n; med.hero = D.hero; med.room = D.room;
  // F0r vs the page canvas (measured)
  med.f0r_vs_canvas = S.diffRgbRgba(S.addHero(F0.rgb, hero), D.live, N);
  { const noH = S.diffRgbRgba(F0.rgb, D.noHero, N); med.f0r_vs_canvas_nohero = noH; }
  { const near = new Uint8Array(N); for (let y = 1; y < D.h - 1; y++) for (let x = 1; x < D.w - 1; x++) { const p = y * D.w + x, v = F0.vis[p]; if (F0.vis[p - 1] !== v || F0.vis[p + 1] !== v || F0.vis[p - D.w] !== v || F0.vis[p + D.w] !== v) near[p] = 1; }
    const n2 = Uint8Array.from(near); for (let y = 1; y < D.h - 1; y++) for (let x = 1; x < D.w - 1; x++) { const p = y * D.w + x; if (near[p - 1] || near[p + 1] || near[p - D.w] || near[p + D.w]) n2[p] = 1; }
    let inner = 0, innerDiff = 0, inner24 = 0; for (let p = 0; p < N; p++) { if (n2[p]) continue; inner++; const m = Math.max(Math.abs(F0.rgb[p * 3] - D.noHero[p * 4]), Math.abs(F0.rgb[p * 3 + 1] - D.noHero[p * 4 + 1]), Math.abs(F0.rgb[p * 3 + 2] - D.noHero[p * 4 + 2])); if (m > 0) innerDiff++; if (m > 24) inner24++; }
    med.f0r_vs_canvas_interior = { note: 'pixels farther than 2 px from a change of the visible polygon (the page strokes every polygon outline with a 0.6 px line and anti-aliases; F0r does neither)', px: inner, differing: innerDiff, over24: inner24 }; }
  // ---------------- F1
  t = ms(); const L = S.layers(D, R, cls, null); const CL = S.classLayers(D, F0, L.slices, cls); lap('F1_layers', t);
  const stackRgb = S.stack(D, L.slices), rev = S.stack(D, L.slices, L.slices.map((s, k) => k).reverse());
  med.F1 = { slices: L.slices.length, perClass: S.CLASS_NAMES.map((n, c) => ({ class: n, slices: L.slices.filter((s) => s.cls === c).length, footprint: CL[c].footprint, visible: CL[c].visible })),
    identity_bytes_differing: eqBytes(stackRgb, F0.rgb), reversed_bytes_differing: eqBytes(rev, F0.rgb), z_vs_zbuffer: S.zMeasure(D, F0) };
  // the hero layer: the sprite
  const hm = S.heroMask(hero); let hpx = 0; for (const v of hm) hpx += v; med.F1.hero_px = hpx;
  { const zs = []; for (let p = 0; p < N; p++) if (F0.vis[p] >= 0) zs.push(F0.vz[p]); let zmin = Infinity, zmax = -Infinity; for (const z of zs) { if (z < zmin) zmin = z; if (z > zmax) zmax = z; } med.F1.z_scale = { zmin, zmax, grey: 'round(255 * (zmax - z) / (zmax - zmin)): near = bright, 0 = no data', zh: D.hero.z };
    const zg = (zArr, dst) => { for (let p = 0; p < N; p++) dst[p] = Number.isFinite(zArr[p]) ? Math.round(255 * (zmax - zArr[p]) / (zmax - zmin)) : 0; };
    const vzg = new Uint8Array(N); zg(F0.vz, vzg); S.writePng(J('f1/z_visible.png'), D.w, D.h, vzg, 1);
    CL.forEach((c) => { const rgba = new Uint8Array(N * 4); for (let p = 0; p < N; p++) { rgba[p * 4] = c.rgb[p * 3]; rgba[p * 4 + 1] = c.rgb[p * 3 + 1]; rgba[p * 4 + 2] = c.rgb[p * 3 + 2]; rgba[p * 4 + 3] = c.alpha[p]; }
      S.writePng(J(`f1/${c.name}.png`), D.w, D.h, rgba, 4); const z = new Uint8Array(N); zg(c.z, z); S.writePng(J(`f1/${c.name}_z.png`), D.w, D.h, z, 1); S.writePng(J(`f1/${c.name}_visible.png`), D.w, D.h, c.vis, 1); });
    S.writePng(J('f1/heroe.png'), D.w, D.h, hero, 4); S.writePng(J('f1/frame_F0r.png'), D.w, D.h, S.addHero(F0.rgb, hero), 3); S.writePng(J('f1/frame_page.png'), D.w, D.h, S.addHero(rgbaToRgb(D.noHero), hero), 3); }
  // ---------------- F2
  const DEP = S.engine().s5.depth, CROP = DEP.HYP.CROP; med.F2 = { poses: [], K: [], halo: [] };
  t = ms(); const inp = S.a1input(D, F0, cls, model, hero); lap('F2_input', t);
  t = ms(); const rm = DEP.prepare(inp, { K: S.HYP.K }); lap('F2_prepare', t); med.F2.Zh = inp.Zh; med.F2.Kc = rm.Kc; med.F2.keys = rm.keys; med.F2.window = [D.w, D.h]; med.F2.crop_px = CROP;
  t = ms(); const fr = S.fragments(D, F0, R, inp); lap('F2_fragments', t);
  const poses = [];
  t = ms(); for (const [tx, ty] of S.HYP.POSES) { const t1 = ms(), r = DEP.fx(rm, tx, ty, S.KW(0)), dt = ms() - t1; poses.push(r);
    S.writePng(J(`f2/pose_${tx}_${ty}.png`), r.w, r.h, rgbaToRgb(r.rgba), 3);
    const t2 = ms(), hs = S.holeStats(D, fr, inp, rm, tx, ty); med.F2.poses.push({ pose: [tx, ty], fx_ms: dt, holes_ms: ms() - t2, a1_holesPct: +r.holesPct.toFixed(4), a1_wideHolesPct: +r.wideHolesPct.toFixed(4), hero_px: r.heroPx, p4: hs }); }
  lap('F2_poses_9', t);
  const W = S.HYP.WIDE;
  t = ms(); for (const K of S.HYP.KS) { const rmK = K === S.HYP.K ? rm : DEP.prepare(inp, { K }), r = DEP.fx(rmK, W[0], W[1], S.KW(0)); S.writePng(J(`f2/K${K}.png`), r.w, r.h, rgbaToRgb(r.rgba), 3); med.F2.K.push({ K, keys: rmK.keys, holesPct: +r.holesPct.toFixed(4), wide: +r.wideHolesPct.toFixed(4) }); } lap('F2_K_row', t);
  t = ms(); for (const h of S.HYP.HALOS) { const r = DEP.fx(rm, W[0], W[1], S.KW(h)); S.writePng(J(`f2/halo_${h}.png`), r.w, r.h, rgbaToRgb(r.rgba), 3); med.F2.halo.push({ halo: h, holesPct: +r.holesPct.toFixed(4) }); } lap('F2_halo_row', t);
  // still mode (E.s5.still.layer through the adapter): the static layer = A1 at pose (0, 0), the pose only tilts the shadow (halo < 0) / the light edge (halo > 0)
  { med.F2.still = []; t = ms(); const ad = S.stillAdapter(D, F0, model), base = DEP.fx(rm, 0, 0, S.KW(0)); lap('F2_still_adapter_base', t); t = ms();
    for (const [tx, ty] of S.HYP.POSES) { const t1 = ms(), o = S.stillFrame(ad, base, rm, [tx, ty], S.HYP.STILL_HALO); S.writePng(J(`f2/still_${tx}_${ty}.png`), o.w, o.h, rgbaToRgb(o.rgba), 3); med.F2.still.push({ pose: [tx, ty], halo: S.HYP.STILL_HALO, ms: ms() - t1, shadowPct: +o.shadowPct.toFixed(3) }); }
    const t2 = ms(), o2 = S.stillFrame(ad, base, rm, S.HYP.WIDE, 0.4); S.writePng(J('f2/still_1_0_halo+0.4.png'), o2.w, o2.h, rgbaToRgb(o2.rgba), 3); med.F2.still.push({ pose: S.HYP.WIDE, halo: 0.4, ms: ms() - t2, rimPct: +o2.rimPct.toFixed(3) }); lap('F2_still_poses_10', t); }
  // ---------------- F3
  t = ms(); const pc = S.paintPixels(D, R, model, cls); lap('F3_paint_pixels', t);
  const Fp = S.paintFrame(D, R, null, pc); let covered = 0, unpainted = 0; for (let p = 0; p < N; p++) if (Fp.vis[p] >= 0) { covered++; if (Fp.nomat[p]) unpainted++; }
  t = ms(); const Lp = S.layers(D, R, cls, null, pc), CLp = S.classLayers(D, Fp, Lp.slices, cls); lap('F3_layers', t);
  const stackP = S.stack(D, Lp.slices);
  let entries = 0, missEntries = 0; for (let k = 0; k < R.total; k++) { entries++; if (pc.miss[k]) missEntries++; }
  const matCount = {}; for (const e of pc.els) { const key = e.el.kind === 'cell' ? e.el.layer : e.el.kind === 'pillar' ? 'pilares' : 'barandas'; matCount[key] = (matCount[key] || 0) + 1; }
  med.F3 = { covered_px: covered, unpainted_px: unpainted, polygon_pixel_entries: entries, entries_without_material: missEntries, polygons_by_material: matCount, painted_stack_vs_painted_frame_bytes_differing: eqBytes(stackP, Fp.rgb),
    classLayers: CLp.map((c) => ({ class: c.name, footprint: c.footprint, visible: c.visible })), vs_F0_pixels_with_other_colour: (() => { let d = 0; for (let p = 0; p < N; p++) if (Fp.rgb[p * 3] !== F0.rgb[p * 3] || Fp.rgb[p * 3 + 1] !== F0.rgb[p * 3 + 1] || Fp.rgb[p * 3 + 2] !== F0.rgb[p * 3 + 2]) d++; return d; })() };
  S.writePng(J('f3/frame_pintado.png'), D.w, D.h, S.addHero(Fp.rgb, hero), 3);
  CLp.forEach((c) => { const rgba = new Uint8Array(N * 4); for (let p = 0; p < N; p++) { rgba[p * 4] = c.rgb[p * 3]; rgba[p * 4 + 1] = c.rgb[p * 3 + 1]; rgba[p * 4 + 2] = c.rgb[p * 3 + 2]; rgba[p * 4 + 3] = c.alpha[p]; } S.writePng(J(`f3/${c.name}.png`), D.w, D.h, rgba, 4); });
  // ---------------- F4: A1 over the PAINTED frame (F3 colours, F1's Z)
  t = ms(); const inpP = S.a1input(D, Fp, cls, model, hero), rmP = DEP.prepare(inpP, { K: S.HYP.K }); lap('F4_input_prepare', t);
  const heroC = (hh) => crop(hh, D.w, D.h, CROP, 1);
  med.F4 = { frames: [] }; let p00 = null;
  const hmFull = new Uint8Array(N); for (let p = 0; p < N; p++) hmFull[p] = inpP.ids[p] === 7 ? 1 : 0;
  for (const [tag, tx, ty, halo] of [['p00', 0, 0, 0], ['p10_halo', S.HYP.WIDE[0], S.HYP.WIDE[1], 0.4]]) {
    const t1 = ms(), r = DEP.fx(rmP, tx, ty, S.KW(halo)), tA = ms() - t1, wp = DEP.warp(rmP, tx, ty), w2 = r.w, h2 = r.h;
    const uC = new Float32Array(w2 * h2), hC = new Uint8Array(w2 * h2); for (let y = 0; y < h2; y++) for (let x = 0; x < w2; x++) { const i = (y + CROP) * D.w + x + CROP, q = y * w2 + x; uC[q] = wp.u[i] > 0 && wp.cov[i] >= 0.5 ? wp.u[i] : rmP.uh; hC[q] = wp.hero[i] > 0.5 ? 1 : 0; }
    const base = rgbaToRgb(r.rgba); S.writePng(J(`f4/${tag}_a1.png`), w2, h2, base, 3);
    const fr0 = { tag, pose: [tx, ty], halo, a1_ms: tA, outs: [] };
    for (const Rr of S.FOCUS.R_STEPS) { const t2 = ms(), o = S.focus(base, w2, h2, uC, rmP.uh, hC, Rr), dt = ms() - t2, off = eqBytes(o.rgb, base);
      S.writePng(J(`f4/${tag}_foco_${Rr}.png`), w2, h2, o.rgb, 3); fr0.outs.push({ rgb: o.rgb, R: Rr, ms: dt, skipped: o.skipped, bins: o.bins, sigma_max_px: o.sigmaMax === undefined ? 0 : o.sigmaMax, sigma_nominal_max_px: o.sigmaNominalMax === undefined ? 0 : o.sigmaNominalMax, bytes_differing_from_A1_frame: off }); }
    if (tag === 'p00') { const o6 = fr0.outs.find((q) => q.R === 6); p00 = { base, w2, h2, hC, rgb6: o6.rgb, uC }; }
    fr0.outs.forEach((q) => { delete q.rgb; });
    med.F4.frames.push(fr0); }
  // ---------------- F5 (round 3, part B): light and colour on the F4 frame with the focus of 6 px (pose (0, 0), halo 0): exposure -> grading -> bloom, each one with OFF; the hero is never touched
  { const { w2, h2, hC } = p00, n2 = w2 * h2, t5 = ms(), covered = new Uint8Array(n2), f3c = crop(Fp.rgb, D.w, D.h, CROP, 3), cv = crop(Int32Array.from(Fp.vis), D.w, D.h, CROP, 1); for (let p = 0; p < n2; p++) covered[p] = cv[p] >= 0 && !hC[p] ? 1 : 0;
    const lA1 = S.meanLuma(p00.base, covered), lF3 = S.meanLuma(f3c, covered), gain = lF3.mean / lA1.mean, lF2 = S.meanLuma(rgbaToRgb(DEP.fx(rm, 0, 0, S.KW(0)).rgba), covered), gainLiteral = lF3.mean / lF2.mean;
    const f6 = p00.rgb6, off = S.look(f6, w2, h2, hC, {}), e1 = S.look(f6, w2, h2, hC, { exposure: gain }), e2 = S.look(f6, w2, h2, hC, { exposure: gain, grade: true }), e3 = S.look(f6, w2, h2, hC, { exposure: gain, grade: true, bloom: true });
    S.writePng(J('f5/foco6.png'), w2, h2, f6, 3); S.writePng(J('f5/exposicion.png'), w2, h2, e1.rgb, 3); S.writePng(J('f5/gradacion.png'), w2, h2, e2.rgb, 3); S.writePng(J('f5/resplandor.png'), w2, h2, e3.rgb, 3);
    const heroChanged = (a) => { let d = 0; for (let p = 0; p < n2; p++) if (hC[p]) for (let c = 0; c < 3; c++) if (a[p * 3 + c] !== f6[p * 3 + c]) { d++; break; } return d; };
    med.F5 = { LOOK: S.LOOK, exposureGain: gain, exposureGainLiteralF3overF2: gainLiteral, lumaCovered: { F3: lF3.mean, A1out: lA1.mean, F2: lF2.mean, afterExposure: S.meanLuma(e1.rgb, covered).mean, final: S.meanLuma(e3.rgb, covered).mean, pixels: lF3.n }, bloom: { threshold: e3.info.bloomThr, sigmaPx: e3.info.bloomSigmaPx },
      offBytesDiffering: eqBytes(off.rgb, f6), bytesChangedByStep: [eqBytes(e1.rgb, f6), eqBytes(e2.rgb, e1.rgb), eqBytes(e3.rgb, e2.rgb)], heroPixels: hC.reduce((a, b) => a + b, 0), heroChanged: heroChanged(e3.rgb), ms: ms() - t5 }; lap('F5_look', t5); }
  med.time = time;
  // the base of the final sheets: the F3 + F2 frame at pose (0, 0) (focus off) is f4/p00_a1.png; the hero in it comes from the sprite
  fs.writeFileSync(J('medidas.json'), JSON.stringify(med, null, 1)); console.log(JSON.stringify({ F1: med.F1, F2: med.F2.poses.map((p) => [p.pose, p.p4.pct, p.p4.grieta, p.p4.ancho, p.p4.withData, p.fx_ms]), F3: med.F3, F4: med.F4.frames.map((f) => [f.tag, f.outs.map((o) => [o.R, o.bytes_differing_from_A1_frame, o.ms])]), time }, null, 1));
})().catch((e) => { console.error(e); process.exit(1); });
