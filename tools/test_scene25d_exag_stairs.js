/* STAGE 5 (mode 7), V18a: the stairs under the vertical exaggeration (request of [R] 2026-12-06, section 1; E.s5.scene.build opts.exag + opts.stairFit; HYP.STAIR_EXAG_K / HYP.STAIR_EXAG_TREADS, module level, no UI until [U] chooses).
   CAUSE (README 1.21): the fitted stair takes its length from D = (jump between its levels) / EXAG, so the footprint of a stair is the one of exag 1 while its rise is EXAG times taller: the slope grows with EXAG (A = today).
   OPTIONS: A K 0 (today), B K 0.5, C K 1 (length x EXAG: the slope of exag 1), D K 0 and the treads per tile x EXAG.
   (1) OFF = the build of V17c byte for byte (K 0, treads off): the md5 of the scene (flat paint, Z, class) of the union and of rooms 20, 17, 6, 5 at exag 1 / 2 / 3 and stairLen 0.75 / 1 equals the golden captured on the V17c tree; every option at exag 1 equals it too;
   (2) every option, exag 1 / 2 / 3, stairLen 0.25 .. 1: 4 of 4 stairs placed in the union, the route walkable, the walkable region does not split, walls and pillars unchanged;
   (3) option A: the slope grows with exag (x exag, measured); option C: the slope at exag 3 is at most 1.5 x the one of exag 1 at stairLen 1 and at most 2 x at 0.75 (the rows are whole tiles); B is between A and C; the length never shrinks below the one of today;
   (4) a stair that does not fit at its wanted length falls to the longest that fits, never below today's (reported: got <= wanted);
   (5) D: the treads per tile of the paint are treadsN x exag, the footprint is the one of A;
   (5b) V20: the MODULE DEFAULT is K 0 + treads true (option D, [U] 2026-12-07 03:29); the default build equals option D at exag 3 and the V17c golden at exag 1;
   (6) mutation: the multiplier of the length removed -> (3) turns red.      node tools/test_scene25d_exag_stairs.js [--print]  (--print writes the golden table) */
