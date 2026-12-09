/* STAGE 5 (mode 7), P5b "FLOOR STILL" on the 5F maqueta (request of [U] 2026-12-09 14:47: "si eso se soluciona con opacidad, creo que necesitas un checkbox que mantenga el piso quieto y solo se muevan los halos, sino parece camara").
   The model is the one [U] approved for the DAC view as "Projected shadows" (V17b, src/s5/project.js, unchanged: the DAC route is byte for byte): the static layer = the pass at pose (0, 0) with halo 0; the structures are projected outward from the hero by their height, d = K h cot 71 g(r); the halo only tints the fill.
   What is new is the INPUT of the projection for the maqueta (src/s5/maqueta_depth.js `projSrc`): `PR.prepare` runs on the scene of the frame and its flat for the tile faces (the maqueta is one camera of the same table as the DAC, 71 degrees, ps = 1); the pillars (no `ht` in their pixels) are read back through the camera inverse; the pixels the fill added have no height and never move.
   No browser. FEASIBILITY (the gate of the go, measured before building): the painter's `ht` height of the face pixels agrees with the camera inverse to <= 0.06 cell (B8); the pillar pixels read back inside [z_base, top] (B7); the camera is the xform row `fondo` at 71 degrees: cot 0.34433 (B5).
   B1 off = today: with no `still` the scheduler serves the parallax pass of that pose (hash)                                   B2 the floor is still: the stairs / ramps (prot) and the hero are never covered (also with the pivot moved so the sweeps pass over the billboard), only a minority of the window changes
   B3 K = 0 (strength 0) is the static layer (hash); the halo only TINTS: the same pixels change for halo -0.5 / 0 / +0.5                B4 the law: d = K h cot g(r) (PR.law, within 1e-4) and the screen vector = T.fwd(q + d u) - T.fwd(q) (within 0.01 px); the cot read from the camera of the maqueta = PR.cot(); the tip of the highest structures is painted at its displaced place
   B5 the camera of the maqueta is the xform table at 71 degrees (cot from T.fwd of the axes)                                              B6 the displacement does not depend on the height gain g nor on K (the pass keys): the same structure pixels, heights and feet
   B7 the pillars: every pillar pixel of the window (not the hero) is in the structure, h = z - z_base, the cap at the full height, the foot inside the footprint                     B8 the tile faces: h of PR.prepare = z read back from the camera inverse minus the foot (<= 0.1 cell on every pixel)
   B9 nothing is invented: the pit and the filled pixels are not structure                                                               B10 all 29 rooms: the structure exists, the hero cell exists, the layer builds and respects B2
   B11 the scheduler: still on = the projection layer of that room (hash), a second request is the same object, and the pose does not matter.
   `node tools/test_maqueta5f_still.js` (EVO_PATCH = text patches of tools/test_maqueta5f_still_mut.js). */
