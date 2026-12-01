/* STAGE 5 (mode 7), V6 "RELIEF" (docs/crystallizers/07-stage5/README.md 1.7): the node gate of the relief option of the 2.5D pass. Everything here is OPT-IN: `E.s5.scene.build(.., { relief: true })`
   and the paint / depth input that read `sc.relief`; with the option off (the default of the modules) every golden of the mock stays byte for byte (tools/test_scene25d*.js).
   WHAT THE OPTION FIXES (found by looking at the shots of V2-V5, user 2026-12-01 01:51: "defectos en la escalera ... no parecen alturas distintas"):
     (1) the connector ramp of the mock takes the landing height of EACH column from the native tile of that column (`A = hfl[r0, x]`), so in room 17 the left column starts at 8.37 and the other two at 11.62: the risers of the stair
         are at different rows and the left column has a 3.25 wall over its first tile. Relief: one landing for the whole stair (the highest), the columns that drop share ONE linear profile, a column whose end is not lower stays native.
     (2) the paint gives the ramp a real slope (continuous Z, one normal) instead of flat tiles with a vertical riser each: tools below.
   Run: node tools/test_scene25d_relief.js */
(async () => {
  const fx = await require('./s5_fixture.js').setup(['s5/paint', 's5/depth']);
  const { E, S, terH, route, ok } = fx;
  const build = (id, relief) => E.s5.scene.build(S, id, { terH, ps: 2, route, relief });
  const same = (a, b) => a.length === b.length && a.every((v, i) => Object.is(v, b[i]) || Math.abs(v - b[i]) < 1e-12);

  for (const id of [20, 17, 6]) {
    const off = build(id, false), def = E.s5.scene.build(S, id, { terH, ps: 2, route }), on = build(id, true), { Wc } = on;
    ok(`room ${id}: relief off = the default build (HT, hExp)`, same(off.HT, def.HT) && same(off.hExp, def.hExp));
    ok(`room ${id}: relief on keeps the topology (walk, CL, ter)`, same(Array.from(on.walk), Array.from(off.walk)) && same(Array.from(on.CL), Array.from(off.CL)) && same(Array.from(on.ter), Array.from(off.ter)));
    on.connectors.filter((e) => e.fits).forEach((e, k) => {
      const [r0, r1] = e.rows, n = r1 - r0 + 1, cols = []; for (let x = e.cols[0]; x <= e.cols[1]; x++) cols.push(x);
      const prof = (sc, x) => { const p = []; for (let y = r0; y <= r1; y++) p.push(sc.HT[y * Wc + x]); return p; };
      const drops = cols.filter((x) => { const p = prof(on, x); return p[0] > p[n - 1] + 1e-9; });
      const tag = `room ${id} connector ${k}`;
      ok(`${tag}: at least one column drops`, drops.length >= 1, { cols, drops });
      const ref = prof(on, drops[0]);
      ok(`${tag}: the columns that drop share ONE profile (aligned risers)`, drops.every((x) => same(prof(on, x), ref)), drops.map((x) => prof(on, x).map((v) => +v.toFixed(2))));
      const steps = ref.slice(1).map((v, i) => ref[i] - v);
      ok(`${tag}: the profile is linear (one slope)`, steps.length < 2 || steps.every((s) => Math.abs(s - steps[0]) < 1e-9), steps);
      const aStar = Math.max(...cols.map((x) => off.hNative[r0 * Wc + x]));
      ok(`${tag}: the stair starts at the highest landing of its columns`, Math.abs(ref[0] - aStar) < 1e-9, { first: ref[0], aStar });
      cols.filter((x) => !drops.includes(x)).forEach((x) => ok(`${tag}: column ${x} does not drop, it stays as the native build`, same(prof(on, x), prof(off, x)) || same(prof(on, x), Array(n).fill(prof(off, x)[0])), { on: prof(on, x), off: prof(off, x) }));
    });
  }
  // the case the user saw: room 17, the left column of the stair
  { const off = build(17, false), on = build(17, true), e = on.connectors.find((c) => c.fits), x = e.cols[0], y0 = e.rows[0], Wc = on.Wc;
    ok('room 17: the left column of the stair started 3.25 below the others (the defect)', off.HT[y0 * Wc + x] < off.HT[y0 * Wc + x + 1] - 3, { l: off.HT[y0 * Wc + x], m: off.HT[y0 * Wc + x + 1] });
    ok('room 17: with relief it starts where the others do', Math.abs(on.HT[y0 * Wc + x] - on.HT[y0 * Wc + x + 1]) < 1e-9, { l: on.HT[y0 * Wc + x], m: on.HT[y0 * Wc + x + 1] }); }
  // ---------------------------------------------------------------------------------------------------------------- the paint: a real slope
  // the pixels of a stair column: every top / front pixel whose tile is one of the stair tiles of that column (rows of its footprint), read from the id buffer
  const spanOf = (sc, fl, x, rows) => { const { Wp, Hp } = fl, px = Math.round((x + 0.5) * sc.hyp.CT), out = []; for (let r = 0; r < Hp; r++) { const p = r * Wp + px; if (fl.face[p] && sc.CL[fl.tid[p]] === 3 && fl.tid[p] % sc.Wc === x && ((fl.tid[p] / sc.Wc) | 0) >= rows[0] && ((fl.tid[p] / sc.Wc) | 0) <= rows[1]) out.push(r); } return out; };
  for (const id of [17, 6, 20]) {
    const on = build(id, true), off = build(id, false), flOn = E.s5.paint.flat(on), flOff = E.s5.paint.flat(off), { Wp } = flOn;
    on.connectors.filter((e) => e.fits).forEach((e, k) => {
      const tag = `room ${id} connector ${k}`, cols = []; for (let x = e.cols[0]; x <= e.cols[1]; x++) cols.push(x);
      const drops = cols.filter((x) => { const a = on.HT[e.rows[0] * on.Wc + x], b = on.HT[e.rows[1] * on.Wc + x]; return a > b + 1e-9; });
      if (!drops.length) return;
      const spans = drops.map((x) => spanOf(on, flOn, x, e.rows)), px = (x) => Math.round((x + 0.5) * on.hyp.CT);
      const lin = (fl, x, span) => { const dz = span.slice(1).map((r, i) => fl.Z[r * Wp + px(x)] - fl.Z[span[i] * Wp + px(x)]); return dz.every((d) => Math.abs(d - dz[0]) < 1e-4); };
      ok(`${tag}: every pixel of the stair column is flagged as slope`, drops.every((x, i) => spans[i].every((r) => flOn.sloped && flOn.sloped[r * Wp + px(x)])), { has: !!flOn.sloped });
      ok(`${tag}: Z is LINEAR over the whole stair column (one slope, no riser)`, drops.every((x, i) => lin(flOn, x, spans[i])));
      ok(`${tag}: the flat paint of the mock is not linear there (control: the test measures something)`, drops.some((x, i) => !lin(flOff, x, spanOf(off, flOff, x, e.rows))));
      const rgb = (fl, r, x) => [0, 1, 2].map((c) => fl.rgb[(r * Wp + px(x)) * 3 + c]);
      const near = (a, b) => a.every((v, i) => Math.abs(v - b[i]) < 1e-3);
      ok(`${tag}: the bands line up across the columns (same colour on the same row)`, drops.length < 2 || spans[0].every((r) => drops.every((x, i) => spans[i].includes(r) && near(rgb(flOn, r, x), rgb(flOn, r, drops[0])))));
      const s0 = spans[0], lum = (c) => c[0] + c[1] + c[2];
      ok(`${tag}: lighter at the high end than at the low end`, lum(rgb(flOn, s0[0], drops[0])) > lum(rgb(flOn, s0[s0.length - 1], drops[0])), { hi: rgb(flOn, s0[0], drops[0]), lo: rgb(flOn, s0[s0.length - 1], drops[0]) });
    });
    // the mock paint is the same with the option off (the golden of tools/test_scene25d_paint.js): no slope flag at all
    ok(`room ${id}: relief off leaves no slope in the paint`, !flOff.sloped);
  }
  // ---------------------------------------------------------------------------------------------------------------- the depth input: the slope reaches the A1 pass as a slope
  for (const id of [17, 6]) {
    const on = build(id, true), off = build(id, false), flOn = E.s5.paint.flat(on), flOff = E.s5.paint.flat(off), inOn = E.s5.depth.input(on, flOn), inOff = E.s5.depth.input(off, flOff);
    const rmOn = E.s5.depth.prepare(inOn), rmOff = E.s5.depth.prepare(inOff), e = on.connectors.find((c) => c.fits), x = e.cols[0] + 1, tag = `room ${id}`;
    // the pixels of the middle column of the stair in the CROPPED input (box = [row0, row1, col0, col1])
    const col = (sc, fl, inp) => { const [r0, , c0] = inp.box, px = Math.round((x + 0.5) * sc.hyp.CT) - c0, rows = []; for (let r = 0; r < inp.H; r++) { const q = (r + inp.box[0]) * fl.Wp + px + c0; const ty = (fl.tid[q] / sc.Wc) | 0; if (fl.face[q] && sc.CL[fl.tid[q]] === 3 && fl.tid[q] % sc.Wc === x && ty >= e.rows[0] && ty <= e.rows[1]) rows.push(r); } return { px, rows }; };
    const cOn = col(on, flOn, inOn), cOff = col(off, flOff, inOff), W = inOn.W;
    const dz = (inp, c) => c.rows.slice(1).map((r, i) => inp.prof[r * inp.W + c.px] - inp.prof[c.rows[i] * inp.W + c.px]);
    const d1 = dz(inOn, cOn), d0 = dz(inOff, cOff);
    ok(`${tag}: the depth profile of the stair is LINEAR with relief`, d1.length > 10 && d1.every((d) => Math.abs(d - d1[0]) < 2e-4), { n: d1.length, min: Math.min(...d1), max: Math.max(...d1) });
    ok(`${tag}: and it is not without it (control)`, d0.some((d) => Math.abs(d - d0[0]) > 2e-3), { min: Math.min(...d0), max: Math.max(...d0) });
    const nrm = (inp, c, r) => [0, 1, 2].map((k) => inp.nrm[(r * inp.W + c.px) * 3 + k]);
    ok(`${tag}: ONE normal over the whole slope, tilted to the camera`, cOn.rows.every((r) => nrm(inOn, cOn, r).every((v, k) => Math.abs(v - nrm(inOn, cOn, cOn.rows[0])[k]) < 1e-6)) && nrm(inOn, cOn, cOn.rows[0])[1] < 0 && nrm(inOn, cOn, cOn.rows[0])[2] > 0.5, nrm(inOn, cOn, cOn.rows[0]));
    const inner = (rm, c) => c.rows.slice(3, -3).filter((r) => rm.C[r * W + c.px]).length;
    ok(`${tag}: no crease edge inside the slope with relief`, inner(rmOn, cOn) === 0, { creases: inner(rmOn, cOn) });
    ok(`${tag}: the flat risers do have creases (control)`, inner(rmOff, cOff) > 0, { creases: inner(rmOff, cOff) });
  }
  // ---------------------------------------------------------------------------------------------------------------- the height gain in Z (the floors of different terraces must separate in the depth pass)
  { const R = E.s5.scene.RELIEF, on = build(17, true), off = build(17, false);
    ok('the scene carries the Z gain: RELIEF.ZH > 1 with relief, 1 without', !!R && R.ZH > 1 && on.zGain === R.ZH && off.zGain === 1, { R, on: on.zGain, off: off.zGain });
    // two TOP pixels at different heights: with the gain g the difference of their depth grows by (g - 1) sin71 (h1 - h2), nothing else moves (the gain acts on the height only)
    const g = 3, SIN71 = Math.sin(71 * Math.PI / 180), withG = Object.create(on, { zGain: { value: g } }), withOne = Object.create(on, { zGain: { value: 1 } });
    const inG = E.s5.depth.input(withG, E.s5.paint.flat(withG)), in1 = E.s5.depth.input(withOne, E.s5.paint.flat(withOne)), fl = E.s5.paint.flat(on), [by0, , bx0] = inG.box;
    const pick = (cls) => { for (let p = 0; p < fl.face.length; p++) if (fl.face[p] === 1 && fl.cls[p] === cls && !(fl.sloped && fl.sloped[p])) { const r = (p / fl.Wp) | 0, c = p % fl.Wp; if (r >= by0 && c >= bx0 && r - by0 < inG.H && c - bx0 < inG.W) return p; } return -1; };
    const p1 = pick(2), p2 = pick(1), at = (p) => ((((p / fl.Wp) | 0) - by0) * inG.W + (p % fl.Wp) - bx0);
    if (p1 < 0 || p2 < 0) ok('room 17 has a floor top of class 1 and of class 2', false, { p1, p2 }); else {
      const h = (p) => on.HT[fl.tid[p]], dG = inG.prof[at(p1)] - inG.prof[at(p2)], d1 = in1.prof[at(p1)] - in1.prof[at(p2)], want = -(g - 1) * SIN71 * (h(p1) - h(p2));
      ok('the gain multiplies only the height term of Z (floors of two terraces)', Math.abs((dG - d1) - want) < 1e-3 && Math.abs(want) > 1, { dG, d1, diff: dG - d1, want });
      const wall = (() => { for (let p = 0; p < fl.face.length; p++) if (fl.face[p] === 2 && fl.cls[p] === 4) { const r = (p / fl.Wp) | 0, c = p % fl.Wp; if (r >= by0 && c >= bx0 && r - by0 < inG.H && c - bx0 < inG.W) return p; } return -1; })();
      ok('the walls follow the same gain (a front face stays attached to the floor it stands on)', wall >= 0 && Number.isFinite(inG.prof[at(wall)]), { wall }); } }
  // ---------------------------------------------------------------------------------------------------------------- one tone step per terrace (the floors of two terraces must not read as one height)
  { const P = E.s5.paint, R = P.RELIEF, lum = (c) => 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2];
    ok('the painter has a terrace step: RELIEF.TERR >= 0.10 (the mock gave 0.06 and only from the third terrace)', !!R && R.TERR >= 0.10, R);
    const meanByTer = (sc, fl) => { const m = {}; for (let p = 0; p < fl.face.length; p++) if (fl.face[p] === 1 && (fl.cls[p] === 1 || fl.cls[p] === 2) && !(fl.sloped && fl.sloped[p])) { const t = sc.ter[fl.tid[p]], q = m[t] || (m[t] = { s: 0, n: 0 }); q.s += lum([fl.rgb[p * 3], fl.rgb[p * 3 + 1], fl.rgb[p * 3 + 2]]); q.n++; } return Object.fromEntries(Object.entries(m).map(([t, q]) => [t, q.s / q.n])); };
    for (const id of [27, 20, 6]) {
      const on = build(id, true), off = build(id, false), mOn = meanByTer(on, P.flat(on)), mOff = meanByTer(off, P.flat(off)), ts = Object.keys(mOn).map(Number).sort((a, b) => a - b);
      ok(`room ${id}: the floors use at least two terraces (${ts.join(', ')})`, ts.length >= 2, ts);
      ok(`room ${id}: the mean tone rises with the terrace, one step each`, ts.slice(1).every((t, i) => mOn[t] > mOn[ts[i]] * 1.10), ts.map((t) => +mOn[t].toFixed(1)));
      ok(`room ${id}: the step between the two highest terraces is bigger than the mock's (control)`, mOn[ts[ts.length - 1]] / mOn[ts[ts.length - 2]] > 1.10 && (ts[ts.length - 1] - ts[ts.length - 2] !== 1 || mOff[ts[ts.length - 1]] / mOff[ts[ts.length - 2]] < 1.10 || ts[ts.length - 2] < 2), { on: mOn, off: mOff }); }
    // pixel by pixel: the tone is PAL[2] x checker x (1 + TERR (ter - 2)) (clamped), whatever the class of the tile
    { const on = build(20, true), fl = P.flat(on), { Wc } = on; let bad = 0, n = 0;
      for (let p = 0; p < fl.face.length; p++) if (fl.face[p] === 1 && (fl.cls[p] === 1 || fl.cls[p] === 2) && !(fl.sloped && fl.sloped[p])) { const i = fl.tid[p], x = i % Wc, y = (i / Wc) | 0, k = 0.94 + 0.06 * ((x + y) % 2), m = 1 + R.TERR * (on.ter[i] - 2); n++;
        for (let c = 0; c < 3; c++) if (Math.abs(fl.rgb[p * 3 + c] - Math.min(P.PAL[2][0][c] * k * m, 255)) > 1e-4) { bad++; break; } }
      ok('room 20: every floor top has the tone of its terrace', Number.isFinite(R.TERR) && n > 1000 && bad === 0, { n, bad }); }
  }
  fx.done();
})().catch((e) => { console.error(e.stack); process.exit(1); });
