/* STAGE 3 · CAMERA v2 (E.s3.camaraV2, src/s3/camara_v2.js; go stage3_camara_v2 section 5): tests of the CODE, none judges how it looks.
   (a) the player's feet land on (389.5, 257.0) of the 779 x 438 frame at ANY floor height and any k (camera height = floor + H k);
   (b) round trip p -> unp on floors of known height <= 1e-9 cells (also through the panel with a zoom and a pan), and the player's pixel on the panel is the centre of the panel + s (257.0 - 219);
   (c) the vanishing lines: parallel ground lines (along y) meet at row -91.0 +- 0.5 and the verticals at row 4618.5 +- 5 (rows of the frame);
   (d) the size follows f / w: the pixels of one cell at the player (sc) and at twice the depth (half), depth = D - w, D = w of the feet; the cull of a polygon at w < 0.05 D;
   (e) the data file data/camara_v2.json has the table of the go for `ot2` UNCHANGED and (go stage3_camara_dq3; ANNOUNCED: this check used to say that the key dq3 is absent) the key `dq3`, marked provisional, with s = 48, v0 = 270, k = 4 and H, D from the formula of the go;
   (g5) DQ3 5F (go stage3_camara_dq3_5f): the new key `dq3_5f` (f 970.7, tilt 23.99, H 9.193, D 18.044; ANNOUNCED: check (e) now also asserts it): horizon row -213, vertical vanishing row 2400, feet at row v0, round trip, and the five control points of [R] (hero at 0, 0, 0, within 0.01 px);
   (g) DQ3: the feet land on row v0 = 270 at any floor height, the vanishing rows are -181 +- 0.5 and 2665 +- 5, round trip <= 1e-9 cells; (h) the local reference placement (only 555 px is a crop of the 694 x 391 frame; every other width, 640 included, is scaled by 779 / width, aligned at the bottom) and the 1 H grid (its points are on lines x = 4 i / y = 4 j at the floor height of the player, cut at w < 0.05 D);
   (f) the source uses no E.xf, lamCam, vista, makePersp nor 1 - k X.
   MUTATIONS (a-d turn red): the tilt sign flipped, no division by w, D not multiplied by k, the camera height without H, the zoom ignored in the inverse.
     node tools/test_camara_v2.js */
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..'), DATA = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/camara_v2.json'), 'utf8'));
const MODS = ['png', 'fields', 'shape', 'tech', 'rooms', 'roomtypes', 's3/ns', 's3/shape', 's3/rooms', 's3/roomtypes', 's3/pocket', 'pocket', 'render', 's3/camera'];
function load(edit) {
  const ctx = { console, Math, Float32Array, Float64Array, Int32Array, Uint8Array, Uint16Array, Uint32Array, Int8Array, Map, Set, JSON, Object, Array };
  ctx.window = ctx; vm.createContext(ctx);
  for (const f of MODS) vm.runInContext(fs.readFileSync(path.join(ROOT, `src/${f}.js`), 'utf8'), ctx, { filename: `src/${f}.js` });
  let src = fs.readFileSync(path.join(ROOT, 'src/s3/camara_v2.js'), 'utf8'); if (edit) { const o = edit(src); if (o === src) throw new Error('mutation did not change the source'); src = o; }
  vm.runInContext(src, ctx, { filename: 'src/s3/camara_v2.js' }); return { E: ctx.EVO, src };
}
const S = { W: 300, H: 300, baseH: -2, levelH: [-2, 0, 5], maxFine: 2, fitH: [-2, 8] }, P = { terH: 1 }, G = DATA.ot2, G0 = G, Q = DATA.dq3, Q5 = DATA.dq3_5f;
const mk = (E, o) => { const G = o.cfg || G0, k = o.k === undefined ? (o.cfg ? o.cfg.k : 2.35) : o.k, xp = o.xp === undefined ? 100.5 : o.xp, yp = o.yp === undefined ? 200.5 : o.yp, hp = o.hp === undefined ? 5 : o.hp, eyeH = o.eyeH === undefined ? hp + G.H * k : o.eyeH;
  return E.makeCam(S, P, { kind: 'persp', yaw: 0, pitch: 25, zoom: o.zoom || 1, panX: o.panX || 0, panY: o.panY || 0, fitSc: 1, persH: o.h || 438, proj: E.s3.camaraV2, v2: { cfg: G, k, xp, yp, hp, eyeH } }, o.w || 779, o.h || 438); };
