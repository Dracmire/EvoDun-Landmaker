/* STAGE 5, 5F maqueta, PHASE B, G4: the NAMED MUTATIONS of the fill. Each one breaks the fill on purpose and the checks of tools/maqueta_relleno_checks.js must turn RED where the request says; the baseline must be green.
   (a) fill every unpainted pixel of the bounding box, the void outside included           -> G3a (the pixels that change are the filled ones and were holes)
   (b) copy the left neighbour instead of asking the 3D                                    -> G3c (cell / face / colour of an independent march)
   (c) shift the inverse by one cell                                                       -> G3c or G3d
   (d) take the FARTHEST solid of the ray instead of the nearest: (d1) in the fill -> G3c would be red ONLY where a hole ray has more than one solid: none has (0 of 48 rays), so (d1) stays green and it is reported;
       (d2) in the ray that reproduces the painter (every painted pixel of the tile buffer) -> `painter` red: this is the check that holds the nearest rule.
   (e) apply the fill also to the original example                                         -> G1o (the sha256 of the example "Proto maqueta 5F")
   PHASE B2 (the pit, request of [U] 2026-12-08 05:58; the ones above now run with the pit plane):
   (B2-a) the pit in the whole bounding box (the void outside included)                    -> G3a
   (B2-b) the pit also on the not enclosed pixels that have a 3D surface (the 592 of phase B) -> G3a
   (B2-c) the pit with the colour of an existing class (the wall front)                    -> G3e
   (B2-d) the pit BEFORE looking for a surface (covers the 24 px of the cara of P2)         -> G3a
   (B2-e) the pit applied to the original example: the same wrap as (e), now with the pit   -> G1o
   No mutation of a hypothesis constant. `node tools/test_maqueta5f_relleno_mut.js` (about 100 s). */
