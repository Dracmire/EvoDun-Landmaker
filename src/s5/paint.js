/* STAGE 5 (mode 7), V2 "CAMERA AND PAINTER": the flat paint of the 2.5D scene and the panel that shows it (docs/crystallizers/07-stage5/README.md, plan V2; Cam 9 is the camera row of src/ui.js).
   The camera is ONE: orthographic, about 71 degrees (HYP.PITCH of src/s5/scene.js), yaw 180, 16 px per DAC tile at PS 2, so the 2.5D scene is drawn in NATIVE pixels and the view is a pixel-art frame scaled by an INTEGER factor when it can be
   (nearest neighbour: the sprite measures of the SNES camera are the point). The projection lives in the tile-painter id buffer of src/s5/scene.js (V1: row = DYT y - CELL h + OFF); this file only COLOURS that buffer, the way the mock does
   (gen25d_chain.py `paint`): back-to-front painter, the flat albedo per class (PAL: top, front), the checker (+-6 %) of the floor / high floor / connector tops, the terrace shading of the high floor (terrace >= 3: +6 % per terrace above 2),
   the front face darker towards the foot (0.92 - 0.30 t), and the Z of every pixel in camera-axis cells (the input of the depth pass A1, V3). It is derived from the FINAL (tid, face) of V1, which is what the mock's last write per pixel is.
   PURE: it reads the scene, writes nothing into it, calls nothing of the DAC chain. Gate: tools/test_scene25d_paint.js against mock/golden/paint_room<id>_ps<PS>.json (made by the mock itself). Every number is PROVISIONAL like the rest of the pass (README 5.3). */
