/* STAGE 3 · NIVEL 5F · ALTURAS POR PIEZA (data/stage3_nivel_5f_alturas.json + tools/derive_stage3_nivel_alturas.py; go stage3_nivel_alturas): the part of the test that needs no page.
   (a) the 8 matrices of the new file DECODE (base64 + zlib) to the same bytes as the frozen maqueta (md5 of the raw bytes equal to the declared md5 and to the frozen one) and the fields of the "does not change" list are equal
       (format, source, shape, origen_xy, celda_px, unidad_H_celdas, baranda_alto, muro_alto, patch, and every key of every pillar but `alto`);
   (b) per pillar all equal except alto = old + 10.229 (3 decimals, as the frozen file): medio 14.114, simple 18.000, doble 24.000; id / label / nota / nivel are the ones of the rule;
   (c) invariants: medio < simple < doble; the tops that were equal (doble z_base 0, simple z_base 6) are still equal; no z_base moved; every pillar grew by the SAME amount;
   (d) the script: `--check` rebuilds the versioned JSON byte by byte; `--simple-h 3.7` and `--simple-h 5.0` (to a temp directory, NOT versioned) give the other two variants (delta 7.029 and 12.229);
   (e) data/proto_maqueta_5f.json and data/proto_maqueta_5f_etiquetas.json have the sha256 of main 9b02cb6c (constants below; also against `git show origin/main:` when git can say).
   MUTATIONS (each must turn a check red): the sum with the sign inverted; the sum only on the simples (breaks (c)); a modified matrix; a touched z_base; the `nivel` block absent.
     NODE_PATH=$(npm root -g) node tools/test_nivel_alturas.js */
