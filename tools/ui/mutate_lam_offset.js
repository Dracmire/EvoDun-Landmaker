/* MUTATIONS of the viewer for the lambda offset and the maqueta camera limit (go stage3_lam_offset): each one is applied to a COPY of src/ui.js in a temporary root (EVO_ROOT) and
   tools/ui/test_lam_offset_ui.js must turn RED (exit code != 0). The node-level mutations (no cap, no floor, sign, 4th argument ignored) live in tools/test_lamcam.js.
     NODE_PATH=$(npm root -g) node tools/ui/mutate_lam_offset.js [name-substring] */
const fs = require('fs'), os = require('os'), path = require('path'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '../..'), only = process.argv[2];
const MUT = [
  ['offset applied in view() but NOT in the room-fit view of the tracking / pick site', (s) => s.replace('lam: lamOn() ? lamOfRoom(r) : undefined', 'lam: lamOn() ? E.s3.lamCam.lambdaFor(r.id, r.dir, st.stage.lambdaByRoom) : undefined')],
  ['the info line with the lambda WITHOUT the offset (dac_stage)', (s) => s.replace('= ${+lamOfRoom(r).toFixed(4)}`;', '= ${+base.toFixed(4)}`;')],
  ['the info line with the lambda WITHOUT the offset (maqueta)', (s) => s.replace('= ${+lamOfRoom(r).toFixed(4)}` : `${lam}`', '= ${lam}` : `${lam}`')],
  ['the camera limit applied ALWAYS in the maqueta (Y10 hero leaves the centre)', (s) => s.replace("!(maqLamOn() && st.stage.maqClamp !== 'on') /* the maqueta example", "true /* the maqueta example")],
  ['the offset sign inverted in the helper of ui.js', (s) => s.replace('st.stage.lambdaByRoom, st.stage.lamOffset); // THE lambda', 'st.stage.lambdaByRoom, -st.stage.lamOffset); // THE lambda')],
];
let bad = 0;
for (const [name, ed] of MUT) {
  if (only && !name.includes(only)) continue;
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mutlam-')); fs.cpSync(path.join(ROOT, 'src'), path.join(tmp, 'src'), { recursive: true }); fs.copyFileSync(path.join(ROOT, 'index.html'), path.join(tmp, 'index.html')); fs.symlinkSync(path.join(ROOT, 'data'), path.join(tmp, 'data'));
  const f = path.join(tmp, 'src/ui.js'), a = fs.readFileSync(f, 'utf8'), b = ed(a); if (a === b) { console.log('FAIL mutation did not change the source: ' + name); bad++; continue; } fs.writeFileSync(f, b);
  const r = cp.spawnSync('node', [path.join(__dirname, 'test_lam_offset_ui.js')], { env: Object.assign({}, process.env, { EVO_ROOT: tmp }), encoding: 'utf8', timeout: 560000 }), red = (r.stdout.match(/^FAIL /gm) || []).length;
  console.log((r.status !== 0 && red > 0 ? 'PASS' : 'FAIL') + ` mutation "${name}": ${red} check(s) turn red`); if (!(r.status !== 0 && red > 0)) bad++;
  fs.rmSync(tmp, { recursive: true, force: true });
}
process.exit(bad ? 1 : 0);
