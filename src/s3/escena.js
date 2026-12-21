/* STAGE 3 · ESCENA (go stage3_vista_replica): a GREYBOX SCENE of our own, declared as DATA (an `EVO_ESCENAS.<id>` pack), drawn through the SAME camera of mode 3 (`E.makeCam`, Cam 6 + the `vista` of the example).
   It exists to compare a judge's frame with a render that shares the camera AND the scene layout (the neutral room of the maqueta shares only the camera). The frozen maqueta, its packs and its painter are NOT touched: this module is an addition that
   an example opts into with the field `escena: '<window global>'` (absent = nothing of this file runs, every other example is unchanged).
   Declared (nothing else is added):
     - geometry: convex planar polygons made from a few primitives: `prism` (a convex footprint extruded between z0 and z1; the top and the sides may carry a material), `hip` (a rectangular body with a four-water roof), `stairs` (treads and risers between two z), `plane` (a flat polygon at z: ground, water, a decal),
       `quad` (any planar convex quad), `rail` (a thin balustrade: a top bar and posts). Units are CELLS (the hero is `tilesPerH` = 4 cells tall), z up.
     - materials: ONLY colour + procedural TEXTURE (cobble, brick, roof tiles, planks, blocks, water, grass, plain); a texture is a function of the world point on the face (no image, nothing third-party).
     - shading: the same rule as the painter: a face is lit by its normal only (top 1, front 0.86, side 0.64); no lights, no shadows, no props, no effects.
     - characters: placeholder capsules (the hero's shape, another colour) at their declared cells.
   The renderer is a z-buffer rasteriser (supersampled): per pixel the ray of the pixel (`cam.unp` at two heights) meets the plane of the polygon, the hit is tested against the polygon, the depth is `cam.depth` (larger = nearer). `E.s3.escena.model(pack)` builds the stand-in model that `E.s3.maqueta.stub` reads (the shared hero / tracking code). */
