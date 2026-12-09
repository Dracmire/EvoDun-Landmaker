/* STAGE 5 (mode 7), P5 "visible depth" (request of [U] 2026-12-09), the K and height-gain options of the A1 pass (src/s5/depth.js, src/s5/maqueta_depth.js). No browser.
   K  (src/s5/depth.js `prepare(inp, { K })`, opt-in: absent = 3 = the pass of V3 byte for byte, which tools/test_scene25d_depth.js keeps pinning with its 131 checks):
      K1 the keys of K = 2, 3, 4 are deterministic (two runs equal), sorted, K of them, within [zlo, zhi]; K2 interpK is monotone with ends 1.0 and 0.1 and gives interp3 byte for byte at K = 3; K3 no K = K 3 (same keys, same bytes of the effect), K = 2 and 4 change the output,
      kmeansK(3) = kmeans3; K4 K changes only the opacity: the splat (colour, coverage, u) is the same for K = 2, 3, 4; K5 a K that is not 2 / 3 / 4 (or a keys list of another length) is refused.
   GAIN (src/s5/maqueta_depth.js, `input(cx, room, { gain })`): G1 g = 1 is the exact w (the default; the same bytes), g scales ONLY the height term of w (w_g - w = -(g - 1) gz z for every floor pixel, the same for every pixel of one height, 0 at height 0);
      G2 the shift of a terrace jump of 5.81 cells at pose 1.5, Z0 = 100 for g = 1 and for the DAC-equivalent g = 3 sqrt(2) = 4.2426 (figures printed; the go said 4.264, the arithmetic gives 4.2426).
   `node tools/test_scene25d_depthK.js`. The mutations that turn it red are in tools/test_maqueta5f_depth_mut.js (K ignored, g applied to all of w). */
const Y = require('./maqueta_depth_checks.js');
(async () => {
  let pass = 0, fail = 0; const ok = (name, cond, extra) => { if (cond) { pass++; console.log('PASS ' + name); } else { fail++; console.log('FAIL ' + name, extra === undefined ? '' : JSON.stringify(extra).slice(0, 1500)); } };
  const t0 = Date.now(), ctx = await Y.setup(); console.log(`  [${((Date.now() - t0) / 1000).toFixed(1)} s] setup`);
  const R = Y.checks(ctx, { cross: [] }), only = ['K1', 'K2', 'K3', 'K4', 'K5', 'G1', 'G2'], txt = {
    K1: 'K1 the keys of K = 2, 3, 4 (rooms 17 and 20) are deterministic, sorted, K of them and within [zlo, zhi]', K2: 'K2 interpK: monotone, ends 1.0 / 0.1, K = 3 gives interp3 byte for byte',
    K3: 'K3 no K = K 3 (same bytes of the effect), K = 2 and K = 4 change the output, kmeansK(3) = kmeans3', K4: 'K4 K changes only the opacity: the splat is the same for K = 2, 3, 4', K5: 'K5 a K that is not 2 / 3 / 4, and a keys list of another length, are refused',
    G1: 'G1 g = 1 is the exact w; g scales only the height term (same residual for one height, 0 at height 0)', G2: 'G2 the shift of a terrace jump: g = 1 < DAC-equivalent g = 3 sqrt(2)' };
  for (const k of only) { ok(txt[k], R[k].ok, R[k]); if (R[k].ok) console.log('  ' + k + ': ' + JSON.stringify(k === 'K1' ? R[k].rows : R[k]).slice(0, 900)); }
  console.log(`  G2: terrace jump 5.81 cells, pose 1.5, Z0 100, Kc ${R.G2.Kc} (room 20): g = 1 ${R.G2.shiftExact.toFixed(2)} px, g = ${R.G2.dacGain.toFixed(4)} ${R.G2.shiftDac.toFixed(2)} px (x${R.G2.ratio.toFixed(2)}; per unit Kc ${R.G2.perKc1.toExponential(3)})`);
  console.log(`\n${pass} pass, ${fail} fail  [${((Date.now() - t0) / 1000).toFixed(1)} s]`); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
