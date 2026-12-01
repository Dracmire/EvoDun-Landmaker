/* STAGE 5 (mode 7), V7.3 "STAIRS" (docs/crystallizers/07-stage5/README.md 1.8, V7.3; [U] 2026-12-01 14:30, "terminemos los pases aqui" after asking for "more stair steps + railings with talud"): the node gate of the two stair options of the 2.5D pass.
   (a) TREADS: `E.s5.scene.build(.., { relief: true, treads: true })` and the paint that reads `sc.treads`: the sloped surface of a connector (V6 relief) is tinted as a flight of treads, each period a light lip, a plain tread and a darker riser
       (the riser is the face of the higher tread, so it sits at the LOWER edge of the period, the one that faces the camera). TONE ONLY: tid, face and Z do not change, so the depth pass needs nothing.
   OPT-IN at module level (absent = the V6 / V7 frame byte for byte); it needs the relief (the sloped surface is the relief's). Every number is PROV (E.s5.paint.TREAD).
   Run: node tools/test_scene25d_stairs.js */
(async () => {
  const fx = await require('./s5_fixture.js').setup(['s5/paint']);
  const { E, S, terH, route, ok } = fx;
  const same = (a, b) => a.length === b.length && a.every((v, i) => Object.is(v, b[i]) || Math.abs(v - b[i]) < 1e-12);
  const B = (id, x) => E.s5.scene.build(S, id, { terH, ps: 2, route, relief: true, talud: true, taludOverlap: true, taludSub: true, ...x });
  const TR = E.s5.paint.TREAD || {};
  ok('the TREAD constants exist (named PROV values: treads per tile, lip, riser)', TR.PER_TILE >= 1 && TR.LIP > 0 && TR.LIP_W > 0 && TR.LIP_W < 1 && TR.RISER > 0 && TR.RISER < 1 && TR.RISER_W > 0 && TR.RISER_W + TR.LIP_W < 1, TR);
  let roomsWithStairs = 0;
  for (const id of [27, 20, 17, 6, 5]) {
    const base = B(id, {}), tre = B(id, { treads: true }), tag = `room ${id} (treads)`;
    const fb = E.s5.paint.flat(base), ft = E.s5.paint.flat(tre), n = fb.sloped ? fb.sloped.length : 0;
    ok(`${tag}: absent treads = the V7.2 frame (rgb, Z, face, cls) and the scene does not report them`, base.treads !== true && same(Array.from(E.s5.paint.flat(B(id, { treads: false })).rgb), Array.from(fb.rgb)) && same(Array.from(ft.Z), Array.from(fb.Z)) && same(Array.from(ft.face), Array.from(fb.face)) && same(Array.from(ft.cls), Array.from(fb.cls)));
    ok(`${tag}: treads on says so and keeps the buffers (tid, face), the topology and the Z`, tre.treads === true && same(Array.from(tre.paint.tid), Array.from(base.paint.tid)) && same(Array.from(tre.paint.face), Array.from(base.paint.face)) && same(tre.HT, base.HT) && same(Array.from(tre.CL), Array.from(base.CL)) && same(Array.from(ft.Z), Array.from(fb.Z)));
    // without the relief there is no sloped surface: the option is a no-op and does not report itself
    const nr = E.s5.scene.build(S, id, { terH, ps: 2, route, talud: true, treads: true }), nr0 = E.s5.scene.build(S, id, { terH, ps: 2, route, talud: true });
    ok(`${tag}: without the relief the option changes nothing`, nr.treads !== true && same(Array.from(E.s5.paint.flat(nr).rgb), Array.from(E.s5.paint.flat(nr0).rgb)));
    let slopedN = 0, changed = 0, strayN = 0, over = 0, sumRatio = 0, lipN = 0, risN = 0;
    for (let p = 0; p < n; p++) { const s = fb.sloped[p]; if (s) slopedN++;
      const d = Math.abs(ft.rgb[p * 3] - fb.rgb[p * 3]) + Math.abs(ft.rgb[p * 3 + 1] - fb.rgb[p * 3 + 1]) + Math.abs(ft.rgb[p * 3 + 2] - fb.rgb[p * 3 + 2]);
      if (d > 1e-9) { changed++; if (!s) strayN++; }
      if (s) { const r = fb.rgb[p * 3] > 0 ? ft.rgb[p * 3] / fb.rgb[p * 3] : 1; sumRatio += r; if (r > 1 + TR.LIP / 2) lipN++; else if (r < 1 - TR.RISER / 2) risN++; if (ft.rgb[p * 3] > 255 + 1e-6 || ft.rgb[p * 3 + 1] > 255 + 1e-6 || ft.rgb[p * 3 + 2] > 255 + 1e-6) over++; } }
    if (slopedN === 0) { ok(`${tag}: no stair in this room (nothing to tint)`, changed === 0, { changed }); continue; }
    roomsWithStairs++;
    ok(`${tag}: only the pixels of the sloped surface change (none elsewhere) and something changes`, strayN === 0 && changed > 0, { strayN, changed, slopedN });
    ok(`${tag}: no channel goes past 255`, over === 0, { over });
    const mean = sumRatio / slopedN;
    ok(`${tag}: the tint keeps the mean tone of the stair within -6 % .. +2 % (lips and risers balance)`, mean > 0.94 && mean < 1.02, { mean });
    ok(`${tag}: lips and risers are both present and their shares follow the constants (+- 0.12)`, Math.abs(lipN / slopedN - TR.LIP_W) < 0.12 && Math.abs(risN / slopedN - TR.RISER_W) < 0.12 && lipN > 0 && risN > 0, { lip: lipN / slopedN, riser: risN / slopedN, TR });
    // the order inside a column of the stair, from the far / high end (top of the picture) to the near / low end: tread -> lip -> riser -> tread -> ...  (the lip is the light nosing at the near edge of a tread, the riser is the dark face that drops from it toward the camera);
    // so a riser is never followed by a lip and a lip is never followed by a plain tread (a tread may jump straight to the riser when the lip is thinner than one pixel row)
    const { Wp, Hp } = tre.paint; let bad = 0, cols = 0, runs = 0, riserRuns = 0;
    for (let c = 0; c < Wp; c++) { const seq = [];
      for (let r = 0; r < Hp; r++) { const p = r * Wp + c; if (!fb.sloped[p]) continue;
        const q = fb.rgb[p * 3] > 0 ? ft.rgb[p * 3] / fb.rgb[p * 3] : 1, k = q > 1 + TR.LIP / 2 ? 0 : (q < 1 - TR.RISER / 2 ? 2 : 1); seq.push([r, k]); }
      if (seq.length < 8) continue; cols++;
      for (let j = 1; j < seq.length; j++) { if (seq[j][0] !== seq[j - 1][0] + 1) continue; const a = seq[j - 1][1], b = seq[j][1]; if (a === b) continue; runs++;
        const okStep = (a === 1 && b === 0) || (a === 0 && b === 2) || (a === 2 && b === 1) || (a === 1 && b === 2); if (!okStep) bad++; if (a !== 2 && b === 2) riserRuns++; } }
    ok(`${tag}: along the stair (far to near) the order is tread -> lip -> riser (never a riser straight into a lip, never a lip into a tread)`, cols > 0 && bad === 0 && riserRuns > 0, { cols, bad, runs, riserRuns });
  }
  // V7.4: the number of treads per tile row is a parameter (treadsN, 1 .. 5, default 3)
  { const id = 17, base = B(id, {}), fb = E.s5.paint.flat(base), { Wp, Hp } = base.paint;
    const risers = (n) => { const sc = B(id, { treads: true, ...(n === undefined ? {} : { treadsN: n }) }), ft = E.s5.paint.flat(sc); let best = 0;
      for (let c = 0; c < Wp; c++) { let runs = 0, prev = false, len = 0; for (let r = 0; r < Hp; r++) { const p = r * Wp + c; if (!fb.sloped[p]) { prev = false; continue; } len++; const q = fb.rgb[p * 3] > 0 ? ft.rgb[p * 3] / fb.rgb[p * 3] : 1, ris = q < 1 - TR.RISER / 2; if (ris && !prev) runs++; prev = ris; } if (len > 40) best = Math.max(best, runs); }
      return { sc, runs: best }; };
    const r1 = risers(1), r3 = risers(3), r5 = risers(5), rd = risers();
    ok('treadsN: the scene reports it (default 3) and the treads per stair follow it (1, 3, 5 give about 1 : 3 : 5 risers on the same column)', rd.sc.treadsN === 3 && r1.sc.treadsN === 1 && r5.sc.treadsN === 5 && r3.runs / r1.runs > 2.2 && r3.runs / r1.runs < 3.8 && r5.runs / r3.runs > 1.3 && r5.runs / r3.runs < 2.0, { r1: r1.runs, r3: r3.runs, r5: r5.runs });
    const rgbD = E.s5.paint.flat(rd.sc).rgb, rgb3 = E.s5.paint.flat(r3.sc).rgb;
    ok('treadsN: absent = 3 byte for byte, and out of range is clamped (0 = 1, 9 = 5, NaN = 3)', same(Array.from(rgbD), Array.from(rgb3)) && B(id, { treads: true, treadsN: 0 }).treadsN === 1 && B(id, { treads: true, treadsN: 9 }).treadsN === 5 && B(id, { treads: true, treadsN: NaN }).treadsN === 3); }
  ok('at least one of the five rooms has a stair to tint', roomsWithStairs > 0, { roomsWithStairs });
  fx.done();
})();
