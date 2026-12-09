/* STAGE 5, 5F maqueta, P4, G4: the NAMED MUTATIONS of the measure. Each one breaks the measure on purpose and the checks of tools/maqueta_profundidad_checks.js must turn RED where the request says; the baseline must be green. The per-room measures are restricted to a few rooms (`rooms`) to be quick: they do not change what a mutation breaks.
   (a) the sign of the pose displacement inverted          -> G3a (the synthetic map answers by hand)
   (b) displace by Z instead of by 1 / Z                    -> G3a
   (c) Zh at another plane than the hero's                  -> G3c ("the hero does not move") and G3a
   (d) a cajon cut moved by one w unit in the file          -> G2c (an element is no longer in the interval of its cajon)
   (e) the row `piso` used instead of `fondo`               -> G2b (the union is no longer the frame of the clean fondo)
   No mutation of a hypothesis constant. `node tools/test_maqueta5f_profundidad_mut.js`. */
const X = require('./maqueta_capas_checks.js'), Y = require('./maqueta_profundidad_checks.js'), PK = require('./maqueta_capas_pack.js');
(async () => {
  const ctx = await X.setup(); let fail = 0; const RED = (R) => Y.KEYS.filter((k) => R[k] && !R[k].ok), t0 = Date.now();
  const report = (name, R, must, all) => { const red = RED(R), good = all ? must.every((k) => red.includes(k)) : must.some((k) => red.includes(k)); if (!good) fail++; console.log(`${good ? 'PASS' : 'FAIL'} ${name}: red = [${red.join(', ')}] (expected ${all ? 'all of' : 'one of'} [${must.join(', ')}]) [${((Date.now() - t0) / 1000).toFixed(0)} s]`); };
  const fast = { rooms: [17] };
  { const red = RED(await Y.run(ctx, fast)); if (red.length) fail++; console.log(`${red.length ? 'FAIL' : 'PASS'} baseline: red = [${red.join(', ')}] (expected none)`); }
  report('(a) the sign of the pose displacement inverted', await Y.run(ctx, { ...fast, shift: { flip: true } }), ['G3a']);
  report('(b) displacement by Z instead of 1 / Z', await Y.run(ctx, { ...fast, shift: { byZ: true } }), ['G3a']);
  report('(c) Zh at another plane than the hero\'s', await Y.run(ctx, { ...fast, zhOther: (w, control) => control }), ['G3c', 'G3a'], true);
  report('(d) a cajon cut moved by one w unit in the file', await Y.run(ctx, { ...fast, mutateCut: (p) => { if (p.method === 'layer') return; p.boxes.forEach((b) => { if (b.lo !== null) b.lo += 1; if (b.hi !== null) b.hi += 1; }); p.cuts = p.cuts.map((c) => c + 1); } }), ['G2c']);
  { const conv = 'piso', pk = await PK.build(ctx, { conv }); report('(e) the row piso instead of fondo', await Y.run(ctx, { ...fast, conv, packFiles: pk.files }), ['G2b']); }
  console.log(fail ? `\n${fail} FAILED` : '\nall mutations behave as expected'); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
