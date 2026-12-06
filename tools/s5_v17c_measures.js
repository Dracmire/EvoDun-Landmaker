/* V17c measures (informative): the share of the pixels of stairs, ramps and the wall under a stair that the projection leaves as the static layer shows them (visible = unchanged), for the five rooms + the union (fondo and piso), three hero places:
   A the unit of V17b (h in cells used as tiles: 2 x the literal 71) without the protection, B the literal 71 without the protection, C the literal 71 with the protection (the build).   node tools/s5_v17c_measures.js */
(async () => {
  const fx = await require('./s5_fixture.js').setup(['s5/paint', 's5/depth', 's5/still', 's5/project']), { E, S, terH, route, IDS } = fx, H = require('./s5_v16_hashes.js'), SC = E.s5.scene, PNT = E.s5.paint, D = E.s5.depth, PR = E.s5.project;
  console.log('scene | stair px | A V17b unit, no protection | B literal 71, no protection | C literal 71 + protection (the build)');
  for (const row of ['fondo', 'piso']) for (const id of [...IDS, 'union']) {
    const sc = SC.build(S, id === 'union' ? IDS : id, { terH, ps: 2, route, ...H.BASE, ...H.FXO, conv: row }), fl = PNT.flat(sc), rm = D.prepare(D.input(sc, fl, {})), base = D.fx(rm, 0, 0, { ...H.KW, light: 0 }), src = PR.prepare(sc, fl, base, rm), { w, h: fh, org } = base;
    const stair = new Uint8Array(w * fh); let ns = 0; for (let y = 0; y < fh; y++) for (let x = 0; x < w; x++) { const bp = (y + org[1]) * fl.Wp + x + org[0]; if (fl.face[bp] && (fl.cls[bp] === 3 || (fl.sloped && fl.sloped[bp]) || (sc.paint.under && sc.paint.under[bp]))) { stair[y * w + x] = 1; ns++; } }
    const walk = []; for (let i = 0; i < sc.walk.length; i++) if (sc.walk[i]) walk.push(i); const heroes = [0.1, 0.5, 0.9].map((q) => { const i = walk[Math.floor(q * (walk.length - 1))]; return [i % sc.Wc + 0.5, ((i / sc.Wc) | 0) + 0.5]; });
    const share = (ps, protOn) => { const ps0 = sc.ps, pr0 = src.prot; sc.ps = ps; if (!protOn) src.prot = new Uint8Array(w * fh); let kept = 0, tot = 0; for (const hero of heroes) { const f = PR.layer(sc, fl, base, rm, src, 0, { hero }); for (let i = 0; i < w * fh; i++) if (stair[i]) { tot++; const o = i * 4; if (f.rgba[o] === base.rgba[o] && f.rgba[o + 1] === base.rgba[o + 1] && f.rgba[o + 2] === base.rgba[o + 2]) kept++; } } sc.ps = ps0; src.prot = pr0; return (100 * kept / Math.max(1, tot)).toFixed(1); };
    console.log(`${row}|${id} | ${ns} | ${share(1, false)} % | ${share(2, false)} % | ${share(2, true)} %`); }
  process.exit(0);
})();
