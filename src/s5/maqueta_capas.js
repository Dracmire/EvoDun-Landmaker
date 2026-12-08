/* STAGE 5 (mode 7), "PROTO MAQUETA 5F, CONVERSION BY LAYERS" (request of [U] 2026-12-08, "go para CC"): the 5F maqueta split in FIVE LAYERS, every layer converted ON ITS OWN from normal coordinates to the row `fondo` of E.s5.xform
   (Cavalier 71, the back plane true), and the pieces to check that each layer "fits" (README of 07-stage5, section 1.27). It does NOT touch the maqueta or its data: everything here works on a converted COPY.
   THE LAYERS (normal coordinates, `split`):
     piso        the floor cells (clase 1): one column per tile (top = altura), with the walking flag and the room label
     etiquetas   the room label of every labelled cell (lab = where(pa_v2 >= 0, pa_v2, own); `pa_v2` comes from data/proto_maqueta_5f_etiquetas.json): a layer of its own, option A of [U]
     muros       the wall cells (clase 3), the `cara` cells painted as wall (clase 4, mode 'muro' of the first request) and the 366 rails (barandas: they travel with the walls, decision D3)
     escaleras   the stair cells (clase 2)
     pilares     the 44 pillars of v4.6, as they are (E.s5.maqueta.pillars)
   AN ELEMENT of a column layer = { i (the identity: the cell index), k, pal (the class of E.s5.paint), lab, walk, z (the top), hs / he / hw (the heights the south / east / west face falls to: the neighbours decide them, they are read in normal
   coordinates BEFORE converting, as E.s5.scene.build does) }. CONVERTED (`convert`), through T = the xform of the scene (the SAME T that E.s5.maqueta.paint builds): the element keeps its identity and its z (vertical in `fondo`) and gets
   { u, v, w (the centre of its top), top (the 4 corners), south, east / west (the faces the camera sees) } as pixel coordinates; a rail gets its segment; a pillar its cap centre, its base centre and the cap quad.
   READING BACK: `recover(C, T)` = T.invAtZ (T.inv for the pillars): the cell (x, y) of every element from its converted centre and its height. `gRaster` / `graphFromConverted` read the converted layers WITHOUT the inverse: the plan is a sheared lattice, the
   ground coordinate of a point is g = (u, v) - z * (uZ, vZ) and a neighbour is one lattice step (the image of an axis) away.
   `paint(C, o)` draws the converted layers with the same fill rules as E.s5.maqueta.paint (the same polygons, the same order, key = the cell read back by the inverse) and returns the scene-like object that E.s5.maqueta.flat reads: the test checks that it
   is the id buffer of E.s5.maqueta.paint BYTE FOR BYTE (tid, face, seq, area, OFF, Hp, Wp). Nothing is exported to Unity; no effect of the DAC scene is added. */
