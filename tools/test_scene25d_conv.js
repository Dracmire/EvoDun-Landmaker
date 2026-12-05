/* STAGE 5 (mode 7), V14 X3 "CONVERSION ROWS" (src/s5/xform.js rows fondo / piso through scene.js, paint.js, depth.js; README 1.15, request of [U] 2026-12-04 05:42): the scene of the window [27, 20, 17, 6, 5] and of each of its rooms in the three rows.
   C1 the row c asked for by name is the row c without the option (same hashes as the default); C2 the five rooms and the union run in fondo and piso with the options of the page (relief, plates, pillar rule, stair fit, direct height, room tint, route) without an exception:
   every walkable tile is painted, the effects of the row c are reported off (`effectsOff`), the flat paint and the depth input are built; C3 P3 on the real buffer: the hero anchor is T.fwd of the tile centre and the painted top of a fully visible floor tile is centred on it (within 1 px, the rounding of
   the shear is PROV); C4 the polygon fill rule is fillRect on axis-aligned rectangles, leaves no crack and no overlap between neighbours that share an edge; C5 the painter order against a per-pixel z-buffer of the same polygons (measured, informative, and a loose bound);
   C6 the hook `convMirror` (test only) flips the lean: the painter order along x reverses, the camera sees the WEST face, and the scene, the paint and the depth input still build; C7 the pixels of every face (top / front / side) per row of room 17 are printed (informative).
   C8 / P9 the terrain is the SAME in fondo and piso (hash of floor tiles with height, class, terrace, stairs, connectors, route and connectivity; the class changes of the ring are counted and never touch a floor or route tile).
   Each check has a named mutation that must turn it red. `node tools/test_scene25d_conv.js` (about 60 s). */
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');
(async () => {
  const FXM = require('./s5_fixture.js'), fx = await FXM.setup(['s5/paint', 's5/depth']);
  const { E, S, terH, IDS, route, ok } = fx, ROOT = FXM.ROOT;
  const SC = { build: (...a) => E.s5.scene.build(...a), polyRows: (...a) => E.s5.scene.polyRows(...a) };   // always the live module (the mutations reload it)
  const H = (...bufs) => { const h = crypto.createHash('md5'); for (const b of bufs) { if (b == null) { h.update('null'); continue; } if (ArrayBuffer.isView(b)) h.update(Buffer.from(b.buffer, b.byteOffset, b.byteLength)); else h.update(JSON.stringify(b)); } return h.digest('hex'); };
  const PAGE = { relief: true, treads: true, rails: true, talud: true, taludOverlap: true, taludSub: true, plates: true, stairFit: true, direct: true, pillarRule: true, roomTint: true, roomTintK: 0.4 };   // what the page sends with every switch ON (the new rows must ignore the effects of the row c)
  const ROWS = ['fondo', 'piso'], ALL = [...IDS, 'union'];
  const build = (id, conv, extra) => SC.build(S, id === 'union' ? IDS : id, { terH, ps: 2, route, ...PAGE, ...(conv ? { conv } : {}), ...(extra || {}) });
  // ------------------------------------------------------------------------------------------------------------------------------------------ C1
  { let same = 0, tot = 0; for (const id of ALL) { const a = build(id), b = build(id, 'c'), fa = E.s5.paint.flat(a), fb = E.s5.paint.flat(b); tot++; if (H(a.paint.tid, a.paint.face, a.HT, fa.rgb, fa.Z) === H(b.paint.tid, b.paint.face, b.HT, fb.rgb, fb.Z)) same++; }
    ok(`C1 conv "c" by name = no option: ${same} of ${tot} scenes (five rooms + union, the options of the page) identical (tid, face, heights, rgb, Z)`, same === tot); }
  // ------------------------------------------------------------------------------------------------------------------------------------------ C2
  const sc = {}; for (const row of ROWS) { sc[row] = {}; for (const id of ALL) { let r = null, err = null; try { const s = build(id, row), fl = E.s5.paint.flat(s), di = E.s5.depth.input(s, fl, {}); r = { s, fl, di }; } catch (e) { err = e.message; } sc[row][id] = r; if (err) console.log('ERROR', row, id, err); } }
  for (const row of ROWS) {
    const bad = ALL.filter((id) => !sc[row][id]);
    ok(`C2 ${row}: the five rooms and the union build, paint and give the depth input without an exception (${ALL.length - bad.length} of ${ALL.length})`, bad.length === 0, bad);
    let miss = 0, tot = 0, offBad = 0, dim = 0;
    for (const id of ALL) { const r = sc[row][id]; if (!r) continue; const { s, fl } = r, { tid, face, Wp, Hp } = s.paint, seen = new Uint8Array(s.Wc * s.Hc); for (let p = 0; p < tid.length; p++) if (face[p] === 1 && tid[p] >= 0) seen[tid[p]] = 1;
      for (let i = 0; i < s.walk.length; i++) if (s.walk[i]) { tot++; if (!seen[i]) miss++; }
      if (!(Array.isArray(s.effectsOff) && s.effectsOff.length === 1 && s.effectsOff[0] === 'taludSub' && s.talud && s.plates && s.rails && s.treads && !s.hyp.LEAN_SUB)) offBad++;   // V15 X4 (MODIFIED EXPECTATION, announced): X3 expected the four effects off; X4 brings them back, only the floor-step lean (V7.2, replaced by the plates) stays off
      if (fl.Wp !== Wp || fl.Hp !== Hp || !(r.di.W > 0 && r.di.H > 0 && r.di.prof.length === r.di.W * r.di.H)) dim++; }
    // the walkable tiles hidden behind a wall (a vertical-ish projection hides some, like in the row c): measured against the row c
    const hiddenC = (() => { let m = 0, t = 0; for (const id of ALL) { const s = build(id), seen = new Uint8Array(s.Wc * s.Hc); for (let p = 0; p < s.paint.tid.length; p++) if (s.paint.face[p] === 1 && s.paint.tid[p] >= 0) seen[s.paint.tid[p]] = 1; for (let i = 0; i < s.walk.length; i++) if (s.walk[i]) { t++; if (!seen[i]) m++; } } return [m, t]; })();
    console.log(`INFO ${row}: walkable tiles with no top pixel ${miss} of ${tot} (${(100 * miss / tot).toFixed(1)} %), row c ${hiddenC[0]} of ${hiddenC[1]} (${(100 * hiddenC[0] / hiddenC[1]).toFixed(1)} %)`);
    ok(`C2 ${row}: every scene carries the four effects (talud, plates, rails, treads) and reports only the floor-step lean off (V15 X4)`, offBad === 0);
    ok(`C2 ${row}: flat paint has the buffer of the scene and the depth input its own consistent size`, dim === 0);
    ok(`C2 ${row}: at least 70 % of the walkable tiles show a top pixel (the rest is hidden behind walls, measured above)`, miss / tot < 0.30, { miss, tot });
  }
  // ------------------------------------------------------------------------------------------------------------------------------------------ C3 anchors on the real buffer
  const anchors = (row, filterSrc) => { let worst = 0, nA = 0, worstTile = 0, nT = 0, wdx = 0, wdy = 0;
    for (const id of IDS) { const s = sc[row][id].s, { tid, face, Wp } = s.paint, T = s.T, sx = new Float64Array(s.Wc * s.Hc), sy = new Float64Array(s.Wc * s.Hc), cn = new Int32Array(s.Wc * s.Hc);
      for (let p = 0; p < tid.length; p++) if (face[p] === 1 && tid[p] >= 0 && !(s.paint.rail && s.paint.rail[p]) && !(s.paint.under && s.paint.under[p])) { const i = tid[p]; sx[i] += (p % Wp) + 0.5;   /* V15 X4 (MODIFIED SETUP, announced): the top strip of a stair rail and the wall under a pillar are other objects, not the tile's own top (the visibility count excludes them too) */ sy[i] += ((p / Wp) | 0) + 0.5; cn[i]++; }
      for (let i = 0; i < s.walk.length; i++) { if (!s.walk[i]) continue; const x = i % s.Wc, y = (i / s.Wc) | 0, h = s.hExp[i], a = E.s5.paint.tilePx(s, x, y), f = T.fwd(x + 0.5, y + 0.5, h); worst = Math.max(worst, Math.hypot(a[0] - f[0], a[1] - f[1])); nA++;
        if (cn[i] >= s.paint.area[i] && s.paint.area[i] > 0) { const cx = sx[i] / cn[i], cy = sy[i] / cn[i]; worstTile = Math.max(worstTile, Math.hypot(cx - f[0], cy - f[1])); wdx = Math.max(wdx, Math.abs(cx - f[0])); wdy = Math.max(wdy, Math.abs(cy - f[1])); nT++; } } }
    return { worst, nA, worstTile, nT, wdx, wdy }; };
  for (const row of ROWS) { const a = anchors(row);
    ok(`C3 ${row}: the hero anchor of ${a.nA} walkable tiles is T.fwd of the tile centre (worst ${a.worst.toExponential(1)} px)`, a.nA > 1000 && a.worst < 1e-9);
    // MODIFIED EXPECTATION (announced, PR #152): the request asked for <= 0.5 px of the painted centre against T.fwd. The pixels are integers, so the centre of a painted parallelogram cannot be closer than half a pixel PER AXIS
    // (each edge rounds by <= 0.5 px, the centre moves by half of the sum): the bound that holds is 0.5 px per axis (hypot <= 0.7071), which is what is asserted now; the old check was a loose 1 px hypot. The row c is exact (ps = 2, integer shear 0).
    console.log(`INFO C3 ${row}: worst centre offset ${a.worstTile.toFixed(3)} px (hypot), ${a.wdx.toFixed(3)} px in x, ${a.wdy.toFixed(3)} px in y over ${a.nT} fully visible floor tiles`);
    ok(`C3 ${row}: the painted top of ${a.nT} fully visible floor tiles is centred within 0.5 px PER AXIS (hypot 0.7071) of T.fwd of its centre (worst x ${a.wdx.toFixed(3)}, y ${a.wdy.toFixed(3)}, hypot ${a.worstTile.toFixed(3)} px)`, a.nT > 100 && a.wdx <= 0.5 + 1e-9 && a.wdy <= 0.5 + 1e-9 && a.worstTile <= Math.SQRT1_2 + 1e-9, a); }
  // the click: a pixel of a visible floor tile read back with the inverse lands on the tile (the picking of the page is tileAt over the same buffer)
  for (const row of ROWS) { let n = 0, good = 0; for (const id of IDS) { const s = sc[row][id].s, { tid, face, Wp } = s.paint, T = s.T; for (let p = 0; p < tid.length; p += 37) if (face[p] === 1 && tid[p] >= 0) { const i = tid[p], h = s.HT[i], q = T.invAtZ((p % Wp) + 0.5, ((p / Wp) | 0) + 0.5, h); n++; if (Math.floor(q[0]) === i % s.Wc && Math.floor(q[1]) === ((i / s.Wc) | 0)) good++; } }
    ok(`C3 ${row}: the inverse of ${n} sampled top pixels at the height of their tile returns that tile (${good} of ${n}; the rounding of the shear moves the rest to a neighbour)`, n > 1000 && good / n > 0.97, { n, good }); }
  // ------------------------------------------------------------------------------------------------------------------------------------------ C4 fill rule
  { let seed = 12345; const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
    const pyRound = (x) => { const f = Math.floor(x), d = x - f; return d < 0.5 ? f : d > 0.5 ? f + 1 : (f % 2 === 0 ? f : f + 1); };
    let rects = 0, diff = 0; for (let k = 0; k < 400; k++) { const u0 = rnd() * 40, v0 = rnd() * 40, w = 1 + rnd() * 16, h = 1 + rnd() * 16, W = 80, Hh = 80, a = new Set(), b = new Set(); const hv = k % 4 === 0 ? 0.5 : 0;
      SC.polyRows([[u0, v0 + hv], [u0 + w, v0 + hv], [u0 + w, v0 + h + hv], [u0, v0 + h + hv]], Hh, W, (r, c) => a.add(r * W + c));
      for (let r = Math.max(0, pyRound(v0 + hv)); r < Math.min(Hh, pyRound(v0 + h + hv)); r++) for (let c = Math.max(0, pyRound(u0)); c < Math.min(W, pyRound(u0 + w)); c++) b.add(r * W + c);
      rects++; if (a.size !== b.size || [...a].some((q) => !b.has(q))) diff++; }
    ok(`C4 the polygon fill rule is fillRect on ${rects} axis-aligned rectangles (random corners and half-pixel rows): ${diff} differ`, diff === 0);
    // a lattice of parallelograms (the floor of fondo): no crack, no overlap
    let cracks = 0, over = 0, cells = 0; for (const sh of [0.3, 0.9, 2.5, 7.07]) { const W = 120, Hh = 60, cnt = new Uint8Array(W * Hh), n = 8; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const P = (a, b) => [10 + 9 * a - sh * b + 0.37, 5 + 7.5 * b + 0.21]; SC.polyRows([P(x, y), P(x + 1, y), P(x + 1, y + 1), P(x, y + 1)], Hh, W, (r, c) => { cnt[r * W + c]++; }); }
      for (let r = 0; r < Hh; r++) { const row = []; for (let c = 0; c < W; c++) if (cnt[r * W + c]) row.push(c); if (!row.length) continue; for (let q = row[0]; q <= row[row.length - 1]; q++) { cells++; if (!cnt[r * W + q]) cracks++; } } for (const q of cnt) if (q > 1) over++; }
    ok(`C4 a lattice of 64 parallelograms (four shears) leaves no crack and no overlap (${cracks} gaps, ${over} double pixels, ${cells} pixels inside the rows)`, cracks === 0 && over === 0); }
  // ------------------------------------------------------------------------------------------------------------------------------------------ C5 painter vs z-buffer (the reference rasterises the same polygons with a depth per pixel)
  const vsZ = (s) => { const { tid, face, Wp, Hp } = s.paint, T = s.T, Wc = s.Wc, Hc = s.Hc, zb = new Float64Array(Wp * Hp).fill(-Infinity), rid = new Int32Array(Wp * Hp).fill(-1), rf = new Uint8Array(Wp * Hp), HT = s.HT, CL = s.CL, BASE = s.BASE;
    const visS = true, visE = true, west = s.sideDir === -1;   // the rows fondo / piso show the south face and one lateral face (east, or west when mirrored)
    const below = (i, hh, c, nb) => { let hs = nb; if (Number.isNaN(hs)) { const drop = c === 4 ? 6 : 2; hs = c !== 5 ? hh - drop : (!Number.isNaN(BASE[i]) ? BASE[i] : hh - 4); if (c === 4) hs = BASE[i]; } return hs; };
    const put = (pts, i, f, wOf) => SC.polyRows(pts, Hp, Wp, (r, c) => { const w = wOf(c + 0.5, r + 0.5); const p = r * Wp + c; if (w > zb[p]) { zb[p] = w; rid[p] = i; rf[p] = f; } });
    for (let y = 0; y < Hc; y++) for (let x = 0; x < Wc; x++) { const i = y * Wc + x, hh = HT[i]; if (Number.isNaN(hh)) continue; const c = CL[i], P = (a, b, z) => { const q = T.fwd(a, b, z); return [q[0], q[1]]; };
      put([P(x, y, hh), P(x + 1, y, hh), P(x + 1, y + 1, hh), P(x, y + 1, hh)], i, 1, (u, v) => { const q = T.invAtZ(u, v, hh); return T.w(q[0], q[1], hh); });
      if (visS) { const hs = below(i, hh, c, y + 1 < Hc ? HT[i + Wc] : NaN); if (hs < hh - 1e-6) put([P(x, y + 1, hh), P(x + 1, y + 1, hh), P(x + 1, y + 1, hs), P(x, y + 1, hs)], i, 2, (u, v) => { const q = T.invAtY(u, v, y + 1); return T.w(q[0], y + 1, q[1]); }); }
      if (visE) { const xe = west ? x : x + 1, hs = below(i, hh, c, west ? (x > 0 ? HT[i - 1] : NaN) : (x + 1 < Wc ? HT[i + 1] : NaN)); if (hs < hh - 1e-6) put([P(xe, y, hh), P(xe, y + 1, hh), P(xe, y + 1, hs), P(xe, y, hs)], i, 3, (u, v) => { const q = T.invAtX(u, v, xe); return T.w(xe, q[0], q[1]); }); } }
    let n = 0, d = 0; for (let p = 0; p < tid.length; p++) { if (rid[p] < 0 && tid[p] < 0) continue; n++; if (rid[p] !== tid[p] || rf[p] !== face[p]) d++; } return [n, d]; };
  for (const row of ROWS) { const s = build(17, row, { relief: false, treads: false, rails: false, talud: false, taludOverlap: false, taludSub: false, plates: false }), [n, d] = vsZ(s);
    console.log(`INFO C5 ${row} room 17 (no relief): painter vs z-buffer of the same polygons: ${d} of ${n} pixels differ (${(100 * d / n).toFixed(2)} %)`);
    ok(`C5 ${row}: the painter order of room 17 differs from the z-buffer on at most 6 % of the pixels (measured above, loose bound)`, d / n < 0.06, { n, d }); }
  // ------------------------------------------------------------------------------------------------------------------------------------------ C6 the mirror hook
  { for (const row of ROWS) { let r = null, err = null; try { const s = build(17, row, { convMirror: true, relief: false, talud: false, plates: false, rails: false, treads: false }), fl = E.s5.paint.flat(s), di = E.s5.depth.input(s, fl, {}), T0 = E.s5.xform.make(row, { ps: 2, mirror: true }), T1 = E.s5.xform.make(row, { ps: 2 }); r = { s, fl, di, T0, T1 }; } catch (e) { err = e.message; }
      ok(`C6 ${row} mirrored builds, paints and gives the depth input (no exception)`, !!r, err); if (!r) continue;
      ok(`C6 ${row} mirrored: the painter order along x reverses (${r.T1.order.x} -> ${r.T0.order.x}) and the camera sees the west face (sideDir ${r.s.sideDir})`, r.T1.order.x !== r.T0.order.x && r.s.sideDir === -1 && r.T1.vis(1, 0) && !r.T1.vis(-1, 0) && r.T0.vis(-1, 0) && !r.T0.vis(1, 0));
      const [n, d] = vsZ(r.s); console.log(`INFO C6 ${row} mirrored room 17: painter vs z-buffer ${d} of ${n} (${(100 * d / n).toFixed(2)} %)`); ok(`C6 ${row} mirrored: painter vs z-buffer under 6 %`, d / n < 0.06, { n, d });
      let faceW = 0; for (let p = 0; p < r.s.paint.face.length; p++) if (r.s.paint.face[p] === 3) faceW++; ok(`C6 ${row} mirrored: the side face has pixels (${faceW}) and the depth input points its normal west`, faceW > 100 && (() => { for (let p = 0; p < r.s.paint.face.length; p++) if (r.s.paint.face[p] === 3 && r.di.nrm[p * 3] !== 0) return r.di.nrm[p * 3] < 0; return false; })()); } }
  // ------------------------------------------------------------------------------------------------------------------------------------------ C7 pixels per face (informative)
  for (const row of ['c', ...ROWS]) { const s = build(17, row === 'c' ? null : row, row === 'c' ? {} : {}), fl = E.s5.paint.flat(s); console.log(`INFO C7 room 17 ${row}: top ${fl.faceTop} front ${fl.faceFront} side ${fl.faceSide || 0} px`); }
  // ------------------------------------------------------------------------------------------------------------------------------------------ mutations
  const xsrc = fs.readFileSync(path.join(ROOT, 'src/s5/xform.js'), 'utf8'), ssrc = fs.readFileSync(path.join(ROOT, 'src/s5/scene.js'), 'utf8');
  const load = (f, src) => vm.runInThisContext(src, { filename: f });
  const mutateScene = (name, from, to, check) => { const src = ssrc.replace(from, to); if (src === ssrc) throw new Error('mutation did not apply: ' + name); load('src/s5/scene.js', src); let r; try { r = check(); } finally { load('src/s5/scene.js', ssrc); } ok(`MUTATION "${name}" turns its check red`, r); };
  const mirD = vsZ(build(17, 'fondo', { convMirror: true, relief: false, talud: false, plates: false, rails: false, treads: false }))[1];
  mutateScene('the fill rule loses a pixel at the right edge of every row', 'const c0 = Math.max(0, pyRound(xl)), c1 = Math.min(Wp, pyRound(xr));\n      for (let c = c0; c < c1; c++) { put(r, c); cnt++; } }', 'const c0 = Math.max(0, pyRound(xl)), c1 = Math.min(Wp, pyRound(xr) - 1);\n      for (let c = c0; c < c1; c++) { put(r, c); cnt++; } }', () => { let a = 0; E.s5.scene.polyRows([[2.2, 2.2], [9.7, 2.2], [9.7, 6.4], [2.2, 6.4]], 20, 20, () => a++); return a !== (Math.round(9.7) - Math.round(2.2)) * (Math.round(6.4) - Math.round(2.2)); });
  mutateScene('the east face is never drawn', 'if (visE && he < wh - 1e-6)', 'if (false && he < wh - 1e-6)', () => { const s = build(17, 'fondo', { talud: false, plates: false, rails: false, treads: false }); const fl = E.s5.paint.flat(s); return !(fl.faceSide > 0); });
  mutateScene('the painter order ignores d (always x ascending)', 'const x = T0.order.x > 0 ? xx : Wc - 1 - xx', 'const x = xx', () => { const s = build(17, 'fondo', { convMirror: true, relief: false, talud: false, plates: false, rails: false, treads: false }), [n, d] = vsZ(s); return d > mirD; });
  // the anchor check turns red when the tile centre moves
  load('src/s5/xform.js', xsrc.replace('T.ctr = (x, y, z) => [(uX * x + uX / 2)', 'T.ctr = (x, y, z) => [(uX * x + uX / 2 + 3)')); { const s = build(17, 'fondo'), a = E.s5.paint.tilePx(s, 9, 9), f = s.T.fwd(9.5, 9.5, s.HT[9 * s.Wc + 9]); ok('MUTATION "tile centre moved 3 px" turns the anchor check red', Math.hypot(a[0] - f[0], a[1] - f[1]) > 1); } load('src/s5/xform.js', xsrc);
  // ------------------------------------------------------------------------------------------------------------------------------------------ P9 the SAME terrain in both viewers (U, 2026-12-04: "two terrains that are really the same terrain with two viewers")
  const terrainSig = (s) => { const fl = []; for (let i = 0; i < s.walk.length; i++) if (s.walk[i]) fl.push(i, s.hExp[i], s.CL[i], s.ter[i], s.stairC[i]);
    const conn = (s.connectors || []).map((e) => [!!e.fits, e.footprint ? e.footprint.length : 0, e.drop ? e.drop.length : 0]), pa = s.pauta || {}, rt = pa.route || [];
    return H(Float64Array.from(fl), JSON.stringify({ conn, route: rt, reach: [pa.reachable, pa.reach25, pa.reachNative, pa.dacRegion, pa.sameSetRegion, pa.only25, pa.onlyDac], rs: s.routeStretch ? [s.routeStretch.tiles, s.routeStretch.validConverted, s.routeStretch.validNative] : null, n: s.walkableTiles })); };
  { const flat = { relief: false, treads: false, rails: false, talud: false, taludOverlap: false, taludSub: false, plates: false };
    let same = 0, tot = 0; const diffs = [];
    let cls = { rail: 0, wall: 0, pill: 0 }; const tab = [];
    for (const id of ALL) { const a = build(id, 'fondo'), b = build(id, 'piso'), c = build(id, 'c'); tot++; if (terrainSig(a) === terrainSig(b)) same++; else diffs.push(id);
      const cnt = (s) => { let rail = 0, wall = 0; for (let i = 0; i < s.CL.length; i++) if (s.CL[i] === 4) { const dh = s.HT[i] - s.BASE[i]; if (dh < (E.s5.scene.HYP.RAIL_H + E.s5.scene.HYP.WALL_H) / 2) rail++; else wall++; } return { rail, wall, pill: (s.pillars || []).length }; };
      const ca = cnt(a), cb = cnt(b), cc = cnt(c);
      // tiles whose CLASS differs between two scenes (ring, rail / wall, pillar): none of them may be a floor tile or a route tile
      const chg = (x, y) => { let n = 0, onFloor = 0, onRoute = 0; const rt = new Set(((x.pauta && x.pauta.route) || []).map(([px, py]) => py * x.Wc + px)); for (let i = 0; i < x.CL.length; i++) if (x.CL[i] !== y.CL[i] || (x.CL[i] === 4 && x.HT[i] !== y.HT[i])) { n++; if (x.walk[i] || y.walk[i]) onFloor++; if (rt.has(i)) onRoute++; } return { n, onFloor, onRoute }; };
      tab.push({ id, fp: chg(a, b), cf: chg(c, a), cp: chg(c, b), ca, cb, cc }); }
    for (const t of tab) console.log(`INFO P9 ${t.id}: tiles whose class / wall height differs: fondo vs piso ${t.fp.n} (floor ${t.fp.onFloor}, route ${t.fp.onRoute}); c vs fondo ${t.cf.n} (floor ${t.cf.onFloor}, route ${t.cf.onRoute}); c vs piso ${t.cp.n} (floor ${t.cp.onFloor}, route ${t.cp.onRoute}); low rail / wall / pillars c ${t.cc.rail}/${t.cc.wall}/${t.cc.pill}, fondo ${t.ca.rail}/${t.ca.wall}/${t.ca.pill}, piso ${t.cb.rail}/${t.cb.wall}/${t.cb.pill}`);
    ok(`P9 (options of the page: relief, treads, rails, talud, plates, stair fit, direct, pillar rule, room tint; the new rows ignore the four effects of c) the terrain (floor tiles with height, class, terrace and stair, connectors, route, connectivity) hashes the same in fondo and in piso: ${same} of ${tot} scenes (five rooms + union)`, same === tot, diffs);
    ok(`P9 the tiles that change class between viewers (rail / wall, pillar ring) are NEVER a floor tile or a route tile (fondo vs piso, c vs fondo, c vs piso)`, tab.every((t) => t.fp.onFloor === 0 && t.fp.onRoute === 0 && t.cf.onFloor === 0 && t.cf.onRoute === 0 && t.cp.onFloor === 0 && t.cp.onRoute === 0), tab.filter((t) => t.fp.onFloor + t.cf.onFloor + t.cp.onFloor + t.fp.onRoute + t.cf.onRoute + t.cp.onRoute));
    ok(`P9 with the row c the floor, connectors and route are the same terrain too (the c scene differs only in the effects and in the rail / wall rule)`, ALL.every((id) => terrainSig(build(id, 'c')) === terrainSig(build(id, 'fondo'))), null);
    // the same hash with NO option at all (the bare scene: no relief, no plates, no pillar rule, no stair fit, no tint) and with the options of the page: P9 holds in both
    { const bare = (id, conv) => SC.build(S, id === 'union' ? IDS : id, { terH, ps: 2, route, ...(conv ? { conv } : {}) }); let n = 0; for (const id of ALL) if (terrainSig(bare(id, 'fondo')) === terrainSig(bare(id, 'piso')) && terrainSig(bare(id, 'fondo')) === terrainSig(bare(id))) n++;
      ok(`P9 also with NO option (bare scene): fondo = piso = c in ${n} of ${ALL.length} scenes`, n === ALL.length); }
    mutateScene('one floor tile is raised by 1 only in piso', "const h = doExpand ? hExp : hNative;", "const h = doExpand ? hExp : hNative; if (CONV === 'piso') { for (let q = 0; q < walk.length; q++) if (walk[q]) { h[q] += 1; break; } }", () => terrainSig(build(17, 'fondo')) !== terrainSig(build(17, 'piso'))); }
  fx.done();
})();
