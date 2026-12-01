/* STAGE 5 (mode 7), V7.3b "STAIR RAILS" (docs/crystallizers/07-stage5/README.md 1.8, V7.3b; checklist B6 "low railings on both flanks of stairs", 3 cells high; [U] 2026-12-01 14:30 "terminemos los pases aqui").
   `E.s5.scene.build(.., { relief: true, rails: true })`: on the two OUTER columns of every stair that DROPS (the tiles the V6 painter draws as one sloped surface) a thin low rail stands, RAIL_H = 3 cells above the slope: seen from the camera (pitch 71) it is
   (1) a TOP strip W_PX wide that follows the slope 3 cells (24 px) higher, (2) an END face where the stair meets the landing (the near, low end), and (3) with the talud, a darker lateral face LEAN_PX wide on the inner side.
   The tile grid does not change: the rail is a per-pixel mask `paint.rail` (1 top, 2 end, 3 lateral) over the id buffer, like the wall under a pillar (V7.1); the flat painter colours it as wall (class 4) and gives it the Z of its own height.
   OPT-IN at module level (needs the relief; absent = the V7.3a frame byte for byte). Every number is PROV (E.s5.scene.RAILS).
   Run: node tools/test_scene25d_rails.js */
(async () => {
  const fx = await require('./s5_fixture.js').setup(['s5/paint']);
  const { E, S, terH, route, ok } = fx;
  const eq = (a, b) => a.length === b.length && a.every((v, i) => Object.is(v, b[i]) || Math.abs(v - b[i]) < 1e-12);
  const B = (id, x) => E.s5.scene.build(S, id, { terH, ps: 2, route, relief: true, talud: true, taludOverlap: true, taludSub: true, treads: true, ...x });
  const RL = E.s5.scene.RAILS || {}, HYP = E.s5.scene.HYP, CELL = HYP.CELL, RH = HYP.RAIL_H, SIN71 = Math.sin(71 * Math.PI / 180);
  ok('the RAILS constants exist (named PROV values: top width in px, lateral lean in px)', RL.W_PX >= 2 && RL.LEAN_PX >= 1 && RL.LEAN_PX < RL.W_PX, RL);
  const pyRound = (x) => { const f = Math.floor(x), d = x - f; return d < 0.5 ? f : d > 0.5 ? f + 1 : (f % 2 === 0 ? f : f + 1); };
  const dropSet = (sc) => { const { Wc, Hc, CL, HT } = sc, d = new Uint8Array(Wc * Hc); for (const e of sc.connectors) if (e.fits) for (const [x, y] of e.footprint) { const i = y * Wc + x;
    if (CL[i] === 3 && y + 1 < Hc && !Number.isNaN(HT[i]) && !Number.isNaN(HT[i + Wc]) && CL[i + Wc] >= 1 && CL[i + Wc] <= 3 && HT[i] - HT[i + Wc] > 1e-6) d[i] = 1; } return d; };
  let roomsWithStairs = 0;
  for (const id of [27, 20, 17, 6, 5]) {
    const tag = `room ${id} (rails)`, base = B(id, {}), rl = B(id, { rails: true }), fb = E.s5.paint.flat(base), fr = E.s5.paint.flat(rl);
    ok(`${tag}: absent rails = the V7.3a frame (rgb, Z, tid, face) and no mask, no flag`, base.rails !== true && !base.paint.rail && eq(Array.from(E.s5.paint.flat(B(id, { rails: false })).rgb), Array.from(fb.rgb)) && eq(Array.from(B(id, { rails: false }).paint.tid), Array.from(base.paint.tid)));
    const nr = E.s5.scene.build(S, id, { terH, ps: 2, route, talud: true, rails: true }), nr0 = E.s5.scene.build(S, id, { terH, ps: 2, route, talud: true });
    ok(`${tag}: without the relief the option changes nothing (no flag, no mask, same frame)`, nr.rails !== true && !nr.paint.rail && eq(Array.from(E.s5.paint.flat(nr).rgb), Array.from(E.s5.paint.flat(nr0).rgb)));
    ok(`${tag}: rails on says so, carries the mask, and keeps the topology (CL, HT, walk, connectors, gates) and the route stretch`,
      rl.rails === true && rl.paint.rail instanceof Uint8Array && rl.paint.rail.length === rl.paint.tid.length && eq(Array.from(rl.CL), Array.from(base.CL)) && eq(rl.HT, base.HT) && eq(Array.from(rl.walk), Array.from(base.walk)) && rl.connectors.length === base.connectors.length && rl.gates.length === base.gates.length && JSON.stringify(rl.routeStretch) === JSON.stringify(base.routeStretch));
    const { Wc, Hc, CL, HT } = rl, { tid, face, Wp, Hp, OFF } = rl.paint, rail = rl.paint.rail || new Uint8Array(rl.paint.tid.length), CT = 8 * rl.ps, drop = dropSet(rl), nStair = drop.reduce((a, b) => a + b, 0);
    let n1 = 0, n2 = 0, n3 = 0, strayTop = 0; for (let p = 0; p < rail.length; p++) { const k = rail[p]; if (!k) continue; if (k === 1) n1++; else if (k === 2) n2++; else if (k === 3) n3++; if (!drop[tid[p]]) strayTop++; }
    // every pixel that is not a rail pixel is the pixel of the V7.3a buffer (the rail only overwrites; a rail pixel later covered by a nearer tile is not a rail pixel any more)
    let diff = 0; for (let p = 0; p < rail.length; p++) if (!rail[p] && (tid[p] !== base.paint.tid[p] || face[p] !== base.paint.face[p])) diff++;
    ok(`${tag}: outside the mask the id buffer is the V7.3a one (the rail only overwrites)`, diff === 0, { diff });
    if (nStair === 0) { ok(`${tag}: no dropping stair, no rail and the same frame`, n1 + n2 + n3 === 0 && eq(Array.from(fr.rgb), Array.from(fb.rgb)), { n1, n2, n3 }); continue; }
    roomsWithStairs++;
    ok(`${tag}: rail pixels exist (top, end) and every one belongs to a dropping stair tile`, n1 > 0 && n2 > 0 && strayTop === 0, { n1, n2, n3, strayTop, nStair });
    // the flank rule: a top pixel sits in the outer W_PX columns of its tile, on a side whose neighbour is not a dropping stair tile nor a wall / pillar / doorway / nothing
    let bad = 0, left = 0, right = 0;
    for (let p = 0; p < rail.length; p++) { if (rail[p] !== 1) continue; const i = tid[p], x = i % Wc, c = p % Wp, sx0 = pyRound(x * CT), sx1 = pyRound((x + 1) * CT);
      const flank = (j) => j >= 0 && j < Wc * Hc && x > 0 && !Number.isNaN(HT[j]) && !drop[j] && CL[j] >= 1 && CL[j] <= 3;
      const isL = c >= sx0 && c < sx0 + RL.W_PX && x > 0 && flank(i - 1), isR = c >= sx1 - RL.W_PX && c < sx1 && x < Wc - 1 && !Number.isNaN(HT[i + 1]) && !drop[i + 1] && CL[i + 1] >= 1 && CL[i + 1] <= 3;
      if (!isL && !isR) bad++; else if (isL) left++; else right++; }
    ok(`${tag}: top pixels are on the outer W_PX columns of the stair only (never inside the stair or beside a wall) and on both flanks`, bad === 0 && left > 0 && right > 0, { bad, left, right });
    // symmetry (on the scene without walls, where nothing hides a rail): the rail per flank tile is the same on both sides
    { const nrl2 = B(id, { walls: false, rails: true }), rk2 = nrl2.paint.rail, dr2 = dropSet(nrl2), { Wc: W2, Hc: H2, CL: CL2, HT: HT2 } = nrl2; let Lt = 0, Rt = 0, lp = 0, rp = 0;
      const fl = (j) => !Number.isNaN(HT2[j]) && !dr2[j] && CL2[j] >= 1 && CL2[j] <= 3;
      for (let i = 0; i < W2 * H2; i++) if (dr2[i]) { const x = i % W2; if (x > 0 && fl(i - 1)) Lt++; if (x < W2 - 1 && fl(i + 1)) Rt++; }
      for (let p = 0; p < rk2.length; p++) if (rk2[p] === 1) { const i = nrl2.paint.tid[p], x = i % W2, c = p % nrl2.paint.Wp, sx0 = pyRound(x * CT); if (c < sx0 + RL.W_PX) lp++; else rp++; }
      ok(`${tag}: without walls both flanks carry the same rail per tile with a free flank (left ${lp} px over ${Lt} tiles, right ${rp} px over ${Rt} tiles)`, Lt > 0 && Rt > 0 && Math.abs(lp / Lt - rp / Rt) <= 0.15 * Math.max(lp / Lt, rp / Rt), { lp, Lt, rp, Rt }); }
    // the lean: only with the talud, a lateral face on the INNER side of the top strip
    const nt = E.s5.scene.build(S, id, { terH, ps: 2, route, relief: true, talud: false, rails: true });
    let nt3 = 0; if (nt.paint.rail) for (let p = 0; p < nt.paint.rail.length; p++) if (nt.paint.rail[p] === 3) nt3++;
    let inner = 0, outer = 0; for (let p = 0; p < rail.length; p++) { if (rail[p] !== 3) continue; const r = (p / Wp) | 0, c = p % Wp, a = rail[r * Wp + c - 1] === 1 || rail[r * Wp + c - 1] === 2, b = rail[r * Wp + c + 1] === 1 || rail[r * Wp + c + 1] === 2; if (a || b) inner++; else outer++; }
    ok(`${tag}: the lateral face exists only with the talud and sits beside the top strip or the end face`, n3 > 0 && nt3 === 0 && inner > 0 && outer <= n3 * 0.1 && E.s5.scene.RAILS.LEAN_PX >= 1, { n3, nt3, inner, outer });
    // height: on a scene without walls (nothing covers the stair) the rail top is exactly RAIL_H cells above the slope: same yw, 24 rows up, Z lower by RAIL_H * sin 71 * zGain
    const nb = B(id, { walls: false }), nrl = B(id, { walls: false, rails: true }), fnb = E.s5.paint.flat(nb), fnr = E.s5.paint.flat(nrl), rk = nrl.paint.rail || new Uint8Array(nrl.paint.tid.length), zg = nrl.zGain; let chk = 0, zbad = 0, rowbad = 0;
    for (let p = 0; p < rk.length; p++) { if (rk[p] !== 1) continue; const q = p + CELL * RH * Wp; if (q >= rk.length || !fnb.sloped[q]) continue; chk++; if (Math.abs(fnr.Z[p] - (fnb.Z[q] - RH * SIN71 * zg)) > 1e-3) zbad++; if (nrl.paint.tid[p] !== nb.paint.tid[q]) rowbad++; }
    ok(`${tag}: the rail top is RAIL_H = 3 cells above the slope (Z = slope Z - 3 sin 71 zGain, tile of the same stair row), ${chk} pixels compared`, chk > 20 && zbad === 0 && rowbad === 0, { chk, zbad, rowbad });
    // the end face: only where the stair meets the landing, CELL * RAIL_H rows tall, below the top strip of its tile and column
    const groups = new Map(); for (let p = 0; p < rk.length; p++) if (rk[p] === 2) { const k = nrl.paint.tid[p] + ':' + (p % Wp); groups.set(k, (groups.get(k) || 0) + 1); }
    const dn = dropSet(nrl); let endBad = 0, endSouth = 0; for (const [k] of groups) { const i = +k.split(':')[0]; if (!dn[i]) { endBad++; continue; } if (!dn[i + Wc]) endSouth++; else endBad++; }
    const sizes = [...groups.values()];
    ok(`${tag}: the end face belongs to the last (near) tile of a stair and is ${CELL * RH} rows tall per column (+-2)`, groups.size > 0 && endBad === 0 && endSouth === groups.size && sizes.every((s) => Math.abs(s - CELL * RH) <= 2), { groups: groups.size, endBad, endSouth, sizes: sizes.slice(0, 8) });
    // colours: the rail is a low WALL, so it takes the wall palette (class 4): the top strip is the wall top tone, the end face the wall front tone with the front gradient (0.92 at the top to 0.62 at the foot), the lateral face the wall front tone x TALUD.LATERAL
    const PNT = E.s5.paint, pal = PNT.PAL[4]; let cls4 = 0, nTot = 0, topBad = 0, sideBad = 0, endBad2 = 0, endRatios = [];
    for (let p = 0; p < rail.length; p++) { const k = rail[p]; if (!k) continue; nTot++; if (fr.cls[p] === 4) cls4++; const R = fr.rgb[p * 3], G = fr.rgb[p * 3 + 1], Bc = fr.rgb[p * 3 + 2];
      if (k === 1 && (Math.abs(R - pal[0][0]) > 1e-3 || Math.abs(G - pal[0][1]) > 1e-3 || Math.abs(Bc - pal[0][2]) > 1e-3)) topBad++;
      if (k === 3 && (Math.abs(R - pal[1][0] * PNT.TALUD.LATERAL) > 1e-3 || Math.abs(G - pal[1][1] * PNT.TALUD.LATERAL) > 1e-3 || Math.abs(Bc - pal[1][2] * PNT.TALUD.LATERAL) > 1e-3)) sideBad++;
      if (k === 2) { const q = R / pal[1][0]; endRatios.push(q); if (Math.abs(G / pal[1][1] - q) > 1e-3 || Math.abs(Bc / pal[1][2] - q) > 1e-3) endBad2++; } }
    const qMin = Math.min(...endRatios), qMax = Math.max(...endRatios);
    ok(`${tag}: rail pixels are class 4 in the wall palette (top, end face with the front gradient 0.62 .. 0.92, lateral = front x LATERAL)`, cls4 === nTot && topBad === 0 && sideBad === 0 && endBad2 === 0 && qMin >= 0.62 - 1e-3 && qMax <= 0.92 + 1e-3 && qMax - qMin > 0.2, { cls4, nTot, topBad, sideBad, endBad2, qMin, qMax });
    // the floor visibility may only go down a little (the rail hides some floor behind it); the walking does not change at all
    ok(`${tag}: the floor visibility drops by less than 2 points (mean ${rl.visibility.mean.toFixed(4)} against ${base.visibility.mean.toFixed(4)}) and the walkable count is the same`, base.visibility.mean - rl.visibility.mean < 0.02 && rl.visibility.mean <= base.visibility.mean + 1e-9 && rl.walkableTiles === base.walkableTiles, { a: rl.visibility, b: base.visibility });
    // the rail pixels do not count as floor top in the visibility of the stair (a count above the area would be > 1)
    ok(`${tag}: the visibility share of every tile stays within 0..1`, (() => { const cnt = new Int32Array(Wc * Hc); for (let p = 0; p < tid.length; p++) if (face[p] === 1 && tid[p] >= 0 && !rail[p]) cnt[tid[p]]++; for (let i = 0; i < Wc * Hc; i++) if (rl.walk[i] && rl.paint.area[i] > 0 && cnt[i] > rl.paint.area[i]) return false; return true; })());
  }
  // V7.4: the width of the top strip is a parameter (railW, px, 2 .. 5, default 3)
  for (const id of [20, 17, 6]) {
    const counts = {};
    for (const w of [2, 3, 5]) { const sc = B(id, { rails: true, railW: w }), { tid, Wp } = sc.paint, rk = sc.paint.rail || new Uint8Array(tid.length), CT = 8 * sc.ps, drop = dropSet(sc); let n1 = 0, bad = 0;
      for (let p = 0; p < rk.length; p++) { if (rk[p] !== 1) continue; n1++; const i = tid[p], x = i % sc.Wc, c = p % Wp, sx0 = pyRound(x * CT), sx1 = pyRound((x + 1) * CT); if (!((c >= sx0 && c < sx0 + w) || (c >= sx1 - w && c < sx1))) bad++; }
      counts[w] = n1; ok(`room ${id} (railW ${w}): the scene reports it and every top pixel is in the outer ${w} columns of its tile`, sc.hyp.RAIL_W === w && n1 > 0 && bad === 0, { w: sc.hyp.RAIL_W, n1, bad }); }
    ok(`room ${id} (railW): the rail grows with the width (5 px carries about 5 / 2 of the 2 px one) and absent = 3 byte for byte`, counts[5] / counts[2] > 2.0 && counts[5] / counts[2] < 3.0 && counts[3] === Array.from(B(id, { rails: true }).paint.rail).filter((k) => k === 1).length && B(id, { rails: true }).hyp.RAIL_W === 3, counts);
    ok(`room ${id} (railW): out of range is clamped (1 = 2, 9 = 5, NaN = 3)`, B(id, { rails: true, railW: 1 }).hyp.RAIL_W === 2 && B(id, { rails: true, railW: 9 }).hyp.RAIL_W === 5 && B(id, { rails: true, railW: NaN }).hyp.RAIL_W === 3);
  }
  ok('at least one of the five rooms has a stair to rail', roomsWithStairs > 0, { roomsWithStairs });
  fx.done();
})();
