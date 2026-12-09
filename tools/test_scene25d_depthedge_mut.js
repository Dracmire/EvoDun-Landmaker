/* STAGE 5 (mode 7), P5b "no silhouette edge": the NAMED MUTATIONS of tools/test_scene25d_depthedge.js. Each one breaks the SOURCE (a text patch applied in memory by `setup({ patch })` through the env var EVO_PATCH, nothing is written) and the checks named must turn RED; the baseline must be green.
   (a) edgeK ignored (the lines always at full strength, the block never skipped)      -> A2 (edgeK 0 = the frame with edges off) and A3 (no pixel darker than the edges-off frame)
   (b) edgeK scales only the crease line (the depth-jump line stays at full strength)   -> A4 (0.5 takes away 30-70 % of the luma) and A2 (the jump line is drawn at 0 only if the block is skipped: here it is, so A4 is the one that must see it)
   (c) the edge strength is not part of the scheduler's frame key                       -> A6 (two strengths must be two frames)
   `node tools/test_scene25d_depthedge_mut.js` (about 25 s per case). */
const cp = require('child_process');
const CASES = {
  baseline: { patch: [], must: [] },
  a: { name: 'edgeK ignored', patch: [{ file: 's5/depth', from: 'ekj = kw.kj * ek, ekc = kw.kc * ek;', to: 'ekj = kw.kj, ekc = kw.kc;' }, { file: 's5/depth', from: 'if (kw.edges && ek > 0)', to: 'if (kw.edges)' }], must: ['A2', 'A3'] },
  b: { name: 'edgeK scales only the crease line', patch: [{ file: 's5/depth', from: 'ekj = kw.kj * ek, ekc = kw.kc * ek;', to: 'ekj = kw.kj, ekc = kw.kc * ek;' }], must: ['A4'] },
  c: { name: 'the edge strength is not in the key of the scheduler', patch: [{ file: 's5/depthview', from: "+ (ek !== 1 ? '|e' + ek : '');   // V11", to: "+ '';   // V11" }], must: ['A6'] } };
if (process.argv[2] === '--child') { /* nothing: the runner spawns the test itself */ }
let fail = 0; const t0 = Date.now();
for (const [id, c] of Object.entries(CASES)) {
  const r = cp.spawnSync('node', [__dirname + '/test_scene25d_depthedge.js'], { encoding: 'utf8', maxBuffer: 1 << 26, env: Object.assign({}, process.env, { EVO_PATCH: JSON.stringify(c.patch) }) });
  const red = (r.stdout || '').split('\n').filter((l) => l.startsWith('FAIL ')).map((l) => l.slice(5).split(' ')[0]), crashed = r.status !== 0 && r.status !== 1;
  const good = !crashed && (id === 'baseline' ? red.length === 0 && r.status === 0 : c.must.every((k) => red.includes(k)));
  if (!good) fail++; console.log(`${good ? 'PASS' : 'FAIL'} ${id === 'baseline' ? 'baseline' : '(' + id + ') ' + c.name}: red = [${red.join(', ')}]${crashed ? ' CRASH ' + (r.stderr || '').slice(0, 200) : ''} (expected ${id === 'baseline' ? 'none' : 'all of [' + c.must.join(', ') + ']'}) [${((Date.now() - t0) / 1000).toFixed(0)} s]`); }
console.log(fail ? `\n${fail} FAILED` : '\nall mutations behave as expected'); process.exit(fail ? 1 : 0);
