/* STAGE 5 (mode 7), V1 "SCENE": the geometry of the 2.5D pass for ONE room of a DAC3 window (docs/crystallizers/07-stage5/README.md, D1-D10 and section 5; port of mock/gen25d_chain.py stages A-D, the golden numbers are in mock/golden/).
   PURE and READ-ONLY: `E.s5.scene.build(S, roomId, opts)` reads the output of `E.s3.shape` (S.fine, block, void, nowalk, roomMap, region, levelH, stairs, W, H) and returns NEW arrays; it never writes into S and calls nothing of the DAC chain (no `E.shape`, no `E.s3.*` function): it is data in, data out.
   Pipeline (the letters of the mock): crop of the room + 4 tiles around it, turned 180 deg (yaw 180: the high terrace at the back; outside the map = blocked ground) -> terraces from levelH -> the gates (walkable tiles of the room that touch walkable tiles of another room)
   -> the expanded connector of every DAC stair (w(D) x run(D) tiles; if it does not fit, the vessel grows over blocked / non-walkable tiles of the SAME room, never over another room or void) -> heights (ramp inside the connector) -> walls (rail 3 cells when the floor is behind it, wall 5.81 cells elsewhere), doorways (2 backlit tiles outside every gate),
   pillars by rule -> the TILE PAINTER id buffer (no colour: which tile owns each pixel) -> floor visibility (the share of each walkable tile's area that stays visible) -> the route check (BFS with the climb limit over the converted heights against the DAC region).
   CONSTANTS (`SC.HYP`): every number is a PROVISIONAL hypothesis of the mock (the SNES numbers of A1052 / A1060 and the calibrations of [R]); one named constant each, change here and nowhere else. `ps` = cells of 8 px per DAC tile (2 = one DAC tile is one 16 px SNES tile, the default).
   TIE RULE: the wall base height and the pillar base come from the nearest walkable tile; on a tie of distance the tile with the smallest x, then the smallest y (this reproduces scipy's feature transform on the 10 masks of the golden: 0 exceptions in 235 ties; any nearest tile is equally valid for the look). */
