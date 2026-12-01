/* STAGE 5 (mode 7), TALUD (docs/crystallizers/07-stage5/README.md 1.8): the node gate of the talud option of the 2.5D pass. OPT-IN like V6: `E.s5.scene.build(.., { talud: true })` and the paint that reads `sc.talud`;
   with the option off (the default of the modules) the id buffer of every room is the mock's byte for byte (tools/test_scene25d*.js keep their goldens).
   WHAT THE OPTION DOES (user's words, 2026-11-26 .. 2026-12-01): "planimetrica con talud", the tile is "un cuadrado grande al que se le corta la punta", the result "se hace mas grande hacia los pies"; the talud gives the walls an inclination
   (so the side walls show) and gives thickness to walls and pillars; the pillar is "ancho en el top y delgado en la base".
   OUR READING (every number is a PROV hypothesis in E.s5.scene.TALUD, nothing in the project defines "talud 2" numerically):
     WALLS: a wall tile leans in towards its top on every LATERAL side that does not touch another wall / pillar tile: the foot is flush with the tile, the top face is inset by TALUD.WALL * TALUD.UNIT_CELLS cells, and the leaning side
            is a new face (code 3) that is visible from the camera. Walls that touch walls (runs) keep the plain box.
     PILLARS: the cap keeps the full tile width, the shaft narrows to TALUD.PILLAR_BASE of the cap width (3.086 / 6 of the v4.6 pillars) over the top TALUD.PILLAR_FLARE of its height and is straight below (the flare is a capital: gradient 0 at the base, more towards the top).
   Run: node tools/test_scene25d_talud.js */
