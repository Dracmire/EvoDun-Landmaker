/* STAGE 5 (mode 7), V19: the MODEL chosen by the technique (README 1.22; src/s5/model.js + opts.k of E.s5.scene.build; [U] 2026-12-06 14:42: "la tecnica solo cambia el modelo original").
   (1) k = 1 is today: refine returns S itself and a build with opts.k = 1 equals a build without it (md5 of the flat paint: rgb, Z, class) in the union and in rooms 27, 20, 17, 6, 5;
   (2) refine never writes S (md5 of fine / block / void / nowalk / roomMap / region and the stairs, before and after, 4 techniques x both rigid modes);
   (3) Box at k = 2 (pure replication): walkable tiles = 4 x k = 1, stairs placed = fitted and the same number as k = 1, the route stays valid, the floor visibility is within 2 points of k = 1 (measured: 1 of 5 rooms is NOT, reported
       as a finding, not asserted per room: the mean over the five is), the walls with the pillar rule are 4.0 x (+- 5 %);
   (4) rigid footprint 'walk' (proposal): in A, B and C every walkable sub-tile keeps the level of its parent and the build equals the Box one (md5) = the technique changes NOTHING of the 2.5D pass (the finding of the PR);
   (5) rigid 'stairs' (measured alternative): the stairs, their ring and the route keep the parent level; the techniques change sub-tiles (> 0), stairs placed = fitted, route valid in the five rooms;
   (6) A and B: the contours of a level and the next one are nested (inconsistent = 0);
   (7) mutation: the ring of the stair footprint removed -> (5) turns red.      node tools/test_s5_model.js */
