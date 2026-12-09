/* STAGE 5 (mode 7), P5 "visible depth": the NAMED MUTATIONS of the checks of tools/maqueta_depth_checks.js. Each one breaks the SOURCE (a text patch of src/s5/depth.js or src/s5/maqueta_depth.js, applied in memory by `setup({ patch })`, nothing is written) and the check named
   must turn RED; the baseline (no patch) must be green. One child process per case (a fresh vm global each time).
   (a) K ignored: prepare always uses K = 3                                -> K1 (the keys are not K of them) and K3 (K = 2 / 4 give the K 3 bytes)
   (b) the sign of the pose inverted (the splat and shiftOf)               -> P1 (a near pixel must move against the pose)
   (c) the pivot at another plane than the hero's (the control plane)      -> I2 (the Zh of every room = P4's primary heroPlane)
   (d) the DAC Z law instead of the w of the frame (Z from the height only) -> I3 (Z = w - w_min + 84 of the painted pixels)
   (e) g applied to ALL of w instead of the height term only               -> G1 (the same residual for one height, 0 at height 0)
   No mutation of a hypothesis constant. `node tools/test_maqueta5f_depth_mut.js`. */
const cp = require('child_process'), Y = require('./maqueta_depth_checks.js');
const FAST = { rooms: [17], big: [17, 20, 24], cross: [17, 20], poses: [] };
const CASES = {
  baseline: { patch: [], must: [], all: true },
  a: { name: 'K ignored (always 3)', patch: [{ file: 's5/depth', from: 'const K = o.K !== undefined ? o.K : (o.keys ? o.keys.length : 3);', to: 'const K = 3;' }], must: ['K1', 'K3'], all: true },
  b: { name: 'the sign of the pose inverted', patch: [{ file: 's5/depth', from: 'k32 = fr(-rm.Kc * ss)', to: 'k32 = fr(rm.Kc * ss)' }, { file: 's5/depth', from: 'const m = -rm.Kc * (rm.uimg[iy * rm.W + ix] - rm.uh)', to: 'const m = rm.Kc * (rm.uimg[iy * rm.W + ix] - rm.uh)' }], must: ['P1'], all: true },
  c: { name: 'the pivot at the control plane instead of the hero plane', patch: [{ file: 's5/maqueta_depth', from: 'Zh = fr(wh - wmin + HYP.Z_NEAR); heroTile = [c.x, c.y];', to: 'Zh = fr(MD.control(cx, g) - wmin + HYP.Z_NEAR); heroTile = [c.x, c.y];' }], must: ['I2'], all: true },
  d: { name: 'the DAC Z law (height only) instead of the w of the frame', patch: [{ file: 's5/maqueta_depth', from: 'const w = MD.wGain(cx, p, fl, g); wv[q] = w;', to: 'const _t = fl.tid[p], _h = _t >= 0 ? cx.scU.HT[_t] : NaN, w = Number.isNaN(_h) ? fl.Z[p] : -3 * Math.sin(71 * Math.PI / 180) * _h; wv[q] = w;' }], must: ['I3'], all: true },
  e: { name: 'g applied to all of w, not to the height term', patch: [{ file: 's5/maqueta_depth', from: 'return w - (g - 1) * cx.gz * q[2];', to: 'return w * g;' }], must: ['G1'], all: true } };
if (process.argv[2] === '--child') { const c = CASES[process.argv[3]]; (async () => { const ctx = await Y.setup(c.patch), R = Y.checks(ctx, FAST); console.log('RED ' + JSON.stringify(Y.KEYS.filter((k) => R[k] && !R[k].ok))); })().catch((e) => { console.log('ERROR ' + e.message); process.exit(2); }); }
else { let fail = 0; const t0 = Date.now();
  for (const [id, c] of Object.entries(CASES)) { const r = cp.spawnSync('node', [__filename, '--child', id], { encoding: 'utf8', maxBuffer: 1 << 26 }), line = (r.stdout || '').split('\n').find((l) => l.startsWith('RED ') || l.startsWith('ERROR ')) || 'no output: ' + (r.stderr || '').slice(0, 300);
    const red = line.startsWith('RED ') ? JSON.parse(line.slice(4)) : null, good = red !== null && (id === 'baseline' ? red.length === 0 : c.must.every((k) => red.includes(k))); if (!good) fail++;
    console.log(`${good ? 'PASS' : 'FAIL'} ${id === 'baseline' ? 'baseline' : '(' + id + ') ' + c.name}: red = ${red ? '[' + red.join(', ') + ']' : line} (expected ${id === 'baseline' ? 'none' : 'all of [' + c.must.join(', ') + ']'}) [${((Date.now() - t0) / 1000).toFixed(0)} s]`); }
  console.log(fail ? `\n${fail} FAILED` : '\nall mutations behave as expected'); process.exit(fail ? 1 : 0); }