function suite(edit) {
  const { E, src } = load(edit), out = [], chk = (name, ok, note) => out.push({ name, ok: !!ok, note });
  // (a)
  let wa = 0, wb = 0; for (const hp of [-6, 0, 5, 11.81]) for (const k of [1, 2.35, 4]) { const c = mk(E, { hp, k }), q = c.frame(100.5, 200.5, hp); wa = Math.max(wa, Math.abs(q[0] - G.CX)); wb = Math.max(wb, Math.abs(q[1] - 257.0)); }
  chk('(a) the feet land on column 389.5 at any floor height and k (<= 1e-9)', wa < 1e-9, `worst ${wa}`);
  chk('(a) the feet land on row 257.0 at any floor height and k (<= 0.1)', wb < 0.1, `worst ${wb}`);
  // (b)
  let rt = 0; for (const [zoom, panX, panY, W, Hh] of [[1, 0, 0, 779, 438], [1.7, 31, -22, 1220, 767], [0.6, -50, 12, 800, 500]]) { const c = mk(E, { hp: 5, zoom, panX, panY, w: W, h: Hh });
    for (const hh of [-2, 0, 5, 7.7]) for (const [x, y] of [[100.5, 200.5], [90, 195], [120, 170], [60, 190], [140, 150]]) { const p = c.p(x, y, hh), u = c.unp(p[0], p[1], hh); rt = Math.max(rt, Math.hypot(u[0] - x, u[1] - y)); } }
  chk('(b) round trip p -> unp <= 1e-9 cells (zoom, pan, three panel sizes)', rt < 1e-9, `worst ${rt}`);
  { const c = mk(E, { hp: 5, w: 1220, h: 767 }), s = Math.min(1220 / 779, 767 / 438), q = c.p(100.5, 200.5, 5); chk('(b) the player on the panel: centre column, row = h/2 + s (257.0 - 219)', Math.abs(q[0] - 610) < 1e-9 && Math.abs(q[1] - (383.5 + s * (257.0 - 219))) < 0.2, `${q}`); }
  // (c)
  { const c = mk(E, { hp: 5 }); const far = c.frame(100.5, 200.5 - 1e9, 3)[1], up = c.frame(100.5, 200.5, 5 - 1e9)[1]; chk('(c) ground lines along y meet at row -91.0 +- 0.5', Math.abs(far + 91.0) < 0.5, `row ${far}`); chk('(c) the verticals (going down) meet at row 4618.5 +- 5', Math.abs(up - 4618.5) < 5, `row ${up}`); }
  // (d)
  { const c = mk(E, { hp: 5 }), a = c.p(100.5, 200.5, 5), b = c.p(101.5, 200.5, 5), wFeet = c.D, dep = c.depth(100.5, 200.5, 5);
    chk('(d) depth of the feet is 0 (depth = D - w, D = w of the feet)', Math.abs(dep) < 1e-9, `${dep}`);
    chk('(d) sc = the pixels of one cell at the player (f s / D)', Math.abs((b[0] - a[0]) - c.sc) < 1e-9, `${b[0] - a[0]} vs ${c.sc}`);
    // a point whose depth w is twice D (found by walking in y) shows one cell at half the size
    let lo = 0, hi = 5000; const wv = (y) => c.D - c.depth(100.5, y, 5); for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (wv(200.5 - m) < 2 * wFeet) lo = m; else hi = m; }
    const y2 = 200.5 - lo, a2 = c.p(100.5, y2, 5), b2 = c.p(101.5, y2, 5); chk('(d) at twice the depth one cell is half as wide (f / w)', Math.abs((b2[0] - a2[0]) - c.sc / 2) < 1e-6, `${b2[0] - a2[0]} vs ${c.sc / 2}`);
    chk('(d) cull: a polygon behind the camera (w < 0.05 D) is culled, one in front is not', c.cull([[100, 200 + 200, 5], [101, 200 + 200, 5], [101, 201 + 200, 5], [100, 201 + 200, 5]]) === true && c.cull([[100, 195, 5], [101, 195, 5], [101, 196, 5], [100, 196, 5]]) === false, ''); }
  // (e)
  { const o = DATA.ot2; chk('(e) data/camara_v2.json key ot2: the table of the go, unchanged', G.frame[0] === 779 && G.frame[1] === 438 && G.CX === 389.5 && G.CY === 219 && G.f === 774.4 && G.P === 40 && G.betaDeg === 9.6 && G.H === 11.7 && G.D === 24.8 && G.Hfijo === 13 && G.k === 2.35, '');
    const b = Q.betaDeg * Math.PI / 180, w0 = 4 * Q.f / 48, a = (270 - 219) * w0 / Q.f, Hc = a * Math.cos(b) + w0 * Math.sin(b), Dc = -a * Math.sin(b) + w0 * Math.cos(b);
    chk('(e) key dq3: f 989.1, P 219, beta 22.02, CX 389.5, CY 219, k 4, s 48, v0 270, provisional', Q && Q.f === 989.1 && Q.P === 219 && Q.betaDeg === 22.02 && Q.CX === 389.5 && Q.CY === 219 && Q.k === 4 && Q.s === 48 && Q.v0 === 270 && Q.provisional === true && /PROVISIONAL, NOT MEASURED/.test(Q.nota), '');
    chk('(e) dq3 H and D come from s = 48, v0 = 270 with the formula of the go (<= 0.001), Hfijo = H', Math.abs(Q.H - Hc / 4) < 0.001 && Math.abs(Q.D - Dc / 4) < 0.001 && Q.Hfijo === Q.H, `${Q.H} ${Hc / 4} ${Q.D} ${Dc / 4}`); }
    { const b5 = Q5.betaDeg * Math.PI / 180, w05 = 4 * Q5.f / 48, a5 = (270 - 219) * w05 / Q5.f, Hc5 = a5 * Math.cos(b5) + w05 * Math.sin(b5), Dc5 = -a5 * Math.sin(b5) + w05 * Math.cos(b5);
      chk('(e) key dq3_5f (go stage3_camara_dq3_5f, ANNOUNCED: new key): f 970.7, P 219, beta 23.99, CX 389.5, CY 219, k 4, s 48, v0 270, H 9.193, D 18.044, provisional, the note says placeholder; ot2 and dq3 untouched', Q5 && Q5.f === 970.7 && Q5.P === 219 && Q5.betaDeg === 23.99 && Q5.CX === 389.5 && Q5.CY === 219 && Q5.k === 4 && Q5.s === 48 && Q5.v0 === 270 && Q5.H === 9.193 && Q5.D === 18.044 && Q5.Hfijo === 9.193 && Q5.provisional === true && /PLACEHOLDER/.test(Q5.nota) && Q.f === 989.1 && Q.betaDeg === 22.02 && Q.H === 8.711 && Q.D === 18.705 && DATA.ot2.f === 774.4, '');
      chk('(e) dq3_5f H and D come from s = 48, v0 = 270 with the formula of the go (<= 0.001), Hfijo = H', Math.abs(Q5.H - Hc5 / 4) < 0.001 && Math.abs(Q5.D - Dc5 / 4) < 0.001, `${Q5.H} ${Hc5 / 4} ${Q5.D} ${Dc5 / 4}`); }
  // (g) DQ3
  { let wr = 0; for (const hp of [-6, 0, 5, 11.81]) { const c = mk(E, { cfg: Q, hp }), q = c.frame(100.5, 200.5, hp); wr = Math.max(wr, Math.abs(q[1] - Q.v0), Math.abs(q[0] - Q.CX)); }
    chk('(g) DQ3: the feet land on (389.5, v0 = 270) at any floor height (<= 0.01 px: H and D are stored rounded to 3 decimals)', wr < 0.01, `worst ${wr}`);
    const c = mk(E, { cfg: Q, hp: 5 }), far = c.frame(100.5, 200.5 - 1e9, 3)[1], up = c.frame(100.5, 200.5, 5 - 1e9)[1];
    chk('(g) DQ3: ground lines meet at row -181 +- 0.5', Math.abs(far + 181) < 0.5, `row ${far}`); chk('(g) DQ3: the verticals meet at row 2665 +- 5', Math.abs(up - 2665) < 5, `row ${up}`);
    let rt = 0; for (const [zoom, panX, panY, W, Hh] of [[1, 0, 0, 779, 438], [1.7, 31, -22, 1220, 767]]) { const cc = mk(E, { cfg: Q, hp: 5, zoom, panX, panY, w: W, h: Hh }); for (const hh of [-2, 0, 5, 7.7]) for (const [x, y] of [[100.5, 200.5], [90, 195], [120, 170], [60, 190]]) { const p = cc.p(x, y, hh), u = cc.unp(p[0], p[1], hh); rt = Math.max(rt, Math.hypot(u[0] - x, u[1] - y)); } }
    chk('(g) DQ3: round trip p -> unp <= 1e-9 cells', rt < 1e-9, `worst ${rt}`); }
  // (g5) DQ3 5F
  { let wr = 0; for (const hp of [-6, 0, 5, 11.81]) { const c = mk(E, { cfg: Q5, hp }), q = c.frame(100.5, 200.5, hp); wr = Math.max(wr, Math.abs(q[1] - Q5.v0), Math.abs(q[0] - Q5.CX)); }
    chk('(g5) DQ3 5F: the feet land on (389.5, v0 = 270) at any floor height (<= 0.01 px: H and D stored with 3 decimals)', wr < 0.01, `worst ${wr}`);
    const c = mk(E, { cfg: Q5, hp: 5 }), far = c.frame(100.5, 200.5 - 1e9, 3)[1], up = c.frame(100.5, 200.5, 5 - 1e9)[1];
    chk('(g5) DQ3 5F: ground lines meet at row -213 +- 0.5', Math.abs(far + 213) < 0.5, `row ${far}`); chk('(g5) DQ3 5F: the verticals meet at row 2400 +- 5', Math.abs(up - 2400) < 5, `row ${up}`);
    let rt = 0; for (const [zoom, panX, panY, W, Hh] of [[1, 0, 0, 779, 438], [1.7, 31, -22, 1220, 767]]) { const cc = mk(E, { cfg: Q5, hp: 5, zoom, panX, panY, w: W, h: Hh }); for (const hh of [-2, 0, 5, 7.7]) for (const [x, y] of [[100.5, 200.5], [90, 195], [120, 170], [60, 190]]) { const p = cc.p(x, y, hh), u = cc.unp(p[0], p[1], hh); rt = Math.max(rt, Math.hypot(u[0] - x, u[1] - y)); } }
    chk('(g5) DQ3 5F: round trip p -> unp <= 1e-9 cells', rt < 1e-9, `worst ${rt}`);
    // the five control points of [R], hero at (0, 0, 0), tolerance 0.01 px
    const cp = mk(E, { cfg: Q5, xp: 0, yp: 0, hp: 0 }); let worst = 0, txt = ''; for (const [x, y, h, px, py] of [[0, 0, 0, 389.5, 270.005], [8, 0, 0, 485.5, 270.005], [0, -40, 0, 389.5, 119.706], [0, 0, 12, 389.5, 133.274], [-12, 8, 0, 231.197, 317.979]]) { const q = cp.frame(x, y, h); worst = Math.max(worst, Math.abs(q[0] - px), Math.abs(q[1] - py)); txt += ` (${q[0].toFixed(3)}, ${q[1].toFixed(3)})`; }
    chk('(g5) DQ3 5F: the five control points of [R] (hero at 0, 0, 0) within 0.01 px', worst <= 0.01, `worst ${worst}:${txt}`); }
  // (h) reference + grid
  { const CR = E.s3.camaraV2, r = 779 / 694, a = CR.refPlace(555, 312), b = CR.refPlace(694, 391), c2 = CR.refPlace(800, 450), c3 = CR.refPlace(640, 360), c4 = CR.refPlace(554, 312), c5 = CR.refPlace(556, 312);
    chk('(h) 555 x 312: top 15 rows removed, pasted top-left on the black 694 x 391 canvas, scaled by 779 / 694, aligned at the bottom', a.crop.y === 15 && a.crop.h === 297 && a.pad && Math.abs(a.pad.h - 391 * r) < 1e-9 && Math.abs(a.pad.y + a.pad.h - 438) < 1e-9 && a.dest.x === 0 && Math.abs(a.dest.y - a.pad.y) < 1e-9 && Math.abs(a.dest.w - 555 * r) < 1e-9 && Math.abs(a.dest.h - 297 * r) < 1e-9, JSON.stringify(a));
    chk('(h) 694 x 391: no crop, scaled by 779 / 694, aligned at the bottom', !b.pad && b.crop.y === 0 && b.crop.h === 391 && Math.abs(b.dest.w - 779) < 1e-9 && Math.abs(b.dest.y + b.dest.h - 438) < 1e-9, JSON.stringify(b));
    chk('(h) another width (800 x 450): scaled by 779 / width, aligned at the bottom, no crop', !c2.pad && Math.abs(c2.dest.h - 450 * 779 / 800) < 1e-9 && Math.abs(c2.dest.y + c2.dest.h - 438) < 1e-9, JSON.stringify(c2));
    chk('(h) 640 x 360 (and 554 / 556 wide): NOT cropped, scaled by 779 / width, aligned at the bottom', [[c3, 640, 360], [c4, 554, 312], [c5, 556, 312]].every(([q, w, h]) => !q.pad && q.crop.y === 0 && q.crop.h === h && Math.abs(q.dest.w - 779) < 1e-9 && Math.abs(q.dest.h - h * 779 / w) < 1e-9 && Math.abs(q.dest.y + q.dest.h - 438) < 1e-9), JSON.stringify(c3));
    const gc = mk(E, { cfg: Q, hp: 5, w: 1220, h: 767, zoom: 1.3, panX: 20, panY: -10 }), segs = CR.gridSegments(gc); let off = 0, bad = 0;
    for (const sg of segs) for (const q of sg) { const u = gc.unp(q[0], q[1], 5), dx = Math.abs(u[0] / 4 - Math.round(u[0] / 4)), dy = Math.abs(u[1] / 4 - Math.round(u[1] / 4)); off = Math.max(off, Math.min(dx, dy) * 4); if (!isFinite(q[0]) || !isFinite(q[1])) bad++; }
    chk('(h) grid: ' + segs.length + ' segments, every end point lies on a line x = 4 i or y = 4 j at the floor height of the player (<= 1e-6 cells)', segs.length > 10 && off < 1e-6 && !bad, `off ${off}`);
    // every grid point is in front of the camera (w >= 0.05 D): the cut works
    let wmin = 1e9; for (const sg of segs) for (const q of sg) { const u = gc.unp(q[0], q[1], 5); wmin = Math.min(wmin, gc.D - gc.depth(u[0], u[1], 5)); } chk('(h) grid: no point with w < 0.05 D', wmin >= 0.05 * gc.D - 1e-6, `w min ${wmin} vs ${0.05 * gc.D}`); }
  // (f)
  const code = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, ''); chk('(f) camara_v2.js uses no xf / lamCam / vista / makePersp', !/E0\.xf|lamCam|\.vista|makePersp|1 - k/.test(code), '');
  return out;
}
const base = suite(), bad = base.filter((c) => !c.ok); for (const c of base) console.log((c.ok ? 'PASS ' : 'FAIL ') + c.name + (c.ok ? '' : '  ' + c.note));
const MUT = [['the tilt sign flipped', (s) => s.replace('const beta = g.betaDeg * Math.PI / 180', 'const beta = -g.betaDeg * Math.PI / 180')],
  ['no division by w (px = CX + f rx)', (s) => s.replace('g.CX + g.f * rx / ww', 'g.CX + g.f * rx / 24')],
  ['D not multiplied by k', (s) => s.replace('Dk = g.D * k', 'Dk = g.D')],
  ['the camera height without H', (s) => s.replace('{ xp, yp, hp, eyeH } = v2', '{ xp, yp, hp } = v2, eyeH = hp')],
  ['the zoom ignored in the inverse', (s) => s.replace('(X - ox) / (zoom * s)', '(X - ox) / s')],
  ['the reference is not cropped (15 rows kept)', (s) => s.replace('C.REF_CROP_ROWS = 15', 'C.REF_CROP_ROWS = 0')],
  ['every width under 694 is cropped (the reviewed fault)', (s) => s.replace('if (w0 === C.REF_CROP_W) {', 'if (w0 < C.REF_FULL[0]) {')],
  ['the reference aligned at the top', (s) => s.replace('const r = FW / w0; return { crop: { x: 0, y: 0, w: w0, h: h0 }, pad: null, dest: { x: 0, y: FH - h0 * r,', 'const r = FW / w0; return { crop: { x: 0, y: 0, w: w0, h: h0 }, pad: null, dest: { x: 0, y: 0,')],
  ['the grid is not cut at w < 0.05 D', (s) => s.replace('const lim = C.NEAR * cam.D', 'const lim = -1e9')]];
let mfail = 0; for (const [name, ed] of MUT) { let r; try { r = suite(ed); } catch (e) { r = [{ ok: false }]; } const red = r.filter((c) => !c.ok).length; console.log((red ? 'RED   ' : 'NOT RED ') + 'mutation: ' + name + ' (' + red + ' checks fail)'); if (!red) mfail++; }
console.log(`${base.length - bad.length} passed, ${bad.length} failed; mutations: ${MUT.length - mfail} of ${MUT.length} caught`);
process.exit(bad.length || mfail ? 1 : 0);
