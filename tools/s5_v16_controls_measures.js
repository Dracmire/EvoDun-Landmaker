/* STAGE 5 (mode 7), V16 step 0.4 (informative): what the four 2D-HD controls do TODAY in Cam 9 (fondo / piso), measured on the pure logic (no page).
     node tools/s5_v16_controls_measures.js
   (a) hero: the units of Measures in H (terH = 2 x tilesPerH, subH = 0.22 terH) and the hero sprite (12 x 32 px = 2 tiles at ps 2, PNT.HERO) for tilesPerH 1.5 / 2 / 3 / 4;
   (b) terrace: the scene (room 17, direct height, fondo and piso) for terH 3 / 4 / 6 / 8 (the shape is rebuilt with that terH: seconds), scene size in px and the tallest height in px;
   (c) sub-terrace: DAC3 cap subH <= terH / (subs + climb - 0.5) per number of sub-terraces, and the subH that Measures in H gives (0.22 terH);
   (d) exaggeration: `vScale` reaches the scene only with a perspective camera (src/ui.js: p.kind === 'persp'); nothing here to measure in Cam 9 (see the UI part of the report). */
(async () => {
  const mk = async (popts) => { const t0 = Date.now(), fx = await require('./s5_fixture.js').setup(['s5/paint', 's5/depth'], popts); fx.secs = (Date.now() - t0) / 1000; return fx; };
  const BASE = { relief: true, stairFit: true, direct: true, pillarRule: true, roomTint: true, roomTintK: 0.4 };
  const f0 = await mk(); const E = f0.E, PNT = E.s5.paint, SC = E.s5.scene, ST = E.stage;
  console.log('(a) tilesPerH -> Measures in H: terH, subH | hero sprite px (fixed 12 x 32 = 2 tiles at ps 2)');
  for (const tp of [1.5, 2, 3, 4]) { const d = ST.derive(tp); console.log(`    tilesPerH ${tp}: terH ${d.terH}, subH ${d.subH.toFixed(3)} | sprite ${PNT.HERO.W} x ${PNT.HERO.H} px  (a hero of ${tp} tiles = ${tp * 16} px tall at ps 2)`); }

  console.log('(b) terH (direct height, P.subH = 0.22 terH): shape seconds | room 17 scene px (W x H) and tallest height in px | cells per terrace');
  for (const terH of [3, 4, 6, 8]) { const fx = await mk({ terH }); for (const row of ['fondo', 'piso']) { const t0 = Date.now(), sc = SC.build(fx.S, 17, { terH, subH: +(0.22 * terH).toFixed(4), ps: 2, route: fx.route, ...BASE, conv: row }), p = sc.paint;
      console.log(`    terH ${terH} ${row.padEnd(5)}: shape ${fx.secs.toFixed(1)} s, scene ${((Date.now() - t0) / 1000).toFixed(2)} s | ${p.Wp} x ${p.Hp} px, hExp ${sc.hExp ? (Math.max.apply(null, Array.from(sc.hExp))).toFixed(1) : '-'} | cells per terrace ${(terH * 5.81 / 4).toFixed(2)}`); } }
  console.log('(c) DAC3 cap of the sub-terrace height: subH <= terH / (subs + climb - 0.5), climb 2 (the viewer default), as a fraction of terH');
  console.log('    subs ' + [1, 2, 3, 4, 5, 6].map((k) => `${k}: ${(1 / (k + 1.5)).toFixed(3)}`).join(' | ') + '   (Measures in H gives 0.22; with subs 3 the cap is 0.222)');
  console.log('(d) OVERLAP of the terrace slider and the exaggeration: terH 6 (shape rebuilt, subH 0.22 terH) against terH 4 + exag 1.5, room 17, fondo and piso: heights, pixels of the flat paint, what differs');
  { const crypto = require('crypto'), md5 = (...a) => { const h = crypto.createHash('md5'); for (const b of a) h.update(Buffer.from(b.buffer, b.byteOffset, b.byteLength)); return h.digest('hex'); }, fx6 = await mk({ terH: 6 });
    for (const row of ['fondo', 'piso']) { const o = (fx, terH, ex) => ({ terH, subH: +(0.22 * terH).toFixed(4), ps: 2, route: fx.route, ...BASE, conv: row, ...(ex ? { exag: ex } : {}) }), a = SC.build(fx6.S, 17, o(fx6, 6)), b = SC.build(f0.S, 17, o(f0, 4, 1.5)), fa = PNT.flat(a), fb = PNT.flat(b);
      let dh = 0; for (let i = 0; i < a.hExp.length; i++) if (Math.abs(a.hExp[i] - b.hExp[i]) > 1e-9) dh++; let dp = 0; const n = Math.min(fa.rgb.length, fb.rgb.length); for (let i = 0; i < n; i += 3) if (fa.rgb[i] !== fb.rgb[i] || fa.rgb[i + 1] !== fb.rgb[i + 1] || fa.rgb[i + 2] !== fb.rgb[i + 2]) dp++;
      console.log(`    ${row.padEnd(5)}: hExp tiles that differ ${dh} of ${a.hExp.length} | walk ${a.walkableTiles} vs ${b.walkableTiles} | painted ${a.paint.Wp} x ${a.paint.Hp} vs ${b.paint.Wp} x ${b.paint.Hp} | flat pixels that differ ${dp} of ${n / 3} | stairs ${a.connectors ? a.connectors.length : '-'} vs ${b.connectors ? b.connectors.length : '-'}`); } }
  process.exit(0);
})();
