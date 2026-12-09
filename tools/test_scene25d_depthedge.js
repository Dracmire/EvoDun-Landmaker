/* STAGE 5 (mode 7), P5b "NO SILHOUETTE EDGE" (request of [U] 2026-12-09 14:02: "las siluetas y sombras tienen 'borde', un delgado borde alrededor de la silueta; eso evita que la silueta se vuelva parte de la escena";
   answer 14:47: "si quitaselas a dac tambien"): the option `edgeK` of the A1 pass (src/s5/depth.js `fxGen`, opt-in: absent or 1 = the pass of before byte for byte, which tools/test_scene25d_depth.js keeps pinning with its 131 checks). No browser.
   The cause (measured on b117bf6, the PR #171 tree): the dark J / C lines of the pass (`kw.edges`, kj .65, kc .45, efloor .35) draw a hard 4-5 px outline on every silhouette; the flat frame and the splat alone (`nofx`) have none.
   A1 edgeK absent = edgeK 1 = the frame of before (hash), invalid edgeK = absent, clamped to 0-1   A2 edgeK 0 = the frame with `edges: false` (hash)   A3 with edgeK 0 no pixel is darker than the `edges: false` frame by more than 10 luma, and >= 90 % of the pixels the lines darkened (> 10 luma) are gone
   A4 edgeK 0.5 lies between 0 and 1 pixel by pixel (+-1.5 luma for the rounding), darkens strictly fewer pixels than 1 and more than 0, takes away 30-70 % of the luma the lines take at 1, and halves the line pixel by pixel (A4d: both lines scale)   A5 `nofx` (the splat alone) and the AO / halo are not touched: the frame with edges off equals the frame with edgeK 0 also with halo and AO on
   A6 the scheduler (E.s5.depthview): the frame it serves for edgeK 0 / 1 / absent is the pass of that edgeK (hash), two edge strengths are two frames (no stale frame), and the key of edge 1 is the key of before.
   The page default is 0 (no line); the DAC examples and the maqueta share it (tests of the canvas: tools/ui/test_stage5_depthedge_ui.js). Mutations (tools/test_scene25d_depthedge_mut.js): edgeK ignored, edgeK applied only to one of the two lines, edgeK not in the scheduler key. */
