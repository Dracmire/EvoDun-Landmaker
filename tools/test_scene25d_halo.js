/* STAGE 5 (mode 7), V16 part A: the SIGNED halo of the depth pass (kw.light in -1 .. 1; > 0 backlight, < 0 shadow, 0 = no halo at all). Gates:
   G2   halo 0.4 (the page default) is byte for byte the frame of before (the golden of tools/s5_v16_hashes.js: 48 hashes incl. the 12 frames);
   H1   continuity and monotonicity: for halo in {-1, -0.5, -0.2, -0.05, 0, 0.05, 0.2, 0.4, 0.7, 1} the mean change against halo 0 grows with |halo| on each side, and 0.05 is a small step;
   H2   sign and mask: a positive halo raises the luma of every touched pixel, a negative one lowers it, the mask L1 and the blurs g1, g2 are the same arrays for both signs (the touched PIXEL sets are not the same: the shadow is multiplicative, the backlight additive; Jaccard 0.5 measured, reported), halo 0 touches nothing
        and the whole block is SKIPPED (the pass has no 'light' mark), no NaN / negative / over 255 anywhere (halo -1 and 1);
   H3   named mutations: no ramp of the core (always full), the sign inverted, the block back to `light > 0`, the shadow in the colour of the light.   node tools/test_scene25d_halo.js */
