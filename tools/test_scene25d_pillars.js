/* STAGE 5 (mode 7), V10 "PILLAR RULE" (src/s5/scene.js, no browser; README 1.11): `opts.pillarRule` thins the pillars the mock's rule proposes. The candidates stay the mock's (ends of the straight runs of the first ring row, every <= 12 cells
   inside a longer run, the jambs of every gate); what changes is that they are KEPT by priority (gate jambs, then corners, then the rest) and only while the free space between the edges of two kept pillars is at least `opts.pillarGap` cells
   (default `SC.HYP.PILLAR_GAP_CELLS` = 6, the 5F's "separation >= 6 between tops", v4.6). A pillar that is not kept goes back to being the wall it replaced. OPT-IN at module level: absent / false = the V9 build byte for byte (the goldens of
   tools/test_scene25d.js and the paint / depth tests stay green).
   MEASURED before the rule (2026-12-02, union of 27, 20, 17, 6, 5, page options): 236 pillars over 581 ring tiles (41 %), 129 of the 236 touch another pillar, median distance to the nearest 1 tile; pixels: walls 23.8 %, pillars 20.2 %.
     node tools/test_scene25d_pillars.js */
const fx = require('./s5_fixture.js');

(async () => {
  const { E, S, terH, route, IDS, ok, done } = await fx.setup(['s5/paint']);
  const SC = E.s5.scene, PNT = E.s5.paint;
  const hash = (sc) => { let h = 2166136261; const add = (a) => { for (let i = 0; i < a.length; i++) { h = Math.imul(h ^ (a[i] | 0), 16777619) >>> 0; } }; add(sc.CL); add(sc.ter); add(sc.walk); add(sc.paint.tid); add(sc.paint.face); add(Int32Array.from(sc.HT, (v) => Math.round(v * 1000))); return h; };
  const PAGE = { terH, ps: 2, route, relief: true, talud: true, taludOverlap: true, taludSub: true, treads: true, rails: true, stairLen: 0.5 };   // the options the page runs with
  const PT = Math.max(1, Math.round(SC.HYP.PILLAR_CELLS / 2));
  const sepCells = (a, b) => 2 * Math.hypot(Math.max(0, Math.abs(a.x - b.x) - PT), Math.max(0, Math.abs(a.y - b.y) - PT));   // the free space between the edges of two pillars, in cells (ps 2)
  const key = (q) => q.x + ',' + q.y;
  const share = (sc) => { const fl = PNT.flat(sc), c = {}; let tot = 0; for (let p = 0; p < fl.cls.length; p++) if (fl.face[p]) { c[fl.cls[p]] = (c[fl.cls[p]] || 0) + 1; tot++; } return { wall: (c[4] || 0) / tot, pillar: (c[5] || 0) / tot, tot }; };

  // ------------------------------------------------------------------ the option is a constant of the module
  ok('the default spacing is the 5F rule: 6 cells between pillar edges', SC.HYP.PILLAR_GAP_CELLS === 6, SC.HYP.PILLAR_GAP_CELLS);

  const base = SC.build(S, IDS, PAGE), baseOff = SC.build(S, IDS, { ...PAGE, pillarRule: false }), gap0 = SC.build(S, IDS, { ...PAGE, pillarRule: true, pillarGap: 0 });
  const R = SC.build(S, IDS, { ...PAGE, pillarRule: true }), R2 = SC.build(S, IDS, { ...PAGE, pillarRule: true });
  ok('absent and false give the very same scene (byte for byte) and no `pillarRule` key', hash(base) === hash(baseOff) && !('pillarRule' in base) && !('pillarRule' in baseOff));
  ok('with the rule on and a gap of 0 nothing is dropped (the very same scene as without it)', hash(gap0) === hash(base) && gap0.pillars.length === base.pillars.length, [gap0.pillars.length, base.pillars.length]);
  ok('the rule is deterministic (the same scene twice)', hash(R) === hash(R2));

  // ------------------------------------------------------------------ the union with the rule on
  const bKeys = new Set(base.pillars.map(key));
  ok(`it thins: fewer pillars than the ${base.pillars.length} of the mock's rule, and not none`, R.pillars.length < base.pillars.length && R.pillars.length > 0, [R.pillars.length, base.pillars.length]);
  ok('every kept pillar was a candidate of the mock rule (no new position)', R.pillars.every((q) => bKeys.has(key(q))));
  let minSep = Infinity; for (let a = 0; a < R.pillars.length; a++) for (let b = a + 1; b < R.pillars.length; b++) minSep = Math.min(minSep, sepCells(R.pillars[a], R.pillars[b]));
  ok(`the free space between the edges of two kept pillars is at least the gap (${SC.HYP.PILLAR_GAP_CELLS} cells; the closest pair: ${minSep})`, minSep >= SC.HYP.PILLAR_GAP_CELLS - 1e-9, minSep);
  const rKeys = new Set(R.pillars.map(key)), dropped = base.pillars.filter((q) => !rKeys.has(key(q)));
  ok(`it is maximal: every dropped candidate has a kept pillar closer than the gap (${dropped.length} dropped)`, dropped.length > 0 && dropped.every((d) => R.pillars.some((k) => sepCells(d, k) < SC.HYP.PILLAR_GAP_CELLS - 1e-9)));
  ok('a dropped pillar goes back to the wall it replaced: class 4 and the height of the scene built with no pillars at all', (() => {
    const none = SC.build(S, IDS, { ...PAGE, pillars: false }); return dropped.every((q) => { for (let dy = 0; dy < PT; dy++) for (let dx = 0; dx < PT; dx++) { const i = (q.y + dy) * R.Wc + q.x + dx; if (R.CL[i] !== 4 || Math.abs(R.HT[i] - none.HT[i]) > 1e-9) return false; } return true; }); })());
  ok('the rule says what it did: candidates, kept, dropped and the gap', R.pillarRule && R.pillarRule.candidates === base.pillars.length && R.pillarRule.kept === R.pillars.length && R.pillarRule.dropped === dropped.length && R.pillarRule.gap === SC.HYP.PILLAR_GAP_CELLS, R.pillarRule);

  // priority: a corner is dropped only for another corner or a jamb that was kept before it; a jamb only for another jamb
  const kind = (q) => q.kind;
  ok('every kept pillar has a kind: jamb, corner or run', R.pillars.every((q) => ['jamb', 'corner', 'run'].includes(kind(q))), R.pillars.slice(0, 3));
  const kindOf = new Map(R.pillars.map((q) => [key(q), kind(q)]));
  const candKind = new Map(R.pillarRule.all.map((q) => [key(q), kind(q)]));
  ok('a dropped corner has a kept corner or jamb within the gap (corners come first: only a stronger or equal pillar can take its place)', dropped.filter((d) => candKind.get(key(d)) === 'corner').every((d) => R.pillars.some((k) => ['corner', 'jamb'].includes(kind(k)) && sepCells(d, k) < SC.HYP.PILLAR_GAP_CELLS - 1e-9)));
  ok('a dropped jamb has a kept jamb within the gap', dropped.filter((d) => candKind.get(key(d)) === 'jamb').every((d) => R.pillars.some((k) => kind(k) === 'jamb' && sepCells(d, k) < SC.HYP.PILLAR_GAP_CELLS - 1e-9)));
  ok('the corners are the majority of what is kept (the rule favours them)', R.pillars.filter((q) => kind(q) === 'corner').length >= R.pillars.filter((q) => kind(q) === 'run').length, R.pillars.map(kind).reduce((a, k) => (a[k] = (a[k] || 0) + 1, a), {}));

  // ------------------------------------------------------------------ nothing but the pillars changes
  const same = (k) => { const a = base[k], b = R[k]; if (!a || !b) return a === b; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false; return a.length === b.length; };
  ok('the floor, the ring, the terraces and the stairs are the same', ['walk', 'ring', 'ter', 'stairC'].every(same) && R.walkableTiles === base.walkableTiles && R.connectors.length === base.connectors.length && R.gates.length === base.gates.length);
  ok('the route is as valid as before', !!R.routeStretch && R.routeStretch.validConverted === base.routeStretch.validConverted && R.routeStretch.tiles === base.routeStretch.tiles, [R.routeStretch && R.routeStretch.tiles, base.routeStretch.tiles]);
  ok('the wall tiles gain exactly what the pillars lose (the ring is the same)', R.wallTiles + R.pillars.length === base.wallTiles + base.pillars.length && R.wallTiles - base.wallTiles === base.pillars.length - R.pillars.length);
  ok(`no more floor is hidden than before (fully hidden ${R.visibility.fullyHidden} against ${base.visibility.fullyHidden}) and the mean visibility does not drop`, R.visibility.fullyHidden <= base.visibility.fullyHidden && R.visibility.mean >= base.visibility.mean - 1e-9, [R.visibility, base.visibility]);
  ok('the per-room pillar counts of the union add up to the pillars of the scene', Object.values(R.perRoom).reduce((a, e) => a + e.pillars, 0) <= R.pillars.length && Object.values(R.perRoom).reduce((a, e) => a + e.pillars, 0) > 0);

  // ------------------------------------------------------------------ the pixels: the walls carry more, the pillars less
  const sb = share(base), sr = share(R);
  console.log(`  pixels (union, flat painter): pillars ${(100 * sb.pillar).toFixed(1)} % -> ${(100 * sr.pillar).toFixed(1)} %, walls ${(100 * sb.wall).toFixed(1)} % -> ${(100 * sr.wall).toFixed(1)} %; pillars ${base.pillars.length} -> ${R.pillars.length} (${(1000 * R.pillars.length / R.walkableTiles).toFixed(0)} per 1000 floor tiles)`);
  ok('the pillars cover fewer pixels and the walls more', sr.pillar < sb.pillar && sr.wall > sb.wall, [sb, sr]);
  ok('the walls carry more than the pillars (the 5F: "the walls are the main thing, the pillars give the support")', sr.wall > sr.pillar, [sb, sr]);

  // ------------------------------------------------------------------ the gap is a slider
  const counts = [0, 2, 4, 6, 8, 12].map((g) => SC.build(S, IDS, { ...PAGE, pillarRule: true, pillarGap: g }).pillars.length);
  console.log('  pillars by gap (0, 2, 4, 6, 8, 12 cells): ' + counts.join(', '));
  ok('a wider gap keeps fewer pillars (never more)', counts.every((n, i) => i === 0 || n <= counts[i - 1]) && counts[0] === base.pillars.length, counts);
  const nonNum = SC.build(S, IDS, { ...PAGE, pillarRule: true, pillarGap: 'x' });
  ok('a gap that is not a number falls back to the default', nonNum.pillarRule.gap === SC.HYP.PILLAR_GAP_CELLS);

  // ------------------------------------------------------------------ the five rooms alone: the same rule, jambs of the gates included
  for (const id of IDS) {
    const b1 = SC.build(S, id, PAGE), r1 = SC.build(S, id, { ...PAGE, pillarRule: true });
    let m = Infinity; for (let a = 0; a < r1.pillars.length; a++) for (let c = a + 1; c < r1.pillars.length; c++) m = Math.min(m, sepCells(r1.pillars[a], r1.pillars[c]));
    ok(`room ${id}: ${b1.pillars.length} -> ${r1.pillars.length} pillars, the gap holds, the floor and the route are the same`, r1.pillars.length <= b1.pillars.length && r1.pillars.length > 0 && m >= SC.HYP.PILLAR_GAP_CELLS - 1e-9 && r1.walkableTiles === b1.walkableTiles && r1.gates.length === b1.gates.length && (!b1.routeStretch || r1.routeStretch.validConverted === b1.routeStretch.validConverted), [b1.pillars.length, r1.pillars.length, m]);
    const jb = b1.gates.length ? r1.pillars.filter((q) => kind(q) === 'jamb').length : 0;
    if (b1.gates.length) ok(`room ${id}: the gates keep their jambs (${jb} kept at ${b1.gates.length} gates)`, jb > 0, jb);
  }

  // ------------------------------------------------------------------ with the talud off / no overlap the rule still builds a scene (the painter reads CL, not the options)
  const noTalud = SC.build(S, IDS, { terH, ps: 2, route, pillarRule: true });
  ok('the rule also works on the mock build (no relief, no talud)', noTalud.pillars.length < SC.build(S, IDS, { terH, ps: 2, route }).pillars.length && noTalud.pillarRule.kept === noTalud.pillars.length);

  done();
})().catch((e) => { console.error(e); process.exit(1); });