const Y = require('./maqueta_depth_checks.js');
(async () => {
  let pass = 0, fail = 0; const ok = (name, cond, extra) => { if (cond) { pass++; console.log('PASS ' + name); } else { fail++; console.log('FAIL ' + name, extra === undefined ? '' : JSON.stringify(extra).slice(0, 1500)); } };
  const t0 = Date.now(), ctx = await Y.setup(process.env.EVO_PATCH ? JSON.parse(process.env.EVO_PATCH) : undefined); console.log(`  [${((Date.now() - t0) / 1000).toFixed(1)} s] setup`);
  const { E, MD, DEP, cx } = ctx, PR = E.s5.project, DV = E.s5.depthview, T = cx.T, fF = cx.flatF, fU = cx.flatU, scF = cx.scF, hash = (f) => Y.fbits(f.rgba), CROP = DEP.HYP.CROP;
  const KW = (o) => Object.assign({}, DV.HYP.KW, { light: 0, edgeK: 0 }, o), RM = {};
  const room = (r) => { if (RM[r]) return RM[r]; const inp = MD.input(cx, r, { gain: 1 }), rm = DEP.prepare(inp, { K: 3 }), sf = DEP.fx(rm, 0, 0, KW()), fill = DEP.fx(rm, 0, 0, KW({ edges: false, ao: 0 })), src = MD.projSrc(cx, r, inp, sf); return (RM[r] = { r, inp, rm, sf, fill, src }); };
  const layer = (R, halo, o) => PR.layer(scF, fF, R.sf, R.rm, R.src, halo, Object.assign({ fill: R.fill }, o));
  const same = (a, b) => { for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false; return true; };
  const wait = async (ask) => { for (let i = 0; i < 6000; i++) { const f = ask(); if (f) return f; await new Promise((r) => setTimeout(r, 5)); } throw new Error('timeout'); };
  const winPx = (R, fn) => { const { sf } = R, { w, h, org } = sf; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) fn(x, y, (y + org[1]) * fF.Wp + x + org[0], y * w + x); };
  const isHero = (R, x, y) => R.inp.ids[(y + CROP) * R.inp.W + x + CROP] === 7;
  // ----------------------------------------------------------------------------------------------------------------- B5 the camera
  { const f0 = T.fwd(0, 0, 0), fy = T.fwd(0, 1, 0), fz = T.fwd(0, 0, 1), cot = -(fy[0] - f0[0]) / (fy[1] - f0[1]);
    ok('B5 the camera of the maqueta is the xform table at 71 degrees: the cot read from the images of its axes = the cot of the projection (0.34433), z is vertical on screen', Math.abs(cot - PR.cot()) < 1e-9 && E.s5.xform.ANGLE === 71 && Math.abs(fz[0] - f0[0]) < 1e-9 && scF.ps === 1, { cot, prCot: PR.cot(), ang: E.s5.xform.ANGLE, ps: scF.ps }); }
  // ----------------------------------------------------------------------------------------------------------------- B2 B3 B4 B6 on rooms 20 and 24
  const rows = [], bad = { B2: [], B3: [], B4: [], B6: [], B7: [], B8: [], B9: [] };
  for (const r of [20, 24]) {
    const R = room(r), { src, sf } = R, L = layer(R, 0), tag = 'room ' + r, w = sf.w;
    // B2: stairs / ramps (prot) and the hero are never covered; the frame differs from the static layer on a minority only
    let protBad = 0, heroBad = 0, changed = 0, tot = 0;
    winPx(R, (x, y, bp, q) => { tot++; const d = L.rgba[q * 4] !== sf.rgba[q * 4] || L.rgba[q * 4 + 1] !== sf.rgba[q * 4 + 1] || L.rgba[q * 4 + 2] !== sf.rgba[q * 4 + 2]; if (d) changed++; if (d && src.prot[q]) protBad++; if (d && isHero(R, x, y)) heroBad++; });
    if (protBad || heroBad || !(changed > 0) || changed > 0.4 * tot) bad.B2.push({ tag, protBad, heroBad, changed, tot });
    // B2b the hero is never covered. The real hero stands where no structure leans over it (measured: no sweep of any strength reaches it), so the guard is tried on a hero PLACED ON THE SWEEP of the highest structures: the 3 x 3 pixels around the destination of the highest (up to 12) structures with a sweep of 6 px or more are marked as hero (id 7) in a copy of the input
    { const ids2 = Uint8Array.from(R.inp.ids), F0 = layer(R, 0).field, mark = []; for (let a = src.n - 1; a >= 0 && mark.length < 12; a--) { const j = src.ord[a]; if (Math.max(Math.abs(F0.du[j]), Math.abs(F0.dv[j])) < 6) continue; const x = Math.round(src.fx[j] + F0.du[j]), y = Math.round(src.fy[j] + F0.dv[j]); if (x < 2 || y < 2 || x >= w - 2 || y >= sf.h - 2 || src.prot[y * w + x]) continue;
        for (let yy = -1; yy <= 1; yy++) for (let xx = -1; xx <= 1; xx++) { ids2[(y + yy + CROP) * R.inp.W + x + xx + CROP] = 7; mark.push((y + yy) * w + x + xx); } }
      const rm2 = Object.assign(Object.create(Object.getPrototypeOf(R.rm)), R.rm, { inp: Object.assign({}, R.inp, { ids: ids2 }) }), Lh = PR.layer(scF, fF, sf, rm2, src, 0, { fill: R.fill }); let hb = 0; for (const q of mark) if (Lh.rgba[q * 4] !== sf.rgba[q * 4] || Lh.rgba[q * 4 + 1] !== sf.rgba[q * 4 + 1] || Lh.rgba[q * 4 + 2] !== sf.rgba[q * 4 + 2]) hb++;
      if (hb || mark.length < 9) bad.B2.push({ tag, placedHeroPx: mark.length, covered: hb }); }
    // B3: K 0 = the static layer; the halo only tints (the same pixels change)
    const L0 = layer(R, 0, { k: 0 }), Lm = layer(R, -0.5), Lp = layer(R, 0.5); if (hash(L0) !== hash(sf)) bad.B3.push(tag + ' K 0');
    let sub = 0, dmp = 0, dd = 0; const ch = (A, q) => A.rgba[q * 4] !== sf.rgba[q * 4] || A.rgba[q * 4 + 1] !== sf.rgba[q * 4 + 1] || A.rgba[q * 4 + 2] !== sf.rgba[q * 4 + 2];
    for (let q = 0; q < w * sf.h; q++) { const c0 = ch(L, q), cm = ch(Lm, q), cp = ch(Lp, q); if (c0) { dd++; if (!cm || !cp) sub++; } if (cm !== cp) dmp++; }   // the pure fill sometimes equals the static colour (so a tint changes MORE pixels): the pixels changed at 0 are all changed with a tint, and both tints change the same pixels
    if (sub > 0.002 * dd || dmp > 0.002 * dd) bad.B3.push({ tag, sub, dmp, dd });
    if (hash(Lm) === hash(L) || hash(Lp) === hash(L)) bad.B3.push(tag + ' the tint changes nothing');
    // B4: the law and the screen vector
    const F = L.field, hx = src.hero[0], hy = src.hero[1], K = 1, R0 = PR.HYP.R0; let worstD = 0, worstS = 0, checked = 0;
    for (let j = 0; j < src.n; j += 37) { const rr = Math.hypot(src.qx[j] - hx, src.qy[j] - hy), want = PR.law(src.h[j] / scF.ps, rr, K, R0); worstD = Math.max(worstD, Math.abs(F.d[j] - want));
      if (rr > 1e-6 && want > 0) { const ux = (src.qx[j] - hx) / rr, uy = (src.qy[j] - hy) / rr, a = T.fwd(src.qx[j], src.qy[j], 0), b = T.fwd(src.qx[j] + ux * want, src.qy[j] + uy * want, 0); worstS = Math.max(worstS, Math.abs(F.du[j] - (b[0] - a[0])), Math.abs(F.dv[j] - (b[1] - a[1]))); checked++; } }
    if (worstD > 1e-4 || worstS > 0.01 || !checked) bad.B4.push({ tag, worstD, worstS, checked });
    // the tips: the highest structure pixels are painted at their displaced place with the colour of their source (lean), unless a structure pixel NEARER than the source is there, the pixel is protected or the hero, or a later (higher) entry sweeps over it
    const top = []; for (let a = src.n - 1; a >= 0 && top.length < 400; a--) { const j = src.ord[a], len = Math.max(Math.abs(F.du[j]), Math.abs(F.dv[j])); if (len >= 3) top.push({ a, j, len }); }
    const sweep = (e) => { const j = e.j, n = Math.ceil(e.len / PR.HYP.STEP), out = new Set(); let last = -1; for (let k = 1; k <= n; k++) { const t = k / n, x = Math.round(src.fx[j] + t * F.du[j]), y = Math.round(src.fy[j] + t * F.dv[j]); if (x < 0 || y < 0 || x >= w || y >= sf.h) continue; const di = y * w + x; if (di === last) continue; last = di; out.add(di); } return out; };
    const sweeps = top.map(sweep); let tipN = 0, tipOk = 0;
    for (let t = 0; t < top.length; t++) { const e = top[t], j = e.j, x = Math.round(src.fx[j] + F.du[j]), y = Math.round(src.fy[j] + F.dv[j]); if (x < 0 || y < 0 || x >= w || y >= sf.h) continue; const di = y * w + x, si = src.fy[j] * w + src.fx[j];
      if (src.prot[di] || isHero(R, x, y) || di === si) continue; if (src.str[di] && fF.Z[(y + sf.org[1]) * fF.Wp + x + sf.org[0]] < fF.Z[(src.fy[j] + sf.org[1]) * fF.Wp + src.fx[j] + sf.org[0]] - 1e-9) continue;
      let hit = false; for (let u = 0; u < t && !hit; u++) if (sweeps[u].has(di)) hit = true; if (hit) continue; tipN++;   // top[0] is the last painted: the entries before t in the list are the ones painted AFTER this one
      if (L.rgba[di * 4] === R.fill.rgba[si * 4] && L.rgba[di * 4 + 1] === R.fill.rgba[si * 4 + 1] && L.rgba[di * 4 + 2] === R.fill.rgba[si * 4 + 2]) tipOk++; }
    if (tipN < 50 || tipOk < 0.97 * tipN) bad.B4.push({ tag, tipN, tipOk });
    // B6: the structure does not depend on g
    const Rg = (() => { const inp = MD.input(cx, r, { gain: 4.2426 }), rm = DEP.prepare(inp, { K: 4 }), sfg = DEP.fx(rm, 0, 0, KW()); return MD.projSrc(cx, r, inp, sfg); })();
    if (Rg.n !== src.n || !same(Rg.fx, src.fx) || !same(Rg.fy, src.fy) || !same(Rg.h, src.h) || !same(Rg.qx, src.qx) || !same(Rg.qy, src.qy)) bad.B6.push({ tag, n: [src.n, Rg.n] });
    // B7 the pillars, B8 the tiles, B9 nothing invented
    const pil = scF.pillars; let pN = 0, pBadH = 0, pBadQ = 0, pCap = 0, pCapBad = 0, expectP = 0; const inSrc = new Uint8Array(w * sf.h); for (let j = 0; j < src.n; j++) inSrc[src.fy[j] * w + src.fx[j]] = 1;
    let tN = 0, tMax = 0, tOver = 0, pitIn = 0, filledIn = 0;
    winPx(R, (x, y, bp, q) => { const pid = fF.pid[bp]; if (pid && fF.face[bp] && pid <= pil.length) { if (isHero(R, x, y)) return; const P = pil[pid - 1], v = T.inv(x + sf.org[0] + 0.5, y + sf.org[1] + 0.5, -fF.Z[bp]), z = Math.min(P.top, Math.max(P.z_base, v[2])); if (z - P.z_base > 1e-6) { expectP++; if (!inSrc[q]) pBadH++; } }
      if (!fF.face[bp] || fF.pid[bp]) return; if (fF.face[bp] === 4 || !fU.face[bp]) { if (inSrc[q]) { if (fF.face[bp] === 4) pitIn++; else filledIn++; } } });
    for (let j = 0; j < src.n; j++) { const x = src.fx[j], y = src.fy[j], bp = (y + sf.org[1]) * fF.Wp + x + sf.org[0], pid = fF.pid[bp];
      if (pid) { const P = pil[pid - 1]; pN++; if (src.h[j] > P.top - P.z_base + 0.02 || src.h[j] <= 0) pBadH++; if (Math.abs(src.qx[j] - P.cx) > P.hw + 0.15 || Math.abs(src.qy[j] - P.cy) > P.hw + 0.15) pBadQ++; if (src.kind[j] === 1) { pCap++; if (Math.abs(src.h[j] - (P.top - P.z_base)) > 0.06) pCapBad++; } continue; }
      const i = fF.tid[bp]; if (i < 0) continue; const k = src.kind[j], Wc = cx.Wc, hh = scF.HT[i], c = scF.CL[i]; let foot;
      if (k === 1) foot = !Number.isNaN(scF.BASE[i]) ? scF.BASE[i] : hh - 2; else if (k === 2) { const hs = (Math.floor(i / Wc) + 1 < cx.Hc) ? scF.HT[i + Wc] : NaN; foot = Number.isNaN(hs) ? (c === 4 ? scF.BASE[i] : hh - 2) : hs; } else { const he = (i % Wc + 1 < Wc) ? scF.HT[i + 1] : NaN; foot = Number.isNaN(he) ? (c === 4 ? scF.BASE[i] : hh - 2) : he; }
      const v = T.inv(x + sf.org[0] + 0.5, y + sf.org[1] + 0.5, -fF.Z[bp]), dh = Math.abs(v[2] - foot - src.h[j]); tN++; if (dh > tMax) tMax = dh; if (dh > 0.1) tOver++; }
    if (!pN || pBadH || pBadQ || pCapBad || !pCap || pN !== src.maq.pillarPx) bad.B7.push({ tag, pN, pBadH, pBadQ, pCap, pCapBad, expectP, srcPil: src.maq.pillarPx });
    if (!tN || tOver) bad.B8.push({ tag, tN, tMax, tOver }); if (pitIn || filledIn || !src.maq.pitPx) bad.B9.push({ tag, pitIn, filledIn, pit: src.maq.pitPx, filled: src.maq.filledPx });
    rows.push({ room: r, structPx: src.n, pillarPx: pN, tilePx: tN, tileMaxDh: +tMax.toFixed(3), changedPct: +(100 * changed / tot).toFixed(2), worstLaw: +worstD.toExponential(2), worstScreen: +worstS.toFixed(4), tips: tipN + '/' + tipOk }); }
  console.log('  ' + rows.map((x) => JSON.stringify(x)).join('\n  '));
  ok('B2 stairs / ramps and the hero are never covered; the frame differs from the static layer on a minority (> 0, <= 40 %) of the window (rooms 20, 24)', !bad.B2.length, bad.B2);
  ok('B3 strength 0 = the static layer (hash); the halo (-0.5 / +0.5) only tints: every pixel changed at 0 is changed with a tint, and both tints change the same pixels', !bad.B3.length, bad.B3);
  ok('B4 the law d = K h cot g(r) (within 1e-4) and the screen vector = T.fwd(q + d u) - T.fwd(q) (within 0.01 px); the tips of the highest structures are painted at their displaced place', !bad.B4.length, bad.B4);
  ok('B6 the structure pixels, heights and feet do not depend on the height gain g nor on K', !bad.B6.length, bad.B6);
  ok('B7 the pillars: every pillar pixel of the window is in the structure, h = z - z_base (<= the pillar height), the cap at the full height, the foot inside the footprint', !bad.B7.length, bad.B7);
  ok('B8 the tile faces: h of PR.prepare = z read back from the camera inverse minus the foot, <= 0.1 cell on every pixel', !bad.B8.length, bad.B8);
  ok('B9 nothing invented: the structural pit and the pixels the fill added are not structure', !bad.B9.length, bad.B9);
  // ----------------------------------------------------------------------------------------------------------------- B10 all rooms
  { const bad10 = [], rooms = cx.rooms.map((b) => b.room), ms = []; for (const r of rooms) { const R = room(r), t1 = performance.now(), L = layer(R, 0); ms.push(performance.now() - t1); let pb = 0; winPx(R, (x, y, bp, q) => { const d = L.rgba[q * 4] !== R.sf.rgba[q * 4] || L.rgba[q * 4 + 1] !== R.sf.rgba[q * 4 + 1] || L.rgba[q * 4 + 2] !== R.sf.rgba[q * 4 + 2]; if (d && (R.src.prot[q] || isHero(R, x, y))) pb++; });
      if (!(R.src.n > 0) || !R.inp.heroTile || pb || L.touchedPct > 60) bad10.push({ r, n: R.src.n, hero: R.inp.heroTile, pb, touchedPct: L.touchedPct }); }
    ok(`B10 all ${rooms.length} rooms: the structure exists, the hero cell exists, the layer builds (<= 60 % of the window changes) and never covers stairs / ramps / hero`, !bad10.length && rooms.length === 29, { bad10, n: rooms.length });
    console.log(`  layer ms over ${rooms.length} rooms: mean ${(ms.reduce((a, b) => a + b, 0) / ms.length).toFixed(0)}, max ${Math.max(...ms).toFixed(0)}`); }
  // ----------------------------------------------------------------------------------------------------------------- B1 B11 the scheduler
  { const r = 20, R = room(r), mk = () => ({ key: r + '|3|1', K: 3, input: () => MD.input(cx, r, { gain: 1 }), sc: scF, flat: fF, prep: (sf, rm) => MD.projSrc(cx, r, rm.inp, sf) }), ctl = DV.create({}), proj = { k: 1, mode: 'lean', reach: 12 };
    const par = await wait(() => ctl.request(null, null, 1.5, 0, 0.4, null, { maq: mk(), edgeK: 0 })), refPar = DEP.fx(R.rm, 1.5, 0, Object.assign({}, DV.HYP.KW, { light: 0.4, edgeK: 0 }));
    ok('B1 off (no still) = today: the scheduler serves the parallax pass of that pose (hash)', hash(par) === hash(refPar) && !par.proj, { got: hash(par), want: hash(refPar) });
    const s0 = await wait(() => ctl.request(null, null, 0, 0, 0, null, { maq: mk(), edgeK: 0, still: true, proj })), s1 = await wait(() => ctl.request(null, null, 1.5, 0.5, 0, null, { maq: mk(), edgeK: 0, still: true, proj })), s2 = await wait(() => ctl.request(null, null, -1.5, 0, 0, null, { maq: mk(), edgeK: 0, still: true, proj }));
    const want = layer(R, 0);
    ok('B11 still on = the projection layer of that room (hash); the same object for any pose (the floor is still for (0,0), (1.5, 0.5), (-1.5, 0))', s0.proj === true && hash(s0) === hash(want) && s0 === s1 && s0 === s2, { got: hash(s0), want: hash(want), proj: s0.proj });
    const sh = await wait(() => ctl.request(null, null, 0, 0, -0.5, null, { maq: mk(), edgeK: 0, still: true, proj }));
    ok('B11b the halo slider is the tint of the fill in the scheduler too (-0.5 differs from 0, hash of the layer)', hash(sh) === hash(layer(R, -0.5)) && hash(sh) !== hash(s0));
    ctl.dispose(); }
  console.log(`\n${pass} pass, ${fail} fail  [${((Date.now() - t0) / 1000).toFixed(1)} s]`); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