const fs = require('fs'), path = require('path'), vm = require('vm');
(async () => {
  const fx = await require('./s5_fixture.js').setup(['s5/paint', 's5/depth']), { E, S, terH, route, ok } = fx, H = require('./s5_v16_hashes.js'), SC = E.s5.scene, PNT = E.s5.paint, SRC = fs.readFileSync(path.join(__dirname, '../src/s5/depth.js'), 'utf8');
  const sc = SC.build(S, 17, { terH, ps: 2, route, ...H.BASE, ...H.FXO, conv: 'fondo' }), fl = PNT.flat(sc), inp = E.s5.depth.input(sc, fl, {});
  const load = (patch) => { let s = SRC; if (patch) { if (!s.includes(patch[0])) throw new Error('mutation anchor missing: ' + patch[0].slice(0, 40)); s = s.replace(patch[0], patch[1]); } vm.runInThisContext(s, { filename: 'src/s5/depth.js' }); return E.s5.depth; };
  const run = (D, light, pose) => { const pf = {}, rm = D.prepare(inp), f = D.fx(rm, pose[0], pose[1], { ...H.KW, light, prof: pf }); return { f, marks: Object.keys(pf) }; };
  const POSE = [1, -1], HS = [-1, -0.5, -0.2, -0.05, 0, 0.05, 0.2, 0.4, 0.7, 1];
  const luma = (a, o) => 0.299 * a[o] + 0.587 * a[o + 1] + 0.114 * a[o + 2];
  // G2
  { const g = JSON.parse(fs.readFileSync(H.GOLDEN, 'utf8')), key = 'fondo|page|ps2|17|frame', D = load(), r = run(D, 0.4, [0, 0]); const md5 = require('crypto').createHash('md5').update(Buffer.from(r.f.rgba.buffer, r.f.rgba.byteOffset, r.f.rgba.byteLength)).update(JSON.stringify([r.f.w, r.f.h])).digest('hex');
    ok('G2 halo 0.4 = the golden frame of before (room 17 fondo, base pose)', md5 === g[key], { md5, want: g[key] }); }
  const measure = (D) => { const R = {}; for (const h of HS) R[h] = run(D, h, POSE); const z = R[0].f.rgba, n = z.length / 4, out = { R, mean: {}, max: {}, touched: {} };
    for (const h of HS) { const a = R[h].f.rgba; let s = 0, mx = 0, t = new Uint8Array(n); for (let i = 0; i < n; i++) { const o = i * 4; let d = 0; for (let c = 0; c < 3; c++) d = Math.max(d, Math.abs(a[o + c] - z[o + c])); s += d; if (d > mx) mx = d; if (d > 0) t[i] = 1; } out.mean[h] = s / n; out.max[h] = mx; out.touched[h] = t; }
    return out; };
  const checks = (D, tag) => { const M = measure(D), z = M.R[0].f.rgba, n = z.length / 4, res = {};
    const mono = (hs) => hs.every((h, k) => k === 0 || M.mean[h] > M.mean[hs[k - 1]]);
    res.H1mono = mono([0, 0.05, 0.2, 0.4, 0.7, 1]) && mono([0, -0.05, -0.2, -0.5, -1]);
    res.H1small = M.max[0.05] <= 0.25 * M.max[1] + 1 && M.max[-0.05] <= 0.25 * M.max[-1] + 1 && M.mean[0.05] < 0.2 * M.mean[0.4];
    const P7 = (M.R[0.7] || run(D, 0.7, POSE)).f.rgba, N5 = M.R[-0.5].f.rgba, SH = E.s5.depth.HYP.SHAD, BK = E.s5.depth.HYP.BACK, near = (o, C, k) => z[o] >= C[0] - k && z[o] <= C[0] + k && z[o + 1] >= C[1] - k && z[o + 1] <= C[1] + k && z[o + 2] >= C[2] - k && z[o + 2] <= C[2] + k; let up = true, down = true, tp = 0, tn = 0, miss = 0, big = 0;
    for (let i = 0; i < n; i++) { const o = i * 4, dp = Math.max(Math.abs(P7[o] - z[o]), Math.abs(P7[o + 1] - z[o + 1]), Math.abs(P7[o + 2] - z[o + 2])), dn = Math.max(Math.abs(N5[o] - z[o]), Math.abs(N5[o + 1] - z[o + 1]), Math.abs(N5[o + 2] - z[o + 2]));
      if (dp > 0) { tp++; if (luma(P7, o) < luma(z, o) - 1e-9) up = false; } if (dn > 0) { tn++; if (luma(N5, o) > luma(z, o) + 1e-9) down = false; }
      if (dp >= 3 && dn === 0) big++; }
    res.H2up = up && tp > 0; res.H2down = down && tn > 0; res.sets = { positiveTouched: tp, negativeTouched: tn, positiveOnlyBy3: big };
    { const grab = (light) => { const S2 = SRC.replace("yield; mark('light'); }", "globalThis.__HM = { L1: Float32Array.from(L1), g1: Float32Array.from(g1), g2: Float32Array.from(g2) }; yield; mark('light'); }"); if (S2 === SRC) throw new Error('hook anchor missing'); vm.runInThisContext(S2, { filename: 'src/s5/depth.js(hook)' }); const D2 = E.s5.depth; D2.fx(D2.prepare(inp), POSE[0], POSE[1], { ...H.KW, light }); return globalThis.__HM; };
      const a = grab(0.7), b = grab(-0.5), eq = (x, y) => x.length === y.length && x.every((v, k) => v === y[k]); let nz = 0; for (let k = 0; k < a.L1.length; k++) if (a.L1[k] > 0) nz++;
      res.H2same = eq(a.L1, b.L1) && eq(a.g1, b.g1) && eq(a.g2, b.g2) && nz > 0; res.sets.maskPixels = nz; vm.runInThisContext(SRC, { filename: 'src/s5/depth.js' }); }
    res.H2zero = M.R[0].marks.indexOf('light') < 0 && M.R[0.05].marks.indexOf('light') >= 0 && M.R[-0.05].marks.indexOf('light') >= 0;
    res.range = true; for (const h of [-1, 1]) { const a = M.R[h].f.rgba; for (let i = 0; i < a.length; i++) if (!(a[i] >= 0 && a[i] <= 255)) res.range = false; }
    res.mean = M.mean; return res; };
  const D0 = load(), R0 = checks(D0, 'base');
  ok('H1 monotonic: the change from halo 0 grows with |halo| on both sides', R0.H1mono, R0.mean); ok('H1 continuous: halo 0.05 is a small step (max <= 1/4 of the max at 1, mean < 20 % of the mean at 0.4)', R0.H1small, R0.mean);
  ok('H2 positive halo never lowers a touched pixel, negative never raises one', R0.H2up && R0.H2down, R0.sets); ok('H2 same mask: the core mask L1 and the two blurs g1, g2 of +0.7 and -0.5 are the SAME arrays (the pixel sets of the two signs are not: a multiplicative shadow moves a dark pixel by less than a level, measured Jaccard 0.5 at |change| >= 3)', R0.H2same, R0.sets);
  ok('H2 halo 0 skips the block (no light mark), 0.05 and -0.05 run it', R0.H2zero); ok('H2 halo -1 and 1: every sample in 0..255 (no NaN, no negative)', R0.range);
  console.log('   mean change vs halo 0: ' + JSON.stringify(R0.mean)); console.log('   touched: ' + JSON.stringify(R0.sets));
  // H3 mutations
  const MUT = [['no ramp of the core (always full)', ['Math.min(1, ah / HYP.HALO_REF)', '1'], (r) => !r.H1small || !r.H1mono, 2], ['sign inverted (shadow for + and light for -)', ['if (kw.light > 0) { const kc', 'if (kw.light < 0) { const kc'], (r) => !(r.H2up && r.H2down), 1],
    ['block back to `light > 0`', ['if (kw.light !== 0) {', 'if (kw.light > 0) {'], (r) => !(r.H2down), 1], ['the shadow in the colour of the light (and no min)', ['Math.min(P[c][i], P[c][i] * (1 - l) + HYP.SHAD[c] * l) * dk', '(P[c][i] * (1 - l) + HYP.BACK[c] * l) * dk'], (r) => !(r.H2down), 1]];
  for (const [name, patch, red] of MUT) { let r; try { const D = load(patch); r = checks(D, name); } catch (e) { r = { err: e.message }; } ok(`H3 mutation RED: ${name}`, r.err === undefined && red(r), r.err || r.mean); }
  load();
  fx.done();
})();