const X = require('./maqueta_capas_checks.js'), Y = require('./maqueta_relleno_checks.js');
(async () => {
  const ctx = await X.setup(), { K, MQ } = ctx; let fail = 0; const t0 = Date.now();
  const RED = (R) => ['G1o', 'painter', 'G3a', 'G3b', 'G3c', 'G3d', 'G3e', 'R5'].filter((k) => R[k] && !R[k].ok);
  const report = (name, R, must, note) => { const red = RED(R), good = must.some((k) => red.includes(k)); if (!good) fail++; console.log(`${good ? 'PASS' : 'FAIL'} ${name}: red = [${red.join(', ')}] (expected one of [${must.join(', ')}])${note ? ' | ' + note : ''}`); };
  // baseline
  { const R = Y.run(ctx, {}); const red = RED(R); if (red.length) fail++; console.log(`${red.length ? 'FAIL' : 'PASS'} baseline: red = [${red.join(', ')}] (expected none)`); }
  // (a) every unpainted pixel of the bounding box of the painted pixels, void outside included
  report('(a) fill every unpainted pixel of the bounding box', Y.run(ctx, { fill: (sc, fl0, C) => { const { Wp, Hp } = sc.paint, face = fl0.face, any = C.piso[0].i; let x0 = Wp, x1 = -1, y0 = Hp, y1 = -1; for (let p = 0; p < Wp * Hp; p++) if (face[p]) { const r = (p / Wp) | 0, c = p - r * Wp; if (c < x0) x0 = c; if (c > x1) x1 = c; if (r < y0) y0 = r; if (r > y1) y1 = r; }
    const px = []; for (let r = y0; r <= y1; r++) for (let c = x0; c <= x1; c++) if (!face[r * Wp + c]) px.push(r * Wp + c);
    return { px, pick: (hit) => hit || { i: any, face: 1, z: 0, x: 0, y: 0 } }; } }), ['G3a'], 'it fills the void of the map');
  // (b) copy the left neighbour (the pixel to the left of the hole, already painted) instead of asking the 3D
  report('(b) copy the left neighbour instead of the 3D', Y.run(ctx, { fill: (sc, fl0) => { const { Wp } = sc.paint, tid = sc.paint.tid, face = sc.paint.face; return { pick: (hit, p) => { let q = p - 1; for (let k = 0; k < 40 && q >= 0 && !face[q]; k++) q--; return face[q] ? { i: tid[q], face: face[q], z: 0, x: 0, y: 0 } : null; } }; } }), ['G3c'], 'a copied neighbour is not the cell the ray meets');
  // (c) the inverse shifted by one cell in x
  report('(c) the inverse one cell off', Y.run(ctx, { fill: (sc, fl0, C) => ({ T: { invAtZ: (u, v, z) => { const q = C.T.invAtZ(u, v, z); return [q[0] + 1, q[1]]; } } }) }), ['G3c', 'G3d']);
  // (d1) the farthest solid in the fill: remove the nearest hit and cast again until nothing is left; the last one is the farthest
  { let multi = 0, total = 0; const far = (C, surf, T) => (hit, p, Wp) => { if (!hit) return null; let last = hit; const removed = []; let h = hit, n = 1; for (let g = 0; g < 50 && h; g++) { removed.push([h.i, surf.z[h.i]]); surf.z[h.i] = NaN; const r = (p / Wp) | 0, c = p - r * Wp; h = K.cast(T, surf, c + 0.5, r + 0.5); if (h) { last = h; n++; } } for (const [i, z] of removed) surf.z[i] = z; total++; if (n > 1) multi++; return last; };
    const R = Y.run(ctx, { fill: (sc, fl0, C) => { const surf = K.surface(C, sc.layers), f = far(C, surf, C.T); return { pick: (hit, p) => f(hit, p, sc.paint.Wp) }; } });
    const red = RED(R), expectGreen = multi === 0, good = expectGreen ? red.length === 0 : red.includes('G3c'); if (!good) fail++;
    console.log(`${good ? 'PASS' : 'FAIL'} (d1) the farthest solid of the ray in the fill: red = [${red.join(', ')}] | ${multi} of ${total} hole rays have more than one solid: ` + (expectGreen ? 'NOT RED, as it must be: every hole ray meets ONE solid, the farthest is the nearest, so G3c cannot tell (the nearest rule is held by (d2), over 2.3 M pixels)' : 'expected G3c red')); }
  // (d2) the farthest solid in the ray that must reproduce the painter (the nearest rule over 2.3 M pixels)
  { const farCast = (T, surf, pu, pv) => { let h = K.cast(T, surf, pu, pv), last = h; const removed = []; for (let g = 0; g < 50 && h; g++) { removed.push([h.i, surf.z[h.i]]); surf.z[h.i] = NaN; h = K.cast(T, surf, pu, pv); if (h) last = h; } for (const [i, z] of removed) surf.z[i] = z; return last; };
    report('(d2) the farthest solid in the ray that reproduces the painter', Y.run(ctx, { cast: farCast }), ['painter']); }
  // (e) apply the fill also to the original example: E.s5.maqueta.build returns the filled scene
  report('(e) the fill applied to the original example', Y.run(ctx, { wrapBuild: (build, C) => (d, o) => { const sc0 = build(d, o); if (!o || o.conv !== 'fondo') return sc0; return K.fill(K.convert(ctx.S, 'fondo'), sc0, { after: false }).scene; } }), ['G1o'], 'the original example gets the 24 pixels');
  // PHASE B2
  const pitHit = { i: -1, face: 4, z: -3, x: 0, y: 0 };
  report('(B2-a) the pit in the whole bounding box of the painted pixels (the void outside included)', Y.run(ctx, { fill: (sc, fl0, C) => { const { Wp, Hp } = sc.paint, face = fl0.face; let x0 = Wp, x1 = -1, y0 = Hp, y1 = -1; for (let p = 0; p < Wp * Hp; p++) if (face[p]) { const r = (p / Wp) | 0, c = p - r * Wp; if (c < x0) x0 = c; if (c > x1) x1 = c; if (r < y0) y0 = r; if (r > y1) y1 = r; }
    const px = []; for (let r = y0; r <= y1; r++) for (let c = x0; c <= x1; c++) if (!face[r * Wp + c]) px.push(r * Wp + c); return { px }; } }), ['G3a'], 'it paints the void of the map');
  report('(B2-b) the pit also on the not enclosed pixels that have a 3D surface', Y.run(ctx, { fill: (sc, fl0, C) => { const { Wp, Hp } = sc.paint, face = fl0.face, H = K.holes(fl0, Wp, Hp), surf = K.surface(C, sc.layers), extra = new Set();
    for (let p = 0; p < Wp * Hp; p++) if (!face[p] && !H.mask[p]) { const r = (p / Wp) | 0, c = p - r * Wp; if (K.cast(C.T, surf, c + 0.5, r + 0.5)) extra.add(p); }
    console.log(`    (B2-b) not enclosed unpainted pixels with a D1 surface: ${extra.size}`); return { px: H.px.concat([...extra]), pick: (hit, p) => (extra.has(p) ? pitHit : hit) }; } }), ['G3a'], 'it paints pixels that are not holes');
  { const save = K.PIT.RGB; K.PIT.RGB = ctx.E.s5.paint.PAL[4][1].slice(); try { report('(B2-c) the pit with the colour of an existing class (the wall front)', Y.run(ctx, {}), ['G3e']); } finally { K.PIT.RGB = save; } }
  report('(B2-d) the pit before looking for a surface (every hole pixel goes to the plane)', Y.run(ctx, { fill: () => ({ pick: () => pitHit }) }), ['G3a'], 'it covers the 24 px of the cara of P2');
  report('(B2-e) the fill with the pit applied to the original example', Y.run(ctx, { wrapBuild: (build, C) => (d, o) => { const sc0 = build(d, o); if (!o || o.conv !== 'fondo') return sc0; return K.fill(K.convert(ctx.S, 'fondo'), sc0, { after: false }).scene; } }), ['G1o'], 'the original example gets the 24 + 1399 pixels');
  console.log(`\n${fail ? fail + ' FAILED' : 'every mutation turned the expected check red'}, ${((Date.now() - t0) / 1000).toFixed(1)} s`); process.exit(fail ? 1 : 0);
})();
