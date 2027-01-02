/* STAGE 3 · MAQUETA 5F · HD-2D TEXTURE AND SPRITE (go "Y10 en HD-2D sin efectos", step 2, [R] 2026-12-30, approved by [U]): the texture of every face of the maqueta painter (src/s3/maqueta.js) and a 16 x 16 sprite for the hero, drawn
   on the plain canvas 2D with the SAME camera as the flat polygons: no WebGL, no library, no stretched image. Each texel is a SQUARE of the face in the world (a tile = 4 cells = 1 H, P texels per tile side, P = 8 or 16), projected by `cam.p`.
   The picture of the flat painter is the base: the polygon is filled as today (its colour without the checker) and the texels are laid over it, clipped to the polygon, so a textured face covers the same polygon as before.
   One gray image per face type multiplies the colour of today (class, terrace tone, vertical shade): floor (floor tops, stairs), wallFace (south / lateral faces of cells, rails and low walls), wallTop (wall tops, rail tops, low wall tops), shaft (pillar shafts), cap (pillar caps).
   The images are made by code (`T.make`); a user image replaces one of them (`T.fromGray`: it is read as gray, resampled to P x P and divided by its mean, so the tone of the face does not change).
   Texture coordinates are WORLD coordinates (floor: x, y; south face: x, h; lateral face: y, h), so the texture goes on from one cell to the next without a cut.
   EVERY NUMBER HERE IS PROVISIONAL ([U] chooses by looking). Visual only: nothing of the data, the camera values or the walking changes. Uses no xf / lamCam / vista (T stays blocked). */