const fs = require('fs'), os = require('os'), path = require('path'), zlib = require('zlib'), crypto = require('crypto'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'), FROZEN = path.join(ROOT, 'data/proto_maqueta_5f.json'), NEWF = path.join(ROOT, 'data/stage3_nivel_5f_alturas.json'), SCRIPT = path.join(__dirname, 'derive_stage3_nivel_alturas.py');
const SHA = { 'data/proto_maqueta_5f.json': '0e8799026e6fb9f922d3d14d14d90e46bfadaf13d31a1fe4153101d938b7242b', 'data/proto_maqueta_5f_etiquetas.json': 'ecf28c48aa86e24b83e870472fc7334f21e88c0a393b419ea69104037fea58b7' };   // main 9b02cb6c
const MATS = ['clase', 'altura', 'soporte', 'caminable', 'nivel', 'own', 'face', 'rails'], SAME = ['format', 'source', 'shape', 'origen_xy', 'celda_px', 'unidad_H_celdas', 'baranda_alto', 'muro_alto', 'patch'];
const DELTA = 10.229, R3 = (v) => Math.round(v * 1000) / 1000, md5 = (b) => crypto.createHash('md5').update(b).digest('hex'), sha256 = (b) => crypto.createHash('sha256').update(b).digest('hex');
const frozen = JSON.parse(fs.readFileSync(FROZEN, 'utf8')), fresh = JSON.parse(fs.readFileSync(NEWF, 'utf8'));

/* every check as data: verify(candidate, delta, h) -> the names of the checks that FAIL */
function verify(nj, delta = DELTA, simpleH = 4.5) {
  const bad = [], chk = (n, c) => { if (!c) bad.push(n); };
  chk('a matrices decode to the frozen bytes', MATS.every((k) => { const m = nj.matrices && nj.matrices[k]; if (!m) return false; const raw = zlib.inflateSync(Buffer.from(m.zb64, 'base64')); return md5(raw) === m.md5 && m.md5 === frozen.matrices[k].md5 && m.dtype === frozen.matrices[k].dtype && JSON.stringify(m.shape) === JSON.stringify(frozen.matrices[k].shape); }));
  chk('a fields that do not change', SAME.every((k) => JSON.stringify(nj[k]) === JSON.stringify(frozen[k])));
  chk('a pillars: same count, keys and values but alto', nj.pilares.length === frozen.pilares.length && nj.pilares.every((p, i) => JSON.stringify(Object.keys(p)) === JSON.stringify(Object.keys(frozen.pilares[i])) && Object.keys(p).every((k) => k === 'alto' || p[k] === frozen.pilares[i][k])));
  chk('b alto = old + delta', nj.pilares.every((p, i) => p.alto === R3(frozen.pilares[i].alto + delta)));
  const want = { 4.5: { medio: 14.114, simple: 18.0, doble: 24.0 }, 3.7: { medio: 10.914, simple: 14.8, doble: 20.8 }, 5: { medio: 16.114, simple: 20.0, doble: 26.0 } }[simpleH];
  chk('b medio / simple / doble altos', !!want && nj.pilares.every((p) => p.alto === want[p.tipo]));
  chk('b id / label / nota', nj.id === 'stage3_nivel_5f_alturas' && nj.label === 'Nivel 5F · alturas por pieza' && typeof nj.nota === 'string' && nj.nota.length > 10 && nj.nota !== frozen.nota);
  const nv = nj.nivel; chk('b nivel block', !!nv && nv.derived_from && nv.derived_from.file === 'data/proto_maqueta_5f.json' && nv.derived_from.sha256 === SHA['data/proto_maqueta_5f.json'] && nv.authorised === '[U] 2026-12-14 14:24' && nv.rule === 'additive delta on pilares[].alto' && nv.simple_h === simpleH && nv.delta_cells === delta && /MODELO_ACTUAL/.test(nv.table_source || ''));
  const by = (t) => nj.pilares.filter((p) => p.tipo === t), mx = (a) => Math.max(...a.map((p) => p.alto)), mn = (a) => Math.min(...a.map((p) => p.alto));
  chk('c order medio < simple < doble', mx(by('medio')) < mn(by('simple')) && mx(by('simple')) < mn(by('doble')));
  const top = (p) => R3(p.z_base + p.alto), d0 = by('doble').filter((p) => p.z_base === 0), s6 = by('simple').filter((p) => p.z_base === 6);
  chk('c equal tops stay equal (doble z_base 0 = simple z_base 6)', d0.length === 6 && s6.length === 5 && new Set(d0.concat(s6).map(top)).size === 1);
  chk('c no z_base changed', nj.pilares.every((p, i) => p.z_base === frozen.pilares[i].z_base));
  chk('c the same amount for every pillar', new Set(nj.pilares.map((p, i) => R3(p.alto - frozen.pilares[i].alto))).size === 1);
  return bad;
}
const py = (args) => cp.spawnSync('python3', ['-I', SCRIPT, ...args], { encoding: 'utf8' });
let pass = 0, fail = 0; const ok = (n, c, x) => { if (c) { pass++; console.log('PASS ' + n); } else { fail++; console.log('FAIL ' + n, x === undefined ? '' : JSON.stringify(x).slice(0, 400)); } };

// ---- (a) (b) (c) on the versioned file ----
{ const bad = verify(fresh); ok('(a)(b)(c) the versioned file passes every check: 8 matrices (md5 of the decoded bytes), the unchanged fields, alto + 10.229 (medio 14.114, simple 18.000, doble 24.000), order, equal tops, z_base', bad.length === 0, bad);
  const c = { medio: 0, simple: 0, doble: 0 }; for (const p of fresh.pilares) c[p.tipo]++; ok('(a) 44 pillars: 26 simples, 12 medios, 6 dobles', fresh.pilares.length === 44 && c.simple === 26 && c.medio === 12 && c.doble === 6, c);
  const inH = (t) => R3(fresh.pilares.find((p) => p.tipo === t).alto / 4); console.log('REPORTED heights in H (1 H = 4 cells): medio ' + inH('medio') + ' simple ' + inH('simple') + ' doble ' + inH('doble')); }

// ---- (d) the script ----
{ const r = py(['--check']); ok('(d) `--check` rebuilds the versioned JSON byte by byte', r.status === 0 && /check ok/.test(r.stdout), r.stdout + r.stderr);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nivel-')); const before = sha256(fs.readFileSync(NEWF));
  for (const [h, dl] of [[3.7, 7.029], [5.0, 12.229]]) { const out = path.join(tmp, `h${h}.json`), r2 = py(['--simple-h', String(h), '--out', out]); let j = null; try { j = JSON.parse(fs.readFileSync(out, 'utf8')); } catch (e) { /* reported below */ }
    ok(`(d) --simple-h ${h} (to a temp dir) gives the variant: delta ${dl}, every check of (a)-(c) with its own heights`, r2.status === 0 && !!j && verify(j, dl, h === 5.0 ? 5 : h).length === 0, { out: r2.stdout + r2.stderr, bad: j && verify(j, dl, h === 5.0 ? 5 : h) }); }
  ok('(d) the variants were NOT written to the repo (the versioned file is untouched)', sha256(fs.readFileSync(NEWF)) === before && !fs.existsSync(path.join(ROOT, 'data/stage3_nivel_5f_alturas_3.7.json')));
  const r3 = py(['--simple-h', '3.7', '--check']); ok('(d) `--check` with another --simple-h reports a DIFF (the versioned file is the 4.5 one)', r3.status !== 0 && /DIFF/.test(r3.stdout + r3.stderr)); fs.rmSync(tmp, { recursive: true, force: true }); }

// ---- (e) the frozen files are the ones of main ----
{ for (const [f, h] of Object.entries(SHA)) { ok(`(e) sha256 of ${f} = main 9b02cb6c`, sha256(fs.readFileSync(path.join(ROOT, f))) === h);
    const g = cp.spawnSync('git', ['show', 'origin/main:' + f], { cwd: ROOT, maxBuffer: 1 << 26 }); if (g.status === 0) ok(`(e) ${f} equals origin/main byte for byte`, sha256(g.stdout) === h); else console.log(`  (git cannot say: origin/main:${f})`); }
  const dg = cp.spawnSync('git', ['diff', '--name-only', 'origin/main'], { cwd: ROOT, encoding: 'utf8' });
  if (dg.status === 0) { const names = dg.stdout.split('\n').filter(Boolean), FROZEN_RE = /^(src\/s5\/maqueta[^/]*\.js|data\/proto_maqueta_5f(_etiquetas)?\.json|docs\/crystallizers\/07-stage5\/proto_maqueta_5f\/(capas_pack|profundidad_pack|pintura_pack)\/.*|docs\/crystallizers\/07-stage5\/proto_maqueta_5f\/vessel_prueba_B_5F\.npz)$/;
    ok('(e) git diff origin/main shows no line in the frozen files (data, npz, src/s5/maqueta*.js, capas_pack, profundidad_pack, pintura_pack) (EXPECTATION CHANGED ON PURPOSE in go stage3_maqueta_tipos_barandas: src/s3/maqueta.js is the module of that go and is no longer in this guard; the frozen data is)', !names.some((n) => FROZEN_RE.test(n)), names.filter((n) => FROZEN_RE.test(n))); } }

// ---- the named mutations: each one must turn a check red ----
const clone = () => JSON.parse(JSON.stringify(fresh));
const MUT = [
  ['the sum with the sign inverted', (j) => { j.pilares.forEach((p, i) => { p.alto = R3(frozen.pilares[i].alto - DELTA); }); }, ['b alto = old + delta']],
  ['the sum only on the simples', (j) => { j.pilares.forEach((p, i) => { if (p.tipo !== 'simple') p.alto = frozen.pilares[i].alto; }); }, ['c equal tops stay equal (doble z_base 0 = simple z_base 6)']],
  ['a modified matrix', (j) => { const m = j.matrices.altura, raw = Buffer.from(zlib.inflateSync(Buffer.from(m.zb64, 'base64'))); raw[7] ^= 1; m.zb64 = zlib.deflateSync(raw, { level: 9 }).toString('base64'); }, ['a matrices decode to the frozen bytes']],
  ['a touched z_base', (j) => { j.pilares[3].z_base = R3(j.pilares[3].z_base + 1.5); }, ['c no z_base changed']],
  ['the nivel block absent', (j) => { delete j.nivel; }, ['b nivel block']],
];
for (const [name, ed, expect] of MUT) { const j = clone(); ed(j); const bad = verify(j); ok(`MUTATION "${name}" turns red (${bad.length} check(s): ${bad.map((b) => b.split(' ')[0]).join(',')})`, bad.length > 0 && expect.every((e) => bad.includes(e)), { bad, expect }); }

console.log(`\n${fail ? fail + ' failed' : 'all passed'} (${pass} checks)`); process.exit(fail ? 1 : 0);