(function (E0) {
  const ES = {};
  const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
  // deterministic hash noise (no Math.random: the same pixels every run)
  const hash = (a, b, c) => { let h = (Math.imul(Math.floor(a) | 0, 374761393) + Math.imul(Math.floor(b) | 0, 668265263) + Math.imul(Math.floor(c || 0) | 0, 2147483647 & 1274126177)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967295; };
  const mul = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
  ES.hash = hash;
  /* textures: f(u, v, mat) -> brightness multiplier array [k] or colour override [r,g,b]; u, v in cells on the face */
  const rows = (u, v, bw, bh, gap, seed) => {   // a running-bond grid: rows of height bh, bricks of width bw (offset by half every other row)
    const r = Math.floor(v / bh), off = (r & 1) ? bw / 2 : 0, c = Math.floor((u + off) / bw), fu = ((u + off) / bw - c), fv = (v / bh - r);
    const edge = fu < gap / bw || fv < gap / bh;
    return { edge, id: hash(c, r, seed || 0), c, r, fu, fv };
  };
  ES.TEX = {
    plain: (u, v, m) => 1 + (m.noise || 0) * (hash(Math.floor(u * 3), Math.floor(v * 3), 7) - 0.5),
    cobble: (u, v, m) => { const s = m.s || 1, q = rows(u, v, 1.5 * s, 0.9 * s, 0.12 * s, 3); return q.edge ? 0.55 : 0.86 + 0.28 * q.id; },
    brick: (u, v, m) => { const s = m.s || 1, q = rows(u, v, 1.0 * s, 0.45 * s, 0.07 * s, 5); return q.edge ? 0.6 : 0.88 + 0.22 * q.id; },
    blocks: (u, v, m) => { const s = m.s || 1, q = rows(u, v, 2.2 * s, 1.1 * s, 0.09 * s, 11); return q.edge ? 0.62 : 0.90 + 0.16 * q.id; },
    tiles: (u, v, m) => { const s = m.s || 1, r = Math.floor(v / (0.8 * s)), fv = v / (0.8 * s) - r, c = Math.floor(u / (0.7 * s) + ((r & 1) ? 0.5 : 0)), fu = u / (0.7 * s) + ((r & 1) ? 0.5 : 0) - c; return (fv < 0.12 || fu < 0.06) ? 0.66 : 0.92 + 0.16 * hash(c, r, 9) - 0.10 * fv; },
    planks: (u, v, m) => { const s = m.s || 1, c = Math.floor(u / (0.9 * s)), fu = u / (0.9 * s) - c, seg = Math.floor(v / (6 * s) + hash(c, 0, 2) * 3); return fu < 0.07 ? 0.55 : 0.84 + 0.24 * hash(c, seg, 4); },
    water: (u, v, m) => 0.9 + 0.2 * hash(Math.floor(u * 0.7), Math.floor(v * 2.2), 13),
    grass: (u, v, m) => 0.82 + 0.34 * hash(Math.floor(u * 1.5), Math.floor(v * 1.5), 17),
    sand: (u, v, m) => 0.9 + 0.2 * hash(Math.floor(u * 2), Math.floor(v * 2), 19),
  };
  ES.shade = (n) => Math.min(1, 0.64 + 0.22 * Math.max(n[1], 0) + 0.36 * Math.max(n[2], 0));   // top 1, front (+y: toward the camera at yaw 0) 0.86, side 0.64

  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  /* a face = { v: [[x,y,z]...] convex, mat: {c, tex, s, noise}, bias, u: [ux,uy,uz], vv: [..] } ; the texture frame is derived when absent */
  function face(v, mat, o) {
    o = o || {}; const n0 = norm(cross(sub(v[1], v[0]), sub(v[2], v[0]))); let n = n0;
    if (o.up) { if (n[2] < 0) n = [-n[0], -n[1], -n[2]]; } else if (o.out) { const c = o.out; const m = [(v[0][0] + v[2][0]) / 2, (v[0][1] + v[2][1]) / 2, (v[0][2] + v[2][2]) / 2]; if (dot(n, sub(m, c)) < 0) n = [-n[0], -n[1], -n[2]]; }
    let U, V; if (Math.abs(n[2]) > 0.9) { U = [1, 0, 0]; V = [0, 1, 0]; } else { const h = norm([-n[1], n[0], 0]); U = h; V = [0, 0, 1]; if (o.slope) { U = norm(sub(v[1], v[0])); V = norm(cross(n, U)); } }
    return { v, n, mat, bias: o.bias || 0, U, V, o: v[0], tag: o.tag };
  }
  ES.face = face;

  /* ---- primitives -> faces ---- */
  function prism(p, out) {   // { poly:[[x,y]..], z0, z1, top, side, topMat }
    const poly = p.poly, n = poly.length, z0 = p.z0, z1 = p.z1, side = p.side || p.mat, top = p.top || side;
    let cx = 0, cy = 0; for (const q of poly) { cx += q[0]; cy += q[1]; } cx /= n; cy /= n;
    const c = [cx, cy, (z0 + z1) / 2];
    if (p.topFace !== false) out.push(face(poly.map((q) => [q[0], q[1], z1]), top, { up: true }));
    for (let i = 0; i < n; i++) { const a = poly[i], b = poly[(i + 1) % n]; out.push(face([[a[0], a[1], z0], [b[0], b[1], z0], [b[0], b[1], z1], [a[0], a[1], z1]], side, { out: c })); }
  }
  const box = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  ES.box = box;
  function hip(p, out) {   // { rect:[x0,y0,x1,y1], z0 (eave), rise, inset (ridge shortening), mat, roof, eave (overhang) }
    const [x0, y0, x1, y1] = p.rect, ov = p.eave || 0, ex0 = x0 - ov, ey0 = y0 - ov, ex1 = x1 + ov, ey1 = y1 + ov, z = p.z0, zr = p.z0 + p.rise, w = ex1 - ex0, d = ey1 - ey0, ins = Math.min(w, d) / 2 * (p.ridgeFrac === undefined ? 1 : 1 - p.ridgeFrac);
    // ridge: along the longer axis; for a square it is a pyramid (ridgeFrac 0)
    let r0, r1;
    if (w >= d) { r0 = [ex0 + d / 2, (ey0 + ey1) / 2]; r1 = [ex1 - d / 2, (ey0 + ey1) / 2]; } else { r0 = [(ex0 + ex1) / 2, ey0 + w / 2]; r1 = [(ex0 + ex1) / 2, ey1 - w / 2]; }
    const R0 = [r0[0], r0[1], zr], R1 = [r1[0], r1[1], zr], A = [ex0, ey0, z], B = [ex1, ey0, z], C = [ex1, ey1, z], D = [ex0, ey1, z], c = [(ex0 + ex1) / 2, (ey0 + ey1) / 2, z - 1], m = p.roof || p.mat;
    const quads = w >= d ? [[A, B, R1, R0], [B, C, R1], [C, D, R0, R1], [D, A, R0]] : [[A, B, R0], [B, C, R1, R0], [C, D, R1], [D, A, R0, R1]];
    for (const q of quads) { const f = face(q, m, { out: c, slope: true }); out.push(f); }
    if (p.body !== false) prism({ poly: box(x0, y0, x1, y1), z0: p.zb === undefined ? p.z0 - (p.h || 0) : p.zb, z1: z, side: p.mat, topFace: false }, out);
  }
  function stairs(p, out) {   // { across:[a0,a1], start, dir:'+y'|'-y'|'+x'|'-x' (the way DOWN), len, zHigh, zLow, n, mat, tread, riser, side, skirt } the treads descend along `dir` from the high end (s = 0) to the low end (s = len)
    const n = p.n, ax = p.dir[1] === 'x' ? 0 : 1, sg = p.dir[0] === '-' ? -1 : 1, a0 = p.across[0], a1 = p.across[1], s0 = p.start, ln = p.len, zh = p.zHigh, zl = p.zLow, treadM = p.tread || p.mat, riseM = p.riser || p.mat, sideM = p.side || p.mat, step = ln / n, dz = (zh - zl) / n, sk = p.skirt === undefined ? 0 : p.skirt;
    const pt = (s, a, z) => (ax === 1 ? [a, s0 + sg * s, z] : [s0 + sg * s, a, z]), am = (a0 + a1) / 2;
    for (let k = 0; k < n; k++) {
      const z = zh - k * dz, s = k * step, zn = z - dz;
      out.push(face([pt(s, a0, z), pt(s + step, a0, z), pt(s + step, a1, z), pt(s, a1, z)], treadM, { up: true }));
      out.push(face([pt(s + step, a0, z), pt(s + step, a1, z), pt(s + step, a1, zn), pt(s + step, a0, zn)], riseM, { out: pt(s - 1, am, z) }));
      if (p.sides !== false) for (const a of [a0, a1]) out.push(face([pt(s, a, z), pt(s + step, a, z), pt(s + step, a, zl - sk), pt(s, a, zl - sk)], sideM, { out: pt(s, a === a0 ? a + 5 : a - 5, z) }));
    }
  }
  function plane(p, out) { out.push(face(p.poly.map((q) => [q[0], q[1], p.z]), p.mat, { up: true, bias: p.bias || 0 })); }
  function quad(p, out) { out.push(face(p.v, p.mat, { out: p.out || null, up: !p.out && !p.slope, slope: !!p.slope })); }
  function beam(a, b, w, m, out) {   // a bar between two 3D points (a, b = [x, y, z] of the TOP centre line), square section w: its four long faces
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * w / 2, ny = dx / l * w / 2, c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2 - w / 2];
    const A1 = [a[0] + nx, a[1] + ny, a[2]], A2 = [a[0] - nx, a[1] - ny, a[2]], A3 = [a[0] - nx, a[1] - ny, a[2] - w], A4 = [a[0] + nx, a[1] + ny, a[2] - w];
    const B1 = [b[0] + nx, b[1] + ny, b[2]], B2 = [b[0] - nx, b[1] - ny, b[2]], B3 = [b[0] - nx, b[1] - ny, b[2] - w], B4 = [b[0] + nx, b[1] + ny, b[2] - w];
    for (const q of [[A1, B1, B2, A2], [A1, B1, B4, A4], [A2, B2, B3, A3], [A4, B4, B3, A3]]) out.push(face(q, m, { out: c }));
  }
  function rail(p, out) {   // { pts:[[x,y,z]..] polyline (z = the FLOOR under each point; a 2-number point takes p.z), h, post (spacing), w (thickness), mat } a top bar + posts (a balustrade: the greybox of an iron rail)
    const w = p.w || 0.25, m = p.mat, P3 = p.pts.map((q) => (q.length > 2 ? q : [q[0], q[1], p.z]));
    for (let i = 0; i + 1 < P3.length; i++) {
      const a = P3[i], b = P3[i + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      beam([a[0], a[1], a[2] + p.h], [b[0], b[1], b[2] + p.h], w, m, out);
      const np = Math.max(1, Math.round(len / (p.post || 2)));
      for (let k = (i ? 1 : 0); k <= np; k++) { const t = k / np, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t, z = a[2] + (b[2] - a[2]) * t; prism({ poly: box(x - w / 2, y - w / 2, x + w / 2, y + w / 2), z0: z, z1: z + p.h - w, side: m, top: m, topFace: false }, out); }
    }
  }
  function wallpoly(p, out) {   // a vertical polygon in the plane `axis` = `at` (u along the other horizontal axis, z up), normal toward `dir` (+1 / -1): a door, an arch, a window, a band of another material (a decal: `bias`)
    const ay = p.axis === 'y', off = (p.dir || 1) * (p.off === undefined ? 0 : p.off), at = p.at + off;
    const f = face(p.pts.map((q) => (ay ? [q[0], at, q[1]] : [at, q[0], q[1]])), p.mat, { out: ay ? [p.at - (p.dir || 1) * 5, p.at, 0] : [p.at - (p.dir || 1) * 5, 0, 0], bias: p.bias === undefined ? 0 : p.bias });
    // the `out` point must be on the inside: for axis y the inside is at y - dir*5; for axis x at x - dir*5
    f.n = ay ? [0, p.dir || 1, 0] : [p.dir || 1, 0, 0]; out.push(f);
  }
  const PRIM = { prism, hip, stairs, plane, quad, rail, wallpoly };

  /* the faces of a pack: materials are named in `pack.mat` and referenced by name (or inline) */
  ES.faces = function (pack) {
    const out = [], M = pack.mat || {};
    const mat = (m) => (typeof m === 'string' ? M[m] : m);
    const fix = (p) => { const q = Object.assign({}, p); for (const k of ['mat', 'top', 'side', 'roof', 'tread', 'riser']) if (q[k] !== undefined) q[k] = mat(q[k]); return q; };
    for (const s of pack.solids || []) { const f = PRIM[s.kind]; if (!f) throw new Error('escena: unknown primitive ' + s.kind); f(fix(s), out); }
    return out;
  };

  /* the stand-in model that E.s3.maqueta.stub reads (the hero / tracking / Previous-Next code of ui.js): ONE room whose only walkable cell is the hero's */
  ES.model = function (pack) {
    const W = pack.W, H = pack.H, N = W * H, z = pack.z === undefined ? 0 : pack.z, hx = pack.hero.x, hy = pack.hero.y, cell = Math.floor(hy) * W + Math.floor(hx), feet = pack.hero.feet === undefined ? z : pack.hero.feet;
    const HT = new Float64Array(N).fill(z), BASE = new Float64Array(N).fill(z), lab = new Int16Array(N).fill(-1), cam = new Uint8Array(N);
    HT[cell] = feet; BASE[cell] = feet; lab[cell] = 1; cam[cell] = 1;
    const room = { id: 1, name: pack.name || pack.id, initial: 'S', lam: 0.79, n: 1, cx: Math.floor(hx) + 0.5, cy: Math.floor(hy) + 0.5, z: feet, cell, hero: { x: Math.floor(hx) + 0.5, y: Math.floor(hy) + 0.5, feet } };
    const model = { d: { H: 4, a: { caminable: cam }, muro_alto: 0 }, W, H, N, CL: null, HT, BASE, ter: null, pillars: [], rails: [], railH: 0, rooms: [room], byId: new Map([[1, room]]), lab, escena: pack };
    return model;
  };

  const drawChar = (ctx, cam, o, color) => {   // the capsule of E.stage.drawHero in another colour (a placeholder)
    const b = cam.p(o.x, o.y, o.feet), k = E0.stage.depthScale(cam, o.x, o.y, o.feet), hpx = o.hTiles * cam.sc * k, wpx = o.wTiles * cam.sc * k;
    ctx.save(); ctx.lineJoin = 'round'; ctx.fillStyle = 'rgba(14,12,22,0.35)'; ctx.beginPath(); ctx.ellipse(b[0], b[1], wpx * 0.7, wpx * 0.22, 0, 0, 7); ctx.fill();
    const x0 = b[0] - wpx / 2, y0 = b[1] - hpx, r = wpx * 0.22;
    ctx.beginPath(); ctx.moveTo(x0 + r, y0 + hpx * 0.3); ctx.lineTo(x0 + wpx - r, y0 + hpx * 0.3); ctx.quadraticCurveTo(x0 + wpx, y0 + hpx * 0.3, x0 + wpx, y0 + hpx * 0.3 + r); ctx.lineTo(x0 + wpx, y0 + hpx); ctx.lineTo(x0, y0 + hpx); ctx.lineTo(x0, y0 + hpx * 0.3 + r); ctx.quadraticCurveTo(x0, y0 + hpx * 0.3, x0 + r, y0 + hpx * 0.3); ctx.closePath();
    ctx.fillStyle = color; ctx.fill(); ctx.strokeStyle = 'rgba(24,20,34,0.95)'; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(b[0], y0 + hpx * 0.15, wpx * 0.32, hpx * 0.15, 0, 0, 7); ctx.fillStyle = '#e9e4f2'; ctx.fill(); ctx.stroke(); ctx.restore();
    return { box: [x0, y0, x0 + wpx, y0 + hpx], feet: b };
  };

  /* THE RASTERISER. Returns the stats; the canvas gets the frame (background, scene, characters, hero). X = { ss } (supersampling, default 2) */
  ES.render = function (cv, model, S, P, view, O, X) {
    const t0 = performance.now(), w = cv.clientWidth, h = cv.clientHeight, dpr = window.devicePixelRatio || 1, ss = (X && X.ss) || 2;
    if (cv.width !== (w * dpr | 0) || cv.height !== (h * dpr | 0)) { cv.width = w * dpr; cv.height = h * dpr; }
    const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const bg = ctx.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#2a2540'); bg.addColorStop(1, '#171424'); ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    const cam = E0.makeCam(S, P, view, w, h), pack = model.escena, faces = model.faces || (model.faces = ES.faces(pack));
    const SW = w * ss, SH = h * ss, zb = new Float32Array(SW * SH).fill(-1e30), col = new Uint8Array(SW * SH * 3), got = new Uint8Array(SW * SH);
    const HA = 0, HB = 40; let polys = 0, px = 0;
    for (const f of faces) {
      const v = f.v, n = f.n; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; let ok = true;
      for (const q of v) { const s = cam.p(q[0], q[1], q[2]); if (!(s[0] > -1e8)) ok = false; x0 = Math.min(x0, s[0]); x1 = Math.max(x1, s[0]); y0 = Math.min(y0, s[1]); y1 = Math.max(y1, s[1]); }
      if (!ok) continue;
      const ix0 = Math.max(0, Math.floor(x0 * ss)), ix1 = Math.min(SW - 1, Math.ceil(x1 * ss)), iy0 = Math.max(0, Math.floor(y0 * ss)), iy1 = Math.min(SH - 1, Math.ceil(y1 * ss));
      if (ix1 < ix0 || iy1 < iy0) continue;
      polys++;
      // the plane: n . P = d ; the 2D frame of the polygon: drop the axis of the largest |n|
      const d = dot(n, v[0]), ax = Math.abs(n[0]) >= Math.abs(n[1]) && Math.abs(n[0]) >= Math.abs(n[2]) ? 0 : Math.abs(n[1]) >= Math.abs(n[2]) ? 1 : 2, a1 = ax === 0 ? 1 : 0, a2 = ax === 2 ? 1 : 2;
      const P2 = v.map((q) => [q[a1], q[a2]]); let sgn = 0; { let ar = 0; for (let i = 0; i < P2.length; i++) { const a = P2[i], b = P2[(i + 1) % P2.length]; ar += a[0] * b[1] - b[0] * a[1]; } sgn = ar >= 0 ? 1 : -1; }
      const horiz = Math.abs(n[2]) > 0.9999, shade = ES.shade(n), m = f.mat, base = m.c, tex = ES.TEX[m.tex || 'plain'] || ES.TEX.plain;
      for (let iy = iy0; iy <= iy1; iy++) {
        const py = (iy + 0.5) / ss;
        for (let ix = ix0; ix <= ix1; ix++) {
          const pxs = (ix + 0.5) / ss; let hx, hy, hz;
          if (horiz) { const g = cam.unp(pxs, py, v[0][2]); hx = g[0]; hy = g[1]; hz = v[0][2]; }
          else { const A = cam.unp(pxs, py, HA), B = cam.unp(pxs, py, HB), dx = B[0] - A[0], dy = B[1] - A[1], dz = HB - HA, den = n[0] * dx + n[1] * dy + n[2] * dz; if (Math.abs(den) < 1e-9) continue; const s = (d - (n[0] * A[0] + n[1] * A[1] + n[2] * HA)) / den; hx = A[0] + s * dx; hy = A[1] + s * dy; hz = HA + s * dz; }
          const hp = ax === 0 ? [hy, hz] : ax === 1 ? [hx, hz] : [hx, hy];
          let inside = true; for (let i = 0; i < P2.length; i++) { const a = P2[i], b = P2[(i + 1) % P2.length]; if (((b[0] - a[0]) * (hp[1] - a[1]) - (b[1] - a[1]) * (hp[0] - a[0])) * sgn < -1e-7) { inside = false; break; } }
          if (!inside) continue;
          const dep = cam.depth(hx, hy, hz) + f.bias; const k = iy * SW + ix; if (dep <= zb[k]) continue;
          const rx = hx - f.o[0], ry = hy - f.o[1], rz = hz - f.o[2], u = rx * f.U[0] + ry * f.U[1] + rz * f.U[2], vv = rx * f.V[0] + ry * f.V[1] + rz * f.V[2], t = tex(u, vv, m, hx, hy, hz), sh = shade * (typeof t === 'number' ? t : 1);
          zb[k] = dep; got[k] = 1; col[k * 3] = Math.min(255, base[0] * sh); col[k * 3 + 1] = Math.min(255, base[1] * sh); col[k * 3 + 2] = Math.min(255, base[2] * sh); px++;
        }
      }
    }
    // downsample (box) and composite over the background
    const W2 = (w * dpr) | 0, H2 = (h * dpr) | 0; const img = ctx.getImageData(0, 0, W2, H2), D = img.data;   // the background is already there
    const sx = SW / W2, sy = SH / H2;
    for (let y = 0; y < H2; y++) for (let x = 0; x < W2; x++) {
      let r = 0, g = 0, b = 0, c = 0; const X0 = Math.floor(x * sx), X1 = Math.max(X0 + 1, Math.floor((x + 1) * sx)), Y0 = Math.floor(y * sy), Y1 = Math.max(Y0 + 1, Math.floor((y + 1) * sy)), tot = (X1 - X0) * (Y1 - Y0);
      for (let yy = Y0; yy < Y1; yy++) for (let xx = X0; xx < X1; xx++) { const k = yy * SW + xx; if (got[k]) { r += col[k * 3]; g += col[k * 3 + 1]; b += col[k * 3 + 2]; c++; } }
      if (!c) continue; const o = (y * W2 + x) * 4, a = c / tot, bgr = D[o], bgg = D[o + 1], bgb = D[o + 2];
      D[o] = r / tot + bgr * (1 - a); D[o + 1] = g / tot + bgg * (1 - a); D[o + 2] = b / tot + bgb * (1 - a); D[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const chars = [];
    if (O && O.hero) {
      for (const c of (pack.chars || []).slice().sort((p, q) => p.y - q.y)) chars.push(Object.assign({ name: c.name }, drawChar(ctx, cam, { x: c.x, y: c.y, feet: c.feet === undefined ? (pack.z || 0) : c.feet, hTiles: O.hero.hTiles, wTiles: O.hero.wTiles }, c.color || '#8fd0ff')));
      if (E0.stage) E0.stage.drawHero(ctx, cam, O.hero);
    }
    return { cells: 0, pillars: 0, polys, faces: faces.length, px, ms: performance.now() - t0, w, h, cam, chars };
  };
  E0.s3 = E0.s3 || {}; E0.s3.escena = ES;
})(window.EVO = window.EVO || {});
