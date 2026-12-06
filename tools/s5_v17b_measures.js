/* V17b measures (informative, nothing enforced): ms per hero position of the ready static layer (prepare of the structure pixels, once per scene) and per sweep (the layer: field + fill), exact (HYP.STEP 0.5) and fast (STEP 1), rooms 6, 17 and the union, fondo / piso;
   share of the frame touched by Lean and by Tail (three hero places); share of fill pixels that carry a streak of the static edge / AO (static fill vs the clean fill: max channel difference > 16).   node tools/s5_v17b_measures.js */
const { performance } = require('perf_hooks');
(async () => {
  const fx = await require('./s5_fixture.js').setup(['s5/paint', 's5/depth', 's5/still', 's5/project', 's5/depthview']), { E, S, terH, route, IDS } = fx, H = require('./s5_v16_hashes.js'), SC = E.s5.scene, PNT = E.s5.paint, D = E.s5.depth, PR = E.s5.project, kw0 = { ...H.KW, light: 0 };
  const med = (a) => { const b = [...a].sort((x, y) => x - y); return b[b.length >> 1]; };
  console.log('scene | frame px | structure px | prepare ms | layer ms exact / fast (median of 5, 3 hero places) | touched % lean / tail | streak % of fill (static vs clean)');
  for (const row of ['fondo', 'piso']) for (const id of ['6', '17', 'union']) {
    const key = id === 'union' ? IDS : (IDS.find((x) => String(x) === id) !== undefined ? IDS.find((x) => String(x) === id) : +id), sc = SC.build(S, key, { terH, ps: 2, route, ...H.BASE, ...H.FXO, conv: row }), fl = PNT.flat(sc), rm = D.prepare(D.input(sc, fl, {})), base = D.fx(rm, 0, 0, kw0), clean = D.fx(rm, 0, 0, { ...kw0, edges: false, ao: 0 });
    const t0 = performance.now(); const src = PR.prepare(sc, fl, base, rm), tp = performance.now() - t0;
    const walk = []; for (let i = 0; i < sc.walk.length; i++) if (sc.walk[i]) walk.push(i); const heroes = [0.1, 0.5, 0.9].map((q) => { const i = walk[Math.floor(q * (walk.length - 1))]; return [i % sc.Wc + 0.5, ((i / sc.Wc) | 0) + 0.5]; });
    const time = (step) => { PR.HYP.STEP = step; const ts = []; for (const hero of heroes) for (let k = 0; k < 5; k++) { const a = performance.now(); PR.layer(sc, fl, base, rm, src, 0, { hero }); ts.push(performance.now() - a); } PR.HYP.STEP = 0.5; return med(ts); };
    const te = time(0.5), tf = time(1), n = base.w * base.h; let lean = 0, tail = 0, streak = 0, fillN = 0;
    for (const hero of heroes) { const L = PR.layer(sc, fl, base, rm, src, 0, { hero, mode: 'lean' }), T = PR.layer(sc, fl, base, rm, src, 0, { hero, mode: 'tail' }); lean += L.touchedPct / 3; tail += T.touchedPct / 3;
      PR.HYP.FILL = 'clean'; const C = PR.layer(sc, fl, base, rm, src, 0, { hero, mode: 'lean', fill: clean }); PR.HYP.FILL = 'static';
      for (let i = 0; i < n; i++) { const o = i * 4; if (L.rgba[o] === base.rgba[o] && L.rgba[o + 1] === base.rgba[o + 1] && L.rgba[o + 2] === base.rgba[o + 2]) continue; fillN++; if (Math.max(Math.abs(L.rgba[o] - C.rgba[o]), Math.abs(L.rgba[o + 1] - C.rgba[o + 1]), Math.abs(L.rgba[o + 2] - C.rgba[o + 2])) > 16) streak++; } }
    console.log(`${row}|${id} | ${n} | ${src.n} | ${tp.toFixed(0)} | ${te.toFixed(0)} / ${tf.toFixed(0)} | ${lean.toFixed(1)} / ${tail.toFixed(1)} | ${(100 * streak / Math.max(1, fillN)).toFixed(1)}`); }
  fx.done && fx.done();
})();
