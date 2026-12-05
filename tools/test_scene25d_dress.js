/* STAGE 5 (mode 7), V16 part C: the WALL DRESSING in Cam 9 (opts.dress, the viewer rows fondo / piso; the numbers of src/render.js dressWall / dressFoot, in world units projected through T; two planes of alpha drD / drL blended by PNT.flat).
   D1a off = the scene of before: dress absent or false builds no plane, the row c ignores it, and the flat paint is the same byte for byte (the 48 hashes of tools/s5_v16_hashes.js are the other half of this gate)
   D1b on: the id buffer, the faces and the shape do not change (colour only), pixels change in the five rooms and the union in both viewers, strata / lips / foot exist everywhere there is a cliff of 0.5 terH, base rocks where there is a jump of 1.5 terH
   D1c nothing on a stair or a ramp (the plane carries the id of the tile it was marked on = the id of the final pixel), nothing on a face the viewer does not show (a viewer with no visible lateral face gets no dress on code 3), every dress pixel is on a painted face
   D1d the painter against the per-pixel z-buffer of the same polygons (room 17, both viewers): the buffers are the off ones (strict 0) and every dress pixel is on the polygon the z-buffer shows
   D1e read-back: the dark line of the lip of a south wall reads back through T (the row of its z) on the pixel; a mutation that moves the lip ONE pixel turns it red; mutations: rocks off, dress ignores the id of the face, the stairs are dressed
   D1f the depth pass runs on a dressed scene (fast, five rooms + union, both viewers)   node tools/test_scene25d_dress.js */
