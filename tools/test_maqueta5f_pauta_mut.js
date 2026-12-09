/* STAGE 5, 5F maqueta, P2, G4: the NAMED MUTATIONS of the measure. Each one breaks the measure on purpose and the checks of tools/maqueta_pauta_checks.js must turn RED where the request says; the baseline must be green.
   (a) outside the frame counted as void              -> G3c (the independent recount: outside is not void)
   (b) the run cap unlimited (no cap of 6 cells)      -> G3d (the gap of 8 cells would pair groups 1 and 3)
   (c) the hero of 16 px instead of 32                -> G3g (screen height = 32 / f)
   (d) the measure on the row `piso` instead of fondo -> G3f (no pit in that frame) and G1f (the frame is not the one of origin/main)
   (e) the frame without the pit (fill with pit: false) -> G3f (1399 pit pixels expected)
   No mutation of a hypothesis constant. `node tools/test_maqueta5f_pauta_mut.js` (about 40 s). */
const X = require('./maqueta_capas_checks.js'), Y = require('./maqueta_pauta_checks.js');
(async () => {
  const ctx = await X.setup(); let fail = 0; const RED = (R) => Y.KEYS.filter((k) => R[k] && !R[k].ok);
  const report = (name, R, must, all) => { const red = RED(R), good = all ? must.every((k) => red.includes(k)) : must.some((k) => red.includes(k)); if (!good) fail++; console.log(`${good ? 'PASS' : 'FAIL'} ${name}: red = [${red.join(', ')}] (expected ${all ? 'all of' : 'one of'} [${must.join(', ')}])`); };
  { const red = RED(Y.run(ctx, {})); if (red.length) fail++; console.log(`${red.length ? 'FAIL' : 'PASS'} baseline: red = [${red.join(', ')}] (expected none)`); }
  report('(a) outside the frame counted as void', Y.run(ctx, { measure: { outsideAsVoid: true } }), ['G3c']);
  report('(b) the run cap unlimited', Y.run(ctx, { measure: { maxK: Infinity } }), ['G3d']);
  report('(c) the hero of 16 px', Y.run(ctx, { measure: { heroH: 16 } }), ['G3g']);
  report('(d) the measure on the row piso', Y.run(ctx, { measure: { conv: 'piso' } }), ['G3f', 'G1f'], true);
  report('(e) the frame without the pit', Y.run(ctx, { measure: { noPit: true } }), ['G3f']);
  console.log(fail ? `\n${fail} FAILED` : '\nall mutations behave as expected'); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
