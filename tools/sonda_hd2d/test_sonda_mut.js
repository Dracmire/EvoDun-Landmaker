/* the named mutations of test_sonda.js: each one must turn at least one check red (exit code 1; 2 = a crash, which is not a red check) */
'use strict';
const cp = require('child_process'), path = require('path');
let bad = 0;
for (const m of ['reverseOrder', 'zFlip', 'edgeKIgnored', 'noMaterial', 'swapMat', 'focusUniform', 'focusHero', 'focusOffTiny', 'expHero', 'bloomTiny', 'satInvert', 'sKnobIgnored']) {
  const env = Object.assign({}, process.env); if (m === 'sKnobIgnored') { const tmp = path.join(require('os').tmpdir(), 'sonda_sknob_mut'); const d = cp.spawnSync('node', [path.join(__dirname, 'dump_s_table.js'), process.env.SONDA_ROOM || 'Y10', tmp], { encoding: 'utf8', env: Object.assign({}, process.env, { SONDA_MUT: 'sKnobIgnored' }) }); if (d.status !== 0) { console.log('dump_s_table crashed', d.stderr.slice(-400)); process.exit(2); } env.SONDA_TABLE = tmp; }   // the round-3 mutation lives in the page harness: the table is dumped again with the knob skipped
  const r = cp.spawnSync('node', [path.join(__dirname, 'test_sonda.js'), '--mutate', m], { encoding: 'utf8', env }); const fails = (r.stdout.match(/  FAIL .*/g) || []);
  console.log(`${r.status === 1 ? 'RED  ' : 'NOT RED'} ${m}: exit ${r.status}, ${fails.length} failing checks`); fails.forEach((f) => console.log('      ' + f.trim())); if (r.status !== 1) { bad++; if (r.status === 2) console.log(r.stderr.slice(-600)); } }
console.log(bad ? `${bad} mutation(s) did not turn red` : 'all 12 mutations turn red'); process.exit(bad ? 1 : 0);
