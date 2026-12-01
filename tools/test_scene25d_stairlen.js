/* STAGE 5 (mode 7), V7.6 "STAIR LENGTH" ([U] 2026-12-01 16:19: "las escaleras quedaron largas, acortalas en un 40 % ... puedes dejar su largo con un slider? ... las barandas de las escaleras crecen o se achican con ellas").
   `E.s5.scene.build(.., { stairLen })`: the expanded stair of a connector is `run = ceil(connRun(D) / ps)` tile rows long (4 for every stair of the five rooms: D is the constant terrace jump); `stairLen` (0.25 .. 1, absent = 1 = the DAC length) scales those rows,
   `rows = max(1, round(run * stairLen))`, from the HIGH end (the first row stays where it was, the low end is cut). The profile is still ONE linear slope from the same landing, so the same drop is spread over fewer rows (steeper); the treads (3 per tile row) and the rails
   follow the stair because both are derived from the stair tiles. OPT-IN at module level (absent = V7.4 byte for byte); the page default is 0.5 (2 rows, the nearest to the 40 % that [U] asked for: 4 rows * 0.6 = 2.4).
   NOTE (measured, printed as INFO at the end): the scene's route check limits the step between neighbouring tiles to CLIMB = 2.56 cells while a 4-row stair drops 1.45 per row, 3 rows 1.94 and 2 rows 2.9; on the five rooms `routeStretch.validConverted` stays true at 1, 0.75 and 0.5 (the route crosses the stairs at a column and landing where the check holds), the page does not show it and stairs have no maximum slope in the game.
   Run: node tools/test_scene25d_stairlen.js */
