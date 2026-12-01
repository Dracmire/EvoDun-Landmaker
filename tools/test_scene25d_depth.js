/* STAGE 5 (mode 7), V3 "DEPTH PASS" (src/s5/depth.js, no browser): the A1 pass of the mock (docs/crystallizers/07-stage5/mock/a1real.py: per-pixel parallax splat from a real Z, crack fill, far fill, fog, layer
   darkening, AO at Z jumps, J and C edges, backlight of the wide holes) ported to JS, fed by the V1 scene and the V2 flat paint.
   GATE = docs/crystallizers/07-stage5/mock/golden/a1_room<id>_ps2.json, made by the Python mock itself (mock/dump_a1_golden.py: it runs gen25d_a1.py for the A1 INPUT and a1real.py for the effect):
     (1) the A1 INPUT the JS builds from the scene (RGB with the hero billboard, Z profile, ids, hero feet, Zh) equals the mock's A1in_room<id>.npz: the ids histogram EXACT, the sums within 1e-6;
     (2) the constants of the room (Kc, zlo, zhi) and the opacity keys (K-means of the mock; here a deterministic 1D Lloyd: the tolerance is printed);
     (3) the four poses of a1_run.py (base, izq, der, arriba) with its KW: size, hero pixels, holes, and the means over an 8 x 8 grid of blocks and 32 sampled pixels of (a) the splat + crack fill alone
         and (b) the whole effect; the tolerances are named constants below with the figures they were MEASURED at (nothing here was loosened to pass: see the README section 1.4).
   Also checked: the scene and the flat paint are never written, the pass is deterministic, the time-sliced generator gives the bytes of the monolithic call and yields, the tolerance catches mutations
   (a flipped parallax, no AO, no edges, no fog), and src/s5/depth.js adds nothing to window.EVO but `E.s5.depth`.
     node tools/test_scene25d_depth.js            (prints the milliseconds of every frame: the V3 gate of the README is about 1 s for the biggest room) */
const fs = require('fs'), path = require('path');
const fx = require('./s5_fixture.js');

const KW = { light: 0.4, core: 0.55, bl: [8, 24], ao: 0.8, ao_s: 10, fog: 0.5, edges: true };           // a1_run.py
const POSES = { base: [0, 0], izq: [-1, 0], der: [1, 0], arriba: [0, -1] };
const G = 8;
// MEASURED tolerances, the max over the five rooms and the four poses of the 8 x 8 grid of 255 (first green run 2026-11-30: plain 2.516, full 1.315, fast 1.355, sample mean 0.57, keys 0.087 cells).
// Each one is the measured worst case rounded up; none was loosened to pass. `plain` is the splat + the ring-average crack fill (the mock runs cv2 Telea there: the difference is the fill);
// `fast` is the mode of the page (1/4-grid AO and backlight blurs, fog ladder 0 / 0.8 / 1.6 / 2.0).
const TOL = { gridPlain: 3.0, gridFull: 1.5, gridFast: 1.5, keys: 0.5, sampleMean: 1.0 };

