/* STAGE 3 · MAQUETA 5F (READING) (go stage3_maqueta_lam, [R] 2026-12-14; `E.s3.maqueta`): the FROZEN data of the 5F maqueta (data/proto_maqueta_5f.json + data/proto_maqueta_5f_etiquetas.json, decoded by the existing
   loaders of src/s5/maqueta.js and maqueta_capas.js, which are only READ here) drawn through the camera of mode 3 (`E.makeCam`: Cam 6, or T_lambda when the view carries `proj`), so the checkbox "HD-2D projection" of src/s3/lamcam.js converts it per room.
   It is NOT a DAC3 room: no `E.shape`, `E.rooms`, `E.roomTypes`, `E.pocket` (nothing of the DAC pipeline is called); the shared Stage machinery (hero, tracking, Previous / Next room) reads a SMALL STAND-IN of the shape
   (`M.stub`): W, H, the level list = the DISTINCT heights of the data (nothing is re-quantized: `levelH` holds the very numbers of the cells), a room map, and ONE walkable cell per room (the hero's; every other cell blocks, so the hero never walks).
   The painter is the rule set of the Python reference (docs/crystallizers/03-stage/research/metodologia/fugas, tools/fugas/maqueta_cam.py: the same data under the same T_lambda), rule for rule, with the flat palette of E.s5.paint (PAL, RELIEF.TERR, TALUD.LATERAL) and the
   classes / heights of E.s5.maqueta.classes (floors with the terrace tone and the +-6 % checker, stairs, walls, the cara cells as wall, the 44 pillars: a 6 x 6 cap over a shaft that flares quadratically; no rails, no effects, no props, no shadows):
       - the order is the tile order of the maqueta's own plan: ROW first (the camera looks north: rows grow toward it), then the cells FARTHEST from the camera column first (-|lateral|); a pillar goes in the row of its south edge, keyed by its nearest cap column + 1e-3;
       - a cell is a top (4 corners at its own height), the SOUTH face down to the height of the cell below it (y + 1; a missing neighbour = the wall base, or 2 cells under a floor) and the lateral face on the side of the camera column, both in slices of at most 1 cell with the tone
         running from FRONT_TOP (0.92) at the lip to FRONT_FOOT (0.30) at the foot of the face; the lateral face is x LATERAL (0.70);
       - the painter order is the one of a plan view, exact for the yaw 0 of the camera; under perspective it is NOT an exact depth order (CLAUDE.md limitation 15): `M.plan` returns the primitives in paint order with their depth so a z-buffer can measure it (tools/ui/test_maqueta_lam_ui.js: measured, not enforced).
   Heights come straight from the data (classes + `altura`), the unit is the cell = the tile; 1 H = 4 cells (`unidad_H_celdas`). Nothing of this goes to Unity. `node tools/test_maqueta_lam.js`, `tools/ui/test_maqueta_lam_ui.js`. */
