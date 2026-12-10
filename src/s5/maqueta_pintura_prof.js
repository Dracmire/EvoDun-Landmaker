/* STAGE 5 (mode 7), 5F maqueta, P7 "DEPTH LAYERS" (request of [U] 2026-12-09 22:50: "el deep que diseñamos creas 2 o 3 combinaciones y las conviertes en una capa de profundidad ... en algunos casos puedes crear varias capas entre las capas pintadas"; README of 07-stage5 section 1.36).
   The painted stack (src/s5/maqueta_pintura.js, pure, it never reads the depth pass) goes through the A1 pass (E.s5.depth, unchanged) over the WHOLE frame at pose (0, 0), and the effect is turned into RGBA layers that sit on the painted layers.
   THIS FILE reads the pass (that is why it is a second file: B-G3c forbids the painting module from importing depth.js, Z or w). It writes nothing of the maqueta, its layers or its packs.
   THE INPUT. The window of the pass is the whole frame (Wp x Hp, padded by the pass's own CROP on every side): the depth buffer of the fused flat frame (+ the rails, whose plane is read back from the camera), the normals, the ids, and the COLOURS of the painted frame F_pint. The keys of the opacity (K of them) and w_min are computed ONCE over the whole frame
   (they do not depend on a room); there is no hero (the pivot Zh only moves the pose, and at pose (0, 0) nothing moves: two different Zh give the same frame, B-G4d). The height gain g multiplies only the height term of w (as E.s5.maqueta.depthin does).
   THE DECOMPOSITION. The pass is linear in colour up to the rounding: out = a F + b per pixel (a = (1 - haze) x the darkening x the lines x the AO, b = FOG haze x the same factor) plus a spatial term (the 3x resample of the splat and the depth blur mix neighbours). a and b come from two PROBES of the same pass on the same
   geometry (every painted pixel 0, then 255; the background keeps its colour): b = out(0), a = (out(255) - out(0)) / 255. They depend on the geometry only, never on the painting. A pixel becomes
     - the AFFINE layer of its placement: normal, alpha = 1 - a (8 bit), colour C = b / alpha, where the composite over F_pint is within 1 level of the pass;
     - else a pixel of the "Ajuste (no exacto)" layer of its placement: alpha 255 and the colour the pass gives (the part the affine terms do not explain: the depth blur and the resample at the edges). It is BAKED from the painting, declared, never hidden.
   PLACEMENT: one depth layer per painted layer, immediately above it, with alpha ONLY on the pixels that painted layer sees in the stack. Empty layers are not emitted. */
