/* STAGE 5 (mode 7), V17b "PROJECTION BY HEIGHT" ([U] 2026-12-05 21:47 / 22:39: "lo que nosotros hicimos fue desplazar las estructuras por altura para ver una proyeccion, algo como una extencion ... su actual esencia no es iluminacion";
   "la formula basicamente es una curva entre Altura y Distancia al heroe, si altura es = 0, entonces proyeccion es 0, y si distancia al heroe es poca tambien es 0 ... cuidado: parecera una linterna"; "no tiene siluetas, ni bordes solo fill"; "trata de usar 71").
   It REPLACES the shadow / light-edge model of src/s5/still.js (parts B and C of V17; that model stays behind `E.s5.still.HYP.MODEL = 'shadow'`, a test flag, no UI).
   THE MODEL (RELIEF DISPLACEMENT of aerial photogrammetry, d = r h / H: the objects lean OUTWARD from the nadir, by an amount that grows with their height and with their distance to the nadir; here the nadir is the HERO; no light involved):
     1. the STATIC layer is the A1 depth pass at pose (0, 0) with halo 0, exactly as in V17 (nothing is displaced by the pose; the pointer moves nothing in this model);
     2. every pixel of a VERTICAL structure (wall, pillar, rail, step face, cliff face; its cap when the structure is a wall or a pillar) has a height h (cells) ABOVE THE FOOT of the structure it belongs to, and a foot position q (x, y tiles of the view frame);
        floors, ramps and stairs (their tops) have h = 0 on every terrace: the floor never moves;
     3. its world displacement is d = K h cot(71) g(r) along u = (q - hero) / |q - hero| (radial from the hero), g(r) = 1 - exp(-r / R0): linear at r = 0 (no disc, no knee: the "flashlight" of [U]), saturating at 1;
        cot(71) = COS / SIN of the xform table (E.s5.xform: the ONLY place with the angle); d is written in the units of q and h exactly as V17's K was (a wall tip at full effect: 5.81 x 0.3443 = 2.00)
     4. the FILL: the pixel is copied along the screen segment from its place to T(q + d u, z) - T(q, z) (step <= 0.5 px, no holes), by increasing h (the highest on top); no outline, no edge, no bloom: the colour of the fill is the colour of the source
        pixel of the static layer (the halo slider only TONES it: 0 = pure, < 0 towards a neutral dark grey, > 0 towards the backlight colour of the depth pass; |halo| = how much). Floors are overwritten; a structure pixel of the static layer is overwritten only if the source is nearer (Z of the flat paint) in
        LEAN (the displaced tip is painted over), never in TAIL (the static structure stays on top, only what sticks out of it is painted).
   Nothing here knows a screen axis: the displacement of the screen is T.fwd of two world points. Every number is PROVISIONAL (README 1.19). */