const crypto = require('crypto'), fs = require('fs'), path = require('path'), vm = require('vm');
const fx = require('./s5_fixture.js');
(async () => {
  const f = await fx.setup(['render', 's5/paint']), { E, S, terH, IDS, route, ok } = f, SC = () => E.s5.scene, PNT = E.s5.paint, W = S.W, ps = 2;
  const PAGE = { terH, route, subH: f.P.subH, direct: true, stairFit: true, relief: true, treads: true, treadsN: 3, rails: true, railW: 3, talud: true, taludPillar: 0.7, taludWall: 1, taludOverlap: true, taludSub: true, taludSubK: 1, pillarRule: true, pillarGap: 6, stairLen: 0.75 };
  const OPT = { A: [0, false], B: [0.5, false], C: [1, false], D: [0, true] };
  const md5 = (fl) => crypto.createHash('md5').update(Buffer.from(fl.rgb.buffer)).update(Buffer.from(fl.Z.buffer)).update(Buffer.from(fl.cls)).digest('hex');
  const build = (room, exag, opt, sl) => { const H = SC().HYP; H.STAIR_EXAG_K = OPT[opt][0]; H.STAIR_EXAG_TREADS = OPT[opt][1]; const sc = SC().build(S, room, { ...PAGE, stairLen: sl, exag }); H.STAIR_EXAG_K = DEF.k; H.STAIR_EXAG_TREADS = DEF.t; return sc; };
  const DEF = { k: SC().HYP.STAIR_EXAG_K, t: SC().HYP.STAIR_EXAG_TREADS };   // V20: the module defaults, read before any build sets an option
  const SCN = [['union', IDS], ['20', 20], ['17', 17], ['6', 6], ['5', 5]];
  const slopes = (sc) => sc.connectors.filter((e) => e.fits).map((e) => { const [r0, r1] = e.rows, n = r1 - r0 + 1, x = Math.round((e.cols[0] + e.cols[1]) / 2), a = sc.hExp[r0 * sc.Wc + x], b = sc.hExp[r1 * sc.Wc + x], rise = Math.abs(a - b) + (n > 1 ? Math.abs(a - b) / (n - 1) : 0); return { k: e.k, n, slope: rise / (n * ps), fp: e.footprint.length, got: e.lenInfo ? e.lenInfo.got : n, wanted: e.lenInfo ? e.lenInfo.wanted : n }; });
  // (1) the golden of the V17c tree
  const GOLD = path.join(__dirname, 's5_v18_golden.json');
  const table = {}; for (const [name, room] of SCN) for (const sl of [0.75, 1]) for (const ex of [1, 2, 3]) table[`${name}|${sl}|${ex}`] = md5(PNT.flat(build(room, ex, 'A', sl)));
  if (process.argv.includes('--print')) { fs.writeFileSync(GOLD, JSON.stringify(table, null, 1)); console.log('golden written: ' + Object.keys(table).length + ' entries'); process.exit(0); }
  const gold = JSON.parse(fs.readFileSync(GOLD, 'utf8')), bad1 = Object.keys(gold).filter((k) => gold[k] !== table[k]);
  ok(`OFF (K 0, treads off) = the V17c build byte for byte: ${Object.keys(gold).length} scenes (union and rooms 20, 17, 6, 5; exag 1 / 2 / 3; stairLen 0.75 / 1)`, bad1.length === 0 && Object.keys(gold).length === 30, bad1.slice(0, 3));
  { const bad = []; for (const opt of ['B', 'C', 'D']) for (const [name, room] of SCN) for (const sl of [0.75, 1]) if (md5(PNT.flat(build(room, 1, opt, sl))) !== gold[`${name}|${sl}|1`]) bad.push(`${opt} ${name} ${sl}`); ok('every option at exag 1 = the V17c build (nothing changes at exag 1)', bad.length === 0, bad); }
  // (2) + (3) + (4)
  const rowsOf = {}; { const bad = [], badW = [];
    const base = build(IDS, 3, 'A', 0.75);
    for (const sl of [0.25, 0.5, 0.75, 1]) for (const opt of ['A', 'B', 'C', 'D']) for (const ex of [1, 2, 3]) {
      const sc = build(IDS, ex, opt, sl), rt = route.map((t) => { const [cx, cy] = sc.toC(t % W, (t / W) | 0); return cy * sc.Wc + cx; }), placed = sc.connectors.filter((e) => e.fits).length, sl_ = slopes(sc); rowsOf[`${opt}|${sl}|${ex}`] = sl_;
      const walkOk = rt.every((i) => sc.walk[i]);
      if (placed !== 4 || sc.connectors.length !== 4 || !walkOk) bad.push({ opt, sl, ex, placed, n: sc.connectors.length, walkOk });
      const b0 = build(IDS, ex, 'A', sl); if (sc.wallTiles !== b0.wallTiles || sc.pillars.length !== b0.pillars.length) badW.push({ opt, sl, ex, walls: [sc.wallTiles, b0.wallTiles], pillars: [sc.pillars.length, b0.pillars.length] });
    }
    ok('every option, exag 1 / 2 / 3, stairLen 0.25 / 0.5 / 0.75 / 1: 4 of 4 stairs placed in the union and the route walkable', bad.length === 0, bad.slice(0, 3));
    ok('walls and pillars: the same count as option A in every state (the stairs only take floor)', badW.length === 0, badW.slice(0, 3)); }
  { const sl = 1, a1 = rowsOf[`A|${sl}|1`], r = (opt, ex) => Math.max(...rowsOf[`${opt}|${sl}|${ex}`].map((x, i) => x.slope / a1[i].slope));
    ok(`option A: the slope grows with exag (x2 and x3, stairLen ${sl}): ${r('A', 2).toFixed(2)}, ${r('A', 3).toFixed(2)}`, Math.abs(r('A', 2) - 2) < 0.02 && Math.abs(r('A', 3) - 3) < 0.02, [r('A', 2), r('A', 3)]);
    ok(`option C at exag 3, stairLen 1: the slope is at most 1.5 x the one of exag 1 (${r('C', 3).toFixed(2)}); at exag 2: ${r('C', 2).toFixed(2)}`, r('C', 3) <= 1.5 + 1e-9 && r('C', 2) <= 1.5 + 1e-9, [r('C', 2), r('C', 3)]);
    ok(`option B lies between A and C at exag 3 (${r('B', 3).toFixed(2)})`, r('B', 3) <= r('A', 3) + 1e-9 && r('B', 3) >= r('C', 3) - 1e-9, [r('A', 3), r('B', 3), r('C', 3)]);
    const a75 = rowsOf['A|0.75|1']; const c75 = Math.max(...rowsOf['C|0.75|3'].map((x, i) => x.slope / a75[i].slope));
    ok(`option C at stairLen 0.75, exag 3: at most 2 x the slope of exag 1 (${c75.toFixed(2)}; the rows are whole tiles and stairLen rounds them)`, c75 <= 2 + 1e-9, c75); }
  { const bad = []; for (const key of Object.keys(rowsOf)) { const [opt, sl, ex] = key.split('|'); const a = rowsOf[`A|${sl}|${ex}`]; rowsOf[key].forEach((x, i) => { if (x.n < a[i].n || x.got > x.wanted) bad.push({ key, i, n: x.n, A: a[i].n, got: x.got, wanted: x.wanted }); }); }
    ok('the length never shrinks below the one of today, and the length got is at most the one wanted (a stair that does not fit falls to the longest that fits)', bad.length === 0, bad.slice(0, 3)); }
  // (5) D
  { const a = build(IDS, 3, 'A', 0.75), d = build(IDS, 3, 'D', 0.75), d1 = build(IDS, 1, 'D', 0.75);
    ok('option D: the treads per tile are treadsN x exag (9 at exag 3, 3 at exag 1: unchanged), the footprints are those of A', (d.exagTreads || 1) === 3 && d.treadsN === 3 && (d1.exagTreads || 1) === 1 && !('exagTreads' in a) && JSON.stringify(d.connectors.map((e) => e.footprint)) === JSON.stringify(a.connectors.map((e) => e.footprint)), [d.exagTreads, d.treadsN]); }
  // (5b) V20: option D is the DEFAULT ([U] 2026-12-07 03:29): no selector, the module default is K 0 + treads on
  { const dflt = (room, exag) => SC().build(S, room, { ...PAGE, stairLen: 0.75, exag });
    ok('V20: the module default is option D (STAIR_EXAG_K 0, STAIR_EXAG_TREADS true)', DEF.k === 0 && DEF.t === true, DEF);
    const bad = []; for (const [name, room] of SCN) { if (md5(PNT.flat(dflt(room, 3))) !== md5(PNT.flat(build(room, 3, 'D', 0.75)))) bad.push('D ' + name); if (md5(PNT.flat(dflt(room, 3))) === md5(PNT.flat(build(room, 3, 'A', 0.75)))) bad.push('=A ' + name); if (md5(PNT.flat(dflt(room, 1))) !== gold[`${name}|0.75|1`]) bad.push('exag1 ' + name); }
    ok('V20: a build with the module defaults = option D at exag 3 (and differs from A where there are stairs), and = the V17c golden at exag 1 (union and rooms 20, 17, 6, 5)', bad.filter((x) => !/^=A (27|5)/.test(x)).length === 0 && !bad.includes('=A union'), bad); }
  // (6) mutation: the length multiplier removed
  { const src = fs.readFileSync(path.join(__dirname, '../src/s5/scene.js'), 'utf8'), anchor = '* (1 + (EXAG - 1) * HYP.STAIR_EXAG_K)'; if (!src.includes(anchor)) throw new Error('mutation anchor missing');
    vm.runInThisContext(src.replace(anchor, '* 1'), { filename: 'src/s5/scene.js (mutated)' });
    const a1 = rowsOf['A|1|1'], m3 = Math.max(...slopes(build(IDS, 3, 'C', 1)).map((x, i) => x.slope / a1[i].slope));
    ok(`mutation (the length multiplier removed): option C at exag 3 is no longer within 1.5 x (${m3.toFixed(2)}): the suite turns red`, m3 > 1.5, m3);
    vm.runInThisContext(src, { filename: 'src/s5/scene.js' }); }
  f.done();
})();
