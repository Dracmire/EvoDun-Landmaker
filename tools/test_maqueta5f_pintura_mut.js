/* STAGE 5, 5F maqueta, P7: the MUTATIONS of the go (B-G7): each one breaks the SOURCE on purpose (a text patch that must occur exactly once, tools/maqueta_pintura_checks.js `setup({ patch })`) and the named gates must turn RED; the others stay as they are.
   (a) fog baked into the floor layer -> B-G3c, B-G3d - (b) a depth layer not clipped to the visibility of its painted layer -> B-G4b, B-G4a - (c) the stack with the stairs under the floor -> B-G2 - (d) K ignored (always 3) -> B-G4a in c1 and c3 (c2 stays green)
   - (e) the gain g applied to the whole w -> B-G4a in c3 (c1 and c2 have g = 1) - (f) Zh dependent on the room -> B-G4d - (g) one byte of FREEZE.json -> B-G6 (tools/export_maqueta5f_pintura.js --check; here the painted layers and the files).
   No mutation touches a hypothesis constant (PT.MAT, PT.COMBOS): that is B-G6's job (tools/test_maqueta5f_pintura_frozen.js).
     node --max-old-space-size=6000 tools/test_maqueta5f_pintura_mut.js [--only a,b,...] */
'use strict';
const K = require('./maqueta_pintura_checks.js'), X = require('./export_maqueta5f_pintura.js'), fs = require('fs'), path = require('path');
const oi = process.argv.indexOf('--only'), only = oi < 0 ? null : process.argv[oi + 1].split(','), want = (k) => !only || only.includes(k);
const P = 's5/maqueta_pintura', PP = 's5/maqueta_pintura_prof'; let bad = 0;
const expect = (name, got, red, green) => { const redOk = red.every((k) => got[k] === false), greenOk = (green || []).every((k) => got[k] === true), ok = redOk && greenOk; if (!ok) bad++; console.log((ok ? 'PASS ' : 'FAIL ') + name + '  red expected: ' + red.join(', ') + (green && green.length ? '  green expected: ' + green.join(', ') : '') + '  got: ' + JSON.stringify(got)); };
(async () => {
  const t0 = Date.now();
  if (want('a')) { const S = await K.setup([{ file: P, from: 'const ter = e.ter, luma0 = 1 + MAT.TERR * (ter - 2), sub', to: 'const ter = e.ter, luma0 = (1 + MAT.TERR * (ter - 2)) * (1 - 0.3 * (v / ctx.Hp) * E.depth.HYP.Z_NEAR / 84), sub' }]);
    expect('(a) fog baked into the floor layer', { G3c: K.g3c(S).ok, G3d: K.g3d(S).ok }, ['G3c', 'G3d']); }
  if (want('b')) { const S = await K.setup([{ file: PP, from: 'const k = owner[p]; if (k < 0 || !res.geo.painted[p]) continue;', to: 'const k = owner[p] < 0 ? -1 : 0; if (k < 0 || !res.geo.painted[p]) continue;' }]);
    expect('(b) the depth layers are not clipped to the visibility of their painted layer (c2_base)', { G4b: K.g4b(S, 'c2_base').ok, G4a: K.g4a(S, 'c2_base').ok }, ['G4b', 'G4a']); }
  if (want('c')) { const S = await K.setup([{ file: P, from: 'return { layers, plan, els, mode, Wp: ctx.Wp, Hp: ctx.Hp };', to: "layers.sort((a, b) => (a.clase === 'escaleras' ? 0 : 1) - (b.clase === 'escaleras' ? 0 : 1)); return { layers, plan, els, mode, Wp: ctx.Wp, Hp: ctx.Hp };" }]);
    expect('(c) the stack with the stairs under the floor', { G2: K.g2(S).ok }, ['G2']); }
  if (want('d')) { const S = await K.setup([{ file: PP, from: '{ K: combo.K }', to: '{ K: 3 }' }]); const r = {}; for (const id of ['c1_sutil', 'c2_base', 'c3_marcado']) r['G4a:' + id] = K.g4a(S, id).ok; expect('(d) K ignored (always 3)', r, ['G4a:c1_sutil', 'G4a:c3_marcado'], ['G4a:c2_base']); }
  if (want('e')) { const S = await K.setup([{ file: PP, from: 'if (g !== 1) w -= (g - 1) * gz * z;', to: 'if (g !== 1) w *= g;' }]); expect('(e) the gain applied to the whole w (c3_marcado, the only combination with g != 1)', { 'G4a:c3_marcado': K.g4a(S, 'c3_marcado').ok }, ['G4a:c3_marcado']); }
  if (want('f')) { const S = await K.setup([{ file: PP, from: 'prof: geo.prof, nrm: geo.nrm', to: 'prof: Zh == null ? geo.prof : geo.prof.map((v) => v + (Zh - 120) * 0.5), nrm: geo.nrm' }]); expect('(f) Zh dependent on the room (the window of the pass moves with it)', { G4d: K.g4d(S, 'c2_base').ok }, ['G4d']); }
  if (want('g')) { const fz = JSON.parse(fs.readFileSync(path.join(K.ROOT, 'docs/crystallizers/07-stage5/proto_maqueta_5f/pintura_pack/FREEZE.json'), 'utf8')), bytes = JSON.stringify(fz); const k0 = Object.keys(fz.rasters)[0], mut = JSON.parse(bytes); mut.rasters[k0] = (mut.rasters[k0][0] === '0' ? '1' : '0') + mut.rasters[k0].slice(1);
    const ok0 = await X.check({ paintOnly: true }), bad1 = await X.check({ paintOnly: true, freeze: mut });
    // one byte of the committed stack.json (in memory) and one of a hypothesis constant of the module (a patch): both turn the freeze red too
    const sj = fs.readFileSync(path.join(K.ROOT, 'docs/crystallizers/07-stage5/proto_maqueta_5f/pintura_pack/stack.json')), sj2 = Buffer.from(sj); sj2[sj2.length >> 1] ^= 1; const bad2 = await X.check({ paintOnly: true, over: { 'stack.json': sj2 } });
    const bad3 = await X.check({ paintOnly: true, patch: [{ file: P, from: 'TERR: 0.15,', to: 'TERR: 0.16,' }] });
    expect('(g) the freeze: one byte of FREEZE.json / of stack.json / a PT.MAT constant', { 'B-G6 clean': ok0.ok, 'FREEZE.json byte': bad1.ok, 'stack.json byte': bad2.ok, 'PT.MAT.TERR': bad3.ok }, ['FREEZE.json byte', 'stack.json byte', 'PT.MAT.TERR'], ['B-G6 clean']); }
  console.log(`\n${bad ? bad + ' mutation(s) did NOT behave' : 'every mutation turned its gates red'} (${((Date.now() - t0) / 1000).toFixed(0)} s)`); process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
