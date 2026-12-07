/* STAGE 5 (mode 7), V19 "MODEL" (README 1.22; [U] 2026-12-06 14:42: "solo aplicas las otras curve, distance, etc en el 3d y despues haces los otros pasos normales como siempre, la tecnica solo cambia el modelo original"):
   the TECHNIQUE (Box / A / B "Distance" / C "Curves") chooses the 3D MODEL the 2.5D pass starts from; everything after it (the conversion, the flat painter, the depth pass, the guide) runs unchanged on that model.
   PURE and READ-ONLY on S: `E.s5.model.refine(S, P, tech, k)` returns a NEW shape S_k whose tiles are k x k sub-tiles (W * k, H * k); it never writes S.
     k = 1            returns S itself (the build of before, byte for byte);
     tech = 'box'     a pure replication (every sub-tile is its parent tile): the identity control;
     tech A / B / C   the LEVEL (`fine`) of a sub-tile is read from the contours of the technique: for A and B the highest level L whose contour (E.loopsOf(tech)(S, L, P), even-odd) contains the centre of the sub-tile,
                      looked up among the levels of the 3 x 3 tiles around it (the contours of a level never move a sub-tile by more than a tile; if no contour of those contains it, the lowest of them);
                      for C the level of the tile that owns the point (E.cellTileAt: the Voronoi cell of the displaced seeds, the pass 2 grid at k = 2).
     RIGID FOOTPRINT (proposal, to be confirmed by [U]): every walkable tile (not block, nowalk or void), every tile of a stair or ramp and its 1-tile ring (as P.anchor), and the route keep the level of their parent on ALL their sub-tiles; the technique only moves the
                      edge on the tiles that are not walkable. Everything else (block, void, nowalk, roomMap, region) is replicated from the parent tile; levelH is shared; the tile lists of S.stairs are replicated to their k x k sub-tiles.
   `S_k.model` = { tech, k, rigidTiles, subTiles, changed, up, down, inconsistent, ms } (the sub-tiles that took another level than their parent, how many higher / lower, and the points inside the contour of L + 1 but not inside the one of L).
   E.s5.model.refineRoute(route, W, k) replicates the tile ids of a route to the sub-tiles (in the order a path walks them), for opts.route of the scene built on S_k. */