(function (E) {
  const T = (E.s3 = E.s3 || {}).maquetaTex = {};
  T.FACES = ['floor', 'wallFace', 'wallTop', 'shaft', 'cap'];
  T.TILE_CELLS = 4;          // a tile = 4 cells = 1 H, with any camera
  T.GRAIN = 0.09;            // the grain: +- 9 % of the colour
  T.JOINT = 0.8;             // a joint is 20 % darker
  T.LIGHT = 1.2;             // a lit edge is 20 % lighter
  T.COURSE_CELLS = 2;        // the courses of a wall face are 2 cells high; the vertical joints are one per tile, alternated between courses
  T.SHAFT_JOINT_CELLS = 2;   // a horizontal joint every 2 cells on a pillar shaft
  const hash = (a, b, c) => { let h = Math.imul(a + 1, 374761393) ^ Math.imul(b + 7, 668265263) ^ Math.imul(c + 13, 2147483647); h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
  /* the generated image of a face type for P texels per tile side: Float32Array(P * P) of multipliers, row 0 = the top of the tile in h (south / lateral faces) or the north edge (floor) */
  T.make = function (face, P) {
    const m = new Float32Array(P * P), fi = T.FACES.indexOf(face), half = P >> 1;
    for (let r = 0; r < P; r++) for (let c = 0; c < P; c++) {
      let v = 1 + T.GRAIN * (2 * hash(fi, r * P + c, P) - 1);
      if (face === 'floor') { if (r === 0 || c === 0) v *= T.JOINT; }                                   // a 1 texel joint on every tile edge
      else if (face === 'wallFace') { const course = r < half ? 0 : 1; if (c === (course ? half : 0)) v *= T.JOINT; if (r % half === 0) v *= T.LIGHT; }   // courses of 2 cells, vertical joints alternated, the top texel row of every course lit
      else if (face === 'shaft') { if (r % half === half - 1) v *= T.JOINT; }                           // a horizontal joint at the foot of every 2-cell stretch
      m[r * P + c] = v;
    }
    return m;
  };
  /* a user image -> a face image: gray = (r + g + b) / 3 of the RGBA data (w x h), resampled (nearest) to P x P and divided by its mean (the tone of the face stays) */
  T.fromGray = function (rgba, w, h, P) {
    const m = new Float32Array(P * P); let sum = 0;
    for (let r = 0; r < P; r++) for (let c = 0; c < P; c++) { const sx = Math.min(w - 1, Math.floor((c + 0.5) * w / P)), sy = Math.min(h - 1, Math.floor((r + 0.5) * h / P)), o = (sy * w + sx) * 4, g = (rgba[o] + rgba[o + 1] + rgba[o + 2]) / 3; m[r * P + c] = g; sum += g; }
    const mean = sum / (P * P) || 1; for (let i = 0; i < m.length; i++) m[i] /= mean;
    return m;
  };
  /* the set of images for P: the generated ones, replaced by `custom[face]` = { rgba, w, h } where given */
  T.set = function (P, custom) { const o = { P }; for (const f of T.FACES) o[f] = custom && custom[f] ? T.fromGray(custom[f].rgba, custom[f].w, custom[f].h, P) : T.make(f, P); return o; };

  /* which orientation a face tag has: 'F' = horizontal (a = x, b = y), 'S' = south (a = x, b = h), 'L' = lateral (a = y, b = h) */
  const orient = (k) => (/south|shaft-s/.test(k) ? 'S' : /lateral|shaft-l/.test(k) ? 'L' : 'F');
  T.orientOf = orient;
  const colCache = new Map(), css = (r, g, b) => { const key = (r << 16) | (g << 8) | b; let s = colCache.get(key); if (!s) { s = `rgb(${r},${g},${b})`; if (colCache.size > 60000) colCache.clear(); colCache.set(key, s); } return s; };
  const cl = (v) => (v < 0 ? 0 : v > 255 ? 255 : Math.round(v));
  const EPS = 1e-6;

  /* FLAT TONES: a face colour c in steps (+2 lit edge, +1 light, 0 base, -1 shade, -2 deep shade) and the contour ink ('L'). Shades lean to violet, lights to cream. */
  const mix = (c, k, to, a) => [cl(c[0] * k * (1 - a) + to[0] * a), cl(c[1] * k * (1 - a) + to[1] * a), cl(c[2] * k * (1 - a) + to[2] * a)];
  const CREAM = [255, 236, 190], VIOLET = [52, 40, 92], DEEP = [40, 30, 80], INK = [30, 24, 40];
  T.tone = (c, l) => (l === 'L' ? mix(c, 0.36, INK, 0.5) : l >= 2 ? mix(c, 1.35, CREAM, 0.18) : l === 1 ? mix(c, 1.18, CREAM, 0.10) : l === 0 ? c.slice() : l === -1 ? mix(c, 0.74, VIOLET, 0.14) : mix(c, 0.52, DEEP, 0.22));
  const rnd = (a, b, s) => hash(a + 5000, b + 5000, s);
  /* two small crack drawings and a chip, in texels of a 16 x 16 tile: [col, row] */
  const CRACKS = [[[4, 3], [5, 4], [5, 5], [6, 6], [7, 6], [8, 7], [8, 8]], [[12, 9], [11, 10], [10, 10], [9, 11], [9, 12]], [[3, 10], [4, 10], [3, 11]]];
  const md = (v, n) => ((v % n) + n) % n;
  /* the drawn level of one texel: ia, ib = world texel indices; P = texels per tile (16 -> 8 rows per brick course) */
  const flatLevel = (tx, o, ia, ib, P) => {
    const k = 16 / P, c = md(ia, P), half = P >> 1;
    if (tx === 'floor' || tx === 'wallTop') {
      const ta = Math.floor(ia / P), tb = Math.floor(ib / P), r = md(ib, P);
      if (r === 0 || c === 0) return -1;
      const v = rnd(ta, tb, 3);
      if (v < 0.22) { const set = CRACKS[v < 0.08 ? 0 : v < 0.16 ? 1 : 2]; if (set.some((q) => q[0] === c * k && q[1] === r * k)) return -1; }
      if (r === 1 || c === 1) return tx === 'floor' ? 1 : 0;
      return 0;
    }
    if (tx === 'wallFace' || tx === 'shaft') {
      const course = Math.floor(ib / half), row = md(ib, half), shift = md(course, 2) * half, brick = Math.floor((ia - shift) / P), col = md(ia - shift, P);   // ib grows upward on vertical faces: row 0 = the foot of the brick
      if (row === 0 || (tx === 'wallFace' && col === 0)) return -1;
      if (row === half - 1) return 1;
      const v = rnd(brick, course, 11);
      if (v < 0.10) { const cm = rnd(brick, course, 17) < 0.5 ? col : P - 1 - col; if ((cm === 4 && row === 5) || (cm === 5 && row === 4) || (cm === 5 && row === 3) || (cm === 6 && row === 2)) return -1; }
      else if (v < 0.17) { if (row >= half - 2 && col >= P - 3) return -1; }
      return 0;
    }
    return 0;
  };
  T.flatLevel = flatLevel;
  /* draws the texels of one polygon (world quad `pts`, base colour `rgb`) over its flat fill; `tag` = { k, tx } as the painter emits; tex = T.set(...). Returns the number of texels drawn. */
  T.drawFace = function (ctx, cam, pts, rgb, tag, tex) {
    const P = tex.P, s = T.TILE_CELLS / P, img = tex[tag.tx], o = orient(tag.k), isCap = tag.tx === 'cap';
    const A = (q) => (o === 'L' ? q[1] : q[0]), B = (q) => (o === 'F' ? q[1] : q[2]);
    let amin = Infinity, amax = -Infinity, bmin = Infinity, bmax = -Infinity;
    for (const q of pts) { const a = A(q), b = B(q); if (a < amin) amin = a; if (a > amax) amax = a; if (b < bmin) bmin = b; if (b > bmax) bmax = b; }
    const rect = o === 'F' ? true : Math.abs(A(pts[0]) - A(pts[3])) < EPS && Math.abs(A(pts[1]) - A(pts[2])) < EPS;
    const al = (v) => Math.abs(v / s - Math.round(v / s)) < EPS, aligned = rect && al(amin) && al(amax) && al(bmin) && al(bmax);
    const ia0 = Math.floor(amin / s + EPS), ia1 = Math.ceil(amax / s - EPS), ib0 = Math.floor(bmin / s + EPS), ib1 = Math.ceil(bmax / s - EPS), na = ia1 - ia0, nb = ib1 - ib0;
    if (na <= 0 || nb <= 0) return 0;
    const zTop = pts[0][2], zBot = pts[3][2], hz = pts[0][2];
    const LZ = E.s3.luz && E.s3.luz.cur, side = o === 'L' && cam.pivot ? (pts[0][0] < cam.pivot[0] ? 1 : -1) : 1;   // light and shadow (src/s3/luz.js)
    // the world point of a lattice vertex (a, b): horizontal face at its height; vertical faces: the position along the face's own axis (a) and the other horizontal coordinate interpolated along the h edge (a tapered pillar leans)
    const w3 = (a, b) => {
      if (o === 'F') return [a, b, hz];
      const t = zTop === zBot ? 0 : (b - zTop) / (zBot - zTop);
      return o === 'S' ? [a, pts[0][1] + (pts[3][1] - pts[0][1]) * t, b] : [pts[0][0] + (pts[3][0] - pts[0][0]) * t, a, b];
    };
    const vx = new Float64Array((na + 1) * (nb + 1) * 2);
    for (let j = 0; j <= nb; j++) for (let i = 0; i <= na; i++) { const q = w3((ia0 + i) * s, (ib0 + j) * s), p = cam.p(q[0], q[1], q[2]), n = (j * (na + 1) + i) * 2; vx[n] = p[0]; vx[n + 1] = p[1]; }
    if (!aligned) { ctx.save(); ctx.beginPath(); for (let k = 0; k < 4; k++) { const p = cam.p(pts[k][0], pts[k][1], pts[k][2]); if (k) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); } ctx.closePath(); ctx.clip(); }
    let n = 0;
    for (let j = 0; j < nb; j++) for (let i = 0; i < na; i++) {
      const ia = ia0 + i, ib = ib0 + j, c = ((ia % P) + P) % P, mb = ((ib % P) + P) % P, r = o === 'F' ? mb : P - 1 - mb;
      const PT = tag.pt | 0, ca = (ia + 0.5) * s, cb = (ib + 0.5) * s, mk0 = (PT & 2) && tag.mk ? tag.mk(ca, cb, s) : null, dim = !!(tag.sh && tag.sh(ca, cb)), mk = mk0;
      if (PT & 1) { let l = tag.cloth ? 0 : flatLevel(tag.tx, o, ia, ib, P);
        if (LZ && l > 0) l = 0;   // the shaded room: no light painted into the drawing, the normal map makes it
        if (isCap && !LZ && (ca < amin + s || ca > amax - s || cb < bmin + s || cb > bmax - s)) l = 1;
        let lv = mk !== null ? mk : l, tb = -1;
        if (LZ) {
          const groove = (x, y) => { const u = (x + 0.5) * s, v = (y + 0.5) * s; if (tag.mk && (PT & 2) && tag.mk(u, v, s) === 'L') return true; if (isCap && (u < amin || u > amax || v < bmin || v > bmax)) return true; return !tag.cloth && flatLevel(tag.tx, o, x, y, P) === -1; };
          const t = LZ.texel(o, ia, ib, w3(ca, cb), groove, tag.fold && o !== 'F'); tb = t[1];
          if (lv !== 'L') lv = Math.max(-2, Math.min(2, lv + (tag.nr ? 0 : t[0]))); }
        if (dim && lv !== 'L') lv = Math.max(-2, Math.min(0, lv) - 1); let q = T.tone(rgb, lv); if (tb >= 0) q = LZ.tint(q, tb); ctx.fillStyle = css(q[0], q[1], q[2]); }
      else if (mk !== null) { const q = T.tone(rgb, mk); ctx.fillStyle = css(q[0], q[1], q[2]); }
      else { let m = img[r * P + c];
        if (isCap) { if (ca < amin + s || ca > amax - s || cb < bmin + s || cb > bmax - s) m *= T.LIGHT; }
        if (dim) m *= 0.72;
        ctx.fillStyle = css(cl(rgb[0] * m), cl(rgb[1] * m), cl(rgb[2] * m)); }
      const n0 = (j * (na + 1) + i) * 2, n1 = n0 + 2, n2 = ((j + 1) * (na + 1) + i + 1) * 2, n3 = n2 - 2;
      ctx.beginPath(); ctx.moveTo(vx[n0], vx[n0 + 1]); ctx.lineTo(vx[n1], vx[n1 + 1]); ctx.lineTo(vx[n2], vx[n2 + 1]); ctx.lineTo(vx[n3], vx[n3 + 1]); ctx.closePath(); ctx.fill(); if (tag.pt) { ctx.strokeStyle = ctx.fillStyle; ctx.stroke(); } n++;
    }
    if (!aligned) ctx.restore();
    return n;
  };

  /* THE SPRITE: an original 16 x 16 figure (no third-party material), 1 tile (4 cells = 1 H) high, feet on the bottom row, facing the camera, still. '.' = nothing. */
  T.SPRITE_ROWS = [
    '......oooo......',
    '.....ohhhho.....',
    '....ohhhhhho....',
    '....ohssssho....',
    '....osesseso....',
    '....osssssso....',
    '.....ooccoo.....',
    '....occCCcco....',
    '...occcCCccco...',
    '...obbbbbbbbo...',
    '...occcccccco...',
    '...occcccccco...',
    '...occcccccco...',
    '...ollo..ollo...',
    '...ollo..ollo...',
    '..ooooo..ooooo..'];
  T.SPRITE_PAL = { o: [30, 24, 40], h: [96, 56, 44], s: [240, 200, 160], e: [40, 30, 50], c: [60, 90, 170], C: [96, 138, 214], b: [214, 178, 64], l: [78, 56, 44] };
  T.SPRITE_PX = 16; T.SPRITE_CELLS = 4;   // 16 x 16 texels over 4 x 4 cells: 0.25 cell per texel
  /* the texel squares of the sprite as world quads [[x, y, h] x 4] + colour, for a camera whose screen-up in the world is `up` ([ux, uy, uz], unit) and whose right is +x; the feet (bottom centre) are at (x, y, h) */
  T.spriteQuads = function (pos, up) {
    const out = [], t = T.SPRITE_CELLS / T.SPRITE_PX, R = T.SPRITE_ROWS;
    const at = (cx, v) => [pos.x + cx, pos.y + up[1] * v, pos.h + up[2] * v];   // cx = offset along +x, v = height along `up`
    for (let j = 0; j < R.length; j++) for (let i = 0; i < R[j].length; i++) { const ch = R[j][i]; if (ch === '.') continue; const x0 = -T.SPRITE_CELLS / 2 + i * t, v1 = T.SPRITE_CELLS - j * t, v0 = v1 - t; const low = (x, y) => y < 0 || y >= R.length || x < 0 || x >= R[y].length || R[y][x] === '.' || R[y][x] === 'o';
      let g = null; if (ch !== 'o') { let ga = 0, gb = 0; for (const [da, db] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const w = low(i + da, j - db) ? 1 : (R[j - db][i + da] !== ch && R[j - db][i + da] !== 'e' && ch !== 'e') ? 0.45 : low(i + 2 * da, j - 2 * db) ? 0.4 : 0; ga += da * w; gb += db * w; } if (ch === 'c' && j >= 10 && j <= 12) { ga = i % 4 === 1 ? -1 : i % 4 === 2 ? 1 : 0; gb = 0; } g = [ga, gb]; }
      out.push({ pts: [at(x0, v1), at(x0 + t, v1), at(x0 + t, v0), at(x0, v0)], rgb: T.SPRITE_PAL[ch].slice(), ch, g }); }
    return out;
  };
  /* the screen-up vector in the world for a camera: the camera v2 tilts by cfg.betaDeg about x, so up = (0, -sin b, cos b); any other camera: vertical */
  T.upOf = (cam) => { if (cam && cam.cfg && typeof cam.cfg.betaDeg === 'number') { const b = cam.cfg.betaDeg * Math.PI / 180; return [0, -Math.sin(b), Math.cos(b)]; } return [0, 0, 1]; };
})(window.EVO = window.EVO || {});