(function (E0) {
  const E = E0.s5; if (!E || !E.maqueta || !E.maqueta.pintura || !E.depth) throw new Error('src/s5/maqueta_pintura_prof.js must be loaded after src/s5/maqueta_pintura.js and src/s5/depth.js');
  const M = E.maqueta, PT = M.pintura, DEP = E.depth, PTP = PT.prof = {};
  const ID_OF_CLS = { 1: 1, 2: 1, 3: 3, 4: 5, 5: 8, 6: 6, 7: 1 };   // = E.s5.maqueta.depthin
  const CROP = DEP.HYP.CROP;

  /* the geometry of the whole frame: { W, H, prof, nrm, ids, painted (Uint8 per frame pixel), wmin, gain } for the painted frame `fp` (PT.paintFrame) */
  PTP.geometry = function (ctx, fp, g) {
    g = g == null ? 1 : g; const { Wp, Hp, n, T } = ctx, els = ctx._els, fl = M.flat(ctx.fill.scene), W = Wp + 2 * CROP, H = Hp + 2 * CROP, m = W * H, east = ctx.scU.sideDir === -1 ? -1 : 1, gz = T.M[2][2];
    const prof = new Float32Array(m).fill(NaN), ids = new Uint8Array(m), nrm = new Float32Array(m * 3), painted = new Uint8Array(n), wv = new Float64Array(m).fill(NaN); let wmin = Infinity;
    for (let y = 0; y < Hp; y++) for (let x = 0; x < Wp; x++) { const p = y * Wp + x, q = (y + CROP) * W + x + CROP, k = fp.seen[p]; if (k < 0) continue; const el = els[k]; painted[p] = 1; let w, z, id, nx = 0, ny = 0, nz = 0;
      if (el.kind === 'rail') { const side = el.r.side, ps = side < 2 ? el.r.f + side : el.r.c + (side === 2 ? 1 : 0);   // N S E W: the plane of the edge the rail stands on
        if (side < 2) { const a = T.invAtY(x + 0.5, y + 0.5, ps); z = a[1]; w = -T.w(a[0], ps, z); ny = -1; } else { const a = T.invAtX(x + 0.5, y + 0.5, ps); z = a[1]; w = -T.w(ps, a[0], z); nx = east; }
        id = 5; }
      else { w = fl.Z[p]; id = ID_OF_CLS[fl.cls[p]] || 1; const f = fl.face[p]; if (f === 2) ny = -1; else if (f === 3) nx = east; else nz = 1; z = g === 1 ? 0 : T.inv(x + 0.5, y + 0.5, -w)[2]; }
      if (g !== 1) w -= (g - 1) * gz * z; wv[q] = w; if (w < wmin) wmin = w; ids[q] = id; nrm[q * 3] = nx; nrm[q * 3 + 1] = ny; nrm[q * 3 + 2] = nz; }
    for (let q = 0; q < m; q++) if (ids[q]) prof[q] = wv[q] - wmin + DEP.HYP.Z_NEAR;
    return { W, H, prof, nrm, ids, painted, wmin, gain: g };
  };
  /* the A1 input for a colour source: rgb(p) -> [r, g, b] of a frame pixel (the painted frame, or a probe); the background outside the painted pixels */
  PTP.input = function (ctx, geo, rgbOf, Zh) {
    const { Wp, Hp } = ctx, { W, H } = geo, rgb = new Float32Array(W * H * 3), BG = DEP.HYP.BG;
    for (let q = 0; q < W * H; q++) { rgb[q * 3] = BG[0]; rgb[q * 3 + 1] = BG[1]; rgb[q * 3 + 2] = BG[2]; }
    for (let y = 0; y < Hp; y++) for (let x = 0; x < Wp; x++) { const p = y * Wp + x; if (!geo.painted[p]) continue; const q = (y + CROP) * W + x + CROP, c = rgbOf(p); rgb[q * 3] = c[0]; rgb[q * 3 + 1] = c[1]; rgb[q * 3 + 2] = c[2]; }
    return { H, W, rgb, prof: geo.prof, nrm: geo.nrm, ids: geo.ids, heroFeet: [0, 0], Zh: Zh == null ? 120 : Zh, zNear: DEP.HYP.Z_NEAR, heroTile: null, heroVisible: 0, box: [-CROP, Hp + CROP, -CROP, Wp + CROP], routeIndex: -1, heroOwn: true, ht: null };
  };
  PTP.kw = (combo) => Object.assign({}, DEP.KW0, PT.KW, { edgeK: combo.edgeK });

  /* one pass of A1 at pose (0, 0) over the whole frame (a generator: it yields while it works, so a page can slice it). Returns the frame as full-frame RGB bytes. */
  PTP.pass = function* (ctx, geo, combo, rgbOf, o) {
    o = o || {}; const rm = DEP.prepare(PTP.input(ctx, geo, rgbOf, o.Zh), { K: combo.K }); yield { phase: 'prepare' };
    const r = yield* DEP.fxGen(rm, 0, 0, PTP.kw(combo)), n = ctx.n, rgb = new Uint8ClampedArray(n * 3); for (let p = 0; p < n; p++) { rgb[p * 3] = r.rgba[p * 4]; rgb[p * 3 + 1] = r.rgba[p * 4 + 1]; rgb[p * 3 + 2] = r.rgba[p * 4 + 2]; }
    return { rgb, keys: rm.keys.slice(), holesPct: r.holesPct, wideHolesPct: r.wideHolesPct, edgePct: r.edgePct, zlo: rm.zlo, zhi: rm.zhi };
  };

  /* PTP.combo(ctx, fp, combo): the pass on F_pint and the two probes of the SAME combination. Returns { Y, Yb, Yw, info } (full-frame RGB bytes). A generator. */
  PTP.combo = function* (ctx, fp, combo, o) {
    const geo = (o && o.geo) || PTP.geometry(ctx, fp, combo.g), black = () => [0, 0, 0], white = () => [255, 255, 255], F = fp.rgb;
    const real = yield* PTP.pass(ctx, geo, combo, (p) => [F[p * 3], F[p * 3 + 1], F[p * 3 + 2]], o); yield { phase: 'real' };
    const bl = yield* PTP.pass(ctx, geo, combo, black, o); yield { phase: 'black' };
    const wh = yield* PTP.pass(ctx, geo, combo, white, o); yield { phase: 'white' };
    return { Y: real.rgb, Yb: bl.rgb, Yw: wh.rgb, geo, info: { keys: real.keys, holesPct: real.holesPct, wideHolesPct: real.wideHolesPct, edgePct: real.edgePct, zlo: real.zlo, zhi: real.zhi, wmin: geo.wmin, gain: combo.g } };
  };
  PTP.drain = (gen) => { let r = gen.next(); while (!r.done) r = gen.next(); return r.value; };

  /* PTP.decompose(ctx, painted, fp, res, combo): the depth layers of ONE combination. `painted` = the painted layers of PT.stack(ctx, 'paint'); owner = the layer each pixel shows (PT.compose).
     Returns { layers: [{ id, nombre, tipo 'profundidad', modo 'normal', capa (the painted layer it sits on), ajuste, rgba cropped, bbox ... }], stats } */
  PTP.decompose = function (ctx, painted, fp, res, combo, owner) {
    const { n, Wp } = ctx, F = fp.rgb, Y = res.Y, Yb = res.Yb, Yw = res.Yw, L = painted.length, st = { painted: 0, affine: 0, ajuste: 0, noEffect: 0, clipped: 0, maxErr: 0, errGt1: 0, maxErrAfter: 0 };
    const aff = Array.from({ length: L }, () => []), adj = Array.from({ length: L }, () => []), A = new Uint8Array(n), Cc = new Uint8Array(n * 3);
    for (let p = 0; p < n; p++) { const k = owner[p]; if (k < 0 || !res.geo.painted[p]) continue; st.painted++;
      let am = 0; for (let c = 0; c < 3; c++) am += (Yw[p * 3 + c] - Yb[p * 3 + c]) / 255; am /= 3; let a8 = Math.round(255 * (1 - am)); a8 = a8 < 0 ? 0 : a8 > 255 ? 255 : a8;
      let err = 0; const comp = [0, 0, 0];
      if (a8 > 0) { for (let c = 0; c < 3; c++) { let v = Yb[p * 3 + c] * 255 / a8; if (v > 255) { v = 255; st.clipped++; } Cc[p * 3 + c] = Math.round(v); } A[p] = a8; }
      for (let c = 0; c < 3; c++) { comp[c] = a8 > 0 ? Math.round((Cc[p * 3 + c] * a8 + F[p * 3 + c] * (255 - a8)) / 255) : F[p * 3 + c]; const e = Math.abs(comp[c] - Y[p * 3 + c]); if (e > err) err = e; }
      if (err > st.maxErr) st.maxErr = err; if (a8 > 0) { aff[k].push(p); st.affine++; } else st.noEffect++;
      if (err > 1) { adj[k].push(p); st.ajuste++; st.errGt1++; } }
    const out = [], build = (list, k, kind) => { if (!list.length) return; let x0 = Infinity, y0 = Infinity, x1 = -1, y1 = -1; for (const p of list) { const y = (p / Wp) | 0, x = p - y * Wp; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      const w = x1 - x0 + 1, h = y1 - y0 + 1, rgba = new Uint8ClampedArray(w * h * 4);
      for (const p of list) { const y = (p / Wp) | 0, x = p - y * Wp, q = ((y - y0) * w + x - x0) * 4; if (kind === 'ajuste') { rgba[q] = Y[p * 3]; rgba[q + 1] = Y[p * 3 + 1]; rgba[q + 2] = Y[p * 3 + 2]; rgba[q + 3] = 255; } else { rgba[q] = Cc[p * 3]; rgba[q + 1] = Cc[p * 3 + 1]; rgba[q + 2] = Cc[p * 3 + 2]; rgba[q + 3] = A[p]; } }
      const P = painted[k]; out.push({ id: 'prof_' + combo.id + '_' + P.id + (kind === 'ajuste' ? '_ajuste' : ''), nombre: 'Prof. ' + combo.nombre + ' · ' + P.nombre + (kind === 'ajuste' ? ' (ajuste, no exacto)' : ''), clase: P.clase, grupo: 'Profundidad ' + combo.nombre, tipo: 'profundidad', combo: combo.id, capa: P.id, capaIndex: k, ajuste: kind === 'ajuste', modo: 'normal', opacidad: 100, visible: true, x0, y0, w, h, rgba, count: list.length, bbox: [x0, y0, x0 + w, y0 + h] }); };
    for (let k = 0; k < L; k++) { build(aff[k], k, 'afin'); build(adj[k], k, 'ajuste'); }
    return { layers: out, stats: st };
  };
})(window.EVO);
