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

  // V7.1 CONTINUOUS WALL UNDER THE PILLARS ([U] 2026-12-01 13:28 and 14:03: "el muro sur deberia tener un muro continuo ... el talud deja hoyos ... como un overlap"; "overlap default"): opts.taludOverlap draws, under every talud pillar,
  // the wall (or rail) the pillar replaced, full tile width and at its own height, BEFORE the pillar, so the narrow shaft no longer opens a notch that shows the floor behind. Opt-in at module level (absent = V7 byte for byte); the page turns it on.
  // opts.taludWall = the lean of the walls in the talud unit (0 .. 2, absent = TALUD.WALL): 0 = plain boxes.
  const rowOf = (sc, y, hh) => sc.hyp.DYT * y - E.s5.scene.HYP.CELL * hh + sc.paint.OFF;
  let underChecked = 0, notchesBefore = 0;
  for (const id of [27, 20, 17, 6, 5]) {
    const o = (x) => E.s5.scene.build(S, id, { terH, ps: 2, route, talud: true, ...x }), base = o({}), ov = o({ taludOverlap: true }), tag = `room ${id} (overlap)`, { Wc, Hc } = ov, { Wp, Hp, tid, face } = ov.paint, CT = ov.hyp.CT;
    ok(`${tag}: absent taludOverlap = the V7 talud build (tid, face)`, same(Array.from(o({ taludOverlap: false }).paint.tid), Array.from(base.paint.tid)) && same(Array.from(o({ taludOverlap: false }).paint.face), Array.from(base.paint.face)) && base.paint.under === undefined && base.WTOP === undefined);
    ok(`${tag}: without the talud the option changes nothing (the mock byte for byte)`, same(Array.from(E.s5.scene.build(S, id, { terH, ps: 2, route, taludOverlap: true }).paint.tid), Array.from(build(id, false).paint.tid)) && E.s5.scene.build(S, id, { terH, ps: 2, route, taludOverlap: true }).paint.under === undefined);
    ok(`${tag}: it keeps the topology (walk, CL, HT, BASE, ter, pillars)`, same(Array.from(ov.walk), Array.from(base.walk)) && same(Array.from(ov.CL), Array.from(base.CL)) && same(ov.HT, base.HT) && same(ov.BASE, base.BASE) && same(Array.from(ov.ter), Array.from(base.ter)) && JSON.stringify(ov.pillars) === JSON.stringify(base.pillars));
    ok(`${tag}: it reports itself (hyp.OVERLAP, paint.under, WTOP)`, ov.hyp.OVERLAP === true && ov.paint.under instanceof Uint8Array && ov.paint.under.length === tid.length && ov.WTOP instanceof Float64Array && base.hyp.OVERLAP === undefined);
    // 1. the notches: for the pillars with a floor tile in front, the columns of the tile between the top of the wall it stands on and the floor must be painted in the overlap build (the LEAN px of a free side are the talud's cut corner, not a notch); the V7 build leaves them open on every pillar
    let open0 = 0, open1 = 0, n = 0, outside = 0;
    for (const q of ov.pillars) { const x = q.x, y = q.y, i = y * Wc + x; if (y + 1 >= Hc || !ov.walk[i + Wc]) continue; const wh = ov.WTOP[i], hs = ov.HT[i + Wc]; if (!(hs < wh - 1e-6)) continue;
      const sol = (j) => ov.CL[j] === 4 || ov.CL[j] === 5, lf = x === 0 || !sol(i - 1) ? ov.hyp.LEAN : 0, rf = x === Wc - 1 || !sol(i + 1) ? ov.hyp.LEAN : 0, c0 = Math.round(x * CT) + lf, c1 = Math.round((x + 1) * CT) - rf, ra = Math.round(rowOf(ov, y + 1, wh)) + 2, rb = Math.round(rowOf(ov, y + 1, hs)) - 2; if (rb <= ra) continue; n++;
      for (let r = ra; r < rb; r++) for (let c = c0; c < c1; c++) { const p = r * Wp + c; if (!ov.paint.face[p]) open1++; if (!base.paint.face[p]) open0++; } }
    notchesBefore += open0;
    ok(`${tag}: no open pixel left in the wall band of a pillar tile (columns of the tile, from the wall top to the floor)`, n > 0 ? open1 === 0 : true, { pillars: n, open1, open0 });
    ok(`${tag}: ... and the overlap only ever adds pixels (never removes a painted one)`, (() => { for (let p = 0; p < tid.length; p++) if (base.paint.face[p] && !face[p]) return false; return true; })());
    // 2. the pillar itself is drawn exactly as before, on top of the wall
    let same2 = true, onTop = 0; const pill = new Set(); for (const q of ov.pillars) pill.add(q.y * Wc + q.x);
    for (let p = 0; p < tid.length; p++) { const t = tid[p]; if (t >= 0 && pill.has(t) && !ov.paint.under[p]) { onTop++; if (base.paint.tid[p] !== t || base.paint.face[p] !== face[p]) same2 = false; } if (base.paint.tid[p] >= 0 && pill.has(base.paint.tid[p]) && (tid[p] !== base.paint.tid[p] || face[p] !== base.paint.face[p])) same2 = false; }
    ok(`${tag}: the pillar (cap and shaft) is pixel for pixel what it was, drawn over the wall`, same2 && onTop > 0, { onTop });
    // 3. the pixels that changed are all inside the columns of a pillar tile, and the wall pixels are marked under = 1
    let stray = 0, marked = 0, unmarked = 0; const colsOf = (t) => [Math.round((t % Wc) * CT), Math.round((t % Wc + 1) * CT)];
    for (let p = 0; p < tid.length; p++) { const diff = base.paint.tid[p] !== tid[p] || base.paint.face[p] !== face[p], u = ov.paint.under[p];
      if (u) { marked++; const c = p % Wp, [a, b] = colsOf(tid[p]); if (!pill.has(tid[p]) || c < a || c >= b) stray++; }
      if (diff) { const c = p % Wp; if (!u) unmarked++; let inCols = false; for (const q of ov.pillars) { const a = Math.round(q.x * CT), b = Math.round((q.x + 1) * CT); if (c >= a && c < b) { inCols = true; break; } } if (!inCols) stray++; } }
    ok(`${tag}: every changed pixel is a marked wall pixel inside the columns of a pillar tile`, stray === 0 && unmarked === 0 && marked > 0, { stray, unmarked, marked });
    // 4. the paint: wall class and finite Z
    const fl = E.s5.paint.flat(ov); let wallPx = 0, badZ = 0, badCls = 0;
    for (let p = 0; p < tid.length; p++) { if (!fl.face[p]) continue; if (!Number.isFinite(fl.Z[p])) badZ++; if (ov.paint.under[p]) { wallPx++; if (fl.cls[p] !== 4) badCls++; } }
    ok(`${tag}: the wall under a pillar is painted as wall (class 4) and every painted pixel has a finite Z`, wallPx > 0 && badZ === 0 && badCls === 0, { wallPx, badZ, badCls });
    ok(`${tag}: with the overlap off the paint has no under pixels (flat of the V7 build)`, E.s5.paint.flat(base).cls.every((c, p) => base.paint.face[p] ? c === base.CL[base.paint.tid[p]] : true));
    underChecked += n; }
  ok('the gate saw pillars with a floor in front and V7 left notches open on them', underChecked > 0 && notchesBefore > 0, { underChecked, notchesBefore });

  // taludWall: the lean of the walls (talud unit, 0 .. 2)
  for (const id of [17, 6]) {
    const o = (x) => E.s5.scene.build(S, id, { terH, ps: 2, route, talud: true, ...x }), d = o({}), z = o({ taludWall: 0 }), w2 = o({ taludWall: 2 }), tag = `room ${id}`, lat = (sc) => sc.paint.face.reduce((m, f) => m + (f === 3 ? 1 : 0), 0);
    ok(`${tag}: taludWall 0 = plain boxes (no lateral face, hyp.LEAN 0)`, lat(z) === 0 && z.hyp.LEAN === 0, { lat: lat(z), lean: z.hyp.LEAN });
    ok(`${tag}: taludWall 2 leans more than the default (hyp.LEAN 4 > 2) and has more lateral pixels`, w2.hyp.LEAN > d.hyp.LEAN && d.hyp.LEAN === 2 && lat(w2) > lat(d), { d: d.hyp.LEAN, w2: w2.hyp.LEAN, latD: lat(d), latW: lat(w2) });
    ok(`${tag}: absent taludWall = TALUD.WALL (the V7 build); out-of-range values clamp to 0 .. 2; a non-number is ignored`, same(Array.from(o({ taludWall: T.WALL }).paint.face), Array.from(d.paint.face)) && same(Array.from(o({ taludWall: 9 }).paint.face), Array.from(w2.paint.face)) && same(Array.from(o({ taludWall: -3 }).paint.face), Array.from(z.paint.face)) && same(Array.from(o({ taludWall: NaN }).paint.face), Array.from(d.paint.face)) && same(Array.from(o({ taludWall: '2' }).paint.face), Array.from(d.paint.face)));
    ok(`${tag}: without the talud taludWall changes nothing`, same(Array.from(E.s5.scene.build(S, id, { terH, ps: 2, route, taludWall: 2 }).paint.face), Array.from(build(id, false).paint.face)));
    ok(`${tag}: the overlap follows the lean (the wall under a pillar leans with taludWall too)`, o({ taludOverlap: true, taludWall: 0 }).paint.face.every((f) => f !== 3) && o({ taludOverlap: true }).paint.face.some((f) => f === 3)); }
  // V7.2 TALUD ON THE FLOOR STEPS ([U] 2026-12-01 14:30: "aun no veo el trabajo sobre el piso y los sub terrazas"): opts.taludSub gives the same cut corner to a FLOOR tile (class 1 / 2) that stands higher than a floor tile at its left or right
  // (a sub-terrace step of 1.28 cells or a terrace step of 3.25): the top is inset by hyp.LEAN_SUB px on that side and the slope is a lateral face (code 3) down to the height of the lower tile, so the step reads as a leaning side and not as a staircase of rectangles.
  // Opt-in at module level (needs the talud; absent = the V7.1 build byte for byte); the walls, pillars, connectors and doorways are not touched, and neither is the topology.
  const SUBMIN = T.SUB_MIN_DROP, LS = (E.s5.scene.build(S, 17, { terH, ps: 2, route, talud: true, taludSub: true }).hyp || {}).LEAN_SUB;
  ok('the TALUD constants of the floor steps exist (SUB_MIN_DROP in cells, SUB_UNIT) and the lean is 1 .. 4 px', SUBMIN > 0 && SUBMIN < 1.28 && T.SUB_UNIT > 0 && LS >= 1 && LS <= 4, { SUBMIN, SUB_UNIT: T.SUB_UNIT, LS });
  let subTiles = 0, subBoth = 0, subSmall = 0, subZ = 0;
  for (const id of [27, 20, 17, 6, 5]) {
    const o = (x) => E.s5.scene.build(S, id, { terH, ps: 2, route, talud: true, taludOverlap: true, ...x }), base = o({}), sub = o({ taludSub: true }), tag = `room ${id} (floor steps)`, { Wc, Hc, CL, HT } = sub, { Wp, tid, face } = sub.paint, CT = sub.hyp.CT, LN = sub.hyp.LEAN_SUB;
    ok(`${tag}: absent taludSub = the V7.1 build (tid, face, area) and it reports no floor lean`, same(Array.from(o({ taludSub: false }).paint.tid), Array.from(base.paint.tid)) && same(Array.from(o({ taludSub: false }).paint.face), Array.from(base.paint.face)) && same(Array.from(o({ taludSub: false }).paint.area), Array.from(base.paint.area)) && base.hyp.LEAN_SUB === undefined && base.paint.sideH === undefined);
    ok(`${tag}: without the talud the option changes nothing (the mock byte for byte)`, same(Array.from(E.s5.scene.build(S, id, { terH, ps: 2, route, taludSub: true }).paint.tid), Array.from(build(id, false).paint.tid)) && E.s5.scene.build(S, id, { terH, ps: 2, route, taludSub: true }).hyp.LEAN_SUB === undefined);
    ok(`${tag}: it keeps the topology (walk, CL, HT, BASE, ter, pillars, WTOP)`, same(Array.from(sub.walk), Array.from(base.walk)) && same(Array.from(sub.CL), Array.from(base.CL)) && same(sub.HT, base.HT) && same(sub.BASE, base.BASE) && same(Array.from(sub.ter), Array.from(base.ter)) && sub.pillars.length === base.pillars.length && same(sub.WTOP, base.WTOP));
    ok(`${tag}: it reports itself (hyp.LEAN_SUB, paint.sideH per pixel)`, LN === LS && sub.paint.sideH instanceof Float32Array && sub.paint.sideH.length === tid.length);
    // the rule, written again here: a floor tile (class 1 / 2) with a floor tile (class 1 / 2) at its left / right lower by SUB_MIN_DROP cells or more
    const rule = (i, dx) => { const x = i % Wc; if (CL[i] !== 1 && CL[i] !== 2) return false; if (x + dx < 0 || x + dx >= Wc) return false; const j = i + dx; return (CL[j] === 1 || CL[j] === 2) && HT[i] - HT[j] >= SUBMIN; };
    const colsL = (i) => { const x = i % Wc, a = Math.round(x * CT), b = Math.round((x + 1) * CT); return [[a, a + LN], [b - LN, b]]; };
    // 1. every changed pixel is in the lean columns of a tile that follows the rule
    let stray = 0, changed = 0;
    for (let p = 0; p < tid.length; p++) { if (base.paint.tid[p] === tid[p] && base.paint.face[p] === face[p]) continue; changed++;
      const c = p % Wp, cand = new Set([base.paint.tid[p], tid[p]]); let hit = false;
      for (const t of cand) { if (t < 0) continue; for (const [dx, k] of [[-1, 0], [1, 1]]) if (rule(t, dx)) { const [a, b] = colsL(t)[k]; if (c >= a && c < b) hit = true; } } if (!hit) stray++; }
    ok(`${tag}: every changed pixel lies in the lean columns of a floor tile that has a lower floor tile on that side`, stray === 0 && changed > 0, { stray, changed });
    // 1b. the lean opens no hole: a pixel the V7.1 build paints is never empty (-1) in the V7.2 one (the corner above the slope of the outer lean column used to show the background)
    let holes = 0; for (let p = 0; p < tid.length; p++) if (base.paint.tid[p] >= 0 && tid[p] < 0) holes++;
    ok(`${tag}: the lean opens no hole (no pixel painted in V7.1 is empty in V7.2)`, holes === 0, { holes });
    // 2. the qualifying tiles with a visible top have a lateral face in the columns of that side, inside the old silhouette; the top is inset on that side only
    let seen = 0;
    for (let y = 0; y < Hc; y++) for (let x = 0; x < Wc; x++) { const i = y * Wc + x;
      for (const [dx, k] of [[-1, 0], [1, 1]]) { if (!rule(i, dx)) continue; const a0 = pix(base, i, 1); if (a0.n < 40) continue; seen++; subTiles++; const l = pix(sub, i, 3), t = pix(sub, i, 1), [ca, cb] = colsL(i)[k], other = rule(i, -dx);
        if (!(l.n > 0 && l.c0 >= Math.min(ca, a0.c0) && l.c1 < Math.max(cb, a0.c1 + 1))) { ok(`${tag}: tile (${x},${y}) side ${dx}: a lateral face inside the lean columns`, false, { lat: [l.n, l.c0, l.c1], cols: [ca, cb] }); continue; }
        const topCols = new Set(); for (let r = 0; r < sub.paint.Hp; r++) for (let c = ca; c < cb; c++) if (tid[r * Wp + c] === i && face[r * Wp + c] === 1) topCols.add(c);
        if (topCols.size) { ok(`${tag}: tile (${x},${y}) side ${dx}: no top face in the lean columns`, false, { topCols: [...topCols] }); continue; }
        if (other) subBoth++;
        if (!(t.n > 0 && t.n < a0.n)) ok(`${tag}: tile (${x},${y}) the inset top is smaller than the plain top and still there`, false, { on: t.n, off: a0.n }); } }
    ok(`${tag}: the floor tiles with a lower floor beside them lean (lateral faces, inset tops)`, seen > 0, { seen });
    // 3. the other side of a tile is untouched: a floor tile that follows the rule on one side only keeps the full width on the other side
    let flush = 0, notFlush = 0;
    for (let y = 0; y < Hc; y++) for (let x = 0; x < Wc; x++) { const i = y * Wc + x; if (!(rule(i, -1) && !rule(i, 1)) || x + 1 >= Wc || (CL[i + 1] !== 1 && CL[i + 1] !== 2 && CL[i + 1] !== 3 && CL[i + 1] !== 4 && CL[i + 1] !== 5) ) continue; const a0 = pix(base, i, 1), t = pix(sub, i, 1); if (a0.n < 40) continue; if (t.c1 === a0.c1) flush++; else notFlush++; }
    ok(`${tag}: ... and the side without a lower floor tile keeps its edge flush`, notFlush === 0, { flush, notFlush });
    // 4. steps below the minimum drop, steps to a connector and walls are not leaned: no lateral face on a floor tile that never follows the rule, and the wall / pillar / connector / doorway tiles are the same pixels as before
    let bad = 0, wallsSame = true, small = 0;
    for (let y = 0; y < Hc; y++) for (let x = 0; x < Wc; x++) { const i = y * Wc + x; if ((CL[i] === 1 || CL[i] === 2) && !rule(i, -1) && !rule(i, 1)) { small++; if (pix(sub, i, 3).n > 0) bad++; } }
    for (let p = 0; p < tid.length; p++) { const t = base.paint.tid[p]; if (t >= 0 && CL[t] >= 3 && face[p] !== 0 && (tid[p] !== t || face[p] !== base.paint.face[p])) { const c = p % Wp, tt = tid[p]; let near = false; for (const q of [t, tt]) for (const [dx, k] of [[-1, 0], [1, 1]]) if (q >= 0 && rule(q, dx)) { const [a, b] = colsL(q)[k]; if (c >= a && c < b) near = true; } if (!near) wallsSame = false; } }
    subSmall += small;
    ok(`${tag}: a floor tile without a lower floor tile at its side has no lateral face`, bad === 0 && small > 0, { bad, small });
    ok(`${tag}: walls, pillars, connectors and doorways keep their pixels outside the lean columns`, wallsSame);
    // 5. the paint: the side of a floor step is the front tone of its class times LATERAL, with the Z of the middle of the slope (sideH = (top + foot) / 2); the wall sides keep Z from BASE (sideH NaN)
    const fl = E.s5.paint.flat(sub), flb = E.s5.paint.flat(base), PAL = E.s5.paint.PAL, LAT = E.s5.paint.TALUD.LATERAL, zg = sub.zGain || 1, SIN71 = Math.sin(71 * Math.PI / 180), COS71 = Math.cos(71 * Math.PI / 180);
    let badC = 0, badZ = 0, floorSide = 0, wallSideKept = true, nanSide = 0;
    for (let p = 0; p < tid.length; p++) { if (face[p] !== 3) continue; const t = tid[p], x = t % Wc, y = (t / Wc) | 0;
      if (CL[t] === 1 || CL[t] === 2) { floorSide++; const pal = PAL[CL[t]][1]; if (Math.abs(fl.rgb[p * 3] - pal[0] * LAT) > 1e-3 || Math.abs(fl.rgb[p * 3 + 1] - pal[1] * LAT) > 1e-3 || Math.abs(fl.rgb[p * 3 + 2] - pal[2] * LAT) > 1e-3) badC++;
        const sh = sub.paint.sideH ? sub.paint.sideH[p] : NaN; if (!Number.isFinite(sh) || sh >= HT[t] || sh <= HT[t] - 4) badZ++; else if (Math.abs(fl.Z[p] - (-(y + 0.5) * 2 * COS71 - sh * SIN71 * zg)) > 1e-3) badZ++; subZ++; }
      else { if (sub.paint.sideH && Number.isFinite(sub.paint.sideH[p])) nanSide++; if (Math.abs(fl.Z[p] - flb.Z[p]) > 1e-6 && base.paint.face[p] === 3) wallSideKept = false; } }
    ok(`${tag}: the lateral floor faces have the front tone x LATERAL and Z of the middle of the slope (finite, between the top and the foot)`, floorSide > 0 && badC === 0 && badZ === 0, { floorSide, badC, badZ });
    ok(`${tag}: the lateral faces of the walls keep their paint (no sideH on them)`, nanSide === 0 && wallSideKept, { nanSide });
    ok(`${tag}: every painted pixel has a finite Z`, (() => { for (let p = 0; p < tid.length; p++) if (fl.face[p] && !Number.isFinite(fl.Z[p])) return false; return true; })());
    // 6. the foot of the slope is flush with the lower tile. Measured on the scene WITHOUT walls and pillars (opts.walls false) and only where the lower tile's top and the whole lean column are visible: a wall or a pillar drawn later
    // hides part of both (room 6, tile (46,23): a pillar three rows in front covers rows 462-478 of the column), so the visible pixels of an occluded tile say nothing about the slope
    const clean = E.s5.scene.build(S, id, { terH, ps: 2, route, talud: true, taludSub: true, walls: false }), { CL: cCL, HT: cHT, Wc: cW } = clean, ctid = clean.paint.tid, cface = clean.paint.face, cWp = clean.paint.Wp, cHp = clean.paint.Hp, rowC = (y, hh) => clean.hyp.DYT * y - E.s5.scene.HYP.CELL * hh + clean.paint.OFF;
    let feet = 0, feetBad = 0, feetSkipped = 0;
    for (let y = 0; y < clean.Hc; y++) for (let x = 1; x < cW - 1; x++) { const i = y * cW + x, j = i - 1; if (!((cCL[i] === 1 || cCL[i] === 2) && (cCL[j] === 1 || cCL[j] === 2) && cHT[i] - cHT[j] >= SUBMIN)) continue;
      const nb = pix(clean, j, 1), l = pix(clean, i, 3); if (!l.n) continue; const drop = cHT[i] - cHT[j], c0 = Math.round(x * CT), hk0 = cHT[j] + drop * 0.5 / LN, aE = Math.round(rowC(y, hk0)), bE = Math.round(rowC(y + 1, hk0));
      let a = 1e9, m = 0; for (let r = 0; r < cHp; r++) if (ctid[r * cWp + c0] === i && cface[r * cWp + c0] === 3) { if (a === 1e9) a = r; m++; }
      if (nb.n < clean.paint.area[j] || m !== bE - aE) { feetSkipped++; continue; }   // occluded by a higher floor in front: nothing to measure
      const rowsNb = [...nb.rows.keys()].sort((u, v) => u - v); feet++; if (!(a === aE && Math.abs(a - rowsNb[0]) <= 8 * drop / (2 * LN) + 1)) feetBad++; }
    ok(`${tag}: the foot of the slope meets the top of the lower tile (the outer column starts within half a slice of the lower tile's top)`, feet > 0 && feetBad === 0, { feet, feetBad, feetSkipped });
  }
  ok('the gate saw leaning floor tiles, two-sided ones, tiles that do not lean and floor sides painted', subTiles > 0 && subBoth > 0 && subSmall > 0 && subZ > 0, { subTiles, subBoth, subSmall, subZ });
  // the lean of the floor steps is its own unit: taludSub follows taludWall = 0? no: the walls slider does not move the floor lean, and the pillar slider neither
  for (const id of [17, 6]) {
    const o = (x) => E.s5.scene.build(S, id, { terH, ps: 2, route, talud: true, taludOverlap: true, taludSub: true, ...x }), d = o({}), w0 = o({ taludWall: 0 }), tag = `room ${id}`, latFloor = (sc) => Array.from(sc.paint.area).filter((a, i) => (sc.CL[i] === 1 || sc.CL[i] === 2) && a > 0).reduce((m, a) => m + a, 0), nLean = (sc) => sc.paint.face.reduce((m, f, p) => m + (f === 3 && (sc.CL[sc.paint.tid[p]] === 1 || sc.CL[sc.paint.tid[p]] === 2) ? 1 : 0), 0);   // the floor area of the tiles (what the lean insets) does not depend on what is drawn in front of them
    ok(`${tag}: the walls slider (taludWall 0) does not touch the floor steps (same floor area, same lean, lateral floor pixels present in both)`, latFloor(w0) === latFloor(d) && w0.hyp.LEAN_SUB === d.hyp.LEAN_SUB && nLean(w0) > 0 && nLean(d) > 0 && latFloor(d) < latFloor(E.s5.scene.build(S, id, { terH, ps: 2, route, talud: true, taludOverlap: true })), { w0: latFloor(w0), d: latFloor(d) });
    ok(`${tag}: taludSub + overlap + pillar base: the three options compose (no throw, more lateral pixels than without taludSub)`, o({ taludPillar: 0.5 }).paint.face.filter((f) => f === 3).length > E.s5.scene.build(S, id, { terH, ps: 2, route, talud: true, taludOverlap: true }).paint.face.filter((f) => f === 3).length); }
  // V7.4: the lean of the floor steps has its own slider, opts.taludSubK (0 .. 2, default 1 = 2 px; the same unit as the walls slider)
  for (const id of [27, 20, 17, 6, 5]) {
    const o = (x) => E.s5.scene.build(S, id, { terH, ps: 2, route, relief: true, talud: true, taludOverlap: true, taludSub: true, ...x }), d = o({}), k1 = o({ taludSubK: 1 }), k0 = o({ taludSubK: 0 }), k2 = o({ taludSubK: 2 }), off = o({ taludSub: false }), tag = `room ${id} (taludSubK)`;
    const sameBuf = (a, b) => a.paint.tid.every((v, i) => v === b.paint.tid[i]) && a.paint.face.every((v, i) => v === b.paint.face[i]);
    ok(`${tag}: absent = 1 (the V7.2 default, 2 px) byte for byte`, d.hyp.LEAN_SUB === 2 && k1.hyp.LEAN_SUB === 2 && sameBuf(d, k1));
    ok(`${tag}: 0 = no lean at all (the picture of taludSub off, no LEAN_SUB)`, k0.hyp.LEAN_SUB === 0 && sameBuf(k0, off));
    ok(`${tag}: 2 = 4 px a side, another picture when the room has floor steps, no hole opens (every pixel painted at 1 is painted at 2) and the topology is the same`,
      k2.hyp.LEAN_SUB === 4 && k2.paint.tid.every((t, i) => !(d.paint.tid[i] >= 0) || t >= 0) && (sameBuf(k2, d) === (d.paint.face.filter((f) => f === 3).length === off.paint.face.filter((f) => f === 3).length)) && Array.from(k2.CL).every((v, i) => v === d.CL[i]) && k2.HT.every((v, i) => Object.is(v, d.HT[i])));
    ok(`${tag}: out of range is clamped (5 = 2, -1 = 0, NaN = 1)`, o({ taludSubK: 5 }).hyp.LEAN_SUB === 4 && o({ taludSubK: -1 }).hyp.LEAN_SUB === 0 && o({ taludSubK: NaN }).hyp.LEAN_SUB === 2);
  }
  fx.done();
})();
