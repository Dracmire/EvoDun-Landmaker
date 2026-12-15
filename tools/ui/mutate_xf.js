/* UI mutations of the coordinate transform T (tools/ui/test_xf_ui.js must turn RED for each): copies src/ and index.html to a temporary root (data symlinked), edits src/ui.js there and runs the test with EVO_ROOT.
   (1) sigma ignored in the info line; (2) the tilt slider ignored (theta always the camera pitch); (3) the manifest writes T when it is OFF; (4) T-lambda not excluded (the T checkbox never disabled while T-lambda is ON).
     NODE_PATH=$(npm root -g) node tools/ui/mutate_xf.js */
const fs = require('fs'), path = require('path'), cp = require('child_process'), os = require('os');
const ROOT = path.join(__dirname, '..', '..');
const MUT = [
  ['sigma ignored in the info line', (s) => s.replace("return ` · T: σ ${q.sigma.toFixed(2)} (D", "return ` · T: σ 1.00 (D")],
  ['the tilt slider ignored (theta always the camera pitch)', (s) => s.replace("(st.stage.xfTiltAuto === 'on' ? pitch : st.stage.xfTilt)", 'pitch')],
  ['the manifest writes T when it is OFF', (s) => s.replace("if (!NO_MODES && isStageMode() && st.stage.xf === 'on') { b.stage.xf = true;", "if (!NO_MODES && isStageMode()) { b.stage.xf = true;")],
  ['T-lambda not excluded (xfOff requirement always met)', null]
];
let bad = 0;
for (const [name, ed] of MUT) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mxf-')); fs.cpSync(path.join(ROOT, 'src'), path.join(tmp, 'src'), { recursive: true }); fs.copyFileSync(path.join(ROOT, 'index.html'), path.join(tmp, 'index.html')); fs.symlinkSync(path.join(ROOT, 'data'), path.join(tmp, 'data'));
  let file = 'src/ui.js', f = (s) => ed(s);
  if (!ed) { file = 'src/controls.js'; f = (s) => s.replace("xfOff: { ok: (c) => !c.xfFree,", "xfOff: { ok: (c) => true,"); }
  const p = path.join(tmp, file), src = fs.readFileSync(p, 'utf8'), out = f(src); if (out === src) { console.log(`FAIL mutation "${name}": the edit did not change the source`); bad++; continue; } fs.writeFileSync(p, out);
  const r = cp.spawnSync('node', [path.join(__dirname, 'test_xf_ui.js')], { env: Object.assign({}, process.env, { EVO_ROOT: tmp }), encoding: 'utf8', timeout: 590000 });
  const red = (r.stdout.match(/^FAIL .*/gm) || []); if (red.length) console.log(`PASS mutation "${name}": ${red.length} check(s) red (${red[0].slice(0, 90)}...)`); else { console.log(`FAIL mutation "${name}": nothing turned red`); bad++; }
  fs.rmSync(tmp, { recursive: true, force: true });
}
console.log(bad ? `${bad} mutation(s) NOT caught` : `all ${MUT.length} mutations caught`); process.exit(bad ? 1 : 0);
