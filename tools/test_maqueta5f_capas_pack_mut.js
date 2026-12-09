/* STAGE 5, 5F maqueta, P3, G4: the NAMED MUTATIONS of the pack and of the measures. Each one breaks the pack / the measure on purpose and the checks of tools/maqueta_capas_pack_checks.js must turn RED where the request says; the baseline must be green.
   (a) the stairs layer removed from the union          -> G2b (the union of the layers is no longer the fused frame)
   (b) the walls layer shifted one cell                  -> G2d (recover gives another cell)
   (c) the functions of h17 and h18 swapped              -> G3c (the table of functions is no longer the words of [U])
   (d) thickness with max instead of min                 -> G3a (the synthetic map answers by hand)
   (e) the row `piso` used instead of `fondo`            -> G2c and G2f (w is not the Z of the frame of main; T and the frame are not the numbers of fondo)
   No mutation of a hypothesis constant. `node tools/test_maqueta5f_capas_pack_mut.js`. */
const X = require('./maqueta_capas_checks.js'), Y = require('./maqueta_capas_pack_checks.js');
(async () => {
  const ctx = await X.setup(); let fail = 0; const RED = (R) => Y.KEYS.filter((k) => R[k] && !R[k].ok);
  const report = (name, R, must, all) => { const red = RED(R), good = all ? must.every((k) => red.includes(k)) : must.some((k) => red.includes(k)); if (!good) fail++; console.log(`${good ? 'PASS' : 'FAIL'} ${name}: red = [${red.join(', ')}] (expected ${all ? 'all of' : 'one of'} [${must.join(', ')}])`); };
  { const red = RED(await Y.run(ctx, {})); if (red.length) fail++; console.log(`${red.length ? 'FAIL' : 'PASS'} baseline: red = [${red.join(', ')}] (expected none)`); }
  report('(a) the stairs layer removed from the union', await Y.run(ctx, { omit: ['escaleras'] }), ['G2b']);
  report('(b) the walls layer shifted one cell', await Y.run(ctx, { mutateC: (C) => { for (const e of C.muros) e.i += 1; } }), ['G2d']);
  report('(c) the functions of h17 and h18 swapped', await Y.run(ctx, { mutateFn: (rows) => { const a = rows.find((r) => r.id === 17), b = rows.find((r) => r.id === 18); const t = a.fn; a.fn = b.fn.slice(); b.fn = t.slice(); a.status = 'mutado'; } }), ['G3c']);
  report('(d) thickness with max instead of min', await Y.run(ctx, { agg: 'max' }), ['G3a']);
  report('(e) the row piso instead of fondo', await Y.run(ctx, { conv: 'piso' }), ['G2c', 'G2f'], true);
  console.log(fail ? `\n${fail} FAILED` : '\nall mutations behave as expected'); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
