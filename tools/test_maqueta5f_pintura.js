/* STAGE 5, 5F maqueta, P7: the gates B-G2 .. B-G4 of the painted stack and of the depth layers (tools/maqueta_pintura_checks.js; B-G1 = tools/test_maqueta5f_cierre.js, B-G6 = tools/test_maqueta5f_pintura_frozen.js, B-G5 = tools/ui/test_stage5_maqueta_pintura_ui.js).
     node --max-old-space-size=6000 tools/test_maqueta5f_pintura.js [--only G2,G3,G4a:c2_base,G4d ...]     (about 5 minutes: three whole-frame passes of A1 per combination and the extra passes of G4d / G4e / G4f) */
'use strict';
const K = require('./maqueta_pintura_checks.js'), fs = require('fs'), path = require('path');
const oi = process.argv.indexOf('--only'), only = oi < 0 ? null : process.argv[oi + 1].split(','), want = (k) => !only || only.some((o) => k === o || k.startsWith(o));
let pass = 0, fail = 0; const out = (name, r) => { const ok = r.ok; ok ? pass++ : fail++; const j = JSON.stringify(r, (k, v) => (k === 'inversions' ? undefined : v)); console.log((ok ? 'PASS ' : 'FAIL ') + name + ' ' + j.slice(0, 600)); };
(async () => {
  const t0 = Date.now(), S = await K.setup(), ids = K.LITERAL.combos.map((c) => c.id), tm = {}; const tm1 = (n, f) => { const t = Date.now(), r = f(); tm[n] = Date.now() - t; return r; };
  console.log('setup ' + (Date.now() - t0) + ' ms ' + JSON.stringify(S.ms));
  if (want('G2')) { const r = tm1('G2', () => K.g2(S)); out('B-G2 flat stack = the fused frame byte for byte', r); console.log('  inversions (px of overlap / px where the lower class is drawn above, over the whole footprints incl. rails and fill):'); for (const v of r.inversions) console.log(`    ${v.below} < ${v.above}: overlap ${v.overlap}, inversions ${v.inversions}`); console.log('  parts: ' + JSON.stringify(r.parts) + ' layers by class ' + JSON.stringify(r.byClass)); }
  if (want('G3a')) out('B-G3a painted stack = F_pint byte for byte', tm1('G3a', () => K.g3a(S)));
  if (want('G3b')) out('B-G3b alpha only on the footprint, the whole footprint covered', tm1('G3b', () => K.g3b(S)));
  if (want('G3c')) out('B-G3c the painting reads no depth (static + w shifted / g changed)', tm1('G3c', () => K.g3c(S)));
  if (want('G3d')) out('B-G3d no contact shadow: one colour per floor top of a (terrace, sub-level, checker)', tm1('G3d', () => K.g3d(S)));
  { // the constants of the go against the module
    const lit = K.LITERAL, c = S.PT.COMBOS, same = lit.combos.every((l, i) => c[i].id === l.id && c[i].K === l.K && c[i].g === l.g && c[i].edgeK === l.edgeK) && JSON.stringify(S.PT.KW) === JSON.stringify(lit.kw);
    const DV = S.E.s5.depth.HYP, kwDepth = Object.assign({}, S.E.s5.depth.KW0, { core: 0.55, bl: [8, 24], ao: 0.8, ao_s: 10, fog: 0.5 }); let kwOk = true; for (const k of ['kj', 'kc', 'efloor', 'dark_max']) if (S.E.s5.depth.KW0 && S.E.s5.depth.KW0[k] !== lit.kw[k]) kwOk = false;
    out('B4 constants: PT.COMBOS = the go (g = 3 sqrt 2 = ' + S.PT.COMBOS[2].g + '), PT.KW = the pass constants (light .4, core .55, bl 8 24, ao .8, ao_s 10, fog .5; kj .65, kc .45, efloor .35, dark_max .5), PT.MAT.TERR = RELIEF.TERR', { ok: same && kwOk && S.PT.MAT.TERR === S.E.s5.paint.RELIEF.TERR && S.E.s5.maqueta.depthin.dacGain(S.ctx.T) !== undefined && Math.abs(S.PT.COMBOS[2].g - S.E.s5.maqueta.depthin.dacGain(S.ctx.T)) < 1e-9, same, kwOk, dacGain: S.E.s5.maqueta.depthin.dacGain(S.ctx.T), g: S.PT.COMBOS[2].g }); }
  for (const id of ids) {
    if (want('G4a:' + id) || want('G4b:' + id) || want('G4c:' + id) || (!only && true)) { const t = Date.now(); const r = K.run(S, id); tm['run:' + id] = Date.now() - t;
      out(`B-G4a ${id}: composite of its layers = A1 at pose (0, 0) over F_pint within 1 level (K ${r.combo.K}, g ${+r.combo.g.toFixed(4)}, edgeK ${r.combo.edgeK})`, K.g4a(S, id));
      out(`B-G4b ${id}: alpha only on the pixels the painted layer sees`, K.g4b(S, id)); out(`B-G4c ${id}: halo = 0 px at pose 0`, K.g4c(S, id)); console.log(`  ${id}: passes ${r.ms.pass} ms, decomposition ${r.ms.decompose} ms, depth layers ${r.dec.layers.length}, ajuste (non-affine, baked) ${r.dec.stats.ajuste} px of ${r.dec.stats.painted} (${(100 * r.dec.stats.ajuste / r.dec.stats.painted).toFixed(1)} %), clipped C > 255: ${r.dec.stats.clipped}`); }
  }
  if (want('G4d')) out('B-G4d two different Zh give the same frame (c2_base)', tm1('G4d', () => K.g4d(S, 'c2_base')));
  if (want('G4e')) out('B-G4e two runs, the same sha256 (c3_marcado)', tm1('G4e', () => K.g4e(S, 'c3_marcado')));
  if (want('G4f')) out('B-G4f edgeK 0 draws no line (c1_sutil = the pass with the edges off)', tm1('G4f', () => K.g4f(S, 'c1_sutil')));
  if (want('G4g') && !only) { const t = K.g4g(S, ids); console.log('B-G4g difference between combinations (informed, not asserted): ' + JSON.stringify(t)); }
  { // the pack on disk
    const P = path.join(K.ROOT, 'docs/crystallizers/07-stage5/proto_maqueta_5f/pintura_pack'); if (fs.existsSync(path.join(P, 'stack.json')) && !only) { const st = JSON.parse(fs.readFileSync(path.join(P, 'stack.json'), 'utf8'));
      out('pack: stack.json lists 87 painted layers and 156 depth layers per combination, every one with its sha256', { ok: st.pintura.length === 87 && ids.every((c) => st.profundidad[c].length === 156) && st.pintura.every((l) => /^[0-9a-f]{64}$/.test(l.sha256)), painted: st.pintura.length });
      out('pack: stack.json lists the 87 layers of the FLAT stack ("Modelo 1 solo"), ids plano_<id>, every one with its sha256 and the capa it copies', { ok: st.plana.length === 87 && st.plana.every((l, k) => l.id === 'plano_' + st.pintura[k].id && l.capa === st.pintura[k].id && l.tipo === 'plano' && /^[0-9a-f]{64}$/.test(l.sha256)), n: st.plana.length }); } }
  console.log(`\n${pass} passed, ${fail} failed, ${((Date.now() - t0) / 1000).toFixed(0)} s ` + JSON.stringify(tm)); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
