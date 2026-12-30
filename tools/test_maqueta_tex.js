/* STAGE 3 · MAQUETA 5F · HD-2D TEXTURE AND SPRITE (go "Y10 en HD-2D sin efectos", step 2; src/s3/maqueta_tex.js, the options `o.tex` / `o.sprite` of M.paint, `X.tex` of M.render): the part of the test that needs no page.
   (a) OFF = main: with the new options absent the polygon list is the sha256 of the painter of before (the same pinned values as tools/test_maqueta_tipos.js (d): tags carry no new key);
   (b) with `o.tex` every polygon keeps its geometry (all coordinates equal) and every polygon of a face has a face type `tx` (floor / wallFace / wallTop / shaft / cap): the colours differ only by the checker (the checker is off);
   (c) the images: size P x P, the grain within +- 9 % outside the joints, mean about 1; the joints (x 0.8) and the lit edges (x 1.2) where the table says (floor: row 0 and column 0; wall face: courses of 2 cells, vertical joints alternated, the top row of each course lit; shaft: a joint every 2 cells); an own image is read as gray, resampled and divided by its mean;
   (d) the texture goes on from one cell to the next: the texels of two neighbouring cell tops, and of two bands of one face, get the same colours as the texels of ONE polygon over both (the colour depends only on the world coordinates);
   (e) the texels of a polygon lie in its bounding box (+- one texel) and a texel is a square of the face in the world (4 / P cells a side);
   (f) the sprite: 16 x 16 texels, 1 tile (4 cells) high, the bottom centre is the player's point (within 1 px on the camera v2 with the DQ3 values), its screen height is the 48 px of the placeholder +- 1 px, it is painted after the floor of its row and BEFORE a pillar that stands in front of it in the same row, and after everything behind it.
   MUTATIONS (each must turn a check red): the checker kept in the texture mode, the texel grid shifted by one texel (the texture no longer follows the world coordinates), the texels not clipped, the sprite not ordered against the pillar in front of it, the shaft joint missing (all by editing the source in memory).
     NODE_PATH=$(npm root -g) node tools/test_maqueta_tex.js    (EVO_ROOT=<dir> loads the sources of another checkout) */
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');
const HERE = path.join(__dirname, '..'), ROOT = process.env.EVO_ROOT || HERE;
const MODS = ['png', 'fields', 'shape', 'tech', 'rooms', 'roomtypes', 's3/ns', 's3/shape', 's3/rooms', 's3/roomtypes', 's3/pocket', 'pocket', 'render', 's3/camera', 's3/lamcam', 's3/camara_v2', 's3/maqueta', 's3/maqueta_tex', 's5/ns', 's5/xform', 's5/scene', 's5/paint', 's5/maqueta', 's5/maqueta_capas'];
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const PINNED = JSON.parse(fs.readFileSync(path.join(HERE, 'tools/data/maqueta_tipos_pinned.json'), 'utf8'));
function load(edit) {
  const ctx = { console, Math, Float32Array, Float64Array, Int32Array, Uint8Array, Uint16Array, Uint32Array, Int8Array, Map, Set, JSON, Object, Array, performance: { now: () => Date.now() }, Buffer, atob, btoa, TextDecoder, TextEncoder, DecompressionStream: global.DecompressionStream, CompressionStream: global.CompressionStream, Blob, Response, ReadableStream, setTimeout, Promise, Number, String, Date, Error, Symbol, RegExp, Uint8ClampedArray, ArrayBuffer, DataView, parseFloat, parseInt, isNaN, isFinite }; ctx.window = ctx; vm.createContext(ctx);
  for (const f of MODS) { let src = fs.readFileSync(path.join(ROOT, `src/${f}.js`), 'utf8'); if (edit && edit[f]) { const o = edit[f](src); if (o === src) throw new Error('mutation did not change ' + f); src = o; } vm.runInContext(src, ctx, { filename: `src/${f}.js` }); }
  return ctx.EVO;
}
const mkModel = async (E) => { const MQ = E.s5.maqueta, M = E.s3.maqueta, pack = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/proto_maqueta_5f.json'), 'utf8')), etq = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/proto_maqueta_5f_etiquetas.json'), 'utf8')); const d = await MQ.load(pack), et = await MQ.capas.loadLabels(etq, d); return M.prepare(d, et); };
/* a recording 2D context: every fill is { fillStyle, path } */
const rec = () => { const ctx = { fills: [], cur: [], fillStyle: '', beginPath() { this.cur = []; }, moveTo(x, y) { this.cur.push([x, y]); }, lineTo(x, y) { this.cur.push([x, y]); }, closePath() {}, fill() { this.fills.push({ c: this.fillStyle, p: this.cur.slice() }); }, save() { this.nclip = (this.nclip || 0); }, clip() { this.nclip = (this.nclip || 0) + 1; }, restore() {} }; return ctx; };