const Y = require('./maqueta_depth_checks.js');
const luma = (rgba, i) => 0.299 * rgba[i * 4] + 0.587 * rgba[i * 4 + 1] + 0.114 * rgba[i * 4 + 2];
const lost = (a, ref) => { let n = 0; for (let i = 0; i < a.length / 4; i++) n += Math.max(0, luma(ref, i) - luma(a, i)); return n; };
const dark = (a, ref, thr) => { let n = 0; for (let i = 0; i < a.length / 4; i++) if (luma(ref, i) - luma(a, i) > thr) n++; return n; };
(async () => {
  let pass = 0, fail = 0; const ok = (name, cond, extra) => { if (cond) { pass++; console.log('PASS ' + name); } else { fail++; console.log('FAIL ' + name, extra === undefined ? '' : JSON.stringify(extra).slice(0, 1500)); } };
  const t0 = Date.now(), ctx = await Y.setup(process.env.EVO_PATCH ? JSON.parse(process.env.EVO_PATCH) : undefined);   // EVO_PATCH = the text patches of tools/test_scene25d_depthedge_mut.js console.log(`  [${((Date.now() - t0) / 1000).toFixed(1)} s] setup`);
  const { E, MD, DEP, cx } = ctx, DV = E.s5.depthview, KW = Object.assign({}, DV.HYP.KW, { light: 0.4 }), fx = (rm, p, kw) => DEP.fx(rm, p[0], p[1], Object.assign({}, KW, kw)), hash = (f) => Y.fbits(f.rgba);
  const rows = [], bad = { A1: [], A2: [], A3: [], A4: [], A5: [] };
  for (const room of [20, 24]) {
    const { rm } = Y.prep(ctx, room, 3, 1, true);
    for (const pose of [[0, 0], [1.5, 0]]) {
      const t1 = performance.now(), f1 = fx(rm, pose), ms1 = performance.now() - t1, t2 = performance.now(), f0 = fx(rm, pose, { edgeK: 0 }), ms0 = performance.now() - t2, fOff = fx(rm, pose, { edges: false }), fH = fx(rm, pose, { edgeK: 0.5 });
      const tag = `room ${room} pose (${pose})`;
      // A1
      if (hash(fx(rm, pose, { edgeK: 1 })) !== hash(f1)) bad.A1.push(tag + ' edgeK 1');
      for (const v of ['x', NaN, null, undefined, Infinity]) if (hash(fx(rm, pose, { edgeK: v })) !== hash(f1)) bad.A1.push(tag + ' invalid ' + String(v));
      if (hash(fx(rm, pose, { edgeK: 7 })) !== hash(f1)) bad.A1.push(tag + ' edgeK 7 != 1'); if (hash(fx(rm, pose, { edgeK: -3 })) !== hash(f0)) bad.A1.push(tag + ' edgeK -3 != 0');
      // A2
      if (hash(f0) !== hash(fOff)) bad.A2.push(tag);
      // A3
      const n1 = dark(f1.rgba, fOff.rgba, 10), n0 = dark(f0.rgba, fOff.rgba, 10), tot = f1.w * f1.h; if (n0 !== 0 || n1 === 0 || n0 > 0.1 * n1) bad.A3.push({ tag, n1, n0 });
      // A4
      let between = true; for (let i = 0; i < tot; i++) { const a = luma(f0.rgba, i), b = luma(f1.rgba, i), m = luma(fH.rgba, i); if (m < Math.min(a, b) - 1.5 || m > Math.max(a, b) + 1.5) { between = false; break; } }
      const nH = dark(fH.rgba, fOff.rgba, 10), share = lost(fH.rgba, fOff.rgba) / lost(f1.rgba, fOff.rgba); if (!between || !(nH < n1 && nH > n0) || share < 0.3 || share > 0.7) bad.A4.push({ tag, between, n1, nH, n0, share });   // the luma the lines take away is about half at 0.5 (both lines scale)
      // A4d the lines are a multiplicative layer: with the halo and the AO off, 1 - (frame / frame without lines) at edgeK 0.5 is HALF of that at 1 (up to 0.65 where both lines saturate the cap of 0.85 at strength 1) (each of the two lines scales: a line left at full strength shows here)
      if (pose[0] === 0) { const k0 = { light: 0, ao: 0 }, g1 = fx(rm, pose, k0), gh = fx(rm, pose, Object.assign({ edgeK: 0.5 }, k0)), go = fx(rm, pose, Object.assign({ edges: false }, k0)); let tested = 0, wrong = 0;
        for (let i = 0; i < tot; i++) { const lo = luma(go.rgba, i); if (lo < 60) continue; const e1 = 1 - luma(g1.rgba, i) / lo; if (e1 < 0.05 || e1 > 0.8) continue; tested++; const eh = 1 - luma(gh.rgba, i) / lo; if (eh < e1 / 2 - 0.045 || eh > 0.66 * e1 + 0.045) wrong++; }   // 1/2 where one line acts; up to 0.55 / 0.85 = 0.65 where both saturate the 0.85 cap at 1
        if (!tested || wrong > 0.005 * tested) bad.A4.push({ tag, half: { tested, wrong } }); }
      // A5: edges off with halo and AO on = edgeK 0 (the lines are the only difference); the splat alone is the same for every edgeK
      const nf1 = DEP.fx(rm, pose[0], pose[1], { nofx: true }), nf2 = DEP.fx(rm, pose[0], pose[1], { nofx: true, edgeK: 0 }); if (hash(nf1) !== hash(nf2)) bad.A5.push(tag + ' nofx');
      rows.push({ room, pose: pose.join(','), px: tot, darkened_edge1: n1, darkened_edge05: nH, darkened_edge0: n0, pct1: +(100 * n1 / tot).toFixed(2), gone_pct: +(100 * (n1 - n0) / n1).toFixed(1), ms_edge1: Math.round(ms1), ms_edge0: Math.round(ms0) }); } }
  console.log('  ' + JSON.stringify(rows).replace(/\},\{/g, '},\n  {'));
  ok('A1 edgeK absent / 1 / invalid = the frame of before (hash), 7 clamps to 1, -3 to 0 (rooms 20 and 24, poses (0,0) and (1.5,0))', !bad.A1.length, bad.A1);
  ok('A2 edgeK 0 = the frame with edges off (hash)', !bad.A2.length, bad.A2);
  ok('A3 with edgeK 0 no pixel is darker than the edges-off frame by more than 10 luma; the lines had darkened some', !bad.A3.length, bad.A3);
  ok('A3b >= 90 % of the pixels the lines darkened by more than 10 luma are gone with edgeK 0', rows.every((r) => r.gone_pct >= 90), rows.map((r) => r.gone_pct));
  ok('A4 edgeK 0.5 lies between 0 and 1 pixel by pixel, and darkens strictly fewer pixels than 1 and more than 0', !bad.A4.length, bad.A4);
  ok('A5 the splat alone (nofx) does not depend on edgeK', !bad.A5.length, bad.A5);
  // A6 the scheduler
  const wait = async (c, ask) => { for (let i = 0; i < 4000; i++) { const f = ask(); if (f) return f; await new Promise((r) => setTimeout(r, 5)); } throw new Error('timeout'); };
  const { rm } = Y.prep(ctx, 20, 3, 1, true), maq = { key: '20|3|1', K: 3, input: () => MD.input(cx, 20, { gain: 1 }) }, ctl = DV.create({}), got = {};
  for (const [name, o] of [['absent', {}], ['one', { edgeK: 1 }], ['zero', { edgeK: 0 }], ['half', { edgeK: 0.5 }], ['absent2', {}]]) got[name] = await wait(null, () => ctl.request(null, null, 0, 0, 0.4, null, Object.assign({ maq }, o)));
  const ref = (e) => hash(DEP.fx(rm, 0, 0, Object.assign({}, KW, e === undefined ? {} : { edgeK: e })));
  ok('A6 the scheduler serves the pass of each edge strength (hash), edge 1 = absent = the key of before, and the strengths are different frames', hash(got.absent) === ref() && hash(got.one) === ref(1) && hash(got.zero) === ref(0) && hash(got.half) === ref(0.5) && got.absent === got.one && got.absent === got.absent2 && hash(got.zero) !== hash(got.one) && hash(got.half) !== hash(got.zero),
    { absent: hash(got.absent), ref: ref(), zero: hash(got.zero), ref0: ref(0) });
  ctl.dispose();
  console.log(`\n${pass} pass, ${fail} fail  [${((Date.now() - t0) / 1000).toFixed(1)} s]`); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
