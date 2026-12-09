/* STAGE 5 (mode 7), 5F maqueta, P5 "VISIBLE DEPTH" (request of [U] 2026-12-09, README of 07-stage5 section 1.33): the A1 pass (src/s5/depth.js, V3) over the FRAME of the example `proto_maqueta_5f_capas`, room by room.
   It is the A1 INPUT of the maqueta, nothing else: the pass itself (the splat, the fills, the fog, the darkening, the AO, the edges, the backlight) is E.s5.depth, unchanged; the scheduler is E.s5.depthview with one more way to be fed.
   It paints NOTHING in 2D (no shell, no new geometry): the pixels of the frame go into the pass as they are. It never writes the maqueta, its layers or its scene (everything is read: the flat of E.s5.maqueta.flat, the arrays of the data, the scenes of K.paint / K.fill).
   WHAT THE PASS GETS (per ROOM R, a window of the frame):
     WINDOW   the box of the pixels of R in the frame of pose 0 + PAD 40 px (P4's window: tools/maqueta_profundidad.js). The room of a pixel is the one of the P3 pack: the label of a floor / stair cell; a wall or cara = the first floor 4-neighbour in the order S N E W
              (-1 if none); a pillar = its own cell if it has a label, else the first ring (4, 8, 16 cells) with a floor, the lowest room found (`rooms`, the same rule as tools/maqueta_capas_pack.js P.salas, copied here because src/ does not read tools/).
     Z        the w of the frame (the Z of the painter's flat, = -T.w of the visible point, exact: the maqueta is one camera, no row c ZH) minus the w of the nearest painted pixel of the window + 84 (A1's Z_NEAR): Z = w - w_min + 84, NaN outside the painted pixels.
              With the HEIGHT GAIN g (P5, PROV): w is linear in (x, y, z) (T.M); g multiplies ONLY the height term: w_g = w - (g - 1) gz z, z read back from the pixel by the 3 x 3 inverse (u, v, w) -> (x, y, z). g = 1 is the exact w (the default).
     RGB, IDS, NORMALS  the colours of the flat (floored as A1 does), the id of the class (floor 1, stair 3, wall 5, pillar 8, the structural pit = floor 1), the normal of the face buffer (top (0, 0, 1), south (0, -1, 0), east / west (+-1, 0, 0)).
     THE HERO  a billboard of 12 x 32 px (A1's) with its feet on the centre of the walkable floor / stair cell of the room NEAREST to the centroid of the walkable cells of the room (ties: the smaller cell id): the PRIMARY hero plane of P4 (tools/maqueta_profundidad.js heroPlane).
              It is the PIVOT of the pose (the plane that stays still), not a character. A room with no walkable cell falls back to the CONTROL (the median w of every floor cell) and has no billboard.
   `fill` (default true) takes the frame the panel shows (the holes filled from the 3D and the structural pit, K.fill); fill: false takes the union of the layers WITHOUT the fill (the frame of the P3 / P4 packs: the silhouette P4 measures the holes against). */