async function suite(edit) {
  const E = load(edit), M = E.s3.maqueta, T = E.s3.maquetaTex, model = await mkModel(E), res = [], ok = (name, c, extra) => res.push({ name, ok: !!c, extra });
  const XC = 90.5, NOCULL = { w: 1e6, h: 1e6 }, CUL = { w: 1280, h: 800 };
  const fake = { pivot: [XC, 100, 0], D: 100, depth: () => 0, p: (x, y) => [x, y] };
  const obl = { pivot: [XC, 100, 0], D: 400, depth: (x, y, z) => 0.3 * (y - 100) + 0.05 * z, p: (x, y, z) => [6 * (x - XC) + 600, 6 * y * 0.8 - 6 * z * 0.9] };
  const list = (cam, o) => { const L = []; M.paint(model, cam, Object.assign({}, NOCULL, o), (pts, rgb, tag) => L.push({ pts, rgb, tag })); return L; };
  const planSha = (cam, o) => sha(JSON.stringify(list(cam, o)));
  // (a)
  ok('(a) off = main: the polygon list with the new options absent is the pinned sha256 of main (fake and oblique cameras)', planSha(fake, {}) === PINNED.off_fake && planSha(obl, CUL) === PINNED.off_oblique, `${planSha(fake, {})} ${PINNED.off_fake}`);
  // (b)
  const L0 = list(fake, { rails: true, tint: true }), L1 = list(fake, { rails: true, tint: true, tex: true });
  let geo = L0.length === L1.length, dcol = 0, notx = 0; const byTx = {};
  if (geo) for (let n = 0; n < L0.length; n++) { if (JSON.stringify(L0[n].pts) !== JSON.stringify(L1[n].pts) || L0[n].tag.k !== L1[n].tag.k) { geo = false; break; } if (JSON.stringify(L0[n].rgb) !== JSON.stringify(L1[n].rgb)) dcol++; const tx = L1[n].tag.tx; if (!T.FACES.includes(tx)) notx++; else byTx[tx] = (byTx[tx] || 0) + 1; }
  ok(`(b) with o.tex the polygon list has the same ${L0.length} polygons, every coordinate and kind equal`, geo, `${L0.length} ${L1.length}`);
  ok(`(b) every polygon has a face type (${JSON.stringify(byTx)}), five types all present`, notx === 0 && T.FACES.every((f) => byTx[f] > 0), `${notx}`);
  ok(`(b) only the cells of odd (x + y) change colour with the checker off (${dcol} polygons), the faces and pillars do not`, dcol > 0 && L1.every((q, n) => q.tag.k !== 'top' ? JSON.stringify(q.rgb) === JSON.stringify(L0[n].rgb) : true), `${dcol}`);
  // (c)
  for (const P of [8, 16]) {
    const fl = T.make('floor', P), wf = T.make('wallFace', P), sh = T.make('shaft', P), wt = T.make('wallTop', P); let mx = 0, mean = 0;
    for (const im of [wt]) for (const v of im) { mx = Math.max(mx, Math.abs(v - 1)); mean += v; } mean /= P * P;
    ok(`(c) P ${P}: the wall top is pure grain, within +- 9 % and the mean about 1`, mx <= 0.09 + 1e-6 && Math.abs(mean - 1) < 0.03, `max ${mx} mean ${mean}`);
    let jr = true, jc = true, inner = true; for (let r = 0; r < P; r++) for (let c = 0; c < P; c++) { const v = fl[r * P + c], edge = r === 0 || c === 0; if (edge && !(v >= T.JOINT * 0.91 - 1e-6 && v <= T.JOINT * 1.09 + 1e-6)) jr = false; if (!edge && Math.abs(v - 1) > 0.09 + 1e-6) inner = false; }
    ok(`(c) P ${P}: the floor has a 1 texel joint (x 0.8) on row 0 and column 0 only`, jr && inner);
    const half = P >> 1; let wok = true; for (let r = 0; r < P; r++) for (let c = 0; c < P; c++) { const joint = c === (r < half ? 0 : half), lit = r % half === 0; let e = 1; if (joint) e *= T.JOINT; if (lit) e *= T.LIGHT; const v = wf[r * P + c]; if (v < e * 0.91 - 1e-6 || v > e * 1.09 + 1e-6) wok = false; }
    ok(`(c) P ${P}: the wall face has courses of 2 cells (${half} texels), the vertical joint at column 0 in the upper course and ${half} in the lower, the top row of each course lit`, wok);
    let sok = true; for (let r = 0; r < P; r++) for (let c = 0; c < P; c++) { const e = r % half === half - 1 ? T.JOINT : 1, v = sh[r * P + c]; if (v < e * 0.91 - 1e-6 || v > e * 1.09 + 1e-6) sok = false; }
    ok(`(c) P ${P}: the shaft has a horizontal joint every 2 cells`, sok);
  }
  { const rgba = new Uint8Array(4 * 4 * 4); for (let i = 0; i < 16; i++) { rgba[i * 4] = rgba[i * 4 + 1] = rgba[i * 4 + 2] = 40 + i * 10; rgba[i * 4 + 3] = 255; } const m = T.fromGray(rgba, 4, 4, 8); let s = 0; for (const v of m) s += v;
    ok('(c) an own image: read as gray, resampled to P x P (64 values) and divided by its mean (mean 1, the order of the gray kept)', m.length === 64 && Math.abs(s / 64 - 1) < 1e-6 && m[0] < m[63]); }
  // (d) continuity: colours by world texel index
  const aff = { p: (x, y, z) => [16 * x, 16 * y - 16 * z] };
  const texels = (pts, tag, rgb, P) => { const ctx = rec(), tex = T.set(P, null); T.drawFace(ctx, aff, pts, rgb, tag, tex); return ctx; };
  const keyOf = (ctx) => { const m = new Map(); for (const f of ctx.fills) { const x = (f.p[0][0] + f.p[2][0]) / 2, y = (f.p[0][1] + f.p[2][1]) / 2; m.set(Math.round(x * 100) + ',' + Math.round(y * 100), f.c); } return m; };
  { const P = 16, A = texels([[10, 20, 3], [11, 20, 3], [11, 21, 3], [10, 21, 3]], { k: 'top', tx: 'floor' }, [200, 180, 140], P), B = texels([[11, 20, 3], [12, 20, 3], [12, 21, 3], [11, 21, 3]], { k: 'top', tx: 'floor' }, [200, 180, 140], P), W = texels([[10, 20, 3], [12, 20, 3], [12, 21, 3], [10, 21, 3]], { k: 'top', tx: 'floor' }, [200, 180, 140], P);
    const a = keyOf(A), b = keyOf(B), w = keyOf(W); let same = a.size + b.size === w.size; for (const [k, c] of [...a, ...b]) if (w.get(k) !== c) same = false;
    ok(`(d) floor: two neighbouring cell tops (${a.size} + ${b.size} texels) get the colours of ONE polygon over both (${w.size} texels)`, same); }
  { const P = 16, s = (h1, h2) => [[10, 30, h1], [12, 30, h1], [12, 30, h2], [10, 30, h2]], A = texels(s(8, 7), { k: 'south', tx: 'wallFace' }, [150, 130, 110], P), B = texels(s(7, 6.5), { k: 'south', tx: 'wallFace' }, [150, 130, 110], P), W = texels(s(8, 6.5), { k: 'south', tx: 'wallFace' }, [150, 130, 110], P);
    const a = keyOf(A), b = keyOf(B), w = keyOf(W); let n = 0, bad = 0; for (const [k, c] of [...a, ...b]) { if (w.has(k)) { n++; if (w.get(k) !== c) bad++; } }
    ok(`(d) wall face: two bands (heights 8-7 and 7-6.5) get the colours of ONE band 8-6.5 on the texels they share (${n} texels, ${bad} different)`, n > 20 && bad === 0, `${n} ${bad}`); }
  // (e)
  { const P = 16, s = 4 / P, pts = [[10.3, 20.2, 3], [11.6, 20.2, 3], [11.6, 21.45, 3], [10.3, 21.45, 3]], ctx = texels(pts, { k: 'top', tx: 'floor' }, [200, 180, 140], P); let inb = true, sq = true;
    for (const f of ctx.fills) { const xs = f.p.map((q) => q[0] / 16), ys = f.p.map((q) => q[1] / 16 + 3); if (Math.min(...xs) < 10.3 - s - 1e-6 || Math.max(...xs) > 11.6 + s + 1e-6 || Math.min(...ys) < 20.2 - s - 1e-6 || Math.max(...ys) > 21.45 + s + 1e-6) inb = false; if (Math.abs(Math.max(...xs) - Math.min(...xs) - s) > 1e-6 || Math.abs(Math.max(...ys) - Math.min(...ys) - s) > 1e-6) sq = false; }
    ok(`(e) a polygon that is not on the texel grid: ${ctx.fills.length} texels inside its box +- one texel, each a square of ${s} cells a side, clipped (${ctx.nclip || 0} clip)`, inb && sq && ctx.nclip === 1, `${ctx.nclip}`);
    const al = texels([[10, 20, 3], [12, 20, 3], [12, 21, 3], [10, 21, 3]], { k: 'top', tx: 'floor' }, [200, 180, 140], P); ok(`(e) a polygon on the texel grid needs no clip (${al.fills.length} texels for 2 cells = 2 x 16 x ... = ${2 * 16})`, !al.nclip && al.fills.length === 32, `${al.nclip} ${al.fills.length}`); }
  // (f) the sprite on the camera v2 with the DQ3 values
  { const G = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/camara_v2.json'), 'utf8')).dq3, S = { W: 300, H: 300, baseH: -2, levelH: [-2, 0, 5], maxFine: 2, fitH: [-2, 8] }, xp = 100.5, yp = 200.5, hp = 5, k = 4;
    const cam = E.makeCam(S, { terH: 1 }, { kind: 'persp', yaw: 0, pitch: 25, zoom: 1, panX: 0, panY: 0, fitSc: 1, persH: 438, proj: E.s3.camaraV2, v2: { cfg: G, k, xp, yp, hp, eyeH: hp + G.H * k } }, 779, 438);
    const up = T.upOf(cam), Q = T.spriteQuads({ x: xp, y: yp, h: hp }, up), fr = cam.frame(xp, yp, hp), cnt = Q.length;
    ok(`(f) the sprite: ${T.SPRITE_ROWS.length} rows of ${T.SPRITE_ROWS[0].length}, ${cnt} painted texels, 0.25 cell a texel`, T.SPRITE_ROWS.length === 16 && T.SPRITE_ROWS.every((r) => r.length === 16) && cnt > 80 && cnt < 200);
    let ymin = Infinity, ymax = -Infinity, xmin = Infinity, xmax = -Infinity; for (const q of Q) for (const p of q.pts) { const f = cam.frame(p[0], p[1], p[2]); ymin = Math.min(ymin, f[1]); ymax = Math.max(ymax, f[1]); xmin = Math.min(xmin, f[0]); xmax = Math.max(xmax, f[0]); }
    const offc = T.SPRITE_ROWS.map((r, j) => { const f = r.search(/[^.]/), l = r.length - 1 - [...r].reverse().findIndex((c) => c !== '.'); return f + l === r.length - 1 ? null : j; }).filter((j) => j !== null);
    ok(`(f) every row of the figure is centred on the player's point (leftmost + rightmost ink column = 15, the vertical line through the feet)${offc.length ? ': off-centre rows ' + offc : ''}`, offc.length === 0);
    const rowsInk = T.SPRITE_ROWS.map((r) => /[^.]/.test(r)); ok('(f) the figure fills the 16 rows (ink in the first and the last row), so it is 1 tile high', rowsInk.every(Boolean));
    const feet = cam.frame(xp, yp, hp);
    ok(`(f) the feet: the bottom of the sprite is the player's point to within 1 px on the camera v2 (bottom row at frame y ${ymax.toFixed(3)}, the player at ${feet[1].toFixed(3)}; bottom-centre vertex at column ${(cam.frame(xp + 0, yp, hp)[0]).toFixed(3)})`, Math.abs(ymax - feet[1]) < 1 && Math.abs((Math.min(...Q.flatMap((q) => q.pts.map((pt) => pt[0]))) + Math.max(...Q.flatMap((q) => q.pts.map((pt) => pt[0])))) / 2 - xp) < 1e-9);   // the middle of the ink in x is the player's x (the legs are centred, so no texel has a vertex exactly at the feet: the old check looked for one)
    ok(`(f) the height of the full 16 x 16 square on the frame is ${(ymax - ymin).toFixed(2)} px (48 +- 1: the placeholder s = 48 of the DQ3 values)`, Math.abs(ymax - ymin - 48) < 1, `${ymax - ymin}`);
    // the painter order: the sprite right after the floor of its row, before a pillar of the same row in front
    const p = model.pillars.find((q) => Math.ceil(q.cy + q.hw - 1e-9) - 1 >= 0); const fy = p.cy + p.hw, y = fy - 0.2, row = Math.floor(y);
    const Lst = []; M.paint(model, fake, { w: 1e6, h: 1e6, tex: true, sprite: { x: p.cx, y, h: 0 } }, (pts, rgb, tag) => Lst.push(tag)); const iS = Lst.findIndex((t) => t.k === 'sprite'), iP = Lst.findIndex((t) => t.i === p.id && /shaft|cap/.test(t.k)), iF = Lst.findIndex((t) => t.k === 'top' && t.i === row * model.W + Math.floor(p.cx));
    ok(`(f) the order: sprite (index ${iS}) after the floor top of the cell under its feet (${iF}) and BEFORE the pillar in front of it in the same row (${iP})`, iS > iF && iS < iP && iF >= 0, `${iS} ${iF} ${iP}`);
    const Lb = []; M.paint(model, fake, { w: 1e6, h: 1e6, tex: true, sprite: { x: p.cx, y: p.cy - p.hw - 1.5, h: 0 } }, (pts, rgb, tag) => Lb.push(tag)); const jS = Lb.findIndex((t) => t.k === 'sprite'), jP = Lb.findIndex((t) => t.i === p.id && /shaft|cap/.test(t.k));
    ok(`(f) the order: a sprite behind the pillar (its feet north of it) is painted BEFORE the pillar (${jS} < ${jP}); the sprite polygons are contiguous`, jS < jP && Lb.filter((t) => t.k === 'sprite').length === cnt); }
  return res;
}
(async () => {
  const base = await suite(), bad = base.filter((c) => !c.ok); for (const c of base) console.log((c.ok ? 'PASS ' : 'FAIL ') + c.name + (c.ok ? '' : '  ' + (c.extra || '')));
  const MUT = [['the checker kept in the texture mode', { 's3/maqueta': (s) => s.replace("CHK = (x, y) => (o.tex ? 1 :", "CHK = (x, y) => (false ? 1 :") }],
    ['the texel grid shifted by one texel', { 's3/maqueta_tex': (s) => s.replace("const ia0 = Math.floor(amin / s + EPS)", "const ia0 = Math.floor(amin / s + EPS) + 1") }],
    ['the texels not clipped', { 's3/maqueta_tex': (s) => s.replace("if (!aligned) { ctx.save();", "if (false) { ctx.save();").replace("if (!aligned) ctx.restore();", "") }],
    ['the sprite keyed by row only', { 's3/maqueta': (s) => s.replace("key = Math.min(key, keys[n] - 1e-4);", "") }],
    ['the shaft joint missing', { 's3/maqueta_tex': (s) => s.replace("if (r % half === half - 1) v *= T.JOINT;", "") }]];
  let mfail = 0; for (const [name, ed] of MUT) { let r; try { r = await suite(ed); } catch (e) { r = [{ ok: false }]; } const red = r.filter((c) => !c.ok).length; console.log((red ? 'RED   ' : 'NOT RED ') + 'mutation: ' + name + ' (' + red + ' checks fail)'); if (!red) mfail++; }
  console.log(`${base.length - bad.length} passed, ${bad.length} failed; mutations: ${MUT.length - mfail} of ${MUT.length} caught`); process.exit(bad.length || mfail ? 1 : 0);
})();
