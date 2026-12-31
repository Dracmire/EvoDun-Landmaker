/* STAGE 3 · A DAC3 ROOM AS A MAQUETA (go "tres salas DAC en HD-2D", [R] 2026-12-30, design agreed 30-dic): `E.s3.salaDac.convert(S, P, orient, roomId, opts)` reads the shape that E.s3.shape built for the window of `dac_stage` and gives back the DATA of
   a maqueta (`evodun-maqueta/0.1`, the format of data/proto_maqueta_5f.json) for ONE room, so the camera v2 and the HD-2D texture of the maqueta draw it. READ-ONLY: it never writes S, P or the orientation, calls nothing of the original DAC chain and
   adds no composition rule (no planes, props, torches, objects, volumes: the geometry of DAC3 as it is). It uses only `E.s3.walkGraph` and `E.s3.tileWalkable` (DAC3) and `E.orient.lookOf`, and it runs in node and in the browser (no DOM, no fs).
   THE SCALE: S.levelH is in DAC TILE units (a tile = 1 unit wide, a terrace of the window = terH 4 = 2 H x 2 tiles), so by default 1 DAC tile = 2 x 2 cells and a height of `h` units = 2 h cells (1 H = 2 tiles = 4 cells, the `unidad_H_celdas` of the format), the proportions of the Box view of Stage; `opts.cells` (default `D.CELLS` 2) changes the number (the throne room uses 3); `opts.roomMap` replaces S.roomMap (the zones of a PNG: E.stage.zoneMap(S)); `opts.hero` = { x, y } tile of the shape where the player starts.
   THE CROP: the bounding box of the room's tiles (S.roomMap) + MARGIN tiles on every side; outside the shape = empty (class 0).
   THE TURN OF THE DATA (not of the camera): the camera v2 looks toward DECREASING rows, so the grid is rotated n = yaw / 90 quarter turns, (x, y) -> (h - 1 - y, x), so that the look vector of the yaw (`lookOf(yaw)`) becomes (0, -1); yaw 0 = no turn; it is a rotation (determinant +1), never a mirror.
   CLASSES: walkable tile (not blocked, DAC3's own `tileWalkable`) -> floor 1; carved tile (a stair of the `steps` style: its own tread height) -> stair 2; blocked and not void -> wall 3 (top = its height, foot = the lowest floor / stair among its 8 neighbours, else the lowest floor of the crop); void -> 0. No pillars, no rails.
   WALKING: `caminable` = the floor and stair cells of THE room only (the neighbours are drawn, not walked). The extension matrix `paso` (uint8, bits 1 N, 2 S, 4 E, 8 W of the ROTATED grid) says which one-cell moves DAC3 allows: inside a tile always, between two tiles only if the walking graph of DAC3 has the edge,
   so a drop between two terraces blocks and a stair lets the player pass. Water: DAC3 has none in this window (S.water is empty); a pack with water would draw it as the floor / wall of its tile (nothing is invented). Every constant is named here. */