(function (E0) {
  const E = E0.s5; if (!E || !E.maqueta || !E.maqueta.capas || !E.depth) throw new Error('src/s5/maqueta_depth.js must be loaded after src/s5/maqueta_capas.js and src/s5/depth.js');
  const MQ = E.maqueta, DEP = E.depth, MD = MQ.depthin = {};
  const HYP = MD.HYP = { PAD: DEP.HYP.PAD, Z_NEAR: DEP.HYP.Z_NEAR, GAIN_MIN: 1, GAIN_MAX: 4.3, GAIN: 1, K: 3, KS: [2, 3, 4], ROOM_DEFAULT: 20, HERO_W: DEP.HYP.HERO_W, HERO_H: DEP.HYP.HERO_H };
  const fr = Math.fround, rhe = (v) => { const r = Math.round(v); return (Math.abs(v % 1) === 0.5 && (r & 1)) ? r - 1 : r; };
  // classes of the flat (cls) -> the ids of A1: 1 / 2 floor, 3 stair, 4 wall, 5 pillar, 7 the structural pit (a floor)
  const ID_OF_CLS = { 1: 1, 2: 1, 3: 3, 4: 5, 5: 8, 6: 6, 7: 1 };
  const clampGain = (g) => (typeof g === 'number' && Number.isFinite(g) ? Math.min(HYP.GAIN_MAX, Math.max(HYP.GAIN_MIN, g)) : HYP.GAIN);

  /* ------------------------------------------------------------------------------------------------------------------------------ the room of a cell / a wall / a pillar (the rule of the P3 pack) */
  const ORDER4 = [[0, 1], [0, -1], [1, 0], [-1, 0]];   // S N E W
  const sala = (clase, lab, Wc, Hc) => {
    const floor = (x, y) => x >= 0 && y >= 0 && x < Wc && y < Hc && (clase[y * Wc + x] === 1 || clase[y * Wc + x] === 2) && lab[y * Wc + x] >= 0, labAt = (x, y) => lab[y * Wc + x];
    const wall = (i) => { const x = i % Wc, y = (i - x) / Wc; for (const [dx, dy] of ORDER4) if (floor(x + dx, y + dy)) return labAt(x + dx, y + dy); return -1; };
    const steps = [ORDER4.map((q) => q.slice()), [], []]; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (dx || dy) steps[1].push([dx, dy]); for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (Math.max(Math.abs(dx), Math.abs(dy)) === 2) steps[2].push([dx, dy]);
    const pillar = (cx, cy) => { const x = Math.floor(cx), y = Math.floor(cy); if (x >= 0 && y >= 0 && x < Wc && y < Hc && lab[y * Wc + x] >= 0) return lab[y * Wc + x];
      for (const cells of steps) { const found = [...new Set(cells.filter(([dx, dy]) => floor(x + dx, y + dy)).map(([dx, dy]) => labAt(x + dx, y + dy)))].sort((p, q) => p - q); if (found.length) return found[0]; } return -1; };
    return { floor, wall, pillar };
  };
  MD.sala = sala;

  /* ------------------------------------------------------------------------------------------------------------------------------ the context of a frame */
  /* MD.create(d, et, C, scU, scF): d = the maqueta data, et = the labels, C = the converted layers (K.convert), scU = K.paint(C) (the union of the layers, no fill), scF = K.fill(C, scU).scene (the frame the panel shows; may be scU itself).
     Reads everything, writes nothing (the only state is the cache of the window of each room). */
  MD.create = function (d, et, C, scU, scF) {
    const T = scU.T, { Wc, Hc } = d, N = Wc * Hc, clase = d.a.clase, lab = et.lab, SA = sala(clase, lab, Wc, Hc), fU = MQ.flat(scU), Wp = fU.Wp, Hp = fU.Hp, n = Wp * Hp;
    // the room of every painted pixel of the union (-2 not painted, -1 painted without a room)
    const proom = new Int16Array(n).fill(-2), pillarRoom = scU.pillars.map((q) => SA.pillar(q.cx, q.cy));
    for (let p = 0; p < n; p++) { if (!fU.face[p]) continue; const pid = fU.pid ? fU.pid[p] : 0; if (pid > 0) { proom[p] = pillarRoom[pid - 1]; continue; } const i = fU.tid[p]; proom[p] = i < 0 ? -1 : (clase[i] === 1 || clase[i] === 2) ? lab[i] : (clase[i] === 3 || clase[i] === 4) ? SA.wall(i) : -1; }
    const bb = new Map(); for (let p = 0; p < n; p++) { const r = proom[p]; if (r < 0) continue; const y = (p / Wp) | 0, x = p - y * Wp; let b = bb.get(r); if (!b) { b = { room: r, x0: x, x1: x, y0: y, y1: y, px: 0 }; bb.set(r, b); } if (x < b.x0) b.x0 = x; if (x > b.x1) b.x1 = x; if (y < b.y0) b.y0 = y; if (y > b.y1) b.y1 = y; b.px++; }
    const rooms = [...bb.values()].sort((a, b) => a.room - b.room);
    // the walkable floor / stair cells (piso then escaleras, as the pack lists them): the hero plane and the control
    const walk = []; for (const k of [1, 2]) for (let i = 0; i < N; i++) if (clase[i] === k && d.a.caminable[i] && lab[i] >= 0) { const x = i % Wc, y = (i - x) / Wc; walk.push({ i, x, y, room: lab[i], h: scU.HT[i] }); }
    const floorW = [], floorH = []; for (let i = 0; i < N; i++) if (clase[i] === 1 && !Number.isNaN(scU.HT[i])) { const x = i % Wc, y = (i - x) / Wc; floorW.push(-T.w(x + 0.5, y + 0.5, scU.HT[i])); floorH.push(scU.HT[i]); }   // the floor cells: the median of their w is the CONTROL Zh of P4
    return { d, et, C, scU, scF: scF || scU, T, Wc, Hc, Wp, Hp, proom, rooms, byRoom: bb, walk, floorW, floorH, flatU: fU, flatF: MQ.flat(scF || scU), gz: T.M[2][2] };
  };

  /* the control plane (P4's CONTROL Zh): the median w of every floor cell, with the height gain g on each cell's own height */
  MD.control = function (cx, g) { const a = Float64Array.from(cx.floorW, (w, k) => w - (g - 1) * cx.gz * cx.floorH[k]).sort(), m = a.length >> 1; return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; };

  /* the hero plane of a room (P4's heroPlane): the walkable cell nearest to the centroid of the room's walkable cells (ties: the smaller id); { cell, w } with the w of the CENTRE of its top; null cell = no walkable cell */
  MD.hero = function (cx, room) {
    const cells = cx.walk.filter((q) => q.room === room); if (!cells.length) return { cell: null, w: null };
    const mx = cells.reduce((a, q) => a + q.x, 0) / cells.length, my = cells.reduce((a, q) => a + q.y, 0) / cells.length; let best = Infinity, hero = null;
    for (const q of cells) { const dd = (q.x - mx) ** 2 + (q.y - my) ** 2; if (dd < best || (dd === best && q.i < hero.i)) { best = dd; hero = q; } }
    return { cell: hero, w: -cx.T.w(hero.x + 0.5, hero.y + 0.5, hero.h) };
  };

  /* the window of a room: { x0, y0, W, H } in the buffer of the frame (P4: the box of the room's pixels + PAD, clipped to the frame, inclusive) */
  MD.window = function (cx, room) {
    const b = cx.byRoom.get(room); if (!b) return null; const P = HYP.PAD, x0 = Math.max(0, b.x0 - P), x1 = Math.min(cx.Wp - 1, b.x1 + P), y0 = Math.max(0, b.y0 - P), y1 = Math.min(cx.Hp - 1, b.y1 + P);
    return { x0, y0, W: x1 - x0 + 1, H: y1 - y0 + 1, room, silhouettePx: b.px };
  };

  /* the w of the pixel (r, c) of the frame `fl` with the height gain g: w = fl.Z (= -T.w of the visible point); the point (x, y, z) is read back from (u, v, w_T = -w) by the 3 x 3 inverse of T and g scales only its height term */
  MD.wGain = function (cx, p, fl, g) {
    const w = fl.Z[p]; if (g === 1) return w; const T = cx.T, Wp = cx.Wp, r = (p / Wp) | 0, c = p - r * Wp, q = T.inv(c + 0.5, r + 0.5, -w); return w - (g - 1) * cx.gz * q[2];
  };

  /* MD.input(cx, room, o): the A1 input of the room's window. o = { gain (1), fill (true), hero (true) }. Same fields as E.s5.depth.input (+ info): { H, W, rgb, prof, nrm, ids, heroFeet, Zh, zNear, heroTile, heroVisible, box: [y0, y1, x0, x1], routeIndex, heroOwn, ht, maq } */
  MD.input = function (cx, room, o) {
    o = o || {}; const g = clampGain(o.gain), win = MD.window(cx, room); if (!win) throw new Error('E.s5.maqueta.depthin.input: room ' + room + ' has no painted pixel');
    const fl = o.fill === false ? cx.flatU : cx.flatF, T = cx.T, Wp = cx.Wp, { x0, y0, W, H } = win, m = W * H, face = fl.face, cls = fl.cls, east = cx.scU.sideDir === -1 ? -1 : 1;
    const prof = new Float32Array(m).fill(NaN), ids = new Uint8Array(m), nrm = new Float32Array(m * 3), rgb = new Float32Array(m * 3), wv = new Float64Array(m).fill(NaN); let wmin = Infinity;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const p = (y + y0) * Wp + x + x0, q = y * W + x; if (!face[p]) { rgb[q * 3] = DEP.HYP.BG[0]; rgb[q * 3 + 1] = DEP.HYP.BG[1]; rgb[q * 3 + 2] = DEP.HYP.BG[2]; continue; }
      const w = MD.wGain(cx, p, fl, g); wv[q] = w; if (w < wmin) wmin = w; ids[q] = ID_OF_CLS[cls[p]] || 1;
      const f = face[p]; if (f === 2) nrm[q * 3 + 1] = -1; else if (f === 3) nrm[q * 3] = east; else nrm[q * 3 + 2] = 1;   // the top and the pit plane (face 4) face up
      rgb[q * 3] = Math.floor(fl.rgb[p * 3]); rgb[q * 3 + 1] = Math.floor(fl.rgb[p * 3 + 1]); rgb[q * 3 + 2] = Math.floor(fl.rgb[p * 3 + 2]); }
    for (let q = 0; q < m; q++) if (ids[q]) prof[q] = wv[q] - wmin + HYP.Z_NEAR;
    // the hero: the pivot (the primary hero plane of P4); no billboard when the room has no walkable cell, and the pivot is then the control plane
    const hp = MD.hero(cx, room), hasHero = !!hp.cell && o.hero !== false; let Zh, heroFeet = [0, 0], heroTile = null, heroVisible = 0;
    if (hp.cell) { const c = hp.cell, hz = c.h, wh = hp.w - (g - 1) * cx.gz * hz; Zh = fr(wh - wmin + HYP.Z_NEAR); heroTile = [c.x, c.y];
      const hf = T.ctr(c.x, c.y, hz); heroFeet = [hf[0] - x0, hf[1] - y0];
      if (hasHero) { const HW = HYP.HERO_W, HH = HYP.HERO_H, HR = DEP.HYP.HERO_HEAD_ROWS, X0 = rhe(heroFeet[0] - HW / 2), X1 = rhe(heroFeet[0] + HW / 2), Y0 = rhe(heroFeet[1] - HH), Y1 = rhe(heroFeet[1]), HN = [0, -0.95, 0.31];
        for (let y = Y0; y < Y1; y++) for (let x = X0; x < X1; x++) if (y >= 0 && y < H && x >= 0 && x < W) { const q = y * W + x; if (Number.isNaN(prof[q]) || Zh < prof[q]) { heroVisible++;
          const edge = y === Y0 || y === Y1 - 1 || x === X0 || x === X1 - 1, col = edge ? DEP.HYP.HERO_EDGE : (y >= Y0 + HR ? DEP.HYP.HERO_BODY : DEP.HYP.HERO_HEAD);
          rgb[q * 3] = col[0]; rgb[q * 3 + 1] = col[1]; rgb[q * 3 + 2] = col[2]; prof[q] = Zh; ids[q] = 7; nrm[q * 3] = HN[0]; nrm[q * 3 + 1] = HN[1]; nrm[q * 3 + 2] = HN[2]; } } }
    } else Zh = fr(MD.control(cx, g) - wmin + HYP.Z_NEAR);   // no walkable cell: the control plane
    for (let q = 0; q < m; q++) if (!ids[q]) { rgb[q * 3] = DEP.HYP.BG[0]; rgb[q * 3 + 1] = DEP.HYP.BG[1]; rgb[q * 3 + 2] = DEP.HYP.BG[2]; }
    return { H, W, rgb, prof, nrm, ids, heroFeet, Zh, zNear: HYP.Z_NEAR, heroTile, heroVisible, box: [y0, y0 + H, x0, x0 + W], routeIndex: -1, heroOwn: true, ht: null,
      maq: { room, gain: g, fill: o.fill !== false, wmin, hero: hp.cell ? { cell: [hp.cell.x, hp.cell.y], w: hp.w } : null, window: [x0, y0, W, H], silhouettePx: win.silhouettePx } };
  };

  /* the flat window the panel shows while the pass of a pose is being computed (and the "nofx" crop): the same crop as the pass (the window minus CROP px on every side), the pixels of the input */
  MD.flatCrop = function (inp) {
    const C = DEP.HYP.CROP, { W, H, rgb } = inp, w2 = W - 2 * C, h2 = H - 2 * C, rgba = new Uint8ClampedArray(w2 * h2 * 4);
    for (let y = 0; y < h2; y++) for (let x = 0; x < w2; x++) { const i = (y + C) * W + x + C, o = (y * w2 + x) * 4; rgba[o] = rgb[i * 3]; rgba[o + 1] = rgb[i * 3 + 1]; rgba[o + 2] = rgb[i * 3 + 2]; rgba[o + 3] = 255; }
    return { w: w2, h: h2, rgba, org: [inp.box[2] + C, inp.box[0] + C] };
  };

  /* P5b "FLOOR STILL": the structure pixels the relief projection (E.s5.project, V17b) moves, for the frame the panel shows. The projection itself is E.s5.project, unchanged (the DAC route is byte for byte); this builds what its `prepare` builds for a DAC scene.
       The maqueta is ONE camera of the same table as the DAC (E.s5.xform row `fondo`, 71 degrees, ps = 1: a cell is a tile of 8 px, so h in cells and q in tiles are the units the law uses), so for the tiles (walls, cliff faces, caras) `PR.prepare` runs as it is
       on the scene of the frame (scF) and its flat (flatF): the height of a face pixel is the painter's fraction `ht` of the drop to the tile in front / beside, the foot position q is read back from the camera inverse (measured against T.inv: <= 0.06 cell).
       WHAT `prepare` CANNOT DO FOR THE MAQUETA, and this does: (1) the PILLARS (their pixels carry no `ht`, and `tid` is the tile under the footprint): h = z - z_base and q = (x, y) read back from the pixel by the 3 x 3 inverse of the camera (u, v, w = -Z) -> (x, y, z), exact up to float32 Z;
       (2) the pixels the fill ADDED to the frame (K.fill: the structural pit, face 4, and the few cara pixels) have no height: they are not structure (h = 0, they never move and are never covered by the fill of a lean). Nothing is invented: a pixel without a height is a floor.
     Returns the object of `prepare` (+ `maq: { pillarPx, pitPx, filledPx }`); a room without a hero tile returns n = 0 (no pivot, the layer is the static frame). */
  MD.projSrc = function (cx, room, inp, base) {
    const PR = E.project; if (!PR) throw new Error('E.s5.maqueta.depthin.projSrc: src/s5/project.js is not loaded');
    const fl = cx.flatF, fU = cx.flatU, sc = cx.scF, T = cx.T, Wp = fl.Wp, { w, h: fh, org } = base, CROP = DEP.HYP.CROP, n0 = fl.face.length;
    if (!inp.heroTile) { const e = PR.prepare(sc, { ...fl, face: new Uint8Array(n0) }, base, { inp: { ...inp, heroTile: [0, 0] } }); return { ...e, n: 0, maq: { pillarPx: 0, pitPx: 0, filledPx: 0 } }; }
    const face2 = Uint8Array.from(fl.face); let pit = 0, filled = 0;
    for (let p = 0; p < n0; p++) { if (!face2[p]) continue; if (fl.pid[p]) face2[p] = 0; else if (!fU.face[p]) { if (fl.face[p] === 4) pit++; else filled++; face2[p] = 0; } }   // the pillars are added below; the pixels the fill added have no height
    const e = PR.prepare(sc, { ...fl, face: face2 }, base, { inp }), pil = sc.pillars, fx = [], fy = [], qx = [], qy = [], hs = [], kd = [];
    for (let y = 0; y < fh; y++) for (let x = 0; x < w; x++) { const bp = (y + org[1]) * Wp + x + org[0], pid = fl.pid[bp]; if (!pid || !fl.face[bp] || pid > pil.length) continue; if (inp.ids[(y + CROP) * inp.W + x + CROP] === 7) continue;
      const q = pil[pid - 1], v = T.inv(x + org[0] + 0.5, y + org[1] + 0.5, -fl.Z[bp]), z = Math.min(q.top, Math.max(q.z_base, v[2])), hh = z - q.z_base; if (!(hh > 1e-6)) continue;
      fx.push(x); fy.push(y); qx.push(v[0]); qy.push(v[1]); hs.push(hh); kd.push(fl.face[bp] === 1 ? 1 : fl.face[bp] === 2 ? 2 : 3); }
    const m = fx.length, n = e.n + m, cat = (A, B, C) => { const o = new C(n); o.set(A, 0); o.set(B, e.n); return o; };
    const FX = cat(e.fx, Int32Array.from(fx), Int32Array), FY = cat(e.fy, Int32Array.from(fy), Int32Array), QX = cat(e.qx, Float32Array.from(qx), Float32Array), QY = cat(e.qy, Float32Array.from(qy), Float32Array), H = cat(e.h, Float32Array.from(hs), Float32Array), KD = cat(e.kind, Uint8Array.from(kd), Uint8Array);
    const ord = new Uint32Array(n); for (let i = 0; i < n; i++) ord[i] = i; ord.sort((a, b) => H[a] - H[b] || a - b);
    const str = e.str; for (let i = e.n; i < n; i++) str[FY[i] * w + FX[i]] = 1;
    const kinds = { cap: e.kinds.cap, front: e.kinds.front, side: e.kinds.side, rail: e.kinds.rail }; for (const k of kd) { if (k === 1) kinds.cap++; else if (k === 2) kinds.front++; else kinds.side++; }
    return { n, fx: FX, fy: FY, qx: QX, qy: QY, h: H, kind: KD, ord, str, prot: e.prot, kinds, hero: e.hero, maq: { pillarPx: m, pitPx: pit, filledPx: filled } };
  };

  /* what a terrace jump of `h` cells moves at a pose: the shift in px of a point of w-height h above the pivot, A1's law m = -Kc (1 / Z - 1 / Zh) with Z = Z0 + dZ (dZ = h gz g): the figure the request asks for (P4 gives 1.36 and 5.8 px at pose 1.5, Z0 = 100) */
  MD.jumpShift = function (T, h, g, pose, Z0, Kc) { const dz = Math.abs(T.w(0, 0, h) - T.w(0, 0, 0)) * g, u = (z) => 1 / z; return Math.abs(-Kc * (u(Z0 + dz) - u(Z0))) * Math.abs(pose); };

  /* the height gain that makes the exact w of the maqueta answer to a height like the DAC pass does (row c, ZH 3.0): the dZ of a height h is h sin71 ZH in the pass and h |gz| in the maqueta's camera, so g = sin71 ZH / |gz| = 3 sqrt(2) = 4.2426 (README of 07-stage5 section 1.31 4.1: +324.26 %) */
  MD.dacGain = function (T) { const A = 71 * Math.PI / 180; return Math.sin(A) * 3.0 / Math.abs(T.w(0, 0, 1) - T.w(0, 0, 0)); };

  /* the window drawn on the panel (zoom and pan of Cam 9): img = { w, h, rgba, org } (the pass or the flat crop); the scale fits the WINDOW to the panel, so a room fills it at zoom 1 */
  const offs = new WeakMap();
  MD.render = function (cv, img, view, o) {
    const t0 = performance.now(); view = view || {}; o = o || {}; const dpr = window.devicePixelRatio || 1, pw = cv.clientWidth, ph = cv.clientHeight;
    if (cv.width !== (pw * dpr | 0) || cv.height !== (ph * dpr | 0)) { cv.width = pw * dpr; cv.height = ph * dpr; }
    const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); const bg = ctx.createLinearGradient(0, 0, 0, ph); bg.addColorStop(0, '#2a2540'); bg.addColorStop(1, '#171424'); ctx.fillStyle = bg; ctx.fillRect(0, 0, pw, ph);
    let off = offs.get(img); if (!off) { off = document.createElement('canvas'); off.width = img.w; off.height = img.h; off.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(img.rgba.buffer, img.rgba.byteOffset, img.w * img.h * 4), img.w, img.h), 0, 0); offs.set(img, off); }
    const fit = E.paint.fit(img.w, img.h, pw, ph), z = Math.max(0.1, view.zoom || 1), s = fit.scale * z, x = (pw - img.w * s) / 2 + (view.panX || 0), y = (ph - img.h * s) / 2 + (view.panY || 0);
    ctx.imageSmoothingEnabled = false; ctx.drawImage(off, Math.round(x), Math.round(y), Math.round(img.w * s), Math.round(img.h * s));
    return { w: img.w, h: img.h, scale: s, ms: performance.now() - t0, x: Math.round(x), y: Math.round(y), org: img.org };
  };
})(window.EVO);