const fs = require('fs'), path = require('path'), vm = require('vm');
(async () => {
  const fx = await require('./s5_fixture.js').setup(['s5/paint', 's5/depth']), { E, S, terH, route, IDS, ok } = fx, H = require('./s5_v16_hashes.js'), PNT = () => E.s5.paint, ROOT = path.join(__dirname, '..'), ROWS = ['fondo', 'piso'], ALL = [...IDS, IDS];
  const opts = (extra) => ({ terH, subH: +(0.22 * terH).toFixed(4), ps: 2, route, ...H.BASE, ...H.FXO, direct: true, conv: 'fondo', ...(extra || {}) });
  const build = (id, row, extra) => E.s5.scene.build(S, id, opts({ conv: row, ...(extra || {}) }));
  const eqBuf = (a, b) => { if (a.length !== b.length) return false; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false; return true; };
  const diffPx = (fa, fb) => { let d = 0; for (let i = 0; i < fa.rgb.length; i += 3) if (fa.rgb[i] !== fb.rgb[i] || fa.rgb[i + 1] !== fb.rgb[i + 1] || fa.rgb[i + 2] !== fb.rgb[i + 2]) d++; return d; };
  const nDress = (s) => { let n = 0; const { drD, drL } = s.paint; for (let p = 0; p < drD.length; p++) if (drD[p] || drL[p]) n++; return n; };
  // ---- D1a off = before
  for (const row of ROWS) { const a = build(17, row), b = build(17, row, { dress: false }), c = build(17, row, { dress: true });
    ok(`D1a ${row}: dress absent / false makes no plane, no dressInfo, and the flat paint is the same byte for byte`, !a.paint.drD && !b.paint.drD && !a.dressInfo && !b.dressInfo && diffPx(PNT().flat(a), PNT().flat(b)) === 0 && eqBuf(a.paint.tid, b.paint.tid));
    ok(`D1b ${row}: dress on leaves the id buffer, the faces, the heights and the walk of the scene as they are (colour only)`, eqBuf(a.paint.tid, c.paint.tid) && eqBuf(a.paint.face, c.paint.face) && eqBuf(a.hExp, c.hExp) && JSON.stringify(a.walk) === JSON.stringify(c.walk) && c.paint.drD && c.dressInfo.walls > 0); }
  { const a = build(17, 'c'), c = build(17, 'c', { dress: true }); ok('D1a the row c (the V1-V13 rectangles) ignores dress: no plane, same paint', !c.paint.drD && diffPx(PNT().flat(a), PNT().flat(c)) === 0); }
  // ---- D1b pixels in every room, both viewers
  const TAB = [];
  for (const row of ROWS) for (const id of ALL) { const a = build(id, row), c = build(id, row, { dress: true }), d = diffPx(PNT().flat(a), PNT().flat(c)), di = c.dressInfo; TAB.push(`${row} ${Array.isArray(id) ? 'union' : id}: ${d} px, walls ${di.walls} strata ${di.strata} lips ${di.lips} foot ${di.foot} rocks ${di.rocks}`);
    ok(`D1b ${row} ${Array.isArray(id) ? 'union' : id}: dress changes pixels (${d}) and every element exists where there is a wall (walls ${di.walls}, strata ${di.strata}, lips ${di.lips}, foot ${di.foot})`, d > 0 && di.walls > 0 && di.strata > 0 && di.lips > 0 && di.foot > 0 && d <= nDress(c)); }
  console.log('INFO D1b ' + TAB.join(' | '));
  { const c = build(IDS, 'fondo', { dress: true }), d = build(IDS, 'piso', { dress: true }); ok(`D1b base rocks exist where a jump is 1.5 terH or more (union: fondo ${c.dressInfo.rocks}, piso ${d.dressInfo.rocks})`, c.dressInfo.rocks > 0 && d.dressInfo.rocks > 0); }
  // ---- D1c stairs, faces the viewer does not show
  for (const row of ROWS) for (const yaw of [undefined, 0, 1, 3]) { const s = build(17, row, { dress: true, dressDebug: true, ...(yaw === undefined ? {} : { yaw }) }), { tid, face, drD, drL, drT } = s.paint; let n = 0, badId = 0, badFace = 0, onStair = 0;
    for (let p = 0; p < tid.length; p++) if (drD[p] || drL[p]) { n++; if (drT[p] !== tid[p]) badId++; if (face[p] < 1 || face[p] > 3) badFace++; if (s.CL[tid[p]] === 3) onStair++; }
    ok(`D1c ${row} yaw ${yaw === undefined ? 'page' : yaw}: ${n} dress pixels, none whose tile is not the one that was marked (${badId}), none off a painted face (${badFace}), none on a stair tile (${onStair})`, n > 1000 && badId === 0 && badFace === 0 && onStair === 0); }
  { const mk = E.s5.xform.make; E.s5.xform.make = (...a) => { const T = mk(...a), v = T.vis; T.vis = (dx, dy) => (dx !== 0 && dy === 0 ? false : v(dx, dy)); return T; };
    let s = null, err = null; try { s = build(17, 'fondo', { dress: true }); } catch (e) { err = e.message; } E.s5.xform.make = mk;
    const by = [0, 0, 0, 0]; if (s) for (let p = 0; p < s.paint.face.length; p++) if (s.paint.drD[p] || s.paint.drL[p]) by[s.paint.face[p]]++;
    ok(`D1c a viewer that shows no lateral face gets no dress on the lateral code (by face ${by.join('/')}), and still dresses the south walls`, !err && by[3] === 0 && by[2] > 1000, { err, by }); }
  // ---- D1d painter vs z-buffer (room 17, both viewers)
  const vsZ = (row) => { const log = [], s = build(17, row, { dress: true, polyLog: log }), off = build(17, row), { tid, face, Wp, Hp, drD, drL } = s.paint, zb = new Float64Array(Wp * Hp).fill(-Infinity), rid = new Int32Array(Wp * Hp).fill(-1), rf = new Uint8Array(Wp * Hp);
    for (const g of log) { let A = null; for (let i = 0; i < g.pts.length - 2 && !A; i++) { const p0 = g.pts[i], p1 = g.pts[i + 1], p2 = g.pts[i + 2], det = (p1[0] - p0[0]) * (p2[1] - p0[1]) - (p2[0] - p0[0]) * (p1[1] - p0[1]);
        if (Math.abs(det) > 1e-9) { const dw1 = p1[2] - p0[2], dw2 = p2[2] - p0[2]; A = { p0, gu: (dw1 * (p2[1] - p0[1]) - dw2 * (p1[1] - p0[1])) / det, gv: (dw2 * (p1[0] - p0[0]) - dw1 * (p2[0] - p0[0])) / det }; } }
      if (!A) continue; E.s5.scene.polyRows(g.pts, Hp, Wp, (r, c) => { const w = A.p0[2] + A.gu * (c + 0.5 - A.p0[0]) + A.gv * (r + 0.5 - A.p0[1]), p = r * Wp + c; if (w >= zb[p] - 1e-9) { zb[p] = w; rid[p] = g.id; rf[p] = g.f; } }); }
    let n = 0, strict = 0, dd = 0, offD = 0; for (let p = 0; p < tid.length; p++) { if (rid[p] < 0 && tid[p] < 0) continue; n++; if (rid[p] !== tid[p] || rf[p] !== face[p]) strict++; if ((drD[p] || drL[p]) && (rid[p] !== tid[p] || rf[p] !== face[p])) dd++; if (off.paint.tid[p] !== tid[p] || off.paint.face[p] !== face[p]) offD++; }
    return { n, strict, dd, offD, polys: log.length }; };
  for (const row of ROWS) { const r = vsZ(row); console.log(`INFO D1d ${row} room 17, dress on: ${r.polys} polygons, painter vs z-buffer strict ${r.strict} of ${r.n} (${(100 * r.strict / r.n).toFixed(3)} %), dress pixels off the z-buffer's polygon ${r.dd}`);
    ok(`D1d ${row}: dress on, the painter agrees with the z-buffer on every pixel (strict ${r.strict}), no dress pixel is off the polygon the z-buffer shows (${r.dd}), the buffers are the off ones (${r.offD})`, r.strict === 0 && r.dd === 0 && r.offD === 0 && r.n > 100000, r); }
  // ---- D1e read-back of the lip of the south walls through T
  const lipHits = (row, id) => { const s = build(id, row, { dress: true }), { Wp, Hp, drD, tid, face } = s.paint; let hit = 0, tot = 0; for (const it of s.dressInfo.items) if (it.k === 'lip' && it.kind === 'S') { const q = s.T.fwd(it.cx + 0.5, it.cy + 1, it.z), c = Math.floor(q[0]), r = Math.floor(q[1]); if (c < 0 || r < 0 || c >= Wp || r >= Hp) continue; const p = r * Wp + c; if (tid[p] !== it.i || face[p] !== 2) continue; tot++; if (drD[p] >= 0.3 * 255) hit++; } return { hit, tot }; };
  const LH = {}; for (const row of ROWS) { LH[row] = lipHits(row, 17); ok(`D1e ${row}: the dark line of the lip of the south walls reads back through T on its pixel (${LH[row].hit} of ${LH[row].tot} visible ones)`, LH[row].tot >= 20 && LH[row].hit >= 0.95 * LH[row].tot, LH[row]); }
  const ssrc = fs.readFileSync(path.join(ROOT, 'src/s5/scene.js'), 'utf8'), load = (src) => vm.runInThisContext(src, { filename: 'src/s5/scene.js(mutation)' });
  const mut = (name, from, to, check) => { const m = ssrc.replace(from, to); if (m === ssrc) throw new Error('mutation did not apply: ' + name); load(m); let r; try { r = check(); } finally { load(ssrc); } ok(`MUTATION "${name}" turns its check red`, r); };
  const N0 = nDress(build(17, 'fondo', { dress: true })), N1 = nDress(build(IDS, 'piso', { dress: true }));
  mut('the lip moves ONE pixel up (z + 1 / 8 cell)', "const at = (t, z) => kind === 'S' ? P(x + t, y + 1, z) : P(xe, y + t, z)", "const at = (t, z) => kind === 'S' ? P(x + t, y + 1, z + 0.125) : P(xe, y + t, z + 0.125)", () => { const r = lipHits('fondo', 17); return r.hit < 0.5 * r.tot; });
  mut('no base rocks (the rock threshold never reached)', 'if (jump < DRN.rockJump) return;', 'return;', () => build(IDS, 'fondo', { dress: true }).dressInfo.rocks === 0);
  mut('the dress ignores the id of the face (every pixel of the polygon is marked, drT keeps the tile of the mark)', ', ok = (p) => tid[p] === i && face[p] === f,', ', ok = (p) => true,', () => nDress(build(17, 'fondo', { dress: true })) !== N0);
  mut('the stairs are dressed (the stair test returns false)', 'const ISTAIR = (i) => CL[i] === 3 || (dropT && dropT[i]);', 'const ISTAIR = (i) => false;', () => nDress(build(17, 'fondo', { dress: true })) !== N0 && nDress(build(IDS, 'piso', { dress: true })) !== N1);
  // ---- D1f the depth pass on a dressed scene
  { const D = E.s5.depth, KW = { light: 0.4, core: 0.55, bl: [8, 24], ao: 0.8, ao_s: 10, fog: 0.5, edges: true, fast: true }; for (const row of ROWS) { let err = null, inf = 0; for (const id of ALL) { try { const s = build(id, row, { dress: true }), fl = PNT().flat(s), inp = D.input(s, fl, {}); D.fx(D.prepare(inp), 0, 0, KW); for (let p = 0; p < inp.prof.length; p++) if (inp.ids[p] > 0 && !Number.isFinite(inp.prof[p])) inf++; } catch (e) { err = `${id}: ${e.message}`; } }
      ok(`D1f ${row}: the depth pass (fast) runs on the five rooms and the union with the dress on (${err || 'no exception'}, ${inf} non-finite Z)`, !err && inf === 0); } }
  fx.done();
})();
