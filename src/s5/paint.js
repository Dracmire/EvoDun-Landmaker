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
  /* V6 RELIEF (the scene was built with opts.relief, README 1.7; off = the mock byte for byte): the connector is ONE sloped surface. PROV: GRAD = the tone spread from the high end (+GRAD/2) to the low end (-GRAD/2) of the slope,
     BAND = the amplitude of the light / dark tread of every tile row (the rows are the same in every column, so the bands line up across the stair). */
  const RELIEF = PNT.RELIEF = { GRAD: 0.20, BAND: 0.05, TERR: 0.15 };   // TERR (PROV): the tone step per terrace of the floors, from ONE palette (PAL[2]) x (1 + TERR (ter - 2)): the mock gave 15 % between terrace 1 and 2 (two palettes) but only 6 % from the third one, so two high floors read as one height
  /* V7.3 TREADS (the scene was built with opts.relief AND opts.treads, README 1.8 V7.3; off = V7.2 byte for byte): the sloped surface of a stair is tinted as a flight of steps. TONE ONLY, the Z / ids / faces do not change. PROV: PER_TILE = treads per tile row of the stair;
     each period (far / high end to near / low end) is a plain tread, then a light LIP (the nosing at the near edge of the tread, tone x (1 + LIP), share LIP_W of the period), then the RISER (the face that drops from it toward the camera, tone x (1 - RISER), share RISER_W). */
  const TREAD = PNT.TREAD = { PER_TILE: 3, LIP: 0.10, LIP_W: 0.15, RISER: 0.18, RISER_W: 0.28 };
  /* TALUD (the scene was built with opts.talud, README 1.8; off = the mock byte for byte): PROV, the tone of the leaning side of a wall = its front tone x LATERAL (the side catches less light than the front). */
  const TALUD = PNT.TALUD = { LATERAL: 0.70 };
  const cache = new WeakMap(); // scene -> { flat, frame, cv } (the scene object is the key: a new scene is a new entry)
  /* V12 ROOM TINT (the scene was built with opts.roomTint, README 1.13; off = V11 byte for byte): the TOP of the floor tiles (class 1 / 2) is multiplied by a colour that keeps the luminance, from the hue of the room the tile belongs to (the DAC room
     hue, id * 137.508 mod 360: the colour of the room chips and of the terrain tint). PROV: K = the strength (0 = none, 1 = the whole hue), SAT / LIG = the saturation and lightness of the hue colour. Only the floor top: walls, pillars, stairs, doorways and the fronts of the steps
     keep their palette, and ids, faces, Z and `ht` never change, so the depth pass (it reads this colour) and the walking do not change. */
  const ROOMTINT = PNT.ROOMTINT = { K: 0.4, SAT: 0.5, LIG: 0.55 };
  const hueRgb = (h, sat, lig) => { const c = (1 - Math.abs(2 * lig - 1)) * sat, hp = h / 60, x = c * (1 - Math.abs(hp % 2 - 1)), m = lig - c / 2, q = hp < 1 ? [c, x, 0] : hp < 2 ? [x, c, 0] : hp < 3 ? [0, c, x] : hp < 4 ? [0, x, c] : hp < 5 ? [x, 0, c] : [c, 0, x]; return [q[0] + m, q[1] + m, q[2] + m]; };
  const tintMul = PNT.tintMul = (id, K) => { const c = hueRgb((id * 137.508) % 360, ROOMTINT.SAT, ROOMTINT.LIG), l = 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]; return [1 + K * (c[0] / l - 1), 1 + K * (c[1] / l - 1), 1 + K * (c[2] / l - 1)]; };   // the multiplier of a room: the hue colour over its own luma, so the luminance is kept

  /* The flat paint of a scene: float colour (R, G, B per pixel), Z, the face (0 none / 1 top / 2 front), the class and the tile of every pixel of the buffer. */
  PNT.flat = function (sc) {
    const { tid, face, OFF, Hp, Wp } = sc.paint, { Wc, Hc, HT, CL, BASE, ter, ps } = sc, H = E.scene.HYP, T = E.xform.regain(sc.T, sc.zGain || 1), n = Hp * Wp, NEW = sc.conv !== undefined && sc.conv !== 'c';   // NEW: a scene of the rows fondo / piso (the faces south AND east, a pixel -> world read-back that uses its column too)   // V14: T = the ONE conversion of the scene (E.s5.xform), every Z and every pixel -> world read-back goes through it
    const rgb = new Float32Array(n * 3), Z = new Float32Array(n).fill(Infinity), cls = new Uint8Array(n), ht = new Uint8Array(n).fill(255);   // V11: ht = the height above the foot of the wall / pillar face of each pixel, 255 = the top (T = 1) ... 0 = the foot; tops, floors, stairs, rails = 255
    let painted = 0, faceTop = 0, faceFront = 0, faceSide = 0;
    const zg = sc.zGain || 1;   // V6: the gain on the height term of Z (1 = the mock)
    const und = sc.paint.under || null;
    const rtc = sc.roomTint === true && sc.roomC ? sc.roomC : null, rtK = sc.roomTintK !== undefined ? sc.roomTintK : ROOMTINT.K, rtM = new Map();   // V12: the room of every cell and the strength (only in a scene built with opts.roomTint)
    const rl = sc.paint.rail || null;   // V7.3b: the pixels of the stair rails (1 top, 2 end face, 3 lateral; only in a scene built with opts.rails)   // V7.1: the pixels of the wall drawn under a pillar (only in a scene built with opts.taludOverlap)
    // V6: the tiles of a stair that DROP onto the next tile (their top and their front are ONE sloped surface), with the first / last row of their stair
    const relief = sc.relief === true, treads = relief && sc.treads === true, N = Wc * Hc, rr0 = relief ? new Int32Array(N).fill(-1) : null, rr1 = relief ? new Int32Array(N) : null, sloped = relief ? new Uint8Array(n) : null, gsl = relief ? new Float32Array(n) : null;
    if (relief) for (const e of sc.connectors) if (e.fits) for (const [x, y] of e.footprint) { const i = y * Wc + x;
      if (CL[i] === 3 && y + 1 < Hc && !Number.isNaN(HT[i]) && !Number.isNaN(HT[i + Wc]) && CL[i + Wc] >= 1 && CL[i + Wc] <= 3 && HT[i] - HT[i + Wc] > 1e-6) { rr0[i] = e.rows[0]; rr1[i] = e.rows[1]; } }
    // the height of the face below a tile (the mock's `hs`): the tile in front of it, or, at the edge of the scene, a drop of its own class
    const below = (x, y, i, c, hh) => { let hs = y + 1 < Hc ? HT[i + Wc] : NaN;
      if (Number.isNaN(hs)) { const drop = c === 4 ? H.WALL_H : (c === 5 ? H.PILLAR_H : 2.0); hs = c !== 5 ? hh - drop : (!Number.isNaN(BASE[i]) ? BASE[i] : hh - H.PILLAR_H); if (c === 4) hs = BASE[i]; }
      return hs; };
    const WEST = sc.sideDir === -1, belowE = (x, i, c, hh) => { let he = WEST ? (x > 0 ? HT[i - 1] : NaN) : (x + 1 < Wc ? HT[i + 1] : NaN);   // WEST: the lateral face the camera sees is the west one (the mirror hook of the test)
      // the same rule on the east side (V14 X3: the east face of a column exists in the rows fondo / piso)
      if (Number.isNaN(he)) { const drop = c === 4 ? H.WALL_H : (c === 5 ? H.PILLAR_H : 2.0); he = c !== 5 ? hh - drop : (!Number.isNaN(BASE[i]) ? BASE[i] : hh - H.PILLAR_H); if (c === 4) he = BASE[i]; }
      return he; };
    const tc = [0, 0, 0];
    const topRGB = (i, x, y, c, o) => { const r = PAL[c][0]; let k = 1;   // the colour of the TOP of tile i (class c) before any pass over the pixels: the checker, the tone per terrace, the tone of the sub-level, the room tint
      if (c === 1 || c === 2 || c === 3) k = CHECKER[0] + CHECKER[1] * ((x + y) % 2);
      let R = r[0] * k, G = r[1] * k, B = r[2] * k;
      if (relief && (c === 1 || c === 2)) { const m = 1 + RELIEF.TERR * (ter[i] - 2), r2 = PAL[2][0]; R = Math.min(r2[0] * k * m, 255); G = Math.min(r2[1] * k * m, 255); B = Math.min(r2[2] * k * m, 255); }   // V6: one tone step per terrace
      else if (c === 2 && ter[i] >= 3) { const m = 1 + TERRACE_STEP * (ter[i] - 2); R = Math.min(R * m, 255); G = Math.min(G * m, 255); B = Math.min(B * m, 255); }
      if (sc.plates && (c === 1 || c === 2)) { const m = sc.subTone[i]; R = Math.min(R * m, 255); G = Math.min(G * m, 255); B = Math.min(B * m, 255); }   // V13 L3: the tone of the sub-level
      if (rtc && rtK > 0 && (c === 1 || c === 2) && rtc[i] > 0) { let m = rtM.get(rtc[i]); if (!m) { m = tintMul(rtc[i], rtK); rtM.set(rtc[i], m); } R = Math.min(R * m[0], 255); G = Math.min(G * m[1], 255); B = Math.min(B * m[2], 255); }   // V12: the tint of the room (floor top only)
      o[0] = R; o[1] = G; o[2] = B; };
    for (let p = 0; p < n; p++) {
      const f = face[p]; if (!f) continue; const i = tid[p], x = i % Wc, y = (i / Wc) | 0; let c = CL[i], hh = HT[i];
      if (und && und[p]) { c = 4; hh = sc.WTOP[i]; }   // V7.1: a pixel of the wall under a pillar is wall (class 4) at the height of that wall
      const pal = PAL[c]; cls[p] = c; painted++;
      if (rl && rl[p]) {   // V7.3b: a pixel of a stair rail = a low WALL (class 4, wall palette) RAIL_H cells above the slope: the top follows the slope, the end face closes it at the landing, the lateral is the talud face
        cls[p] = 4; const k = rl[p], RH = H.RAIL_H, row = (p / Wp) | 0, hs = HT[i + Wc], d = hs - hh, w = PAL[4];
        if (NEW) {   // V15 X4: the rails of the rows fondo / piso: every point is read back on ITS plane from the pixel (end face: y + 1; top: the slope RAIL_H higher; lateral: the vertical plane of the strip side, 3 = left strip, 4 = right strip)
          const pu0 = (p % Wp) + 0.5, pv0 = row + 0.5;
          if (k === 2) { const q = T.invAtY(pu0, pv0, y + 1), wh = q[1], t = Math.max(0, Math.min(1, (hs + RH - wh) / RH)), kk = FRONT_TOP - FRONT_FOOT * t;
            rgb[p * 3] = w[1][0] * kk; rgb[p * 3 + 1] = w[1][1] * kk; rgb[p * 3 + 2] = w[1][2] * kk; Z[p] = -T.w(q[0], y + 1, wh); faceFront++; continue; }
          if (k === 1) { const qp = T.invAtPlane(pu0, pv0, hh + RH, d, y); rgb[p * 3] = w[0][0]; rgb[p * 3 + 1] = w[0][1]; rgb[p * 3 + 2] = w[0][2]; Z[p] = -T.w(qp[0], qp[1], qp[2]); faceTop++; continue; }
          const Wt = sc.hyp.RAIL_WT, xe = k === 3 ? (WEST ? x : x + Wt) : (WEST ? x + 1 - Wt : x + 1), q = T.invAtX(pu0, pv0, xe);
          rgb[p * 3] = w[1][0] * TALUD.LATERAL; rgb[p * 3 + 1] = w[1][1] * TALUD.LATERAL; rgb[p * 3 + 2] = w[1][2] * TALUD.LATERAL; Z[p] = -T.w(xe, q[0], q[1]); faceSide++; continue; }
        if (k === 2) { const wh = T.zAtV(row, y + 1), t = Math.max(0, Math.min(1, (hs + RH - wh) / RH)), kk = FRONT_TOP - FRONT_FOOT * t;
          rgb[p * 3] = w[1][0] * kk; rgb[p * 3 + 1] = w[1][1] * kk; rgb[p * 3 + 2] = w[1][2] * kk; Z[p] = -T.w(0, y + 1, wh); faceFront++; continue; }
        const yw = T.yOnPlane(row, hh + RH, d, y), hw = hh + d * (yw - y) + RH;
        if (k === 1) { rgb[p * 3] = w[0][0]; rgb[p * 3 + 1] = w[0][1]; rgb[p * 3 + 2] = w[0][2]; Z[p] = -T.w(0, yw, hw); faceTop++; continue; }
        rgb[p * 3] = w[1][0] * TALUD.LATERAL; rgb[p * 3 + 1] = w[1][1] * TALUD.LATERAL; rgb[p * 3 + 2] = w[1][2] * TALUD.LATERAL; Z[p] = -T.w(0, yw, hw - RH / 2); faceSide++; continue; }
      const pu = (p % Wp) + 0.5, pv = ((p / Wp) | 0) + 0.5;
      if (NEW && f === 3) {   // V14 X3: the EAST face of a column (row fondo / piso): the plane x + 1, the height from the pixel, the front tone darkened by the lateral factor (PROV: the same LATERAL the talud side uses)
        faceSide++; const xp = WEST ? x : x + 1, q = T.invAtX(pu, pv, xp), zc = q[1], he = belowE(x, i, c, hh), t = Math.max(0, Math.min(1, (hh - zc) / Math.max(hh - he, 1e-6))), k = (FRONT_TOP - FRONT_FOOT * t) * TALUD.LATERAL, r = pal[1]; ht[p] = Math.round(255 * (1 - t));
        rgb[p * 3] = r[0] * k; rgb[p * 3 + 1] = r[1] * k; rgb[p * 3 + 2] = r[2] * k; Z[p] = -T.w(xp, q[0], zc); continue; }
      if (relief && rr0[i] >= 0) {   // V6: a point of the sloped surface of the stair; its screen row fixes where along the tile it is (row = DYT yw - CELL h + OFF with h linear in yw)
        if (f === 1) faceTop++; else faceFront++;
        const row = (p / Wp) | 0, hs = HT[i + Wc], d = hs - hh, qp = NEW ? T.invAtPlane(pu, pv, hh, d, y) : null, yw = NEW ? qp[1] : T.yOnPlane(row, hh, d, y), hw = hh + d * (yw - y);   // NOT clamped to the tile: the edges of the tiles are rounded to whole rows, and the whole stair is ONE line, so a pixel one row past its tile still lies on it
        let k = (1 + RELIEF.GRAD * (0.5 - Math.max(0, Math.min(1, (yw - rr0[i]) / (rr1[i] + 1 - rr0[i]))))) * (1 + RELIEF.BAND * (((y - rr0[i]) & 1) ? -1 : 1)); const r = pal[0];
        if (treads) { const u = (yw - rr0[i]) * (sc.treadsN || TREAD.PER_TILE) * (sc.exagTreads || 1), f = u - Math.floor(u); if (f >= 1 - TREAD.RISER_W) k *= 1 - TREAD.RISER; else if (f >= 1 - TREAD.RISER_W - TREAD.LIP_W) k *= 1 + TREAD.LIP; }   // V7.3
        rgb[p * 3] = Math.min(r[0] * k, 255); rgb[p * 3 + 1] = Math.min(r[1] * k, 255); rgb[p * 3 + 2] = Math.min(r[2] * k, 255);
        Z[p] = -T.w(NEW ? qp[0] : 0, yw, hw); sloped[p] = 1; gsl[p] = -d / ps; continue; }
      if (f === 1) {
        faceTop++; topRGB(i, x, y, c, tc); const R = tc[0], G = tc[1], B = tc[2];
        rgb[p * 3] = R; rgb[p * 3 + 1] = G; rgb[p * 3 + 2] = B;
        if (NEW) { const q = T.invAtZ(pu, pv, hh); Z[p] = -T.w(q[0], q[1], hh); } else Z[p] = -T.w(0, y + 0.5, hh);
      } else if (f === 3) {   // TALUD: the leaning side of a wall (README 1.8): the front tone, darker (it catches less light); Z of the middle of the slope (a patch the depth pass reads as one tilted face)
        faceSide++; const r = pal[1], k = TALUD.LATERAL;
        rgb[p * 3] = r[0] * k; rgb[p * 3 + 1] = r[1] * k; rgb[p * 3 + 2] = r[2] * k;
        const sh = sc.paint.sideH && Number.isFinite(sc.paint.sideH[p]) ? sc.paint.sideH[p] : (hh + BASE[i]) / 2;   // V7.2: the side of a floor step has its own middle height (the lower tile's top and its own); a wall side keeps the base
        Z[p] = -T.w(0, y + 0.5, sh);
        if ((c === 4 || c === 5) && !Number.isNaN(BASE[i]) && hh - BASE[i] > 1e-6) { const row = (p / Wp) | 0, wh = T.zAtV(row, y + 1); ht[p] = Math.round(255 * Math.max(0, Math.min(1, (wh - BASE[i]) / (hh - BASE[i])))); }   // V11: the lean of a wall / pillar: the same rows-to-height as its front
      } else {
        faceFront++; const row = (p / Wp) | 0, hs = below(x, y, i, c, hh), wh = T.zAtV(row, y + 1);      // world height at this row
        const t = Math.max(0, Math.min(1, (hh - wh) / Math.max(hh - hs, 1e-6))), k = FRONT_TOP - FRONT_FOOT * t, r = pal[1]; ht[p] = Math.round(255 * (1 - t));
        rgb[p * 3] = r[0] * k; rgb[p * 3 + 1] = r[1] * k; rgb[p * 3 + 2] = r[2] * k;
        Z[p] = -T.w(NEW ? T.invAtY(pu, pv, y + 1)[0] : 0, y + 1, wh);
      }
    }
    // V13 PLATES (the scene was built with opts.plates; off = the V11 frame byte for byte): L2 the rim and the lip, L1 the shadow, on FLOOR TOP pixels only (the id buffer, the faces, the classes and the heights never change). Every decision reads the id buffer;
    // the colours come from a snapshot, so the order of the pixels does not matter. A "higher plate" pixel = a top or front pixel of a floor tile (class 1 / 2) at least MIN_DROP cells above the tile of the pixel being decided.
    let plate = null, plateSh = null;
    if (sc.plates && NEW) {   // V15 X4 PLATES IN WORLD (README 1.16): the same three effects, decided by TILE ADJACENCY and measured in tiles from the shared edge (the px of the sliders / 16 = tiles at PS 2); nothing reads the screen axes.
      // For a floor-top pixel of tile i at the world point (wx, wy) (T.invAtZ of the pixel at the height of its tile): beside each floor neighbour j a HIGHER plate (HT[j] >= h + MIN_DROP) is a RIM when its face towards i looks AWAY from the camera (T.vis false: the step has no face on the screen),
      // the band of RIM px next to the edge in the colour of the plate x RIM_K and the Z of the plate; a SHADOW starts at the edge when that face is seen (it is the foot of the drawn face) and right after the rim when it is not, SHADOW_K fading over SHADOW px, two shadows add up to SHADOW_CAP;
      // and a LOWER neighbour makes the edge of the plate itself a LIP (x 1 + LIP, 1 px) on the sides whose face looks away. Lip first, then rim, then shadow (the order of the row c). Colours, Z and plate / shade marks only: the id buffer, the faces and the heights never change.
      const PL = sc.plates, WP = sc.T.ps / (2 * sc.T.uX), RIMw = PL.RIM * WP, SHw = PL.SHADOW * WP, LIPw = WP, MIN = PL.MIN_DROP, fl = (j) => !Number.isNaN(HT[j]) && (CL[j] === 1 || CL[j] === 2), NB4 = [[1, 0], [-1, 0], [0, 1], [0, -1]], pc = [0, 0, 0];
      plate = new Uint8Array(n); plateSh = new Float32Array(n);
      for (let p = 0; p < n; p++) { if (face[p] !== 1 || !(cls[p] === 1 || cls[p] === 2)) continue; const i = tid[p], x = i % Wc, y = (i / Wc) | 0, h = HT[i], q = T.invAtZ((p % Wp) + 0.5, ((p / Wp) | 0) + 0.5, h), fx = q[0] - x, fy = q[1] - y;
        let lip = false, rimD = Infinity, rimJ = -1, rimE = null, sh = 0;
        for (const [dx, dy] of NB4) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= Wc || yy >= Hc) continue; const j = yy * Wc + xx; if (!fl(j)) continue;
          const dd = Math.max(0, dx > 0 ? 1 - fx : dx < 0 ? fx : dy > 0 ? 1 - fy : fy), hj = HT[j];
          if (hj <= h - MIN + 1e-9) { if (!T.vis(dx, dy) && dd <= LIPw) lip = true; }   // this tile is the plate, its face towards j looks away: the lip
          else if (hj >= h + MIN - 1e-9) { if (!T.vis(-dx, -dy)) { if (dd <= RIMw) { if (dd < rimD) { rimD = dd; rimJ = j; rimE = [dx > 0 ? x + 1 : dx < 0 ? x : q[0], dy > 0 ? y + 1 : dy < 0 ? y : q[1]]; } } else if (dd <= RIMw + SHw) sh += PL.SHADOW_K * (1 - (dd - RIMw) / SHw); }
            else if (dd <= SHw) sh += PL.SHADOW_K * (1 - dd / SHw); } }
        if (lip) { plate[p] = 3; for (let c3 = 0; c3 < 3; c3++) rgb[p * 3 + c3] = Math.min(rgb[p * 3 + c3] * (1 + PL.LIP), 255); continue; }
        if (rimJ >= 0) { plate[p] = 1; topRGB(rimJ, rimJ % Wc, (rimJ / Wc) | 0, CL[rimJ], pc); for (let c3 = 0; c3 < 3; c3++) rgb[p * 3 + c3] = pc[c3] * PL.RIM_K; Z[p] = -T.w(rimE[0], rimE[1], HT[rimJ]); continue; }
        const s2 = Math.min(PL.SHADOW_CAP, sh); if (s2 > 0) { plate[p] = 2; plateSh[p] = s2; for (let c3 = 0; c3 < 3; c3++) rgb[p * 3 + c3] *= 1 - s2; } } }
    else if (sc.plates) { const PL = sc.plates, R = PL.RIM, SH = PL.SHADOW, MIN = PL.MIN_DROP; plate = new Uint8Array(n); const rgb0 = Float32Array.from(rgb), Z0 = Float32Array.from(Z), src = new Int32Array(n).fill(-1), sh = new Float32Array(n); plateSh = sh;
      const flr = (q) => { const f = face[q], c = cls[q]; return (f === 1 || f === 2) && (c === 1 || c === 2); };
      for (let r = 0; r < Hp; r++) for (let c = 0; c < Wp; c++) { const p = r * Wp + c; if (face[p] !== 1 || !(cls[p] === 1 || cls[p] === 2)) continue; const h = HT[tid[p]];
        if (c > 0) { const q = p - 1; if (face[q] === 1 && (cls[q] === 1 || cls[q] === 2) && HT[tid[q]] <= h - MIN + 1e-9) { plate[p] = 3; continue; } }   // the lip: the left-most column of a plate that stands above the floor at its left
        let hit = 0; for (let d = 1; d <= R + SH && c + d < Wp; d++) { const q = p + d; if (!flr(q)) break; if (HT[tid[q]] >= h + MIN - 1e-9) { hit = d; src[p] = q; break; } }
        if (hit && hit <= R) { plate[p] = 1; continue; }
        let sa = 0, sb = 0; if (hit) sa = PL.SHADOW_K * (1 - (hit - R - 1) / SH);   // beside the rim: the shadow fades with the distance
        for (let k = 1; k <= SH && r - k >= 0; k++) { const q = p - k * Wp; if (face[q] === 1 && flr(q) && HT[tid[q]] < h + MIN - 1e-9) continue; if (face[q] === 2 && flr(q) && HT[tid[q]] >= h + MIN - 1e-9) sb = PL.SHADOW_K * (1 - (k - 1) / SH); break; }   // under a front face
        const s = Math.min(PL.SHADOW_CAP, sa + sb);   // the two shadows ADD where both reach (an inside corner: the foot of one plate against the side of another), up to SHADOW_CAP
        if (s > 0) { plate[p] = 2; sh[p] = s; } }
      for (let p = 0; p < n; p++) { const k = plate[p]; if (!k) continue;
        if (k === 1) { const q = src[p]; for (let j = 0; j < 3; j++) rgb[p * 3 + j] = rgb0[q * 3 + j] * PL.RIM_K; Z[p] = Z0[q]; }
        else if (k === 3) { for (let j = 0; j < 3; j++) rgb[p * 3 + j] = Math.min(rgb0[p * 3 + j] * (1 + PL.LIP), 255); }
        else { const m = 1 - sh[p]; for (let j = 0; j < 3; j++) rgb[p * 3 + j] = rgb0[p * 3 + j] * m; } } }
    if (sc.paint.drD) { const dD = sc.paint.drD, dL = sc.paint.drL;   // V16 C: the wall dressing (strata, lip, foot, rocks) blended over the colour: a darkening toward the ink of the contract, a lightening toward the lip tone (the alphas of src/render.js dressWall / dressFoot)
      for (let p = 0; p < n; p++) { const a = dD[p] / 255, l = dL[p] / 255; if (a) { rgb[p * 3] = rgb[p * 3] * (1 - a) + 14 * a; rgb[p * 3 + 1] = rgb[p * 3 + 1] * (1 - a) + 10 * a; rgb[p * 3 + 2] = rgb[p * 3 + 2] * (1 - a) + 22 * a; } if (l) { rgb[p * 3] = rgb[p * 3] * (1 - l) + 255 * l; rgb[p * 3 + 1] = rgb[p * 3 + 1] * (1 - l) + 250 * l; rgb[p * 3 + 2] = rgb[p * 3 + 2] * (1 - l) + 236 * l; } } }
    return { Wp, Hp, OFF, rgb, Z, face, cls, tid, ht, painted, faceTop, faceFront, ...(faceSide ? { faceSide } : {}), sloped, g: gsl, ...(plate ? { plate, shade: plateSh } : {}) };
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
    return { w: ent.frame.w, h: ent.frame.h, scale: s, painted: ent.flat.painted, ms: performance.now() - t0, cached, x: Math.round(x), y: Math.round(y), org: [ent.frame.box[2], ent.frame.box[0]] };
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
    return { w: img.w, h: img.h, scale: s, painted: ent.flat.painted, ms: performance.now() - t0, cached: true, x: Math.round(x), y: Math.round(y), org: img.org || [ent.frame.box[2], ent.frame.box[0]] };
  };
  /* V8 (PLANO COMUN): the pan (screen px, the same pan `render` takes) that puts a cell of the scene (the hero's feet) at the CENTRE of a panel at a zoom: the scene of the whole window is wider than the panel, zoomed in the view follows the hero.
     Same maths as `render`: the frame is drawn at x = (pw - fw s) / 2 + panX and a point of the painter's buffer (bx, by) lands at x + (bx - org0) s. `frame` (PNT.frame(flat)) is optional: the page passes none and the cached frame of the scene is used. */
  PNT.followPan = function (sc, cell, pw, ph, zoom, frame) {
    frame = frame || entry(sc)[0].frame; const fit = PNT.fit(frame.w, frame.h, pw, ph), s = fit.scale * Math.max(0.1, zoom || 1), [bx, by] = PNT.tilePx(sc, cell[0], cell[1]);
    return { panX: frame.w * s / 2 - (bx - frame.box[2]) * s, panY: frame.h * s / 2 - (by - frame.box[0]) * s, scale: s };
  };
  /* ------------------------------------------------------------------------------------------------------------------------------------------------------------ V4: the guide over the scene */
  const HERO = PNT.HERO = { W: 12, H: 32, EDGE: [30, 20, 10], BODY: [255, 214, 74], HEAD: [236, 190, 150], HEAD_ROWS: 9 };   // the hero billboard (the same sprite as E.s5.depth.HYP: the depth pass has it in its input)
  const GUIDE = PNT.GUIDE = { ROUTE: '#ffecbe', ROUTE_EDGE: 'rgba(20,14,30,0.85)', HIDDEN_ALPHA: 0.5, MARK_R: 4.5, LINE: 1.6 };   // PROV: the colour of the doorway class (PAL 6), a dark edge for contrast
  /* The point of the painter's buffer where a tile's top face has its centre (the hero's feet): the formula of the mock's `toPx` (x * CT + CT / 2, DYT * (y + 0.5) - CELL * h + OFF). */
  PNT.tilePx = function (sc, cx, cy) { return sc.T.ctr(cx, cy, sc.hExp[cy * sc.Wc + cx]); };
  /* The tile (scene cell) under a point of the painter's buffer, or null (the id buffer of the scene: which tile owns each pixel, tops and fronts). */
  PNT.tileAt = function (sc, bx, by) { const { tid, face, Hp, Wp } = sc.paint, x = Math.floor(bx), y = Math.floor(by); if (x < 0 || y < 0 || x >= Wp || y >= Hp) return null; const p = y * Wp + x; if (!face[p]) return null; const i = tid[p]; return [i % sc.Wc, (i / sc.Wc) | 0]; };
  const visibleTop = (sc, cx, cy) => { const [bx, by] = PNT.tilePx(sc, cx, cy), { tid, face, Hp, Wp } = sc.paint, x = Math.round(bx), y = Math.round(by); if (x < 0 || y < 0 || x >= Wp || y >= Hp) return false; const p = y * Wp + x; return face[p] === 1 && tid[p] === cy * sc.Wc + cx; };
  /* V9 FLOW (src/s5/flow.js): the doors of the room graph on the scene. `doors` = `FL.analyse(..).doors` (map tiles: { kind, lead, room, to, x, y }), `org` = [S.ox, S.oy] (map -> window). Only the doors the route does NOT use are marked
     (`false` = another way out of the room, `alt` = another door to a room of the route; `in` / `out` are the route itself, already drawn): each on the floor cell of its tile, `visible` = the top of that cell shows in the id buffer
     (a door behind a wall is drawn faint). Pure: no canvas; the overlay draws what it returns. Colours: one per lead (where the false door goes), PROV. */
  const DOORS = PNT.DOORS = { R: 3.5, COL: { dead: [150, 150, 165], ahead: [255, 176, 32], behind: [64, 160, 255], shortcut: [235, 70, 200], loop: [60, 220, 200], alt: [245, 245, 245] }, EDGE: 'rgba(20,16,12,0.92)', HIDDEN_ALPHA: 0.4 };
  PNT.doorMarks = function (sc, doors, org) {
    const out = [];
    for (const d of doors || []) { if (d.kind !== 'false' && d.kind !== 'alt') continue; const [cx, cy] = sc.toC(d.x - org[0], d.y - org[1]);
      if (!(cx >= 0 && cy >= 0 && cx < sc.Wc && cy < sc.Hc) || !sc.walk[cy * sc.Wc + cx]) continue; out.push({ cx, cy, kind: d.kind, lead: d.lead, room: d.room, to: d.to, visible: visibleTop(sc, cx, cy) }); }
    return out;
  };
  /* Draws the guide over the panel the scene was just drawn in. g = { x, y, s, org } of the render (the frame's top-left on the panel, its scale, the painter-buffer point of its top-left pixel), `shift(bx, by)` = the parallax
     of the depth pass at a buffer point (absent: the flat frame, no shift), `route` (draw the route of the room), `entry` / `exit` (the labels of its ends), `hero` = [cell x, cell y] to draw the sprite (the flat frame only: the depth frame has the hero in its pixels). */
  PNT.overlay = function (cv, sc, g, o) {
    o = o || {}; const ctx = cv.getContext('2d'), dpr = window.devicePixelRatio || 1; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const at = (bx, by) => { const d = g.shift ? g.shift(bx, by) : [0, 0]; return [g.x + (bx - g.org[0] + d[0]) * g.s, g.y + (by - g.org[1] + d[1]) * g.s]; };
    const seg = sc.routeStretch && sc.routeStretch.seg, out = { points: 0, hidden: 0 };
    if (o.route && seg && seg.length) {
      const P = seg.map(([cx, cy]) => { const b = PNT.tilePx(sc, cx, cy), v = visibleTop(sc, cx, cy); return { p: at(b[0], b[1]), v }; }); out.points = P.length; out.hidden = P.filter((q) => !q.v).length;
      const lw = Math.max(1.2, GUIDE.LINE * g.s);
      ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      for (const [col, w] of [[GUIDE.ROUTE_EDGE, lw + 2], [GUIDE.ROUTE, lw]]) { ctx.strokeStyle = col; ctx.lineWidth = w;
        for (let i = 0; i + 1 < P.length; i++) { const hid = !P[i].v || !P[i + 1].v; ctx.globalAlpha = hid ? GUIDE.HIDDEN_ALPHA : 1; ctx.setLineDash(hid ? [3 * g.s, 3 * g.s] : []); ctx.beginPath(); ctx.moveTo(P[i].p[0], P[i].p[1]); ctx.lineTo(P[i + 1].p[0], P[i + 1].p[1]); ctx.stroke(); } }
      ctx.setLineDash([]); ctx.globalAlpha = 1;
      const mark = (q, shape, label) => { const r = GUIDE.MARK_R * Math.max(1, g.s); ctx.fillStyle = GUIDE.ROUTE; ctx.strokeStyle = GUIDE.ROUTE_EDGE; ctx.lineWidth = 2; ctx.beginPath();
        if (shape === 'ring') ctx.arc(q.p[0], q.p[1], r, 0, 2 * Math.PI); else { ctx.moveTo(q.p[0], q.p[1] - r * 1.3); ctx.lineTo(q.p[0] + r, q.p[1]); ctx.lineTo(q.p[0], q.p[1] + r * 1.3); ctx.lineTo(q.p[0] - r, q.p[1]); ctx.closePath(); }
        ctx.stroke(); ctx.fill(); if (label) { ctx.font = '600 11px system-ui, sans-serif'; ctx.fillStyle = '#fff'; ctx.shadowColor = '#000'; ctx.shadowBlur = 3; ctx.fillText(label, q.p[0] + r + 3, q.p[1] - r); ctx.shadowBlur = 0; } };
      mark(P[0], 'ring', o.entry || ''); if (P.length > 1) mark(P[P.length - 1], 'diamond', o.exit || '');
      ctx.restore(); }
    if (o.doors && o.doors.length) { // V9: the doors of the flow (see `doorMarks`): a filled disc in the colour of the lead for a false entrance, a white ring for another door of the route's rooms
      const r = DOORS.R * Math.max(1, g.s); ctx.save(); ctx.lineWidth = 1.6; let n = 0;
      for (const m of o.doors) { const b = PNT.tilePx(sc, m.cx, m.cy), q = at(b[0], b[1]), c = DOORS.COL[m.kind === 'alt' ? 'alt' : m.lead] || DOORS.COL.dead; ctx.globalAlpha = m.visible ? 1 : DOORS.HIDDEN_ALPHA; ctx.strokeStyle = DOORS.EDGE; ctx.beginPath(); ctx.arc(q[0], q[1], r, 0, 2 * Math.PI);
        if (m.kind === 'alt') { ctx.lineWidth = 3; ctx.stroke(); ctx.strokeStyle = `rgb(${c[0]},${c[1]},${c[2]})`; ctx.lineWidth = 1.6; ctx.stroke(); } else { ctx.fillStyle = `rgb(${c[0]},${c[1]},${c[2]})`; ctx.fill(); ctx.stroke(); } n++; }
      ctx.restore(); out.doors = n; }
    if (o.hero && !g.shift) { // the flat frame has no hero: the billboard of the depth input, on top
      const [cx, cy] = o.hero, b = PNT.tilePx(sc, cx, cy), q = at(b[0], b[1]), hs = typeof o.heroScale === 'number' && o.heroScale > 0 ? o.heroScale : 1, hr = Math.round(HERO.HEAD_ROWS * hs), w = HERO.W * hs * g.s, h = HERO.H * hs * g.s, x0 = q[0] - w / 2, y0 = q[1] - h, col = (c) => `rgb(${c[0]},${c[1]},${c[2]})`;
      ctx.save(); ctx.fillStyle = col(HERO.EDGE); ctx.fillRect(x0, y0, w, h); ctx.fillStyle = col(HERO.HEAD); ctx.fillRect(x0 + g.s, y0 + g.s, w - 2 * g.s, hr * g.s - g.s);
      ctx.fillStyle = col(HERO.BODY); ctx.fillRect(x0 + g.s, y0 + hr * g.s, w - 2 * g.s, h - hr * g.s - g.s); ctx.restore(); out.hero = true; }
    return out;
  };
})(window.EVO);
