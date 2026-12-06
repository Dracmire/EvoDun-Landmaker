/* STAGE 5 (mode 7), V17 "STILL SCENE" ([U] 2026-12-05 15:09, 16:52, 17:02): the scene does not move with the pose; the pose only tilts the SHADOW and the LIGHT EDGE of the halo slider.
     "para que funcione ese truco el punto mas alto es mas exagerado y el piso esta inmovil, si todo se mueve no funciona" / "el pilar, muro o piso queda quieto"
   THE MODEL (all in WORLD units, x, y in tiles of the view frame, z in cells; every conversion goes through T = sc.T, E.s5.xform; nothing here knows an angle or a screen offset):
     1. the STATIC layer is the depth pass at pose (0, 0) with halo 0 (E.s5.depth.fxGen(rm, 0, 0, { light: 0 })): fog, darkening by opacity, AO at Z jumps and the edges, over the flat frame IN ITS PLACE. It is computed once per scene and `base`; the pose never recomputes it.
     2. the pose is a TILT VECTOR v = v0 + K (tx, KY ty), tiles of ground per cell of height: the shadow of a point at height h lands h v away, so the highest point moves the most and the floor not at all. The light comes from -v.
     3. halo < 0 = the cast SHADOW: a ray from the receiver (a pixel of a top face: floors, caps, ramps) towards -v, sampled on the world heights `sc.HT`; it is occluded by the height of the sampled tile over the ray (h0 + s / |v|), softly (SOFT cells) and with a PENUMBRA (three rays, the outer two
        PEN tiles of lateral offset per tile of travel), alpha = |halo| x occlusion, colour SHAD (a neutral dark grey, a LAYER with opacity: at -1 the core of the umbra is SHAD).
        halo > 0 = the LIGHT EDGE: the caps whose neighbour on the light side (RIM_T tiles away) is lower, and the vertical faces whose world normal looks towards the light (n . L > 0, the top RIM_FACE of the face), colour BACK, alpha = RIM_A |halo| x mask, with a short bloom (BLOOM px). halo 0 = nothing.
     4. no tilt (|v| = 0, the centre pose with v0 = 0) = no light direction = no shadow and no edge.
   Everything else of the frame (floor, walls, pillars, stairs, hero, route, marks) is the static layer: pixel for pixel the same at every pose (gate S2). Every number is PROVISIONAL (README 1.18). */
