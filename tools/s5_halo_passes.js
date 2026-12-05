/* STAGE 5 (mode 7), V16 step 0.3 (informative, nothing is judged, nothing is changed): WHICH PASS of the depth pass paints the dark shape that sits next to the pillar caps when the halo is 0.
     node tools/s5_halo_passes.js [--rooms 17,6] [--poses 0:0,1:0,1:-1] [--fast]
   For every room x row (fondo, piso) x pose it renders the page frame with halo 0 and then once per pass with that pass turned off, and counts the pixels that change. The hole mask comes from the depth pass itself
   (a copy of src/s5/depth.js loaded here with ONE hook after the crop: nothing in src/ changes): H = wide holes (the void the parallax uncovers, `hv`), C = fine cracks (cov < 0.5 and not wide).
   Passes turned off: edges (kw.edges), crack fill (`fillMasked`), farFill (the depth of the holes = the nearest real depth), fog (kw.fog 0), darkening (kw.dark_max 1), AO (kw.ao 0). Columns: changed pixels in total | on H | on C | elsewhere.
   Also: the share of the frame that is hole at each pose, its centroid (does it move with the pose?), and the mean colour of the pixels of H against the mean colour of the real pixels around them (what colour it is). */
const fs = require('fs'), path = require('path'), vm = require('vm');
const argv = process.argv.slice(2), arg = (f, d) => { const i = argv.indexOf(f); return i >= 0 ? argv[i + 1] : d; };
const ROOMS = arg('--rooms', '17,6').split(',').map((s) => (s === 'union' ? s : +s)), POSES = arg('--poses', '0:0,1:0,1:-1').split(',').map((s) => s.split(':').map(Number));
const { BASE, FXO, KW } = require('./s5_v16_hashes.js');
(async () => {
  const fx = await require('./s5_fixture.js').setup(['s5/paint', 's5/depth']), { E, S, terH, route, IDS } = fx, SC = E.s5.scene, PNT = E.s5.paint;
  // a patched copy of the depth pass: a hook that leaves the masks of the frame in a global, and two switchable passes (crack fill, farFill)
  let src = fs.readFileSync(path.join(__dirname, '../src/s5/depth.js'), 'utf8'); const orig = src;
  const patch = (a, b) => { if (!src.includes(a)) throw new Error('patch anchor missing: ' + a.slice(0, 50)); src = src.replace(a, b); };
  patch('const res = crop(P); mark(\'crop\'); return res;', 'const res = crop(P); mark(\'crop\'); res.__vm = vm; res.__hv = hv; res.__W = W; res.__H = H; res.__CROP = CROP; return res;');
  patch('if (anyVm) {', 'if (anyVm && !kw.__noCrack) {');
  patch('const uf = farFill(u, vm, W, H)', 'const uf = kw.__noFar ? u : farFill(u, vm, W, H)');
  vm.runInThisContext(src, { filename: 'src/s5/depth.js(patched)' }); const D = E.s5.depth;
  const frame = (sc, fl, tx, ty, kw) => D.fx(D.prepare(D.input(sc, fl, {})), tx, ty, { ...KW, light: 0, ...kw });
  const PASSES = [['edges', { edges: false }], ['crack fill', { __noCrack: true }], ['farFill', { __noFar: true }], ['fog', { fog: 0 }], ['darkening', { dark_max: 1 }], ['AO', { ao: 0 }]];
  const build = (id, row) => SC.build(S, id === 'union' ? IDS : id, { terH, ps: 2, route, ...BASE, ...FXO, conv: row });
  console.log('MEASURE halo 0: pixels of the frame that change when ONE pass is turned off (total | on wide holes H | on fine cracks C | elsewhere); fast blurs, page KW with halo 0');
  for (const id of ROOMS) for (const row of ['fondo', 'piso']) { const sc = build(id, row), fl = PNT.flat(sc);
    for (const [tx, ty] of POSES) { const f0 = frame(sc, fl, tx, ty, {}), n = f0.w * f0.h, vmk = f0.__vm, hv = f0.__hv, W = f0.__W, C = f0.__CROP;
      const cls = new Uint8Array(n); let nH = 0, nC = 0, cx = 0, cy = 0; for (let y = 0; y < f0.h; y++) for (let x = 0; x < f0.w; x++) { const i = (y + C) * W + x + C; if (hv[i]) { cls[y * f0.w + x] = 1; nH++; cx += x; cy += y; } else if (vmk[i]) { cls[y * f0.w + x] = 2; nC++; } }
      let sH = [0, 0, 0], sR = [0, 0, 0], nR = 0; for (let k = 0; k < n; k++) { const o = k * 4; if (cls[k] === 1) for (let c = 0; c < 3; c++) sH[c] += f0.rgba[o + c]; else if (cls[k] === 0) { for (let c = 0; c < 3; c++) sR[c] += f0.rgba[o + c]; nR++; } }
      console.log(`  room ${String(id).padEnd(5)} ${row.padEnd(5)} pose (${tx}, ${ty}): frame ${f0.w}x${f0.h}, H ${nH} px (${(100 * nH / n).toFixed(2)} %, centroid ${nH ? (cx / nH).toFixed(0) + ',' + (cy / nH).toFixed(0) : '-'}), C ${nC} px; mean colour on H ${nH ? sH.map((v) => (v / nH).toFixed(0)).join(',') : '-'} vs frame ${sR.map((v) => (v / nR).toFixed(0)).join(',')}`);
      const parts = []; for (const [name, kw] of PASSES) { const f1 = frame(sc, fl, tx, ty, kw); let t = 0, h = 0, c2 = 0; for (let k = 0; k < n; k++) { const o = k * 4; if (f0.rgba[o] !== f1.rgba[o] || f0.rgba[o + 1] !== f1.rgba[o + 1] || f0.rgba[o + 2] !== f1.rgba[o + 2]) { t++; if (cls[k] === 1) h++; else if (cls[k] === 2) c2++; } } parts.push(`${name} ${t} | ${h} | ${c2} | ${t - h - c2}`); }
      console.log('      off: ' + parts.join('   ·   ')); } }
  process.exit(0);
})();
