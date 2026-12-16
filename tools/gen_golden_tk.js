/* GOLDEN OF TK (tools/fugas/coord_tk.py; go stage3_ajuste_T_por_sala): the screen position of 100 + 200 points under ortho(phi) o T_k for several (sigma, theta), computed by E.xf (src/xf.js, the composed camera over the ORTHO camera of pitch 25,
   the same construction as test_xf.js (c)). The Python class TK has to reproduce them to 1e-9 px (python3 tools/fugas/coord_tk.py --check). The file is regenerated bit for bit by this script (--check compares).
     NODE_PATH=$(npm root -g) node tools/gen_golden_tk.js [--check] */
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..'), OUT = path.join(__dirname, 'data/golden_tk.json');
const GOLDEN = JSON.parse(fs.readFileSync(path.join(__dirname, 'data/golden_tlam.json'), 'utf8'));
const MODS = ['png', 'fields', 'shape', 'tech', 'rooms', 'roomtypes', 's3/ns', 's3/shape', 's3/rooms', 's3/roomtypes', 's3/pocket', 'pocket', 'render', 'xf'];
global.window = global; for (const f of MODS) vm.runInThisContext(fs.readFileSync(path.join(ROOT, `src/${f}.js`), 'utf8'), { filename: `src/${f}.js` });
const E = window.EVO, RAD = Math.PI / 180, S = { W: 300, H: 300, baseH: -2, levelH: [-2, 0, 5], maxFine: 2, fitH: [-2, 8] }, P = { terH: 1 };
const [PW, PH] = GOLDEN.params.panel, K = GOLDEN.params.K, PIV = [100, 200, 5], PHI = GOLDEN.params.pitch, DT = GOLDEN.params.D_tiles;
let seed = 5; const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
const pts = GOLDEN.points.map((q) => q.slice()); for (let i = 0; i < 200; i++) pts.push([(rnd() - 0.5) * 80, (rnd() - 0.5) * 80, (rnd() - 0.5) * 14]);   // (xr, gr, h): gr = ground distance AWAY from the viewer (u = -gr)
const PARAMS = [[1, 25], [0.8, 12], [1.3, 25], [1, 0], [0.5, 40], [2, 30], [1.5, 60], [-0.7, 25], [1, 90]];
const out = { note: 'screen (x, y) in px of ortho(pitch) o T_k by E.xf; points (xr, gr, h) of the pivot frame, u = -gr', panel: [PW, PH], K, pitch: PHI, D_tiles: DT, D_REF: E.xf.D_REF, tilesPerH: GOLDEN.params.tilesPerH, points: pts, cases: [] };
for (const [sg, thd] of PARAMS) {
  const v = { kind: 'ortho', yaw: 0, pitch: PHI, zoom: 1, fitSc: K, panX: 0, panY: 0 }, c0 = E.makeCam(S, P, v, PW, PH), pf = c0.panFor(PIV[0], PIV[1], PIV[2]); v.panX = pf[0]; v.panY = pf[1];
  const cc = E.makeCam(S, P, Object.assign({}, v, { proj: E.xf.cam, xf: { p: sg / (E.xf.D_REF * GOLDEN.params.tilesPerH), theta: thd * RAD, ref: PIV, base: 'identity', D: DT } }), PW, PH), T = cc.xf, uv = [];
  for (const [xr, gr, h] of pts) { const V = [xr, -gr, h]; if (1 - (T.k[1] * V[1] + T.k[2] * V[2]) < 0.15) { uv.push(null); continue; } const q = cc.p(PIV[0] + xr, PIV[1] - gr, PIV[2] + h); uv.push([q[0], q[1]]); }
  out.cases.push({ sigma: sg, theta: thd, uv });
}
const text = JSON.stringify(out) + '\n';
if (process.argv.includes('--check')) { const cur = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : ''; console.log(cur === text ? 'golden_tk.json: identical' : 'golden_tk.json: DIFFERS'); process.exit(cur === text ? 0 : 1); }
fs.writeFileSync(OUT, text); console.log('wrote', OUT, out.cases.map((c) => c.uv.filter(Boolean).length).join(','));