(function (E0) {
  const E = E0.s5; if (!E || !E.xform) throw new Error('src/s5/scene.js must be loaded after src/s5/ns.js and src/s5/xform.js');
  const SC = E.scene = {};
  const HYP = SC.HYP = {
    PS: 2,                                            // plan scale: cells of 8 px per DAC tile
    CELL: E.xform.CELL,                               // px per cell (one number, src/s5/xform.js)
    PITCH: E.xform.ANGLE,                             // deg: the view angle lives in src/s5/xform.js (the ONLY place it is written; V14)
    HERO_CELLS: 4,                                    // 32 px
    WALL_H: 5.81,                                     // cells, A1052 (47 px)
    PILLAR_H: 7.77,                                   // cells, A1052 (62 px)
    RAIL_H: 3,                                        // cells: the camera-facing wall is a 3-cell rail (24 px), A1060 / A1061
    STAIR_EXAG_K: 0,                                  // V18a (module level, no UI until [U] chooses): the length of a fitted stair grows with the vertical exaggeration, D = D0 (1 + (exag - 1) K): 0 = the length of before (option A, byte for byte), 0.5 = B, 1 = C (the same slope as at exag 1)
    STAIR_EXAG_TREADS: true,                          // V20: ON by default ([U] 2026-12-07 03:29 "escaleras D para simplificar"; exag 1 draws the same pixels, D only acts with exag > 1). V18a option D: the treads per tile grow with the exaggeration (the riser keeps its height), the length stays
    TER_JUMP: 5.81,                                   // PROV: a terrace jump reads as one wall height
    K_DIRECT: 5.81 / 4,                               // V13 (opts.direct): cells per DAC height unit = TER_JUMP at the mock's terH 4, so terH 4 is the V11 build and any other terH / subH scales from there
    SUB_FRAC: 0.22,                                   // DAC subH rule (0.22 terH)
    CLIMB_SUBS: 2,                                    // up to 2 sub-terraces without a stair (CLAUDE.md, provisional)
    BRIDGE_FRAC: 0.45,                                // a level whose offset inside its terrace is above 0.45 terH is a bridge / stair level
    MARGIN: 4,                                        // tiles of crop around the room
    WALL_T_CELLS: 2,                                  // thin wall thickness in cells
    PILLAR_CELLS: 2,                                  // pillar base in cells (2x2)
    PILLAR_MIN_RUN_CELLS: 6, PILLAR_EVERY_CELLS: 12,  // pillar rule: ends of straight wall runs of >= 6 cells + every <= 12 cells + gate jambs
    PILLAR_GAP_CELLS: 6,                              // V10 (opts.pillarRule, README 1.11): the free space between the edges of two kept pillars; PROV = the 5F's "separation >= 6 between tops" (v4.6), read edge to edge
    DOOR_TILES: 2,                                    // doorway: tiles of backlit opening outside every gate
    RAIL_LOOK_ROWS: 4                                 // a wall tile has "floor behind it" when walkable ground lies in the 4 rows above in its column
  };
  /* V6 RELIEF (README 1.7), PROV: ZH = the gain on the HEIGHT term of the depth Z (the pass sees heights ZH times taller; the screen position and the walkable heights do not change). The camera sits Z_NEAR = 84 cells away, so two terraces 5.5 cells
     apart differ by about 5 % in 1 / Z and their floors shift 2-5 px at the extreme pose against 24 for a wall: they do not read as different heights. The gain widens that gap; 1 = the mock. */
  SC.RELIEF = { ZH: 3.0 };
  /* TALUD (README 1.8), the converter's adjustment that gives perspective to the hard planimetric view ([U], 2026-12-01 05:13: the walls are thick vertical lines, with talud they lean; it also gives thickness to walls and pillars).
     NOTHING in the project defines "talud 2" numerically, so every number is a PROVISIONAL reading of ours, chosen by looking at the shots:
       WALL (27-nov 03:16-03:26, "talud 2", "un cuadrado grande al que se le corta la punta ... mas grande hacia los pies"): the top of a wall tile is inset by WALL * UNIT_CELLS cells (1 * 0.25 = 0.25 cell = 2 px) on every lateral side that touches
            no wall / pillar; the foot stays flush with the tile. UNIT_CELLS is OUR unit: "talud 1" = 0.25 cell, "talud 2" = 0.5 cell. A wall of 1 tile is 16 px wide at PS 2: WALL 2 (4 px a side) was tried first and read as spikes with a staircase
            lean edge and dark slivers (rooms 17 and 6), so the default is WALL 1; both are one constant (tools/s5_talud_sheet.js, TALUD_WALL=2 to see it).
       PILLAR (27-nov 16:07 / 16:54, "ancho en el top y delgado en la base", gradient 0 -> 3): the cap keeps the tile width, the shaft narrows to PILLAR_BASE of it over the top PILLAR_FLARE of its height (quadratic: a capital) and is straight below. PILLAR_BASE was 3.086 / 6 = 0.51 (the base and top widths of the v4.6 pillars), which read as a nail with a cap on our 2 x 2 cell pillars; [U] preferred 0.70 on a sheet of 0.51 | 0.70 | 0.85 (2026-12-01 13:28) and asked for a slider: `opts.taludPillar` (0.3 .. 1, absent = PILLAR_BASE) is the page's slider. */
  /* V7.2 FLOOR STEPS ([U], 2026-12-01 14:30, "aun no veo el trabajo sobre el piso y los sub terrazas"; opts.taludSub): a FLOOR tile (class 1 / 2) that stands higher than a floor tile at its left or right gets the same cut corner as a wall: SUB_UNIT * UNIT_CELLS cells (1 * 0.25 = 2 px) of inset on that side
     and a lateral face down to the height of the lower tile. SUB_MIN_DROP (cells, PROV): the smallest step that leans; the sub-terrace step of the rooms is 1.28 cells and the next one 3.25, anything below half a cell would only open a notch at the corner without a face to show. */
  SC.DRESS = { strata: 0.34, lip: 0.22, minJump: 0.5, rockJump: 1.5, tallJump: 2.2, foot: 0.55 };   // V16 C: the numbers of dressWall / dressFoot of src/render.js (DR), unchanged
  SC.TALUD = { WALL: 1, UNIT_CELLS: 0.25, PILLAR_BASE: 0.7, PILLAR_FLARE: 0.35, PILLAR_BASE_MIN: 0.3, SUB_UNIT: 1, SUB_MIN_DROP: 0.5 };
  /* V7.3b STAIR RAILS (README 1.8, checklist B6: low railings on both flanks of the stairs, RAIL_H = 3 cells; opts.rails, needs the relief): on the two OUTER columns of every stair that DROPS a thin rail stands. PROV: W_PX = the width of its top strip (3 px of a 16 px tile),
     LEAN_PX = the lateral face of the talud on its inner side (1 px; only with opts.talud). A per-pixel mask over the id buffer (paint.rail: 1 top, 2 end face, 3 lateral), the tile grid does not change. */
  SC.RAILS = { W_PX: 3, LEAN_PX: 1 };
  /* V13 PLATES (README 1.14, [U] 2026-12-02 14:57: the sub-terraces of the floor as stacked LAYERS, the main tool of the diorama; opts.plates, absent = the V11 build byte for byte): every number is PROV, chosen by looking.
       TONE     = L3, the lift of a sub-level inside its terrace (DAC3's rule: +-0.05 per level around the middle one);
       RIM      = L2, px of the band LEFT of a higher floor plate that shows the plate's side (the plate's tone x RIM_K), LIP = the light line (x 1 + LIP) on the plate's own left-most column;
       SHADOW   = L1, px of soft darkening beyond the rim and under the front face, SHADOW_K at the contact; where both reach (an inside corner) they ADD, up to SHADOW_CAP;
       MIN_DROP = cells, the smallest step that gets any of them (a sub-terrace step is 1.28 cells). */
  SC.PLATES = { RIM: 3, SHADOW: 4, SHADOW_K: 0.30, SHADOW_CAP: 0.70, RIM_K: 0.70, LIP: 0.10, TONE: 0.05, MIN_DROP: 0.5 };
  const NB = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const pyRound = (x) => { const f = Math.floor(x), d = x - f; return d < 0.5 ? f : d > 0.5 ? f + 1 : (f % 2 === 0 ? f : f + 1); }; // half to even, like Python / numpy (the mock)
  /* V14 X3: the fill rule of the polygon painter (pure, exposed for the test): calls put(r, c) for every pixel of the polygon `pts` (px, [u, v] pairs) inside a Hp x Wp buffer; returns the count. See the comment at the polygon painter of the build. */
  SC.polyRows = (pts, Hp, Wp, put) => { let vmin = Infinity, vmax = -Infinity; for (const q of pts) { if (q[1] < vmin) vmin = q[1]; if (q[1] > vmax) vmax = q[1]; }
    const r0 = Math.max(0, pyRound(vmin)), r1 = Math.min(Hp, pyRound(vmax)); let cnt = 0, np = pts.length;
    for (let r = r0; r < r1; r++) { const yc = Math.min(Math.max(r + 0.5, vmin), vmax - 1e-9); let xl = Infinity, xr = -Infinity;
      for (let k = 0; k < np; k++) { let a = pts[k], b = pts[(k + 1) % np]; if (a[1] === b[1]) continue; if (a[1] > b[1] || (a[1] === b[1] && a[0] > b[0])) { const t = a; a = b; b = t; }
        if (yc >= a[1] && yc < b[1]) { const x = a[0] + (b[0] - a[0]) * (yc - a[1]) / (b[1] - a[1]); if (x < xl) xl = x; if (x > xr) xr = x; } }
      if (xl > xr) continue; const c0 = Math.max(0, pyRound(xl)), c1 = Math.min(Wp, pyRound(xr));
      for (let c = c0; c < c1; c++) { put(r, c); cnt++; } }
    return cnt; };
  const connW = (D) => 2 + pyRound(D / 2);             // w(D): calibration of [R] (hypothesis)
  const connRun = (D) => pyRound(D + 1);               // run(D)
  SC.connW = connW; SC.connRun = connRun;

  SC.build = function (S, room, opts) {
    opts = opts || {};
    // V8 (PLANO COMUN, README 1.9): `room` is a room id (the scene of ONE room, as in V1-V7.6) or a LIST of room ids (ONE scene over all of them: their borders are floor, the walls close only what is not floor of the set)
    const many = Array.isArray(room); if (many && !room.length) throw new Error('E.s5.scene.build: an empty list of rooms');
    const rooms = many ? room.slice() : [room], RS = new Set(rooms), rid = rooms[0];
    const K = opts.k > 1 ? Math.round(opts.k) : 1;   // V19 (README 1.22, E.s5.model): S is the shape REFINED k times (every tile is k x k sub-tiles, W and H are k x the map's): the scene is built on the sub-tiles with ps' = ps / k, so a sub-tile is the cell of PS 1 and a whole tile still measures the same on screen; absent / 1 = the scene of before, byte for byte. Everything that is counted in tiles below is multiplied by K (margin, doorway, rail look, the search radii of the drop tiles); the pillar rule and the stair rows are in cells and already follow ps'
    const ps = (opts.ps == null ? HYP.PS : opts.ps) / K, terH = opts.terH;
    // V14 (README 1.15): ONE conversion T of the 2.5D pass. T0 = the geometry one (orientation, px per tile); TP (built once OFF is known, below) = the one that places and reads back pixels. opts.conv absent = 'c' = Stage 5 as it was, byte for byte
    const CONV = opts.conv == null ? 'c' : opts.conv, T0 = E.xform.make(CONV, { ps, mirror: opts.convMirror === true }), YAW = opts.yaw == null ? 2 : opts.yaw;
    const NEWROW = CONV !== 'c';   // fondo / piso: the polygon painter below; V15 X4 (README 1.16): the effects (talud, plates, stair rails and treads) are re-derived in WORLD units and projected through T (the floor-step lean, V7.2, is the only one that stays off there: the plates replace it)
    if (!(terH > 0)) throw new Error('E.s5.scene.build: opts.terH (P.terH of the shape) is required');
    const doExpand = opts.expand !== false, doWalls = opts.walls !== false, doPillars = doWalls && opts.pillars !== false;
    const talud = opts.talud === true;             // TALUD: the talud option (README 1.8); absent / false = the mock byte for byte
    const PBASE = typeof opts.taludPillar === 'number' && Number.isFinite(opts.taludPillar) ? Math.min(1, Math.max(SC.TALUD.PILLAR_BASE_MIN, opts.taludPillar)) : SC.TALUD.PILLAR_BASE;   // the width of the talud pillar shaft over its cap (the page's slider); a non-number is ignored
    const WALLK = typeof opts.taludWall === 'number' && Number.isFinite(opts.taludWall) ? Math.min(2, Math.max(0, opts.taludWall)) : SC.TALUD.WALL;   // the lean of the walls in the talud unit (the page's "Talud: walls" slider, 0 .. 2); a non-number is ignored
    const LEAN = talud && WALLK > 0 ? Math.max(1, Math.round(WALLK * SC.TALUD.UNIT_CELLS * HYP.CELL)) : 0;   // px of inset of a leaning wall top, per lateral side (0 = plain boxes)
    const WPX = ps / (2 * T0.uX), LEANW = NEWROW && talud && WALLK > 0 ? WALLK * SC.TALUD.UNIT_CELLS * HYP.CELL * WPX : 0;   // V15 X4: tiles per px of the screen at PS 2 (the px sliders of the page, converted ONCE to world units through T: the same size on the screen at PS 2); LEANW = the lean of a wall top in tiles (the row c keeps LEAN in px)
    const sub = talud && opts.taludSub === true && !NEWROW;   // V7.2: the lean of the floor steps (opt-in at module level: absent = the V7.1 build byte for byte)
    const SUBK = typeof opts.taludSubK === 'number' && Number.isFinite(opts.taludSubK) ? Math.min(2, Math.max(0, opts.taludSubK)) : 1;   // V7.4: the slider of the floor-step lean in the walls' unit (1 = 2 px a side = the V7.2 default, 0 = none, 2 = 4 px)
    const LEAN_SUB = sub && SUBK > 0 ? Math.max(1, Math.round(SC.TALUD.SUB_UNIT * SUBK * SC.TALUD.UNIT_CELLS * HYP.CELL)) : 0;
    const overlap = talud && opts.taludOverlap === true;   // V7.1: the wall under every talud pillar is drawn too (opt-in at module level: absent = the V7 build byte for byte)
    const pRule = doWalls && doPillars && opts.pillarRule === true, PGAP = typeof opts.pillarGap === 'number' && Number.isFinite(opts.pillarGap) ? Math.min(32, Math.max(0, opts.pillarGap)) : HYP.PILLAR_GAP_CELLS;   // V10: thin the pillars of the mock's rule (opt-in at module level: absent = the V9 build byte for byte)
    const relief = opts.relief === true;           // V6: the relief option (README 1.7); absent / false = the mock byte for byte
    const roomTint = opts.roomTint === true;       // V12: the room tint option (README 1.13): the scene hands the painter the room of every cell (a colour pass, no geometry); absent / false = the V11 build byte for byte
    const rails = relief && opts.rails === true;   // V7.3b: the stair rails (opt-in at module level, they need the relief: absent = the V7.3a build byte for byte)
    const PLO = opts.plates && typeof opts.plates === 'object' ? opts.plates : {};
    const plates = opts.plates ? (() => { const o = { ...SC.PLATES }; for (const k of Object.keys(o)) if (typeof PLO[k] === 'number' && Number.isFinite(PLO[k]) && PLO[k] >= 0) o[k] = PLO[k]; o.RIM = Math.round(o.RIM); o.SHADOW = Math.round(o.SHADOW); return o; })() : null;   // V13: the layered floor (opt-in at module level: absent = the V11 build byte for byte); a non-number is ignored
    const W = S.W, H = S.H, levelH = S.levelH, NL = levelH.length;
    const CELL = HYP.CELL, DYT = T0.vY, CT = T0.uX;
    const PT = Math.max(1, pyRound(HYP.PILLAR_CELLS / ps)), WALL_T = Math.max(1, Math.ceil(HYP.WALL_T_CELLS / ps));
    // V13 DIRECT HEIGHT (README 1.14, [U] 2026-12-02: "la conversion de eso a 2.5 es directa"; opts.direct, absent = the V11 build byte for byte): ONE scale, K_DIRECT cells per DAC height unit, so P.terH and P.subH of the shape act on the scene as they do in DAC.
    // Without it every height is rescaled by TER_JUMP / terH and a terrace is always 5.81 cells, whatever terH is. opts.subH (P.subH of the shape) sets the climb limit in cells; absent = the DAC rule 0.22 terH.
    const direct = opts.direct === true, TJ = HYP.TER_JUMP, EXAG = direct && typeof opts.exag === 'number' && Number.isFinite(opts.exag) && opts.exag > 0 ? opts.exag : 1;   // V16: the vertical exaggeration of the scene (opts.exag, only with the direct height; 1 = the scene of before, byte for byte): every height of the world (terraces, sub-terraces, walls, the climb limit) is multiplied by it before T; tiles, connectors, route and connectivity do not change
    const KSC = (direct ? HYP.K_DIRECT : TJ / terH) * EXAG;
    const SUBH = direct && typeof opts.subH === 'number' && Number.isFinite(opts.subH) && opts.subH > 0 ? opts.subH : HYP.SUB_FRAC * terH;
    const CLIMB = direct ? HYP.CLIMB_SUBS * SUBH * KSC : HYP.CLIMB_SUBS * HYP.SUB_FRAC * TJ;
    // ---------------------------------------------------------------- the crop of the room, turned 180 deg
    let xmin = 1e9, xmax = -1, ymin = 1e9, ymax = -1;
    for (let i = 0; i < W * H; i++) if (RS.has(S.roomMap[i])) { const x = i % W, y = (i / W) | 0; if (x < xmin) xmin = x; if (x > xmax) xmax = x; if (y < ymin) ymin = y; if (y > ymax) ymax = y; }
    if (xmax < 0) throw new Error(`E.s5.scene.build: room ${many ? rooms.join(',') : rid} has no tile in this shape`);
    const M = HYP.MARGIN * K, x0 = xmin - M, x1 = xmax + M, y0 = ymin - M, y1 = ymax + M;
    const FR = E.xform.yaw(YAW, { x0, x1, y0, y1 }), Wc = FR.Wc, Hc = FR.Hc, N = Wc * Hc, toMap = FR.toMap, toC = FR.toC;   // the frame of the view: yaw 2 (180 deg) = today's x = x1 - cx, y = y1 - cy
    const toMapT = K > 1 ? (cx, cy) => { const [x, y] = toMap(cx, cy); return [Math.floor(x / K), Math.floor(y / K)]; } : toMap, toCT = K > 1 ? (tx, ty) => toC(tx * K + (K >> 1), ty * K + (K >> 1)) : toC;   // V19: the MAP (tile) coordinates the page, the route and the marks speak; toMap / toC of the frame itself are in sub-tiles (the crop of S, which is S_k)
    const crop = (a, fill, T) => { const o = new T(N); for (let cy = 0; cy < Hc; cy++) for (let cx = 0; cx < Wc; cx++) { const [x, y] = toMap(cx, cy); o[cy * Wc + cx] = (x >= 0 && x < W && y >= 0 && y < H) ? +a[y * W + x] : fill; } return o; };
    const none = new Uint8Array(W * H); // a shape without the rooms layer has no nowalk / region: nothing is non-walkable, one region
    const fineC = crop(S.fine, 0, Int32Array), blockC = crop(S.block, 1, Uint8Array), voidC = crop(S.void || none, 0, Uint8Array), nowC = crop(S.nowalk || none, 1, Uint8Array), rmC = crop(S.roomMap, 0, Int32Array), regC = crop(S.region || none, -1, Int32Array);
    const stairOf = new Map();
    S.stairs.forEach((s, k) => { for (const t of s.bottom) stairOf.set(t, k); for (const t of s.top) stairOf.set(t, k); for (const st of (s.steps || [])) for (const t of st.tiles) stairOf.set(t, k); });
    const stairC = new Int32Array(N).fill(-1);
    for (const [t, k] of stairOf) { const yy = (t / W) | 0, xx = t % W; if (yy >= y0 && yy <= y1 && xx >= x0 && xx <= x1) { const [qx, qy] = toC(xx, yy); stairC[qy * Wc + qx] = k; } }
    const mine = new Uint8Array(N), walkN = new Uint8Array(N), otherWalk = new Uint8Array(N);
    for (let i = 0; i < N; i++) { const free = !blockC[i] && !nowC[i] && !voidC[i]; mine[i] = RS.has(rmC[i]) ? 1 : 0; walkN[i] = mine[i] && free ? 1 : 0; otherWalk[i] = !RS.has(rmC[i]) && rmC[i] !== 0 && free ? 1 : 0; }
    // terraces from levelH: the global terrace of a level, and the bridge / stair levels
    const clipL = (v) => v < 0 ? 0 : v > NL - 1 ? NL - 1 : v;
    const ter = new Int32Array(N), isBridge = new Uint8Array(N), hfl = new Float64Array(N);
    for (let i = 0; i < N; i++) { const l = clipL(fineC[i]), lv = levelH[l]; ter[i] = Math.floor(lv / terH + 1e-6); isBridge[i] = (lv % terH) > HYP.BRIDGE_FRAC * terH ? 1 : 0; hfl[i] = lv * KSC; }
    // V13 L3: the tone of every sub-level inside its terrace = 1 + TONE (rank - (count - 1) / 2) over the NON-bridge levels of that terrace (the levels of the whole shape, so a room does not change its tones with its neighbours)
    let subTone = null;
    if (plates) { const rk = new Float32Array(NL).fill(1), by = new Map();
      for (let l = 0; l < NL; l++) { const lv = levelH[l]; if ((lv % terH) > HYP.BRIDGE_FRAC * terH) continue; const t = Math.floor(lv / terH + 1e-6); if (!by.has(t)) by.set(t, []); by.get(t).push(l); }
      for (const [, ls] of by) { ls.sort((a, b) => levelH[a] - levelH[b]); ls.forEach((l, k) => { rk[l] = 1 + plates.TONE * (k - (ls.length - 1) / 2); }); }
      subTone = new Float32Array(N).fill(1); for (let i = 0; i < N; i++) if (!isBridge[i]) subTone[i] = rk[clipL(fineC[i])]; }
    // ---------------------------------------------------------------- gates
    const gatePairs = [], gmask = new Uint8Array(N);
    for (let y = 0; y < Hc; y++) for (let x = 0; x < Wc; x++) { if (!walkN[y * Wc + x]) continue;
      for (const [dx, dy] of NB) { const xx = x + dx, yy = y + dy; if (xx >= 0 && xx < Wc && yy >= 0 && yy < Hc && otherWalk[yy * Wc + xx]) { gatePairs.push({ a: [x, y], b: [xx, yy], r: rmC[yy * Wc + xx] }); gmask[y * Wc + x] = 1; } } }
    const glab = new Int32Array(N); let ng = 0; const gates = [];
    for (let y = 0; y < Hc; y++) for (let x = 0; x < Wc; x++) { const i = y * Wc + x; if (!gmask[i] || glab[i]) continue; ng++; glab[i] = ng; const st = [i];
      while (st.length) { const c = st.pop(), cx = c % Wc, cy = (c / Wc) | 0; for (const [dx, dy] of NB) { const xx = cx + dx, yy = cy + dy; if (xx >= 0 && xx < Wc && yy >= 0 && yy < Hc) { const j = yy * Wc + xx; if (gmask[j] && !glab[j]) { glab[j] = ng; st.push(j); } } } } }
    for (let g = 1; g <= ng; g++) gates.push({ tiles: [], rooms: [], outs: [], cx: 0, cy: 0 });
    for (let y = 0; y < Hc; y++) for (let x = 0; x < Wc; x++) { const l = glab[y * Wc + x]; if (l) gates[l - 1].tiles.push([x, y]); }
    const pairsAt = new Map(); // tile key -> the pairs whose own tile it is, in pair order
    for (const p of gatePairs) { const k = p.a[1] * Wc + p.a[0]; if (!pairsAt.has(k)) pairsAt.set(k, []); pairsAt.get(k).push(p); }
    for (const g of gates) { const rs = new Set(), os = new Map(); for (const [x, y] of g.tiles) for (const p of pairsAt.get(y * Wc + x)) { rs.add(p.r); os.set(p.b[1] * Wc + p.b[0], p.b); }
      g.rooms = [...rs].sort((a, b) => a - b); g.outs = [...os.entries()].sort((a, b) => a[0] - b[0]).map((e) => e[1]); g.cx = g.tiles.reduce((s, t) => s + t[0], 0) / g.tiles.length; g.cy = g.tiles.reduce((s, t) => s + t[1], 0) / g.tiles.length; }
    // ---------------------------------------------------------------- expanded connectors (a local carve of the DAC stair)
    const inb = (x, y) => x >= 0 && x < Wc && y >= 0 && y < Hc;
    const stairHere = []; { const seen = new Set(); for (let i = 0; i < N; i++) if (stairC[i] >= 0 && walkN[i]) seen.add(stairC[i]); stairHere.push(...[...seen].sort((a, b) => a - b)); }
    const exp = [];
    const fit = opts.stairFit === true && doExpand;   // V13: the stairs fitted to their two levels (opt-in at module level)
    const routeC = new Set(); if (fit && opts.route) for (const t of opts.route) { const [qx, qy] = toC(t % W, (t / W) | 0); if (inb(qx, qy)) routeC.add(qy * Wc + qx); }   // the route tiles in crop coordinates: a column the route walks is never dropped
    const SLEN = typeof opts.stairLen === 'number' && Number.isFinite(opts.stairLen) ? Math.min(1, Math.max(0.25, opts.stairLen)) : 1;   // V7.6: the length of the expanded stairs over the DAC one (0.25 .. 1, absent = 1 = the V7.4 build byte for byte)
    for (const k of stairHere) {
      const s = S.stairs[k], bt = s.bottom.concat(s.top), all = bt.concat(...(s.steps || []).map((st) => st.tiles));
      const cols = [...new Set(bt.map((i) => toC(i % W, (i / W) | 0)[0]))].sort((a, b) => a - b), rows = [...new Set(all.map((i) => toC(i % W, (i / W) | 0)[1]))].sort((a, b) => a - b);
      // V13 STAIR FIT (README 1.14, opts.stairFit; absent = the V11 build byte for byte): the length from the REAL jump between the levels the stair joins, the width from the native columns that have a landing above them (see below)
      const cidx = (t) => { const [qx, qy] = toC(t % W, (t / W) | 0); return qy * Wc + qx; };
      const D = fit ? Math.max(1, (s.top.reduce((a, t) => a + hfl[cidx(t)], 0) / s.top.length - s.bottom.reduce((a, t) => a + hfl[cidx(t)], 0) / s.bottom.length) / EXAG) : TJ,   /* V18a: DL = the length the stair is asked for (D0 (1 + (exag - 1) K)); K = 0 gives D0 */ DL = fit && EXAG > 1 && HYP.STAIR_EXAG_K > 0 ? Math.max(1, (s.top.reduce((a, t) => a + hfl[cidx(t)], 0) / s.top.length - s.bottom.reduce((a, t) => a + hfl[cidx(t)], 0) / s.bottom.length) / EXAG) * (1 + (EXAG - 1) * HYP.STAIR_EXAG_K) : null,   /* V16: the stair is fitted to the jump of the scene BEFORE the exaggeration: a taller scene has the same footprints (a stretch, not another stair) */ w = Math.ceil(connW(D) / ps); const runL = Math.ceil(connRun(D) / ps); let run = runL;
      if (SLEN < 1) run = Math.max(1, Math.round(runL * SLEN));   // V7.6: the stair is cut at its LOW end (the first row stays), min 1 row; the profile below spreads the same drop over the fewer rows
      const rHigh = rows[0]; let c0, c1, drop = [], fitInfo = null;
      { const cx = pyRound(cols.reduce((a, b) => a + b, 0) / cols.length); c0 = cx - Math.floor(w / 2); c1 = c0 + w - 1; }   // the mock's window: w columns centred on the stair
      if (fit) { fitInfo = { D, native: cols.slice() }; c0 = cols[0]; c1 = cols[cols.length - 1];   // by default (a stair entered from the side, or the route walks a column) the stair keeps ALL its native columns: no native tile is left beside it
        const good = cols.map((x) => { const j = (rHigh - 1) * Wc + x; return rHigh - 1 >= 0 && walkN[j] === 1 && Math.abs(hfl[j] - hfl[rHigh * Wc + x]) <= CLIMB + 1e-9; });   // a landing: a walkable tile above the high end, within the climb limit of the stair's own top tile
        let bs = -1, be = -1; for (let a = 0; a < cols.length; a++) { if (!good[a]) continue; let b = a; while (b + 1 < cols.length && good[b + 1] && cols[b + 1] === cols[b] + 1) b++; if (bs < 0 || b - a > be - bs) { bs = a; be = b; } a = b; }
        if (bs < 0) fitInfo.side = true;   // entered from the side: left as the mock has it
        else { const keep = new Set(cols.slice(bs, be + 1)), dd = []; for (const x of cols) if (!keep.has(x)) for (let y = rHigh; y <= rows[rows.length - 1]; y++) { const i = y * Wc + x; if (inb(x, y) && stairC[i] === k && walkN[i]) dd.push([x, y]); }
          if (dd.some(([x, y]) => routeC.has(y * Wc + x))) fitInfo.abort = 'route';   // the route walks a column that would be dropped: keep the stair as it was
          else { c0 = cols[bs]; c1 = cols[be]; drop = dd; fitInfo.cols = [c0, c1]; fitInfo.dropped = dd.length; } } }
      // V18a (HYP.STAIR_EXAG_K > 0, exag > 1; K = 0 never gets here): the stair is asked for the longer run of DL; it takes the LONGEST run between the one of before and the wanted one whose footprint lies on floor or on tiles of the room (what the growth below accepts), never less than before: it never aborts the route
      let lenInfo = null;
      if (DL !== null) { const wantL = Math.ceil(connRun(DL) / ps), want = SLEN < 1 ? Math.max(1, Math.round(wantL * SLEN)) : wantL, base = run, fitsRun = (r) => { for (let y = rHigh; y < rHigh + r; y++) for (let x = c0; x <= c1; x++) { if (!inb(x, y)) return false; const i = y * Wc + x; if (!walkN[i] && !(RS.has(rmC[i]) && !voidC[i])) return false; } return true; };
        let r = want; while (r > base && !fitsRun(r)) r--; lenInfo = { base, wanted: want, got: Math.max(r, base) }; run = lenInfo.got; }
      const footprint = []; for (let y = rHigh; y < rHigh + run; y++) for (let x = c0; x <= c1; x++) footprint.push([x, y]);
      const okFp = footprint.every(([x, y]) => inb(x, y) && walkN[y * Wc + x]);
      const bad = footprint.filter(([x, y]) => !(inb(x, y) && walkN[y * Wc + x])).map(([x, y]) => [...toMap(x, y), !inb(x, y) ? 'out' : blockC[y * Wc + x] ? 'block' : nowC[y * Wc + x] ? 'nowalk' : voidC[y * Wc + x] ? 'void' : !RS.has(rmC[y * Wc + x]) ? 'other room' : '?']);
      const lowb = Math.trunc(Math.floor(Math.min(...s.bottom.map((i) => levelH[S.fine[i]])) / terH + 1e-6) * terH), highb = Math.trunc(Math.floor(Math.max(...s.top.map((i) => levelH[S.fine[i]])) / terH + 1e-6) * terH);
      const rLong = Math.max(rHigh + runL - 1, rows[rows.length - 1], rHigh + run - 1), cut = [];   // V7.6: the rows of the long stair, and the native bottom rows of the DAC stair beyond it, that the short stair gives back to the floor below
      for (let y = rHigh + run; y <= rLong; y++) for (let x = c0; x <= c1; x++) if (inb(x, y) && walkN[y * Wc + x] && (y <= rHigh + runL - 1 || stairC[y * Wc + x] === k)) cut.push([x, y]);
      exp.push({ k, native: [cols.length, rows.length], rule: [w, run], cols: [c0, c1], rows: [rHigh, rHigh + run - 1], fits: okFp, footprint, bad, lowb, highb, D, grown: [], ...(lenInfo ? { lenInfo } : {}), ...(fitInfo ? { fit: fitInfo, drop } : {}), ...(SLEN < 1 || (fit && rLong > rHigh + run - 1) ? { cut, rowsLong: [rHigh, rLong] } : {}) });
    }
    const walkX = Uint8Array.from(walkN);
    for (const e of exp) { if (e.fits) continue; const grown = []; let fail = false;
      for (const [x, y] of e.footprint) { if (!inb(x, y)) { fail = true; break; } const i = y * Wc + x; if (walkN[i]) continue; if (RS.has(rmC[i]) && !voidC[i]) grown.push([x, y]); else { fail = true; break; } }
      if (!fail) { e.fits = true; e.grown = grown; for (const [x, y] of grown) walkX[y * Wc + x] = 1; } }
    if (fit) for (const e of exp) if (e.fits && e.drop) for (const [x, y] of e.drop) walkX[y * Wc + x] = 0;   // V13: the native stair tiles of a column without a landing are not floor any more: the ring turns them into wall
    const walk = doExpand ? walkX : walkN;
    // ---------------------------------------------------------------- heights: the native ones, and the connector as a ramp from the landing to the first tile beyond the low end
    const hNative = Float64Array.from(hfl), hExp = Float64Array.from(hfl);
    for (const e of exp) { if (!e.fits) continue; const [r0, r1] = e.rows, n = r1 - r0 + 1, rL = e.rowsLong ? e.rowsLong[1] : r1, fp = new Set(e.footprint.map(([x, y]) => y * Wc + x));
      if (e.cut) for (const [x, y] of e.cut) fp.add(y * Wc + x);   // V7.6: the landing is the tile past the END OF THE LONG STAIR (the cut rows are not it)
      const cs = []; for (let x = e.cols[0]; x <= e.cols[1]; x++) { const yb = rL + 1; cs.push({ x, A: hfl[r0 * Wc + x], B: (yb < Hc && walkX[yb * Wc + x] && !fp.has(yb * Wc + x)) ? hfl[yb * Wc + x] : e.lowb * KSC }); }
      // V6 RELIEF (opts.relief, off = the mock): ONE stair. The mock takes the landing of each column from its own native tile, so a column whose tile sits on a lower sub-level starts lower and its risers do not line up with the others
      // (room 17: 8.37 against 11.62). Here the columns that DROP (their end is lower than the highest landing) share that landing and the lowest end, so they are one linear profile; a column that does not drop stays as the mock has it.
      if (relief) { const aS = Math.max(...cs.map((c) => c.A)), dr = cs.filter((c) => c.B < aS - 1e-9); if (dr.length) { const bS = Math.min(...dr.map((c) => c.B)); for (const c of dr) { c.A = aS; c.B = bS; } } }
      for (const c of cs) { for (let y = r0; y <= r1; y++) hExp[y * Wc + c.x] = c.A + (c.B - c.A) * (y - r0) / n; for (let y = r1 + 1; y <= rL; y++) if (walkX[y * Wc + c.x] && e.cut.some(([cx, cy]) => cx === c.x && cy === y)) hExp[y * Wc + c.x] = c.B; } }
    const h = doExpand ? hExp : hNative;
    // ---------------------------------------------------------------- the surface: floors, connector, walls + rails, doorways, pillars
    const HT = new Float64Array(N).fill(NaN), BASE = new Float64Array(N).fill(NaN), CL = new Uint8Array(N);
    for (let i = 0; i < N; i++) if (walk[i]) { HT[i] = h[i]; BASE[i] = h[i]; CL[i] = (stairC[i] >= 0 || isBridge[i]) ? 3 : (ter[i] <= 1 ? 1 : 2); }
    if (doExpand) for (const e of exp) if (e.fits) { for (const [x, y] of e.footprint) CL[y * Wc + x] = 3;
      if (e.cut) for (const [x, y] of e.cut) { const i = y * Wc + x, lt = e.rowsLong[1] + 1 < Hc && walk[(e.rowsLong[1] + 1) * Wc + x] ? ter[(e.rowsLong[1] + 1) * Wc + x] : ter[i]; CL[i] = lt <= 1 ? 1 : 2; if (subTone) { const ly = e.rowsLong[1] + 1; subTone[i] = ly < Hc && walk[ly * Wc + x] ? subTone[ly * Wc + x] : 1; } } }   // V7.6: the cut rows are floor of the terrace below, not stair
    const nearest = (x, y, R = WALL_T) => { let bd = 1e9, bx = -1, by = -1; for (let yy = Math.max(0, y - R); yy <= Math.min(Hc - 1, y + R); yy++) for (let xx = Math.max(0, x - R); xx <= Math.min(Wc - 1, x + R); xx++) { if (!walk[yy * Wc + xx]) continue; const d = (xx - x) * (xx - x) + (yy - y) * (yy - y); if (d < bd || (d === bd && (xx < bx || (xx === bx && yy < by)))) { bd = d; bx = xx; by = yy; } } return bx < 0 ? null : [bx, by]; };
    const dropSet = new Set(); if (fit) for (const e of exp) if (e.fits && e.drop) for (const [x, y] of e.drop) dropSet.add(y * Wc + x);   // V13: the dropped stair tiles are wall even when no floor is within a wall's reach of them (a block two columns wide has an inside)
    const ring = new Uint8Array(N), pillars = [], WTOP = overlap ? new Float64Array(N).fill(NaN) : null;   // WTOP: the top of the wall / rail a pillar replaced (V7.1)
    if (doWalls) {
      for (let y = 0; y < Hc; y++) for (let x = 0; x < Wc; x++) { const i = y * Wc + x; if (walk[i] || otherWalk[i] || voidC[i]) continue;
        let near = false; for (let yy = Math.max(0, y - WALL_T); yy <= Math.min(Hc - 1, y + WALL_T) && !near; yy++) for (let xx = Math.max(0, x - WALL_T); xx <= Math.min(Wc - 1, x + WALL_T); xx++) if (walk[yy * Wc + xx]) { near = true; break; }
        if (near || dropSet.has(i)) ring[i] = 1; }
      for (let y = 0; y < Hc; y++) for (let x = 0; x < Wc; x++) { const i = y * Wc + x; if (!ring[i]) continue; const [ix, iy] = dropSet.has(i) ? (nearest(x, y, 6 * K) || nearest(x, y, 12 * K) || [x, y]) : nearest(x, y), b = h[iy * Wc + ix];
        let south = T0.farther(ix, iy, x, y); if (!south) for (let k = 1; k <= HYP.RAIL_LOOK_ROWS * K; k++) { const [dx, dy] = T0.far(k), xx = x + dx, yy = y + dy; if (inb(xx, yy) && walk[yy * Wc + xx]) { south = true; break; } }   // V14: a rail (low) when the floor is FARTHER from the camera than the wall (n . d), looking along the camera ray in the plan (row c: the rows above, in the same column)
        HT[i] = b + (south ? HYP.RAIL_H : HYP.WALL_H); CL[i] = 4; BASE[i] = b; if (WTOP) WTOP[i] = HT[i]; }
      for (const g of gates) for (const [gx, gy] of g.tiles) for (const p of pairsAt.get(gy * Wc + gx)) { const [ox, oy] = p.b;
        for (let t = 0; t < HYP.DOOR_TILES * K; t++) { const px = ox + (ox - p.a[0]) * t, py = oy + (oy - p.a[1]) * t; if (inb(px, py) && !walk[py * Wc + px]) { const j = py * Wc + px; HT[j] = h[gy * Wc + gx]; CL[j] = 6; BASE[j] = h[gy * Wc + gx]; } } }
    }
    let pillarRule = null;
    if (doPillars) {
      // the rule: a pillar (PT x PT) at each end of every straight run of the first ring row, every <= 12 cells inside a longer run, and at the jambs of every gate; never on a tile that is not wall, never overlapping another pillar
      const first = new Uint8Array(N); for (let y = 0; y < Hc; y++) for (let x = 0; x < Wc; x++) { const i = y * Wc + x; if (!ring[i]) continue; let t = false; for (let dy = -1; dy <= 1 && !t; dy++) for (let dx = -1; dx <= 1; dx++) if (inb(x + dx, y + dy) && walk[(y + dy) * Wc + x + dx]) { t = true; break; } if (t) first[i] = 1; }
      const seen = new Set();
      const fitsAt = (px, py) => { if (seen.has(py * Wc + px) || !(px >= 0 && px < Wc - PT + 1 && py >= 0 && py < Hc - PT + 1)) return false;
        for (let dy = 0; dy < PT; dy++) for (let dx = 0; dx < PT; dx++) if (CL[(py + dy) * Wc + px + dx] !== 4) return false;
        for (const q of pillars) if (Math.abs(q.x - px) < PT && Math.abs(q.y - py) < PT) return false; return true; };
      const add = (fx, fy) => { let px = Math.trunc(fx), py = Math.trunc(fy);
        if (K > 1 && PT > 1) { const o = PT - 1; const c = [[px, py], [px - o, py], [px, py - o], [px - o, py - o]].find(([a, b]) => fitsAt(a, b)); if (!c) return; [px, py] = c; }   // V19: a pillar PT x PT anchored on the first ring row may poke out the other side of the ring: try the three shifted anchors (k = 1 never takes this branch)
        else if (!fitsAt(px, py)) return;
        seen.add(py * Wc + px); let b = Infinity; for (let dy = 0; dy < PT; dy++) for (let dx = 0; dx < PT; dx++) { const [ix, iy] = nearest(px + dx, py + dy); b = Math.min(b, h[iy * Wc + ix]); } pillars.push({ x: px, y: py, base: b }); };
      for (const axis of ['x', 'y']) { const runs = [];
        if (axis === 'x') { for (let y = 0; y < Hc; y++) { let x = 0; while (x < Wc) { if (first[y * Wc + x]) { const s = x; while (x + 1 < Wc && first[y * Wc + x + 1]) x++; runs.push([[s, y], [x, y]]); } x++; } } }
        else { for (let x = 0; x < Wc; x++) { let y = 0; while (y < Hc) { if (first[y * Wc + x]) { const s = y; while (y + 1 < Hc && first[(y + 1) * Wc + x]) y++; runs.push([[x, s], [x, y]]); } y++; } } }
        for (const [a, b] of runs) { const n = Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]) + 1; if (n * ps < HYP.PILLAR_MIN_RUN_CELLS) continue;
          add(a[0], a[1]); add(b[0] - (axis === 'x' ? 1 : 0), b[1] - (axis === 'y' ? 1 : 0)); const m = Math.max(1, Math.ceil(n * ps / HYP.PILLAR_EVERY_CELLS));
          for (let q = 1; q < m; q++) add(a[0] + (b[0] - a[0]) * q / m, a[1] + (b[1] - a[1]) * q / m); } }
      const jambKeys = pRule ? new Set() : null;
      for (const g of gates) for (const [gx, gy] of g.tiles) for (const [dx, dy] of [[0, -PT], [0, 1], [-PT, 0], [1, 0]]) { add(gx + dx, gy + dy); if (jambKeys) jambKeys.add(Math.trunc(gy + dy) * Wc + Math.trunc(gx + dx)); }
      if (pRule) {   // V10 PILLAR RULE: keep the candidates by priority (the jambs of a gate, then the corners, then the rest, each in the order the mock made them) while the free space between the edges of two kept pillars is >= PGAP cells; the rest go back to being wall
        const isFirst = (x, y) => inb(x, y) && first[y * Wc + x] === 1, rank = { jamb: 0, corner: 1, run: 2 };
        const cand = pillars.map((q, n) => ({ ...q, n, kind: jambKeys.has(q.y * Wc + q.x) ? 'jamb' : ((isFirst(q.x - 1, q.y) || isFirst(q.x + 1, q.y)) && (isFirst(q.x, q.y - 1) || isFirst(q.x, q.y + 1)) ? 'corner' : 'run') }));
        const sep = (a, b) => ps * Math.hypot(Math.max(0, Math.abs(a.x - b.x) - PT), Math.max(0, Math.abs(a.y - b.y) - PT)), kept = [];   // cells, edge to edge
        for (const c of cand.slice().sort((a, b) => rank[a.kind] - rank[b.kind] || a.n - b.n)) if (kept.every((k) => sep(c, k) >= PGAP - 1e-9)) kept.push(c);
        kept.sort((a, b) => a.n - b.n); pillars.length = 0; for (const k of kept) pillars.push({ x: k.x, y: k.y, base: k.base, kind: k.kind });
        pillarRule = { gap: PGAP, candidates: cand.length, kept: kept.length, dropped: cand.length - kept.length, all: cand.map((c) => ({ x: c.x, y: c.y, kind: c.kind })) };
      }
      for (const q of pillars) for (let dx = 0; dx < PT; dx++) for (let dy = 0; dy < PT; dy++) { const x = q.x + dx, y = q.y + dy; if (inb(x, y) && CL[y * Wc + x] === 4) { if (WTOP) WTOP[y * Wc + x] = Math.min(WTOP[y * Wc + x], q.base + HYP.PILLAR_H); HT[y * Wc + x] = q.base + HYP.PILLAR_H; CL[y * Wc + x] = 5; } }
    }
    // V19b RING FROM THE TECHNIQUE (README 1.23, opts.ringTech; absent = the build of #159 byte for byte; needs a refined shape with `fineBox`, k > 1): R1-DELTA, the ring as a DIFFERENCE against Box. In the band of up to 2 WALL_T from a floor tile, a sub-tile
    // changes its ring state only if the verdict of the technique ("refined level >= the level of the nearest floor tile") differs from the one of Box (the parent level) at that sub-tile: technique yes / Box no = a wall is ADDED (same height rule as the ring: the
    // nearest floor + WALL_H, or + RAIL_H when the floor is farther from the camera), technique no / Box yes = a ring tile is REMOVED. With Box both verdicts coincide, so the ring is today's by construction. The floor is never touched. GUARD: a tile at Chebyshev 1 from a floor
    // tile is never removed (the room stays closed), and the pillars are placed BEFORE this step (a pillar and a doorway tile are never removed, the pillars of Box stay). Counted in `ringTech` of the result.
    let ringTech = null;
    if (doWalls && opts.ringTech === true && S.fineBox && K > 1) {
      const fbC = crop(S.fineBox, 0, Int32Array), R2 = 2 * WALL_T; let added = 0, removed = 0, guarded = 0; ringTech = { added: 0, removed: 0, guarded: 0, band: 0, differ: 0 };
      const touchesFloor = (x, y) => { for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (inb(x + dx, y + dy) && walk[(y + dy) * Wc + x + dx]) return true; return false; };
      for (let y = 0; y < Hc; y++) for (let x = 0; x < Wc; x++) { const i = y * Wc + x; if (walk[i] || otherWalk[i] || voidC[i] || dropSet.has(i) || CL[i] === 5 || CL[i] === 6) continue;
        const nr = nearest(x, y, R2); if (!nr) continue; ringTech.band++; const fl = fineC[nr[1] * Wc + nr[0]], vt = fineC[i] >= fl, vb = fbC[i] >= fl; if (fineC[i] !== fbC[i]) ringTech.differ++; if (vt === vb) continue;
        if (vt && CL[i] !== 4) { const b = h[nr[1] * Wc + nr[0]]; let south = T0.farther(nr[0], nr[1], x, y); if (!south) for (let k = 1; k <= HYP.RAIL_LOOK_ROWS * K; k++) { const [dx, dy] = T0.far(k), xx = x + dx, yy = y + dy; if (inb(xx, yy) && walk[yy * Wc + xx]) { south = true; break; } }
          HT[i] = b + (south ? HYP.RAIL_H : HYP.WALL_H); CL[i] = 4; BASE[i] = b; if (WTOP) WTOP[i] = HT[i]; ring[i] = 1; added++; }
        else if (!vt && CL[i] === 4) { if (touchesFloor(x, y)) { guarded++; continue; } HT[i] = NaN; BASE[i] = NaN; CL[i] = 0; ring[i] = 0; if (WTOP) WTOP[i] = NaN; removed++; } }
      ringTech.added = added; ringTech.removed = removed; ringTech.guarded = guarded; }
    let wallTiles = 0, hmax = -Infinity, hmin = Infinity; for (let i = 0; i < N; i++) { if (CL[i] === 4) wallTiles++; if (!Number.isNaN(HT[i])) { if (HT[i] > hmax) hmax = HT[i]; if (HT[i] < hmin) hmin = HT[i]; } if (!Number.isNaN(BASE[i]) && BASE[i] < hmin) hmin = BASE[i]; }
    // ---------------------------------------------------------------- the tile painter, id buffer only (back to front: rows from the far side, columns left to right; top face, then the front face under it)
    const { OFF, OX, Hp, Wp } = T0.frame(Wc, Hc, hmax, HYP.HERO_CELLS, hmin - HYP.WALL_H - 2);
    const tid = new Int32Array(Hp * Wp).fill(-1), face = new Uint8Array(Hp * Wp), area = new Int32Array(N);
    const TP = E.xform.make(CONV, { ps, ox: OX, oy: OFF, zGain: relief ? SC.RELIEF.ZH : 1, mirror: opts.convMirror === true, ...(opts.convWGrad === 'c' ? { wGrad: 'c' } : {}) });   // convMirror / convWGrad: test hooks, no UI (the lean of the row flipped; the depth of the row c on a new row, for the sheet of the depth pass)   // the conversion of the pixels of this scene (the OFF of the buffer is its screen offset)
    const rowOf = (y, hh) => TP.v(0, y, hh), colOf = (x) => pyRound(TP.u(x, 0, 0));
    const sideH = sub ? new Float32Array(Hp * Wp).fill(NaN) : null; let shv = NaN;   // V7.2: sideH[p] = the height of the middle of the slope on the pixels of the lateral face of a floor step (NaN elsewhere: the paint reads it for the Z)
    const under = overlap ? new Uint8Array(Hp * Wp) : null; let uf = 0;   // V7.1: under[p] = 1 on the pixels of the wall drawn under a pillar (the paint colours them as wall); uf is the flag fillRect stamps
    const railM = rails ? new Uint8Array(Hp * Wp) : null; let rv = 0;   // V7.3b: railM[p] = 1 on the top strip of a stair rail, 2 on its end face, 3 on its lateral face (rv is the value fillRect stamps; every other tile paint resets it)
    const fillRect = (r0, r1, a, b, id, f) => { for (let r = Math.max(0, r0); r < Math.min(Hp, r1); r++) for (let c = Math.max(0, a); c < Math.min(Wp, b); c++) { tid[r * Wp + c] = id; face[r * Wp + c] = f; if (under) under[r * Wp + c] = uf; if (sideH) sideH[r * Wp + c] = shv; if (railM) railM[r * Wp + c] = rv; } };
    /* V14 X3: the polygon painter of the rows fondo / piso (the row c keeps the rectangles above, byte for byte). ONE fill rule for every row: a polygon fills the pixel rows from pyRound(vmin) to pyRound(vmax) (the rule of fillRect), and in each row the columns from pyRound(xl) to
       pyRound(xr) where xl, xr are the crossings of its edges with the CENTRE of the row (clamped inside the polygon for the first and last row); every edge is evaluated from its lower end, so two polygons that share an edge agree on it and leave no crack. On axis-aligned rectangles it is fillRect (checked). The rounding on the shear is PROV. Returns the pixels it wrote. */
    // V16 C WALL DRESSING (opts.dress, the rows fondo / piso only; off = nothing is created and the scene is the one of before byte for byte): two planes of alpha (dark, light) that the flat paint blends over the colour, filled in WORLD units projected through T
    // right after the wall (strata, lip) and right after the lower cap (foot, base rocks) they belong to, only on the pixels of that face, and cleared by every polygon painted later over them (the occlusion is the painter's)
    const DRESS = opts.dress === true && NEWROW, drD = DRESS ? new Uint8Array(Hp * Wp) : null, drL = DRESS ? new Uint8Array(Hp * Wp) : null, drT = DRESS && opts.dressDebug === true ? new Int32Array(Hp * Wp).fill(-2) : null, dinfo = DRESS ? { walls: 0, strata: 0, lips: 0, foot: 0, rocks: 0, px: 0, items: [] } : null;
    const polyFillA = under || railM ? (pts, id, f) => SC.polyRows(pts, Hp, Wp, (r, c) => { const p = r * Wp + c; tid[p] = id; face[p] = f; if (under) under[p] = uf; if (railM) railM[p] = rv; })   // V15 X4: the marks of the wall under a pillar and of the rails travel with the polygon (uf / rv are the flags the effect sets around its polygons)
      : (pts, id, f) => SC.polyRows(pts, Hp, Wp, (r, c) => { tid[r * Wp + c] = id; face[r * Wp + c] = f; });
    const polyFill0 = DRESS ? (pts, id, f) => SC.polyRows(pts, Hp, Wp, (r, c) => { const p = r * Wp + c; tid[p] = id; face[p] = f; if (under) under[p] = uf; if (railM) railM[p] = rv; drD[p] = 0; drL[p] = 0; }) : polyFillA;
    const PLOG = Array.isArray(opts.polyLog) ? opts.polyLog : null, polyFill = PLOG ? (pts, id, f) => { PLOG.push({ pts, id, f, under: uf, rail: rv }); return polyFill0(pts, id, f); } : polyFill0;   // test hook (no UI): every polygon in the order it is painted, with its [u, v, w] vertices (the z-buffer reference of tools/test_scene25d_effects.js rasterises the same list)
    // TALUD (opts.talud, README 1.8; off = the mock byte for byte): the pillar of every tile (its taper spans the whole PT x PT footprint) and the lean of a wall tile on the lateral sides that touch no wall / pillar
    const pil = talud ? new Map() : null; if (talud) for (const q of pillars) for (let dy = 0; dy < PT; dy++) for (let dx = 0; dx < PT; dx++) pil.set((q.y + dy) * Wc + q.x + dx, q);
    const solid = (j) => CL[j] === 4 || CL[j] === 5;
    // V7.2: the height of the floor tile at the side dx (-1 left, +1 right) of tile i when tile i is a floor tile standing at least SUB_MIN_DROP cells above it, else NaN (class 3 connectors, walls, doorways and the edge of the scene never lean)
    const floorStep = (i, x, dx) => { if (!sub || (CL[i] !== 1 && CL[i] !== 2) || x + dx < 0 || x + dx >= Wc) return NaN; const j = i + dx; if ((CL[j] !== 1 && CL[j] !== 2) || Number.isNaN(HT[j])) return NaN; return HT[i] - HT[j] >= SC.TALUD.SUB_MIN_DROP ? HT[j] : NaN; };
    // V7.1 THE WALL UNDER A PILLAR: the wall / rail the pillar replaced, full tile width, at its own height, with the same lean rule as any wall tile; drawn BEFORE the pillar, which then stands on it (the shaft is narrower than the tile, so without it the floor behind shows through)
    const wallUnder = (i, x, y) => { const wh = WTOP[i], sx0 = colOf(x), sx1 = colOf(x + 1), r0 = pyRound(rowOf(y, wh)), r1 = pyRound(rowOf(y + 1, wh));
      let hs = y + 1 < Hc ? HT[i + Wc] : NaN; if (Number.isNaN(hs)) hs = BASE[i];
      const insL = LEAN > 0 && sx1 - sx0 > 2 * LEAN + 1 && (x === 0 || !solid(i - 1)) ? LEAN : 0, insR = LEAN > 0 && sx1 - sx0 > 2 * LEAN + 1 && (x === Wc - 1 || !solid(i + 1)) ? LEAN : 0, hasFront = hs < wh - 1e-6, hf = hasFront ? hs : BASE[i], rF = hasFront ? pyRound(rowOf(y + 1, hs)) : r1;
      fillRect(r0, r1, sx0 + insL, sx1 - insR, i, 1); if (rF > r1) fillRect(r1, rF, sx0 + insL, sx1 - insR, i, 2);
      const side = (ins, colOf) => { for (let k = 0; k < ins; k++) { const hk = hf + (wh - hf) * (k + 0.5) / ins, a = pyRound(rowOf(y, hk)), b = pyRound(rowOf(y + 1, hk)), col = colOf(k); fillRect(a, b, col, col + 1, i, 3); if (rF > b) fillRect(b, rF, col, col + 1, i, 2); } };
      side(insL, (k) => sx0 + k); side(insR, (k) => sx1 - 1 - k); };
    // V7.3b: the tiles of a stair that DROPS onto the next tile (the same ones the flat painter draws as ONE sloped surface) and the rail painted on their outer columns, right after the tile itself
    const dropT = rails ? new Uint8Array(N) : null;
    if (rails) for (const e of exp) if (e.fits) for (const [x, y] of e.footprint) { const i = y * Wc + x;
      if (CL[i] === 3 && y + 1 < Hc && !Number.isNaN(HT[i]) && !Number.isNaN(HT[i + Wc]) && CL[i + Wc] >= 1 && CL[i + Wc] <= 3 && HT[i] - HT[i + Wc] > 1e-6) dropT[i] = 1; }
    const RW = typeof opts.railW === 'number' && Number.isFinite(opts.railW) ? Math.min(5, Math.max(2, Math.round(opts.railW))) : SC.RAILS.W_PX;   // V7.4: the width of the top strip of the rails, px (2 .. 5, default 3)
    const paintRail = (i, x, y, hh, hs, sx0, sx1) => { const W = RW, LP = talud ? SC.RAILS.LEAN_PX : 0, RH = HYP.RAIL_H;
      const flank = (j) => !Number.isNaN(HT[j]) && !dropT[j] && CL[j] >= 1 && CL[j] <= 3, left = x > 0 && flank(i - 1), right = x < Wc - 1 && flank(i + 1);
      const rt0 = pyRound(rowOf(y, hh + RH)), rt1 = pyRound(rowOf(y + 1, hs + RH)), rEnd = pyRound(rowOf(y + 1, hs)), south = !dropT[i + Wc];   // the top strip follows the slope RAIL_H cells higher; the last (near) tile of the stair closes it with an end face down to the slope
      const draw = (c0, c1, l0, l1) => { rv = 1; fillRect(rt0, rt1, c0, c1, i, 1); if (south) { rv = 2; fillRect(rt1, rEnd, c0, c1, i, 2); } if (LP) { rv = 3; fillRect(rt0, south ? rEnd : rt1, l0, l1, i, 3); } rv = 0; };
      if (left) draw(sx0, sx0 + W, sx0 + W, sx0 + W + LP);
      if (right) draw(sx1 - W, sx1, sx1 - W - LP, sx1 - W); };
    if (NEWROW) {   // V14 X3: back to front along the camera (T0.order: from the far side towards it, on both axes), per tile the top and the faces that the camera sees: south (n = +y) and east (n = +x)
      // V15 X4 (README 1.16): the effects of the row c, re-derived in WORLD units (tiles in x / y, cells in z) and projected through TP: nothing here has a screen offset or an angle of its own. Only the faces the camera sees (T0.vis) are drawn.
      const edgeBelow = (i, hh, c, nb) => { let hs = nb; if (Number.isNaN(hs)) { const drop = c === 4 ? HYP.WALL_H : (c === 5 ? HYP.PILLAR_H : 2.0); hs = c !== 5 ? hh - drop : (!Number.isNaN(BASE[i]) ? BASE[i] : hh - HYP.PILLAR_H); if (c === 4) hs = BASE[i]; } return hs; };
      const visS = T0.vis(0, 1), visE = T0.vis(1, 0) || T0.vis(-1, 0), WESTF = !T0.vis(1, 0) && T0.vis(-1, 0), P = (a, b, z) => TP.fwd(a, b, z);
      const hsOf = (i, hh, c, x, y) => edgeBelow(i, hh, c, y + 1 < Hc ? HT[i + Wc] : NaN), heOf = (i, hh, c, x) => edgeBelow(i, hh, c, WESTF ? (x > 0 ? HT[i - 1] : NaN) : (x + 1 < Wc ? HT[i + 1] : NaN));
      // TALUD OF THE WALLS: the top of a wall tile is inset by LEANW tiles on every lateral side that touches no wall / pillar, the foot stays flush; the top, the south face (a trapezoid) and the lateral face the camera sees (a slanted quad from the inset top to the foot) are polygons of the same box
      const leanIns = (i, x) => LEANW > 0 ? [x === 0 || !solid(i - 1) ? LEANW : 0, x === Wc - 1 || !solid(i + 1) ? LEANW : 0] : [0, 0];
      // V16 C: the numbers of src/render.js dressWall / dressFoot (DR), the same hash for the tones, in world units (x, y in tiles, z in cells; a terrace is TC cells)
      const DRN = SC.DRESS, TC = terH * KSC, dh = (a, b, c, d) => { let h = Math.imul(a | 0, 0x27d4eb2d) ^ Math.imul(b | 0, 0x165667b1) ^ Math.imul(c | 0, 0x9e3779b1) ^ Math.imul(d | 0, 0x85ebca6b); h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; h = Math.imul(h, 0x297a2d39); h ^= h >>> 15; return (h >>> 0) / 4294967296; };
      const drMark = (pts, ok, aD, aL) => { let n = 0; SC.polyRows(pts, Hp, Wp, (r, c) => { const p = r * Wp + c; if (!ok(p)) return; n++; if (drT) drT[p] = tid[p]; if (aD) { const v = Math.round(aD * 255); if (v > drD[p]) drD[p] = v; } if (aL) { const v = Math.round(aL * 255); if (v > drL[p]) drL[p] = v; } }); dinfo.px += n; return n; };
      const ISTAIR = (i) => CL[i] === 3 || (dropT && dropT[i]);   // never on a stair or a ramp
      const dressFace = (i, x, y, kind, wh, hb) => { if (!DRESS || !(wh - hb > 1e-6) || (wh - hb) / TC < DRN.minJump) return; const f = kind === 'S' ? 2 : 3, ok = (p) => tid[p] === i && face[p] === f, th = TC, hgt = wh - hb, xe = WESTF ? x : x + 1, mp = toMap(x, y), wx = mp[0], wy = mp[1];
        const at = (t, z) => kind === 'S' ? P(x + t, y + 1, z) : P(xe, y + t, z), strip = (z0, z1) => [at(0, z1), at(1, z1), at(1, z0), at(0, z0)], line = (z, hw) => strip(z - hw, z + hw), HW = 0.5 / HYP.CELL;
        dinfo.walls++; const step = DRN.strata * th, k0 = Math.ceil((hb + 1e-6) / step), k1 = Math.floor((wh - 1e-6) / step);
        for (let q = k0 - 1; q <= k1; q++) { const z0 = Math.max(hb, q * step), z1 = Math.min(wh, (q + 1) * step); if (z1 - z0 < 0.03 * th) continue; const tone = dh(q, (wx + wy) >> 2, 3, 9); if (tone > 0.5) drMark(strip(z0, z1), ok, tone > 0.75 ? 0 : 0.06, tone > 0.75 ? 0.07 : 0); }
        for (let q = k0; q <= k1; q++) { const z = q * step; if (z <= hb + 0.04 * th || z >= wh - 0.04 * th) continue; const a = 0.16 + 0.14 * dh(q, (wx + wy) >> 2, 4, 8), m = 8; let pn = 0;
          for (let k = 0; k < m; k++) { const t0 = k / m, t1 = (k + 1) / m, w0 = th * (0.022 * Math.sin((wx + wy + t0) * 1.9 + q * 2.1) + 0.012 * Math.sin((wx - wy + t0) * 5.1 + q * 3.7)), w1 = th * (0.022 * Math.sin((wx + wy + t1) * 1.9 + q * 2.1) + 0.012 * Math.sin((wx - wy + t1) * 5.1 + q * 3.7)), za = Math.min(wh - 0.02 * th, Math.max(hb + 0.02 * th, z + w0)), zb = Math.min(wh - 0.02 * th, Math.max(hb + 0.02 * th, z + w1));
            pn += drMark([at(t0, za + HW), at(t1, zb + HW), at(t1, zb - HW), at(t0, za - HW)], ok, a, 0); } if (pn) dinfo.strata++; }
        const lipH = Math.min(DRN.lip * th, 0.4 * hgt); let ln = drMark(strip(wh - lipH, wh), ok, 0, 0.17); ln += drMark(line(wh - lipH, HW), ok, 0.36, 0); if (ln) { dinfo.lips++; dinfo.items.push({ k: 'lip', x: wx, y: wy, kind, cx: x, cy: y, z: wh - lipH, wh, i }); } };
      // the foot (a darkening of DR.foot tiles on the LOWER cap, along the edge of the wall, scaled by the jump) and, from a jump of rockJump terraces, the base rocks; drawn right after the cap of the lower tile j, over its top pixels
      const dressFoot = (j, x, y, kind, hb, jump, hi) => { if (!DRESS || jump < DRN.minJump) return; const tall = jump >= DRN.tallJump, ok = (p) => tid[p] === j && face[p] === 1, al = Math.min(0.45, 0.16 + 0.1 * Math.min(jump, 3)), mp = toMap(x, y), wx = mp[0], wy = mp[1], z = hb + 0.003 * TC, F = DRN.foot;
        // (a, b) the edge on the cap, n the unit step away from the wall, in tile units: north edge of the tile (y), or the lateral edge toward the wall
        const E0 = kind === 'S' ? (t, d) => P(x + t, y + d, z) : (t, d) => P(WESTF ? x + 1 - d : x + d, y + t, z), S0 = 6; let pn = 0;
        for (let s = 0; s < S0; s++) { const d0 = F * s / S0, d1 = F * (s + 1) / S0, w = s < S0 / 2 ? al * (1 - 0.55 * (s + 0.5) / (S0 / 2)) : al * 0.45 * (1 - (s + 0.5 - S0 / 2) / (S0 / 2)); pn += drMark([E0(0, d0), E0(1, d0), E0(1, d1), E0(0, d1)], ok, w, 0); }
        if (pn) { dinfo.foot++; dinfo.items.push({ k: 'foot', x: wx, y: wy, kind }); }
        if (jump < DRN.rockJump) return;
        const n = Math.round(1 * (tall ? 2.6 : 1.6) * (0.6 + 0.8 * dh(wx, wy, 1, 10))), okR = (p) => (tid[p] === j && face[p] === 1) || (tid[p] === hi && (face[p] === 2 || face[p] === 3));
        for (let k = 0; k < n; k++) { const t = dh(wx, wy, k, 11), r = (0.09 + 0.12 * dh(wx, wy, k, 12)) * (tall ? 1.25 : 1), off = (0.3 + 0.5 * dh(wx, wy, k, 13)) * r, c0 = E0(t, off), rx = Math.max(1.2, r * 16), hp = Math.max(1.5, 1.25 * r * 8), rows = Math.ceil(hp + rx * 0.5) + 1; let cnt = 0;
          for (let dy = -Math.ceil(hp); dy <= Math.ceil(rx * 0.5); dy++) for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) { const px = Math.round(c0[0]) + dx, py = Math.round(c0[1]) + dy; if (px < 0 || py < 0 || px >= Wp || py >= Hp) continue; const p = py * Wp + px, ex = dx / rx, inside = dy <= 0 ? (ex * ex + (dy / hp) * (dy / hp)) <= 1 : (ex * ex + (dy / (rx * 0.5)) * (dy / (rx * 0.5))) <= 1; if (!inside || !okR(p)) continue;
            const edge = dy <= 0 ? (ex * ex + (dy / hp) * (dy / hp)) > 0.72 : (ex * ex + (dy / (rx * 0.5)) * (dy / (rx * 0.5))) > 0.72, hl = dy <= 0 && ((dx + rx * 0.25) / (rx * 0.4)) ** 2 + ((dy + hp * 0.45) / (hp * 0.3)) ** 2 <= 1; if (drT) drT[p] = tid[p]; drD[p] = Math.max(drD[p], Math.round(255 * (edge ? 0.62 : 0.4))); if (hl) drL[p] = Math.max(drL[p], Math.round(255 * 0.16)); cnt++; }
          if (cnt) { dinfo.rocks++; dinfo.px += cnt; dinfo.items.push({ k: 'rock', x: wx, y: wy, kind }); } } };
      const boxTile = (i, x, y, wh, hs, he, ins) => { const iL = ins[0], iR = ins[1];
        area[i] = polyFill([P(x + iL, y, wh), P(x + 1 - iR, y, wh), P(x + 1 - iR, y + 1, wh), P(x + iL, y + 1, wh)], i, 1);
        const east = () => { if (visE && he < wh - 1e-6) { const xe = WESTF ? x : x + 1, xt = WESTF ? x + iL : x + 1 - iR; polyFill([P(xt, y, wh), P(xt, y + 1, wh), P(xe, y + 1, he), P(xe, y, he)], i, 3); if (DRESS && !ISTAIR(i) && !((WESTF ? x > 0 : x + 1 < Wc) && ISTAIR(WESTF ? i - 1 : i + 1))) dressFace(i, x, y, 'E', wh, he); } },
          south = () => { if (visS && hs < wh - 1e-6) { polyFill([P(x + iL, y + 1, wh), P(x + 1 - iR, y + 1, wh), P(x + 1, y + 1, hs), P(x, y + 1, hs)], i, 2); if (DRESS && !ISTAIR(i) && !(y + 1 < Hc && ISTAIR(i + Wc))) dressFace(i, x, y, 'S', wh, hs); } };
        if (he < hs) { east(); south(); } else { south(); east(); } };
      // V7.1 in world: the wall the pillar replaced, full tile, at its own height, with the lean rule of any wall tile; drawn BEFORE the pillar
      const wallUnderW = (i, x, y) => { const wh = WTOP[i]; let hs = y + 1 < Hc ? HT[i + Wc] : NaN; if (Number.isNaN(hs)) hs = BASE[i]; let he = WESTF ? (x > 0 ? HT[i - 1] : NaN) : (x + 1 < Wc ? HT[i + 1] : NaN); if (Number.isNaN(he)) he = BASE[i]; boxTile(i, x, y, wh, hs, he, leanIns(i, x)); };
      // TALUD OF THE PILLARS: the cap keeps the footprint, the shaft narrows to PILLAR_BASE of it over the top PILLAR_FLARE of its height (quadratic: a capital), straight below. The shaft is a solid of revolution-like block: its south and lateral faces are drawn as bands of one px of height, each a quad whose half-width is w(z); one pillar is drawn ONCE, at its tile that comes last in the painter order
      const shaft = (q, i, hh, hsS, heE) => { const cx = q.x + PT / 2, cy = q.y + PT / 2, hw = PT / 2, FL = SC.TALUD.PILLAR_FLARE, wAt = (z) => { const u = (hh - z) / HYP.PILLAR_H; return hw * (PBASE + (1 - PBASE) * Math.max(0, 1 - u / FL) ** 2); }, dz = 1 / HYP.CELL;
        const bands = (low, quad, f) => { for (let zt = hh; zt > low + 1e-9; zt -= dz) { const zb = Math.max(low, zt - dz); polyFill(quad(zt, zb, wAt(zt), wAt(zb)), i, f); } };
        if (visS && hsS < hh - 1e-6) bands(hsS, (zt, zb, wt, wb) => [P(cx - wt, cy + wt, zt), P(cx + wt, cy + wt, zt), P(cx + wb, cy + wb, zb), P(cx - wb, cy + wb, zb)], 2);
        if (visE && heE < hh - 1e-6) bands(heE, WESTF ? (zt, zb, wt, wb) => [P(cx - wt, cy - wt, zt), P(cx - wt, cy + wt, zt), P(cx - wb, cy + wb, zb), P(cx - wb, cy - wb, zb)] : (zt, zb, wt, wb) => [P(cx + wt, cy - wt, zt), P(cx + wt, cy + wt, zt), P(cx + wb, cy + wb, zb), P(cx + wb, cy - wb, zb)], 3); };
      // STAIR RAILS in world: on the two flank columns of a stair tile that DROPS, a strip of RAIL_WT tiles whose top follows the slope RAIL_H cells higher; the last tile of the stair closes it with an end face down to the slope, and the lateral face the camera sees is a parallelogram
      const paintRailW = (i, x, y, hh, hs) => { const Wt = RW * WPX, RH = HYP.RAIL_H, flank = (j) => !Number.isNaN(HT[j]) && !dropT[j] && CL[j] >= 1 && CL[j] <= 3, left = x > 0 && flank(i - 1), right = x < Wc - 1 && flank(i + 1), south = !dropT[i + Wc];
        const draw = (xa, xb, kLat) => { rv = 1; polyFill([P(xa, y, hh + RH), P(xb, y, hh + RH), P(xb, y + 1, hs + RH), P(xa, y + 1, hs + RH)], i, 1);
          if (south && visS) { rv = 2; polyFill([P(xa, y + 1, hs + RH), P(xb, y + 1, hs + RH), P(xb, y + 1, hs), P(xa, y + 1, hs)], i, 2); }
          if (visE) { rv = kLat; const xe = WESTF ? xa : xb; polyFill([P(xe, y, hh + RH), P(xe, y + 1, hs + RH), P(xe, y + 1, hs), P(xe, y, hh)], i, 3); }
          rv = 0; };
        if (left) draw(x, x + Wt, 3); if (right) draw(x + 1 - Wt, x + 1, 4); };
      for (let yy = 0; yy < Hc; yy++) { const y = T0.order.y > 0 ? yy : Hc - 1 - yy; for (let xx = 0; xx < Wc; xx++) { const x = T0.order.x > 0 ? xx : Wc - 1 - xx, i = y * Wc + x, hh = HT[i]; if (Number.isNaN(hh)) continue; const c = CL[i];
        if (overlap && c === 5) { uf = 1; wallUnderW(i, x, y); uf = 0; }
        const q = talud && c === 5 ? pil.get(i) : null;
        if (!q) boxTile(i, x, y, hh, hsOf(i, hh, c, x, y), heOf(i, hh, c, x), c === 4 ? leanIns(i, x) : [0, 0]);
        else { area[i] = polyFill([P(x, y, hh), P(x + 1, y, hh), P(x + 1, y + 1, hh), P(x, y + 1, hh)], i, 1);
          if (x === (T0.order.x > 0 ? q.x + PT - 1 : q.x) && y === (T0.order.y > 0 ? q.y + PT - 1 : q.y)) shaft(q, i, hh, overlap ? Math.max(hsOf(i, hh, c, x, y), WTOP[i]) : hsOf(i, hh, c, x, y), overlap ? Math.max(heOf(i, hh, c, x), WTOP[i]) : heOf(i, hh, c, x)); }   // with the wall under the pillar the shaft stops on it (it stands on the wall: nothing of the shaft hangs in front of the wall's own face)
        if (DRESS && !ISTAIR(i)) { const iN = y > 0 ? i - Wc : -1, iE = WESTF ? (x + 1 < Wc ? i + 1 : -1) : (x > 0 ? i - 1 : -1);   // V16 C: the foot and the rocks on the cap of the lower tile, for the wall of the higher neighbour toward the camera (north) and the lateral one
          if (iN >= 0 && visS && !Number.isNaN(HT[iN]) && !ISTAIR(iN)) dressFoot(i, x, y, 'S', hh, (HT[iN] - hh) / TC, iN);
          if (iE >= 0 && visE && !Number.isNaN(HT[iE]) && !ISTAIR(iE)) dressFoot(i, x, y, 'E', hh, (HT[iE] - hh) / TC, iE); }
        if (railM && dropT[i]) paintRailW(i, x, y, hh, HT[i + Wc]); } } }
    else for (let y = 0; y < Hc; y++) for (let x = 0; x < Wc; x++) { const i = y * Wc + x, hh = HT[i]; if (Number.isNaN(hh)) continue; const c = CL[i];
      if (overlap && c === 5) { uf = 1; wallUnder(i, x, y); uf = 0; }
      const sx0 = colOf(x), sx1 = colOf(x + 1), r0 = pyRound(rowOf(y, hh)), r1 = pyRound(rowOf(y + 1, hh));
      let hs = y + 1 < Hc ? HT[i + Wc] : NaN;
      if (Number.isNaN(hs)) { const drop = c === 4 ? HYP.WALL_H : (c === 5 ? HYP.PILLAR_H : 2.0); hs = c !== 5 ? hh - drop : (!Number.isNaN(BASE[i]) ? BASE[i] : hh - HYP.PILLAR_H); if (c === 4) hs = BASE[i]; }
      const insL = talud && c === 4 && sx1 - sx0 > 2 * LEAN + 1 && (x === 0 || !solid(i - 1)) ? LEAN : 0, insR = talud && c === 4 && sx1 - sx0 > 2 * LEAN + 1 && (x === Wc - 1 || !solid(i + 1)) ? LEAN : 0;
      if (insL || insR) {   // WALL WITH TALUD: the foot is flush with the tile, the top is inset on the leaning sides, the leaning side is its own face (3) between the two
        const hasFront = hs < hh - 1e-6, hf = hasFront ? hs : BASE[i], rF = hasFront ? pyRound(rowOf(y + 1, hs)) : r1;   // the foot of the lean is the foot of the front face (flush), or the base of the wall inside a run
        fillRect(r0, r1, sx0 + insL, sx1 - insR, i, 1); area[i] = (r1 - r0) * (sx1 - sx0 - insL - insR);
        if (rF > r1) fillRect(r1, rF, sx0 + insL, sx1 - insR, i, 2);
        const side = (ins, colOf) => { for (let k = 0; k < ins; k++) { const hk = hf + (hh - hf) * (k + 0.5) / ins, a = pyRound(rowOf(y, hk)), b = pyRound(rowOf(y + 1, hk)), col = colOf(k);
          fillRect(a, b, col, col + 1, i, 3); if (rF > b) fillRect(b, rF, col, col + 1, i, 2); } };
        side(insL, (k) => sx0 + k); side(insR, (k) => sx1 - 1 - k); continue; }
      if (sub) {   // FLOOR STEP WITH TALUD (V7.2): a floor tile with a lower floor tile at its side: the top is inset on that side, the slope is a lateral face (3) from the inset top down to the height of the lower tile, the front face keeps going under it
        const fL = floorStep(i, x, -1), fR = floorStep(i, x, 1), wide = sx1 - sx0 > 2 * LEAN_SUB + 1, fInsL = wide && !Number.isNaN(fL) ? LEAN_SUB : 0, fInsR = wide && !Number.isNaN(fR) ? LEAN_SUB : 0;
        if (fInsL || fInsR) { const rF = hs < hh - 1e-6 ? pyRound(rowOf(y + 1, hs)) : r1;
          fillRect(r0, r1, sx0 + fInsL, sx1 - fInsR, i, 1); area[i] = (r1 - r0) * (sx1 - sx0 - fInsL - fInsR);
          if (rF > r1) fillRect(r1, rF, sx0 + fInsL, sx1 - fInsR, i, 2);
          const fside = (ins, foot, colOf) => { for (let k = 0; k < ins; k++) { const hk = foot + (hh - foot) * (k + 0.5) / ins, a = pyRound(rowOf(y, hk)), b = pyRound(rowOf(y + 1, hk)), col = colOf(k);
            shv = (hh + foot) / 2;
            for (let r = Math.max(0, r0); r < Math.min(Hp, a); r++) { const p = r * Wp + col; if (tid[p] < 0) { tid[p] = i; face[p] = 3; if (under) under[p] = uf; sideH[p] = shv; } }   // the corner above the slope of the outer columns: the plain top used to cover it and the inset leaves it empty (a hole of background); it takes the lateral face, only where nothing was painted before
            fillRect(a, b, col, col + 1, i, 3); shv = NaN; if (rF > b) fillRect(b, rF, col, col + 1, i, 2); } };
          fside(fInsL, fL, (k) => sx0 + k); fside(fInsR, fR, (k) => sx1 - 1 - k); continue; } }
      fillRect(r0, r1, sx0, sx1, i, 1); area[i] = (r1 - r0) * (sx1 - sx0);
      if (hs < hh - 1e-6) { const rF = pyRound(rowOf(y + 1, hs)), q = talud && c === 5 ? pil.get(i) : null;
        if (!q) fillRect(r1, rF, sx0, sx1, i, 2);
        else { const pc0 = colOf(q.x), pc1 = colOf(q.x + PT), mid = (pc0 + pc1) / 2, hw = (pc1 - pc0) / 2;   // PILLAR WITH TALUD: the cap keeps its width, the shaft narrows to PILLAR_BASE of it over the top PILLAR_FLARE of its height (quadratic: a capital) and is straight below
          for (let r = r1; r < rF; r++) { const u = (r - r1 + 0.5) / (HYP.CELL * HYP.PILLAR_H), w = hw * (PBASE + (1 - PBASE) * Math.max(0, 1 - u / SC.TALUD.PILLAR_FLARE) ** 2); fillRect(r, r + 1, Math.max(sx0, Math.round(mid - w)), Math.min(sx1, Math.round(mid + w)), i, 2); } } }
      if (railM && dropT[i]) paintRail(i, x, y, hh, hs, sx0, sx1); }   // V7.3b: the rail of a stair tile on its outer columns, over the tile and what was painted before it
    // ---------------------------------------------------------------- floor visibility: the share of each walkable tile's area that keeps its top face in the final buffer
    const cnt = new Int32Array(N); for (let p = 0; p < tid.length; p++) if (face[p] === 1 && tid[p] >= 0 && !(railM && railM[p])) cnt[tid[p]]++;
    const vs = []; for (let i = 0; i < N; i++) if (walk[i] && area[i] > 0) vs.push(cnt[i] / area[i]);
    const visibility = { tiles: vs.length, mean: vs.length ? vs.reduce((a, b) => a + b, 0) / vs.length : 0, below50: vs.filter((v) => v < 0.5).length, below90: vs.filter((v) => v < 0.9).length, fullyHidden: vs.filter((v) => v < 0.01).length };
    // V8: the numbers of every room of a UNION (the chain strip shows them per room): its floor tiles, how many are fully hidden, the pillars standing at its walls (by the room of the nearest floor tile) and its tiles of the route
    let perRoom = null;
    if (many) { perRoom = {}; for (const id of rooms) perRoom[id] = { tiles: 0, fullyHidden: 0, pillars: 0, route: 0 };
      const roomAt = (cx, cy) => { const [mx, my] = toMap(cx, cy); return mx >= 0 && my >= 0 && mx < W && my < H ? S.roomMap[my * W + mx] : 0; };
      for (let i = 0; i < N; i++) if (walk[i] && area[i] > 0) { const e = perRoom[roomAt(i % Wc, (i / Wc) | 0)]; if (e) { e.tiles++; if (cnt[i] / area[i] < 0.01) e.fullyHidden++; } }
      for (const q of pillars) { const [ix, iy] = nearest(q.x, q.y), e = ix >= 0 ? perRoom[roomAt(ix, iy)] : null; if (e) e.pillars++; }
      if (opts.route) for (const t of opts.route) { const e = perRoom[S.roomMap[t]]; if (e) e.route++; } }
    // ---------------------------------------------------------------- the route check (BFS with the climb limit over the heights; needs opts.route = tile indices of the DAC3 route)
    const bfs = (hh, wk, st) => { const seen = new Uint8Array(N), par = new Int32Array(N).fill(-1), q = [st[1] * Wc + st[0]]; seen[q[0]] = 1;
      for (let qi = 0; qi < q.length; qi++) { const c = q[qi], x = c % Wc, y = (c / Wc) | 0;
        for (const [dx, dy] of NB) { const xx = x + dx, yy = y + dy; if (!inb(xx, yy)) continue; const j = yy * Wc + xx; if (wk[j] && !seen[j] && Math.abs(hh[j] - hh[c]) <= CLIMB + 1e-6) { seen[j] = 1; par[j] = c; q.push(j); } } }
      return { seen, par, count: q.length }; };
    let routeStretch = null, pauta = null;
    if (opts.route && opts.route.length) {
      const idx = []; opts.route.forEach((t, k) => { if (RS.has(S.roomMap[t])) idx.push(k); });
      if (idx.length) { let end = 0; while (end + 1 < idx.length && idx[end + 1] === idx[end] + 1) end++;   // the first contiguous stretch of the route inside this room
        const seg = idx.slice(0, end + 1).map((k) => toC(opts.route[k] % W, (opts.route[k] / W) | 0)), st = seg[0], gl = seg[seg.length - 1];
        const stretches = idx.reduce((n, k, j) => n + (j === 0 || k !== idx[j - 1] + 1 ? 1 : 0), 0);
        const climbOk = (hh) => seg.every((p, j) => j === 0 || Math.abs(hh[p[1] * Wc + p[0]] - hh[seg[j - 1][1] * Wc + seg[j - 1][0]]) <= CLIMB + 1e-6);
        routeStretch = { tiles: seg.length, seg, stretches, validConverted: seg.every(([x, y]) => walkX[y * Wc + x]) && climbOk(hExp), validNative: climbOk(hNative), terraces: [...new Set(seg.map(([x, y]) => ter[y * Wc + x]))].sort((a, b) => a - b) };
        const r25 = bfs(hExp, walkX, st), rN = bfs(hNative, walkN, st), reg = regC[st[1] * Wc + st[0]], dac = new Uint8Array(N); let dacN = 0;
        for (let i = 0; i < N; i++) if (walkN[i] && regC[i] === reg) { dac[i] = 1; dacN++; }
        let only25 = 0, onlyDac = 0, sameN = true; const unreached = [];
        for (let i = 0; i < N; i++) { if (r25.seen[i] && !dac[i]) only25++; if (dac[i] && !r25.seen[i]) { onlyDac++; if (unreached.length < 20) unreached.push(toMapT(i % Wc, (i / Wc) | 0)); } if (!!r25.seen[i] !== !!rN.seen[i]) sameN = false; }
        const gi = gl[1] * Wc + gl[0]; let route = null; if (r25.seen[gi]) { route = []; for (let c = gi; c >= 0; c = r25.par[c]) route.push([c % Wc, (c / Wc) | 0]); route.reverse(); }
        pauta = { entry: st, exit: gl, entryMap: toMapT(st[0], st[1]), exitMap: toMapT(gl[0], gl[1]), reachable: !!r25.seen[gi], routeTiles: route ? route.length : null, route, reach25: r25.count, reachNative: rN.count, dacRegion: dacN,
          sameSetRegion: only25 === 0 && onlyDac === 0, sameSetNative: sameN, only25, onlyDac, unreached }; } }
    return { room: rid, ...(many ? { rooms, perRoom } : {}), ps, terH, Wc, Hc, x0, x1, y0, y1, toMap: toMapT, toC: toCT, ...(ringTech ? { ringTech } : {}), ...(K > 1 ? { k: K, toMapK: toMap, toCK: toC } : {}), walk, walkNative: walkN, walkableTiles: walk.reduce((a, b) => a + b, 0), gates, connectors: exp, ter, stairC, hExp, hNative, HT, CL, BASE, ring, pillars, ...(pillarRule ? { pillarRule } : {}), wallTiles,
      ...(DRESS ? { dressInfo: dinfo } : {}), T: TP, conv: CONV, yaw: YAW, ...(NEWROW && T0.vis(-1, 0) ? { sideDir: -1 } : {}), ...(NEWROW ? { effectsOff: ['taludSub'] } : {}), paint: { tid, face, area, OFF, Hp, Wp, ...(DRESS ? { drD, drL, ...(drT ? { drT } : {}) } : {}), ...(under ? { under } : {}), ...(sideH ? { sideH } : {}), ...(railM ? { rail: railM } : {}) }, ...(WTOP ? { WTOP } : {}), visibility, routeStretch, pauta, relief, zGain: relief ? SC.RELIEF.ZH : 1, ...(relief && opts.treads === true ? { treads: true, ...(HYP.STAIR_EXAG_TREADS && EXAG > 1 ? { exagTreads: EXAG } : {}), treadsN: typeof opts.treadsN === 'number' && Number.isFinite(opts.treadsN) ? Math.min(5, Math.max(1, Math.round(opts.treadsN))) : 3 } : {}), ...(rails ? { rails: true } : {}), ...(SLEN < 1 ? { stairLen: SLEN } : {}), hyp: { WALL_T, PT, CLIMB, KSC, DYT, CT, ...(talud ? { LEAN, PILLAR_BASE: PBASE } : {}), ...(overlap ? { OVERLAP: true } : {}), ...(sub ? { LEAN_SUB } : {}), ...(rails ? { RAIL_W: RW } : {}), ...(NEWROW && talud ? { LEAN_W: LEANW } : {}), ...(NEWROW && rails ? { RAIL_WT: RW * WPX } : {}) }, ...(talud ? { talud: true } : {}), ...(roomTint ? { roomTint: true, roomC: rmC, ...(typeof opts.roomTintK === 'number' && Number.isFinite(opts.roomTintK) ? { roomTintK: Math.min(1, Math.max(0, opts.roomTintK)) } : {}) } : {}), ...(plates ? { plates, subTone } : {}) };
  };
})(window.EVO);
