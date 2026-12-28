/* STAGE 3 · CAMERA v2 (E.s3.camaraV2, src/s3/camara_v2.js; go stage3_camara_v2 section 5): tests of the CODE, none judges how it looks.
   (a) the player's feet land on (389.5, 257.0) of the 779 x 438 frame at ANY floor height and any k (camera height = floor + H k);
   (b) round trip p -> unp on floors of known height <= 1e-9 cells (also through the panel with a zoom and a pan), and the player's pixel on the panel is the centre of the panel + s (257.0 - 219);
   (c) the vanishing lines: parallel ground lines (along y) meet at row -91.0 +- 0.5 and the verticals at row 4618.5 +- 5 (rows of the frame);
   (d) the size follows f / w: the pixels of one cell at the player (sc) and at twice the depth (half), depth = D - w, D = w of the feet; the cull of a polygon at w < 0.05 D;
   (e) the data file data/camara_v2.json has the table of the go (and the key dq3 is absent);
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
const S = { W: 300, H: 300, baseH: -2, levelH: [-2, 0, 5], maxFine: 2, fitH: [-2, 8] }, P = { terH: 1 }, G = DATA.ot2;
const mk = (E, o) => { const k = o.k === undefined ? 2.35 : o.k, xp = o.xp === undefined ? 100.5 : o.xp, yp = o.yp === undefined ? 200.5 : o.yp, hp = o.hp === undefined ? 5 : o.hp, eyeH = o.eyeH === undefined ? hp + G.H * k : o.eyeH;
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
  chk('(e) data/camara_v2.json: the table of the go, no dq3 yet', G.frame[0] === 779 && G.frame[1] === 438 && G.CX === 389.5 && G.CY === 219 && G.f === 774.4 && G.P === 40 && G.betaDeg === 9.6 && G.H === 11.7 && G.D === 24.8 && G.Hfijo === 13 && G.k === 2.35 && DATA.dq3 === undefined, '');
  // (f)
  const code = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, ''); chk('(f) camara_v2.js uses no xf / lamCam / vista / makePersp', !/E0\.xf|lamCam|\.vista|makePersp|1 - k/.test(code), '');
  return out;
}
const base = suite(), bad = base.filter((c) => !c.ok); for (const c of base) console.log((c.ok ? 'PASS ' : 'FAIL ') + c.name + (c.ok ? '' : '  ' + c.note));
const MUT = [['the tilt sign flipped', (s) => s.replace('const beta = g.betaDeg * Math.PI / 180', 'const beta = -g.betaDeg * Math.PI / 180')],
  ['no division by w (px = CX + f rx)', (s) => s.replace('g.CX + g.f * rx / ww', 'g.CX + g.f * rx / 24')],
  ['D not multiplied by k', (s) => s.replace('Dk = g.D * k', 'Dk = g.D')],
  ['the camera height without H', (s) => s.replace('{ xp, yp, hp, eyeH } = v2', '{ xp, yp, hp } = v2, eyeH = hp')],
  ['the zoom ignored in the inverse', (s) => s.replace('(X - ox) / (zoom * s)', '(X - ox) / s')]];
let mfail = 0; for (const [name, ed] of MUT) { let r; try { r = suite(ed); } catch (e) { r = [{ ok: false }]; } const red = r.filter((c) => !c.ok).length; console.log((red ? 'RED   ' : 'NOT RED ') + 'mutation: ' + name + ' (' + red + ' checks fail)'); if (!red) mfail++; }
console.log(`${base.length - bad.length} passed, ${bad.length} failed; mutations: ${MUT.length - mfail} of ${MUT.length} caught`);
process.exit(bad.length || mfail ? 1 : 0);
