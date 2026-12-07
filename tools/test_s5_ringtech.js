/* STAGE 5 (mode 7), V19b: the RING FROM THE TECHNIQUE (README 1.23; opts.ringTech of E.s5.scene.build, R1-delta with guard; [U] 2026-12-07 00:58 "a ok, c ok"). Rooms 27, 20, 17, 6, 5, k = 2, rigid 'walk'.
   (1) ABSENT = #159 byte for byte: the md5 of the flat paint (rgb, Z, class) of the four techniques x five rooms equals the golden taken from the tree of V19 PR 1 (0ea6367) (`--print` writes it);
   (2) Box with ringTech on = Box without it (invariant 2) in the five rooms, and ringTech on a shape without `fineBox` or at k = 1 changes nothing;
   (3) floor, topology and route: for A / B / C against Box: walkable tiles, the floor class of every tile, stairs placed = fitted = Box's, route valid, the frame, the pillars (same positions) are equal;
   (4) the GUARD: no tile at Chebyshev 1 from a floor tile loses its wall, no pillar or doorway tile is touched; the ring only changes in the band of 2 WALL_T from the floor;
   (5) the technique reads: B adds or removes ring sub-tiles in every room but 5 (measured, reported), A at most a few;
   (6) refine stays pure on S (md5 of S before / after, fineBox included);
   (7) mutations: the delta (verdicts compared with Box) removed -> (2) turns red; the guard removed -> (4) turns red.      node tools/test_s5_ringtech.js [--print] */
