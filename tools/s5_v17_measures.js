/* STAGE 5 (mode 7), V17: the measures of the round (informative; nothing here is judged). Rooms 17 and 6, fondo / piso.
     NODE_PATH=$(npm root -g) node tools/s5_v17_measures.js [--secs] [--pct] [--face2]
   --secs  seconds of the static layer (the A1 pass at pose 0), of one pose layer (shadow and edge) and of today's splat frame, fast and exact (median of 3; run with nothing else running);
   --pct   % of the frame in umbra (shadow > 0.5) and on the light edge per pose, room and row (halo -1 and 0.7);
   --face2 the pixels of the vertical faces (face 2 = wall fronts) that look toward the light and get NO shadow (limit of this round: only top faces receive it), and how many of them the ray march would shadow if they were receivers. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const argv = process.argv.slice(2), has = (k) => argv.includes('--' + k) || !argv.some((a) => /^--(secs|pct|face2)$/.test(a)), H = require('./s5_v16_hashes.js');
(async () => {
  const fx = await require('./s5_fixture.js').setup(['s5/paint', 's5/depth', 's5/still']), { E, S, terH, route } = fx, SC = E.s5.scene, PNT = E.s5.paint, D = E.s5.depth, KW = H.KW;
  const O = (row) => ({ terH, subH: +(0.22 * terH).toFixed(4), ps: 2, route, ...H.BASE, ...H.FXO, direct: true, conv: row }), med = (a) => a.sort((x, y) => x - y)[a.length >> 1];
  const t = (f) => { const t0 = process.hrtime.bigint(); const r = f(); return [Number(process.hrtime.bigint() - t0) / 1e9, r]; };
  const POSES = [[1, 0], [-1, 0], [0, -1], [0, 1], [0.5, 0.5], [1.5, 0]];
  for (const room of [17, 6]) for (const row of ['fondo', 'piso']) {
    const sc = SC.build(S, room, O(row)), fl = PNT.flat(sc), rm = D.prepare(D.input(sc, fl, {})), tag = `room ${room} ${row}`;
    if (has('secs')) for (const fast of [true, false]) { const kw = { ...KW, fast }; let base; const sb = [], sp = [], sl = [], ss = [];
      for (let k = 0; k < 3; k++) { const [a, b] = t(() => D.fx(D.prepare(D.input(sc, fl, {})), 0, 0, { ...kw, light: 0 })); sb.push(a); base = b; }   // input + prepare + the static pass
      for (let k = 0; k < 3; k++) { ss.push(t(() => D.fx(rm, 1, 0, { ...kw, light: 0.4 }))[0]); }                                                           // today's splat frame (the prepared room, a cold pose after the first)
      for (const h of [-1, 0.7]) { const a = []; for (let k = 0; k < 3; k++) a.push(t(() => E.s5.still.layer(sc, fl, base, rm, [1, 0], h))[0]); (h < 0 ? sp : sl).push(med(a)); }
      console.log(`SECS ${tag} ${fast ? 'fast ' : 'exact'}: static layer (input + prepare + pass) ${med(sb).toFixed(2)} s | splat frame (prepared) ${med(ss).toFixed(2)} s | shadow layer ${sp[0].toFixed(3)} s | edge layer ${sl[0].toFixed(3)} s`); }
    const base = D.fx(rm, 0, 0, { ...KW, light: 0 });
    if (has('pct')) for (const p of POSES) { const a = E.s5.still.layer(sc, fl, base, rm, p, -1), b = E.s5.still.layer(sc, fl, base, rm, p, 0.7); console.log(`PCT ${tag} pose (${p}): umbra ${a.shadowPct.toFixed(2)} % | edge ${b.rimPct.toFixed(2)} % of the frame ${base.w}x${base.h}`); }
    if (has('face2')) { const f2 = new Uint8Array(0); const face = fl.face, Wp = fl.Wp, org = base.org, w = base.w, h = base.h, CROP = D.HYP.CROP, ids = rm.inp.ids, W = rm.inp.W, sn = sc.sideDir === -1 ? -1 : 1;
      let src = fs.readFileSync(path.join(__dirname, '../src/s5/still.js'), 'utf8'); const a = 'if (face[bp] !== 1 || inp.ids[ip] === 7) continue;'; if (!src.includes(a)) throw new Error('anchor'); vm.runInThisContext(src.replace(a, 'if (!face[bp] || inp.ids[ip] === 7) continue;'), { filename: 'still-as-if.js' }); const asIf = E.s5.still; vm.runInThisContext(src, { filename: 'src/s5/still.js' });
      for (const p of [[1, 0], [-1, 0], [0, -1], [0, 1]]) { const v = E.s5.still.tilt(p[0], p[1]), vl = Math.hypot(v[0], v[1]), ux = -v[0] / vl, uy = -v[1] / vl; let tot = 0, lit = 0;
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const bp = (y + org[1]) * Wp + x + org[0], f = face[bp]; if (f !== 2 && f !== 3) continue; if (ids[(y + CROP) * W + x + CROP] === 7) continue; tot++; const nl = f === 2 ? uy : sn * ux; if (nl > 0) lit++; }
        const z = base.rgba, r = asIf.layer(sc, fl, base, rm, p, -1); let sh = 0, shLit = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const bp = (y + org[1]) * Wp + x + org[0], f = face[bp]; if (f !== 2 && f !== 3) continue; const i = (y * w + x) * 4; if (r.rgba[i] !== z[i]) { sh++; const nl = f === 2 ? uy : sn * ux; if (nl > 0) shLit++; } }
        console.log(`FACE2 ${tag} pose (${p}): vertical-face pixels ${tot}, looking toward the light ${lit} (${(100 * lit / Math.max(1, tot)).toFixed(1)} %), without shadow although light reaches them ${lit} (this round: top faces only); as receivers the ray march would shade ${sh} of them (${shLit} of the lit ones)`); } }
  }
  process.exit(0);
})();
