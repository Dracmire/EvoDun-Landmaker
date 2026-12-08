/* STAGE 5 (mode 7), "PROTO MAQUETA 5F": the 5F maqueta (data of docs/crystallizers/07-stage5/proto_maqueta_5f/, packed bit for bit by tools/derive_maqueta5f.py into data/proto_maqueta_5f.json)
   drawn by the SAME flat paint as the DAC3 rooms (E.s5.paint.flat / PAL / frame), as one more example of mode 7. It is NOT a DAC3 room: there is no E.s3.shape, no E.s5.scene.build over an S, no hero, route or room chain,
   no talud / plates / relief / stair fit / flow / depth pass. The data is the maqueta's own plan: 247 rows x 182 columns, one cell per tile (ps = 1, 8 px), yaw 0 (x = column, y = row, the camera at the south).
   What this file does (everything else is E.s5.scene / E.s5.paint / E.s5.xform, unchanged):
     1. `load(pack)`      decodes the 8 matrices (zlib + base64, the ORIGINAL dtypes) and gives the typed arrays + the raw bytes (the test compares their md5 with the npz).
     2. `classes(d, o)`  the maqueta's classes -> the painter's classes (PAL 1 low floor, 2 high floor, 3 stair, 4 wall, 5 pillar, 6 door) and the heights of every cell (HT = the top, BASE = the foot, NaN = void).
     3. `build(d, o)`    the tile painter: the id buffer (tid / face / area) of the rows c (rectangles) and fondo / piso (polygons) with the SAME fill rules, tile order and face rules as `E.s5.scene.build` (checked against it
                         in tools/test_maqueta5f.js: byte for byte on the same heights), and the scene-like object that `E.s5.paint.flat` reads (CL, HT, BASE, ter, T, paint.{tid, face, area, OFF, Hp, Wp, seq}, visibility...).
     4. `flat(sc)`       E.s5.paint.flat + THE PILLARS of the maqueta (the minimal primitive of the request, section 4.2): the v4.6 pillars are 6 x 6 cells on top and 3.086 x 3.086 at the foot, at CONTINUOUS positions
                         (half cells), so they do not fit the tile grid of the painter: each one is drawn as polygons (cap + south / east shaft bands with the quadratic flare of E.s5.scene.TALUD) over the flat buffer,
                         in painter order (a pixel is covered only if the tile that painted it comes before the pillar's last tile: `seq`), with the colours of E.s5.paint for class 5. Nothing else is drawn.
   CONSTANTS: the heights come from the data; WALL_H / PILLAR_H / RAIL_H / HERO_CELLS and the flare are read from E.s5.scene.HYP / TALUD (not copied); FRONT_TOP 0.92 / FRONT_FOOT 0.30 of paint.js are not exported, they are repeated below and
   checked by the test against a class-5 tile painted by `E.s5.paint.flat`. */