(function (E0) {
  const E = E0.s5; if (!E || !E.scene) throw new Error('src/s5/paint.js must be loaded after src/s5/scene.js');
  const PNT = E.paint = {};
  const PAL = PNT.PAL = { // flat albedo per class: [top, front] (mock `PAL`)
    1: [[150, 136, 112], [112, 98, 84]],     // floor, low terrace
    2: [[172, 158, 130], [122, 106, 90]],    // floor, high terrace
    3: [[196, 178, 140], [140, 122, 98]],    // stair / ramp (the expanded connector)
    4: [[66, 60, 76], [128, 108, 100]],      // wall
    5: [[92, 84, 100], [160, 136, 116]],     // pillar
    6: [[255, 236, 190], [255, 236, 190]]    // doorway (backlight)
  };
  const BG = PNT.BG = [26, 22, 38];          // the background of the mock (BGC)
  const CHECKER = [0.94, 0.06], TERRACE_STEP = 0.06, FRONT_TOP = 0.92, FRONT_FOOT = 0.30, PAD = 10;
  const SIN71 = Math.sin(71 * Math.PI / 180), COS71 = Math.cos(71 * Math.PI / 180);
  const cache = new WeakMap(); // scene -> { flat, frame, cv } (the scene object is the key: a new scene is a new entry)

  /* The flat paint of a scene: float colour (R, G, B per pixel), Z, the face (0 none / 1 top / 2 front), the class and the tile of every pixel of the buffer. */
  PNT.flat = function (sc) {
    const { tid, face, OFF, Hp, Wp } = sc.paint, { Wc, Hc, HT, CL, BASE, ter, ps } = sc, { DYT } = sc.hyp, H = E.scene.HYP, CELL = H.CELL, n = Hp * Wp;
    const rgb = new Float32Array(n * 3), Z = new Float32Array(n).fill(Infinity), cls = new Uint8Array(n);
    let painted = 0, faceTop = 0, faceFront = 0;
    // the height of the face below a tile (the mock's `hs`): the tile in front of it, or, at the edge of the scene, a drop of its own class
    const below = (x, y, i) => { let hs = y + 1 < Hc ? HT[i + Wc] : NaN, c = CL[i], hh = HT[i];
      if (Number.isNaN(hs)) { const drop = c === 4 ? H.WALL_H : (c === 5 ? H.PILLAR_H : 2.0); hs = c !== 5 ? hh - drop : (!Number.isNaN(BASE[i]) ? BASE[i] : hh - H.PILLAR_H); if (c === 4) hs = BASE[i]; }
      return hs; };
    for (let p = 0; p < n; p++) {
      const f = face[p]; if (!f) continue; const i = tid[p], x = i % Wc, y = (i / Wc) | 0, c = CL[i], hh = HT[i], pal = PAL[c]; cls[p] = c; painted++;
      if (f === 1) {
        faceTop++; let k = 1; const r = pal[0];
        if (c === 1 || c === 2 || c === 3) k = CHECKER[0] + CHECKER[1] * ((x + y) % 2);
        let R = r[0] * k, G = r[1] * k, B = r[2] * k;
        if (c === 2 && ter[i] >= 3) { const m = 1 + TERRACE_STEP * (ter[i] - 2); R = Math.min(R * m, 255); G = Math.min(G * m, 255); B = Math.min(B * m, 255); }
        rgb[p * 3] = R; rgb[p * 3 + 1] = G; rgb[p * 3 + 2] = B;
        Z[p] = -(y + 0.5) * ps * COS71 - hh * SIN71;
      } else {
        faceFront++; const row = (p / Wp) | 0, hs = below(x, y, i), wh = (DYT * (y + 1) - (row - OFF)) / CELL;      // world height at this row
        const t = Math.max(0, Math.min(1, (hh - wh) / Math.max(hh - hs, 1e-6))), k = FRONT_TOP - FRONT_FOOT * t, r = pal[1];
        rgb[p * 3] = r[0] * k; rgb[p * 3 + 1] = r[1] * k; rgb[p * 3 + 2] = r[2] * k;
        Z[p] = -(y + 1) * ps * COS71 - wh * SIN71;
      }
    }
    return { Wp, Hp, OFF, rgb, Z, face, cls, tid, painted, faceTop, faceFront };
  };

  /* The trim box of the mock (`trim`, pad 10): [row0, row1, col0, col1] around the painted pixels; row1 and col1 are not clamped (the mock slices past the end). */
  PNT.box = function (fl, pad) {
    pad = pad == null ? PAD : pad; const { face, Wp, Hp } = fl; let r0 = Hp, r1 = -1, c0 = Wp, c1 = -1;
    for (let r = 0; r < Hp; r++) for (let c = 0; c < Wp; c++) if (face[r * Wp + c]) { if (r < r0) r0 = r; if (r > r1) r1 = r; if (c < c0) c0 = c; if (c > c1) c1 = c; }
    return [Math.max(r0 - pad, 0), r1 + pad, Math.max(c0 - pad, 0), c1 + pad];
  };

  /* The frame the panel draws: the trimmed region as RGBA bytes, the background where nothing is painted, colours truncated like numpy's astype(uint8). */
  PNT.frame = function (fl) {
    const [r0, r1, c0, c1] = PNT.box(fl), R1 = Math.min(r1, fl.Hp), C1 = Math.min(c1, fl.Wp), w = C1 - c0, h = R1 - r0, rgba = new Uint8ClampedArray(w * h * 4);
    for (let r = r0; r < R1; r++) for (let c = c0; c < C1; c++) { const p = r * fl.Wp + c, o = ((r - r0) * w + (c - c0)) * 4, on = fl.face[p] !== 0;
      rgba[o] = on ? Math.floor(fl.rgb[p * 3]) : BG[0]; rgba[o + 1] = on ? Math.floor(fl.rgb[p * 3 + 1]) : BG[1]; rgba[o + 2] = on ? Math.floor(fl.rgb[p * 3 + 2]) : BG[2]; rgba[o + 3] = 255; }
    return { w, h, rgba, box: [r0, r1, c0, c1] };
  };

  /* The scale and the offset of a frame fw x fh in a panel pw x ph: the largest INTEGER scale that fits when the frame fits at 1 or more (crisp pixels), the exact fraction when it does not; centred. */
  PNT.fit = function (fw, fh, pw, ph) {
    const f = Math.min(pw / fw, ph / fh), scale = f >= 1 ? Math.floor(f) : f;
    return { scale, x: Math.round((pw - fw * scale) / 2), y: Math.round((ph - fh * scale) / 2) };
  };

  const clearPanel = (cv, pw, ph, dpr) => { // size the canvas to the panel (device pixels) and paint the background of every panel (the same vertical gradient as E.render)
    if (cv.width !== (pw * dpr | 0) || cv.height !== (ph * dpr | 0)) { cv.width = pw * dpr; cv.height = ph * dpr; }
    const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const bg = ctx.createLinearGradient(0, 0, 0, ph); bg.addColorStop(0, '#2a2540'); bg.addColorStop(1, '#171424'); ctx.fillStyle = bg; ctx.fillRect(0, 0, pw, ph); return ctx; };
  /* An empty panel (no scene to show: the caption says why). */
  PNT.empty = function (cv) { clearPanel(cv, cv.clientWidth, cv.clientHeight, window.devicePixelRatio || 1); };

  /* Draws the scene into a panel canvas (the same size / dpr handling as E.render). view = { zoom, panX, panY } of the viewer (the wheel and the pan of every camera); nothing else of the view applies: the camera is fixed.
     Returns { w, h, scale, painted, ms, cached }. The coloured frame is built once per scene (it is the slow part) and kept in a WeakMap. */
  const entry = (sc) => { let ent = cache.get(sc); if (ent) return [ent, true];
    const flat = PNT.flat(sc), frame = PNT.frame(flat), off = document.createElement('canvas'); off.width = frame.w; off.height = frame.h;
    off.getContext('2d').putImageData(new ImageData(frame.rgba, frame.w, frame.h), 0, 0); ent = { flat, frame, off }; cache.set(sc, ent); return [ent, false]; };
  /* The flat paint of a scene (the A1 pass of V3 reads its colours and Z; built once, shared with `render`). */
  PNT.flatOf = function (sc) { return entry(sc)[0].flat; };
  PNT.render = function (cv, sc, view, o) {
    const t0 = performance.now(); view = view || {}; o = o || {};
    const dpr = window.devicePixelRatio || 1, pw = cv.clientWidth, ph = cv.clientHeight;
    const ctx = clearPanel(cv, pw, ph, dpr);
    const [ent, cached] = entry(sc);
    const fit = PNT.fit(ent.frame.w, ent.frame.h, pw, ph), z = Math.max(0.1, view.zoom || 1), s = fit.scale * z;
    const x = (pw - ent.frame.w * s) / 2 + (view.panX || 0), y = (ph - ent.frame.h * s) / 2 + (view.panY || 0);   // zoom around the centre of the panel, pan in screen px
    ctx.imageSmoothingEnabled = false; ctx.drawImage(ent.off, Math.round(x), Math.round(y), Math.round(ent.frame.w * s), Math.round(ent.frame.h * s));
    return { w: ent.frame.w, h: ent.frame.h, scale: s, painted: ent.flat.painted, ms: performance.now() - t0, cached };
  };
  /* The same panel, with a frame of the depth pass (V3: { w, h, rgba } of E.s5.depth.fx) instead of the flat one. The scale is the one of the FLAT frame of the scene (same pixels per cell, so the room does not jump when the pass
     arrives); the depth frame is centred where the flat one is (its content is a few px off: the crops differ by PAD 40 - CROP 26 against the flat pad 10). */
  const offs = new WeakMap();
  PNT.renderFrame = function (cv, sc, img, view, o) {
    const t0 = performance.now(); view = view || {}; o = o || {};
    const dpr = window.devicePixelRatio || 1, pw = cv.clientWidth, ph = cv.clientHeight, ctx = clearPanel(cv, pw, ph, dpr), [ent] = entry(sc);
    let off = offs.get(img); if (!off) { off = document.createElement('canvas'); off.width = img.w; off.height = img.h; off.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(img.rgba.buffer, img.rgba.byteOffset, img.w * img.h * 4), img.w, img.h), 0, 0); offs.set(img, off); }
    const fit = PNT.fit(ent.frame.w, ent.frame.h, pw, ph), z = Math.max(0.1, view.zoom || 1), s = fit.scale * z;
    const x = (pw - img.w * s) / 2 + (view.panX || 0), y = (ph - img.h * s) / 2 + (view.panY || 0);
    ctx.imageSmoothingEnabled = false; ctx.drawImage(off, Math.round(x), Math.round(y), Math.round(img.w * s), Math.round(img.h * s));
    return { w: img.w, h: img.h, scale: s, painted: ent.flat.painted, ms: performance.now() - t0, cached: true };
  };
})(window.EVO);
