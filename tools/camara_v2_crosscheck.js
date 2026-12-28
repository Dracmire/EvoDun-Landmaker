/* STAGE 3 · CAMERA v2: the cross-check file of the go (section 6): 20 points (x, y, h) of the maqueta (cells) and their (px, py) in the 779 x 438 frame for two positions of the player at different heights, with the values used. [R] recomputes them apart.
   The formulas are the ones of the go (forward: rx = x - xp, ry = h - (hp + H k), rz = (yp - y) + D k, w = -ry sin(beta) + rz cos(beta), px = CX + f rx / w, py = P - f (ry cos(beta) + rz sin(beta)) / w), taken from src/s3/camara_v2.js.
   Deterministic (mulberry32, seed 11). node tools/camara_v2_crosscheck.js [out.json] */
const fs = require('fs'), path = require('path'), vm = require('vm');
const OUT = process.argv[2] || path.join(__dirname, '../docs/crystallizers/03-stage/camara_v2/control_cruzado.json'), G = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/camara_v2.json'), 'utf8')).ot2;
const MODS = ['png', 'fields', 'shape', 'tech', 'rooms', 'roomtypes', 's3/ns', 's3/shape', 's3/rooms', 's3/roomtypes', 's3/pocket', 'pocket', 'render', 's3/camera', 's3/camara_v2'];
const ctx = { console, Math, Float32Array, Float64Array, Int32Array, Uint8Array, Uint16Array, Uint32Array, Int8Array, Map, Set, JSON, Object, Array }; ctx.window = ctx; vm.createContext(ctx);
for (const f of MODS) vm.runInContext(fs.readFileSync(path.join(__dirname, `../src/${f}.js`), 'utf8'), ctx, { filename: f });
const E = ctx.EVO, S = { W: 300, H: 300, baseH: -2, levelH: [-2, 0, 5], maxFine: 2, fitH: [-2, 8] }, P = { terH: 1 };
const rnd = (s) => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, R = rnd(11), r3 = (v) => Math.round(v * 1000) / 1000, r6 = (v) => Math.round(v * 1e6) / 1e6;
const k = 2.35, pts = []; for (let i = 0; i < 20; i++) pts.push({ x: r3(60 + R() * 80), y: r3(150 + R() * 70), h: r3(R() * 12) });
const players = [{ xp: 100.5, yp: 200.5, hp: 0 }, { xp: 70.5, yp: 185.5, hp: 5 }];
const res = players.map((pl) => { const eyeH = pl.hp + G.H * k, cam = E.makeCam(S, P, { kind: 'persp', yaw: 0, pitch: 25, zoom: 1, panX: 0, panY: 0, fitSc: 1, persH: 438, proj: E.s3.camaraV2, v2: { cfg: G, k, xp: pl.xp, yp: pl.yp, hp: pl.hp, eyeH } }, 779, 438);
  return { player: pl, eyeH, feet: cam.frame(pl.xp, pl.yp, pl.hp).slice(0, 2).map(r6), points: pts.map((q) => { const f = cam.frame(q.x, q.y, q.h), u = cam.unp(cam.p(q.x, q.y, q.h)[0], cam.p(q.x, q.y, q.h)[1], q.h); return { x: q.x, y: q.y, h: q.h, px: r6(f[0]), py: r6(f[1]), w: r6(f[2]), inverse_err: Math.hypot(u[0] - q.x, u[1] - q.y) }; }) }; });
const doc = { what: 'camera v2 cross-check (tools/camara_v2_crosscheck.js, go stage3_camara_v2 section 6)', values: Object.assign({ k, rise: true, eyeH: 'hp + H k' }, G), frame: '779 x 438, px to the right, py down', note: 'x, y, h in cells (y grows toward the camera); the player (xp, yp, hp) with hp = the floor under its feet', players: res };
fs.mkdirSync(path.dirname(OUT), { recursive: true }); fs.writeFileSync(OUT, JSON.stringify(doc, null, 1));
console.log('wrote', OUT); for (const r of res) console.log('player', JSON.stringify(r.player), 'feet', r.feet, 'worst inverse', Math.max(...r.points.map((p) => p.inverse_err)));