(function (E0) {
  const E = E0.s5; if (!E || !E.scene) throw new Error('src/s5/model.js must be loaded after src/s5/scene.js');
  const MD = E.model = {};
  const subIds = (t, W, k) => { const tx = t % W, ty = (t / W) | 0, Wk = W * k, out = []; for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) out.push((ty * k + j) * Wk + tx * k + (j % 2 ? k - 1 - i : i)); return out; };   // boustrophedon: consecutive ids are neighbours
  MD.subIds = subIds;
  MD.refineRoute = (route, W, k) => { if (!route || !(k > 1)) return route; const out = []; for (const t of route) out.push(...subIds(t, W, k)); return out; };
  const inPoly = (lp, x, y) => { let c = false; for (let i = 0, j = lp.length - 1; i < lp.length; j = i++) { const a = lp[i], b = lp[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
  MD.refine = function (S, P, tech, k, mopt) {
    mopt = mopt || {};
    k = k > 1 ? Math.round(k) : 1; if (k === 1) return S;
    const t0 = Date.now(), W = S.W, H = S.H, Wk = W * k, Hk = H * k, NT = W * H, tc = tech || 'box';
    const rep = (a) => { if (!a) return a; const o = new a.constructor(Wk * Hk); for (let y = 0; y < Hk; y++) { const r = ((y / k) | 0) * W; for (let x = 0; x < Wk; x++) o[y * Wk + x] = a[r + ((x / k) | 0)]; } return o; };
    // the rigid tiles
    const rigid = new Uint8Array(NT), free = (i) => !S.block[i] && !(S.nowalk && S.nowalk[i]) && !(S.void && S.void[i]);
    // opts.rigid 'walk' (default) = every walkable tile is rigid; 'stairs' (measured alternative, NOT the default) = only void, the stairs / ramps with their ring and the route are rigid, a walkable tile follows the contour of the technique
    const rigidMode = mopt.rigid === 'stairs' ? 'stairs' : 'walk';
    for (let i = 0; i < NT; i++) if ((rigidMode === 'walk' && free(i)) || (S.void && S.void[i])) rigid[i] = 1;
    if (rigidMode === 'stairs' && mopt.route) for (const t of mopt.route) rigid[t] = 1;
    const stairTiles = new Set(); for (const st of S.stairs || []) { for (const t of st.bottom) stairTiles.add(t); for (const t of st.top) stairTiles.add(t); for (const q of (st.steps || [])) for (const t of q.tiles) stairTiles.add(t); }
    for (const t of stairTiles) { const tx = t % W, ty = (t / W) | 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const x = tx + dx, y = ty + dy; if (x >= 0 && y >= 0 && x < W && y < H) rigid[y * W + x] = 1; } }
    let rigidTiles = 0; for (let i = 0; i < NT; i++) rigidTiles += rigid[i];
    const fine = rep(S.fine), parentOf = (x, y) => ((y / k) | 0) * W + ((x / k) | 0);
    let changed = 0, up = 0, down = 0, subTiles = 0, inconsistent = 0;
    if (tc !== 'box') {
      const lvl = S.fineMask || S.fine, memo = new Map(), get = (L) => { let m = memo.get(L); if (!m) { m = E.loopsOf(tc)(S, L, P).map((lp) => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const q of lp) { if (q[0] < x0) x0 = q[0]; if (q[0] > x1) x1 = q[0]; if (q[1] < y0) y0 = q[1]; if (q[1] > y1) y1 = q[1]; } return { lp, x0, y0, x1, y1 }; }); memo.set(L, m); } return m; };
      const inside = (L, x, y) => { let c = false; for (const b of get(L)) { if (x < b.x0 || x > b.x1 || y < b.y0 || y > b.y1) continue; if (inPoly(b.lp, x, y)) c = !c; } return c; };
      for (let y = 0; y < Hk; y++) for (let x = 0; x < Wk; x++) {
        const t = parentOf(x, y); if (rigid[t]) continue; subTiles++;
        const px = (x + 0.5) / k + 1e-4, py = (y + 0.5) / k + 1.3e-4, tx = t % W, ty = (t / W) | 0; let L;
        if (tc === 'C') { const o = E.cellTileAt(S, P, px, py); L = o >= 0 && lvl[o] >= 0 ? lvl[o] : S.fine[t]; }
        else { const cand = new Set(); for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const xx = tx + dx, yy = ty + dy; if (xx >= 0 && yy >= 0 && xx < W && yy < H && S.fine[yy * W + xx] >= 0) cand.add(S.fine[yy * W + xx]); }
          const cs = [...cand].sort((a, b) => b - a); L = cs.length ? cs[cs.length - 1] : S.fine[t];
          for (let q = 0; q < cs.length; q++) if (cs[q] >= 1 && inside(cs[q], px, py)) { L = cs[q]; break; }
          for (const c of cs) if (c >= 1 && c + 1 <= S.maxFine && inside(c + 1, px, py) && !inside(c, px, py)) { inconsistent++; break; } }
        const o = y * Wk + x; if (L !== fine[o]) { changed++; if (L > fine[o]) up++; else down++; fine[o] = L; }
      }
    }
    const expand = (a) => { const out = []; for (const t of a) out.push(...subIds(t, W, k)); return out; };
    const stairs = (S.stairs || []).map((st) => ({ ...st, bottom: expand(st.bottom), top: expand(st.top), steps: (st.steps || []).map((q) => ({ ...q, tiles: expand(q.tiles) })) }));
    return { W: Wk, H: Hk, k, tech: tc, levelH: S.levelH, maxFine: S.maxFine, fine, fineBox: rep(S.fine),   /* V19b: the level a Box model gives every sub-tile (the parent's), the reference of opts.ringTech */ block: rep(S.block), void: rep(S.void), nowalk: rep(S.nowalk), roomMap: rep(S.roomMap), region: rep(S.region), stairs, cache: {},
      model: { tech: tc, k, rigid: rigidMode, rigidTiles, subTiles, changed, up, down, inconsistent, ms: Date.now() - t0 } };
  };
})(window.EVO);
