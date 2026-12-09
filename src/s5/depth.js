/* STAGE 5 (mode 7), V3 "DEPTH PASS": the A1 pass of the mock (docs/crystallizers/07-stage5/mock/a1real.py, gen25d_a1.py) in JS: a per-pixel parallax splat from a REAL Z (the geometry's, not MiDaS), a z-buffer by u = 1/Z,
   the crack fill, the far fill, fog by depth, darkening by layer opacity, AO at Z jumps, the J (depth jump) and C (crease) edges and the backlight of the wide holes (README sections 5.4 and 6, plan V3).
   The camera does not move: the pose (tx, ty) in [-1, 1] shifts every pixel by -Kc (1/Z - 1/Zh) (tx, ty), so the hero (a billboard at Zh) stays still and the layers around it slide (Kc = 24 px / max |u - uh|).
   FOUR STEPS, all PURE (nothing is written into the scene, the flat paint or window.EVO but the names below; nothing of the DAC chain is called):
     E.s5.depth.input(sc, fl)       the A1 INPUT of gen25d_a1.py: RGB with the hero billboard, the Z profile (Z - zmin + 84, NaN outside), the normals, the ids, the hero feet and Zh, cropped to the painted box + 40 px
     E.s5.depth.prepare(inp, o)     the room constants (Kc, zlo, zhi, opacity keys, J / C / discontinuity masks); o.keys overrides the K-means keys (the test feeds the mock's own); o.K = 2, 3 or 4 keys (P5, opt-in, absent = 3 = as before)
     E.s5.depth.fx(rm, tx, ty, kw)  one frame (monolithic) = E.s5.depth.fxGen driven to the end; fxGen is a GENERATOR with a yield point in every long loop, so the viewer can time-slice it (V3 gate, README 1.4)
     E.s5.depth.warp(rm, tx, ty)    the splat alone (cached by pose, 6 entries)
   DEVIATIONS from the mock (all measured in tools/test_scene25d_depth.js and listed in README 1.4): (a) the opacity keys come from a deterministic 1D Lloyd (quantile start) over a strided subsample, not scikit-learn's
   K-means on a random one; (b) the crack fill (cv2 Telea, radius 3) is a ring-by-ring neighbour average; (c) the big Gaussians (sigma >= 6: AO, the backlight) can run on a 1/4 grid (kw.fast, off in the tests that
   compare with the mock, on in the viewer if the measured error allows); everything else is the same arithmetic (float32 where numpy is float32, OpenCV's kernels and its reflect-101 border). Every number is PROVISIONAL. */