(function (E0) {
  const E = E0.s5; if (!E || !E.maqueta) throw new Error('src/s5/maqueta_capas.js must be loaded after src/s5/maqueta.js');
  const M = E.maqueta, SC = E.scene, HYP = SC.HYP, K = M.capas = {};
  K.LAYERS = ['piso', 'etiquetas', 'muros', 'escaleras', 'pilares'];
  const inflate = async (b64) => {
    const bin = typeof atob === 'function' ? atob(b64) : Buffer.from(b64, 'base64').toString('binary'), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    const ds = new DecompressionStream('deflate'), w = ds.writable.getWriter(); const feed = (async () => { await w.write(u); await w.close(); })();
    const [, out] = await Promise.all([feed, new Response(ds.readable).arrayBuffer()]); return new Uint8Array(out); };

  /* ------------------------------------------------------------------------------------------------------------------------------ 1. the label layer */
  /* the decoded `pa_v2` (raw bytes kept for the md5) and the label of every cell: lab = pa_v2 where it is >= 0, else the maqueta's own `own` (decision D4) */
  K.loadLabels = async function (pack, d) {
    if (!pack || pack.format !== 'evodun-maqueta-etiquetas/0.1') throw new Error('E.s5.maqueta.capas.loadLabels: not an evodun-maqueta-etiquetas/0.1 pack');
    const raw = await inflate(pack.pa_v2.zb64), dv = new DataView(raw.buffer, raw.byteOffset, raw.byteLength), n = raw.byteLength / 8, pa = new Int32Array(n), lab = new Int32Array(n);
    for (let i = 0; i < n; i++) { pa[i] = Number(dv.getBigInt64(i * 8, true)); lab[i] = pa[i] >= 0 ? pa[i] : d.a.own[i]; }
    return { pa, lab, raw, pack, groups: pack.groups, name: Object.fromEntries(pack.groups.map((g) => [g.id, g.name])), kind: Object.fromEntries(pack.groups.map((g) => [g.id, g.kind])) }; };

  /* ------------------------------------------------------------------------------------------------------------------------------ 2. split (normal coordinates) */
  const edge = (i, hh, c, nb, BASE) => Number.isNaN(nb) ? (c === 4 ? BASE[i] : hh - (c === 5 ? HYP.PILLAR_H : 2.0)) : nb;   // = E.s5.maqueta.paint `edge`
  K.split = function (d, et, o) {
    o = o || {}; const cl = M.classes(d, { cara: o.cara }), { CL, HT, BASE, ter } = cl, { Wc, Hc } = d, N = Wc * Hc, { clase, caminable } = d.a, lab = et.lab, L = { piso: [], etiquetas: [], muros: [], escaleras: [], pilares: [], rails: [] };
    for (let i = 0; i < N; i++) { const hh = HT[i]; if (Number.isNaN(hh)) continue; const c = CL[i], x = i % Wc, y = (i - x) / Wc;
      const el = { i, k: clase[i], pal: c, ter: ter[i], lab: lab[i], walk: caminable[i], z: hh, base: BASE[i],
        hs: edge(i, hh, c, y + 1 < Hc ? HT[i + Wc] : NaN, BASE), he: edge(i, hh, c, x + 1 < Wc ? HT[i + 1] : NaN, BASE), hw: edge(i, hh, c, x > 0 ? HT[i - 1] : NaN, BASE) };
      (clase[i] === 1 ? L.piso : clase[i] === 2 ? L.escaleras : L.muros).push(el); }
    for (let i = 0; i < N; i++) if (lab[i] >= 0) L.etiquetas.push({ i, lab: lab[i], walk: caminable[i], z: Number.isNaN(HT[i]) ? 0 : HT[i] });
    for (let r = 0; r < d.a.rails.length; r += 3) { const f = d.a.rails[r], c = d.a.rails[r + 1], s = d.a.rails[r + 2], i = f * Wc + c; L.rails.push({ i, f, c, side: s, z: HT[i], h: d.baranda_alto }); }
    L.pilares = M.pillars(d);
    return { d, et, cl, L, Wc, Hc, N }; };

  /* ------------------------------------------------------------------------------------------------------------------------------ 3. the frame and T of the scene (the same numbers as E.s5.maqueta.paint) */
  K.frame = function (S, conv) {
    const { cl, L, Wc, Hc, N } = S, { HT, BASE } = cl, CONV = conv == null ? 'fondo' : conv; let hmax = -Infinity, hmin = Infinity;
    for (let i = 0; i < N; i++) { if (!Number.isNaN(HT[i])) { if (HT[i] > hmax) hmax = HT[i]; if (HT[i] < hmin) hmin = HT[i]; } if (!Number.isNaN(BASE[i]) && BASE[i] < hmin) hmin = BASE[i]; }
    for (const q of L.pilares) { if (q.top > hmax) hmax = q.top; if (q.z_base < hmin) hmin = q.z_base; }
    const T0 = E.xform.make(CONV, { ps: M.PS }), { OFF, OX, Hp, Wp } = T0.frame(Wc, Hc, hmax, HYP.HERO_CELLS, hmin - HYP.WALL_H - 2), T = E.xform.make(CONV, { ps: M.PS, ox: OX, oy: OFF, zGain: 1 });
    return { T0, T, OFF, OX, Hp, Wp, conv: CONV }; };

  /* ------------------------------------------------------------------------------------------------------------------------------ 4. convert: ONE LAYER AT A TIME through T.fwd */
  K.convertLayer = function (name, S, F) {
    const { L, Wc } = S, T = F.T, T0 = F.T0, P = (a, b, z) => { const q = T.fwd(a, b, z); return [q[0], q[1]]; };
    const visS = F.conv !== 'c' ? T0.vis(0, 1) : true, visE = F.conv !== 'c' ? (T0.vis(1, 0) || T0.vis(-1, 0)) : false, WESTF = F.conv !== 'c' && !T0.vis(1, 0) && T0.vis(-1, 0);
    if (name === 'piso' || name === 'muros' || name === 'escaleras') return L[name].map((e) => { const x = e.i % Wc, y = (e.i - x) / Wc, hh = e.z, ctr = T.fwd(x + 0.5, y + 0.5, hh), hs = e.hs, he = WESTF ? e.hw : e.he, xe = WESTF ? x : x + 1;
      return { ...e, u: ctr[0], v: ctr[1], w: ctr[2], top: [P(x, y, hh), P(x + 1, y, hh), P(x + 1, y + 1, hh), P(x, y + 1, hh)], hsz: hs, hez: he,
        south: visS && hs < hh - 1e-6 ? [P(x, y + 1, hh), P(x + 1, y + 1, hh), P(x + 1, y + 1, hs), P(x, y + 1, hs)] : null,
        east: visE && he < hh - 1e-6 ? [P(xe, y, hh), P(xe, y + 1, hh), P(xe, y + 1, he), P(xe, y, he)] : null }; });
    if (name === 'etiquetas') return L.etiquetas.map((e) => { const x = e.i % Wc, y = (e.i - x) / Wc, ctr = T.fwd(x + 0.5, y + 0.5, e.z); return { ...e, u: ctr[0], v: ctr[1], w: ctr[2] }; });
    if (name === 'rails') return L.rails.map((e) => { const { f, c, side } = e, ends = [[c, f, c + 1, f], [c, f + 1, c + 1, f + 1], [c + 1, f, c + 1, f + 1], [c, f, c, f + 1]][side];   // N S E W: the edge of the cell the rail is on
      return { ...e, a: T.fwd(ends[0], ends[1], e.z), b: T.fwd(ends[2], ends[3], e.z), a2: T.fwd(ends[0], ends[1], e.z + e.h), b2: T.fwd(ends[2], ends[3], e.z + e.h) }; });
    if (name === 'pilares') return L.pilares.map((q) => ({ ...q, cap: T.fwd(q.cx, q.cy, q.top), base: T.fwd(q.cx, q.cy, q.z_base), capQuad: [P(q.cx - q.hw, q.cy - q.hw, q.top), P(q.cx + q.hw, q.cy - q.hw, q.top), P(q.cx + q.hw, q.cy + q.hw, q.top), P(q.cx - q.hw, q.cy + q.hw, q.top)] }));
    throw new Error('E.s5.maqueta.capas.convertLayer: unknown layer ' + name); };
  K.convert = function (S, conv) { const F = K.frame(S, conv), C = { frame: F, T: F.T, Wc: S.Wc, Hc: S.Hc, N: S.N, cl: S.cl, d: S.d, et: S.et };
    for (const n of [...K.LAYERS, 'rails']) C[n] = K.convertLayer(n, S, F);
    return C; };

  /* ------------------------------------------------------------------------------------------------------------------------------ 5. read back with the inverse */
  K.recoverCell = (T, e, Wc) => { const q = T.invAtZ(e.u, e.v, e.z), x = Math.floor(q[0]), y = Math.floor(q[1]); return { x, y, i: y * Wc + x, fx: q[0], fy: q[1] }; };   // the centre of the top at the height z -> (x + 0.5, y + 0.5)
  K.recoverPillar = (T, q) => { const a = T.inv(q.cap[0], q.cap[1], q.cap[2]), b = T.inv(q.base[0], q.base[1], q.base[2]); return { cx: a[0], cy: a[1], top: a[2], z_base: b[2], bx: b[0], by: b[1] }; };

  /* ------------------------------------------------------------------------------------------------------------------------------ 6. paint the converted layers (the same fill rules as E.s5.maqueta.paint) */
  /* o = { layers: ['piso', 'muros', 'escaleras'] (default: the three column layers), pillars (default true: only if 'pilares' is also in layers) }.  Returns the scene-like object of E.s5.maqueta.build.
     The class / height arrays (CL, HT, BASE, ter) are filled from the elements by identity (the E.s5.paint flat reads them); the pillars are the ones read back from the converted layer. */
  K.paint = function (C, o) {
    o = o || {}; const lay = o.layers || ['piso', 'muros', 'escaleras', 'pilares'], { Wc, Hc, N } = C, F = C.frame, T = C.T, T0 = F.T0, { OFF, Hp, Wp } = F, order = F.conv !== 'c' ? T0.order : { x: 1, y: 1 };
    const tid = new Int32Array(Hp * Wp).fill(-1), face = new Uint8Array(Hp * Wp), seq = new Int32Array(Hp * Wp).fill(-1), area = new Int32Array(N), CL = new Uint8Array(N), HT = new Float32Array(N).fill(NaN), BASE = new Float32Array(N).fill(NaN), ter = new Uint8Array(N);
    let cur = 0; const polyFill = (pts, id, f) => SC.polyRows(pts, Hp, Wp, (r, c) => { const p = r * Wp + c; tid[p] = id; face[p] = f; seq[p] = cur; });
    const keyOfCell = (x, y) => (order.y > 0 ? y : Hc - 1 - y) * Wc + (order.x > 0 ? x : Wc - 1 - x);
    const els = []; for (const n of ['piso', 'muros', 'escaleras']) if (lay.includes(n)) for (const e of C[n]) { const rc = K.recoverCell(T, e, Wc); els.push({ e, key: keyOfCell(rc.x, rc.y) }); }
    els.sort((a, b) => a.key - b.key);
    for (const { e, key } of els) { const i = e.i; cur = key; CL[i] = e.pal; HT[i] = e.z; BASE[i] = e.base; ter[i] = e.ter;
      area[i] = polyFill(e.top, i, 1);
      const east = () => { if (e.east) polyFill(e.east, i, 3); }, south = () => { if (e.south) polyFill(e.south, i, 2); };
      if (e.hez < e.hsz) { east(); south(); } else { south(); east(); } }
    const pil = []; if (lay.includes('pilares') && o.pillars !== false) for (const q of C.pilares) { const r = K.recoverPillar(T, q); pil.push({ id: q.id, tipo: q.tipo, cx: r.cx, cy: r.cy, hw: q.hw, z_base: r.z_base, alto: q.alto, top: r.top, pbase: q.pbase, piso: q.piso, muro: q.muro, vacio: q.vacio }); }
    for (const q of pil) { let best = -1; const x0 = Math.floor(q.cx - q.hw + 1e-9), x1 = Math.ceil(q.cx + q.hw - 1e-9) - 1, y0 = Math.floor(q.cy - q.hw + 1e-9), y1 = Math.ceil(q.cy + q.hw - 1e-9) - 1;
      for (let y = Math.max(0, y0); y <= Math.min(Hc - 1, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(Wc - 1, x1); x++) best = Math.max(best, keyOfCell(x, y)); q.seq = best < 0 ? 0 : best; }
    pil.sort((a, b) => a.seq - b.seq || a.id - b.id);
    const cnt = new Int32Array(N); for (let p = 0; p < tid.length; p++) if (face[p] === 1 && tid[p] >= 0) cnt[tid[p]]++;
    const vs = []; for (let i = 0; i < N; i++) if ((CL[i] === 1 || CL[i] === 2 || CL[i] === 3) && area[i] > 0) vs.push(cnt[i] / area[i]);
    const visibility = { tiles: vs.length, mean: vs.length ? vs.reduce((a, b) => a + b, 0) / vs.length : 0, below50: vs.filter((v) => v < 0.5).length, fullyHidden: vs.filter((v) => v < 0.01).length };
    return { maqueta: true, capas: true, ps: M.PS, Wc, Hc, terH: 1, HT, CL, BASE, ter, T, conv: F.conv, yaw: 0, zGain: 1, ...(F.conv !== 'c' && T0.vis(-1, 0) ? { sideDir: -1 } : {}), pillars: pil, visibility, paint: { tid, face, area, OFF, Hp, Wp, seq }, hyp: { WALL_T: 2, PT: 1 }, layers: lay.slice() }; };

  /* ------------------------------------------------------------------------------------------------------------------------------ 7. the ground raster of the converted tiles (no inverse) and the graph the guides read */
  /* g of a converted point at height z = (u, v) - z * (uZ, vZ): the image of the plan alone. The tops of the column elements are filled in it, one id per pixel (the tiles of one plane never overlap). */
  K.g = (T, u, v, z) => [u - T.uZ * z, v - T.vZ * z];
  K.gRaster = function (C, names) {
    const T = C.T, els = []; for (const n of names || ['piso', 'muros', 'escaleras']) for (const e of C[n]) els.push(e);
    let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity; const polys = els.map((e) => { const pts = e.top.map((p) => K.g(T, p[0], p[1], e.z)); for (const p of pts) { if (p[0] < u0) u0 = p[0]; if (p[0] > u1) u1 = p[0]; if (p[1] < v0) v0 = p[1]; if (p[1] > v1) v1 = p[1]; } return pts; });
    const ox = Math.floor(u0) - 2, oy = Math.floor(v0) - 2, W = Math.ceil(u1) - ox + 3, H = Math.ceil(v1) - oy + 3, id = new Int32Array(W * H).fill(-1);
    els.forEach((e, k) => SC.polyRows(polys[k].map((p) => [p[0] - ox, p[1] - oy]), H, W, (r, c) => { id[r * W + c] = e.i; }));
    return { id, W, H, ox, oy, at: (gu, gv) => { const c = Math.floor(gu - ox), r = Math.floor(gv - oy); return c < 0 || r < 0 || c >= W || r >= H ? -1 : id[r * W + c]; } }; };
  /* the image of the plan axes in px (a lattice step): x -> (uX, vX), y -> (uY, vY); the neighbours N S E W of the guides' order */
  K.steps = (T) => [[-T.uY, -T.vY], [T.uY, T.vY], [T.uX, T.vX], [-T.uX, -T.vX]];
  /* the walking graph from the CONVERTED layers: nodes = the walkable elements of piso + escaleras (the flag travels with the element), the neighbours = the walkable element one lattice step away, an edge a rail crosses is closed
     (the rail's own segment says which: the two tiles on either side of its middle point). Same shape as the graph of tools/maqueta_guias.js. */
  K.graphFromConverted = function (C, ras) {
    const T = C.T, Wc = C.Wc, N = C.N, st = K.steps(T), R = ras || K.gRaster(C), label = new Int32Array(N).fill(-1), walk = new Uint8Array(N), gc = new Map(), labOf = new Int32Array(N).fill(-1);
    for (const e of C.etiquetas) labOf[e.i] = e.lab;
    for (const n of ['piso', 'escaleras']) for (const e of C[n]) if (e.walk) { walk[e.i] = 1; label[e.i] = labOf[e.i]; gc.set(e.i, K.g(T, e.u, e.v, e.z)); }
    const blocked = new Set(), key = (a, b) => a * N + b, ax = [st[1], st[1], st[2], st[2]];   // N S: the neighbour across a rail is one y step away; E W: one x step
    for (const r of C.rails) { const a = K.g(T, r.a[0], r.a[1], r.z), b = K.g(T, r.b[0], r.b[1], r.z), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], s = ax[r.side], p = R.at(m[0] + s[0] / 2, m[1] + s[1] / 2), q = R.at(m[0] - s[0] / 2, m[1] - s[1] / 2);
      if (p >= 0 && q >= 0) { blocked.add(key(p, q)); blocked.add(key(q, p)); } }
    const nb = new Array(N); for (const [i, g] of gc) { const out = []; for (const s of st) { const j = R.at(g[0] + s[0], g[1] + s[1]); if (j >= 0 && walk[j] && !blocked.has(key(i, j))) out.push(j); } nb[i] = out; }
    return { n: N, Wc, label, walk, nbrs: (i) => nb[i] || [], blocked, ras: R }; };
  /* ------------------------------------------------------------------------------------------------------------------------------ 8. PHASE B: fill the HOLES of the converted frame from the 3D (request of [U] 2026-12-08, README 07-stage5 section 1.28) */
  /* A HOLE = an unpainted pixel of the FINAL flat frame (pillars included) that is not 4-connected to the border of the buffer through unpainted pixels (it is enclosed by painted ones). The same flood as tools/measure_maqueta5f_capas.js.
     Returns { mask: Uint8Array (1 = hole), px: [pixel index], pieces: [{ px: [..], bbox: [x0, y0, x1, y1] }] sorted by size }. */
  K.holes = function (fl, Wp, Hp) {
    Wp = Wp || fl.Wp; Hp = Hp || fl.Hp; const face = fl.face, n = Wp * Hp, out0 = new Uint8Array(n), q = [], push = (p) => { if (!face[p] && !out0[p]) { out0[p] = 1; q.push(p); } };
    for (let c = 0; c < Wp; c++) { push(c); push((Hp - 1) * Wp + c); } for (let r = 0; r < Hp; r++) { push(r * Wp); push(r * Wp + Wp - 1); }
    for (let h = 0; h < q.length; h++) { const p = q[h], r = (p / Wp) | 0, c = p - r * Wp; if (c > 0) push(p - 1); if (c < Wp - 1) push(p + 1); if (r > 0) push(p - Wp); if (r < Hp - 1) push(p + Wp); }
    const mask = new Uint8Array(n), px = [], seen = new Uint8Array(n), pieces = [];
    for (let p = 0; p < n; p++) if (!face[p] && !out0[p]) { mask[p] = 1; px.push(p); }
    for (const p0 of px) if (!seen[p0]) { const st = [p0], pp = []; seen[p0] = 1; let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
      while (st.length) { const u = st.pop(); pp.push(u); const r = (u / Wp) | 0, c = u - r * Wp; if (c < x0) x0 = c; if (c > x1) x1 = c; if (r < y0) y0 = r; if (r > y1) y1 = r;
        for (const v of [c > 0 ? u - 1 : -1, c < Wp - 1 ? u + 1 : -1, r > 0 ? u - Wp : -1, r < Hp - 1 ? u + Wp : -1]) if (v >= 0 && mask[v] && !seen[v]) { seen[v] = 1; st.push(v); } }
      pieces.push({ px: pp, bbox: [x0, y0, x1, y1] }); }
    pieces.sort((a, b) => b.px.length - a.px.length);
    return { mask, px, pieces }; };

  /* PHASE B2 (request of [U] 2026-12-08 05:58, "genera un plano de piso de otro color abajo, asi parece que son hoyos estructurales"): the pixels whose ray meets NO column (a real void of the 3D) are not left unpainted, they are drawn as a STRUCTURAL PIT: the ray
     reaches a horizontal PIT PLANE under the whole maqueta (one more solid of K.cast, no lateral limit), painted in ONE flat colour that no class of the painter has.
       RGB   (PROV): the colour of the pit floor. A cool slate blue-green: every colour of the painter (PAL 1..6, the background) is warm brown / grey or the dark violet of the frame, so it reads as another floor, not as a class of the maqueta and not as the hole of the image.
       DEPTH (PROV): the plane lies DEPTH cells under the lowest bottom of any column (surf.zmin). Nothing is below the plane, so its depth does not change which pixels are painted, only the Z it gets. */
  K.PIT = { RGB: [58, 84, 102], DEPTH: 1, CLASS: 7, FACE: 4 };   // CLASS 7 / FACE 4 are the marks of the pit in the flat (cls / face); the painter's classes are 1..6 and its faces 1..3
  /* The SOLIDS the view ray meets, read from the converted layers (the elements keep their identity and their z): a column per cell, from lo to its top z.
       wall / cara (palette class 4): from its top down to its base (`soporte` for a wall, top - 1 for the cara: the base `classes` gives it) and, on each side, at least down to the drop the painter draws there; floor and stair: ONLY the faces the painter draws (2 cells at the void, the neighbour's top
       where it is lower): the data do not say how thick a floor is, so it is not invented (slab = 0). loS / loE = the lowest z a ray can enter the south / east face at.
     Only the faces the camera sees can be entered: the top, the south face (the ray comes from the south neighbour) and the east face (from the east neighbour): in the row fondo the ray goes NORTH-WEST as it descends. */
  K.surface = function (C, layers, o) {
    o = o || {}; const slab = o.slab || 0, wallDeep = o.wallDeep || 0, wallBase = o.wallBase !== false;   // slab: thickness given to a floor / stair column (0 = only the faces the painter draws); wallDeep: how far a wall column goes below its base; wallBase = false: a wall has no column below the face the painter draws. The defaults are D1; the sensitivity measure passes others
    const lay = layers || ['piso', 'muros', 'escaleras'], N = C.N, z = new Float32Array(N).fill(NaN), loS = new Float32Array(N).fill(NaN), loE = new Float32Array(N).fill(NaN), el = new Array(N).fill(null);
    for (const n of ['piso', 'muros', 'escaleras']) if (lay.includes(n)) for (const e of C[n]) { el[e.i] = e; z[e.i] = e.z;
      const low = e.pal === 4 ? (wallBase ? e.base - wallDeep : e.z) : e.z - slab;   // the bottom of the column of this cell; each side goes down to the lower of it and the drop the painter draws on that side
      loS[e.i] = Math.min(low, e.hsz); loE[e.i] = Math.min(low, e.hez); }
    let zmax = -Infinity, zmin = Infinity; for (let i = 0; i < N; i++) if (el[i]) { if (z[i] > zmax) zmax = z[i]; if (loS[i] < zmin) zmin = loS[i]; if (loE[i] < zmin) zmin = loE[i]; }
    return { z, loS, loE, el, zmax, zmin, Wc: C.Wc, Hc: C.Hc, pit: o.pit === true && zmin < Infinity ? zmin - K.PIT.DEPTH : null }; };   // pit (phase B2, only when o.pit === true): the z of the PIT PLANE, one more solid of the ray: a horizontal plane under everything, with no lateral limit
  /* The first solid the ray of the pixel (pu, pv) (a pixel centre) meets going from the camera down: exact walk over the cells (the ray is a straight line in the plan, x and y fall linearly with z), through T.invAtZ.
     Returns { i, face (1 top, 2 south, 3 east, 4 the pit plane: i = -1), z, x, y } or null (the ray meets nothing, not even the pit plane (surf.pit unset): a real void). `visit` (optional) is called with every cell of the map the ray crosses: { i, x, y, zEnter, zExit, via, h (the top, NaN = void cell), lo (the lowest z it can be entered at) }. */
  K.cast = function (T, surf, pu, pv, visit) {
    const { z: Z, loS, loE, Wc, Hc } = surf, a = T.invAtZ(pu, pv, 0), b = T.invAtZ(pu, pv, 1), ax = b[0] - a[0], ay = b[1] - a[1];
    if (!(ax > 0 && ay > 0)) throw new Error('E.s5.maqueta.capas.cast: the ray must fall to the north-west (row fondo)');
    const plane = () => surf.pit === null || surf.pit === undefined ? null : { i: -1, face: 4, z: surf.pit, x: a[0] + ax * surf.pit, y: a[1] + ay * surf.pit };   // the PIT PLANE (face 4, cell -1): met when the ray has left every column (below the lowest one or off the map); null without a pit (a real void)
    let zc = surf.zmax + 1, cx = Math.floor(a[0] + ax * zc), cy = Math.floor(a[1] + ay * zc), via = 0;   // via: 2 = entered through the south face, 3 = through the east face
    for (let g = 0; g < 100000; g++) {
      const zx = (cx - a[0]) / ax, zy = (cy - a[1]) / ay, zExit = Math.max(zx, zy);
      if (cx >= 0 && cy >= 0 && cx < Wc && cy < Hc) { const i = cy * Wc + cx, h = Z[i];
        if (visit) visit({ i, x: cx, y: cy, zEnter: zc, zExit, via, h, lo: via === 3 ? loE[i] : loS[i] });   // diagnostic hook: every cell of the map the ray crosses
        if (!Number.isNaN(h)) { if (zc > h) { if (zExit <= h) return { i, face: 1, z: h, x: cx, y: cy }; } else if (zc >= (via === 3 ? loE[i] : loS[i])) return { i, face: via || 2, z: zc, x: cx, y: cy }; } }
      if (zExit < surf.zmin - 1e-6) return plane();
      if (zx >= zy) { cx--; via = 3; } else { cy--; via = 2; }
      zc = zExit; if (cx < 0 || cy < 0) return plane(); }
    return plane(); };
  /* K.fill(C, sc, o): the HOLES of the final frame of the scene `sc` (K.paint) filled from the 3D. For every hole pixel: the first solid of the ray (K.cast); if it is a column, the pixel takes that cell and that face (tid / face / seq) and the
     painter's own colouring (M.flat) gives it the colour of that element: same palette, same shading, same class (a FILLED pixel). If the ray meets no column it reaches the PIT PLANE (phase B2, K.PIT): the pixel is a PIT pixel, drawn in the flat colour
     K.PIT.RGB; it is not a tile (the tile buffer sc.paint keeps it unpainted: there is no cell there), the colour is written on the cached flat of the new scene (`K.dig`). `o.pit === false` = the phase B fill (no plane: the pixel stays unpainted = `voided`).
     Nothing else changes (R1). Deterministic and idempotent (R5); it works on the frame, not on the view (R6).
     Returns { scene (a NEW scene-like object: `sc` is not modified), filled: [{ p, i, face, z }], pit: [{ p, z, x, y }], voided: [p], before, after }. */
  K.fill = function (C, sc, o) {
    o = o || {}; const T = C.T, { Wp, Hp } = sc.paint, fl0 = M.flat(sc), H0 = K.holes(fl0, Wp, Hp), surf = K.surface(C, sc.layers, { ...o.surface, pit: o.pit !== false }), tid = new Int32Array(sc.paint.tid), face = new Uint8Array(sc.paint.face), seq = new Int32Array(sc.paint.seq),
      order = C.frame.conv !== 'c' ? C.frame.T0.order : { x: 1, y: 1 }, Wc = C.Wc, Hc = C.Hc, keyOfCell = (x, y) => (order.y > 0 ? y : Hc - 1 - y) * Wc + (order.x > 0 ? x : Wc - 1 - x), filled = [], voided = [], pit = [];
    for (const p of (o.px || H0.px)) { const r = (p / Wp) | 0, c = p - r * Wp, hit = K.cast(o.T || T, surf, c + 0.5, r + 0.5), pk = o.pick ? o.pick(hit, p) : hit;   // o.T, o.px, o.pick: hooks of the mutation tests (a shifted inverse, another list of pixels, another choice); not used by the viewer
      if (!pk) { voided.push(p); continue; }
      if (pk.face === K.PIT.FACE) { pit.push({ p, z: pk.z, x: pk.x, y: pk.y }); continue; }
      const i = pk.i; tid[p] = i; face[p] = pk.face; seq[p] = keyOfCell(i % Wc, (i / Wc) | 0); filled.push({ p, i, face: pk.face, z: pk.z, x: pk.x, y: pk.y }); }
    const scene = { ...sc, filled: true, paint: { ...sc.paint, tid, face, seq }, pitPx: (sc.pitPx || []).concat(pit) }; K.dig(scene);
    return { scene, filled, pit, voided, before: H0, after: o.after === false ? null : K.holes(M.flat(scene), Wp, Hp) }; };   // `after` (the holes of the filled frame) is measured unless o.after === false (the panel does not need it)
  /* K.dig(scene): writes the PIT pixels (scene.pitPx = [{ p, z, x, y }]) on the flat of the scene (M.flat, cached per scene: the panel and the tests read the same object): colour K.PIT.RGB, face / class marks of the pit, the Z of the plane. Once per flat. */
  K.dig = function (scene) {
    const list = scene.pitPx || []; if (!list.length) return; const fl = M.flat(scene); if (fl.pitDug) return; fl.pitDug = true; const c = K.PIT.RGB;
    for (const q of list) { const p = q.p; if (fl.face[p]) continue; fl.rgb[p * 3] = c[0]; fl.rgb[p * 3 + 1] = c[1]; fl.rgb[p * 3 + 2] = c[2]; fl.face[p] = K.PIT.FACE; fl.cls[p] = K.PIT.CLASS; fl.Z[p] = -scene.T.w(q.x, q.y, q.z); fl.painted++; } };
})(window.EVO);