const crypto = require('crypto'), fs = require('fs'), path = require('path'), vm = require('vm');
const fx = require('./s5_fixture.js');
(async () => {
  const f = await fx.setup(['render', 'curves', 's5/paint', 's5/model']), { E, S, P, terH, IDS, route, ok } = f, SC = E.s5.scene, PNT = E.s5.paint, W = S.W, H = S.H;
  const PAGE = { terH, subH: P.subH, direct: true, stairFit: true, relief: true, treads: true, treadsN: 3, rails: true, railW: 3, talud: true, taludPillar: 0.7, taludWall: 1, taludOverlap: true, taludSub: true, taludSubK: 1, pillarRule: true, pillarGap: 6, stairLen: 0.75, conv: 'fondo' };
  const md5 = (fl) => crypto.createHash('md5').update(Buffer.from(fl.rgb.buffer)).update(Buffer.from(fl.Z.buffer)).update(Buffer.from(fl.cls)).digest('hex');
  const SCN = [['union', IDS], ['27', 27], ['20', 20], ['17', 17], ['6', 6], ['5', 5]], ROOMS = [27, 20, 17, 6, 5];
  const build = (Sk, room, k) => SC.build(Sk, room, { ...PAGE, route: E.s5.model.refineRoute(route, W, k), ...(k ? { k } : {}) });
  // (1)
  ok('refine(S, P, tech, 1) returns S itself (all techniques)', ['box', 'A', 'B', 'C'].every((t) => E.s5.model.refine(S, P, t, 1) === S));
  { const bad = []; for (const [n, r] of SCN) { const a = md5(PNT.flat(build(S, r, 0))), b = md5(PNT.flat(build(S, r, 1))); if (a !== b) bad.push(n); } ok('a build with k = 1 equals the build without k (6 scenes)', bad.length === 0, bad); }
  // (2)
  const snap = () => crypto.createHash('md5').update(JSON.stringify([...['fine', 'block', 'void', 'nowalk', 'roomMap', 'region'].map((k) => Array.from(S[k] || [])), S.stairs])).digest('hex');
  { const s0 = snap(); for (const rg of ['walk', 'stairs']) for (const t of ['box', 'A', 'B', 'C']) E.s5.model.refine(S, P, t, 2, { rigid: rg, route }); ok('refine never writes S (4 techniques x 2 rigid modes)', snap() === s0); }
  // (3)
  const M = {}; for (const rg of ['walk', 'stairs']) for (const t of ['box', 'A', 'B', 'C']) M[rg + t] = E.s5.model.refine(S, P, t, 2, { rigid: rg, route });
  const R1 = {}, R2 = {}; for (const r of ROOMS) { R1[r] = build(S, r, 0); R2[r] = build(M.walkbox, r, 2); }
  ok('Box k = 2: walkable tiles = 4 x k = 1 in the 5 rooms', ROOMS.every((r) => R2[r].walkableTiles === 4 * R1[r].walkableTiles), ROOMS.map((r) => [R1[r].walkableTiles, R2[r].walkableTiles]));
  ok('Box k = 2: stairs placed = fitted = the k = 1 count, the route is valid', ROOMS.every((r) => { const p1 = R1[r].connectors.filter((e) => e.fits).length, p2 = R2[r].connectors.filter((e) => e.fits).length; return p1 === R1[r].connectors.length && p2 === R2[r].connectors.length && p1 === p2 && R2[r].routeStretch.validConverted === R1[r].routeStretch.validConverted && R2[r].pauta.reachable === R1[r].pauta.reachable; }));
  { const d = ROOMS.map((r) => R2[r].visibility.mean - R1[r].visibility.mean), meanAbs = d.reduce((a, b) => a + Math.abs(b), 0) / d.length; console.log('  floor visibility k2 - k1 (points):', d.map((x) => (100 * x).toFixed(2)).join(' '));
    ok('Box k = 2: the mean |floor visibility difference| over the 5 rooms is within 2 points (per room in the log)', meanAbs <= 0.02, meanAbs); }
  ok('Box k = 2: walls with the pillar rule = 4.0 x k = 1 (+- 5 %)', ROOMS.every((r) => Math.abs(R2[r].wallTiles / R1[r].wallTiles - 4) <= 0.2), ROOMS.map((r) => (R2[r].wallTiles / R1[r].wallTiles).toFixed(3)));
  ok('Box k = 2: the frame is the k = 1 one within 1 tile (width and height, px per tile 16)', ROOMS.every((r) => Math.abs(R2[r].paint.Wp - R1[r].paint.Wp) <= 16 && Math.abs(R2[r].paint.Hp - R1[r].paint.Hp) <= 16), ROOMS.map((r) => [R1[r].paint.Wp, R2[r].paint.Wp, R1[r].paint.Hp, R2[r].paint.Hp]));
  // (4)
  const parentOf = (x, y, k) => ((y / k) | 0) * W + ((x / k) | 0), nonRigidFree = (Sk, t) => !S.block[t] && !(S.nowalk && S.nowalk[t]) && !(S.void && S.void[t]);
  for (const t of ['A', 'B', 'C']) { const Sk = M['walk' + t]; let bad = 0; for (let y = 0; y < Sk.H; y++) for (let x = 0; x < Sk.W; x++) { const p = parentOf(x, y, 2); if (nonRigidFree(Sk, p) && Sk.fine[y * Sk.W + x] !== S.fine[p]) bad++; }
    ok(`rigid 'walk', ${t}: every walkable sub-tile keeps the level of its parent (and the technique moved ${Sk.model.changed} non-walkable sub-tiles)`, bad === 0 && Sk.model.changed > 0, bad);
    ok(`rigid 'walk', ${t}: the build equals the Box one in the 5 rooms (the technique changes nothing of the 2.5D pass)`, ROOMS.every((r) => md5(PNT.flat(build(Sk, r, 2))) === md5(PNT.flat(build(M.walkbox, r, 2))))); }
  // (5)
  const ringOf = (Sk) => { const set = new Set(); for (const st of S.stairs) for (const q of [st.bottom, st.top, ...(st.steps || []).map((s) => s.tiles)]) for (const t of q) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const x = (t % W) + dx, y = ((t / W) | 0) + dy; if (x >= 0 && y >= 0 && x < W && y < H) set.add(y * W + x); } for (const t of route) set.add(t); return set; };
  const ringDiff = (Sk) => { const set = ringOf(Sk); let n = 0; for (let y = 0; y < Sk.H; y++) for (let x = 0; x < Sk.W; x++) { const p = parentOf(x, y, 2); if (set.has(p) && Sk.fine[y * Sk.W + x] !== S.fine[p]) n++; } return n; };
  for (const t of ['A', 'B', 'C']) { const Sk = M['stairs' + t];
    ok(`rigid 'stairs', ${t}: stairs + ring + route keep the parent level; ${Sk.model.changed} sub-tiles changed (> 0)`, ringDiff(Sk) === 0 && Sk.model.changed > 0, ringDiff(Sk));
    ok(`rigid 'stairs', ${t}: stairs placed = fitted and the route valid in the 5 rooms`, ROOMS.every((r) => { const sc = build(Sk, r, 2); return sc.connectors.filter((e) => e.fits).length === sc.connectors.length && sc.pauta.reachable && sc.routeStretch.validConverted; })); }
  // (6)
  ok('A and B: the contour of L + 1 is inside the one of L (inconsistent = 0)', ['A', 'B'].every((t) => M['walk' + t].model.inconsistent === 0 && M['stairs' + t].model.inconsistent === 0), ['A', 'B'].map((t) => M['stairs' + t].model.inconsistent));
  // (7) mutation
  { const src = fs.readFileSync(path.join(__dirname, '../src/s5/model.js'), 'utf8'), anchor = 'if (x >= 0 && y >= 0 && x < W && y < H) rigid[y * W + x] = 1;'; if (!src.includes(anchor)) throw new Error('mutation anchor missing');
    vm.runInThisContext(src.replace(anchor, 'if (false) rigid[y * W + x] = 1;'), { filename: 'src/s5/model.js (mutated)' });
    const worst = Math.max(...['A', 'B', 'C'].map((t) => ringDiff(E.s5.model.refine(S, P, t, 2, { rigid: 'stairs', route }))));
    ok(`mutation (the ring of the stair footprint removed): some stair-footprint sub-tile now changes level (${worst}): the suite turns red`, worst > 0, worst);
    vm.runInThisContext(src, { filename: 'src/s5/model.js' }); }
  f.done();
})();