(function (E0) {
  const E = E0.s5; if (!E || !E.depth) throw new Error('src/s5/still.js must be loaded after src/s5/depth.js');
  const ST = E.still = {};
  const HYP = ST.HYP = {
    K: 0.35, KY: 0.6, V0: [0, 0],        // v = v0 + K (tx, KY ty): the tilt of the light with the pose (tiles of ground per cell of height); v0 = the tilt at the centre pose (0 = no shadow there)
    MODEL: 'projection',                 // V17b: 'projection' = the relief displacement of src/s5/project.js (the model of the still scene); 'shadow' = the shadow and the light edge of V17 below (a test flag, no UI)
    SHAD: [20, 20, 22],                  // the shadow: a neutral dark grey
    SOFT: 0.6, DS: 0.25, SMAX: 40,       // the occlusion: cells of height over the ray that are a full occlusion; the step along the ray (tiles); the longest ray (tiles)
    PEN: 0.12,                           // the penumbra: lateral offset of the two outer rays, tiles per tile of travel
    BACK: [255, 236, 190], RIM_A: 0.55,  // the light edge: the colour of the depth pass backlight and its alpha at |halo| 1
    RIM_T: 0.2, RIM_FACE: 0.25, BLOOM: 1.5, BLOOM_K: 0.8   // the edge band on a cap (tiles toward the light), on a face (the top fraction of its height), the bloom sigma (px) and its weight
  };
  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

  /* the tilt vector of a pose */
  ST.tilt = function (tx, ty, v0) { v0 = v0 || HYP.V0; return [v0[0] + HYP.K * tx, v0[1] + HYP.K * HYP.KY * ty]; };

  /* the static layer = the pass at the centre pose without halo (the viewer runs the generator in slices; the tests call this) */
  ST.baseFrame = function (rm, kw) { return E.depth.fx(rm, 0, 0, Object.assign({}, kw, { light: 0 })); };

  const gauss1 = (src, dst, w, h, sigma, tmp) => { const r = Math.max(1, Math.ceil(3 * sigma)), k = new Float32Array(2 * r + 1); let s = 0; for (let i = -r; i <= r; i++) { k[i + r] = Math.exp(-i * i / (2 * sigma * sigma)); s += k[i + r]; } for (let i = 0; i < k.length; i++) k[i] /= s;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let a = 0; for (let i = -r; i <= r; i++) { const xx = x + i; if (xx >= 0 && xx < w) a += k[i + r] * src[y * w + xx]; } tmp[y * w + x] = a; }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let a = 0; for (let i = -r; i <= r; i++) { const yy = y + i; if (yy >= 0 && yy < h) a += k[i + r] * tmp[yy * w + x]; } dst[y * w + x] = a; } };

  /* One frame of the still scene.  sc = the scene, fl = its flat paint (face, tid, ht, Wp), base = the static frame of the pass, rm = the prepared room (rm.inp: ids, W, ht),
     pose = [tx, ty], halo = the slider (-1 .. 1), o = { base (V11, the strength at the foot of the faces), v0 (test / sheet hook) }.
     Returns a frame of the same shape as E.s5.depth.fx's (w, h, org, rgba, shift ...) with shift = 0 everywhere and { still, tilt, shadowPct, rimPct }. The static frame is not modified. */
  ST.layer = function (sc, fl, base, rm, pose, halo, o) {
    o = o || {}; halo = typeof halo === 'number' && Number.isFinite(halo) ? Math.max(-1, Math.min(1, halo)) : 0;
    const v = ST.tilt(pose[0], pose[1], o.v0), vl = Math.hypot(v[0], v[1]), out = { ...base, still: true, pose: [pose[0], pose[1]], tilt: v, shadowPct: 0, rimPct: 0, shift: () => [0, 0] };
    if (halo === 0 || vl < 1e-6) { out.rgba = base.rgba; return out; }
    const { w, h, org } = base, inp = rm.inp, CROP = E.depth.HYP.CROP, T = sc.T, { HT, Wc, Hc } = sc, under = sc.paint.under || null, WTOP = sc.WTOP || null, face = fl.face, tid = fl.tid, Wp = fl.Wp, fht = fl.ht || null;
    const bf = typeof o.base === 'number' && Number.isFinite(o.base) ? Math.max(0, Math.min(1, o.base)) : 1, ah = Math.abs(halo), rgba = new Uint8ClampedArray(base.rgba), n = w * h;
    const ux = -v[0] / vl, uy = -v[1] / vl;                                              // the direction of the LIGHT on the ground (a unit vector, tiles)
    const hAt = (x, y) => { const ix = Math.floor(x), iy = Math.floor(y); return ix < 0 || iy < 0 || ix >= Wc || iy >= Hc ? NaN : HT[iy * Wc + ix]; };
    let hmax = -Infinity; for (let i = 0; i < HT.length; i++) if (HT[i] > hmax) hmax = HT[i];
    if (halo < 0) {
      const RAYS = [0, -1, 1], DS = HYP.DS, SH = HYP.SHAD; let cnt = 0;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const ip = (y + CROP) * inp.W + x + CROP, bp = (y + org[1]) * Wp + x + org[0];
        if (face[bp] !== 1 || inp.ids[ip] === 7) continue; const t = tid[bp], h0 = under && under[bp] ? WTOP[t] : HT[t]; if (h0 !== h0) continue;
        const smax = Math.min(HYP.SMAX, (hmax - h0) * vl); if (smax < DS) continue;
        const q = T.invAtZ(x + org[0] + 0.5, y + org[1] + 0.5, h0); let acc = 0;
        for (let r = 0; r < 3; r++) { const lat = RAYS[r] * HYP.PEN; let best = 0;
          for (let s = DS; s <= smax; s += DS) { const hs = hAt(q[0] + ux * s - uy * lat * s, q[1] + uy * s + ux * lat * s); if (hs !== hs) continue; const over = hs - (h0 + s / vl); if (over > 0) { const ov = over / HYP.SOFT; if (ov > best) { best = ov >= 1 ? 1 : ov; if (best >= 1) break; } } }
          acc += best; }
        const occ = acc / 3; if (occ <= 0) continue; const m = bf + (1 - bf) * (fht ? fht[bp] / 255 : 1), a = clamp01(ah * occ * m), o4 = (y * w + x) * 4;
        for (let c = 0; c < 3; c++) { const v2 = rgba[o4 + c] * (1 - a) + SH[c] * a; if (v2 < rgba[o4 + c]) rgba[o4 + c] = v2; } if (occ > 0.5) cnt++; }   // (a shadow never lightens: a pixel already darker than SHAD stays)
      out.shadowPct = 100 * cnt / n;
    } else {
      const M = new Float32Array(n), sn = sc.sideDir === -1 ? -1 : 1; let cnt = 0;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const ip = (y + CROP) * inp.W + x + CROP, bp = (y + org[1]) * Wp + x + org[0], f = face[bp]; if (!f || inp.ids[ip] === 7) continue; const i = y * w + x;
        if (f === 1) { const t = tid[bp], h0 = under && under[bp] ? WTOP[t] : HT[t]; if (h0 !== h0) continue; const q = T.invAtZ(x + org[0] + 0.5, y + org[1] + 0.5, h0), hs = hAt(q[0] + ux * HYP.RIM_T, q[1] + uy * HYP.RIM_T); if (hs !== hs || hs < h0 - 1e-6) M[i] = 1; }
        else { const nl = f === 2 ? uy : sn * ux; if (nl <= 0) continue; const fr = fht ? fht[bp] / 255 : 1, band = fht ? clamp01((fr - (1 - HYP.RIM_FACE)) / HYP.RIM_FACE) : 0.5; M[i] = nl * band; } }
      const Mb = new Float32Array(n); gauss1(M, Mb, w, h, HYP.BLOOM, new Float32Array(n)); const B = HYP.BACK;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, ip = (y + CROP) * inp.W + x + CROP, bp = (y + org[1]) * Wp + x + org[0]; if (!face[bp] || inp.ids[ip] === 7) continue; const A = clamp01(M[i] + HYP.BLOOM_K * Mb[i]); if (A <= 0.003) continue;
        const m = bf + (1 - bf) * (fht ? fht[bp] / 255 : 1), a = clamp01(HYP.RIM_A * ah * A * m), o4 = i * 4; for (let c = 0; c < 3; c++) { const v2 = rgba[o4 + c] * (1 - a) + B[c] * a; if (v2 > rgba[o4 + c]) rgba[o4 + c] = v2; } if (M[i] > 0) cnt++; }   // (an edge never darkens)
      out.rimPct = 100 * cnt / n;
    }
    out.rgba = rgba; return out;
  };
})(window.EVO);
