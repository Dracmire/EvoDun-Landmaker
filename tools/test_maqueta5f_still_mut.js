/* STAGE 5 (mode 7), P5b "floor still" on the maqueta: the NAMED MUTATIONS of tools/test_maqueta5f_still.js. Each one breaks the SOURCE (a text patch applied in memory by `setup({ patch })` through EVO_PATCH, nothing is written) and the checks named must turn RED; the baseline must be green.
   (a) the stairs / ramps (protected pixels) are covered by the fill     -> B2       (b) the hero is covered by the fill                                  -> B2
   (c) the pillars are left out of the structure                         -> B7       (d) the pillar height is measured from z = 0, not from its foot       -> B7
   (e) the pixels the fill added are taken as structure                  -> B9       (f) the law saturates at another reach (g(r) = 1 - exp(-r / 5))        -> B4
   (g) the tile faces take the full drop, not the painter's fraction     -> B8       (h) the scheduler ignores `still` (the checkbox does nothing)         -> B11
   (i) the angle of the DAC instead of the one of the maqueta: EQUIVALENT, not a mutation: both are the row `fondo` of the same table at 71 degrees (B5 prints cot 0.34433 for the maqueta's own axes), so there is no number to tell them apart.
   `node tools/test_maqueta5f_still_mut.js` (about 28 s per case). */
const cp = require('child_process');
const CASES = {
  baseline: { patch: [], must: [] },
  a: { name: 'stairs / ramps covered', patch: [{ file: 's5/project', from: 'if (prot[di]) continue;', to: '' }], must: ['B2'] },
  b: { name: 'the hero covered', patch: [{ file: 's5/project', from: '=== 7) continue;                                                         // the hero is never covered', to: '=== 99) continue;   // mutated' }], must: ['B2'] },
  c: { name: 'pillars left out of the structure', patch: [{ file: 's5/maqueta_depth', from: 'pid > pil.length) continue;', to: 'true) continue;' }], must: ['B7'] },
  d: { name: 'pillar height from z = 0', patch: [{ file: 's5/maqueta_depth', from: 'hh = z - q.z_base', to: 'hh = z' }], must: ['B7'] },
  e: { name: 'the pixels the fill added taken as structure', patch: [{ file: 's5/maqueta_depth', from: 'else if (!fU.face[p]) {', to: 'else if (false) {' }], must: ['B9'] },
  f: { name: 'the law saturates at another reach', patch: [{ file: 's5/project', from: '(1 - Math.exp(-rr / R0))', to: '(1 - Math.exp(-rr / 5))' }], must: ['B4'] },
  g: { name: 'tile faces take the full drop', patch: [{ file: 's5/project', from: 'h = (fht ? fht[bp] / 255 : 1) * D; k = 2;', to: 'h = D; k = 2;' }], must: ['B8'] },
  h: { name: 'the scheduler ignores still', patch: [{ file: 's5/depthview', from: 'const still = !!(opts && opts.still);', to: 'const still = false;' }], must: ['B11'] } };
let fail = 0; const t0 = Date.now();
for (const [id, c] of Object.entries(CASES)) {
  const r = cp.spawnSync('node', [__dirname + '/test_maqueta5f_still.js'], { encoding: 'utf8', maxBuffer: 1 << 26, env: Object.assign({}, process.env, { EVO_PATCH: JSON.stringify(c.patch) }) });
  const red = [...new Set((r.stdout || '').split('\n').filter((l) => l.startsWith('FAIL ')).map((l) => l.slice(5).split(' ')[0]))], crashed = r.status !== 0 && r.status !== 1;
  const good = !crashed && (id === 'baseline' ? red.length === 0 && r.status === 0 : c.must.every((k) => red.includes(k)));
  if (!good) fail++; console.log(`${good ? 'PASS' : 'FAIL'} ${id === 'baseline' ? 'baseline' : '(' + id + ') ' + c.name}: red = [${red.join(', ')}]${crashed ? ' CRASH ' + (r.stderr || '').slice(0, 200) : ''} (expected ${id === 'baseline' ? 'none' : 'all of [' + c.must.join(', ') + ']'}) [${((Date.now() - t0) / 1000).toFixed(0)} s]`); }
console.log(fail ? `\n${fail} FAILED` : '\nall mutations behave as expected'); process.exit(fail ? 1 : 0);