(function (E0) {
  const E = E0.s3 || (E0.s3 = Object.create(E0));
  const M = E.maqueta = {};
  M.hooks = {};   // test-only switches (the named mutations of tools/test_maqueta_lam.js): noFlare, noLateral, lamOne; absent = the shipped behaviour
  /* the lambda by the INITIAL of the room's name (go 1.4: the same HYPOTHESES as E.s3.lamCam.LAMBDA by role: X 0.79, Y 0.76, h 0.81); an unknown initial = 0.75, no E.orient here */
  M.LAMBDA_BY_INITIAL = { X: 0.79, Y: 0.76, h: 0.81 };
  M.LAMBDA_DEFAULT = 0.75;
  M.initialOf = (name) => (name ? String(name)[0] : '');
  M.lambdaOfName = (name) => { if (M.hooks.lamOne) return 1; const v = M.LAMBDA_BY_INITIAL[M.initialOf(name)]; return v === undefined ? M.LAMBDA_DEFAULT : v; };
  M.ROOM_NAME = /^[XYh]\d+$/;   // the 20 labelled rooms (the connector groups of the label file, "X0-h17"... , are not rooms)
  const FRONT_TOP = 0.92, FRONT_FOOT = 0.30, CHECK = [0.94, 0.06], CULL_Z = 0.12, CULL_PX = 80, SLICE = 1.0, PIL_SLICE = 0.5;   // paint.js / the Python reference (FRONT_TOP, FRONT_FOOT: not exported by paint.js, repeated)
  const r3 = (v) => Math.round(v * 1000) / 1000;
  const shade = (c, k) => [Math.max(0, Math.min(255, Math.trunc(c[0] * k))), Math.max(0, Math.min(255, Math.trunc(c[1] * k))), Math.max(0, Math.min(255, Math.trunc(c[2] * k)))];

  /* the model of the data: classes, heights, the pillars and the 20 rooms (name, initial, lambda, centroid, modal floor height, the hero cell) */
  M.prepare = function (d, et) {
    const MQ = E0.s5.maqueta, cl = MQ.classes(d, {}), W = d.Wc, H = d.Hc, N = W * H, lab = et.lab, walk = d.a.caminable;   // classes with the default `cara` mode (muro), as the maqueta view
    const rooms = [], byId = new Map();
    for (const g of et.groups) { if (!M.ROOM_NAME.test(g.name)) continue; rooms.push({ id: g.id, name: g.name, initial: M.initialOf(g.name), lam: M.lambdaOfName(g.name), n: 0, cx: 0, cy: 0, z: 0, cell: -1 }); byId.set(g.id, rooms[rooms.length - 1]); }
    const cnt = new Map();   // room -> Map(height rounded to 3 decimals -> cells)
    for (let i = 0; i < N; i++) { const r = byId.get(lab[i]); if (!r || !(walk[i] > 0)) continue; r.n++; r.cx += (i % W) + 0.5; r.cy += Math.floor(i / W) + 0.5; const k = r3(d.a.altura[i]); let m = cnt.get(r.id); if (!m) cnt.set(r.id, m = new Map()); m.set(k, (m.get(k) || 0) + 1); }
    for (const r of rooms) { if (!r.n) continue; r.cx /= r.n; r.cy /= r.n; let best = 0, bk = 0; for (const [k, c] of cnt.get(r.id)) if (c > best || (c === best && k < bk)) { best = c; bk = k; } r.z = bk;   // the modal floor height
      let bd = Infinity; for (let i = 0; i < N; i++) if (lab[i] === r.id && walk[i] > 0 && r3(d.a.altura[i]) === r.z) { const dd = (i % W + 0.5 - r.cx) ** 2 + (Math.floor(i / W) + 0.5 - r.cy) ** 2; if (dd < bd) { bd = dd; r.cell = i; } }   // the walkable cell of the modal height nearest to the centroid: where the hero stands
      r.hero = { x: r.cell % W + 0.5, y: Math.floor(r.cell / W) + 0.5, feet: cl.HT[r.cell] }; }
    return { d, W, H, N, CL: cl.CL, HT: cl.HT, BASE: cl.BASE, ter: cl.ter, pillars: MQ.pillars(d), rooms: rooms.filter((r) => r.n > 0), byId, lab };
  };

  /* the stand-in of the shape for the shared Stage helpers and the camera (see the header): `levelH` = the distinct heights of the cells (exact), `fine` = the index of each cell's own height; the room map for "which room is the hero in";
     `block` is 1 everywhere except the hero cell of each room (no walking); `fitH` / `baseH` frame the data (cells and the top of the pillars). */
  M.stub = function (model) {
    const { W, H, N, HT, BASE, rooms, lab } = model, set = new Set(); let lo = Infinity, hi = -Infinity;
    for (let i = 0; i < N; i++) { const h = HT[i]; if (Number.isNaN(h)) continue; set.add(h); if (h > hi) hi = h; if (h < lo) lo = h; if (BASE[i] < lo) lo = BASE[i]; }
    for (const q of model.pillars) { if (q.top > hi) hi = q.top; if (q.z_base < lo) lo = q.z_base; }
    const levelH = [...set].sort((a, b) => a - b), idx = new Map(levelH.map((v, i) => [v, i])), fine = new Uint16Array(N), block = new Uint8Array(N).fill(1), roomMap = new Int16Array(N), ids = new Set(rooms.map((r) => r.id));
    for (let i = 0; i < N; i++) { if (!Number.isNaN(HT[i])) fine[i] = idx.get(HT[i]); if (ids.has(lab[i]) && model.d.a.caminable[i] > 0) roomMap[i] = lab[i]; }
    const heroRoom = new Map(); for (const r of rooms) { block[r.cell] = 0; heroRoom.set(r.cell, r.id); }   // (room id 0 = X0 is a real room: the room of a cell is read from this map, not from roomMap's 0 = none)
    return { name: 'Maqueta 5F', W, H, ox: 0, oy: 0, mapW: W, mapH: H, levelH, fine, maxFine: levelH.length - 1, baseH: lo - 1, fitH: [lo - 1, hi + 1.5], sliceBox: null, block, roomMap, heroRoom, maqueta: true };
  };

  /* THE PAINTER. `emit(world4, rgb, tag)` receives each polygon (4 world points [x, y, z]) in paint order; `tag` = { k: 'top' | 'south' | 'lateral' | 'shaft-s' | 'shaft-l' | 'cap', i: cell | pillar id }. Returns the counts. */
  M.paint = function (model, cam, o, emit) {
    const { W, H, CL, HT, BASE, ter, pillars } = model, PNT = E0.s5.paint, PAL = PNT.PAL, TERR = PNT.RELIEF.TERR, LAT = PNT.TALUD.LATERAL, HYP = E0.s5.scene.HYP, FL = E0.s5.scene.TALUD.PILLAR_FLARE;
    const xc = cam.pivot[0], D = cam.D, w = o.w, h = o.h, zOf = (x, y, hh) => D - cam.depth(x, y, hh), P = cam.p, lateral = !M.hooks.noLateral;
    const edge = (i, hh, c, nb) => (Number.isNaN(nb) ? (c === 4 ? BASE[i] : hh - 2.0) : nb);
    const keys = [], kind = [], ref = [];   // the paint list: a key (row, lateral), what it is (0 cell, 1 pillar) and which
    let culled = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, hh = HT[i]; if (Number.isNaN(hh)) continue;
      const a = P(x + 0.5, y + 0.5, hh), b = P(x + 0.5, y + 1.0, hh - 14), zd = Math.min(zOf(x, y + 1, hh + 12), zOf(x, y, hh + 12));
      if (!(zd > CULL_Z * D) || !(Math.max(a[0], b[0]) > -CULL_PX) || !(Math.min(a[0], b[0]) < w + CULL_PX) || !(Math.max(a[1], b[1]) > -CULL_PX) || !(Math.min(a[1], b[1]) < h + CULL_PX)) { culled++; continue; }
      keys.push(y * 1024 - (lateral ? Math.abs(x + 0.5 - xc) : 0)); kind.push(0); ref.push(i); }
    for (let q = 0; q < pillars.length; q++) { const p = pillars[q], hw = p.hw; if (zOf(p.cx, p.cy + hw, p.top) <= CULL_Z * D) continue;
      const row = Math.ceil(p.cy + hw - 1e-9) - 1, x0 = Math.floor(p.cx - hw + 1e-9), x1 = Math.ceil(p.cx + hw - 1e-9) - 1; let lat = Infinity; for (let x = x0; x <= x1; x++) lat = Math.min(lat, Math.abs(x + 0.5 - xc));
      keys.push(row * 1024 - (lateral ? lat : 0) + 1e-3); kind.push(1); ref.push(q); }
    const ord = Array.from(keys.keys()).sort((a, b) => keys[a] - keys[b]);   // stable: equal keys keep the list order (cells row by row, then the pillars)
    const cnt = { cells: 0, pillars: 0, polys: 0, culled, listed: ord.length };
    const E_ = (pts, rgb, tag) => { emit(pts, rgb, tag); cnt.polys++; };
    for (const n of ord) {
      if (kind[n] === 0) {
        const i = ref[n], x = i % W, y = (i - x) / W, hh = HT[i], c = CL[i], chk = CHECK[0] + CHECK[1] * ((x + y) & 1);
        let col; if (c === 1 || c === 2) col = shade(PAL[2][0], (1 + TERR * (ter[i] - 2)) * chk); else if (c === 3) col = shade(PAL[3][0], chk); else col = PAL[4][0].slice();
        E_([[x, y, hh], [x + 1, y, hh], [x + 1, y + 1, hh], [x, y + 1, hh]], col, { k: 'top', i });
        const hs = edge(i, hh, c, y + 1 < H ? HT[i + W] : NaN), west = x + 0.5 >= xc, he = edge(i, hh, c, west ? (x > 0 ? HT[i - 1] : NaN) : (x + 1 < W ? HT[i + 1] : NaN)), fc = PAL[c in PAL ? c : 1][1];
        const band = (face, hi, lo, toneK, k) => { const m = Math.max(1, Math.ceil((hi - lo) / SLICE)); for (let j = 0; j < m; j++) { const h1 = hi - (hi - lo) * j / m, h2 = hi - (hi - lo) * (j + 1) / m, t = (j + 0.5) / m; E_([face(h1, 0), face(h1, 1), face(h2, 1), face(h2, 0)], shade(fc, (FRONT_TOP - FRONT_FOOT * t) * toneK), { k, i }); } };
        if (hs < hh - 1e-6) band((z, e) => [x + e, y + 1, z], hh, hs, 1.0, 'south');
        if (he < hh - 1e-6) { const xe = west ? x : x + 1; band((z, e) => [xe, y + e, z], hh, he, LAT, 'lateral'); }
        cnt.cells++;
      } else {
        const p = pillars[ref[n]], top = p.top, zb = p.z_base, cx = p.cx, cy = p.cy, hw = p.hw, pb = p.pbase, left = cx >= xc, sg = left ? -1 : 1, PA = PAL[5];
        const wat = (z) => (M.hooks.noFlare ? hw * pb : hw * (pb + (1 - pb) * Math.max(0, 1 - ((top - z) / HYP.PILLAR_H) / FL) ** 2));
        const m = Math.max(2, Math.ceil((top - zb) / PIL_SLICE));
        for (let j = 0; j < m; j++) { const zt = top - (top - zb) * j / m, zl = top - (top - zb) * (j + 1) / m, wt = wat(zt), wl = wat(zl), k = FRONT_TOP - FRONT_FOOT * ((j + 0.5) / m);
          E_([[cx - wt, cy + wt, zt], [cx + wt, cy + wt, zt], [cx + wl, cy + wl, zl], [cx - wl, cy + wl, zl]], shade(PA[1], k), { k: 'shaft-s', i: p.id });
          E_([[cx + sg * wt, cy - wt, zt], [cx + sg * wt, cy + wt, zt], [cx + sg * wl, cy + wl, zl], [cx + sg * wl, cy - wl, zl]], shade(PA[1], k * LAT), { k: 'shaft-l', i: p.id }); }
        E_([[cx - hw, cy - hw, top], [cx + hw, cy - hw, top], [cx + hw, cy + hw, top], [cx - hw, cy + hw, top]], PA[0].slice(), { k: 'cap', i: p.id });
        cnt.pillars++;
      }
    }
    return cnt;
  };

  /* the paint list as data (tests): [{ pts: [[sx, sy, z] x4], rgb, tag }] in paint order, z = the camera-plane distance of the vertex (1 / z is affine on the screen: a z-buffer can interpolate it) */
  M.plan = function (model, cam, o) {
    const list = [], zOf = (x, y, hh) => cam.D - cam.depth(x, y, hh);
    const st = M.paint(model, cam, o, (pts, rgb, tag) => { list.push({ pts: pts.map(([x, y, z]) => { const s = cam.p(x, y, z); return [s[0], s[1], zOf(x, y, z)]; }), rgb, tag }); });
    return { list, stats: st };
  };

  /* the canvas render: same panel setup as E.render (DPR, vertical gradient), the data painted through `makeCam(view)` (Cam 6 / T_lambda), the hero last; seams between neighbouring polygons are closed with a 0.6 px stroke of the same colour */
  M.render = function (cv, model, S, P, view, O) {
    const t0 = performance.now(), w = cv.clientWidth, h = cv.clientHeight, dpr = window.devicePixelRatio || 1;
    if (cv.width !== (w * dpr | 0) || cv.height !== (h * dpr | 0)) { cv.width = w * dpr; cv.height = h * dpr; }
    const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const bg = ctx.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#2a2540'); bg.addColorStop(1, '#171424'); ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    const cam = E0.makeCam(S, P, view, w, h); ctx.lineJoin = 'round'; ctx.lineWidth = 0.6;
    const st = M.paint(model, cam, { w, h }, (pts, rgb) => { const c = `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`; ctx.fillStyle = ctx.strokeStyle = c; ctx.beginPath(); for (let k = 0; k < 4; k++) { const s = cam.p(pts[k][0], pts[k][1], pts[k][2]); if (k) ctx.lineTo(s[0], s[1]); else ctx.moveTo(s[0], s[1]); } ctx.closePath(); ctx.fill(); ctx.stroke(); });
    if (O && O.hero && E0.stage) E0.stage.drawHero(ctx, cam, O.hero);
    return Object.assign(st, { w, h, ms: performance.now() - t0, cam });
  };
})(window.EVO = window.EVO || {});