(function (E0) {
  const E = E0.s5; if (!E || !E.scene || !E.paint || !E.xform) throw new Error('src/s5/maqueta.js must be loaded after src/s5/scene.js and src/s5/paint.js');
  const M = E.maqueta = {};
  const SC = E.scene, HYP = SC.HYP, PNT = E.paint;
  const FRONT_TOP = 0.92, FRONT_FOOT = 0.30;   // paint.js (not exported): the tone of a front face from its top (0.92) to its foot (0.30)
  const pyRound = (x) => { const f = Math.floor(x), d = x - f; return d < 0.5 ? f : d > 0.5 ? f + 1 : (f % 2 === 0 ? f : f + 1); };   // half to even, as scene.js
  M.PS = 1;                                             // cells per tile of the plan: the maqueta is one cell per tile (8 px)
  M.CLASS = { VOID: 0, FLOOR: 1, STAIR: 2, WALL: 3, CARA: 4 };   // the classes of the maqueta (`clase`)
  M.CARA_MODES = ['muro', 'rampa', 'omitir'];
  M.CARA_DEFAULT = 'muro';                              // decided by looking, see the README of 07-stage5 ("Proto maqueta 5F")

  /* ------------------------------------------------------------------------------------------------------------------------------ 1. load */
  const inflate = async (b64) => {
    const bin = typeof atob === 'function' ? atob(b64) : Buffer.from(b64, 'base64').toString('binary'), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    const ds = new DecompressionStream('deflate'), w = ds.writable.getWriter(); const feed = (async () => { await w.write(u); await w.close(); })();
    const [, out] = await Promise.all([feed, new Response(ds.readable).arrayBuffer()]); return new Uint8Array(out); };
  const widen = (raw, dt) => {   // the raw bytes of the npz array -> a JS typed array (int64 -> Number: the values are small ids / flags)
    const buf = raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength);
    switch (dt) {
      case '|u1': case '|b1': return new Uint8Array(buf);
      case '<f4': return new Float32Array(buf);
      case '<f8': return new Float64Array(buf);
      case '<i8': { const dv = new DataView(buf), n = buf.byteLength / 8, o = new Int32Array(n); for (let i = 0; i < n; i++) o[i] = Number(dv.getBigInt64(i * 8, true)); return o; }
      default: throw new Error('E.s5.maqueta.load: dtype ' + dt + ' not handled'); } };
  M.load = async function (pack) {
    if (!pack || pack.format !== 'evodun-maqueta/0.1') throw new Error('E.s5.maqueta.load: not an evodun-maqueta/0.1 pack');
    const raw = {}, a = {}; for (const k of Object.keys(pack.matrices)) { const m = pack.matrices[k]; raw[k] = await inflate(m.zb64); a[k] = widen(raw[k], m.dtype); }
    const [Hc, Wc] = pack.shape;
    return { id: pack.id, label: pack.label, Hc, Wc, a, raw, pack, pilares: pack.pilares.map((p) => ({ ...p })), muro_alto: pack.muro_alto, baranda_alto: pack.baranda_alto, H: pack.unidad_H_celdas, celda_px: pack.celda_px, origen: pack.origen_xy }; };

  /* ------------------------------------------------------------------------------------------------------------------------------ 2. classes */
  /* The maqueta's classes -> the painter's. DECIDED BY THE DATA (README, "Proto maqueta 5F"):
       floor (1)  -> PAL 1 (low floor) when its height is below -0.75 (the maqueta's lowest level, -1.5), else PAL 2 (high floor); `ter` 1 / 2 / 3 by height (< -0.75, < 3, >= 3: only the existing tone step of E.s5.paint, nothing new)
       stair (2)  -> PAL 3, at its own height (a column per tile, as the stairs of the DAC rooms)
       wall (3)   -> PAL 4: top = altura, foot = soporte
       cara (4)   -> o.cara: 'muro' (PAL 4, wall: the maqueta's own vertical face, a column per row stepping down 1 cell, its foot one cell below its top) | 'rampa' (PAL 3, the light stair tone) | 'omitir' (nothing: void)
       void (0)   -> nothing (NaN). `caminable`, `nivel`, `own`, `face`, `rails` are not painted (kept in the data). */
  M.classes = function (d, o) {
    o = o || {}; const cara = M.CARA_MODES.includes(o.cara) ? o.cara : M.CARA_DEFAULT, { Wc, Hc } = d, N = Wc * Hc, { clase, altura, soporte } = d.a;
    const CL = new Uint8Array(N), HT = new Float32Array(N).fill(NaN), BASE = new Float32Array(N).fill(NaN), ter = new Uint8Array(N), count = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
    for (let i = 0; i < N; i++) { const k = clase[i]; if (k === 0) continue; const h = altura[i];
      if (k === 1) { CL[i] = h < -0.75 ? 1 : 2; ter[i] = h < -0.75 ? 1 : h < 3 ? 2 : 3; HT[i] = h; BASE[i] = h; }
      else if (k === 2) { CL[i] = 3; HT[i] = h; BASE[i] = h; ter[i] = 2; }
      else if (k === 3) { CL[i] = 4; HT[i] = h; BASE[i] = soporte[i]; }
      else if (k === 4) { if (cara === 'omitir') continue; CL[i] = cara === 'muro' ? 4 : 3; HT[i] = h; BASE[i] = h - 1; }
      count[CL[i]]++; }
    return { CL, HT, BASE, ter, count, cara }; };

  /* ------------------------------------------------------------------------------------------------------------------------------ 3. the tile painter */
  /* o = { conv: 'c' | 'fondo' | 'piso' (default 'fondo'), cara, pillars (default true) }. The id buffer follows E.s5.scene.build: the row c with rectangles (colOf / rowOf, pyRound), the rows fondo / piso with polygons (SC.polyRows),
     tiles back to front along T0.order, the top first and then the faces the camera sees (south, east; the lower first), the drop of a face = the height of the tile in front, or, at the border of the void, one of its own class
     (wall: its foot; pillar tile: its foot; floor: 2 cells), exactly the `edgeBelow` of the scene. */
  M.build = function (d, o) {
    o = o || {}; const cl = M.classes(d, o), sc = M.paint(cl, d.Wc, d.Hc, { conv: o.conv, ps: M.PS }, o.pillars === false ? [] : M.pillars(d));
    return { ...sc, id: d.id, data: d, caraMode: cl.cara, classCount: cl.count, walk: d.a.caminable, walkableTiles: d.a.caminable.reduce((a, b) => a + b, 0) }; };
  /* the tile painter itself, on class / height arrays (the maqueta's through `classes`, or the ones of a DAC scene in the parity test): o = { conv, ps }, pil = the pillars to overlay (see `pillars`) */
  M.paint = function (cl, Wc, Hc, o, pil) {
    const CONV = o.conv == null ? 'fondo' : o.conv, ps = o.ps == null ? M.PS : o.ps, NEWROW = CONV !== 'c', N = Wc * Hc, { CL, HT, BASE, ter } = cl;
    let hmax = -Infinity, hmin = Infinity; for (let i = 0; i < N; i++) { if (!Number.isNaN(HT[i])) { if (HT[i] > hmax) hmax = HT[i]; if (HT[i] < hmin) hmin = HT[i]; } if (!Number.isNaN(BASE[i]) && BASE[i] < hmin) hmin = BASE[i]; }
    for (const q of pil) { if (q.top > hmax) hmax = q.top; if (q.z_base < hmin) hmin = q.z_base; }
    const T0 = E.xform.make(CONV, { ps }), { OFF, OX, Hp, Wp } = T0.frame(Wc, Hc, hmax, HYP.HERO_CELLS, hmin - HYP.WALL_H - 2);
    const tid = new Int32Array(Hp * Wp).fill(-1), face = new Uint8Array(Hp * Wp), seq = new Int32Array(Hp * Wp).fill(-1), area = new Int32Array(N);
    const TP = E.xform.make(CONV, { ps, ox: OX, oy: OFF, zGain: 1 }), rowOf = (y, hh) => TP.v(0, y, hh), colOf = (x) => pyRound(TP.u(x, 0, 0));
    let cur = 0;   // the painter's sequence number of the tile being painted (the pillar overlay reads it)
    const fillRect = (r0, r1, a, b, id, f) => { for (let r = Math.max(0, r0); r < Math.min(Hp, r1); r++) for (let c = Math.max(0, a); c < Math.min(Wp, b); c++) { const p = r * Wp + c; tid[p] = id; face[p] = f; seq[p] = cur; } };
    const polyFill = (pts, id, f) => SC.polyRows(pts, Hp, Wp, (r, c) => { const p = r * Wp + c; tid[p] = id; face[p] = f; seq[p] = cur; });
    const drop = (c, hh, bi) => c === 4 ? BASE[bi] : (c === 5 ? (!Number.isNaN(BASE[bi]) ? BASE[bi] : hh - HYP.PILLAR_H) : hh - 2.0);
    const edge = (i, hh, c, nb) => Number.isNaN(nb) ? (c === 4 ? BASE[i] : hh - (c === 5 ? HYP.PILLAR_H : 2.0)) : nb;   // = E.s5.scene `edgeBelow` / the `hs` of the row c
    const order = NEWROW ? T0.order : { x: 1, y: 1 };
    const visS = NEWROW ? T0.vis(0, 1) : true, visE = NEWROW ? (T0.vis(1, 0) || T0.vis(-1, 0)) : false, WESTF = NEWROW && !T0.vis(1, 0) && T0.vis(-1, 0), P = (a, b, z) => TP.fwd(a, b, z);
    const keyOf = (x, y) => (order.y > 0 ? y : Hc - 1 - y) * Wc + (order.x > 0 ? x : Wc - 1 - x);   // the painter's sequence number of tile (x, y)
    if (NEWROW) {
      for (let yy = 0; yy < Hc; yy++) { const y = order.y > 0 ? yy : Hc - 1 - yy; for (let xx = 0; xx < Wc; xx++) { const x = order.x > 0 ? xx : Wc - 1 - xx, i = y * Wc + x, hh = HT[i]; if (Number.isNaN(hh)) continue; const c = CL[i]; cur = yy * Wc + xx;
        const hs = edge(i, hh, c, y + 1 < Hc ? HT[i + Wc] : NaN), he = edge(i, hh, c, WESTF ? (x > 0 ? HT[i - 1] : NaN) : (x + 1 < Wc ? HT[i + 1] : NaN));
        area[i] = polyFill([P(x, y, hh), P(x + 1, y, hh), P(x + 1, y + 1, hh), P(x, y + 1, hh)], i, 1);
        const east = () => { if (visE && he < hh - 1e-6) { const xe = WESTF ? x : x + 1; polyFill([P(xe, y, hh), P(xe, y + 1, hh), P(xe, y + 1, he), P(xe, y, he)], i, 3); } },
          south = () => { if (visS && hs < hh - 1e-6) polyFill([P(x, y + 1, hh), P(x + 1, y + 1, hh), P(x + 1, y + 1, hs), P(x, y + 1, hs)], i, 2); };
        if (he < hs) { east(); south(); } else { south(); east(); } } }
    } else {
      for (let y = 0; y < Hc; y++) for (let x = 0; x < Wc; x++) { const i = y * Wc + x, hh = HT[i]; if (Number.isNaN(hh)) continue; const c = CL[i]; cur = i;
        const sx0 = colOf(x), sx1 = colOf(x + 1), r0 = pyRound(rowOf(y, hh)), r1 = pyRound(rowOf(y + 1, hh)), hs = edge(i, hh, c, y + 1 < Hc ? HT[i + Wc] : NaN);
        fillRect(r0, r1, sx0, sx1, i, 1); area[i] = (r1 - r0) * (sx1 - sx0);
        if (hs < hh - 1e-6) fillRect(r1, pyRound(rowOf(y + 1, hs)), sx0, sx1, i, 2); } }
    // the pillars: the last tile of the footprint in painter order = the one with the largest sequence number among the tiles the cap covers
    for (const q of pil) { let best = -1; const x0 = Math.floor(q.cx - q.hw + 1e-9), x1 = Math.ceil(q.cx + q.hw - 1e-9) - 1, y0 = Math.floor(q.cy - q.hw + 1e-9), y1 = Math.ceil(q.cy + q.hw - 1e-9) - 1;
      for (let y = Math.max(0, y0); y <= Math.min(Hc - 1, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(Wc - 1, x1); x++) best = Math.max(best, keyOf(x, y));
      q.seq = best < 0 ? 0 : best; }
    pil.sort((a, b) => a.seq - b.seq || a.id - b.id);
    // floor visibility: the share of the top face of each painted tile that stays in the final buffer (the same number as the scene's `visibility`)
    const cnt = new Int32Array(N); for (let p = 0; p < tid.length; p++) if (face[p] === 1 && tid[p] >= 0) cnt[tid[p]]++;
    const vs = []; for (let i = 0; i < N; i++) if ((CL[i] === 1 || CL[i] === 2 || CL[i] === 3) && area[i] > 0) vs.push(cnt[i] / area[i]);
    const visibility = { tiles: vs.length, mean: vs.length ? vs.reduce((a, b) => a + b, 0) / vs.length : 0, below50: vs.filter((v) => v < 0.5).length, fullyHidden: vs.filter((v) => v < 0.01).length };
    return { maqueta: true, ps, Wc, Hc, terH: 1, HT, CL, BASE, ter, T: TP, conv: CONV, yaw: 0, zGain: 1, ...(NEWROW && T0.vis(-1, 0) ? { sideDir: -1 } : {}), pillars: pil, visibility, paint: { tid, face, area, OFF, Hp, Wp, seq }, hyp: { WALL_T: 2, PT: 1 } }; };

  /* ------------------------------------------------------------------------------------------------------------------------------ pillars (the table of Apendice A) */
  /* One entry per pillar of the table: cx, cy = the centre in cells (col, fila, as continuous coordinates: the frame of the maqueta, verified against the % under each base), hw = half of the cap (3 cells = 6 x 6),
     top = z_base + alto, PBASE = base / cap = 3.086 / 6 (the shaft narrows to it over the top PILLAR_FLARE of PILLAR_H, quadratic, as E.s5.scene.TALUD). */
  M.CAP = 6; M.BASE_W = 3.086;
  M.pillars = function (d) { return d.pilares.map((p) => ({ id: p.id, tipo: p.tipo, cx: p.col, cy: p.fila, hw: M.CAP / 2, z_base: p.z_base, alto: p.alto, top: p.z_base + p.alto, pbase: M.BASE_W / M.CAP, piso: p.piso, muro: p.muro, vacio: p.vacio })); };

  /* ------------------------------------------------------------------------------------------------------------------------------ 4. flat paint + pillars */
  const flatCache = new WeakMap();
  M.flat = function (sc) {
    let fl = flatCache.get(sc); if (fl) return fl; fl = PNT.flat(sc);
    fl.face = new Uint8Array(fl.face); fl.tid = new Int32Array(fl.tid);   // the flat shares the id buffer of the scene: the pillars go on COPIES, so sc.paint stays the pure tile id buffer
    const seq = new Int32Array(sc.paint.seq), { Wp, Hp, rgb, Z, face, cls, ht, tid } = fl, pid = new Int16Array(Wp * Hp), T = sc.T, WEST = sc.sideDir === -1, PAL5 = PNT.PAL[5], LAT = PNT.TALUD.LATERAL, FL = SC.TALUD.PILLAR_FLARE, PH = HYP.PILLAR_H, P = (a, b, z) => T.fwd(a, b, z);
    const visS = sc.conv === 'c' ? true : T.vis(0, 1), visE = sc.conv === 'c' ? false : (T.vis(1, 0) || T.vis(-1, 0)), dz = 1 / HYP.CELL; let extra = 0; const stats = { cap: 0, south: 0, east: 0, px: 0 };
    let qn = 0; for (const q of sc.pillars) { qn++;
      const { cx, cy, hw, top, z_base: zb, pbase } = q, wAt = (z) => { const u = (top - z) / PH; return hw * (pbase + (1 - pbase) * Math.max(0, 1 - u / FL) ** 2); };
      const put = (face0, colorOf, zOf) => (r, c) => { const p = r * Wp + c; if (seq[p] > q.seq) return; if (face[p] === 0) { fl.painted++; extra++; }
        const col = colorOf(r, c); rgb[p * 3] = col[0]; rgb[p * 3 + 1] = col[1]; rgb[p * 3 + 2] = col[2]; Z[p] = zOf(r, c); face[p] = face0; cls[p] = 5; pid[p] = qn; tid[p] = q.tid >= 0 ? q.tid : tid[p]; seq[p] = q.seq; stats.px++; };
      // the cap: the plane z = top
      SC.polyRows([P(cx - hw, cy - hw, top), P(cx + hw, cy - hw, top), P(cx + hw, cy + hw, top), P(cx - hw, cy + hw, top)], Hp, Wp, put(1, () => PAL5[0], (r, c) => { const w = T.invAtZ(c + 0.5, r + 0.5, top); return -T.w(w[0], w[1], top); })); stats.cap++;
      // the shaft: bands of one px of height (a quad of half-width w(z) around the centre), the south face and the east (or west) one the camera sees, from the cap down to the foot
      const bands = (quad, f, plane) => { for (let zt = top; zt > zb + 1e-9; zt -= dz) { const zl = Math.max(zb, zt - dz), wt = wAt(zt), wl = wAt(zl), tt = Math.max(0, Math.min(1, (top - zl) / Math.max(top - zb, 1e-6))), k = (FRONT_TOP - FRONT_FOOT * tt) * (f === 3 ? LAT : 1);
        SC.polyRows(quad(zt, zl, wt, wl), Hp, Wp, put(f, () => [PAL5[1][0] * k, PAL5[1][1] * k, PAL5[1][2] * k], (r, c) => { const pl = plane(wt); const w = f === 2 ? T.invAtY(c + 0.5, r + 0.5, pl) : T.invAtX(c + 0.5, r + 0.5, pl); return f === 2 ? -T.w(w[0], pl, w[1]) : -T.w(pl, w[0], w[1]); })); } };
      if (visS && top - zb > 1e-6) { bands((zt, zl, wt, wl) => [P(cx - wt, cy + wt, zt), P(cx + wt, cy + wt, zt), P(cx + wl, cy + wl, zl), P(cx - wl, cy + wl, zl)], 2, (w) => cy + w); stats.south++; }
      if (visE && top - zb > 1e-6) { bands(WEST ? (zt, zl, wt, wl) => [P(cx - wt, cy - wt, zt), P(cx - wt, cy + wt, zt), P(cx - wl, cy + wl, zl), P(cx - wl, cy - wl, zl)] : (zt, zl, wt, wl) => [P(cx + wt, cy - wt, zt), P(cx + wt, cy + wt, zt), P(cx + wl, cy + wl, zl), P(cx + wl, cy - wl, zl)], 3, (w) => WEST ? cx - w : cx + w); stats.east++; } }
    fl.pillarStats = stats; fl.pid = pid; fl.pillarPx = {}; for (let p = 0; p < pid.length; p++) if (pid[p] && cls[p] === 5 && pid[p] <= sc.pillars.length) { const id = sc.pillars[pid[p] - 1].id; fl.pillarPx[id] = (fl.pillarPx[id] || 0) + 1; }
    flatCache.set(sc, fl); return fl; };

  /* the frame the panel draws and the canvas render (a copy of E.s5.paint.render over M.flat: the flat of this scene has the pillars) */
  const entries = new WeakMap();
  const entry = (sc) => { let ent = entries.get(sc); if (ent) return [ent, true]; const flat = M.flat(sc), frame = PNT.frame(flat), off = document.createElement('canvas'); off.width = frame.w; off.height = frame.h;
    off.getContext('2d').putImageData(new ImageData(frame.rgba, frame.w, frame.h), 0, 0); ent = { flat, frame, off }; entries.set(sc, ent); return [ent, false]; };
  M.render = function (cv, sc, view, o) {
    const t0 = performance.now(); view = view || {}; o = o || {};
    const dpr = window.devicePixelRatio || 1, pw = cv.clientWidth, ph = cv.clientHeight;
    if (cv.width !== (pw * dpr | 0) || cv.height !== (ph * dpr | 0)) { cv.width = pw * dpr; cv.height = ph * dpr; }
    const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); const bg = ctx.createLinearGradient(0, 0, 0, ph); bg.addColorStop(0, '#2a2540'); bg.addColorStop(1, '#171424'); ctx.fillStyle = bg; ctx.fillRect(0, 0, pw, ph);
    const [ent, cached] = entry(sc), fit = PNT.fit(ent.frame.w, ent.frame.h, pw, ph), z = Math.max(0.1, view.zoom || 1), s = fit.scale * z;
    const x = (pw - ent.frame.w * s) / 2 + (view.panX || 0), y = (ph - ent.frame.h * s) / 2 + (view.panY || 0);
    ctx.imageSmoothingEnabled = false; ctx.drawImage(ent.off, Math.round(x), Math.round(y), Math.round(ent.frame.w * s), Math.round(ent.frame.h * s));
    return { w: ent.frame.w, h: ent.frame.h, scale: s, painted: ent.flat.painted, ms: performance.now() - t0, cached, x: Math.round(x), y: Math.round(y), org: [ent.frame.box[2], ent.frame.box[0]] }; };

  /* ------------------------------------------------------------------------------------------------------------------------------ top-down check view (G3): `clase` as flat colours, the pillars over it (base and cap squares), one px per cell * k */
  M.TOPCOL = { 0: [26, 22, 38], 1: [172, 158, 130], 2: [255, 176, 32], 3: [66, 60, 76], 4: [64, 160, 255] };
  M.topDown = function (d, k) {
    k = k || 4; const { Wc, Hc } = d, w = Wc * k, h = Hc * k, rgba = new Uint8ClampedArray(w * h * 4), c = d.a.clase;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const col = M.TOPCOL[c[((y / k) | 0) * Wc + ((x / k) | 0)]] || M.TOPCOL[0], o = (y * w + x) * 4; rgba[o] = col[0]; rgba[o + 1] = col[1]; rgba[o + 2] = col[2]; rgba[o + 3] = 255; }
    const box = (cx, cy, hw, col, fill) => { const x0 = Math.round((cx - hw) * k), x1 = Math.round((cx + hw) * k), y0 = Math.round((cy - hw) * k), y1 = Math.round((cy + hw) * k);
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { if (x < 0 || y < 0 || x >= w || y >= h) continue; const edge = x === x0 || x === x1 - 1 || y === y0 || y === y1 - 1; if (!edge && !fill) continue; const o = (y * w + x) * 4;
        if (fill) { rgba[o] = (rgba[o] + col[0]) >> 1; rgba[o + 1] = (rgba[o + 1] + col[1]) >> 1; rgba[o + 2] = (rgba[o + 2] + col[2]) >> 1; } else { rgba[o] = col[0]; rgba[o + 1] = col[1]; rgba[o + 2] = col[2]; } } };
    for (const q of M.pillars(d)) { box(q.cx, q.cy, q.hw, [255, 80, 80], false); box(q.cx, q.cy, M.BASE_W / 2, [255, 255, 255], true); }
    return { w, h, rgba }; };

  /* the share of painted pixels per painter class of a flat (G3): { 1..6: n } and the total */
  M.pixelsByClass = function (fl) { const out = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, total: 0 }; for (let p = 0; p < fl.face.length; p++) if (fl.face[p]) { out[fl.cls[p]]++; out.total++; } return out; };
})(window.EVO);