(function () {
  const E0 = window.EVO, E = E0.s3, D = (E.salaDac = {});
  D.MARGIN = 12;       // tiles of scenery around the bounding box of the room
  D.CELLS = 2;         // cells per DAC tile, in x, in y and (as height) in z
  D.H_CELLS = 4;       // cells per H (the `unidad_H_celdas` of the format): 1 H = 2 tiles
  D.BITS = { N: 1, S: 2, E: 4, W: 8 };
  D.hooks = {};        // test-only switches (the named mutations of tools/test_sala_dac.js): mirror, noScale

  /* one quarter turn of a w x h grid: the tile (x, y) goes to (h - 1 - y, x); the new grid is h x w. `mirror` (a hook) swaps to the transpose, a reflection */
  D.turn = (x, y, w, h) => (D.hooks.mirror ? [y, x] : [h - 1 - y, x]);
  D.turns = (yaw) => ((Math.round(yaw / 90) % 4) + 4) % 4;

  D.convert = function (S, P, orient, roomId, opts) {
    opts = opts || {};
    const rec = orient.byId.get(roomId); if (!rec) throw new Error('E.s3.salaDac.convert: room ' + roomId + ' is not in the orientation');
    const C = opts.cells || D.CELLS, roomMap = opts.roomMap || S.roomMap, SW = S.W, SH = S.H, margin = opts.margin === undefined ? D.MARGIN : opts.margin, yaw = rec.yaw, nt = D.turns(yaw), look = E0.orient.lookOf(yaw);
    // the room's bounding box and the crop
    let x0 = Infinity, y0 = Infinity, x1 = -1, y1 = -1;
    for (let i = 0; i < SW * SH; i++) if (roomMap[i] === roomId) { const x = i % SW, y = (i / SW) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) throw new Error('E.s3.salaDac.convert: room ' + roomId + ' has no tiles');
    const room = { w: x1 - x0 + 1, h: y1 - y0 + 1 }, cx0 = x0 - margin, cy0 = y0 - margin, cw = room.w + 2 * margin, ch = room.h + 2 * margin;
    const nb = E.walkGraph(S, P), walkTile = (i) => !S.block[i] && E.tileWalkable(S, i);
    const lv = (i) => S.levelH[S.fine[i]] * (D.hooks.noScale ? 1 : C);   // the height of a tile in cells
    // 1. the crop in DAC tile coordinates: class, top, source tile index (-1 = outside the shape)
    const n0 = cw * ch, CL0 = new Uint8Array(n0), TOP0 = new Float32Array(n0).fill(NaN), SRC0 = new Int32Array(n0).fill(-1), LEV0 = new Float64Array(n0).fill(-1), IN0 = new Uint8Array(n0);
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) { const sx = cx0 + x, sy = cy0 + y, k = y * cw + x; if (sx < 0 || sy < 0 || sx >= SW || sy >= SH) continue; const i = sy * SW + sx; SRC0[k] = i;
      if (S.void && S.void[i]) continue;   // void: nothing (class 0)
      TOP0[k] = lv(i); LEV0[k] = S.fine[i];
      if (S.carved && S.carved[i] && walkTile(i)) CL0[k] = 2; else if (walkTile(i)) CL0[k] = 1; else CL0[k] = 3;
      if (roomMap[i] === roomId && CL0[k] !== 3) IN0[k] = 1; }
    // 2. the turn of the data
    let w = cw, h = ch, CL = CL0, TOP = TOP0, SRC = SRC0, LEV = LEV0, IN = IN0;
    for (let t = 0; t < nt; t++) { const nw = h, nh = w, n = nw * nh, c2 = new Uint8Array(n), t2 = new Float32Array(n).fill(NaN), s2 = new Int32Array(n).fill(-1), l2 = new Float64Array(n).fill(-1), i2 = new Uint8Array(n);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const [nx, ny] = D.turn(x, y, w, h), a = y * w + x, b = ny * nw + nx; c2[b] = CL[a]; t2[b] = TOP[a]; s2[b] = SRC[a]; l2[b] = LEV[a]; i2[b] = IN[a]; }
      w = nw; h = nh; CL = c2; TOP = t2; SRC = s2; LEV = l2; IN = i2; }
    // 3. the foot of every wall tile (tile level): the lowest floor / stair among its 8 neighbours, else the lowest floor of the crop; never above its own top
    let lowFloor = Infinity; for (let k = 0; k < w * h; k++) if ((CL[k] === 1 || CL[k] === 2) && TOP[k] < lowFloor) lowFloor = TOP[k]; if (!Number.isFinite(lowFloor)) lowFloor = 0;
    const FOOT = new Float32Array(w * h).fill(NaN);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = y * w + x; if (CL[k] !== 3) continue; let m = Infinity;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue; const j = yy * w + xx; if ((CL[j] === 1 || CL[j] === 2) && TOP[j] < m) m = TOP[j]; }
      FOOT[k] = Math.min(Number.isFinite(m) ? m : lowFloor, TOP[k]); }
    // 4. the walking edges of DAC3 on the turned grid: bit d of tile k = a step from k to its neighbour in direction d
    const DIRS = [['N', 0, -1], ['S', 0, 1], ['E', 1, 0], ['W', -1, 0]], TB = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = y * w + x; if (!IN[k] || SRC[k] < 0) continue; const ns = nb(SRC[k]);
      for (const [nm, dx, dy] of DIRS) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue; const j = yy * w + xx; if (SRC[j] >= 0 && ns.indexOf(SRC[j]) >= 0) TB[k] |= D.BITS[nm]; } }
    // 5. the cells: every tile is CELLS x CELLS cells
    const Wc = w * C, Hc = h * C, N = Wc * Hc;
    const clase = new Uint8Array(N), altura = new Float32Array(N), soporte = new Float32Array(N), caminable = new Uint8Array(N), nivel = new Float64Array(N).fill(-1), paso = new Uint8Array(N), own = new BigInt64Array(N).fill(-1n), face = new BigInt64Array(N), pa = new BigInt64Array(N).fill(-1n);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = y * w + x, c = CL[k]; if (!c) continue;
      for (let dy = 0; dy < C; dy++) for (let dx = 0; dx < C; dx++) { const cx = x * C + dx, cy = y * C + dy, q = cy * Wc + cx;
        clase[q] = c; altura[q] = TOP[k]; soporte[q] = c === 3 ? FOOT[k] : 0; nivel[q] = c === 3 ? -1 : LEV[k];
        if (IN[k]) { caminable[q] = 1; pa[q] = BigInt(roomId); let m = 0;
          for (const [nm, ddx, ddy] of DIRS) { const ex = cx + ddx, ey = cy + ddy; if (ex < 0 || ey < 0 || ex >= Wc || ey >= Hc) continue; const sameTile = Math.floor(ex / C) === x && Math.floor(ey / C) === y;
            if (sameTile || (TB[k] & D.BITS[nm])) m |= D.BITS[nm]; }
          paso[q] = m; } } }
    let hero = null; if (opts.hero) { const hi = opts.hero.y * SW + opts.hero.x; for (let k = 0; k < w * h; k++) if (SRC[k] === hi) hero = [(k % w) * C + C / 2, ((k / w) | 0) * C + C / 2]; }
    const nWalk = caminable.reduce((a, b) => a + b, 0);
    return { id: opts.id || 'stage3_sala_dac_' + roomId, room: roomId, dir: rec.dir, yaw, turns: nt, look, lookAfter: [0, -1], w, h, Wc, Hc, crop: { x0: cx0, y0: cy0, w: cw, h: ch }, roomBox: { x0, y0, w: room.w, h: room.h }, margin,
      cells: C, a: { clase, altura, soporte, caminable, nivel, own, face, paso, rails: new BigInt64Array(0) }, hero, labels: pa, tileW: w, tileH: h, srcTile: SRC, tileIn: IN, tiles: { walk: IN.reduce((a, b) => a + b, 0), cells: nWalk }, stats: { lowFloor } };
  };

  /* the one-cell step rule of the viewer for a pack that carries `paso` (a DAC room); a pack without it (the maqueta 5F) walks as before: only `caminable` decides. (ix, iy) -> (nx, ny) are adjacent cells. */
  D.stepOk = function (a, W, ix, iy, nx, ny) {
    if (!a.paso) return true;
    const bit = nx > ix ? D.BITS.E : nx < ix ? D.BITS.W : ny > iy ? D.BITS.S : D.BITS.N; return (a.paso[iy * W + ix] & bit) !== 0; };
})();