(function (E0) {
  const E = E0.s5; if (!E || !E.scene || !E.paint) throw new Error('src/s5/depth.js must be loaded after src/s5/scene.js and src/s5/paint.js');
  const DEP = E.depth = {};
  const HYP = DEP.HYP = {
    Z_NEAR: 84,                  // the nearest visible point of every room sits 84 cells from the camera (the mock's X3 slices start at 84)
    HERO_W: 12, HERO_H: 32,      // the hero billboard in px (12 x 32 = 4 cells tall, the SNES hero)
    HERO_EDGE: [30, 20, 10], HERO_BODY: [255, 214, 74], HERO_HEAD: [236, 190, 150], HERO_HEAD_ROWS: 9,
    PAD: 40, CROP: 26, SS: 3, KC_PX: 24,
    KEY_OP: [1.0, 0.6, 0.1], KEY_SAMPLE: 60000,
    KEY_OP_K: { 2: [1.0, 0.1], 3: [1.0, 0.6, 0.1], 4: [1.0, 0.7, 0.4, 0.1] },   // P5 (PROV): the opacity at the K keys, near .. far; the ends are the 100 % / 10 % of A1, the middle ones are spread evenly (K = 3 is KEY_OP, the one of before)
    WARP_CACHE: 2,               // warped poses kept per room (a pose of room 6 is 33 MB of float planes; the finished frames are kept by the viewer, not here)
    JUMP_LN: 0.04, CREASE_DOT: 0.7,
    BACK: [255, 236, 190], FOG: [186, 196, 214],
    SHAD: [22, 24, 34], HALO_REF: 0.4,   // V16 (PROV): the shadow of a NEGATIVE halo (a cold near-black, the mock's SHAD) and the halo at which the core of the halo is at full strength (the mock's 0.4: below it the core scales with |halo|)
    BG: [26, 22, 38]
  };
  const fr = Math.fround;
  const ID_OF_CLASS = [0, 1, 2, 3, 5, 8, 6];          // the mock's idmap: class 1..6 -> id 1 floor, 2 high floor, 3 stair, 5 wall, 8 pillar, 6 doorway; 7 = hero
  const rhe = (v) => { const r = Math.round(v); return (Math.abs(v % 1) === 0.5 && (r & 1)) ? r - 1 : r; };   // round half to even (numpy rint, Python round)
  const f16 = (v) => { if (v === 0) return 0; const a = Math.abs(v), e = Math.floor(Math.log2(a)), q = Math.pow(2, e - 10), r = rhe(a / q) * q; return v < 0 ? -r : r; };   // numpy float16 of a value in the normal range
  const HERO_NRM = [0, f16(-0.95), f16(0.31)];

  /* ------------------------------------------------------------------------------------------------------------------------------------------------------------ the A1 input */
  DEP.input = function (sc, fl, opts) {
    opts = opts || {};
    const { Wp, Hp, OFF } = fl, { Wc, HT, hExp } = sc, ps = sc.ps, T = E.xform.regain(sc.T, sc.zGain || 1), newRow = sc.conv !== undefined && sc.conv !== 'c', n = Wp * Hp, face = fl.face, cls = fl.cls, tid = fl.tid;
    // Z continuous across a top face (gen25d_a1.py: zrow), the fronts as the flat paint has them
    const Z = new Float32Array(fl.Z);
    const zg = sc.zGain || 1, slp = fl.sloped;   // V6 relief: the pixels of a stair slope keep the Z of the paint (already continuous) and get the normal of the slope below
    const und = sc.paint.under || null;   // V7.1: the top of the wall under a pillar is at the height of that wall
    for (let p = 0; p < n; p++) if (face[p] === 1 && !(slp && slp[p])) { const h = und && und[p] ? sc.WTOP[tid[p]] : HT[tid[p]], r = (p / Wp) | 0; Z[p] = -T.topW(p % Wp, r, h); }
    let zmin = Infinity; for (let p = 0; p < n; p++) if (face[p] && Z[p] < zmin) zmin = Z[p];
    const prof = new Float32Array(n).fill(NaN), ids = new Uint8Array(n), nrm = new Float32Array(n * 3), rgb = new Float32Array(n * 3), htp = fl.ht ? new Uint8Array(n).fill(255) : null;   // V11: the height above the foot of each pixel's wall / pillar face (255 = the top)
    for (let p = 0; p < n; p++) {
      if (face[p]) { prof[p] = Z[p] - zmin + HYP.Z_NEAR; ids[p] = ID_OF_CLASS[cls[p]]; if (slp && slp[p]) { const g = fl.g[p], q = Math.hypot(g, 1); nrm[p * 3 + 1] = -g / q; nrm[p * 3 + 2] = 1 / q; } else if (face[p] === 1) nrm[p * 3 + 2] = 1; else if (face[p] === 3 && newRow) nrm[p * 3] = sc.sideDir === -1 ? -1 : 1; else nrm[p * 3 + 1] = -1;
        rgb[p * 3] = Math.floor(fl.rgb[p * 3]); rgb[p * 3 + 1] = Math.floor(fl.rgb[p * 3 + 1]); rgb[p * 3 + 2] = Math.floor(fl.rgb[p * 3 + 2]); if (htp) htp[p] = fl.ht[p]; }
      else { rgb[p * 3] = HYP.BG[0]; rgb[p * 3 + 1] = HYP.BG[1]; rgb[p * 3 + 2] = HYP.BG[2]; }
    }
    // the hero billboard: feet at the centre of the route tile where it is most visible (ties: the first tile of the route)
    const toPx = (x, y, h) => T.ctr(x, y, h);
    const hs = typeof opts.heroScale === 'number' && Number.isFinite(opts.heroScale) && opts.heroScale > 0 ? opts.heroScale : 1, HW1 = HYP.HERO_W * hs, HH1 = HYP.HERO_H * hs, HR1 = Math.round(HYP.HERO_HEAD_ROWS * hs);   // V16: the hero is tilesPerH / 2 times the sprite of 12 x 32 px (1 = the sprite of before, byte for byte)
    const place = (tx, ty, draw) => { const h = hExp[ty * Wc + tx], hf = toPx(tx, ty, h), zf = -T.w(tx + 0.5, ty + 0.5, h) - zmin + HYP.Z_NEAR, HW = draw ? HW1 : HYP.HERO_W, HH = draw ? HH1 : HYP.HERO_H, HR = draw ? HR1 : HYP.HERO_HEAD_ROWS;   // V16: the tile is chosen with the sprite of 12 x 32 (the most visible one), the sprite drawn there is the scaled one: the hero never changes tile with its size
      const x0 = rhe(hf[0] - HW / 2), x1 = rhe(hf[0] + HW / 2), y0 = rhe(hf[1] - HH), y1 = rhe(hf[1]); let cnt = 0;
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (y >= 0 && y < Hp && x >= 0 && x < Wp) { const p = y * Wp + x;
        if (Number.isNaN(prof[p]) || zf < prof[p]) { cnt++; if (draw) { const edge = y === y0 || y === y1 - 1 || x === x0 || x === x1 - 1, c = edge ? HYP.HERO_EDGE : (y >= y0 + HR ? HYP.HERO_BODY : HYP.HERO_HEAD);
          rgb[p * 3] = c[0]; rgb[p * 3 + 1] = c[1]; rgb[p * 3 + 2] = c[2]; prof[p] = zf; ids[p] = 7; if (htp) htp[p] = 255; nrm[p * 3] = HERO_NRM[0]; nrm[p * 3 + 1] = HERO_NRM[1]; nrm[p * 3 + 2] = HERO_NRM[2]; } } }
      return { cnt, hf, zf }; };
    let seg = sc.routeStretch && sc.routeStretch.seg;
    if (!seg || !seg.length) { let b = null; for (let i = 0; i < sc.walk.length; i++) if (sc.walk[i]) { b = [i % Wc, (i / Wc) | 0]; break; } seg = [b || [0, 0]]; }   // no route given: the first walkable tile (the viewer always gives one)
    // V4: the viewer may put the hero on a tile of its own (`opts.heroTile` = [cell x, cell y] of the scene, walkable); absent or not walkable = the rule of the mock, so the golden is untouched
    const ht = opts.heroTile, own = !!ht && ht[0] >= 0 && ht[1] >= 0 && ht[0] < Wc && ht[1] < sc.Hc && !!sc.walk[ht[1] * Wc + ht[0]];
    if (own) seg = [[ht[0], ht[1]]];
    let bi = 0, best = -1; seg.forEach(([x, y], i) => { const c = place(x, y, false).cnt; if (c > best) { best = c; bi = i; } });
    const hero = place(seg[bi][0], seg[bi][1], true);
    for (let p = 0; p < n; p++) if (!ids[p]) { rgb[p * 3] = HYP.BG[0]; rgb[p * 3 + 1] = HYP.BG[1]; rgb[p * 3 + 2] = HYP.BG[2]; }
    let ymin = Hp, ymax = -1, xmin = Wp, xmax = -1; for (let y = 0; y < Hp; y++) for (let x = 0; x < Wp; x++) if (ids[y * Wp + x]) { if (y < ymin) ymin = y; if (y > ymax) ymax = y; if (x < xmin) xmin = x; if (x > xmax) xmax = x; }
    const by0 = Math.max(ymin - HYP.PAD, 0), by1 = Math.min(ymax + HYP.PAD, Hp), bx0 = Math.max(xmin - HYP.PAD, 0), bx1 = Math.min(xmax + HYP.PAD, Wp), H = by1 - by0, W = bx1 - bx0, m = H * W;
    const o = { H, W, rgb: new Float32Array(m * 3), prof: new Float32Array(m), nrm: new Float32Array(m * 3), ids: new Uint8Array(m), heroFeet: [hero.hf[0] - bx0, hero.hf[1] - by0], Zh: fr(hero.zf), zNear: HYP.Z_NEAR,
      heroTile: seg[bi], heroVisible: hero.cnt, box: [by0, by1, bx0, bx1], routeIndex: own ? -1 : bi, heroOwn: own, ht: htp ? new Uint8Array(m) : null };
    for (let y = 0; y < H; y++) { const s = (y + by0) * Wp + bx0, d = y * W; o.prof.set(prof.subarray(s, s + W), d); o.ids.set(ids.subarray(s, s + W), d); o.rgb.set(rgb.subarray(s * 3, (s + W) * 3), d * 3); o.nrm.set(nrm.subarray(s * 3, (s + W) * 3), d * 3); if (htp) o.ht.set(htp.subarray(s, s + W), d); }
    return o;
  };

  /* ------------------------------------------------------------------------------------------------------------------------------------------------------------ image helpers (planar Float32 / Uint8, OpenCV's borders) */
  const mkKernel = (sigma) => { const ks = Math.round(sigma * 8 + 1) | 1, h = ks >> 1, k = new Float32Array(ks); let s = 0; const d = new Float64Array(ks); for (let i = 0; i < ks; i++) { const t = i - h; d[i] = Math.exp(-t * t / (2 * sigma * sigma)); s += d[i]; } for (let i = 0; i < ks; i++) k[i] = d[i] / s; return k; };
  const kcache = new Map(); const kernel = (s) => { let k = kcache.get(s); if (!k) { k = mkKernel(s); kcache.set(s, k); } return k; };
  const refl = (i, n) => { if (n === 1) return 0; while (i < 0 || i >= n) { if (i < 0) i = -i; if (i >= n) i = 2 * (n - 1) - i; } return i; };   // BORDER_REFLECT_101
  /* GaussianBlur of ONE float plane (OpenCV: ksize = round(8 sigma + 1) | 1 for float images, reflect-101 border), src -> dst (may be the same array). */
  function* gauss(src, dst, W, H, sigma, tmp) {
    const k = kernel(sigma), h = k.length >> 1, ks = k.length, pad = new Float32Array(W + 2 * h); tmp = tmp || new Float32Array(W * H);
    for (let y = 0; y < H; y++) { const r = y * W; for (let x = 0; x < W; x++) pad[h + x] = src[r + x]; for (let i = 1; i <= h; i++) { pad[h - i] = src[r + refl(i, W)]; pad[h + W - 1 + i] = src[r + refl(W - 1 + i, W)]; }
      for (let x = 0; x < W; x++) { let s = 0; for (let t = 0; t < ks; t++) s += k[t] * pad[x + t]; tmp[r + x] = s; } if ((y & 63) === 63) yield; }
    for (let y = 0; y < H; y++) { const r = y * W; for (let x = 0; x < W; x++) dst[r + x] = 0;
      for (let t = 0; t < ks; t++) { const w = k[t], q = refl(y + t - h, H) * W; for (let x = 0; x < W; x++) dst[r + x] += w * tmp[q + x]; } if ((y & 63) === 63) yield; }
  }
  /* The same blur on a 1/f grid (box downsample, blur sigma / f, bilinear upsample with half-pixel centres): for the glows and the AO (sigma >= 6), where the field is smooth. */
  function* gaussFast(src, dst, W, H, sigma, f) {
    const w = Math.ceil(W / f), h = Math.ceil(H / f), a = new Float32Array(w * h), b = new Float32Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0, c = 0; for (let j = y * f; j < Math.min(H, y * f + f); j++) for (let i = x * f; i < Math.min(W, x * f + f); i++) { s += src[j * W + i]; c++; } a[y * w + x] = s / c; }
    yield; yield* gauss(a, b, w, h, sigma / f);
    for (let y = 0; y < H; y++) { const fy = (y + 0.5) / f - 0.5, y0 = Math.max(0, Math.floor(fy)), y1 = Math.min(h - 1, Math.floor(fy) + 1), wy = Math.min(1, Math.max(0, fy - Math.floor(fy)));
      for (let x = 0; x < W; x++) { const fx = (x + 0.5) / f - 0.5, x0 = Math.max(0, Math.floor(fx)), x1 = Math.min(w - 1, Math.floor(fx) + 1), wx = Math.min(1, Math.max(0, fx - Math.floor(fx)));
        dst[y * W + x] = (b[y0 * w + x0] * (1 - wx) + b[y0 * w + x1] * wx) * (1 - wy) + (b[y1 * w + x0] * (1 - wx) + b[y1 * w + x1] * wx) * wy; } if ((y & 63) === 63) yield; }
  }
  /* dilate / erode of a 0/1 plane with a (2r + 1) square; the outside does not count (OpenCV's default border). */
  const morph = (m, W, H, r, dil) => { const t = new Uint8Array(W * H), o = new Uint8Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let v = dil ? 0 : 1; for (let i = Math.max(0, x - r); i <= Math.min(W - 1, x + r); i++) { const q = m[y * W + i]; if (dil ? q : !q) { v = dil ? 1 : 0; break; } } t[y * W + x] = v; }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let v = dil ? 0 : 1; for (let j = Math.max(0, y - r); j <= Math.min(H - 1, y + r); j++) { const q = t[j * W + x]; if (dil ? q : !q) { v = dil ? 1 : 0; break; } } o[y * W + x] = v; }
    return o; };
  /* dilate of a float plane with OpenCV's 13 x 13 ellipse (MORPH_ELLIPSE): row i has half-width round(sqrt(r^2 - dy^2)). */
  const dilateEllipse = (a, W, H, r) => { const hw = []; for (let dy = -r; dy <= r; dy++) hw.push(rhe(r * Math.sqrt((r * r - dy * dy) / (r * r)))); const horiz = new Map(), out = new Float32Array(W * H);
    const hmax = (w) => { let t = horiz.get(w); if (!t) { t = new Float32Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let v = -Infinity; for (let i = Math.max(0, x - w); i <= Math.min(W - 1, x + w); i++) if (a[y * W + i] > v) v = a[y * W + i]; t[y * W + x] = v; } horiz.set(w, t); } return t; };
    out.fill(-Infinity); for (let dy = -r; dy <= r; dy++) { const t = hmax(hw[dy + r]); for (let y = 0; y < H; y++) { const yy = y + dy; if (yy < 0 || yy >= H) continue; for (let x = 0; x < W; x++) if (t[yy * W + x] > out[y * W + x]) out[y * W + x] = t[yy * W + x]; } }
    return out; };
  const pctl = (sorted, q) => { const idx = q / 100 * (sorted.length - 1), lo = Math.floor(idx), f = idx - lo; return lo + 1 < sorted.length ? sorted[lo] + (sorted[lo + 1] - sorted[lo]) * f : sorted[lo]; };

  /* ------------------------------------------------------------------------------------------------------------------------------------------------------------ the room */
  /* K = 3 on a 1D sample (u): Lloyd from the 1/6, 1/2, 5/6 quantiles; deterministic. The three keys are Z = 1 / centre, ascending. */
  const kmeans3 = (vals) => { const s = Float64Array.from(vals).sort(), n = s.length; let c = [s[Math.floor(n / 6)], s[Math.floor(n / 2)], s[Math.floor(5 * n / 6)]];
    for (let it = 0; it < 200; it++) { const sum = [0, 0, 0], cnt = [0, 0, 0]; for (let i = 0; i < n; i++) { const v = s[i]; const d0 = Math.abs(v - c[0]), d1 = Math.abs(v - c[1]), d2 = Math.abs(v - c[2]); const k = d0 <= d1 && d0 <= d2 ? 0 : (d1 <= d2 ? 1 : 2); sum[k] += v; cnt[k]++; }
      const nc = c.map((v, k) => cnt[k] ? sum[k] / cnt[k] : v); if (nc.every((v, k) => v === c[k])) break; c = nc; }
    return c.map((v) => 1 / v).sort((a, b) => a - b); };
  /* P5: K = 2, 3 or 4 on a 1D sample (u): the same Lloyd (start at the quantiles (2 i + 1) / (2 K), ties to the lowest centre, at most 200 iterations); K = 3 gives the keys of kmeans3 bit for bit. The K keys are Z = 1 / centre, ascending. */
  const kmeansK = (vals, K) => { const s = Float64Array.from(vals).sort(), n = s.length; let c = []; for (let k = 0; k < K; k++) c.push(s[Math.floor((2 * k + 1) * n / (2 * K))]);
    for (let it = 0; it < 200; it++) { const sum = new Array(K).fill(0), cnt = new Array(K).fill(0); for (let i = 0; i < n; i++) { const v = s[i]; let b = 0, bd = Math.abs(v - c[0]); for (let k = 1; k < K; k++) { const d = Math.abs(v - c[k]); if (d < bd) { bd = d; b = k; } } sum[b] += v; cnt[b]++; }
      const nc = c.map((v, k) => cnt[k] ? sum[k] / cnt[k] : v); if (nc.every((v, k) => v === c[k])) break; c = nc; }
    return c.map((v) => 1 / v).sort((a, b) => a - b); };
  DEP.kmeans3 = kmeans3; DEP.kmeansK = kmeansK;

  DEP.prepare = function (inp, o) {
    o = o || {}; const { H, W, prof, ids, nrm } = inp, n = H * W, ss = HYP.SS, uh = 1 / inp.Zh, V = new Uint8Array(n), u = new Float64Array(n); let nV = 0, umax = 0;
    for (let i = 0; i < n; i++) if (Number.isFinite(prof[i])) { V[i] = 1; nV++; u[i] = 1 / prof[i]; const d = Math.abs(u[i] - uh); if (d > umax) umax = d; }
    const rm = { H, W, ss, V, uh, Zh: inp.Zh, rgb: inp.rgb, ids, inp, ht: inp.ht || null }; rm.Kc = HYP.KC_PX / umax;
    const fin = new Float32Array(nV); { let k = 0; for (let i = 0; i < n; i++) if (V[i]) fin[k++] = prof[i]; fin.sort(); rm.zlo = pctl(fin, 1); rm.zhi = pctl(fin, 99); }
    const Z = new Float64Array(n), hero = new Uint8Array(n); for (let i = 0; i < n; i++) { Z[i] = V[i] ? prof[i] : rm.zhi; hero[i] = ids[i] === 7 ? 1 : 0; }
    // opacity keys: K = 3 on u of the geometry (not the hero), sorted by Z; near 100 %, middle 60 %, far 10 %
    // P5: K (2, 3 or 4) is OPT-IN: o.K absent = 3 = the keys, the opacities and the bytes of before; the K keys are a Lloyd over the same sample, the opacity at them is KEY_OP_K[K]
    const K = o.K !== undefined ? o.K : (o.keys ? o.keys.length : 3); if (typeof K !== 'number' || !HYP.KEY_OP_K[K]) throw new Error('E.s5.depth.prepare: K must be 2, 3 or 4, not ' + K); rm.K = K; rm.keyOp = K === 3 ? HYP.KEY_OP : HYP.KEY_OP_K[K];
    if (o.keys) { if (o.keys.length !== K) throw new Error('E.s5.depth.prepare: ' + o.keys.length + ' keys for K = ' + K); rm.keys = Array.from(o.keys).sort((a, b) => a - b); } else { const geo = []; for (let i = 0; i < n; i++) if (V[i] && ids[i] !== 7) geo.push(u[i]); const stride = Math.max(1, Math.ceil(geo.length / HYP.KEY_SAMPLE)), sub = []; for (let i = 0; i < geo.length; i += stride) sub.push(geo[i]); rm.keys = K === 3 ? kmeans3(sub) : kmeansK(sub, K); }
    // J (depth jumps, flagged on the NEAR pixel), C (creases, both pixels), the discontinuity mask Dm (nearest u instead of bilinear u)
    const lz = new Float64Array(n); for (let i = 0; i < n; i++) lz[i] = Math.log(Z[i]);
    const J = new Uint8Array(n), C = new Uint8Array(n), Dm = new Uint8Array(n), nd = (a, b) => nrm[a * 3] * nrm[b * 3] + nrm[a * 3 + 1] * nrm[b * 3 + 1] + nrm[a * 3 + 2] * nrm[b * 3 + 2];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x;
      if (x > 0) { const j = i - 1, both = V[i] && V[j], jump = both && Math.abs(lz[i] - lz[j]) > HYP.JUMP_LN; if (jump) { if (lz[i] < lz[j]) J[i] = 1; else J[j] = 1; } if (both && nd(i, j) < HYP.CREASE_DOT) { C[i] = 1; C[j] = 1; } if (V[i] !== V[j] || jump) { Dm[i] = 1; Dm[j] = 1; } }
      if (y > 0) { const j = i - W, both = V[i] && V[j], jump = both && Math.abs(lz[i] - lz[j]) > HYP.JUMP_LN; if (jump) { if (lz[i] < lz[j]) J[i] = 1; else J[j] = 1; } if (both && nd(i, j) < HYP.CREASE_DOT) { C[i] = 1; C[j] = 1; } if (V[i] !== V[j] || jump) { Dm[i] = 1; Dm[j] = 1; } } }
    const J3 = morph(J, W, H, 1, true), C3 = morph(C, W, H, 1, true), h7 = morph(hero, W, H, 3, true); for (let i = 0; i < n; i++) { if (h7[i]) { J3[i] = 0; C3[i] = 0; } if (hero[i]) Dm[i] = 1; }
    rm.J = J3; rm.C = C3; rm.hero = hero; rm.Dm = morph(Dm, W, H, 1, true);
    const uimg = new Float32Array(n); for (let i = 0; i < n; i++) uimg[i] = 1 / (hero[i] ? inp.Zh : Z[i]); rm.uimg = uimg;       // the hero is a billboard: its own Z
    rm.NH = H * ss; rm.NW = W * ss; rm._cache = new Map();
    return rm;
  };

  /* V4: where a point of the INPUT (pixel ix, iy) lands in the frame of pose (tx, ty): the splat moves it by -Kc (1/Z - 1/Zh) (tx, ty) px (the sub-sample shift of `warp` divided by ss), so an overlay (the route, the marks) can follow the floor it is drawn on. */
  DEP.shiftOf = function (rm, ix, iy, tx, ty) {
    ix = Math.max(0, Math.min(rm.W - 1, Math.round(ix))); iy = Math.max(0, Math.min(rm.H - 1, Math.round(iy)));
    const m = -rm.Kc * (rm.uimg[iy * rm.W + ix] - rm.uh); return [m * tx, m * ty]; };

  /* ------------------------------------------------------------------------------------------------------------------------------------------------------------ the splat */
  /* a1real.py `warp`: every 1/3 px sub-sample (colour and u bilinear, u nearest on the discontinuities) goes to x + k (u - uh) tx, a z-buffer by u keeps the nearest, the 3 x 3 sub-samples are averaged back. */
  DEP.warp = function (rm, tx, ty) { const it = DEP.warpGen(rm, tx, ty); let r = it.next(); while (!r.done) r = it.next(); return r.value; };
  DEP.warpGen = function* (rm, tx, ty) {
    const key = tx.toFixed(4) + ',' + ty.toFixed(4); if (rm._cache.has(key)) return rm._cache.get(key);
    const { H, W, ss, NH, NW, uimg, Dm, rgb, hero, V, J, C } = rm, HTp = rm.ht, k32 = fr(-rm.Kc * ss), uh32 = fr(rm.uh), tx32 = fr(tx), ty32 = fr(ty);
    // bilinear taps of the 3x upsample (cv2.resize, half-pixel centres, replicated border)
    const ty0 = new Int32Array(NH), ty1 = new Int32Array(NH), twy = new Float32Array(NH), tx0 = new Int32Array(NW), tx1 = new Int32Array(NW), twx = new Float32Array(NW);
    for (let s = 0; s < NH; s++) { const f = (s + 0.5) / ss - 0.5, a = Math.floor(f); ty0[s] = Math.max(0, a); ty1[s] = Math.min(H - 1, a + 1); twy[s] = f - a; }
    for (let s = 0; s < NW; s++) { const f = (s + 0.5) / ss - 0.5, a = Math.floor(f); tx0[s] = Math.max(0, a); tx1[s] = Math.min(W - 1, a + 1); twx[s] = f - a; }
    const zb = rm._zb && rm._zb.length === NH * NW ? rm._zb : (rm._zb = new Float32Array(NH * NW)), win = rm._win && rm._win.length === NH * NW ? rm._win : (rm._win = new Int32Array(NH * NW)); zb.fill(0); win.fill(-1); const pT = rm._prof, t0 = pT ? performance.now() : 0;
    const xq = new Int32Array(NW), yq = new Int32Array(NH); for (let s = 0; s < NW; s++) xq[s] = (s / ss) | 0; for (let s = 0; s < NH; s++) yq[s] = (s / ss) | 0;
    // the winner of a destination sub-sample is stored as sy * 65536 + sx; round half to even is inlined (numpy rint)
    for (let sy = 0; sy < NH; sy++) { const y = yq[sy], ya = ty0[sy] * W, yb = ty1[sy] * W, wy = twy[sy], wy1 = 1 - wy, rowD = y * W, syb = sy * 65536;
      for (let sx = 0; sx < NW; sx++) { const x = xq[sx]; let u;
        if (Dm[rowD + x]) u = uimg[rowD + x]; else { const wx = twx[sx], a = uimg[ya + tx0[sx]], b = uimg[ya + tx1[sx]], c = uimg[yb + tx0[sx]], d = uimg[yb + tx1[sx]]; u = (a * (1 - wx) + b * wx) * wy1 + (c * (1 - wx) + d * wx) * wy; }
        const u32 = fr(u), m = fr(k32 * fr(u32 - uh32)), xv = fr(sx + fr(m * tx32)), yv = fr(sy + fr(m * ty32)), xf = Math.floor(xv), yf = Math.floor(yv), xe = xv - xf, ye = yv - yf,
          xd = xe > 0.5 ? xf + 1 : (xe < 0.5 ? xf : ((xf & 1) ? xf + 1 : xf)), yd = ye > 0.5 ? yf + 1 : (ye < 0.5 ? yf : ((yf & 1) ? yf + 1 : yf));
        if (xd < 0 || xd >= NW || yd < 0 || yd >= NH) continue; const idx = yd * NW + xd; if (u32 >= zb[idx]) { zb[idx] = u32; win[idx] = syb + sx; } }
      if ((sy & 127) === 127) yield; }
    const ra0 = new Int32Array(NH), ra1 = new Int32Array(NH); for (let s = 0; s < NH; s++) { ra0[s] = ty0[s] * W; ra1[s] = ty1[s] * W; }
    const t1 = pT ? performance.now() : 0, n = H * W, cs = new Float32Array(n * 3), cov = new Float32Array(n), u = new Float32Array(n), hf = new Float32Array(n), ext = new Float32Array(n), jmp = new Float32Array(n), crs = new Float32Array(n), hT = HTp ? new Float32Array(n).fill(1) : null;
    for (let y = 0; y < H; y++) { for (let x = 0; x < W; x++) { let c = 0, r = 0, g = 0, b = 0, um = 0, fh = 0, fe = 0, fj = 0, fc = 0, ft = 0;
        for (let a = 0; a < ss; a++) { const rowI = (y * ss + a) * NW + x * ss; for (let q = 0; q < ss; q++) { const idx = rowI + q, w = win[idx]; if (w < 0) continue; c++; const sy = w >>> 16, sx = w & 0xffff, p = yq[sy] * W + xq[sx];
          const wx = twx[sx], wy = twy[sy], wx1 = 1 - wx, wy1 = 1 - wy, i00 = (ra0[sy] + tx0[sx]) * 3, i01 = (ra0[sy] + tx1[sx]) * 3, i10 = (ra1[sy] + tx0[sx]) * 3, i11 = (ra1[sy] + tx1[sx]) * 3;
          r += (rgb[i00] * wx1 + rgb[i01] * wx) * wy1 + (rgb[i10] * wx1 + rgb[i11] * wx) * wy; g += (rgb[i00 + 1] * wx1 + rgb[i01 + 1] * wx) * wy1 + (rgb[i10 + 1] * wx1 + rgb[i11 + 1] * wx) * wy;
          b += (rgb[i00 + 2] * wx1 + rgb[i01 + 2] * wx) * wy1 + (rgb[i10 + 2] * wx1 + rgb[i11 + 2] * wx) * wy; if (zb[idx] > um) um = zb[idx];
          fh += hero[p]; fe += V[p] ? 0 : 1; fj += J[p]; fc += C[p]; if (HTp) ft += HTp[p]; } }
        const i = y * W + x; cov[i] = c / (ss * ss); if (c) { cs[i * 3] = r / c; cs[i * 3 + 1] = g / c; cs[i * 3 + 2] = b / c; hf[i] = fh / c; ext[i] = fe / c; jmp[i] = fj / c; crs[i] = fc / c; if (hT) hT[i] = ft / c / 255; } u[i] = um; }
      if ((y & 63) === 63) yield; }
    if (pT) { pT.splat = (pT.splat || 0) + t1 - t0; pT.down = (pT.down || 0) + performance.now() - t1; }
    const out = { cs, cov, u, hero: hf, ext, jmp, crs, ...(hT ? { ht: hT } : {}) }; rm._cache.set(key, out); if (rm._cache.size > HYP.WARP_CACHE) rm._cache.delete(rm._cache.keys().next().value); return out;
  };

  /* ------------------------------------------------------------------------------------------------------------------------------------------------------------ the effect */
  const KW0 = { dark_max: 0.5, fog: 0.5, light: 0.0, core: 1.0, ao: 0.0, ao_s: 10.0, bl: [8, 24], edges: false, kj: 0.65, kc: 0.45, efloor: 0.35, nofx: false, fast: false, base: 1 };
  DEP.KW0 = KW0;

  /* the crack fill: the mock runs cv2.inpaint (Telea, radius 3) on the dilated hole mask; here the masked pixels take, ring by ring from the known ones, the mean of their known 8 neighbours. */
  const fillMasked = (P, mask, W, H) => { const n = W * H, known = new Uint8Array(n); let cnt = 0; for (let i = 0; i < n; i++) { if (mask[i]) cnt++; else known[i] = 1; }
    let todo = new Int32Array(cnt); { let k = 0; for (let i = 0; i < n; i++) if (mask[i]) todo[k++] = i; }
    const ring = new Int32Array(cnt), vals = new Float32Array(cnt * 3);
    for (let guard = 0; guard < 400 && cnt > 0; guard++) { let rc = 0, keep = 0;
      for (let k = 0; k < cnt; k++) { const i = todo[k], x = i % W, y = (i / W) | 0; let has = false;
        for (let dy = -1; dy <= 1 && !has; dy++) { const yy = y + dy; if (yy < 0 || yy >= H) continue; for (let dx = -1; dx <= 1; dx++) { const xx = x + dx; if (xx >= 0 && xx < W && known[yy * W + xx]) { has = true; break; } } }
        if (has) ring[rc++] = i; else todo[keep++] = i; }
      if (!rc) break;
      for (let k = 0; k < rc; k++) { const i = ring[k], x = i % W, y = (i / W) | 0; let r = 0, g = 0, b = 0, c = 0;
        for (let dy = -1; dy <= 1; dy++) { const yy = y + dy; if (yy < 0 || yy >= H) continue; for (let dx = -1; dx <= 1; dx++) { const xx = x + dx, j = yy * W + xx; if (xx >= 0 && xx < W && known[j]) { r += P[0][j]; g += P[1][j]; b += P[2][j]; c++; } } }
        vals[k * 3] = r / c; vals[k * 3 + 1] = g / c; vals[k * 3 + 2] = b / c; }
      for (let k = 0; k < rc; k++) { const i = ring[k]; P[0][i] = Math.floor(vals[k * 3]); P[1][i] = Math.floor(vals[k * 3 + 1]); P[2][i] = Math.floor(vals[k * 3 + 2]); known[i] = 1; }
      cnt = keep; } };

  /* a1real.py far_fill: the u of every hole pixel = the farthest (smallest u) of the valid neighbours, ring by ring (at most 60 rings), the rest = the smallest valid u. */
  const farFill = (u, vm, W, H) => { const n = W * H, o = new Float32Array(n); let todo = []; let umin = Infinity; for (let i = 0; i < n; i++) { if (vm[i]) { o[i] = 1e9; todo.push(i); } else { o[i] = u[i]; if (u[i] < umin) umin = u[i]; } }
    for (let it = 0; it < 60 && todo.length; it++) { const upd = [], keep = [];
      for (const i of todo) { const x = i % W, y = (i / W) | 0; let m = 1e9; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const xx = x + dx, yy = y + dy; if (xx >= 0 && xx < W && yy >= 0 && yy < H) { const v = o[yy * W + xx]; if (v < m) m = v; } }
        if (m < 1e8) upd.push([i, m]); else keep.push(i); }
      for (const [i, m] of upd) o[i] = m; todo = keep; }
    for (const i of todo) o[i] = Number.isFinite(umin) ? umin : 1e-3; return o; };
  const interp3 = (x, xs, ys) => { if (x <= xs[0]) return ys[0]; if (x >= xs[2]) return ys[2]; const k = x < xs[1] ? 0 : 1; return ys[k] + (ys[k + 1] - ys[k]) * (x - xs[k]) / (xs[k + 1] - xs[k]); };
  /* P5: the same piecewise-linear interpolation over K keys (clamped at the ends); with K = 3 it is interp3 bit for bit */
  const interpK = (x, xs, ys) => { const K = xs.length; if (x <= xs[0]) return ys[0]; if (x >= xs[K - 1]) return ys[K - 1]; let k = 0; while (k < K - 2 && x >= xs[k + 1]) k++; return ys[k] + (ys[k + 1] - ys[k]) * (x - xs[k]) / (xs[k + 1] - xs[k]); };
  DEP.interp3 = interp3; DEP.interpK = interpK;

  DEP.fx = function (rm, tx, ty, kw) { const it = DEP.fxGen(rm, tx, ty, kw); let r = it.next(); while (!r.done) r = it.next(); return r.value; };
  DEP.fxGen = function* (rm, tx, ty, kw) {
    kw = Object.assign({}, KW0, kw); const pf = kw.prof, mark = (name) => { if (pf) { const t = performance.now(); pf[name] = (pf[name] || 0) + t - mark.t; mark.t = t; } }; mark.t = performance.now();
    const w = yield* DEP.warpGen(rm, tx, ty), { H, W } = rm, n = H * W, CROP = HYP.CROP, { cs, cov, u, hero, ext, jmp, crs } = w, fog = kw.fog;
    mark('warp');
    const vm = new Uint8Array(n); let anyVm = false; for (let i = 0; i < n; i++) if (cov[i] < 0.5) { vm[i] = 1; anyVm = true; }
    const hv = morph(morph(vm, W, H, 1, false), W, H, 1, true);                       // real (wide) holes; the fine cracks are only filled
    const P = [new Float32Array(n), new Float32Array(n), new Float32Array(n)]; for (let i = 0; i < n; i++) { P[0][i] = cs[i * 3]; P[1][i] = cs[i * 3 + 1]; P[2][i] = cs[i * 3 + 2]; }
    if (anyVm) { for (let c = 0; c < 3; c++) for (let i = 0; i < n; i++) P[c][i] = Math.floor(Math.min(255, Math.max(0, P[c][i]))); fillMasked(P, morph(vm, W, H, 1, true), W, H); yield; }
    mark('fill');
    const uf = farFill(u, vm, W, H), Zf = new Float32Array(n); for (let i = 0; i < n; i++) Zf[i] = 1 / Math.max(uf[i], 1e-6);
    yield; mark('farfill');
    const crop = (planes) => { const w2 = W - 2 * CROP, h2 = H - 2 * CROP, rgba = new Uint8ClampedArray(w2 * h2 * 4);
      for (let y = 0; y < h2; y++) for (let x = 0; x < w2; x++) { const i = (y + CROP) * W + x + CROP, o = (y * w2 + x) * 4; for (let c = 0; c < 3; c++) rgba[o + c] = Math.floor(Math.min(255, Math.max(0, planes[c][i]))); rgba[o + 3] = 255; }
      let holes = 0, wide = 0, hp = 0, hx = 0, hy = 0, ed = 0; for (let y = 0; y < h2; y++) for (let x = 0; x < w2; x++) { const i = (y + CROP) * W + x + CROP; if (cov[i] < 0.5) holes++; if (hv[i]) wide++; if (hero[i] > 0.5) { hp++; hx += x; hy += y; } if (jmp[i] > 0.5 || crs[i] > 0.5) ed++; }
      return { w: w2, h: h2, org: [rm.inp.box[2] + CROP, rm.inp.box[0] + CROP], shift: (bx, by) => DEP.shiftOf(rm, bx - rm.inp.box[2], by - rm.inp.box[0], tx, ty), rgba, holesPct: 100 * holes / (w2 * h2), wideHolesPct: 100 * wide / (w2 * h2), heroPx: hp, heroCentroid: hp ? [hx / hp, hy / hp] : null, edgePct: 100 * ed / (w2 * h2) }; };
    if (kw.nofx) return crop(P);
    const cs0 = P.map((a) => Float32Array.from(a)), keys = rm.keys, op = new Float32Array(n), d = new Float32Array(n), span = rm.zhi - rm.zlo;
    const kOp = rm.keyOp || HYP.KEY_OP, k3 = keys.length === 3;   // P5: K = 3 (or a room prepared before K existed) keeps interp3
    for (let i = 0; i < n; i++) { op[i] = k3 ? interp3(Zf[i], keys, kOp) : interpK(Zf[i], keys, kOp); d[i] = Math.min(1, Math.max(0, (Zf[i] - rm.zlo) / span)); }
    // V11: the strength of the effect at the FOOT of a wall / pillar face: op x (base + (1 - base) T), T = 1 at the top of the face, 0 at its foot; base 1 (or no T in the input) = the pass as it was
    const bf = typeof kw.base === 'number' && Number.isFinite(kw.base) ? Math.min(1, Math.max(0, kw.base)) : 1;
    if (bf < 1 && w.ht) for (let i = 0; i < n; i++) op[i] *= bf + (1 - bf) * w.ht[i];
    mark('op');
    if (fog > 0) {                                                                       // fog: blur by depth (sigma 3.2 d fog, in 0.4 steps) and a haze toward FOG; fast = the ladder 0, 0.8, 1.6, 2.0 (positions 0, 2, 4, 5), interpolated
      const pos = kw.fast ? [0, 2, 4, 5] : [0, 1, 2, 3, 4, 5], sg = pos.map((q) => 0.4 * q), lastq = pos.length - 1, k0 = new Uint8Array(n), fa = new Float32Array(n); let top = 0;
      for (let i = 0; i < n; i++) { const p = Math.min(Math.max(3.2 * d[i] * fog / 0.4, 0), 5 - 1e-4); let k = 0; while (k < lastq - 1 && p >= pos[k + 1]) k++; k0[i] = k; fa[i] = (p - pos[k]) / (pos[k + 1] - pos[k]); const need = fa[i] > 0 ? k + 1 : k; if (need > top) top = need; }
      const L = [P.map((a) => Float32Array.from(a))]; for (let l = 1; l <= top; l++) { const Q = [0, 1, 2].map(() => new Float32Array(n)); for (let c = 0; c < 3; c++) yield* gauss(L[0][c], Q[c], W, H, sg[l]); L.push(Q); yield; }
      for (let i = 0; i < n; i++) { const a = k0[i], f = fa[i], hz = 0.42 * Math.pow(d[i], 1.2) * fog;
        for (let c = 0; c < 3; c++) { const v = L[a][c][i] * (1 - f) + (f > 0 ? L[a + 1][c][i] * f : 0); P[c][i] = v * (1 - hz) + HYP.FOG[c] * hz; } }
      yield; mark('fog'); }
    for (let i = 0; i < n; i++) { const dk = 1 - op[i] * (1 - kw.dark_max) * (1 - Math.min(1, Math.max(0, hero[i]))), we = Math.min(1, Math.max(0, ext[i]));
      for (let c = 0; c < 3; c++) { const v = P[c][i] * dk; P[c][i] = v * (1 - we) + cs0[c][i] * we; } }                    // the empty exterior stays as it is
    mark('dark');
    // P5b: kw.edgeK (opt-in, 0-1; absent or 1 = the lines of before, byte for byte) scales the dark J / C lines; 0 skips the block (the silhouette is not outlined)
    const ek = typeof kw.edgeK === 'number' && Number.isFinite(kw.edgeK) ? Math.min(1, Math.max(0, kw.edgeK)) : 1, ekj = kw.kj * ek, ekc = kw.kc * ek;
    if (kw.edges && ek > 0) for (let i = 0; i < n; i++) { const we = Math.min(1, Math.max(0, ext[i])), e = Math.min(0.85, Math.max(0, ekj * Math.min(1, Math.max(0, jmp[i])) + ekc * Math.min(1, Math.max(0, crs[i])))) * (kw.efloor + (1 - kw.efloor) * op[i]) * (1 - we);
      P[0][i] *= 1 - e; P[1][i] *= 1 - e; P[2][i] *= 1 - e; }
    mark('edges');
    if (kw.ao > 0) {                                                                      // AO only from Z jumps: occluders nearer than the pixel by > 4 % (ln Z), in bands of 3 %
      const lz = new Float32Array(n); let lo = Infinity, hi = -Infinity; for (let i = 0; i < n; i++) { lz[i] = Math.log(Zf[i]); if (lz[i] < lo) lo = lz[i]; if (lz[i] > hi) hi = lz[i]; }
      const nb = Math.max(Math.trunc((hi - lo) / 0.03) + 1, 2), A = new Float32Array(n);
      if (!kw.fast) { const occ = new Float32Array(n), B = new Float32Array(n), tmp = new Float32Array(n);
        for (let j = 0; j < nb; j++) { const e0 = lo + j * 0.03, e1 = e0 + 0.03 + (j < nb - 1 ? 1e-6 : 1); let any = false, ao = false;
          for (let i = 0; i < n; i++) { const inb = lz[i] >= e0 && lz[i] < e1; if (inb) any = true; const o = lz[i] < e0 - 0.04 ? op[i] : 0; occ[i] = o; if (o > 0) ao = true; }
          if (!any || !ao) continue; yield* gauss(occ, B, W, H, kw.ao_s, tmp);
          for (let i = 0; i < n; i++) if (lz[i] >= e0 && lz[i] < e1) A[i] = B[i]; } }
      else {                                                                              // the same, on a 1/4 grid: pixels counted into 0.01 buckets of ln Z (4 buckets = the 0.04 of the rule), occluders summed per 4 x 4 block as the bands advance
        const f = 4, cw = Math.ceil(W / f), chh = Math.ceil(H / f), nbk = Math.floor((hi - lo) / 0.01) + 1, bk = new Int32Array(n), start = new Int32Array(nbk + 1);
        for (let i = 0; i < n; i++) { const b = Math.min(nbk - 1, Math.floor((lz[i] - lo) / 0.01)); bk[i] = b; start[b + 1]++; } for (let b = 0; b < nbk; b++) start[b + 1] += start[b];
        const order = new Int32Array(n), fill = Int32Array.from(start.subarray(0, nbk)); for (let i = 0; i < n; i++) order[fill[bk[i]]++] = i;
        const cnt = new Float32Array(cw * chh); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) cnt[((y / f) | 0) * cw + ((x / f) | 0)]++;
        const acc = new Float32Array(cw * chh), mean = new Float32Array(cw * chh), bl = new Float32Array(cw * chh); let added = 0;
        for (let j = 0; j < nb; j++) { const thr = Math.min(nbk, 3 * j - 4); for (; added < thr; added++) for (let k = start[added]; k < start[added + 1]; k++) { const i = order[k]; if (op[i] > 0) acc[(((i / W) | 0) / f | 0) * cw + (((i % W) / f) | 0)] += op[i]; }
          const b0 = 3 * j, b1 = j < nb - 1 ? Math.min(nbk, 3 * j + 3) : nbk; if (b0 >= nbk || start[b1] === start[b0]) continue; let any = false; for (let c = 0; c < acc.length; c++) { mean[c] = acc[c] / cnt[c]; if (acc[c] > 0) any = true; } if (!any) continue;
          yield* gauss(mean, bl, cw, chh, kw.ao_s / f);
          for (let k = start[b0]; k < start[b1]; k++) { const i = order[k], y = (i / W) | 0, x = i - y * W, fy = (y + 0.5) / f - 0.5, fx = (x + 0.5) / f - 0.5, y0 = Math.max(0, Math.floor(fy)), y1 = Math.min(chh - 1, Math.floor(fy) + 1), x0 = Math.max(0, Math.floor(fx)), x1 = Math.min(cw - 1, Math.floor(fx) + 1), wy = Math.min(1, Math.max(0, fy - Math.floor(fy))), wx = Math.min(1, Math.max(0, fx - Math.floor(fx)));
            A[i] = (bl[y0 * cw + x0] * (1 - wx) + bl[y0 * cw + x1] * wx) * (1 - wy) + (bl[y1 * cw + x0] * (1 - wx) + bl[y1 * cw + x1] * wx) * wy; } } }
      for (let i = 0; i < n; i++) { const a = 1 - kw.ao * Math.min(1, Math.max(0, A[i])); P[0][i] *= a; P[1][i] *= a; P[2][i] *= a; } yield; mark('ao'); }
    if (kw.light !== 0) {                                                                 // the halo of the wide holes, SIGNED (V16): > 0 the backlight of the mock, < 0 a shadow on the SAME mask and blurs; exactly 0 skips the block
      const opv = new Float32Array(n); for (let i = 0; i < n; i++) opv[i] = vm[i] ? 0 : op[i]; const Lm = new Float32Array(n), L1 = new Float32Array(n), r = 6, hw = []; for (let dy = -r; dy <= r; dy++) hw.push(rhe(r * Math.sqrt((r * r - dy * dy) / (r * r))));
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (!hv[i]) continue; let m = -Infinity;       // the 13 x 13 ellipse dilation of op, evaluated only where Lm is not zero
        for (let dy = -r; dy <= r; dy++) { const yy = y + dy; if (yy < 0 || yy >= H) continue; const q = hw[dy + r]; for (let xx = Math.max(0, x - q); xx <= Math.min(W - 1, x + q); xx++) if (opv[yy * W + xx] > m) m = opv[yy * W + xx]; }
        Lm[i] = Math.max(m, 0.1); }
      yield* gauss(Lm, L1, W, H, 0.8);
      const g1 = new Float32Array(n), g2 = new Float32Array(n); if (kw.fast) { yield* gaussFast(L1, g1, W, H, kw.bl[0], 4); yield* gaussFast(L1, g2, W, H, kw.bl[1], 4); } else { yield* gauss(L1, g1, W, H, kw.bl[0]); yield* gauss(L1, g2, W, H, kw.bl[1]); }
      const ah = Math.min(1, Math.abs(kw.light));                                         // |halo| (the slider is -1 .. 1; a pack outside it is clamped, no NaN)
      if (kw.light > 0) { const kc = kw.core * Math.min(1, ah / HYP.HALO_REF);             // V16: the core of the backlight scales with the halo up to the mock's 0.4 (0.4 and above = the core of before), the bloom keeps its factor
        for (let i = 0; i < n; i++) { const g = 0.55 * g1[i] + 0.35 * g2[i], l = kc * L1[i]; for (let c = 0; c < 3; c++) P[c][i] = P[c][i] * (1 - l) + HYP.BACK[c] * l + g * HYP.BACK[c] * 0.8 * kw.light; } }
      else { const kc = kw.core * Math.min(1, ah / HYP.HALO_REF);                           // V16 negative: the shadow, out * (1 - l) + SHAD * l on the mask of the core, then the bloom darkens by g |halo| (clamped: never below 0)
        for (let i = 0; i < n; i++) { const g = 0.55 * g1[i] + 0.35 * g2[i], l = kc * L1[i], dk = Math.max(0, 1 - Math.min(1, g * ah)); for (let c = 0; c < 3; c++) P[c][i] = Math.min(P[c][i], P[c][i] * (1 - l) + HYP.SHAD[c] * l) * dk; } }   // min: a shadow never LIGHTENS a pixel that is already darker than SHAD
      yield; mark('light'); }
    const res = crop(P); mark('crop'); return res;
  };
})(window.EVO);
