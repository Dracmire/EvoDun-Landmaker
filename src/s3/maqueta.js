/* STAGE 3 · MAQUETA 5F (READING) (go stage3_maqueta_lam, [R] 2026-12-14; `E.s3.maqueta`): the FROZEN data of the 5F maqueta (data/proto_maqueta_5f.json + data/proto_maqueta_5f_etiquetas.json, decoded by the existing
   loaders of src/s5/maqueta.js and maqueta_capas.js, which are only READ here) drawn through the camera of mode 3 (`E.makeCam`: Cam 6, or T_lambda when the view carries `proj`), so the checkbox "HD-2D projection" of src/s3/lamcam.js converts it per room.
   It is NOT a DAC3 room: no `E.shape`, `E.rooms`, `E.roomTypes`, `E.pocket` (nothing of the DAC pipeline is called); the shared Stage machinery (hero, tracking, Previous / Next room) reads a SMALL STAND-IN of the shape
   (`M.stub`): W, H, the level list = the DISTINCT heights of the data (nothing is re-quantized: `levelH` holds the very numbers of the cells), a room map, and ONE walkable cell per room (the hero's; every other cell blocks, so the hero never walks).
   The painter is the rule set of the Python reference (docs/crystallizers/03-stage/research/metodologia/fugas, tools/fugas/maqueta_cam.py: the same data under the same T_lambda), rule for rule, with the flat palette of E.s5.paint (PAL, RELIEF.TERR, TALUD.LATERAL) and the
   classes / heights of E.s5.maqueta.classes (floors with the terrace tone and the +-6 % checker, stairs, walls, the cara cells as wall, the 44 pillars: a 6 x 6 cap over a shaft that flares quadratically; no effects, no props, no shadows; the TWO OPTIONAL passes below are off unless `o.tint` / `o.rails` ask for them):
       - the order is the tile order of the maqueta's own plan: ROW first (the camera looks north: rows grow toward it), then the cells FARTHEST from the camera column first (-|lateral|); a pillar goes in the row of its south edge, keyed by its nearest cap column + 1e-3;
       - a cell is a top (4 corners at its own height), the SOUTH face down to the height of the cell below it (y + 1; a missing neighbour = the wall base, or 2 cells under a floor) and the lateral face on the side of the camera column, both in slices of at most 1 cell with the tone
         running from FRONT_TOP (0.92) at the lip to FRONT_FOOT (0.30) at the foot of the face; the lateral face is x LATERAL (0.70);
       - the painter order is the one of a plan view, exact for the yaw 0 of the camera; under perspective it is NOT an exact depth order (CLAUDE.md limitation 15): `M.plan` returns the primitives in paint order with their depth so a z-buffer can measure it (tools/ui/test_maqueta_lam_ui.js: measured, not enforced).
   OPTIONAL PASS 1, PILLAR TYPES (go stage3_maqueta_tipos_barandas, [R] 2026-12-16; `o.tint`, switch "Pillar types", `M.TYPE_TINT`): the data carries three pillar types (simple 26 / medio 12 / doble 6, `tipo`; heights 1.94 / 0.97 / 3.44 H) that the painter drew with ONE palette; with the pass the cap and the shaft of each type take the colours of the table
   (simple = the palette of today, the reference). Shapes and heights do not change (the cap stays 6 cells = 1.5 H, [U]'s rule). OPTIONAL PASS 2, RAILS (`o.rails`, switch "Rails", `M.RAIL_T`): the 373 rails of the data (`rails` = [row, col, lado]) as a SHORT WALL of `baranda_alto` (3.0 cells = 0.75 H) on the edge of the floor / stair cell
   [row, col]: `lado` 0 = north (row - 1), 1 = south (row + 1), 2 = east (col + 1), 3 = west (col - 1), the edge the rail stands on (read from src/s5/maqueta_capas.js and the data: with this reading the cell across every rail is a wall, a cara or a lower / higher floor, never void; mirrored it is a same-height floor for all 373); a strip of `M.RAIL_T`
   cells inside the cell, flush with that edge, from the height of the cell up; top + south face + the lateral face of the camera side, with the tone rule and colours of the walls (PAL[4], front 0.92 -> 0.30 over its own 3 cells, lateral x 0.70); it is painted right after its own cell (key + 5e-4: before the cells nearer the camera column and the pillars of the row).
   OPTIONAL PASS 3, LOW INTERIOR WALLS (go stage3_maqueta_muros_bajos, [R] / [U] 2026-12-16; `o.low` = { h, w }, switch "Low interior walls" + sliders "Low wall height" / "Low wall width", `M.lowWalls`, `M.LOW_WALL_EXTRA`): the walls BETWEEN ROOMS (a wall cell whose run of wall / cara cells, in x or y, is at most 2 cells thick and ends on walkable cells on both sides: 478 cells of the data)
   and the north wall of H25 (the second floor, 174 cells, declared by [U]) are drawn LOW and THIN: the foot stays (`soporte`), the top is the foot + h H (default `baranda_alto` = 0.75 H, under the hero), and the thickness is the factor w of today's (default 0.5) measured on the short axis of the run, around the same centre and over the same length (a free-standing
   block, the 9 cells where both axes qualify, is thinned on both). Where the thin wall meets a high wall, a cara, a stair or a wall of another run, the end half-cell keeps the full width (no slit). Nothing of the data changes: the strip each side of a thinned wall is filled in the floor tone at the height of the wall's foot (`soporte`: flush where the two floors are equal,
   a plinth in the wall colour down to the lower floor where they are not); `clase`, `altura`, `caminable`, the pillars, the rails, the cara cells and the other walls are not touched. With h = the wall height (1.45 H) and w = 1 the polygons are those of the pass off (pts and colours).
   Heights come straight from the data (classes + `altura`), the unit is the cell = the tile; 1 H = 4 cells (`unidad_H_celdas`). Nothing of this goes to Unity. `node tools/test_maqueta_lam.js`, `tools/ui/test_maqueta_lam_ui.js`. */