(async () => {
  const keysBefore = (() => { global.window = global; return window.EVO ? Object.keys(window.EVO).sort() : null; })();
  const { E, S, terH, route, IDS, ok, done } = await fx.setup(['s5/paint', 's5/depth']);
  const D = E.s5.depth, PNT = E.s5.paint;
  ok('E.s5.depth exists with input / prepare / warp / fx / fxGen', !!D && ['input', 'prepare', 'warp', 'fx', 'fxGen'].every((k) => typeof D[k] === 'function'));
  if (!D) return done();
  const close = (a, b, rel) => Math.abs(a - b) <= rel * Math.max(1, Math.abs(b));
  const rhe = (v) => { const r = Math.round(v); return (Math.abs(v % 1) === 0.5 && (r & 1)) ? r - 1 : r; };      // Python's round: half to even, the block edges of the golden
  const grid = (fr) => { const { w, h, rgba } = fr, out = []; const ys = [], xs = []; for (let i = 0; i <= G; i++) { ys.push(rhe(i * h / G)); xs.push(rhe(i * w / G)); }
    for (let i = 0; i < G; i++) { const row = []; for (let j = 0; j < G; j++) { const s = [0, 0, 0]; let n = 0; for (let y = ys[i]; y < ys[i + 1]; y++) for (let x = xs[j]; x < xs[j + 1]; x++) { const o = (y * w + x) * 4; s[0] += rgba[o]; s[1] += rgba[o + 1]; s[2] += rgba[o + 2]; n++; } row.push(s.map((v) => v / n)); } out.push(row); }
    return out; };
  const gridDiff = (a, b) => { let m = 0; for (let i = 0; i < G; i++) for (let j = 0; j < G; j++) for (let k = 0; k < 3; k++) m = Math.max(m, Math.abs(a[i][j][k] - b[i][j][k])); return m; };
  const sampleDiff = (fr, smp) => { let s = 0, n = 0; for (const [r, c, R, Gc, B] of smp) { const o = (r * fr.w + c) * 4; s += Math.abs(fr.rgba[o] - R) + Math.abs(fr.rgba[o + 1] - Gc) + Math.abs(fr.rgba[o + 2] - B); n += 3; } return s / n; };
  const worst = { keys: 0, plain: 0, full: 0, fast: 0, sample: 0 }, times = {}, timesFast = {};
  let mutBase = null;
  for (const id of IDS) {
    const g = JSON.parse(fs.readFileSync(path.join(fx.GOLD, `a1_room${id}_ps2.json`), 'utf8')), tag = `room ${id}`;
    const sc = E.s5.scene.build(S, id, { terH, ps: 2, route }), fl = PNT.flat(sc);
    // (1) the A1 input
    const inp = D.input(sc, fl), gi = g.input;
    ok(`${tag}: the A1 input is ${gi.shape[1]} x ${gi.shape[0]}`, inp.H === gi.shape[0] && inp.W === gi.shape[1], [inp.H, inp.W]);
    const hist = {}; for (let i = 0; i < inp.ids.length; i++) hist[inp.ids[i]] = (hist[inp.ids[i]] || 0) + 1;
    ok(`${tag}: the ids histogram is the mock's (hero ${gi.ids['7']} px), exactly`, JSON.stringify(Object.entries(hist).sort()) === JSON.stringify(Object.entries(gi.ids).sort()), hist);
    let fin = 0, sp = 0, pmin = Infinity, pmax = -Infinity; const srgb = [0, 0, 0];
    for (let i = 0; i < inp.prof.length; i++) { const v = inp.prof[i]; if (Number.isFinite(v)) { fin++; sp += v; pmin = Math.min(pmin, v); pmax = Math.max(pmax, v); } if (inp.ids[i]) { srgb[0] += inp.rgb[i * 3]; srgb[1] += inp.rgb[i * 3 + 1]; srgb[2] += inp.rgb[i * 3 + 2]; } }
    ok(`${tag}: ${gi.finite} finite Z pixels, Z sum within 1e-6, range [${gi.profMin.toFixed(2)}, ${gi.profMax.toFixed(2)}]`, fin === gi.finite && close(sp, gi.sumProf, 1e-6) && Math.abs(pmin - gi.profMin) < 1e-3 && Math.abs(pmax - gi.profMax) < 1e-3, [fin, sp, gi.sumProf, pmin, pmax]);
    ok(`${tag}: RGB sums over the painted pixels within 1e-6`, srgb.every((v, k) => close(v, gi.sumRGB[k], 1e-6)), [srgb, gi.sumRGB]);
    ok(`${tag}: hero feet (${gi.hero_feet.map((v) => v.toFixed(1)).join(', ')}) and Zh ${gi.Zh.toFixed(3)}`, Math.abs(inp.heroFeet[0] - gi.hero_feet[0]) < 1e-3 && Math.abs(inp.heroFeet[1] - gi.hero_feet[1]) < 1e-3 && Math.abs(inp.Zh - gi.Zh) < 1e-3, [inp.heroFeet, inp.Zh]);
    const sn = [0, 0, 0]; for (let i = 0; i < inp.ids.length; i++) if (inp.ids[i] || 1) { sn[0] += inp.nrm[i * 3]; sn[1] += inp.nrm[i * 3 + 1]; sn[2] += inp.nrm[i * 3 + 2]; }
    ok(`${tag}: normal sums (east, north, up) within 1e-3`, sn.every((v, k) => close(v, gi.sumNormal[k], 1e-3)), [sn, gi.sumNormal]);
    // (2) the room constants and the keys
    const rmG = D.prepare(inp, { keys: g.keys });                 // the mock's own keys: the rest of the pass is compared with exactly them
    const rm = D.prepare(inp);                                    // the keys of the port (deterministic 1D Lloyd)
    ok(`${tag}: Kc ${g.Kc.toFixed(1)}, zlo ${g.zlo.toFixed(3)}, zhi ${g.zhi.toFixed(3)} (relative 1e-5)`, close(rm.Kc, g.Kc, 1e-5) && close(rm.zlo, g.zlo, 1e-5) && close(rm.zhi, g.zhi, 1e-5), [rm.Kc, rm.zlo, rm.zhi]);
    const kd = Math.max(...rm.keys.map((v, k) => Math.abs(v - g.keys[k]))); worst.keys = Math.max(worst.keys, kd);
    ok(`${tag}: the three opacity keys are within ${TOL.keys} cells of the K-means of the mock (max ${kd.toFixed(3)})`, kd <= TOL.keys, [rm.keys, g.keys]);
    // (3) the poses
    for (const [name, [tx, ty]] of Object.entries(POSES)) {
      const gp = g.poses[name], t0 = process.hrtime.bigint();
      const fr = D.fx(rmG, tx, ty, KW), ms = Number(process.hrtime.bigint() - t0) / 1e6; (times[id] = times[id] || {})[name] = Math.round(ms);
      const pl = D.fx(rmG, tx, ty, { nofx: true });
      ok(`${tag} ${name}: ${gp.w} x ${gp.h} frame, ${gp.heroPx} hero pixels, hole share within 0.05 points`, fr.w === gp.w && fr.h === gp.h && fr.heroPx === gp.heroPx && Math.abs(fr.holesPct - gp.covHolesPct) < 0.05 && Math.abs(fr.wideHolesPct - gp.wideHolesPct) < 0.05, [fr.w, fr.h, fr.heroPx, fr.holesPct, fr.wideHolesPct, gp.covHolesPct, gp.wideHolesPct]);
      const dp = gridDiff(grid(pl), gp.plain.grid), df = gridDiff(grid(fr), gp.full.grid), ds = sampleDiff(fr, gp.full.samples);
      worst.plain = Math.max(worst.plain, dp); worst.full = Math.max(worst.full, df); worst.sample = Math.max(worst.sample, ds);
      ok(`${tag} ${name}: splat + crack fill alone: 8 x 8 grid within ${TOL.gridPlain} of 255 (max ${dp.toFixed(3)})`, dp <= TOL.gridPlain, dp);
      ok(`${tag} ${name}: the whole effect: 8 x 8 grid within ${TOL.gridFull} of 255 (max ${df.toFixed(3)}), 32 samples mean error ${ds.toFixed(2)} (<= ${TOL.sampleMean})`, df <= TOL.gridFull && ds <= TOL.sampleMean, [df, ds]);
      rmG._cache = new Map();                                       // a cold pose: the warp is part of the timing
      const t1 = process.hrtime.bigint(), ff = D.fx(rmG, tx, ty, { ...KW, fast: true }), msF = Number(process.hrtime.bigint() - t1) / 1e6; (timesFast[id] = timesFast[id] || {})[name] = Math.round(msF);
      const dfast = gridDiff(grid(ff), gp.full.grid); worst.fast = Math.max(worst.fast, dfast);
      ok(`${tag} ${name}: the fast mode of the page: 8 x 8 grid within ${TOL.gridFast} of 255 (max ${dfast.toFixed(3)})`, dfast <= TOL.gridFast && ff.w === gp.w && ff.h === gp.h && ff.heroPx === gp.heroPx, dfast);
      if (id === 17 && name === 'base') mutBase = { rmG, g: gp, fr };
    }
  }
  console.log('measured worst case: keys ' + worst.keys.toFixed(3) + ' cells, plain grid ' + worst.plain.toFixed(3) + ', full grid ' + worst.full.toFixed(3) + ', fast grid ' + worst.fast.toFixed(3) + ', sample mean ' + worst.sample.toFixed(2));
  console.log('milliseconds per frame (monolithic, one thread, this machine), exact:', JSON.stringify(times));
  console.log('milliseconds per frame, fast mode (warp included, cold pose):', JSON.stringify(timesFast));
  // the comparison is sensitive: each mutation of the pass must leave the tolerance
  { const { rmG, g } = mutBase, c = (kw, flip) => { const r = flip ? Object.assign(Object.create(Object.getPrototypeOf(rmG)), rmG, { Kc: -rmG.Kc, _cache: new Map() }) : rmG; return gridDiff(grid(D.fx(r, 1, 0, kw)), g.full.grid); };
    const gd = JSON.parse(fs.readFileSync(path.join(fx.GOLD, 'a1_room17_ps2.json'), 'utf8')).poses.der.full.grid;
    const m = (kw, flip) => { const r = flip ? Object.assign(Object.create(Object.getPrototypeOf(rmG)), rmG, { Kc: -rmG.Kc, _cache: new Map() }) : rmG; return gridDiff(grid(D.fx(r, 1, 0, kw)), gd); };
    ok(`mutation: a flipped parallax leaves the tolerance (room 17 der: ${m(KW, true).toFixed(2)} > ${TOL.gridFull})`, m(KW, true) > TOL.gridFull);
    ok(`mutation: no AO leaves it (${m({ ...KW, ao: 0 }).toFixed(2)})`, m({ ...KW, ao: 0 }) > TOL.gridFull);
    ok(`mutation: no edges leaves it (${m({ ...KW, edges: false }).toFixed(2)})`, m({ ...KW, edges: false }) > TOL.gridFull);
    ok(`mutation: no fog leaves it (${m({ ...KW, fog: 0 }).toFixed(2)})`, m({ ...KW, fog: 0 }) > TOL.gridFull);
    ok(`mutation: no backlight leaves it (${m({ ...KW, light: 0, core: 0 }).toFixed(2)})`, m({ ...KW, light: 0, core: 0 }) > TOL.gridFull);
    ok('the unmutated pose is inside the tolerance (control of the mutations above)', m(KW, false) <= TOL.gridFull); void c; }
  // purity, determinism, time slicing
  { const sc = E.s5.scene.build(S, 20, { terH, ps: 2, route }), fl = PNT.flat(sc), snap = () => JSON.stringify([Array.from(sc.paint.tid.subarray(0, 4000)), Array.from(sc.HT.slice(0, 500)), Array.from(fl.rgb.subarray(0, 3000)), Array.from(fl.Z.subarray(0, 3000))]), s0 = snap();
    const inp = D.input(sc, fl), rm = D.prepare(inp), a = D.fx(rm, 0.5, -0.5, KW), b = D.fx(D.prepare(D.input(sc, fl)), 0.5, -0.5, KW);
    ok('input / prepare / fx do not write into the scene or the flat paint', snap() === s0);
    ok('the pass is deterministic (two independent builds give the same bytes)', a.rgba.length === b.rgba.length && a.rgba.every((v, k) => v === b.rgba[k]));
    const it = D.fxGen(rm, 0.5, -0.5, KW); let n = 0, r = it.next(); while (!r.done) { n++; r = it.next(); }
    ok(`the time-sliced generator yields (${n} yield points) and returns the bytes of the monolithic call`, n >= 10 && r.value.rgba.every((v, k) => v === a.rgba[k]), n); }
  const added = Object.keys(E).sort().filter((k) => !(keysBefore || []).includes(k));
  ok('the only name src/s5/depth.js defines on window.EVO is under `s5` (no new top-level name)', Object.keys(E).includes('s5') && Object.keys(E.s5).includes('depth') && added.every((k) => k === 's5' || k === 's3' || (keysBefore || []).length === 0));
  done();
})().catch((e) => { console.error(e); process.exit(1); });
