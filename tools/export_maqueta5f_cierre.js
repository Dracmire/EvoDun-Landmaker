/* STAGE 5, 5F maqueta, P6 "CIERRE DEL 3D" (request of [U] 2026-12-09 22:50): the PINS of the 3D = the photo of the maqueta that P7 (the painting) is painted on.
   Writes / checks docs/crystallizers/07-stage5/proto_maqueta_5f/cierre/CIERRE_3D.json: the sha256 of the maqueta data (json, labels, npz, csv), of src/s5/maqueta.js, maqueta_capas.js, maqueta_depth.js, of the manifest of `capas_pack/` and of `profundidad_pack/`
   (and of every file each lists), and the sha256 of the pixels of the frame of `proto_maqueta_5f_capas` (the fused flat of the fill scene, `flatF`, and of the scene without the fill, `flatU`), read in Node with the same loader as the viewer (tools/maqueta_depth_checks.js `setup`).
   The sha256 of the PAGE CANVAS of the example (one more pin) is recorded by `--canvas` (needs Playwright, tools/ui/maqueta5f_canvas_hashes.js) and compared by `--check --canvas`.
     node tools/export_maqueta5f_cierre.js            write CIERRE_3D.json (keeps `canvas` if it is there)
     node tools/export_maqueta5f_cierre.js --check    recompute everything and compare with the committed file (exit 1 on any difference); `--root <dir>` checks another tree (used by the mutation test)
     node tools/export_maqueta5f_cierre.js --canvas   (with or without --check) also the canvas of the page. Nothing of the maqueta is written. */
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto'), cp = require('child_process');
const arg = (k) => { const i = process.argv.indexOf(k); return i < 0 ? null : (process.argv[i + 1] || true); };
const ROOT = path.resolve(arg('--root') && arg('--root') !== true ? arg('--root') : path.join(__dirname, '..')), REL = 'docs/crystallizers/07-stage5/proto_maqueta_5f', OUT = path.join(__dirname, '..', REL, 'cierre', 'CIERRE_3D.json');
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex'), buf = (a) => Buffer.from(a.buffer, a.byteOffset, a.byteLength);
const FILES = ['data/proto_maqueta_5f.json', 'data/proto_maqueta_5f_etiquetas.json', REL + '/vessel_prueba_B_5F.npz', REL + '/pilares_v46.csv', 'src/s5/maqueta.js', 'src/s5/maqueta_capas.js', 'src/s5/maqueta_depth.js'];
exports.compute = async function (root, over) {   // `over`: { <path relative to root>: Buffer } replaces what is read (the mutation test changes one byte in memory, never on disk)
  root = root || ROOT; const rd = (q) => { const r = path.relative(root, q).split(path.sep).join('/'); return over && over[r] ? over[r] : fs.readFileSync(q); }; const R = { format: 'evodun-maqueta-cierre-3d/0.1', note: 'The photo of the 3D that the painting (P7) sits on. Regenerate only with an explicit instruction of [U] (a change of the 3D).', files: {}, packs: {}, frame: {} };
  for (const f of FILES) R.files[f] = sha(rd(path.join(root, f)));
  for (const p of ['capas_pack', 'profundidad_pack']) { const dir = path.join(root, REL, p), mf = path.join(dir, 'manifest.json'), bad = []; let man; try { man = JSON.parse(rd(mf).toString('utf8')); } catch (e) { R.packs[p] = { manifest: sha(rd(mf)), files: 0, listedFilesMatch: false, parseError: String(e.message).slice(0, 80) }; continue; } for (const [f, h] of Object.entries(man.files)) { const q = path.join(dir, f); const want = typeof h === 'string' ? h : h.sha256; if (!fs.existsSync(q) || sha(rd(q)) !== want) bad.push(f); }   // capas_pack lists name -> sha, profundidad_pack name -> { bytes, sha256 }
    R.packs[p] = { manifest: sha(rd(mf)), files: Object.keys(man.files).length, listedFilesMatch: bad.length === 0 }; if (bad.length) R.packs[p].bad = bad.slice(0, 5); }
  // the frame of `proto_maqueta_5f_capas`: loaded by the same code as the viewer, from the tree under test (global `window` is replaced, so the loader reads src/ of `root`)
  const Y = require(path.join(root, 'tools/maqueta_depth_checks.js')), ctx = await Y.setup(), cx = ctx.cx;
  R.frame = { w: cx.Wp, h: cx.Hp, flatF_rgb: sha(buf(cx.flatF.rgb)), flatU_rgb: sha(buf(cx.flatU.rgb)) };
  return R;
};
const canvas = () => { const r = cp.spawnSync('node', [path.join(__dirname, 'ui/maqueta5f_canvas_hashes.js')], { env: Object.assign({}, process.env, { EVO_ROOT: ROOT }), encoding: 'utf8', maxBuffer: 1 << 24 }); if (r.status) throw new Error('canvas hashes failed: ' + (r.stderr || '').slice(-400)); return JSON.parse(r.stdout.slice(r.stdout.indexOf('{'))); };
exports.diff = (a, b, p = '') => { const out = []; for (const k of new Set([...Object.keys(a || {}), ...Object.keys(b || {})])) { const x = (a || {})[k], y = (b || {})[k]; if (x && typeof x === 'object' && y && typeof y === 'object') out.push(...exports.diff(x, y, p + k + '.')); else if (x !== y) out.push(`${p}${k}: ${JSON.stringify(x)} != ${JSON.stringify(y)}`); } return out; };
if (require.main === module) (async () => {
  const cur = await exports.compute(); let old = null; try { old = JSON.parse(fs.readFileSync(OUT, 'utf8')); } catch (e) { /* none yet */ }
  if (arg('--canvas')) { const c = canvas(); cur.canvas = { proto_maqueta_5f_capas: c.proto_maqueta_5f_capas, proto_maqueta_5f_fondo: c['proto_maqueta_5f:fondo'], errors: c.errors }; } else if (old && old.canvas) cur.canvas = old.canvas;
  if (process.argv.includes('--check')) { if (!old) { console.log('no CIERRE_3D.json'); process.exit(1); } const d = exports.diff(old, cur); if (d.length) { console.log('CIERRE_3D differs:\n  ' + d.join('\n  ')); process.exit(1); } console.log(`CIERRE_3D ok: ${Object.keys(cur.files).length} files, ${Object.keys(cur.packs).length} packs, frame ${cur.frame.w}x${cur.frame.h}${cur.canvas ? ', canvas pinned' : ''}`); return; }
  fs.mkdirSync(path.dirname(OUT), { recursive: true }); fs.writeFileSync(OUT, JSON.stringify(cur, null, 1) + '\n'); console.log('wrote ' + path.relative(process.cwd(), OUT)); console.log(JSON.stringify(cur, null, 1));
})().catch((e) => { console.error(e); process.exit(2); });
