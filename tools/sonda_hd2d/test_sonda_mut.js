/* the named mutations of test_sonda.js: each one must turn at least one check red (exit code 1; 2 = a crash, which is not a red check) */
'use strict';
const cp = require('child_process'), path = require('path');
let bad = 0;
for (const m of ['reverseOrder', 'zFlip', 'edgeKIgnored', 'noMaterial', 'swapMat', 'focusUniform', 'focusHero', 'focusOffTiny']) {
  const r = cp.spawnSync('node', [path.join(__dirname, 'test_sonda.js'), '--mutate', m], { encoding: 'utf8' }); const fails = (r.stdout.match(/  FAIL .*/g) || []);
  console.log(`${r.status === 1 ? 'RED  ' : 'NOT RED'} ${m}: exit ${r.status}, ${fails.length} failing checks`); fails.forEach((f) => console.log('      ' + f.trim())); if (r.status !== 1) { bad++; if (r.status === 2) console.log(r.stderr.slice(-600)); } }
console.log(bad ? `${bad} mutation(s) did not turn red` : 'all 8 mutations turn red'); process.exit(bad ? 1 : 0);
