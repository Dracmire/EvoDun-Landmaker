/* STAGE 3 · SONDA HD-2D: the checks of the probe on room h24 (needs tools/ui/out/sonda_hd2d/f0.json; it is made here by tools/sonda_hd2d/dump_f0.js, headless Chromium, when it is missing).
   node tools/sonda_hd2d/test_sonda.js [--mutate NAME]. NAMES (tools/sonda_hd2d/test_sonda_mut.js runs them all and demands a failure of each): reverseOrder (F1), zFlip (F1 + F2), edgeKIgnored (F2, round 2), noMaterial (F3), swapMat (F3), focusUniform (F4), focusHero (F4), focusOffTiny (F4).
   NO new thresholds: the identities are exact (0 bytes), what is only measured (Z against the z-buffer, the holes, F0r against the canvas) is printed and not asserted; the ONE pinned count (the P4 holes of pose (1, 0)) is the figure of this probe's run, it detects a drift of the frame or of A1. */
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process'), S = require('./sonda.js');
const mut = process.argv.includes('--mutate') ? process.argv[process.argv.indexOf('--mutate') + 1] : null;
const PIN_ROOMS = { Y10: [5874, 2076, 3798] };   // holes, grietas, anchos of pose (1, 0): the figures of each room's own first run (the pin per room is a change of expectation announced in the PR)
let fails = 0, checks = 0; const ok = (c, m) => { checks++; if (!c) { fails++; console.log('  FAIL ' + m); } else console.log('  ok   ' + m); };
const eq = (a, b) => { let d = 0; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) d++; return d; };
(async () => {
  if (!fs.existsSync(path.join(S.OUT, 'f0.json'))) { console.log('f0.json missing: dumping F0 of h24 with headless Chromium'); cp.execFileSync('node', [path.join(__dirname, 'dump_f0.js')], { stdio: 'inherit', env: process.env }); }
  if (mut) { const h = { reverseOrder: 'reverseOrder', zFlip: 'zFlip', edgeKIgnored: 'edgeKIgnored', noMaterial: 'noMaterial', swapMat: 'swapMat', focusUniform: 'focusUniform', focusHero: 'focusHero', focusOffTiny: 'focusOffTiny' }[mut]; if (!h) throw new Error('unknown mutation ' + mut); S.hooks[h] = h === 'noMaterial' ? 2 : true; console.log('MUTATION ' + mut); }
  const model = await S.model(), D = S.readDump(), R = S.raster(D), N = D.w * D.h, hero = D.heroRgba, DEP = S.engine().s5.depth, PT = S.PT();
  const cls = S.classify(D, model), F0 = S.paintFrame(D, R);

  console.log('F1 · layers'); const L = S.layers(D, R, cls, null);
  ok(eq(S.stack(D, L.slices), F0.rgb) === 0, 'F1 the layers stacked in paint order = F0r pixel by pixel (0 bytes differ)');
  let zBad = 0, cov = 0; for (let p = 0; p < N; p++) if (F0.vis[p] >= 0) { cov++; const q = L.slices[L.assign[F0.vis[p]]]; const x = p % D.w, y = (p - x) / D.w, i = (y - q.y0) * q.bw + (x - q.x0); if (!(q.alpha[i] && q.z[i] === F0.vz[p])) zBad++; }
  ok(zBad === 0, `F1 the Z of the layer at every visible pixel = the Z of the polygon that wins it (${zBad} of ${cov})`);
  const zm = S.zMeasure(D, F0); console.log(`  measured (not required): Z of the painter's polygon vs the independent z-buffer: ${zm.diff} of ${zm.covered} covered pixels differ (${zm.pct} %), ${zm.tie} ties`);
  const inp = S.a1input(D, F0, cls, model, hero); { let n = 0, bad = 0, sx = 0, sy = 0, sxx = 0, syy = 0, sxy = 0; for (let p = 0; p < N; p += 7) if (F0.vis[p] >= 0 && inp.ids[p] !== 7) { const a = inp.prof[p], b = F0.zb[p] - inp.zmin + 84; n++; if (Math.abs(a - b) > 1e-3 * Math.max(1, Math.abs(b)) && Math.abs(F0.vz[p] - F0.zb[p]) < 1e-9) bad++; sx += a; sy += b; sxx += a * a; syy += b * b; sxy += a * b; }
    const corr = (n * sxy - sx * sy) / Math.sqrt((n * sxx - sx * sx) * (n * syy - sy * sy)); ok(corr > 0.99 && bad === 0, `F1/F2 the Z given to A1 is the z-buffer on A1's scale (correlation ${corr.toFixed(5)}, ${bad} of ${n} sampled pixels off where the painter's polygon is the nearest)`); }

  console.log('F2 · depth (A1 unchanged)'); const rm = DEP.prepare(inp, { K: S.HYP.K }), fr = S.fragments(D, F0, R, inp);
  const h00 = S.holeStats(D, fr, inp, rm, 0, 0), h10 = S.holeStats(D, fr, inp, rm, 1, 0);
  ok(h00.holes === 0, `F2 pose (0, 0): 0 hole pixels (${h00.holes})`);
  const PIN = { h24: [3264, 1359, 1905] }[D.room.name]; if (!PIN) console.log(`  (no pinned hole count for room ${D.room.name}: round 2 pins the one of the first run, see PIN_ROOMS)`); const pin = PIN || PIN_ROOMS[D.room.name];
  ok(!!pin && h10.holes === pin[0] && h10.grieta === pin[1] && h10.ancho === pin[2], `F2 room ${D.room.name} pose (1, 0) in the crop: P4 holes ${h10.holes} = ${h10.grieta} grietas + ${h10.ancho} anchos (pinned to the figures of this probe: ${pin})`);
  ok(h10.withData + h10.noData === h10.holes, `F2 data behind + no data = holes (${h10.withData} + ${h10.noData})`);
  const near = (() => { let best = -1; for (let p = 0; p < N; p++) if (F0.vis[p] >= 0 && inp.ids[p] !== 7 && (best < 0 || inp.prof[p] < inp.prof[best])) best = p; return best; })(), far = (() => { let best = -1; for (let p = 0; p < N; p++) if (F0.vis[p] >= 0 && inp.ids[p] !== 7 && (best < 0 || inp.prof[p] > inp.prof[best])) best = p; return best; })();
  { const sn = DEP.shiftOf(rm, near % D.w, (near / D.w) | 0, 1, 0)[0], sf = DEP.shiftOf(rm, far % D.w, (far / D.w) | 0, 1, 0)[0]; ok(sn * sf < 0, `F2 the nearest and the farthest pixel move in opposite directions (${sn.toFixed(2)} px and ${sf.toFixed(2)} px at tx = 1)`); }
  const r10 = DEP.fx(rm, 1, 0, S.KW(0)); ok(r10.heroPx > 0 && r10.w === D.w - 52 && r10.h === D.h - 52, `F2 the A1 frame is the crop of the window (${r10.w} x ${r10.h}), the hero has ${r10.heroPx} px`);

  { const viewer = Object.assign({}, PT.KW, { light: 0, edgeK: 0 }), on = Object.assign({}, PT.KW, { light: 0 }), a = DEP.fx(rm, 1, 0, S.KW(0)), b = DEP.fx(rm, 1, 0, viewer), c = DEP.fx(rm, 1, 0, on);
    ok(eq(a.rgba, b.rgba) === 0, `F2 the frame with edgeK 0 = the viewer's call with kw.edgeK = 0, 0 bytes (${eq(a.rgba, b.rgba)} differ)`); ok(eq(a.rgba, c.rgba) > 1000, `F2 edgeK 0 differs from the round 1 frame (lines on): ${eq(a.rgba, c.rgba)} bytes`); }
  console.log('F3 · paint (PT.MAT, frozen)'); const pc = S.paintPixels(D, R, model, cls), Fp = S.paintFrame(D, R, null, pc);
  let unp = 0; for (let p = 0; p < N; p++) if (Fp.vis[p] >= 0 && Fp.nomat[p]) unp++; ok(unp === 0 && pc.nMiss === 0, `F3 (a) no pixel covered in F1 is without layer / material (${unp} unpainted pixels, ${pc.nMiss} polygon-pixel entries)`);
  const Lp = S.layers(D, R, cls, null, pc); ok(eq(S.stack(D, Lp.slices), Fp.rgb) === 0, 'F3 (c) the painted layers stacked = the painted frame pixel by pixel');
  { const fam = { 0: ['piso', 'escaleras'], 1: ['muros'], 2: ['rail'], 3: ['pillar'] }; let bad = 0; pc.els.forEach((e, j) => { const m = e.el.kind === 'cell' ? e.el.layer : e.el.kind === 'pillar' ? 'pillar' : 'rail'; if (!fam[cls[j]].includes(m)) bad++; }); ok(bad === 0, `F3 the material of every polygon belongs to its class (${bad} of ${D.n} polygons with another class' material)`); }
  { const MAT = PT.MAT; let bad = 0, n = 0; for (let j = 0; j < D.n; j++) { const e = pc.els[j]; let want = null; if (e.el.kind === 'rail' && e.pl.rail === 'bar') want = MAT.RAIL.BAR; else if (e.el.kind === 'pillar' && e.face === 1) want = MAT.PILLAR.CAP; else if (e.el.kind === 'cell' && e.el.layer === 'muros' && e.face === 1 && D.kinds[D.kd[j]] === 'top' && e.el.e.k === 3) want = MAT.WALL.CAP; if (!want) continue; const k = R.off[j]; if (R.off[j + 1] === k) continue; n++; if (Math.abs(pc.rgb[k * 3] - want[0]) > 1 || Math.abs(pc.rgb[k * 3 + 1] - want[1]) > 1 || Math.abs(pc.rgb[k * 3 + 2] - want[2]) > 1) bad++; }
    ok(n > 100 && bad === 0, `F3 the flat materials are the table's: wall caps, rail bars, pillar caps = PT.MAT (${bad} of ${n} polygons differ)`); }
  { let wallTops = 0, wrong = 0; for (let j = 0; j < D.n; j++) if (cls[j] === 1 && D.kinds[D.kd[j]] === 'top' && model.d.a.clase[D.ti[j]] === 3) { const k = R.off[j]; if (R.off[j + 1] === k) continue; wallTops++; const c = [pc.rgb[k * 3], pc.rgb[k * 3 + 1], pc.rgb[k * 3 + 2]], cap = PT.MAT.WALL.CAP; if (Math.abs(c[0] - cap[0]) > 1 || Math.abs(c[1] - cap[1]) > 1 || Math.abs(c[2] - cap[2]) > 1) wrong++; } ok(wallTops > 50 && wrong === 0, `F3 the wall tops of the data (clase 3) take the wall cap colour (${wrong} of ${wallTops} wrong)`); }

  console.log('F4 · HD-2D (focus on top of A1)'); const inpP = S.a1input(D, Fp, cls, model, hero), rmP = DEP.prepare(inpP, { K: S.HYP.K }), CROP = DEP.HYP.CROP;
  const r0 = DEP.fx(rmP, 0, 0, S.KW(0)), w2 = r0.w, h2 = r0.h, base = S.rgbaToRgb(r0.rgba), uC = new Float32Array(w2 * h2), hC = new Uint8Array(w2 * h2);
  for (let y = 0; y < h2; y++) for (let x = 0; x < w2; x++) { const i = (y + CROP) * D.w + x + CROP; uC[y * w2 + x] = rmP.uimg[i]; hC[y * w2 + x] = rmP.hero[i]; }
  const off = S.focus(base, w2, h2, uC, rmP.uh, hC, 0); ok(eq(off.rgb, base) === 0, `F4 focus OFF = the F3 + F2 frame pixel by pixel (${eq(off.rgb, base)} bytes differ)`);
  const f3 = S.focus(base, w2, h2, uC, rmP.uh, hC, S.FOCUS.R_MAX); ok(f3.bins > 3 && eq(f3.rgb, base) > 1000, `F4 focus ${S.FOCUS.R_MAX} px changes the frame (${eq(f3.rgb, base)} bytes, ${f3.bins} depth bins, sigma max ${f3.sigmaMax} px)`);
  { let hd = 0, hn = 0; for (let p = 0; p < w2 * h2; p++) if (hC[p]) { hn++; for (let c = 0; c < 3; c++) if (f3.rgb[p * 3 + c] !== base[p * 3 + c]) { hd++; break; } } ok(hn > 500 && hd === 0, `F4 the hero is never blurred (${hd} of ${hn} hero pixels changed)`); }
  { // the radius follows the depth: a synthetic frame with a vertical-stripe pattern at three depths (in the hero plane, one step behind, the farthest)
    const W2 = 90, H2 = 30, rgb = new Uint8Array(W2 * H2 * 3), u = new Float32Array(W2 * H2), uh = 0.01, hm = new Uint8Array(W2 * H2); for (let y = 0; y < H2; y++) for (let x = 0; x < W2; x++) { const p = y * W2 + x, z = Math.floor(x / 30), v = (x + y) % 2 ? 240 : 20; rgb[p * 3] = rgb[p * 3 + 1] = rgb[p * 3 + 2] = v; u[p] = z === 0 ? uh : z === 1 ? uh * 0.8 : uh * 0.4; }
    const o = S.focus(rgb, W2, H2, u, uh, hm, 3), dev = (x0, x1) => { let a = 0, n = 0; for (let y = 5; y < 25; y++) for (let x = x0; x < x1; x++) { a += Math.abs(o.rgb[(y * W2 + x) * 3] - rgb[(y * W2 + x) * 3]); n++; } return a / n; };
    const d0 = dev(5, 25), d1 = dev(35, 55), d2 = dev(65, 85); ok(d0 === 0 && d1 > 0 && d2 > d1, `F4 the blur is minimum at the hero plane and grows with |1/Z - 1/Zh| (mean change ${d0.toFixed(2)} < ${d1.toFixed(2)} < ${d2.toFixed(2)})`); }
  console.log(fails ? `\n${fails} of ${checks} checks FAILED` + (mut ? ' (expected: mutation ' + mut + ')' : '') : `\nall ${checks} checks passed`); process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