(async () => {
  const fx = await require('./s5_fixture.js').setup(['s5/paint']);
  const { E, S, terH, route, ok } = fx;
  const build = (id, talud) => E.s5.scene.build(S, id, { terH, ps: 2, route, talud });
  const same = (a, b) => a.length === b.length && a.every((v, i) => Object.is(v, b[i]) || Math.abs(v - b[i]) < 1e-12);
  const T = E.s5.scene.TALUD || {};
  ok('the TALUD constants exist (named PROV values)', T.WALL > 0 && T.UNIT_CELLS > 0 && T.PILLAR_BASE > 0 && T.PILLAR_BASE < 1 && T.PILLAR_FLARE > 0 && T.PILLAR_FLARE < 1, T);

  // the pixels of one tile in one buffer: { n[face], rows: { row: count of face f } }
  const pix = (sc, i, f) => { const { tid, face, Wp, Hp } = sc.paint, rows = new Map(); let n = 0, c0 = 1e9, c1 = -1;
    for (let r = 0; r < Hp; r++) for (let c = 0; c < Wp; c++) { const p = r * Wp + c; if (tid[p] === i && face[p] === f) { n++; rows.set(r, (rows.get(r) || 0) + 1); if (c < c0) c0 = c; if (c > c1) c1 = c; } }
    return { n, rows, c0, c1 }; };
  let pillarsChecked = 0, lateralChecked = 0, interiorChecked = 0;
  for (const id of [27, 20, 17, 6, 5]) {
    const off = build(id, false), def = E.s5.scene.build(S, id, { terH, ps: 2, route }), on = build(id, true), { Wc, Hc } = on, CL = on.CL, tag = `room ${id}`;
    ok(`${tag}: talud off = the default build (HT, CL, BASE, tid, face, area)`, same(off.HT, def.HT) && same(Array.from(off.CL), Array.from(def.CL)) && same(Array.from(off.paint.tid), Array.from(def.paint.tid)) && same(Array.from(off.paint.face), Array.from(def.paint.face)) && same(Array.from(off.paint.area), Array.from(def.paint.area)));
    ok(`${tag}: talud on says so`, on.talud === true && off.talud !== true);
    ok(`${tag}: talud on keeps the topology (walk, CL, HT, BASE, ter, pillars)`, same(Array.from(on.walk), Array.from(off.walk)) && same(Array.from(on.CL), Array.from(off.CL)) && same(on.HT, off.HT) && same(on.BASE, off.BASE) && same(Array.from(on.ter), Array.from(off.ter)) && on.pillars.length === off.pillars.length);
    ok(`${tag}: talud on never covers more floor (visibility mean)`, on.visibility.mean >= off.visibility.mean - 1e-12, { on: on.visibility.mean, off: off.visibility.mean });
    const lat = on.paint.face.reduce((n, f) => n + (f === 3 ? 1 : 0), 0), lat0 = off.paint.face.reduce((n, f) => n + (f === 3 ? 1 : 0), 0);
    ok(`${tag}: lateral faces (code 3) exist only with the talud`, lat0 === 0 && lat > 0, { lat, lat0 });

    // a wall tile free on its left side (the neighbour is not wall / pillar) with a visible front face
    const solid = (j) => CL[j] === 4 || CL[j] === 5;
    let wl = -1, wi = -1;
    for (let y = 0; y < Hc && wl < 0; y++) for (let x = 1; x < Wc - 1; x++) { const i = y * Wc + x; if (CL[i] !== 4 || solid(i - 1) || solid(i + 1)) continue; const a = pix(off, i, 1), b = pix(off, i, 2); if (a.n > 8 && b.n > 40) { wl = i; break; } }
    if (wl >= 0) { lateralChecked++;
      const a = pix(off, wl, 1), b = pix(on, wl, 1), l = pix(on, wl, 3), f0 = pix(off, wl, 2), f1 = pix(on, wl, 2), inset = on.hyp.LEAN;
      ok(`${tag}: a wall tile free on both sides leans: the top face is inset by hyp.LEAN px per side`, inset >= 1 && b.n < a.n && b.c0 >= a.c0 + inset - 1 && b.c1 <= a.c1 - inset + 1, { inset, off: [a.n, a.c0, a.c1], on: [b.n, b.c0, b.c1] });
      ok(`${tag}: ... and the leaning sides are lateral faces inside the old silhouette`, l.n > 0 && l.c0 >= a.c0 && l.c1 <= a.c1, { lat: [l.n, l.c0, l.c1], top: [a.c0, a.c1] });
      const rowsOn = [...f1.rows.keys()], foot = Math.max(...rowsOn), footOff = Math.max(...f0.rows.keys());
      ok(`${tag}: ... the foot of the wall stays flush with the tile (the front face keeps its full width at the foot row)`, foot === footOff && f1.rows.get(foot) === f0.rows.get(footOff), { foot, footOff, on: f1.rows.get(foot), off: f0.rows.get(footOff) }); }
    // a wall tile inside a run (wall on both sides): unchanged
    let wr = -1;
    for (let y = 0; y < Hc && wr < 0; y++) for (let x = 1; x < Wc - 1; x++) { const i = y * Wc + x; if (CL[i] !== 4 || !solid(i - 1) || !solid(i + 1)) continue; if (pix(off, i, 1).n > 8) { wr = i; break; } }
    if (wr >= 0) { interiorChecked++;
      ok(`${tag}: a wall tile inside a run keeps the plain box (top, front, no lateral face)`, pix(on, wr, 1).n === pix(off, wr, 1).n && pix(on, wr, 2).n === pix(off, wr, 2).n && pix(on, wr, 3).n === 0, { top: [pix(on, wr, 1).n, pix(off, wr, 1).n], front: [pix(on, wr, 2).n, pix(off, wr, 2).n] }); }
    // a pillar: the cap keeps its width, the shaft narrows towards the foot
    const q = on.pillars.find((p) => { const i = p.y * Wc + p.x; const a = pix(off, i, 2); return a.rows.size >= 40 && pix(off, i, 1).n > 8; });   // a pillar whose shaft shows at least 40 rows (the others end mid-flare, hidden by the tile in front)
    if (q) { pillarsChecked++; const i = q.y * Wc + q.x, a = pix(off, i, 2), b = pix(on, i, 2), rows = [...a.rows.keys()].sort((m, n) => m - n), top = rows[0], bot = rows[rows.length - 1];
      ok(`${tag}: a pillar keeps the width of its cap`, pix(on, i, 1).n === pix(off, i, 1).n, { on: pix(on, i, 1).n, off: pix(off, i, 1).n });
      const wTop = (b.rows.get(top) || 0) / a.rows.get(top), wBot = (b.rows.get(bot) || 0) / a.rows.get(bot);
      ok(`${tag}: a pillar is wide at the top and thin at the foot (shaft width / cap width)`, wTop > 0.9 && wBot > 0 && wBot < T.PILLAR_BASE + 0.15, { wTop, wBot, base: T.PILLAR_BASE });
      const flareRows = Math.ceil(T.PILLAR_FLARE * E.s5.scene.HYP.PILLAR_H * E.s5.scene.HYP.CELL), low = rows.slice(flareRows + 2).map((r) => b.rows.get(r) || 0);   // the rows well below the flare
      ok(`${tag}: the shaft of a pillar is straight below the flare (gradient 0 at the base): same width, +-1 px`, low.length >= 3 && Math.max(...low) - Math.min(...low) <= 1, { low, flare: T.PILLAR_FLARE });
      ok(`${tag}: the pillar shaft narrows monotonically`, rows.every((r, k) => k === 0 || (b.rows.get(r) || 0) <= (b.rows.get(rows[k - 1]) || 0)), rows.map((r) => b.rows.get(r) || 0)); }

    // the paint: lateral faces are coloured darker than their top, with a finite Z
    const fl = E.s5.paint.flat(on), n = fl.face.length; let bad = 0, dark = 0, tot = 0;
    for (let p = 0; p < n; p++) { if (!fl.face[p]) continue; if (!Number.isFinite(fl.Z[p])) bad++; if (fl.face[p] === 3) { tot++; const L = fl.rgb[p * 3] + fl.rgb[p * 3 + 1] + fl.rgb[p * 3 + 2], t = on.paint.tid[p], pal = E.s5.paint.PAL[on.CL[t]][1]; if (L < 0.92 * (pal[0] + pal[1] + pal[2])) dark++; } }
    ok(`${tag}: every painted pixel has a finite Z (lateral faces included)`, bad === 0, { bad });
    ok(`${tag}: lateral faces are darker than the brightest front tone of their class`, tot > 0 && dark === tot, { tot, dark });
  }
  ok('the gate saw a lateral wall, an interior wall and a pillar', lateralChecked > 0 && interiorChecked > 0 && pillarsChecked > 0, { lateralChecked, interiorChecked, pillarsChecked });

  // PILLAR BASE AS AN OPTION (the page's slider, [U] 2026-12-01 13:28: "se ve mejor" than 0.51, "puede ser un slider"): opts.taludPillar = the shaft width / cap width of the talud pillars, clamped to 0.3 .. 1, absent = TALUD.PILLAR_BASE
  ok('the default PILLAR_BASE is 0.70 (the value [U] preferred on the sheet of 0.51 | 0.70 | 0.85)', Math.abs(T.PILLAR_BASE - 0.7) < 1e-12, T.PILLAR_BASE);
  let basesChecked = 0;
  for (const id of [17, 6, 20]) {
    const bp = (v, talud = true) => E.s5.scene.build(S, id, { terH, ps: 2, route, talud, taludPillar: v }), off = build(id, false), dflt = build(id, true), lo = bp(0.4), hi = bp(0.9), tag = `room ${id}`, Wc = lo.Wc;
    const q = lo.pillars.find((p) => { const i = p.y * Wc + p.x; return pix(off, i, 2).rows.size >= 40 && pix(off, i, 1).n > 8; });
    if (q) { basesChecked++; const i = q.y * Wc + q.x, rowsOf = (sc) => pix(sc, i, 2).rows, bot = Math.max(...rowsOf(off).keys()), top = Math.min(...rowsOf(off).keys());
      ok(`${tag}: taludPillar sets the width of the foot of a pillar (0.4 < default 0.7 < 0.9)`, rowsOf(lo).get(bot) < rowsOf(dflt).get(bot) && rowsOf(dflt).get(bot) < rowsOf(hi).get(bot), { lo: rowsOf(lo).get(bot), dflt: rowsOf(dflt).get(bot), hi: rowsOf(hi).get(bot) });
      ok(`${tag}: ... and the cap keeps its width whatever the value`, rowsOf(lo).get(top) === rowsOf(hi).get(top) && rowsOf(lo).get(top) === rowsOf(dflt).get(top), { lo: rowsOf(lo).get(top), hi: rowsOf(hi).get(top), dflt: rowsOf(dflt).get(top) }); }
    ok(`${tag}: absent taludPillar = taludPillar TALUD.PILLAR_BASE (the default build)`, same(Array.from(bp(T.PILLAR_BASE).paint.tid), Array.from(dflt.paint.tid)) && same(Array.from(bp(T.PILLAR_BASE).paint.face), Array.from(dflt.paint.face)));
    ok(`${tag}: without the talud the option changes nothing (the mock byte for byte)`, same(Array.from(bp(0.4, false).paint.tid), Array.from(off.paint.tid)) && same(Array.from(bp(0.4, false).paint.face), Array.from(off.paint.face)) && bp(0.4, false).talud !== true);
    ok(`${tag}: out-of-range values clamp to 0.3 .. 1 and a non-number is ignored`, same(Array.from(bp(5).paint.face), Array.from(bp(1).paint.face)) && same(Array.from(bp(0).paint.face), Array.from(bp(0.3).paint.face)) && same(Array.from(bp(NaN).paint.face), Array.from(dflt.paint.face)) && same(Array.from(bp('0.4').paint.face), Array.from(dflt.paint.face)));
    ok(`${tag}: the build reports the pillar base it used (hyp.PILLAR_BASE)`, lo.hyp.PILLAR_BASE === 0.4 && dflt.hyp.PILLAR_BASE === T.PILLAR_BASE && off.hyp.PILLAR_BASE === undefined, { lo: lo.hyp.PILLAR_BASE, dflt: dflt.hyp.PILLAR_BASE, off: off.hyp.PILLAR_BASE });
  }
  ok('the gate saw a pillar whose shaft shows, to compare the bases', basesChecked > 0, { basesChecked });
  fx.done();
})();
