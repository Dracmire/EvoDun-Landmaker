/* STAGE 5, 5F maqueta, conversion by layers: G4, the MUTATIONS WITH NAME (request of [U] 2026-12-08, section 7). Each one breaks a converted COPY on purpose (the maqueta, its data and the layers in normal coordinates are never touched) and the
   checks of tools/maqueta_capas_checks.js must turn RED where the request says; the unmutated copy must be green in all of them. Nothing here changes a constant of a hypothesis.
     (a) swap two labels of the label layer (h17 <-> h18)             -> G-1 (and the label counts of the layer)
     (b) shift the wall layer one cell (one lattice step along x)      -> the calza of the walls
     (c) remove the connector 205 (X5-Y10: its cells)            -> G-2 (the critical path), G-1 and the stairs
     (d) remove the connectors 103 / 104 (X0-h17, X0-h18)               -> G-3 with X = 1 (X0 is no longer flow)
     (e) convert with the row `piso` instead of `fondo`                -> the row, the stairs (their side edges lean) and the pillars (the cap is not above the foot)
     (f) move pillar 1 one cell                                         -> the calza of the pillars
   `node tools/test_maqueta5f_capas_mut.js` (about 8 s). */
const X = require('./maqueta_capas_checks.js');
(async () => {
  let pass = 0, fail = 0; const ok = (n, c, e) => { if (c) { pass++; console.log('PASS ' + n); } else { fail++; console.log('FAIL ' + n, e === undefined ? '' : JSON.stringify(e).slice(0, 600)); } };
  const t0 = Date.now(), ctx = await X.setup(), { K, S } = ctx, C0 = K.convert(S, 'fondo'), names = ['fila', 'inversa', 'piso', 'etiquetas', 'muros', 'escaleras', 'pilares', 'G1', 'G2', 'G3'];
  const red = (R) => names.filter((k) => !R[k].ok);
  const base = X.checks(ctx, C0); ok('baseline: the converted copy is green in every check', red(base).length === 0, red(base));
  const run = (label, C, mustRed, extra) => { const R = X.checks(ctx, C), r = red(R); console.log(`  ${label}: red = [${r.join(', ')}]`); ok(`${label}: turns red where it must (${mustRed.join(', ')})`, mustRed.every((k) => r.includes(k)), { red: r }); if (extra) extra(R); return R; };
  { const C = X.copy(C0); C.etiquetas = C.etiquetas.map((e) => (e.lab === 17 ? { ...e, lab: 18 } : e.lab === 18 ? { ...e, lab: 17 } : e)); run('(a) swap the labels h17 <-> h18 in the label layer', C, ['G1', 'etiquetas']); }
  { const C = X.copy(C0), T = C.T, sh = (e) => ({ ...e, u: e.u + T.uX, v: e.v + T.vX, top: e.top.map((p) => [p[0] + T.uX, p[1] + T.vX]), south: e.south && e.south.map((p) => [p[0] + T.uX, p[1] + T.vX]), east: e.east && e.east.map((p) => [p[0] + T.uX, p[1] + T.vX]) });
    C.muros = C.muros.map(sh); run('(b) shift the wall layer one cell', C, ['muros']); }
  { const C = X.copy(C0), keep = (e) => e.lab !== 205; C.escaleras = C.escaleras.filter(keep); C.piso = C.piso.filter(keep); run('(c) remove the connector 205', C, ['G2', 'escaleras']); }
  { const C = X.copy(C0), keep = (e) => e.lab !== 103 && e.lab !== 104; C.escaleras = C.escaleras.filter(keep); C.piso = C.piso.filter(keep);   // (the cells of 103 / 104 are floor tiles of the maqueta: they are in the layer piso)
   
    const R = run('(d) remove the connectors 103 / 104', C, ['G3'], (R) => { console.log('    flow X = 1 used:', R.G3.X[1].used, '| original:', R.G3.X[1].usedOriginal, '| X0 uses', R.G3.x0.x1); }); ok('(d) X0 is no longer in the flow with X = 1', !R.G3.X[1].used.split(',').includes('0') && R.G3.X[1].usedOriginal.split(',').includes('0')); }
  { const C = K.convert(S, 'piso'); run('(e) the row piso instead of fondo', C, ['fila', 'escaleras', 'pilares']); }
  { const C = X.copy(C0), T = C.T; C.pilares = C.pilares.map((q, i) => (i === 0 ? { ...q, cap: [q.cap[0] + T.uX, q.cap[1] + T.vX, q.cap[2]], base: [q.base[0] + T.uX, q.base[1] + T.vX, q.base[2]] } : q)); run('(f) move pillar 1 one cell', C, ['pilares']); }
  console.log(`\n${pass} passed, ${fail} failed (${((Date.now() - t0) / 1000).toFixed(1)} s)`); process.exit(fail ? 1 : 0);
})();
