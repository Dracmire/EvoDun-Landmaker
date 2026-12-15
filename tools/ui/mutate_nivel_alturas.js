/* MUTATION of the viewer for the maqueta pack of an example (go stage3_nivel_alturas): `maqData()` of src/ui.js ignores `maqPack` (the new example would show the frozen maqueta); it is applied to a COPY of src/ui.js in a temporary
   root (EVO_ROOT) and tools/ui/test_nivel_alturas_ui.js must turn RED (exit code != 0; checks (f) and (g)).
     NODE_PATH=$(npm root -g) node tools/ui/mutate_nivel_alturas.js */
const fs = require('fs'), os = require('os'), path = require('path'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '../..');
const MUT = [
  ['maqData() ignores maqPack (always window.EVO_MAQUETA_5F)', (s) => s.replace("E.s5.maqueta.load(window[key])", "E.s5.maqueta.load(window.EVO_MAQUETA_5F)")],
  ['maqKey() ignores maqPack (the cache key and the global of maqLamOn)', (s) => s.replace("(curEx() && curEx().maqPack) || 'EVO_MAQUETA_5F'", "'EVO_MAQUETA_5F'")],
];
let bad = 0;
for (const [name, ed] of MUT) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mutniv-')); fs.cpSync(path.join(ROOT, 'src'), path.join(tmp, 'src'), { recursive: true }); fs.copyFileSync(path.join(ROOT, 'index.html'), path.join(tmp, 'index.html')); fs.symlinkSync(path.join(ROOT, 'data'), path.join(tmp, 'data'));
  const f = path.join(tmp, 'src/ui.js'), a = fs.readFileSync(f, 'utf8'), b = ed(a); if (a === b) { console.log('FAIL mutation did not change the source: ' + name); bad++; continue; } fs.writeFileSync(f, b);
  const r = cp.spawnSync('node', [path.join(__dirname, 'test_nivel_alturas_ui.js')], { env: Object.assign({}, process.env, { EVO_ROOT: tmp, EVO_BASE: '/nonexistent' }), encoding: 'utf8', timeout: 560000 }), red = (r.stdout.match(/^FAIL /gm) || []).length;
  console.log((r.status !== 0 && red > 0 ? 'PASS' : 'FAIL') + ` mutation "${name}": ${red} check(s) turn red`); if (!(r.status !== 0 && red > 0)) bad++;
  (r.stdout.match(/^FAIL .*/gm) || []).slice(0, 4).forEach((l) => console.log('   ' + l.slice(0, 160)));
  fs.rmSync(tmp, { recursive: true, force: true });
}
process.exit(bad ? 1 : 0);