(function (E0) {
  const E = E0.s3 || (E0.s3 = Object.create(E0));
  const M = E.maqueta = {};
  M.hooks = {};   // test-only switches (the named mutations of tools/test_maqueta_lam.js and tools/test_maqueta_tipos.js): noFlare, noLateral, lamOne, tintOne (one tint for the three types), railW, and the low-wall ones of tools/test_maqueta_muros_bajos.js: lowNoExtra, lowExtraWest, lowInvert, lowHIgnored, lowWIgnored, lowShiftCentre, lowFootLow, lowFillMatrixallH (the rail as tall as a wall), railNone (rails not painted), railMirror (lado mirrored); absent = the shipped behaviour
  /* the lambda by the INITIAL of the room's name (go 1.4: the same HYPOTHESES as E.s3.lamCam.LAMBDA by role: X 0.79, Y 0.76, h 0.81); an unknown initial = 0.75, no E.orient here */
  M.LAMBDA_BY_INITIAL = { X: 0.79, Y: 0.76, h: 0.81 };
  M.LAMBDA_DEFAULT = 0.75;
  M.initialOf = (name) => (name ? String(name)[0] : '');
  M.lambdaOfName = (name) => { if (M.hooks.lamOne) return 1; const v = M.LAMBDA_BY_INITIAL[M.initialOf(name)]; return v === undefined ? M.LAMBDA_DEFAULT : v; };
  M.ROOM_NAME = /^[XYhD]\d+$/;   // the 20 labelled rooms (the connector groups of the label file, "X0-h17"... , are not rooms)
  const FRONT_TOP = 0.92, FRONT_FOOT = 0.30, CHECK = [0.94, 0.06], CULL_Z = 0.12, CULL_PX = 80, SLICE = 1.0, PIL_SLICE = 0.5;   // paint.js / the Python reference (FRONT_TOP, FRONT_FOOT: not exported by paint.js, repeated)
  /* PILLAR TYPES (PROV, [U] chooses by looking): the colours of the cap and of the shaft per `tipo`; `simple` is null = the palette of today (E.s5.paint.PAL[5]). medio = green (the v4.3 image of [U]), doble = saturated violet: the cap of the palette is already a grey violet, so the doble is the
     brighter, more saturated one; the cap stays darker than its shaft as in the palette (luma 87 / 143). */
  M.TYPE_TINT = { simple: null, medio: { cap: [78, 150, 88], shaft: [104, 182, 104] }, doble: { cap: [138, 78, 206], shaft: [170, 134, 214] } };
  M.TYPE_ORDER = ['simple', 'medio', 'doble'];
  /* the RAIL: a strip of RAIL_T cells inside the cell, flush with the edge `lado` (PROV: 0.25 cell = 2 px of the 8 px cell, the bar and post width of the maqueta's own layered painter, E.s5.maqueta.pintura MAT.RAIL; the DAC3 stair rails of E.s5.scene are 3 px of a 16 px tile = 0.1875) */
  M.RAIL_T = 0.25;
  M.LADO = ['N', 'S', 'E', 'W'];
  const T_SPR_REACH = 2;   // cells either side of the sprite's x in which a pillar of the same row can hide it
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
    if (d.pack && d.pack.hero && rooms.length === 1) { const r = rooms.find((q) => q.n > 0), hx = d.pack.hero[0], hy = d.pack.hero[1], c = Math.floor(hy) * W + Math.floor(hx); if (r) { r.cell = c; r.hero = { x: hx, y: hy, feet: cl.HT[c] }; } }   // a pack that declares where the player starts (the DAC3 rooms of the throne: the door); the maqueta 5F has no `hero` key
    const rails = [], rr = d.a.rails; for (let k = 0; k + 2 < rr.length; k += 3) rails.push({ f: rr[k], c: rr[k + 1], lado: rr[k + 2], i: rr[k] * W + rr[k + 1] });   // the data's rails [row, col, lado] (373), in file order
    return { d, W, H, N, CL: cl.CL, HT: cl.HT, BASE: cl.BASE, ter: cl.ter, pillars: MQ.pillars(d), rails, railH: d.baranda_alto, rooms: rooms.filter((r) => r.n > 0), byId, lab };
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

  /* LOW INTERIOR WALLS (optional pass 3). THE SET comes from the matrices of the data alone (`clase` 3 = wall, 4 = cara, 1 / 2 = floor / stair; `altura` = top, `soporte` = foot): a wall cell is a wall BETWEEN ROOMS when the longest run of wall / cara cells through it, in x or in y, is at most 2 cells and the two cells just beyond the ends of that run
     are walkable (floor or stair); the cara cells are never lowered. [R] found the rule by the SHAPE of the walls [U] approved on the class map (the red ones); it is not a design criterion. M.LOW_WALL_EXTRA = the walls [U] declared by hand (PROV): the north wall of H25, the second floor (soporte 6, top 11.81, rows 182-186, cols 70-109; the 75 cells west of it have soporte 0
     and stay high). `ax`: 0 = the thickness is along x (the wall runs along y), 1 = along y, 2 = both axes qualify with the same thickness (a free-standing block: thinned on both). */
  M.LOW_WALL_EXTRA = [{ name: 'H25 north wall', r0: 182, r1: 186, c0: 70, c1: 109, soporte: 6, tope: 11.81 }];
  M.lowWalls = function (model) {
    if (model.lowSet) return model.lowSet;
    const { W, H, N } = model, a = model.d.a, K = a.clase, AL = a.altura, SO = a.soporte, kc = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? 0 : K[y * W + x]);
    const solid = (x, y) => { const c = kc(x, y); return c === 3 || c === 4; }, walk = (x, y) => { const c = kc(x, y); return c === 1 || c === 2; };
    const run = (x, y, axis) => { const dx = axis === 0 ? 1 : 0, dy = 1 - dx; let p = 0; while (solid(x - dx * (p + 1), y - dy * (p + 1))) p++; let q = 0; while (solid(x + dx * (q + 1), y + dy * (q + 1))) q++; return { L: p + q + 1, lo: [x - dx * (p + 1), y - dy * (p + 1)], hi: [x + dx * (q + 1), y + dy * (q + 1)] }; };
    const kind = new Uint8Array(N), ax = new Uint8Array(N), st = { between: 0, thick1: 0, thick2: 0, sameH: 0, diffH: 0, ties: 0, extra: 0 };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if (kc(x, y) !== 3) continue; let best = null, tie = false;
      for (const axis of [0, 1]) { const r = run(x, y, axis); if (r.L <= 2 && walk(r.lo[0], r.lo[1]) && walk(r.hi[0], r.hi[1])) { if (!best || r.L < best.L) { best = { axis, L: r.L, lo: r.lo, hi: r.hi }; tie = false; } else if (r.L === best.L) tie = true; } }
      if (!best) continue; const i = y * W + x; kind[i] = 1; ax[i] = tie ? 2 : best.axis; st.between++; if (best.L === 1) st.thick1++; else st.thick2++; if (tie) st.ties++;
      if (Math.abs(AL[best.lo[1] * W + best.lo[0]] - AL[best.hi[1] * W + best.hi[0]]) < 1e-6) st.sameH++; else st.diffH++; }
    if (!M.hooks.lowNoExtra) for (const g of M.LOW_WALL_EXTRA) for (let y = g.r0; y <= g.r1; y++) for (let x = (M.hooks.lowExtraWest ? 0 : g.c0); x <= g.c1; x++) { const i = y * W + x; if (K[i] === 3 && !kind[i] && (M.hooks.lowExtraWest || (Math.abs(SO[i] - g.soporte) < 0.02 && Math.abs(AL[i] - g.tope) < 0.02))) { kind[i] = 2; ax[i] = 1; st.extra++; } }
    if (M.hooks.lowInvert) for (let i = 0; i < N; i++) if (K[i] === 3) { if (kind[i] === 1) kind[i] = 0; else if (!kind[i]) { kind[i] = 1; ax[i] = 0; } }   // MUTATION: the rule inverted (the thick walls are lowered)
    return (model.lowSet = { kind, ax, stats: st, total: st.between + st.extra });
  };
  /* the geometry of the selected cells for a given height h (in H) and width factor w: per cell the sub-rectangles of its footprint (wall boxes and the freed strips) with their tops. Cached per (h, w). */
  M.lowGeom = function (model, p) {
    const key = p.h + '|' + p.w; if (model.lowG && model.lowG.key === key) return model.lowG;
    const L = M.lowWalls(model), { W, H } = model, a = model.d.a, K = a.clase, HT = model.HT, BASE = model.BASE, kind = L.kind, ax = L.ax, f = M.hooks.lowWIgnored ? 1 : Math.max(0.05, Math.min(1, p.w)), hCells = (M.hooks.lowHIgnored ? model.d.muro_alto / model.d.H : p.h) * model.d.H;
    const full = hCells >= model.d.muro_alto - 0.02, rec = new Map(), EPS = 1e-9;
    const selAx = (x, y, v) => x >= 0 && y >= 0 && x < W && y < H && kind[y * W + x] > 0 && ax[y * W + x] === v;
    const thin = (x, y, t) => { const i = y * W + x, v = ax[i]; if (!(v === 2 || v === t)) return [t === 0 ? x : y, (t === 0 ? x : y) + 1];   // not thinned on this axis: the whole cell
      const c0 = t === 0 ? x : y; let lo = c0, hi = c0; while (t === 0 ? selAx(lo - 1, y, v) : selAx(x, lo - 1, v)) lo--; while (t === 0 ? selAx(hi + 1, y, v) : selAx(x, hi + 1, v)) hi++; hi += 1;
      const c = (lo + hi) / 2 + (M.hooks.lowShiftCentre ? 0.25 : 0), hf = f * (hi - lo) / 2; return [Math.max(c0, c - hf), Math.min(c0 + 1, c + hf)]; };
    const build = (x, y) => { const i = y * W + x, v = ax[i], rects = [], ix = thin(x, y, 0), iy = thin(x, y, 1);
      if (ix[1] - ix[0] > EPS && iy[1] - iy[0] > EPS) { rects.push({ x0: ix[0], x1: ix[1], y0: iy[0], y1: iy[1] });
        if (v === 0 || v === 1) { const t = v, long = 1 - t;   // thickness axis t, long axis `long`
          for (const sg of [-1, 1]) { const nx = x + (long === 0 ? sg : 0), ny = y + (long === 1 ? sg : 0); let blk = null;   // the end of this cell along its long axis
            if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue; const nk = K[ny * W + nx];
            if (kind[ny * W + nx] > 0 && ax[ny * W + nx] === v) { const nI = thin(nx, ny, t), own = t === 0 ? ix : iy, c0 = t === 0 ? x : y; if (Math.abs(nI[0] - own[0]) > EPS || Math.abs(nI[1] - own[1]) > EPS) blk = [Math.max(c0, Math.min(own[0], nI[0])), Math.min(c0 + 1, Math.max(own[1], nI[1]))]; }
            else if (kind[ny * W + nx] > 0 || nk === 3 || nk === 4 || nk === 2) blk = t === 0 ? [x, x + 1] : [y, y + 1];   // a high wall, a cara, a stair or a wall of another run: the full width of the cell at this end
            if (!blk) continue; { const own = t === 0 ? ix : iy; if (blk[0] >= own[0] - EPS && blk[1] <= own[1] + EPS) continue; }   // the end block adds nothing when the thin wall already covers it (w = 1)
            const lo = long === 0 ? x : y, e0 = sg < 0 ? lo : lo + 0.5, e1 = sg < 0 ? lo + 0.5 : lo + 1;
            rects.push(t === 0 ? { x0: blk[0], x1: blk[1], y0: e0, y1: e1 } : { x0: e0, x1: e1, y0: blk[0], y1: blk[1] }); } } }
      const xs = [x, x + 1], ys = [y, y + 1]; for (const r of rects) { xs.push(r.x0, r.x1); ys.push(r.y0, r.y1); }
      const uq = (arr, lo, hi) => { const o = arr.filter((v) => v >= lo - EPS && v <= hi + EPS).sort((p1, p2) => p1 - p2), r = []; for (const v of o) if (!r.length || v - r[r.length - 1] > 1e-7) r.push(v); return r; };
      let foot = BASE[i]; if (M.hooks.lowFootLow) { const t = v === 2 ? 0 : v, dx = t === 0 ? 1 : 0, dy = 1 - dx; let lo = null, hi = null; for (let k = 1; k <= 3 && lo === null; k++) { const xx = x - dx * k, yy = y - dy * k; if (xx >= 0 && yy >= 0 && K[yy * W + xx] <= 2 && K[yy * W + xx] > 0) lo = a.altura[yy * W + xx]; } for (let k = 1; k <= 3 && hi === null; k++) { const xx = x + dx * k, yy = y + dy * k; if (xx < W && yy < H && K[yy * W + xx] <= 2 && K[yy * W + xx] > 0) hi = a.altura[yy * W + xx]; } if (lo !== null && hi !== null) foot = Math.min(lo, hi); }   // MUTATION: the foot anchored to the LOW floor
      const X = uq(xs, x, x + 1), Y = uq(ys, y, y + 1), wallTop = full ? model.d.a.altura[i] : foot + hCells, subs = [];
      for (let b = 0; b + 1 < Y.length; b++) for (let c = 0; c + 1 < X.length; c++) { const mx = (X[c] + X[c + 1]) / 2, my = (Y[b] + Y[b + 1]) / 2, wall = rects.some((r) => mx > r.x0 && mx < r.x1 && my > r.y0 && my < r.y1);
        subs.push({ x0: X[c], x1: X[c + 1], y0: Y[b], y1: Y[b + 1], wall, top: wall ? wallTop : foot }); }
      return { i, x, y, xs: X, ys: Y, subs, base: foot, hasWall: subs.some((q) => q.wall) }; };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (kind[y * W + x]) rec.set(y * W + x, build(x, y));
    if (M.hooks.lowFillMatrix) for (const i of rec.keys()) a.caminable[i] = 1;   // MUTATION: the visual fill writes the data (the freed cells become walkable)
    return (model.lowG = { key, rec, full });
  };

  const aoOf = (model, AD, hero) => {
    const { W, H, CL, HT } = model, key = (AD ? 'p' : '-') + (model.forms ? 'f' : '') + (hero ? Math.floor(hero.x) + ',' + Math.floor(hero.y) : '');
    if (!model.aoBase || model.aoBase.key !== (AD ? 'p' : '-') + (model.forms ? 'f' : '')) {
      const F = new Float32Array(W * H).fill(1), low = (i, f) => { if (i >= 0 && f < F[i]) F[i] = f; };
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (!(CL[i] === 1 || CL[i] === 2)) continue;
        for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H || (!dx && !dy)) continue; const dh = HT[ny * W + nx] - HT[i], d = Math.max(Math.abs(dx), Math.abs(dy));
          if (dh > 3) low(i, d === 1 ? 0.6 : d === 2 ? 0.74 : 0.87); else if (dh > 0.5 && d === 1) low(i, 0.78); } }
      if (AD) { const blob = (x0, x1, y0, y1, z, f, r) => { for (let y = Math.floor(y0 - r); y < Math.ceil(y1 + r); y++) for (let x = Math.floor(x0 - r); x < Math.ceil(x1 + r); x++) { if (x < 0 || y < 0 || x >= W || y >= H) continue; const i = y * W + x; if (Math.abs(HT[i] - z) > 0.6) continue; const d = Math.hypot(Math.max(x0 - x - 0.5, 0, x + 0.5 - x1), Math.max(y0 - y - 0.5, 0, y + 0.5 - y1)); if (d < r) low(i, f + (1 - f) * d / r); } };
        for (const b of AD.boxes) if (!(model.forms && b.old) && b.k !== 'fire' && b.k !== 'banner' && b.k !== 'capital') blob(b.x0, b.x1, b.y0, b.y1, b.z0, 0.6, 3);
        if (!model.forms) for (const s of AD.sprites) blob(s.x - 0.8, s.x + 0.8, s.y - 0.4, s.y + 0.6, s.h, 0.5, 2); }
      model.aoBase = { key: (AD ? 'p' : '-') + (model.forms ? 'f' : ''), F };
    }
    if (!hero) return model.aoBase.F;
    const F = model.aoBase.F.slice();
    for (let y = Math.floor(hero.y) - 2; y <= Math.floor(hero.y) + 2; y++) for (let x = Math.floor(hero.x) - 3; x <= Math.floor(hero.x) + 3; x++) { if (x < 0 || y < 0 || x >= W || y >= H) continue; const d = Math.hypot(x + 0.5 - hero.x, (y + 0.5 - hero.y) * 1.6); if (d < 2.6) F[y * W + x] = Math.min(F[y * W + x], 0.5 + 0.5 * d / 2.6); }
    return F;
  };

  /* depth pass: colours of each pixel change with its distance w along the camera axis; no point moves */
  const depthPass = (cv, ctx, polys, wh, w, h, dpr) => {
    const W = cv.width, H = cv.height, mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
    const dc = mk(), d = dc.getContext('2d'), enc = (v) => Math.round(255 * Math.min(1, Math.max(0, (v / wh - 0.5) / 1.5)));
    d.setTransform(dpr, 0, 0, dpr, 0, 0); d.fillStyle = 'rgb(255,255,255)'; d.fillRect(0, 0, w, h); d.lineWidth = 0.6;
    for (const p of polys) { const g = enc(p.w); d.fillStyle = d.strokeStyle = `rgb(${g},${g},${g})`; d.beginPath(); d.moveTo(p.s[0], p.s[1]); d.lineTo(p.s[2], p.s[3]); d.lineTo(p.s[4], p.s[5]); d.lineTo(p.s[6], p.s[7]); d.closePath(); d.fill(); d.stroke(); }
    const blurred = (src, px) => { const c = mk(), x = c.getContext('2d'); x.drawImage(src, 0, 0); x.filter = `blur(${px * dpr}px)`; x.drawImage(src, 0, 0); return x.getImageData(0, 0, W, H).data; };
    const A = ctx.getImageData(0, 0, W, H), a = A.data, b1 = blurred(cv, 1.8), b2 = blurred(cv, 4.5), z = blurred(dc, 4), sm = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
    const BAND = 0.16, RANGE = 0.55, FOG = [22, 22, 46], FOGMAX = 0.62;
    for (let i = 0; i < a.length; i += 4) {
      const rel = z[i] / 255 * 1.5 + 0.5, m = blurOn() ? sm((Math.abs(rel - 1) - BAND) / RANGE) : 0, n = sm((rel - 1 - BAND) / 0.75) * FOGMAX;
      for (let k = 0; k < 3; k++) { let v = a[i + k]; if (m > 0) v = m < 0.5 ? v + (b1[i + k] - v) * 2 * m : b1[i + k] + (b2[i + k] - b1[i + k]) * (2 * m - 1); a[i + k] = v + (FOG[k] - v) * n; }
    }
    ctx.putImageData(A, 0, 0);
  };

  const formsOn = () => (((typeof window !== 'undefined' && window.__forma !== undefined) ? window.__forma : 1) & 1) === 1;
  const blurOn = () => (((typeof window !== 'undefined' && window.__forma !== undefined) ? window.__forma : 1) & 2) === 2;
  /* the painting view of the heightfield: the column cells take the floor beside them (west of the footprint, else east), row by row */
  const flatView = (model) => {
    const { W, CL, HT, BASE, ter } = model, A = model.d.pack.adorno, C = CL.slice(), H2 = HT.slice(), B = BASE.slice(), T = ter.slice();
    for (const [x0, x1, y0, y1] of A.flat) for (let y = y0; y < y1; y++) { let r = y * W + x0 - 1; if (!(CL[r] === 1 || CL[r] === 2)) r = y * W + x1; if (!(CL[r] === 1 || CL[r] === 2)) r = y1 * W + x0; for (let x = x0; x < x1; x++) { const i = y * W + x; C[i] = CL[r]; H2[i] = HT[r]; B[i] = BASE[r]; T[i] = ter[r]; } }
    return { W, H: model.H, CL: C, HT: H2, BASE: B, ter: T, d: model.d, ad: A, forms: true };
  };
  /* ROUND SHAPES: 12 sides of a profile [[z, r]...]; one tone step per side (light from the front left); ink on the silhouette */
  const NS = 12, STEP = (th) => { const d = Math.cos(th - 2 * Math.PI / 3); return d > 0.97 ? 1 : d > 0.75 ? 0 : d > 0.25 ? -1 : -2; };
  const FLAME = ['.....r......', '.....rr.....', '....rrr.....', '....rorr.r..', '..r.roorrr..', '..rrrooorr..', '...rooyorr..', '..rrooyoorr.', '.rrooyyyorr.', '.rooyywyoorr', 'rrooywwyyorr', 'rooyywwwyorr', 'rooyywwyyoor', '.rooyyyyyoor', '.rroooyooorr', '...rrrrrrr..'];
  const FLAME_PAL = { r: [184, 62, 40], o: [236, 120, 40], y: [255, 206, 92], w: [255, 244, 190] };
  const paintRound = (rd, cam, o, E_, PT, TT) => {
    const P = cam.p, tn = (c, l) => (PT & 1 ? TT(c, l) : shade(c, l === 'L' ? 0.3 : { 2: 1.2, 1: 1.08, 0: 0.94, '-1': 0.74, '-2': 0.56 }[l]));
    const stone = E0.s5.paint.PAL[3][1], COL = { ped: [112, 104, 122], iron: [52, 46, 60], post: [112, 104, 122], poststone: [150, 140, 150] };
    const colOf = (j) => (rd.mat ? COL[rd.mat[Math.min(j, rd.mat.length - 1)]] : stone);
    const V = (k, r, z) => { const th = Math.PI / 2 + (k - 0.5) * 2 * Math.PI / NS; return [rd.cx + r * Math.cos(th), rd.cy + r * Math.sin(th), rd.z + z]; };
    const front = (q) => { let a = 0; const s = q.map((v) => P(v[0], v[1], v[2])); for (let i = 0; i < 4; i++) { const u = s[i], v = s[(i + 1) % 4]; a += u[0] * v[1] - v[0] * u[1]; } return a > 0.01; };
    const dist = (q) => q.reduce((s, v) => s + cam.D - cam.depth(v[0], v[1], v[2]), 0) / 4;
    const list = [], add = (pts, rgb, w) => list.push({ pts, rgb, w: w === undefined ? dist(pts) : w });
    const LV = (c, st) => (st >= 2 ? tn(c, 1) : st === 1 ? tn(c, 0) : st === 0 ? tn(c, -1) : st === -1 ? tn(c, -2) : shade(tn(c, -2), 0.8));   // front = the tone the flat faces of the room already have
    const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    const prof = rd.prof, ink = (PT & 2) === 2;
    for (let j = 0; j + 1 < prof.length; j++) {
      const [z0, r0] = prof[j], [z1, r1] = prof[j + 1], flat = Math.abs(z1 - z0) < 1e-9, m = flat ? 1 : Math.max(1, Math.ceil((z1 - z0) / 2));
      for (let s = 0; s < m; s++) {
        const za = z0 + (z1 - z0) * s / m, zb = z0 + (z1 - z0) * (s + 1) / m, ra = r0 + (r1 - r0) * s / m, rb = r0 + (r1 - r0) * (s + 1) / m;
        const quads = [], vis = []; for (let k = 0; k < NS; k++) { const q = [V(k + 1, rb, zb), V(k, rb, zb), V(k, ra, za), V(k + 1, ra, za)]; quads.push(q); vis.push(front(q)); }
        for (let k = 0; k < NS; k++) { if (!vis[k]) continue; const q = quads[k], th = Math.PI / 2 + k * 2 * Math.PI / NS, c = colOf(j); let st = flat ? 1 : STEP(th);
          const fw = dist(q); const lz = E0.s3.luz && E0.s3.luz.cur; if (lz && !flat) lz.skin(rd, { q, k, za, zb, ra, rb, NS, rmax: Math.max(...prof.map((v) => v[1])) }, (pts, s2) => add(pts, LV(c, s2), fw)); else add(q, LV(c, st), fw);
          if (ink && !flat) { const len = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]) || 1, f = Math.min(1, 0.3 / len);   // q[0] -> q[1] runs from the k+1 edge to the k edge
            if (!vis[(k + 1) % NS]) add([q[0], lerp(q[0], q[1], f), lerp(q[3], q[2], f), q[3]], tn(c, 'L'), fw - 0.03);
            if (!vis[(k + NS - 1) % NS]) add([lerp(q[1], q[0], f), q[1], q[2], lerp(q[2], q[3], f)], tn(c, 'L'), fw - 0.03); }
          if (ink && !flat && j === 0 && s === 0) add([lerp(q[3], q[0], Math.min(1, 0.28 / (zb - za))), lerp(q[2], q[1], Math.min(1, 0.28 / (zb - za))), q[2], q[3]], tn(c, 'L'), fw - 0.03);
          if (rd.brick && !flat && !lz) {   // masonry: courses of 2 cells on the same world heights as the walls, bricks of 3 sides, staggered
            const A0 = rd.z + Math.max(za, rd.brick[0]), A1 = rd.z + Math.min(zb, rd.brick[1]);
            const at = (h, t) => { const u = (h - rd.z - za) / (zb - za); return lerp(lerp(q[3], q[0], u), lerp(q[2], q[1], u), t); };   // t: 0 = the k+1 edge, 1 = the k edge
            for (let cr = Math.floor(A0 / 2); cr * 2 < A1; cr++) { const h0 = Math.max(A0, cr * 2), h1 = Math.min(A1, cr * 2 + 2); if (h1 - h0 < 0.05) continue;
              if (cr * 2 >= A0 - 1e-9) add([at(h0 + 0.25, 0), at(h0 + 0.25, 1), at(h0, 1), at(h0, 0)], LV(c, st - 1), fw - 0.01);
              if (cr * 2 + 2 <= A1 + 1e-9) add([at(h1, 0), at(h1, 1), at(h1 - 0.25, 1), at(h1 - 0.25, 0)], LV(c, st + 1), fw - 0.01);
              const odd = ((cr % 2) + 2) % 2; if (k % 3 === (odd ? 1 : 0)) { const t = odd ? 0.5 : 1; add([at(h1, t - 0.09), at(h1, t), at(h0, t), at(h0, t - 0.09)], LV(c, st - 1), fw - 0.02); } } }
        }
      }
    }
    const radiusAt = (z) => { for (let j = 0; j + 1 < prof.length; j++) if (z >= prof[j][0] && z <= prof[j + 1][0] && prof[j + 1][0] > prof[j][0]) return prof[j][1] + (prof[j + 1][1] - prof[j][1]) * (z - prof[j][0]) / (prof[j + 1][0] - prof[j][0]); return prof[prof.length - 1][1]; };
    for (const z of rd.joints) for (let k = 0; k < NS; k++) { const r = radiusAt(z), th = Math.PI / 2 + k * 2 * Math.PI / NS;   // drum joints: a dark line and the lit edge above it
      for (const [a, b, l] of [[0, 0.28, -2], [0.28, 0.52, 1]]) { const q = [V(k + 1, r, z + b), V(k, r, z + b), V(k, r, z + a), V(k + 1, r, z + a)]; const lz = E0.s3.luz && E0.s3.luz.cur, st = lz ? lz.facet(q[0], th) : STEP(th); if (front(q)) add(q, LV(colOf(0), l < 0 ? st - 1 : st + 1), dist(q) - 0.04); } }
    list.sort((a, b) => b.w - a.w);
    const AT = [rd.cx, rd.cy + Math.min(rd.rb, 2), rd.z + prof[prof.length - 1][0] / 2];
    for (const p of list) E_(p.pts, p.rgb, { k: 'round', at: AT });
    if (rd.cap) { const [zt, rt] = prof[prof.length - 1], c = [rd.cx, rd.cy, rd.z + zt];
      for (let k = 0; k < NS; k += 2) { const q = [c, V(k, rt, zt), V(k + 1, rt, zt), V(k + 2, rt, zt)]; const s = q.map((v) => P(v[0], v[1], v[2])); let a = 0; for (let i = 0; i < 4; i++) { const u = s[i], v = s[(i + 1) % 4]; a += u[0] * v[1] - v[0] * u[1]; } if (a > 0.01) E_(q, LV(colOf(prof.length - 2), 1), { k: 'round', at: AT }); }
      const cc = colOf(prof.length - 2), seen = (q) => { const p = q.map((v) => P(v[0], v[1], v[2])); let a = 0; for (let i = 0; i < 4; i++) { const u = p[i], v = p[(i + 1) % 4]; a += u[0] * v[1] - v[0] * u[1]; } return a > 0.01; };
      if (ink) for (let k = 0; k < NS; k++) for (const [ra, rb, l] of [[rt, rt - 0.3, 'L'], [rt * 0.62, rt * 0.62 - 0.22, -1]]) { if (rb <= 0.1) continue; const q = [c && V(k, rb, zt), V(k + 1, rb, zt), V(k + 1, ra, zt), V(k, ra, zt)]; if (seen(q) || seen([q[1], q[0], q[3], q[2]])) E_(q, l === 'L' ? tn(cc, 'L') : LV(cc, 0), { k: 'round', at: AT }); } }
    if (rd.flame) { const up = E0.s3.maquetaTex.upOf(cam), f = rd.flame, R = FLAME, tx = f.w / R[0].length, ty = f.h / R.length;   // a flat drawn flame facing the camera
      const at = (dx, v) => [rd.cx + dx, rd.cy + up[1] * v, rd.z + f.z + up[2] * v];
      for (let j = 0; j < R.length; j++) for (let i = 0; i < R[j].length; i++) { const ch = R[j][i]; if (ch === '.') continue; const x0 = -f.w / 2 + i * tx, v1 = f.h - j * ty; E_([at(x0, v1), at(x0 + tx, v1), at(x0 + tx, v1 - ty), at(x0, v1 - ty)], FLAME_PAL[ch], { k: 'sprite', ch, fl: 1 }); } }
  };
  /* SHAPED FLAT PIECES: the main face of a thin box with a width that depends on the height: 'point' (banner tail), 'arch' (throne back), 'diamond' (emblem) */
  const paintShaped = (b, xc, E_, faceC, PT, TT, TXO) => {
    const thin = (b.x1 - b.x0) < (b.y1 - b.y0), w = thin ? b.y1 - b.y0 : b.x1 - b.x0, hh = b.z1 - b.z0;
    const T = Math.min(4, hh / 3), A = Math.min(w / 2, hh);
    const inset = (z) => { if (b.shape === 'point') return z < b.z0 + T ? 0.5 * (b.z0 + T - z) / T : 0;
      if (b.shape === 'arch') { const t = (z - (b.z1 - A)) / A; return t > 0 ? 0.5 * (1 - Math.sqrt(Math.max(0, 1 - t * t))) : 0; }
      return 0.5 * Math.abs(z - (b.z0 + b.z1) / 2) / (hh / 2); };
    const xe = (b.x0 + b.x1) / 2 >= xc ? b.x0 : b.x1;
    const face = (z, u) => (thin ? [xe, b.y0 + w * u, z] : [b.x0 + w * u, b.y1, z]);
    const cloth = b.k === 'banner' || b.k === 'throne', n = Math.ceil(hh / 0.5), tone = thin ? 0.7 : 1.0;
    const mk = (ca, cb, s) => { const ins = inset(Math.max(b.z0, Math.min(b.z1, cb))) * w, u = ca - (thin ? b.y0 : b.x0); return (u < ins + s || u > w - ins - s) ? 'L' : null; };
    for (let j = 0; j < n; j++) { const h1 = b.z1 - hh * j / n, h2 = b.z1 - hh * (j + 1) / n, i1 = inset(h1), i2 = inset(h2);
      E_([face(h1, i1), face(h1, 1 - i1), face(h2, 1 - i2), face(h2, i2)], faceC(b.rgb, tone, (j + 0.5) / n), { k: thin ? 'lateral' : 'south', pt: PT, cloth, fold: b.k === 'banner' && b.shape === 'point', nr: b.shape === 'diamond', mk, ...(b.tx ? TXO(b.tx) : null) });
      if ((PT & 2) && (b.shape !== 'arch' || i1 > 0 || i2 > 0)) { const f = 0.28 / w; for (const [a1, a2, s] of [[i1, i2, 1], [1 - i1, 1 - i2, -1]]) E_([face(h1, a1), face(h1, a1 + s * f), face(h2, a2 + s * f), face(h2, a2)], TT(b.rgb, 'L'), { k: 'round' }); } }
    if (b.shape === 'arch' && b.x1 - b.x0 > 12) { const side = (b.x0 + b.x1) / 2 >= xc ? b.x0 : b.x1; if (side === b.x0 ? xc < b.x0 : xc > b.x1) E_([[side, b.y0, b.z1 - A], [side, b.y1, b.z1 - A], [side, b.y1, b.z0], [side, b.y0, b.z0]], faceC(b.rgb, 0.7, 0.5), { k: 'round' }); }
  };

  /* THE PAINTER. `emit(world4, rgb, tag)` receives each polygon (4 world points [x, y, z]) in paint order; `tag` = { k: 'top' | 'south' | 'lateral' | 'shaft-s' | 'shaft-l' | 'cap', i: cell | pillar id }. Returns the counts. */
  M.paint = function (model, cam, o, emit) {
    let { W, H, CL, HT, BASE, ter, pillars } = model; const FORMS = !!(model.d.pack.adorno && model.d.pack.adorno.round && formsOn()); model.forms = FORMS;
    if (FORMS) { const f = model.formaView && model.formaView.ad === model.d.pack.adorno ? model.formaView : (model.formaView = flatView(model)); CL = f.CL; HT = f.HT; BASE = f.BASE; ter = f.ter; f.forms = true; }
    const PNT = E0.s5.paint, PAL = PNT.PAL, TERR = PNT.RELIEF.TERR, LAT = PNT.TALUD.LATERAL, HYP = E0.s5.scene.HYP, FL = E0.s5.scene.TALUD.PILLAR_FLARE;
    const xc = cam.pivot[0], D = cam.D, w = o.w, h = o.h, zOf = (x, y, hh) => D - cam.depth(x, y, hh), P = cam.p, lateral = !M.hooks.noLateral;
    const edge = (i, hh, c, nb) => (Number.isNaN(nb) ? (c === 4 ? BASE[i] : hh - 2.0) : nb);
    const TXO = (v) => (o.tex ? { tx: v } : null), CHK = (x, y) => (o.tex ? 1 : CHECK[0] + CHECK[1] * ((x + y) & 1));   // HD-2D texture (src/s3/maqueta_tex.js): the tags carry the face type `tx` and the checker is off (the texture replaces it); absent = the painter of before
    const LW = o.low ? M.lowGeom(model, o.low) : null, LE = 1e-9;   // LOW INTERIOR WALLS (optional pass 3): null = the pass is off = the painter of before
    const nbT = (j, side) => { if (!LW) return HT[j]; const r = LW.rec.get(j); if (!r) return HT[j]; let m = Infinity; for (const q of r.subs) if (side === 'N' ? q.y0 <= r.y + LE : side === 'E' ? q.x1 >= r.x + 1 - LE : q.x0 <= r.x + LE) m = Math.min(m, q.top); return m; };   // the height a neighbouring cell's face drops to: of a thinned wall, the lowest top along the shared edge
    const topAt = (r, px, py) => { for (const q of r.subs) if (px >= q.x0 - LE && px <= q.x1 + LE && py >= q.y0 - LE && py <= q.y1 + LE) return q.top; return r.base; };
    const spans = (a0, a1, j, bps, probe) => { if (j < 0) return [{ a: a0, b: a1, nb: NaN }]; const r = LW.rec.get(j); if (!r) return [{ a: a0, b: a1, nb: HT[j] }];
      const cut = [a0, ...bps.filter((v) => v > a0 + LE && v < a1 - LE), a1], out = []; for (let k = 0; k + 1 < cut.length; k++) out.push({ a: cut[k], b: cut[k + 1], nb: probe(r, (cut[k] + cut[k + 1]) / 2) }); return out; };
    const paintLow = (r) => { const i = r.i, x = r.x, y = r.y, chk = CHK(x, y), fc = PAL[4][1], ter0 = r.base < -0.75 ? 1 : r.base < 3 ? 2 : 3;
      const subs = r.subs.slice().sort((p1, q1) => (p1.y0 - q1.y0) || (Math.abs((q1.x0 + q1.x1) / 2 - xc) - Math.abs((p1.x0 + p1.x1) / 2 - xc)) || (p1.top - q1.top));
      for (const q of subs) { const wall = q.wall, top = q.top, mx = (q.x0 + q.x1) / 2, my = (q.y0 + q.y1) / 2, pre = wall ? '' : 'strip-', col = wall ? PAL[4][0].slice() : shade(PAL[2][0], (1 + TERR * (ter0 - 2)) * chk);
        E_([[q.x0, q.y0, top], [q.x1, q.y0, top], [q.x1, q.y1, top], [q.x0, q.y1, top]], col, { k: pre + 'top', i, lw: LW.full ? undefined : 1, ...TXO(wall ? 'wallTop' : 'floor') }); cnt.low[wall ? 'walls' : 'strips']++;
        const bandL = (face, hi, lo, toneK, k) => { const m = Math.max(1, Math.ceil((hi - lo) / SLICE)); for (let j = 0; j < m; j++) { const h1 = hi - (hi - lo) * j / m, h2 = hi - (hi - lo) * (j + 1) / m, t = (j + 0.5) / m; E_([face(h1, 0), face(h1, 1), face(h2, 1), face(h2, 0)], shade(fc, (FRONT_TOP - FRONT_FOOT * t) * toneK), { k, i, lw: LW.full ? undefined : 1, ...TXO('wallFace') }); } };
        { const py = q.y1 + 1e-4, nx = Math.floor(mx), ny = Math.floor(py), j = ny < H && nx >= 0 && nx < W ? ny * W + nx : -1, rr = j >= 0 ? LW.rec.get(j) : null;   // the SOUTH face, down to what lies south of the plane
          for (const sp of spans(q.x0, q.x1, j, rr ? rr.xs : [], (rc, m) => topAt(rc, m, py))) { const lo = Number.isNaN(sp.nb) ? (wall ? r.base : top - 2.0) : sp.nb; if (lo < top - 1e-6) bandL((z, e) => [sp.a + (sp.b - sp.a) * e, q.y1, z], top, lo, 1.0, pre + 'south'); } }
        { const west = mx >= xc, px = west ? q.x0 : q.x1, qx = west ? px - 1e-4 : px + 1e-4, nx = Math.floor(qx), ny = Math.floor(my), j = nx >= 0 && nx < W ? ny * W + nx : -1, rr = j >= 0 ? LW.rec.get(j) : null;   // the LATERAL face on the side of the camera column
          for (const sp of spans(q.y0, q.y1, j, rr ? rr.ys : [], (rc, m) => topAt(rc, qx, m))) { const lo = Number.isNaN(sp.nb) ? (wall ? r.base : top - 2.0) : sp.nb; if (lo < top - 1e-6) bandL((z, e) => [px, sp.a + (sp.b - sp.a) * e, z], top, lo, LAT, pre + 'lateral'); } } } };
    const keys = [], kind = [], ref = [];   // the paint list: a key (row, lateral), what it is (0 cell, 1 pillar) and which
    let culled = 0;
    // CULL: the probe reaches 14 cells below the top, and for a wall (class 4) down to its FOOT if that is lower (a wall taller than 14 cells lost its whole column when top and the point 14 below were both off screen although the foot was on screen)
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, hh = HT[i]; if (Number.isNaN(hh)) continue;
      const a = P(x + 0.5, y + 0.5, hh), b = P(x + 0.5, y + 1.0, CL[i] === 4 && Number.isFinite(BASE[i]) ? Math.min(hh - 14, BASE[i]) : hh - 14), zd = Math.min(zOf(x, y + 1, hh + 12), zOf(x, y, hh + 12));
      if (!(zd > CULL_Z * D) || !(Math.max(a[0], b[0]) > -CULL_PX) || !(Math.min(a[0], b[0]) < w + CULL_PX) || !(Math.max(a[1], b[1]) > -CULL_PX) || !(Math.min(a[1], b[1]) < h + CULL_PX)) { culled++; continue; }
      keys.push(y * 1024 - (lateral ? Math.abs(x + 0.5 - xc) : 0)); kind.push(0); ref.push(i); }
    for (let q = 0; q < pillars.length; q++) { const p = pillars[q], hw = p.hw; if (zOf(p.cx, p.cy + hw, p.top) <= CULL_Z * D) continue;
      const row = Math.ceil(p.cy + hw - 1e-9) - 1, x0 = Math.floor(p.cx - hw + 1e-9), x1 = Math.ceil(p.cx + hw - 1e-9) - 1; let lat = Infinity; for (let x = x0; x <= x1; x++) lat = Math.min(lat, Math.abs(x + 0.5 - xc));
      keys.push(row * 1024 - (lateral ? lat : 0) + 1e-3); kind.push(1); ref.push(q); }
    const wantRails = o.rails === true && !M.hooks.railNone, railsOf = [];   // RAILS (optional pass 2): kind 2 = a rail of the data, keyed right after its own cell; a rail of a culled cell is not listed
    if (wantRails) { const live = new Set(); for (let n = 0; n < kind.length; n++) if (kind[n] === 0) live.add(ref[n]);
      for (const r of model.rails) { if (!live.has(r.i)) continue; const row = Math.floor(r.i / W), x = r.i % W; keys.push(row * 1024 - (lateral ? Math.abs(x + 0.5 - xc) : 0) + 5e-4); kind.push(2); ref.push(railsOf.length); railsOf.push(r); } }
    let sprite = null;   // THE SPRITE (optional pass 4, with the texture): kind 3, keyed by the row of its feet (after the floor of its row, before whatever stands in front of it)
    if (o.sprite && E0.s3.maquetaTex) { const sp = o.sprite, row = Math.floor(sp.y), key = row * 1024 - (lateral ? Math.abs(Math.floor(sp.x) + 0.5 - xc) : 0) + 6e-4;   // right after the cell under the feet (and its rails)
      if (!M.hooks.spriteRowOnly) for (let n = 0; n < kind.length; n++) if (kind[n] === 1) { const q = pillars[ref[n]], fy = q.cy + q.hw; if (Math.ceil(fy - 1e-9) - 1 === row && fy > sp.y && Math.abs(q.cx - sp.x) < q.hw + T_SPR_REACH) keys[n] = Math.max(keys[n], key + 1e-4); }   // a pillar of the same row whose front edge is nearer than the feet is painted after the sprite, so it covers it
      sprite = { x: sp.x, y: sp.y, h: sp.h, up: E0.s3.maquetaTex.upOf(cam) }; keys.push(key); kind.push(3); ref.push(0); }
    const PS0 = (typeof window !== 'undefined' && window.__pass) || {}, AD0 = model.d.pack.adorno && PS0.props !== false ? model.d.pack.adorno : null;
    if (AD0) { const latOf = (x0, x1) => { let l = Infinity; for (let x = Math.floor(x0); x < Math.ceil(x1); x++) l = Math.min(l, Math.abs(x + 0.5 - xc)); return l; };
      AD0.boxes.forEach((b, q) => { if (FORMS && b.old) return; const g = b.g, row = Math.ceil(g[2] - 1e-9) - 1; keys.push(row * 1024 - (lateral ? latOf(g[0], g[1]) : 0) + 2e-3); kind.push(4); ref.push(q); });
      if (FORMS) AD0.round.forEach((r, q) => { const row = Math.ceil(r.cy + r.rb - 1e-9) - 1; keys.push(row * 1024 - (lateral ? latOf(r.cx - r.rb, r.cx + r.rb) : 0) + 2.5e-3); kind.push(6); ref.push(q); });
      AD0.sprites.forEach((sp, q) => { const row = Math.floor(sp.y); keys.push(row * 1024 - (lateral ? Math.abs(Math.floor(sp.x) + 0.5 - xc) : 0) + 6e-4); kind.push(5); ref.push(q); }); }
    const ord = Array.from(keys.keys()).sort((a, b) => keys[a] - keys[b]);   // stable: equal keys keep the list order (cells row by row, then the pillars)
    const cnt = { cells: 0, pillars: 0, polys: 0, culled, listed: ord.length };
    if (wantRails) cnt.rails = 0;
    if (o.tint === true) cnt.tint = { simple: 0, medio: 0, doble: 0 };
    if (LW) cnt.low = { cells: 0, walls: 0, strips: 0 };
    const E_ = (pts, rgb, tag) => { emit(pts, rgb, tag); cnt.polys++; };
    if (E0.s3.luz) E0.s3.luz.cur = FORMS ? E0.s3.luz.prepare(model) : null;
    const PS = (typeof window !== 'undefined' && window.__pass) || {}, AD = model.d.pack.adorno && PS.props !== false ? model.d.pack.adorno : null, AO = model.d.pack.adorno && PS.depth !== false ? (FORMS ? aoOf(model.formaView, AD, null) : aoOf(model, AD, o.sprite)) : null, PT = model.d.pack.adorno && typeof window !== 'undefined' ? (window.__pt === undefined ? 3 : window.__pt) : 0, TT = E0.s3.maquetaTex && E0.s3.maquetaTex.tone,
      ao = (i, c) => (AO && AO[i] < 1 ? (PT & 1 ? TT(c, AO[i] < 0.68 ? -2 : AO[i] < 0.9 ? -1 : 0) : shade(c, AO[i])) : c),
      faceC = (c, toneK, t) => (PT & 1 ? TT(c, toneK < 1 ? -2 : -1) : shade(c, (FRONT_TOP - FRONT_FOOT * t) * toneK)),
      low = (xx, yy) => (xx < 0 || yy < 0 || xx >= W || yy >= H || Number.isNaN(HT[yy * W + xx]) ? -1e9 : HT[yy * W + xx]);
    const inC = (x, y) => AD && x >= AD.carpet.x0 && x < AD.carpet.x1 && y >= AD.carpet.y0 && y < AD.carpet.y1, goldC = (x) => x < AD.carpet.x0 + AD.carpet.trim || x >= AD.carpet.x1 - AD.carpet.trim;
    const SHADE = new Map();
    if (FORMS && AD) { const put = (e) => { for (let y = Math.floor(e.y - e.ry); y <= Math.floor(e.y + e.ry); y++) for (let x = Math.floor(e.x - e.rx); x <= Math.floor(e.x + e.rx); x++) { const i = y * W + x; if (x < 0 || y < 0 || x >= W || y >= H) continue; if (!SHADE.has(i)) SHADE.set(i, []); SHADE.get(i).push(e); } };
      for (const r of AD.round) if (r.shadow) put({ x: r.cx + 0.6, y: r.cy - 0.2, rx: r.shadow, ry: r.shadow, h: r.z });
      for (const s of AD.sprites) put({ x: s.x + 0.25, y: s.y, rx: 1.75, ry: 0.85, h: s.h });
      if (o.sprite) put({ x: o.sprite.x + 0.25, y: o.sprite.y, rx: 1.75, ry: 0.85, h: o.sprite.h }); }
    const shadeAt = (i, hh) => { const l = SHADE.get(i); if (!l) return null; const on = l.filter((e) => Math.abs(e.h - hh) < 0.6); return on.length ? (a, b) => on.some((e) => ((a - e.x) / e.rx) ** 2 + ((b - e.y) / e.ry) ** 2 < 1) : null; };
    for (const n of ord) {
      if (kind[n] === 0) {
        const i = ref[n], x = i % W, y = (i - x) / W, hh = HT[i], c = CL[i], chk = CHK(x, y);
        if (LW && LW.rec.has(i)) { paintLow(LW.rec.get(i)); cnt.low.cells++; cnt.cells++; continue; }   // a low interior wall: its own boxes (top, south, lateral) and the freed strips
        let col; if (c === 1 || c === 2) col = shade(PAL[2][0], (1 + TERR * (ter[i] - 2)) * chk); else if (c === 3) col = shade(PAL[3][0], chk); else col = PAL[4][0].slice();
        const carpet = (c === 1 || c === 2) && inC(x, y); if (carpet) col = (goldC(x) ? AD.carpet.gold : AD.carpet.red).slice(); if (c === 1 || c === 2) col = ao(i, col);
        const mkTop = (ca, cb, s) => { if (cb < y + s && low(x, y - 1) < hh - 0.01) return 'L'; if (ca < x + s && low(x - 1, y) < hh - 0.01) return 'L'; if (ca > x + 1 - s && low(x + 1, y) < hh - 0.01) return 'L'; if (cb > y + 1 - s && low(x, y + 1) < hh - 0.01) return 2; return null; };
        E_([[x, y, hh], [x + 1, y, hh], [x + 1, y + 1, hh], [x, y + 1, hh]], col, { k: 'top', i, pt: PT, cloth: carpet, mk: mkTop, sh: SHADE.size ? shadeAt(i, hh) : null, ...TXO(c === 4 ? 'wallTop' : 'floor') });
        const hs = edge(i, hh, c, y + 1 < H ? nbT(i + W, 'N') : NaN), west = x + 0.5 >= xc, he = edge(i, hh, c, west ? (x > 0 ? nbT(i - 1, 'E') : NaN) : (x + 1 < W ? nbT(i + 1, 'W') : NaN)), fc = carpet ? shade(goldC(x) ? AD.carpet.gold : AD.carpet.red, 0.72) : PAL[c in PAL ? c : 1][1];
        const mkS = (ca, cb, s) => { const lim = Math.min(cb, hh) - 0.05; if (ca < x + s && low(x - 1, y) < lim) return 'L'; if (ca > x + 1 - s && low(x + 1, y) < lim) return 'L'; return null; };
        const mkL = (ca, cb, s) => { if (ca < y + s && low(x, y - 1) < Math.min(cb, hh) - 0.05) return 'L'; return null; };
        const band = (face, hi, lo, toneK, k) => { const m = Math.max(1, Math.ceil((hi - lo) / SLICE)); for (let j = 0; j < m; j++) { const h1 = hi - (hi - lo) * j / m, h2 = hi - (hi - lo) * (j + 1) / m, t = (j + 0.5) / m; E_([face(h1, 0), face(h1, 1), face(h2, 1), face(h2, 0)], faceC(fc, toneK, t), { k, i, pt: PT, cloth: carpet, mk: k === 'south' ? mkS : mkL, ...TXO('wallFace') }); } };
        if (hs < hh - 1e-6) band((z, e) => [x + e, y + 1, z], hh, hs, 1.0, 'south');
        if (he < hh - 1e-6) { const xe = west ? x : x + 1; band((z, e) => [xe, y + e, z], hh, he, LAT, 'lateral'); }
        cnt.cells++;
      } else if (kind[n] === 1) {
        const p = pillars[ref[n]], top = p.top, zb = p.z_base, cx = p.cx, cy = p.cy, hw = p.hw, pb = p.pbase, left = cx >= xc, sg = left ? -1 : 1, tn = M.hooks.tintOne ? 'medio' : p.tipo, tt = o.tint === true ? M.TYPE_TINT[tn] : null, PA = tt ? [tt.cap, tt.shaft] : PAL[5];   // PA: [cap, shaft] (the palette's, or the colours of the type with the pass on)
        if (cnt.tint && cnt.tint[p.tipo] !== undefined) cnt.tint[p.tipo]++;
        const wat = (z) => (M.hooks.noFlare ? hw * pb : hw * (pb + (1 - pb) * Math.max(0, 1 - ((top - z) / HYP.PILLAR_H) / FL) ** 2));
        const m = Math.max(2, Math.ceil((top - zb) / PIL_SLICE));
        for (let j = 0; j < m; j++) { const zt = top - (top - zb) * j / m, zl = top - (top - zb) * (j + 1) / m, wt = wat(zt), wl = wat(zl), k = FRONT_TOP - FRONT_FOOT * ((j + 0.5) / m);
          E_([[cx - wt, cy + wt, zt], [cx + wt, cy + wt, zt], [cx + wl, cy + wl, zl], [cx - wl, cy + wl, zl]], shade(PA[1], k), { k: 'shaft-s', i: p.id, ...TXO('shaft') });
          E_([[cx + sg * wt, cy - wt, zt], [cx + sg * wt, cy + wt, zt], [cx + sg * wl, cy + wl, zl], [cx + sg * wl, cy - wl, zl]], shade(PA[1], k * LAT), { k: 'shaft-l', i: p.id, ...TXO('shaft') }); }
        E_([[cx - hw, cy - hw, top], [cx + hw, cy - hw, top], [cx + hw, cy + hw, top], [cx - hw, cy + hw, top]], PA[0].slice(), { k: 'cap', i: p.id, ...TXO('cap') });
        cnt.pillars++;
      } else if (kind[n] === 6) {
        paintRound(AD.round[ref[n]], cam, o, E_, PT, TT);
      } else if (kind[n] === 4) {
        const b = AD.boxes[ref[n]], fire = b.k === 'fire', tx = fire ? null : b.tx;
        if (FORMS && b.shape) { paintShaped(b, xc, E_, faceC, PT, TT, TXO); continue; }
        const cloth = b.k === 'banner' || b.k === 'throne';
        const mkBS = (ca, cb, s) => { if (ca < b.x0 + s || ca > b.x1 - s || cb < b.z0 + s) return 'L'; return null; };
        const mkBL = (ca, cb, s) => { if (ca < b.y0 + s || cb < b.z0 + s) return 'L'; return null; };
        const mkBT = (ca, cb, s) => { if (ca < b.x0 + s || ca > b.x1 - s || cb < b.y0 + s) return 'L'; if (cb > b.y1 - s) return 2; return null; };
        const bandB = (face, toneK, k) => { const m = Math.max(1, Math.ceil((b.z1 - b.z0) / SLICE)); for (let j = 0; j < m; j++) { const h1 = b.z1 - (b.z1 - b.z0) * j / m, h2 = b.z1 - (b.z1 - b.z0) * (j + 1) / m, t = (j + 0.5) / m; E_([face(h1, 0), face(h1, 1), face(h2, 1), face(h2, 0)], fire ? b.rgb.slice() : faceC(b.rgb, toneK, t), { k, pt: PT, cloth, fold: b.k === 'banner', mk: k === 'south' ? mkBS : mkBL, ...(tx ? TXO(tx) : null) }); } };
        bandB((z, e) => [b.x0 + (b.x1 - b.x0) * e, b.y1, z], 1.0, 'south');
        { const xe = (b.x0 + b.x1) / 2 >= xc ? b.x0 : b.x1; if ((b.x0 + b.x1) / 2 >= xc ? xc < b.x0 : xc > b.x1) bandB((z, e) => [xe, b.y0 + (b.y1 - b.y0) * e, z], LAT, 'lateral'); }
        E_([[b.x0, b.y0, b.z1], [b.x1, b.y0, b.z1], [b.x1, b.y1, b.z1], [b.x0, b.y1, b.z1]], b.top.slice(), { k: 'top', pt: PT, cloth, mk: mkBT, ...(tx ? TXO(tx === 'shaft' ? 'cap' : tx) : null) });
      } else if (kind[n] === 5) {
        const sp = AD.sprites[ref[n]];
        for (const q of E0.s3.maquetaTex.spriteQuads(sp, E0.s3.maquetaTex.upOf(cam))) E_(q.pts, AD.guard_pal[q.ch], { k: 'sprite', ch: q.ch, fig: 1, g: q.g, at: [sp.x, sp.y + 0.5, sp.h + 2] });
      } else if (kind[n] === 3) {
        for (const q of E0.s3.maquetaTex.spriteQuads(sprite, sprite.up)) E_(q.pts, q.rgb, { k: 'sprite', ch: q.ch, fig: 1, g: q.g, at: [sprite.x, sprite.y + 0.5, sprite.h + 2] });
        cnt.sprite = 1;
      } else {
        /* a RAIL: a strip of RAIL_T cells inside its cell, flush with the edge `lado`, from the cell's height up by `baranda_alto` (a wall: the same face rules and colours as the cells above) */
        const r = railsOf[ref[n]], i = r.i, x = i % W, y = (i - x) / W, z0 = HT[i], z1 = z0 + (M.hooks.railWallH ? model.d.muro_alto : model.railH), t = M.RAIL_T, lado = M.hooks.railMirror ? [1, 0, 3, 2][r.lado] : r.lado;
        const bx0 = lado === 2 ? x + 1 - t : x, bx1 = lado === 3 ? x + t : x + 1, by0 = lado === 1 ? y + 1 - t : y, by1 = lado === 0 ? y + t : y + 1, fc = PAL[4][1];
        E_([[bx0, by0, z1], [bx1, by0, z1], [bx1, by1, z1], [bx0, by1, z1]], PAL[4][0].slice(), { k: 'rail-top', i, side: r.lado, ...TXO('wallTop') });
        const m = Math.max(1, Math.ceil((z1 - z0) / SLICE));
        const band = (face, toneK, k) => { for (let j = 0; j < m; j++) { const h1 = z1 - (z1 - z0) * j / m, h2 = z1 - (z1 - z0) * (j + 1) / m, tj = (j + 0.5) / m; E_([face(h1, 0), face(h1, 1), face(h2, 1), face(h2, 0)], shade(fc, (FRONT_TOP - FRONT_FOOT * tj) * toneK), { k, i, side: r.lado, ...TXO('wallFace') }); } };
        band((z, e) => [bx0 + (bx1 - bx0) * e, by1, z], 1.0, 'rail-south');
        { const xe = (bx0 + bx1) / 2 >= xc ? bx0 : bx1; band((z, e) => [xe, by0 + (by1 - by0) * e, z], LAT, 'rail-lateral'); }
        cnt.rails++;
      }
    }
    if (E0.s3.luz) E0.s3.luz.cur = null;
    return cnt;
  };

  /* the paint list as data (tests): [{ pts: [[sx, sy, z] x4], rgb, tag }] in paint order, z = the camera-plane distance of the vertex (1 / z is affine on the screen: a z-buffer can interpolate it) */
  M.plan = function (model, cam, o) {   // o = { w, h, tint?, rails?, low? }
    const list = [], zOf = (x, y, hh) => cam.D - cam.depth(x, y, hh);
    const st = M.paint(model, cam, o, (pts, rgb, tag) => { list.push({ pts: pts.map(([x, y, z]) => { const s = cam.p(x, y, z); return [s[0], s[1], zOf(x, y, z)]; }), rgb, tag }); });
    return { list, stats: st };
  };

  if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('keydown', (e) => { if (e.key === '3' || e.key === '4') { const u = window.__forma === undefined ? 1 : window.__forma; window.__forma = u ^ (e.key === '3' ? 1 : 2); if (window.__evo && window.__evo.draw) window.__evo.draw(); return; } if (e.key !== '1' && e.key !== '2') return; const v = window.__pt === undefined ? 3 : window.__pt; window.__pt = v ^ +e.key; if (window.__evo && window.__evo.draw) window.__evo.draw(); });

  /* the canvas render: same panel setup as E.render (DPR, vertical gradient), the data painted through `makeCam(view)` (Cam 6 / T_lambda), the hero last; seams between neighbouring polygons are closed with a 0.6 px stroke of the same colour */
  M.render = function (cv, model, S, P, view, O, X) {   // X = { tint, rails, low }: the three optional passes (absent = off = the picture of before; low = { h, w } in H and the width factor)
    const t0 = performance.now(), w = cv.clientWidth, h = cv.clientHeight, dpr = window.devicePixelRatio || 1;
    if (cv.width !== (w * dpr | 0) || cv.height !== (h * dpr | 0)) { cv.width = w * dpr; cv.height = h * dpr; }
    const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const bg = ctx.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#2a2540'); bg.addColorStop(1, '#171424'); ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    const cam = E0.makeCam(S, P, view, w, h); ctx.lineJoin = 'round'; ctx.lineWidth = 0.6;
    const TX = X && X.tex && E0.s3.maquetaTex ? X.tex : null, sprite = TX && O && O.hero ? { x: O.hero.x, y: O.hero.y, h: O.hero.feet } : null;   // HD-2D texture: X.tex = E.s3.maquetaTex.set(P, custom); the sprite replaces the hero placeholder
    let texels = 0;
    const polys = [], PSR = window.__pass || {}, wantDepth = !!(model.d.pack.adorno && PSR.depth !== false && cam.depth);
    const st = M.paint(model, cam, { w, h, tint: !!(X && X.tint), rails: !!(X && X.rails), low: X && X.low ? X.low : null, tex: !!TX, sprite }, (pts, rgb, tag) => { if (cam.cull && cam.cull(pts)) return; const raw = rgb, LZ = E0.s3.luz && E0.s3.luz.cur; if (LZ && !(tag && tag.fl)) rgb = LZ.flat(pts, rgb, tag); if (wantDepth) { let ws = 0; const sc = []; for (let k = 0; k < 4; k++) { const q = cam.p(pts[k][0], pts[k][1], pts[k][2]); sc.push(q[0], q[1]); ws += cam.D - cam.depth(pts[k][0], pts[k][1], pts[k][2]); } polys.push({ s: sc, w: ws / 4 }); } const c = `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`; ctx.fillStyle = ctx.strokeStyle = c; ctx.beginPath(); for (let k = 0; k < 4; k++) { const s = cam.p(pts[k][0], pts[k][1], pts[k][2]); if (k) ctx.lineTo(s[0], s[1]); else ctx.moveTo(s[0], s[1]); } ctx.closePath(); ctx.fill(); ctx.stroke();
      if (TX && tag && tag.tx) texels += E0.s3.maquetaTex.drawFace(ctx, cam, pts, raw, tag, TX); });
    if (O && O.hero && E0.stage && !sprite) E0.stage.drawHero(ctx, cam, O.hero);
    if (wantDepth) depthPass(cv, ctx, polys, cam.D, w, h, dpr);
    if (model.d.pack.adorno) { const v = window.__pt === undefined ? 3 : window.__pt, t = `1: tonos planos ${v & 1 ? 'SI' : 'no'}  ·  2: contorno ${v & 2 ? 'SI' : 'no'}  ·  3: formas redondas ${formsOn() ? 'SI' : 'no'}  ·  4: desenfoque lejano ${blurOn() ? 'SI' : 'no'}${model.d.pack.sombra && E0.s3.luz ? `  ·  5: relieve (mapa normal) ${E0.s3.luz.bits() & 1 ? 'SI' : 'no'}  ·  6: tinte ${E0.s3.luz.bits() & 2 ? 'SI' : 'no'}` : ''}`; ctx.font = '12px sans-serif'; const tw = ctx.measureText(t).width; ctx.fillStyle = 'rgba(0,0,0,0.65)'; ctx.fillRect(8, h - 30, tw + 16, 22); ctx.fillStyle = '#ffe9a8'; ctx.fillText(t, 16, h - 15); }
    return Object.assign(st, { w, h, ms: performance.now() - t0, cam, texels });
  };
})(window.EVO = window.EVO || {});
