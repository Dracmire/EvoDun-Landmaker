/* STAGE 5 (mode 7), V13 STAIR FIT ([U] 2026-12-02 14:57, "las escaleras ... tienen un tamano suficientemente grande que cubren mas de lo necesario" and the stair that ends in a wall; opts.stairFit of E.s5.scene.build, absent = the V11 build byte for byte):
     LENGTH = from the REAL jump between the two levels the stair joins (the mean height of its top tiles minus the mean height of its bottom tiles, in cells), not from the constant TER_JUMP: w(D) / run(D) of the mock are evaluated at that D;
     WIDTH  = the native columns of the DAC stair that have a landing above them (a walkable tile in the row before the high end, within the climb limit of the stair's own top tile): the largest contiguous run of them. The columns without a landing
              (their native stair tiles lie against a wall) stop being floor and become wall: the stair does not end in a wall any more. A stair with no column with a landing (entered from the side) is left as it was and flagged `side`;
     the bottom rows of the DAC stair that the shorter stair no longer covers go back to the floor below (the V7.6 cut), at stairLen 1 as well.
   The route never loses a tile and the walkable grid never splits further. The scene of the dropped columns is checked against an independent recomputation here.
     node tools/test_scene25d_stairfit.js */
const crypto = require('crypto');
const fx = require('./s5_fixture.js');
(async () => {
  const f = await fx.setup(['render', 's5/paint']), { E, S, terH, IDS, route, ok } = f, SC = E.s5.scene, PNT = E.s5.paint, W = S.W;
  const PAGE = { terH, ps: 2, relief: true, treads: true, rails: true, talud: true, taludOverlap: true, taludSub: true, pillarRule: true, pillarGap: 6 };
  const md5 = (fl) => crypto.createHash('md5').update(Buffer.from(fl.rgb.buffer)).update(Buffer.from(fl.Z.buffer)).update(Buffer.from(fl.cls)).digest('hex');
  const comps = (sc) => { const seen = new Uint8Array(sc.Wc * sc.Hc); let n = 0; for (let i = 0; i < seen.length; i++) if (sc.walk[i] && !seen[i]) { n++; const st = [i]; seen[i] = 1; while (st.length) { const c = st.pop(), x = c % sc.Wc, y = (c / sc.Wc) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const xx = x + dx, yy = y + dy; if (xx >= 0 && xx < sc.Wc && yy >= 0 && yy < sc.Hc && sc.walk[yy * sc.Wc + xx] && !seen[yy * sc.Wc + xx]) { seen[yy * sc.Wc + xx] = 1; st.push(yy * sc.Wc + xx); } } } } return n; };
  const KSC = SC.HYP.TER_JUMP / terH, hOfMapTile = (t) => S.levelH[S.fine[t]] * KSC;
  for (const SLEN of [1, 0.5]) {
    const o = { ...PAGE, stairLen: SLEN, route }, sc0 = SC.build(S, IDS, o), sc = SC.build(S, IDS, { ...o, stairFit: true }), tag = `union stairLen ${SLEN}`;
    // OFF
    ok(`${tag}: stairFit absent / false = the same frame`, md5(PNT.flat(SC.build(S, IDS, { ...o, stairFit: false }))) === md5(PNT.flat(sc0)) && !sc0.connectors.some((e) => e.fit));
    ok(`${tag}: every connector reports its fit`, sc.connectors.length === 4 && sc.connectors.every((e) => e.fit && typeof e.fit.D === 'number'), sc.connectors.map((e) => e.fit));
    const byK = new Map(sc.connectors.map((e) => [e.k, e]));
    for (const e of sc.connectors) {
      const s = S.stairs[e.k], mean = (a) => a.reduce((t, i) => t + hOfMapTile(i), 0) / a.length, D = Math.max(1, mean(s.top) - mean(s.bottom));
      ok(`${tag}: stair ${e.k}: D is the real jump between its levels (${D.toFixed(2)} cells)`, Math.abs(e.fit.D - D) < 1e-6 && D < SC.HYP.TER_JUMP - 0.5, [e.fit.D, D]);
      const runL = Math.ceil(SC.connRun(D) / 2), run = SLEN < 1 ? Math.max(1, Math.round(runL * SLEN)) : runL;
      ok(`${tag}: stair ${e.k}: its length is run(D) = ${run} tile rows`, e.rows[1] - e.rows[0] + 1 === run, [e.rows, run]);
      // the independent recomputation of the landing of every native column
      const nat = [...new Set(s.bottom.concat(s.top, ...(s.steps || []).map((q) => q.tiles)).filter((t) => t >= 0).map((t) => sc.toC(t % W, (t / W) | 0)[0]))].sort((a, b) => a - b), rHigh = Math.min(...s.bottom.concat(s.top, ...(s.steps || []).map((q) => q.tiles)).map((t) => sc.toC(t % W, (t / W) | 0)[1]));
      const valid = nat.map((x) => { const j = (rHigh - 1) * sc.Wc + x; return sc.walkNative[j] === 1 && Math.abs(sc.hNative[j] - sc.hNative[rHigh * sc.Wc + x]) <= sc.hyp.CLIMB + 1e-9; });
      const fp = new Set(e.footprint.map(([x]) => x)), kept = nat.filter((x, i) => valid[i]);
      ok(`${tag}: stair ${e.k}: it is exactly the columns with a landing (${kept.join(',') || 'none'} of ${nat.join(',')})`, valid.some(Boolean) ? (fp.size === kept.length && kept.every((x) => fp.has(x))) : (e.fit.side === true), { kept, fp: [...fp], nat });
      if (valid.some(Boolean)) {
        const dropped = nat.filter((x, i) => !valid[i]); let wallTiles = 0, n = 0;
        for (const x of dropped) for (let y = e.rows[0]; y <= (e.rowsLong ? e.rowsLong[1] : e.rows[1]); y++) { const i = y * sc.Wc + x; if (sc.walkNative[i] && sc.stairC[i] === e.k) { n++; if (!sc.walk[i] && (sc.CL[i] === 4 || sc.CL[i] === 5) && sc0.walk[i] === 1) wallTiles++; } }
        ok(`${tag}: stair ${e.k}: the native stair tiles of the ${dropped.length} columns without a landing are wall or pillar now (${n} tiles)`, wallTiles === n, { n, wallTiles });
        ok(`${tag}: stair ${e.k}: no dropped tile is on the route`, (() => { const rs = new Set(route.map((t) => { const [cx, cy] = sc.toC(t % W, (t / W) | 0); return cy * sc.Wc + cx; })); for (const x of dropped) for (let y = e.rows[0]; y <= e.rows[1]; y++) if (rs.has(y * sc.Wc + x)) return false; return true; })());
      }
    }
    ok(`${tag}: stair 3 (against a wall) keeps ONE column, stair 0 keeps 2 of its 3, stairs 1 and 2 keep their 3`, [3, 0, 1, 2].map((k) => byK.get(k).cols[1] - byK.get(k).cols[0] + 1).join() === '1,2,3,3', sc.connectors.map((e) => [e.k, e.cols]));
    // what must not change
    let lost = 0, gained = 0; for (let i = 0; i < sc.Wc * sc.Hc; i++) { if (sc.walkNative[i] && !sc.walk[i]) lost++; if (!sc.walkNative[i] && sc.walk[i]) gained++; }
    ok(`${tag}: the walkable grid never splits further (${comps(sc0)} -> ${comps(sc)} pieces), the route still checks`, comps(sc) <= comps(sc0) && sc.routeStretch && sc.routeStretch.valid === sc0.routeStretch.valid, [comps(sc0), comps(sc)]);
    ok(`${tag}: only the dropped tiles leave the walkable grid (${lost} lost, ${gained} grown by the stairs)`, lost === sc.connectors.reduce((t, e) => t + (e.drop ? e.drop.length : 0), 0) && lost > 0, { lost });
    ok(`${tag}: no two connector footprints overlap`, (() => { const seen = new Set(); for (const e of sc.connectors) for (const [x, y] of e.footprint) { const k = y * sc.Wc + x; if (seen.has(k)) return false; seen.add(k); } return true; })());
    if (SLEN === 1) { let cl3 = 0; for (let i = 0; i < sc.Wc * sc.Hc; i++) if (sc.CL[i] === 3) cl3++; const fpt = sc.connectors.reduce((t, e) => t + e.footprint.length, 0);
      ok(`${tag}: no native stair tile is left outside a footprint (${cl3} connector tiles, ${fpt} footprint tiles)`, cl3 === fpt, [cl3, fpt]); }
    // the floor away from the stairs keeps its heights
    let moved = 0, n = 0; const near = new Uint8Array(sc.Wc * sc.Hc); for (const e of sc.connectors) { const [r0, r1] = e.rowsLong || e.rows; for (let y = r0 - 3; y <= r1 + 4; y++) for (let x = Math.min(...e.footprint.map((p) => p[0])) - 4; x <= Math.max(...e.footprint.map((p) => p[0])) + 4; x++) if (x >= 0 && x < sc.Wc && y >= 0 && y < sc.Hc) near[y * sc.Wc + x] = 1; }
    for (let i = 0; i < sc.Wc * sc.Hc; i++) if (!near[i] && (sc.CL[i] === 1 || sc.CL[i] === 2) && sc0.CL[i] === sc.CL[i]) { n++; if (Math.abs(sc.HT[i] - sc0.HT[i]) > 1e-9) moved++; }
    ok(`${tag}: the floor away from the stairs keeps its height (${n} tiles, ${moved} moved)`, n > 1000 && moved === 0, { n, moved });
  }
  // a route that walks a column that would be dropped keeps that stair as it was (the guard); the other stairs are fitted as before
  { const base = SC.build(S, IDS, { ...PAGE, stairLen: 1, route, stairFit: true }), [mx, my] = base.toMap(35, 23), route2 = route.concat([my * W + mx]), sc2 = SC.build(S, IDS, { ...PAGE, stairLen: 1, route: route2, stairFit: true }), e3 = sc2.connectors.find((e) => e.k === 3), e3b = base.connectors.find((e) => e.k === 3);
    ok('stair 3 fitted: one column and 7 dropped tiles; with a route tile in a dropped column: kept as it was (abort route, 0 dropped)', e3b.cols[1] - e3b.cols[0] === 0 && e3b.drop.length === 7 && e3.fit.abort === 'route' && e3.drop.length === 0 && e3.cols[1] - e3.cols[0] + 1 === 3, { b: [e3b.cols, e3b.drop.length], a: [e3.cols, e3.drop.length, e3.fit] });
    ok('the other stairs are fitted the same with that route', sc2.connectors.filter((e) => e.k !== 3).every((e) => JSON.stringify(e.cols) === JSON.stringify(base.connectors.find((q) => q.k === e.k).cols))); }
  f.done();
})().catch((e) => { console.error(e); process.exit(1); });