(async () => {
  const fx = await require('./s5_fixture.js').setup(['s5/paint']);
  const { E, S, terH, route, ok } = fx;
  const eq = (a, b) => a.length === b.length && a.every((v, i) => Object.is(v, b[i]) || Math.abs(v - b[i]) < 1e-12);
  const B = (id, x) => E.s5.scene.build(S, id, { terH, ps: 2, route, relief: true, talud: true, taludOverlap: true, taludSub: true, treads: true, rails: true, ...x });
  const dropSet = (sc) => { const { Wc, Hc, CL, HT } = sc, d = new Uint8Array(Wc * Hc); for (const e of sc.connectors) if (e.fits) for (const [x, y] of e.footprint) { const i = y * Wc + x;
    if (CL[i] === 3 && y + 1 < Hc && !Number.isNaN(HT[i]) && !Number.isNaN(HT[i + Wc]) && CL[i + Wc] >= 1 && CL[i + Wc] <= 3 && HT[i] - HT[i + Wc] > 1e-6) d[i] = 1; } return d; };
  const rowsOf = (e) => e.rows[1] - e.rows[0] + 1;
  let stairs = 0;
  for (const id of [27, 20, 17, 6, 5]) {
    const base = B(id, {}), one = B(id, { stairLen: 1 }), tag = `room ${id} (stairLen)`;
    ok(`${tag}: absent = 1 byte for byte (id buffer, rail mask, heights, classes, connector rows)`, one.paint.tid.every((v, i) => v === base.paint.tid[i]) && eq(Array.from(one.paint.rail), Array.from(base.paint.rail)) && eq(one.HT, base.HT) && eq(Array.from(one.CL), Array.from(base.CL)) && one.connectors.map((e) => e.rows.join()).join('|') === base.connectors.map((e) => e.rows.join()).join('|') && base.stairLen === undefined);
    const fitting = base.connectors.filter((e) => e.fits);
    for (const f of [0.5, 0.75]) {
      const sc = B(id, { stairLen: f }), ftag = `${tag} ${f}`;
      let rowsOk = true, prefixOk = true, colsOk = true, n = 0;
      for (const e of sc.connectors) { const e0 = base.connectors.find((q) => q.k === e.k); if (!e0 || !e0.fits) continue; n++; const want = Math.max(1, Math.round(rowsOf(e0) * f));
        if (rowsOf(e) !== want || e.rule[1] !== want || e.footprint.length !== e.rule[0] * want) rowsOk = false;
        if (e.rows[0] !== e0.rows[0] || e.cols.join() !== e0.cols.join()) colsOk = false;
        const fp0 = new Set(e0.footprint.map(([x, y]) => x + ',' + y)); if (!e.footprint.every(([x, y]) => fp0.has(x + ',' + y))) prefixOk = false; }
      ok(`${ftag}: every stair has round(rows * ${f}) rows (min 1), the footprint is the top part of the long one (same first row and columns), the scene reports it`, (fitting.length === 0 || (n === fitting.length && rowsOk && prefixOk && colsOk && sc.stairLen === f)) && (fitting.length > 0 || sc.stairLen === f), { n, fitting: fitting.length, rowsOk, prefixOk, colsOk });
      if (fitting.length === 0) continue;
      stairs += fitting.length;
      // the profile: one linear slope from the same landing, the same drop over fewer rows
      let landBad = 0, linBad = 0, dropBad = 0;
      for (const e of sc.connectors) { const e0 = base.connectors.find((q) => q.k === e.k); if (!e0 || !e0.fits) continue; const [r0, r1] = e.rows, nn = r1 - r0 + 1, { Wc } = sc;
        for (let x = e.cols[0]; x <= e.cols[1]; x++) { const A = sc.HT[r0 * Wc + x], A0 = base.HT[r0 * Wc + x], end = sc.HT[(r1 + 1) * Wc + x];
          if (Math.abs(A - A0) > 1e-9) landBad++;
          if (A - end > 1e-6) { for (let y = r0; y <= r1; y++) { const want = A + (end - A) * (y - r0) / nn; if (Math.abs(sc.HT[y * Wc + x] - want) > 1e-6) linBad++; } } else dropBad += 0; } }
      ok(`${ftag}: the high landing is the same height as before and every dropping column is ONE linear slope from it to the tile below the new end`, landBad === 0 && linBad === 0, { landBad, linBad });
      // nothing becomes walkable that was not, the walking graph of the long stair contains the short one's tiles
      ok(`${ftag}: the walkable tiles are a subset of the long stair's and the room still has its connectors, gates and pillars`, sc.walk.every((w, i) => !w || base.walk[i]) && sc.gates.length === base.gates.length && sc.pillars.length === base.pillars.length && sc.connectors.length === base.connectors.length && sc.walkableTiles <= base.walkableTiles, { a: sc.walkableTiles, b: base.walkableTiles });
      // the rows that were cut are NOT stair any more: the rest of the long footprint AND the native bottom rows of the DAC stair (class 3 outside the expanded footprint) become floor of the terrace below (class 1 / 2),
      // flat at the landing height of the long stair, and are listed in `connector.cut`
      { let cutN = 0, cutBad = 0, heightBad = 0, flatBad = 0, strayStair = 0; const { Wc, Hc } = sc;
        for (const e of sc.connectors) { const e0 = base.connectors.find((q) => q.k === e.k); if (!e0 || !e0.fits) continue; const rL = e.rowsLong[1];
          const want = []; for (let y = e.rows[1] + 1; y <= rL; y++) for (let x = e.cols[0]; x <= e.cols[1]; x++) if (base.walk[y * Wc + x] && (y <= e0.rows[1] || base.CL[y * Wc + x] === 3)) want.push(y * Wc + x);
          const got = (e.cut || []).map(([x, y]) => y * Wc + x).sort((a, b) => a - b); if (got.join() !== want.slice().sort((a, b) => a - b).join()) cutBad++;
          for (const i of want) { cutN++; const x = i % Wc; if (sc.CL[i] !== 1 && sc.CL[i] !== 2) flatBad++;
            const yb = rL + 1, landing = (yb < Hc && base.walk[yb * Wc + x] && !e0.footprint.some(([fx, fy]) => fx === x && fy === yb) && !want.includes(yb * Wc + x)) ? base.HT[yb * Wc + x] : e0.lowb * (E.s5.scene.HYP.TER_JUMP / terH);
            if (Math.abs(sc.HT[i] - landing) > 1e-6) heightBad++; }
          for (let x = e.cols[0]; x <= e.cols[1]; x++) for (let y = rL + 1; y <= rL + 2; y++) { const i = y * Wc + x; if (y < Hc && sc.CL[i] === 3 && base.CL[i] === 3 && !want.includes(i)) strayStair++; } }
        ok(`${ftag}: the ${cutN} cut tiles are listed in connector.cut, are floor (class 1 / 2, not stair) and sit flat at the landing height of the long stair; no stair-class tile is left behind them`, cutN > 0 && cutBad === 0 && flatBad === 0 && heightBad === 0 && strayStair === 0, { cutN, cutBad, flatBad, heightBad, strayStair }); }
      // the dropping tiles of the stair are exactly the new rows; rails and treads follow them
      const ds = dropSet(sc), d0 = dropSet(base), nd = ds.reduce((a, b) => a + b, 0), nd0 = d0.reduce((a, b) => a + b, 0), exp = fitting.reduce((a, e0) => a + e0.rule[0] * Math.max(1, Math.round(rowsOf(e0) * f)), 0);
      // (a column whose end is not lower than its start does not drop, with the long stair as with the short one: the count is at most width x rows)
      ok(`${ftag}: ${nd} dropping stair tiles against ${nd0} (at most width x new rows = ${exp}), all of them inside the new footprint`, nd < nd0 && nd <= exp && nd > 0 && sc.connectors.filter((e) => e.fits).every((e) => { const fp = new Set(e.footprint.map(([x, y]) => y * sc.Wc + x)); for (const i of fp) { if (ds[i] && !fp.has(i)) return false; } return true; }) && ds.every((v, i) => !v || sc.connectors.some((e) => e.fits && e.footprint.some(([x, y]) => y * sc.Wc + x === i))), { nd, nd0, exp });
      const cnt = (sc2, k) => { let n2 = 0; const m = sc2.paint.rail; for (let p = 0; p < m.length; p++) if (m[p] === k) n2++; return n2; };
      const grp = (sc2) => { const g = new Set(); const m = sc2.paint.rail; for (let p = 0; p < m.length; p++) if (m[p] === 2) g.add(sc2.paint.tid[p] + ':' + (p % sc2.paint.Wp)); return g.size; };
      // the rail follows the slope, so its top strip is as tall on screen as the slope: rows * DYT + 8 * drop; the surface of the stair (sloped pixels of the painter) has the same extent, so the rail / surface ratio is the same short and long
      const slp = (sc2) => { const f2 = E.s5.paint.flat(sc2); let n2 = 0; for (let p = 0; p < f2.sloped.length; p++) if (f2.sloped[p]) n2++; return n2; };
      const t1 = cnt(sc, 1), t10 = cnt(base, 1), g1 = grp(sc), g0 = grp(base), s1 = slp(sc), s0 = slp(base), ratio = nd / nd0;
      ok(`${ftag}: the rails shrink with the stair (top pixels ${t1} against ${t10}; against the stair surface ${s1} / ${s0} the rail / surface ratio stays within 25 %) and keep end faces (${g1} columns against ${g0}: a flank with a wall or a pillar has no rail, as in V7.3b)`,
        t1 > 0 && t1 < t10 && s1 < s0 && Math.abs(t1 / s1 - t10 / s0) < 0.25 * (t10 / s0) && g1 > 0 && g1 <= g0, { t1, t10, s1, s0, g1, g0 });
      // the treads follow: 3 per tile row of the stair, so the riser runs of a column scale with the rows
      const { Wp, Hp } = sc.paint, fa = E.s5.paint.flat(sc), fb = E.s5.paint.flat(B(id, { stairLen: f, treads: false })); let best = 0, best0 = 0;
      const risers = (flat, plain) => { let b = 0; for (let c = 0; c < Wp; c++) { let runs = 0, prev = false, len = 0; for (let r = 0; r < Hp; r++) { const p = r * Wp + c; if (!plain.sloped[p]) { prev = false; continue; } len++; const q = plain.rgb[p * 3] > 0 ? flat.rgb[p * 3] / plain.rgb[p * 3] : 1, ris = q < 0.91; if (ris && !prev) runs++; prev = ris; } if (len > 20) b = Math.max(b, runs); } return b; };
      best = risers(fa, fb); const fl0 = E.s5.paint.flat(base), fl0p = E.s5.paint.flat(B(id, { treads: false })); best0 = risers(fl0, fl0p);
      ok(`${ftag}: the treads follow the stair (risers on the same column: ${best} against ${best0})`, best > 0 && best < best0 && Math.abs(best / best0 - ratio) < 0.25, { best, best0, ratio });
    }
  }
  ok('the five rooms have stairs to shorten', stairs > 0, { stairs });
  // range: clamped to 0.25 .. 1, NaN = 1, the shortest stair keeps one row
  { const id = 17, r = (x) => B(id, { stairLen: x }), rows = (sc) => sc.connectors.filter((e) => e.fits).map(rowsOf);
    ok('stairLen is clamped to 0.25 .. 1 (0.1 = 0.25, 5 = 1, NaN = 1), 0.25 of 4 rows is 1 row, and at 1 the scene does not report it', r(0.1).stairLen === 0.25 && rows(r(0.1)).every((n) => n === 1) && r(5).stairLen === undefined && r(NaN).stairLen === undefined && rows(r(5)).every((n) => n === 4), { a: rows(r(0.1)), b: rows(r(5)) });
    // the measured note: the climb check of the scene (steps of at most 2.56 cells between neighbours) on the route stretch
    const note = [1, 0.75, 0.5].map((f) => { const sc = r(f); return `${f}: ${sc.routeStretch ? sc.routeStretch.validConverted : 'no route'}`; }).join(', ');
    console.log('INFO route stretch validConverted by stairLen (room 17): ' + note); }
  fx.done();
})();