const crypto = require('crypto'), fs = require('fs'), path = require('path'), vm = require('vm');
const fx = require('./s5_fixture.js');
(async () => {
  const f = await fx.setup(['render', 'curves', 's5/paint', 's5/model']), { E, S, P, terH, route, ok } = f, SC = E.s5.scene, PNT = E.s5.paint, MD = E.s5.model, W = S.W, ROOMS = [27, 20, 17, 6, 5], TECH = ['box', 'A', 'B', 'C'];
  const PAGE = { terH, subH: P.subH, direct: true, stairFit: true, relief: true, treads: true, treadsN: 3, rails: true, railW: 3, talud: true, taludPillar: 0.7, taludWall: 1, taludOverlap: true, taludSub: true, taludSubK: 1, pillarRule: true, pillarGap: 6, stairLen: 0.75, conv: 'fondo' };
  const md5 = (fl) => crypto.createHash('md5').update(Buffer.from(fl.rgb.buffer)).update(Buffer.from(fl.Z.buffer)).update(Buffer.from(fl.cls)).digest('hex');
  const models = {}; for (const t of TECH) models[t] = MD.refine(S, P, t, 2, { rigid: 'walk', route });
  const build = (t, room, ring) => SC.build(models[t], room, { ...PAGE, route: MD.refineRoute(route, W, 2), k: 2, ...(ring ? { ringTech: true } : {}) });
  const GOLD = path.join(__dirname, 's5_v19b_golden.json');
  const off = {}; for (const t of TECH) for (const r of ROOMS) off[`${t}|${r}`] = md5(PNT.flat(build(t, r, false)));
  if (process.argv.includes('--print')) { fs.writeFileSync(GOLD, JSON.stringify(off, null, 1)); console.log('golden written: ' + Object.keys(off).length + ' entries'); process.exit(0); }
  // (1)
  { const gold = JSON.parse(fs.readFileSync(GOLD, 'utf8')), bad = Object.keys(gold).filter((k) => gold[k] !== off[k]); ok(`ringTech absent = the build of V19 PR 1 byte for byte (${Object.keys(gold).length} scenes: 4 techniques x 5 rooms, k = 2)`, bad.length === 0 && Object.keys(gold).length === 20, bad); }
  // (2)
  const on = {}, SCs = {}; for (const t of TECH) for (const r of ROOMS) { const sc = build(t, r, true); SCs[`${t}|${r}`] = sc; on[`${t}|${r}`] = md5(PNT.flat(sc)); }
  ok('Box with ringTech on = Box without it in the five rooms (invariant 2)', ROOMS.every((r) => on[`box|${r}`] === off[`box|${r}`]), ROOMS.filter((r) => on[`box|${r}`] !== off[`box|${r}`]));
  { const a = SC.build(S, 17, { ...PAGE, route }), b = SC.build(S, 17, { ...PAGE, route, ringTech: true }); ok('ringTech on a shape without fineBox (k = 1) changes nothing', md5(PNT.flat(a)) === md5(PNT.flat(b)) && !b.ringTech); }
  // (3)
  { const bad = []; for (const t of ['A', 'B', 'C']) for (const r of ROOMS) { const a = SCs[`box|${r}`], b = SCs[`${t}|${r}`], pa = a.connectors.filter((e) => e.fits).length, pb = b.connectors.filter((e) => e.fits).length;
      let fl = 0; for (let i = 0; i < a.walk.length; i++) if (a.walk[i] !== b.walk[i] || (a.walk[i] && (a.CL[i] !== b.CL[i] || a.HT[i] !== b.HT[i]))) fl++;
      const same = a.walkableTiles === b.walkableTiles && fl === 0 && pa === pb && pb === b.connectors.length && b.routeStretch.validConverted === a.routeStretch.validConverted && !!b.pauta.reachable === !!a.pauta.reachable && a.paint.Wp === b.paint.Wp && a.paint.Hp === b.paint.Hp && JSON.stringify(a.pillars.map((q) => [q.x, q.y])) === JSON.stringify(b.pillars.map((q) => [q.x, q.y]));
      if (!same) bad.push(`${t} ${r}`); }
    ok('floor, walkable tiles, stairs (placed = fitted), route, frame and pillar positions of A / B / C = Box in the five rooms', bad.length === 0, bad); }
  // (4)
  const guardBad = (mut) => { const bad = []; for (const t of ['A', 'B', 'C']) for (const r of ROOMS) { const a = SCs[`box|${r}`], b = (mut || SCs)[`${t}|${r}`], Wc = a.Wc, Hc = a.Hc; let n = 0;
      for (let y = 0; y < Hc; y++) for (let x = 0; x < Wc; x++) { const i = y * Wc + x; let near1 = false, near4 = false;
        for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < Wc && yy < Hc && a.walk[yy * Wc + xx]) { near4 = true; if (Math.abs(dx) <= 1 && Math.abs(dy) <= 1) near1 = true; } }
        if (a.CL[i] === b.CL[i]) continue; if ((near1 && a.CL[i] === 4) || a.CL[i] === 5 || a.CL[i] === 6 || a.CL[i] === 1 || a.CL[i] === 2 || a.CL[i] === 3 || !near4) n++; }
      if (n) bad.push(`${t} ${r}: ${n}`); } return bad; };
  ok('the guard: no wall at Chebyshev 1 from a floor tile is removed, no pillar / doorway / floor / stair tile changes class, nothing changes farther than 4 sub-tiles from the floor', guardBad().length === 0, guardBad());
  // (5)
  const tot = (t, r) => SCs[`${t}|${r}`].ringTech.added + SCs[`${t}|${r}`].ringTech.removed; console.log('  ring sub-tiles added + removed (27 / 20 / 17 / 6 / 5): ' + ['A', 'B', 'C'].map((t) => t + ' ' + ROOMS.map((r) => tot(t, r)).join(' / ')).join('  |  '));
  ok('B moves the ring in four of the five rooms (the technique reads) and A in at most 3 sub-tiles per room', ROOMS.filter((r) => tot('B', r) > 0).length >= 4 && ROOMS.every((r) => tot('A', r) <= 3), ROOMS.map((r) => [tot('A', r), tot('B', r)]));
  // (6)
  { const snap = () => crypto.createHash('md5').update(JSON.stringify([...['fine', 'block', 'void', 'nowalk', 'roomMap', 'region'].map((k) => Array.from(S[k] || [])), S.stairs])).digest('hex'); const s0 = snap(); for (const t of TECH) MD.refine(S, P, t, 2, { rigid: 'walk', route }); ok('refine stays pure on S (fineBox included)', snap() === s0); }
  // (7) mutations
  { const src = fs.readFileSync(path.join(__dirname, '../src/s5/scene.js'), 'utf8'), a1 = 'if (vt === vb) continue;', a2 = 'if (touchesFloor(x, y)) { guarded++; continue; }'; if (!src.includes(a1) || !src.includes(a2)) throw new Error('mutation anchor missing');
    const run = (code, label) => { vm.runInThisContext(code, { filename: `src/s5/scene.js (${label})` }); const o = {}; for (const t of ['box', 'A', 'B', 'C']) for (const r of ROOMS) o[`${t}|${r}`] = E.s5.scene.build(models[t], r, { ...PAGE, route: MD.refineRoute(route, W, 2), k: 2, ringTech: true }); return o; };
    const m1 = run(src.replace(a1, ''), 'no delta'); ok('mutation (the delta removed: the verdict is not compared with Box): Box no longer equals the ring of today, the suite turns red', ROOMS.some((r) => md5(PNT.flat(m1[`box|${r}`])) !== off[`box|${r}`]));
    const m2 = run(src.replace(a2, ''), 'no guard'); ok('mutation (the guard removed): a wall at Chebyshev 1 is removed, the guard check turns red', guardBad(m2).length > 0, guardBad(m2));
    vm.runInThisContext(src, { filename: 'src/s5/scene.js' }); }
  f.done();
})();
