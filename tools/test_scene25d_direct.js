/* STAGE 5 (mode 7), V12 DIRECT HEIGHT ([U] 2026-12-02 15:31, "la conversion de eso a 2.5 es directa, no?"; opts.direct of E.s5.scene.build, absent = the V11 build byte for byte).
   Until now the scene rescaled every height by TER_JUMP / terH, so a terrace was ALWAYS 5.81 cells tall whatever P.terH was (and P.subH changed nothing the eye could see). With opts.direct the scale is ONE constant, HYP.K_DIRECT = 5.81 / 4 cells per DAC height unit
   (the mock's terH 4), so terH and subH of the shape act as they do in DAC; at terH 4 the frame is the V11 one byte for byte. The size of the stairs stays the V11 constant here (opts.stairFit is the next step), so the walkable topology does not depend on terH.
     node tools/test_scene25d_direct.js */
const crypto = require('crypto');
const fx = require('./s5_fixture.js');
const BASE = { 'neutral:17': 'a3cd9eb975c14c3da103f1390cba1196', 'neutral:union': '5503ee84a4df8ced37595968962a12f2', 'page:17': '8daf6755e7d9e5f5654305304bb7ab45', 'page:6': '8818bcc94437115dbc17b9f376474edd', 'page:union': 'ff3d8f6de9dd5d6fedc4879e228af975' };   // the V11 frames (see test_scene25d_plates.js)
(async () => {
  const f4 = await fx.setup(['render', 's5/paint']), { E, S, terH, IDS, route, ok } = f4, SC = E.s5.scene, PNT = E.s5.paint;
  const PAGE = { ps: 2, relief: true, treads: true, rails: true, talud: true, taludOverlap: true, taludSub: true, pillarRule: true, pillarGap: 6, stairLen: 0.5 };
  const md5 = (fl) => crypto.createHash('md5').update(Buffer.from(fl.rgb.buffer)).update(Buffer.from(fl.Z.buffer)).update(Buffer.from(fl.cls)).digest('hex');
  const same = (a, b) => a.length === b.length && a.every((v, i) => Object.is(v, b[i]));
  ok('HYP.K_DIRECT is the mock\'s scale: TER_JUMP / 4', SC.HYP.K_DIRECT === SC.HYP.TER_JUMP / 4, SC.HYP.K_DIRECT);

  // ---------------------------------------------------------------- at the mock's terH 4 the direct build IS the V11 build
  for (const [name, o, room] of [['neutral', {}, 17], ['neutral', {}, 'union'], ['page', PAGE, 17], ['page', PAGE, 6], ['page', PAGE, 'union']]) {
    const rooms = room === 'union' ? IDS : room, off = SC.build(S, rooms, { terH, ...o, route }), on = SC.build(S, rooms, { terH, ...o, route, direct: true, subH: 0.88 });
    ok(`${name} ${room}: direct at terH 4 = the V11 frame (hash)`, md5(PNT.flat(on)) === BASE[name + ':' + room] && md5(PNT.flat(off)) === BASE[name + ':' + room]);
    ok(`${name} ${room}: direct at terH 4: KSC and CLIMB equal the V11 ones`, on.hyp.KSC === off.hyp.KSC && Math.abs(on.hyp.CLIMB - off.hyp.CLIMB) < 1e-9, [on.hyp.KSC, off.hyp.KSC, on.hyp.CLIMB, off.hyp.CLIMB]);
  }

  // ---------------------------------------------------------------- other terH: the shape is built with that terH (levelH scales with it), the scene follows only with direct
  const at = {};
  for (const th of [3, 6, 8]) { const f = await fx.setup(['render', 's5/paint'], { terH: th });
    const mk = (o) => f.E.s5.scene.build(f.S, f.IDS, { terH: th, ...PAGE, ...o, route: f.route });
    at[th] = { f, off: mk({}), on: mk({ direct: true, subH: +(0.22 * th).toFixed(4) }) }; }
  at[4] = { f: f4, off: SC.build(S, IDS, { terH, ...PAGE, route }), on: SC.build(S, IDS, { terH, ...PAGE, route, direct: true, subH: 0.88 }) };
  const span = (sc) => { let lo = Infinity, hi = -Infinity; for (let i = 0; i < sc.Wc * sc.Hc; i++) if ((sc.CL[i] === 1 || sc.CL[i] === 2) && Math.abs(sc.hExp[i] - sc.hNative[i]) < 1e-9) { lo = Math.min(lo, sc.HT[i]); hi = Math.max(hi, sc.HT[i]); } return [lo, hi]; };
  const s4off = span(at[4].off), s4on = span(at[4].on);
  for (const th of [3, 6, 8]) {
    const [lo, hi] = span(at[th].on), [lo0, hi0] = span(at[th].off), k = th / 4;
    ok(`terH ${th}: WITHOUT direct the floor span is the same as at terH 4 (the V11 normalisation: ${(hi0 - lo0).toFixed(2)} cells)`, Math.abs((hi0 - lo0) - (s4off[1] - s4off[0])) < 1e-6, { lo0, hi0, s4off });
    ok(`terH ${th}: WITH direct the floor span is ${k}x the terH 4 one (${(hi - lo).toFixed(2)} cells)`, Math.abs((hi - lo) - k * (s4on[1] - s4on[0])) < 1e-6 && Math.abs(lo - k * s4on[0]) < 1e-6, { lo, hi, s4on, k });
    ok(`terH ${th}: with direct KSC is the constant, CLIMB follows subH`, at[th].on.hyp.KSC === SC.HYP.K_DIRECT && Math.abs(at[th].on.hyp.CLIMB - SC.HYP.CLIMB_SUBS * 0.22 * th * SC.HYP.K_DIRECT) < 1e-3, [at[th].on.hyp.KSC, at[th].on.hyp.CLIMB]);
    // every stair / floor height scales; the walls (constant WALL_H over the floor they stand on) do not
    let worst = 0, n = 0; const a = at[th].on, b = at[4].on; if (a.Wc === b.Wc && a.Hc === b.Hc) for (let i = 0; i < a.Wc * a.Hc; i++) if ((a.CL[i] === 1 || a.CL[i] === 2 || a.CL[i] === 3) && b.CL[i] === a.CL[i]) { worst = Math.max(worst, Math.abs(a.HT[i] - k * b.HT[i])); n++; }
    ok(`terH ${th}: every floor and stair tile is ${k}x its terH 4 height (${n} tiles, worst ${worst.toExponential(1)})`, n > 1500 && worst < 1e-6, { n, worst });
    // topology
    ok(`terH ${th}: the walkable topology does not move (walkable tiles, classes, terraces, stairs, connector footprints)`, a.walkableTiles === b.walkableTiles && same(a.walk, b.walk) && same(a.CL, b.CL) && same(a.ter, b.ter) && same(a.stairC, b.stairC) && JSON.stringify(a.connectors.map((e) => e.footprint)) === JSON.stringify(b.connectors.map((e) => e.footprint)), { a: a.walkableTiles, b: b.walkableTiles });
    ok(`terH ${th}: visibility and route stretch keep their shape (same tiles, route still checks)`, a.visibility.tiles === b.visibility.tiles && a.routeStretch && b.routeStretch && a.routeStretch.valid === b.routeStretch.valid, [a.visibility.tiles, b.visibility.tiles]);
  }

  // ---------------------------------------------------------------- subH is independent of terH, inside DAC's own limit E.subHeight = min(subH, terH / (subs + climb - 0.5)) (terH 4, 3 subs, climb 2: 0.889, so 0.88 is already at the cap)
  { const step = (s) => { const by = new Map(); for (let i = 0; i < s.Wc * s.Hc; i++) if ((s.CL[i] === 1 || s.CL[i] === 2) && Math.abs(s.hExp[i] - s.hNative[i]) < 1e-9) { const t = s.ter[i]; if (!by.has(t)) by.set(t, new Set()); by.get(t).add(+s.HT[i].toFixed(4)); } let m = Infinity; for (const [, v] of by) { const a = [...v].sort((p, q) => p - q); for (let k = 1; k < a.length; k++) m = Math.min(m, a[k] - a[k - 1]); } return m; };
    const minT = (s, t) => { let m = Infinity; for (let i = 0; i < s.Wc * s.Hc; i++) if ((s.CL[i] === 1 || s.CL[i] === 2) && s.ter[i] === t && Math.abs(s.hExp[i] - s.hNative[i]) < 1e-9) m = Math.min(m, s.HT[i]); return m; };
    const run = async (subH) => { const fz = await fx.setup(['render', 's5/paint'], { terH: 4, subH }); return fz.E.s5.scene.build(fz.S, fz.IDS, { terH: 4, ...PAGE, direct: true, subH, route: fz.route }); };
    const base = at[4].on, half = await run(0.44), big = await run(1.76);
    ok(`subH 0.44 at terH 4: the sub-terrace step of the scene halves (${step(half).toFixed(3)} against ${step(base).toFixed(3)} cells)`, Math.abs(step(half) / step(base) - 0.5) < 0.02, [step(half), step(base)]);
    ok(`subH 0.44 at terH 4: the terrace jump is still terH (lowest floor of terrace 2 minus the one of terrace 1: ${(minT(half, 2) - minT(half, 1)).toFixed(2)} against ${(minT(base, 2) - minT(base, 1)).toFixed(2)} cells)`, Math.abs((minT(half, 2) - minT(half, 1)) - (minT(base, 2) - minT(base, 1))) < 0.7, [minT(half, 2) - minT(half, 1), minT(base, 2) - minT(base, 1)]);
    ok(`subH 1.76 at terH 4: DAC caps it (${step(big).toFixed(3)} cells, the cap is ${(4 / 4.5 * SC.HYP.K_DIRECT).toFixed(3)}): asking for more sub-terrace height than the cap changes nothing`, Math.abs(step(big) - 4 / 4.5 * SC.HYP.K_DIRECT) < 0.02, [step(big)]); }
  f4.done();
})().catch((e) => { console.error(e); process.exit(1); });