(function (E0) {
  const E = E0.s5; if (!E || !E.xform || !E.depth) throw new Error('src/s5/project.js must be loaded after src/s5/depth.js');
  const PR = E.project = {};
  const HYP = PR.HYP = {
    R0: 12,                       // tiles: the reach of g(r) = 1 - exp(-r / R0) (the half width of room 17); slider "Projection reach" 4-40
    K: 1,                         // the share of the full relief displacement (slider "Projection strength" 0-1)
    COT: null,                    // null = cot of the xform angle (COS / SIN); a number overrides it (the sheet of angles; no UI)
    FILL: 'clean',               // the colour of the fill: 'static' = the pixel of the static layer (its edge lines and AO are dragged along the sweep), 'clean' = the pass without edges and AO (a second static job): [U] decides after the sheet
    STEP: 0.5,                    // px along the sweep
    SHAD: [20, 20, 22], BACK: [255, 236, 190], TONE_K: 1,   // the tone of the fill with the halo slider (neutral dark grey / the backlight colour of the depth pass) and the share at |halo| 1
    RAIL_LAT: 0.5                 // the lateral strip of a stair rail has no height fraction in the flat paint: half of RAIL_H (PROV, measured count in README 1.19)
  };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  PR.cot = () => (typeof HYP.COT === 'number' ? HYP.COT : E.xform.COS / E.xform.SIN);
  /* THE LAW (the test calls it): the world displacement of a point at height h (cells above its foot) at ground distance r (tiles) from the hero */
  PR.law = (h, r, K, R0) => (h > 0 && r > 0 ? (K === undefined ? HYP.K : K) * h * PR.cot() * (1 - Math.exp(-r / (R0 === undefined ? HYP.R0 : R0))) : 0);

  /* The structure pixels of a scene (the static frame's geometry; no hero, no parameters of the slider: cached per scene).
     Returns { n, fx, fy (frame pixel), qx, qy (the foot position, tiles), h (cells), kind (1 cap, 2 front, 3 side, 4 rail), ord (indices by increasing h), str (Uint8 w*h: 1 on a structure pixel), hero ([x, y] tile centre of the A1 hero) } */
  PR.prepare = function (sc, fl, base, rm) {
    const { w, h: fh, org } = base, inp = rm.inp, CROP = E.depth.HYP.CROP, T = sc.T, { Wc, Hc, HT, CL, BASE } = sc, Hy = E.scene.HYP, Wp = fl.Wp, face = fl.face, tid = fl.tid, fht = fl.ht, cls = fl.cls, sloped = fl.sloped || null, und = sc.paint.under || null, WTOP = sc.WTOP || null, rl = sc.paint.rail || null;
    const NEW = sc.conv !== undefined && sc.conv !== 'c', WEST = sc.sideDir === -1, str = new Uint8Array(w * fh), prot = new Uint8Array(w * fh);   // V17c: prot = the pixels of a stair, a ramp or the wall under a stair: the fill never covers them
    for (let y = 0; y < fh; y++) for (let x = 0; x < w; x++) { const bp = (y + org[1]) * Wp + x + org[0]; if (face[bp] && (cls[bp] === 3 || (sloped && sloped[bp]) || (und && und[bp]))) prot[y * w + x] = 1; }
    const dropOf = (c) => (c === 4 ? Hy.WALL_H : (c === 5 ? Hy.PILLAR_H : 2.0));
    // the same two rules as paint.js `below` / `belowE` (the tile in front / beside, or a drop of the class at the edge of the scene): the height of the face of a tile
    const below = (y, i, c, hh) => { let hs = y + 1 < Hc ? HT[i + Wc] : NaN; if (Number.isNaN(hs)) { const drop = dropOf(c); hs = c !== 5 ? hh - drop : (!Number.isNaN(BASE[i]) ? BASE[i] : hh - Hy.PILLAR_H); if (c === 4) hs = BASE[i]; } return hs; };
    const belowE = (x, i, c, hh) => { let he = WEST ? (x > 0 ? HT[i - 1] : NaN) : (x + 1 < Wc ? HT[i + 1] : NaN); if (Number.isNaN(he)) { const drop = dropOf(c); he = c !== 5 ? hh - drop : (!Number.isNaN(BASE[i]) ? BASE[i] : hh - Hy.PILLAR_H); if (c === 4) he = BASE[i]; } return he; };
    const fx = [], fy = [], qxs = [], qys = [], hs = [], kd = [];
    for (let y = 0; y < fh; y++) for (let x = 0; x < w; x++) {
      const bp = (y + org[1]) * Wp + x + org[0], f = face[bp]; if (!f) continue; if (inp.ids[(y + CROP) * inp.W + x + CROP] === 7) continue; if (sloped && sloped[bp]) continue;
      const i = tid[bp], tx = i % Wc, ty = (i / Wc) | 0; let c = CL[i], hh = HT[i]; if (und && und[bp]) { c = 4; hh = WTOP[i]; } if (Number.isNaN(hh)) continue;
      const pu = (bp % Wp) + 0.5, pv = ((bp / Wp) | 0) + 0.5; let h = 0, qx = 0, qy = 0, k = 0;
      if (rl && rl[bp]) { const kk = rl[bp], RH = Hy.RAIL_H; k = 4; qx = tx + 0.5; qy = ty + 0.5; h = kk === 1 ? RH : kk === 2 ? Math.max(0, Math.min(RH, (NEW ? T.invAtY(pu, pv, ty + 1)[1] : T.zAtV(((bp / Wp) | 0), ty + 1)) - HT[i + Wc])) : RH * HYP.RAIL_LAT; }
      else if (f === 1) { if (c === 4 || c === 5) { const b = BASE[i]; h = hh - (Number.isNaN(b) ? hh - dropOf(c) : b); k = 1; const q = NEW ? T.invAtZ(pu, pv, hh) : [tx + 0.5, ty + 0.5]; qx = q[0]; qy = q[1]; } }
      else if (f === 3) { const he = belowE(tx, i, c, hh), D = Math.max(0, hh - he); h = (fht ? fht[bp] / 255 : 1) * D; k = 3; const xp = WEST ? tx : tx + 1, q = NEW ? T.invAtX(pu, pv, xp) : [ty + 0.5, 0]; qx = xp; qy = q[0]; }
      else { const hsd = below(ty, i, c, hh), D = Math.max(0, hh - hsd); h = (fht ? fht[bp] / 255 : 1) * D; k = 2; const q = NEW ? T.invAtY(pu, pv, ty + 1) : [tx + 0.5, 0]; qx = q[0]; qy = ty + 1; }
      if (!(h > 1e-6)) continue; fx.push(x); fy.push(y); qxs.push(qx); qys.push(qy); hs.push(h); kd.push(k); str[y * w + x] = 1; }
    const n = fx.length, ord = new Uint32Array(n); for (let i = 0; i < n; i++) ord[i] = i; ord.sort((a, b) => hs[a] - hs[b] || a - b);
    const kinds = [0, 0, 0, 0, 0]; for (const k of kd) kinds[k]++;
    const ht = rm.inp.heroTile || [0, 0];
    return { n, fx: Int32Array.from(fx), fy: Int32Array.from(fy), qx: Float32Array.from(qxs), qy: Float32Array.from(qys), h: Float32Array.from(hs), kind: Uint8Array.from(kd), ord, str, prot, kinds: { cap: kinds[1], front: kinds[2], side: kinds[3], rail: kinds[4] }, hero: [ht[0] + 0.5, ht[1] + 0.5] };
  };

  /* the displacement of every structure pixel for a hero position: world d, and the screen vector (du, dv) = T.fwd(q + d u) - T.fwd(q) (affine: two unit images) */
  PR.field = function (sc, src, hero, o) {
    o = o || {}; const K = typeof o.k === 'number' ? o.k : HYP.K, R0 = typeof o.reach === 'number' ? o.reach : HYP.R0, T = sc.T, f00 = T.fwd(0, 0, 0), ex = T.fwd(1, 0, 0), ey = T.fwd(0, 1, 0);
    const ux = ex[0] - f00[0], vx = ex[1] - f00[1], uy = ey[0] - f00[0], vy = ey[1] - f00[1], n = src.n, d = new Float32Array(n), du = new Float32Array(n), dv = new Float32Array(n), r = new Float32Array(n), cot = PR.cot(), ps = sc.ps || 2, hx = hero[0], hy = hero[1];   // V17c: h is in CELLS (8 px) and the ground position in TILES (8 ps px): d = K (h / ps) cot g(r), the literal 71 degrees
    for (let j = 0; j < n; j++) { const dx = src.qx[j] - hx, dy = src.qy[j] - hy, rr = Math.hypot(dx, dy); r[j] = rr; if (rr < 1e-9 || K <= 0) continue;
      const dd = K * (src.h[j] / ps) * cot * (1 - Math.exp(-rr / R0)); d[j] = dd; const gx = dx / rr * dd, gy = dy / rr * dd; du[j] = gx * ux + gy * uy; dv[j] = gx * vx + gy * vy; }
    return { d, du, dv, r };
  };

  /* One frame. mode 'lean' | 'tail', halo = the tone slider (-1 .. 1), o = { k, reach, mode, hero (test hook) }. The static frame is not modified; K = 0 returns the static layer itself. */
  PR.layer = function (sc, fl, base, rm, src, halo, o) {
    o = o || {}; halo = typeof halo === 'number' && Number.isFinite(halo) ? clamp(halo, -1, 1) : 0; const K = typeof o.k === 'number' ? o.k : HYP.K, mode = o.mode === 'tail' ? 'tail' : 'lean', hero = o.hero || src.hero;
    const out = { ...base, still: true, proj: true, mode, k: K, halo, hero, touchedPct: 0, touched: 0, shift: () => [0, 0] };
    if (!(K > 0) || !src.n) { out.rgba = base.rgba; return out; }
    const { w, h: fh, org } = base, inp = rm.inp, CROP = E.depth.HYP.CROP, Wp = fl.Wp, Z = fl.Z, prot = src.prot, z0 = base.rgba, zc = o.fill && o.fill.rgba && HYP.FILL === 'clean' ? o.fill.rgba : z0, rgba = new Uint8ClampedArray(z0), F = PR.field(sc, src, hero, o), str = src.str, step = HYP.STEP;
    const tw = Math.abs(halo) * HYP.TONE_K, tc = halo < 0 ? HYP.SHAD : HYP.BACK, hasTone = tw > 0, touched = new Uint8Array(w * fh); let cnt = 0;
    for (let a = 0; a < src.n; a++) { const j = src.ord[a], du = F.du[j], dv = F.dv[j], len = Math.max(Math.abs(du), Math.abs(dv)); if (len < 0.5) continue;
      const sx = src.fx[j], sy = src.fy[j], si = sy * w + sx, zs = Z[(sy + org[1]) * Wp + sx + org[0]], n = Math.ceil(len / step); let R = zc[si * 4], G = zc[si * 4 + 1], B = zc[si * 4 + 2];
      if (hasTone) { R = R * (1 - tw) + tc[0] * tw; G = G * (1 - tw) + tc[1] * tw; B = B * (1 - tw) + tc[2] * tw; }
      let last = -1;
      for (let k = 1; k <= n; k++) { const t = k / n, x = Math.round(sx + t * du), y = Math.round(sy + t * dv); if (x < 0 || y < 0 || x >= w || y >= fh) continue; const di = y * w + x; if (di === last || di === si) continue; last = di;
        if (inp.ids[(y + CROP) * inp.W + x + CROP] === 7) continue;                                                         // the hero is never covered
        if (prot[di]) continue;                                                                                               // V17c: a stair, a ramp and the wall under a stair stay as they are
        if (str[di]) { if (mode === 'tail') continue; if (Z[(y + org[1]) * Wp + x + org[0]] < zs - 1e-9) continue; }        // a structure of the static layer: tail never; lean only if the source is nearer
        const o4 = di * 4; rgba[o4] = R; rgba[o4 + 1] = G; rgba[o4 + 2] = B; if (!touched[di]) { touched[di] = 1; cnt++; } } }
    out.rgba = rgba; out.touched = cnt; out.touchedPct = 100 * cnt / (w * fh); out.field = F; return out;
  };
})(window.EVO);
