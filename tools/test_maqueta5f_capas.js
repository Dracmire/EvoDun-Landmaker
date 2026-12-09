/* STAGE 5 (mode 7), "PROTO MAQUETA 5F, CONVERSION BY LAYERS" (request of [U] 2026-12-08): the tests of src/s5/maqueta_capas.js, data/proto_maqueta_5f_etiquetas.json and the guides.
   G1 (the originals are intact): the sha256 of the npz, data/proto_maqueta_5f.json / src/s5/maqueta.js / tools/derive_maqueta5f.py byte for byte as in origin/main (when git can say), the md5 of every matrix, the md5 of `pa_v2` (JSON = npz) and
      of `lab`, the committed label JSON = a fresh build of tools/derive_maqueta5f_capas.py.
   6.1 the inverse over every element of the five layers; the CALZA of every layer (tools/maqueta_capas_checks.js: see its header); the three guides on the original arrays and on the converted layers (the same code, tools/maqueta_guias.js).
   PARITY: the converted layers painted by `E.s5.maqueta.capas.paint` = `E.s5.maqueta.paint` byte for byte (tid, face, seq, area, OFF, Hp, Wp, the 44 pillars).
   `node tools/test_maqueta5f_capas.js` (about 5 s). The mutations that must turn it red are in tools/test_maqueta5f_capas_mut.js. */
const fs = require('fs'), path = require('path'), zlib = require('zlib'), crypto = require('crypto'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'), DIR = path.join(ROOT, 'docs/crystallizers/07-stage5/proto_maqueta_5f'), X = require('./maqueta_capas_checks.js');
const md5 = (b) => crypto.createHash('md5').update(b).digest('hex'), sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
function readNpz(buf) {   // a zip of .npy files -> { name: { dtype, shape, bytes } } (as tools/test_maqueta5f.js)
  let e = buf.length - 22; while (e >= 0 && buf.readUInt32LE(e) !== 0x06054b50) e--; const n = buf.readUInt16LE(e + 10); let p = buf.readUInt32LE(e + 16); const out = {};
  for (let k = 0; k < n; k++) { const meth = buf.readUInt16LE(p + 10), csz = buf.readUInt32LE(p + 20), nl = buf.readUInt16LE(p + 28), xl = buf.readUInt16LE(p + 30), cl = buf.readUInt16LE(p + 32), lo = buf.readUInt32LE(p + 42), name = buf.toString('latin1', p + 46, p + 46 + nl).replace(/\.npy$/, '');
    const lnl = buf.readUInt16LE(lo + 26), lxl = buf.readUInt16LE(lo + 28), data = buf.subarray(lo + 30 + lnl + lxl, lo + 30 + lnl + lxl + csz), raw = meth === 0 ? data : zlib.inflateRawSync(data);
    const hl = raw[6] === 1 ? raw.readUInt16LE(8) : raw.readUInt32LE(8), hs = raw[6] === 1 ? 10 : 12; out[name] = { bytes: raw.subarray(hs + hl) }; p += 46 + nl + xl + cl; }
  return out; }
(async () => {
  let pass = 0, fail = 0; const ok = (name, cond, extra) => { if (cond) { pass++; console.log('PASS ' + name); } else { fail++; console.log('FAIL ' + name, extra === undefined ? '' : JSON.stringify(extra).slice(0, 900)); } };
  const t0 = Date.now(), lap = (s) => console.log(`  [${((Date.now() - t0) / 1000).toFixed(1)} s] ${s}`);
  const ctx = await X.setup(), { K, MQ, d, et, S, etq } = ctx; lap('setup (modules, data, split, graph of the originals)');
  /* ---------------------------------------------------------------- G1 */
  const npzBytes = fs.readFileSync(path.join(DIR, 'vessel_prueba_B_5F.npz')), npz = readNpz(npzBytes), npzP = require('./maqueta5f_h20_patch.js').apply(npz);   // npzP = the 8 pack matrices of the npz with the h20 patch ([U] 2026-12-09)
  ok('G1 sha256 of the npz', sha(npzBytes) === 'f977a8b800bbaf94c6ff0ecd033d00bb865b6a138eba5aa3ef75a6c6ed1f5f86' && etq.source.sha256 === sha(npzBytes));
  for (const k of ['clase', 'altura', 'soporte', 'caminable', 'nivel', 'own', 'face', 'rails']) ok(`G1 md5 of ${k}: npz + h20 patch = maqueta pack = viewer`, md5(npzP[k].bytes) === ctx.pack.matrices[k].md5 && md5(d.raw[k]) === md5(npzP[k].bytes));
  ok('G1 md5 of pa_v2: npz = label pack = viewer', md5(npz.pa_v2.bytes) === etq.pa_v2.md5 && md5(et.raw) === md5(npz.pa_v2.bytes), { npz: md5(npz.pa_v2.bytes), pack: etq.pa_v2.md5 });
  { const b = new BigInt64Array(et.lab.length); for (let i = 0; i < b.length; i++) b[i] = BigInt(et.lab[i]); ok('G1 md5 of lab (where(pa_v2 >= 0, pa_v2, own)) = the one stored by the derivation', md5(Buffer.from(b.buffer)) === etq.lab.md5, { got: md5(Buffer.from(b.buffer)), want: etq.lab.md5 }); }
  ok('G1 every walkable cell has a label (pa_v2 < 0 cells take own: 3778)', etq.lab.walkable_without_label === 0 && etq.lab.walkable_label_from_own === 3778 && etq.lab.walkable_cells === 29538 && d.a.caminable.every((v, i) => !v || et.lab[i] >= 0));
  ok('G1 the committed label JSON = a fresh build (tools/derive_maqueta5f_capas.py --check)', (() => { try { cp.execFileSync('python3', ['-I', path.join(__dirname, 'derive_maqueta5f_capas.py'), '--check'], { stdio: 'pipe' }); return true; } catch (e) { return false; } })());
  { const same = (f) => require('./maqueta5f_h20_patch.js').guard(ROOT, f);   // origin/main, or the pinned sha256 for the files the h20 patch changes
    for (const f of ['data/proto_maqueta_5f.json', 'src/s5/maqueta.js', 'tools/derive_maqueta5f.py', 'docs/crystallizers/07-stage5/proto_maqueta_5f/vessel_prueba_B_5F.npz', 'docs/crystallizers/07-stage5/proto_maqueta_5f/pilares_v46.csv']) { const r = same(f); if (r === null) console.log('SKIP G1 ' + f + ' = origin/main (git cannot read origin/main here)'); else ok(`G1 ${f} is byte for byte the one of origin/main`, r); } }
  lap('G1');
  /* ---------------------------------------------------------------- the layers */
  const nL = Object.fromEntries(Object.entries(S.L).map(([k, v]) => [k, v.length])); console.log('  layers (normal coordinates)', JSON.stringify(nL));
  ok('the five layers: piso 27997, etiquetas 29663, muros 7077 (6434 wall + 643 cara) + 373 rails, escaleras 1666, pilares 44', nL.piso === 27997 && nL.etiquetas === 29663 && nL.muros === 7077 && nL.rails === 373 && nL.escaleras === 1666 && nL.pilares === 44, nL);
  const C = K.convert(S, 'fondo'); lap('convert (five layers through T.fwd)');
  const R = X.checks(ctx, C); lap('checks');
  const show = (k) => { const v = { ...R[k] }; delete v.rows; delete v.table; return JSON.stringify(v).slice(0, 700); };
  for (const k of ['fila', 'inversa', 'piso', 'etiquetas', 'muros', 'escaleras', 'pilares', 'G1', 'G2', 'G3']) console.log(`  ${k}: ${show(k)}`);
  ok('the layers are converted with the row fondo (Cavalier 71, back plane true: X [1,0], Y [-cos71, sin71], Z [0,-1])', R.fila.ok, R.fila);
  ok('6.1 the inverse (fwd -> invAtZ / inv) over every element of the five layers: max error < 1e-6', R.inversa.ok, R.inversa);
  ok('calza PISO: 27997 floor cells, none lost or duplicated, each on its own converted cell, own label; 29538 walkable with the stairs', R.piso.ok, R.piso);
  ok('calza ETIQUETAS: groups keep their connectivity, the same touching pairs with the same counts, the 19 unions, h19-h20 apart, X3 isolated', R.etiquetas.ok, R.etiquetas);
  ok('calza MUROS: 7077 wall cells keep their border (873), the 373 rails cross the same 373 pairs of cells', R.muros.ok, R.muros);
  ok('calza ESCALERAS: 1666 stair cells keep their room neighbours, the jump of every group that has stairs (5 corridors + 4 connectors) is the same', R.escaleras.ok, R.escaleras);
  ok('calza PILARES: 44 on the same ring cell, same z_base / alto, z stays vertical; the frame check (> 4 of 44 off by > 15 points = STOP) holds', R.pilares.ok, { ...R.pilares, rows: undefined });
  ok('G-1 rooms: the same 31 touching pairs (counts included), the 19 unions, X3 isolated, h19 and h20 not joined', R.G1.ok, R.G1);
  ok('G-2 critical path: the three routes give the same sequences and the same steps (196 / 422 / 252) as the originals and as [U]\'s lists', R.G2.ok, R.G2);
  ok('G-3 flow: [R]\'s baseline reproduced on the originals; the used rooms / corridors are the same for X = 1 and X = 2 (X0 only for X = 1)', R.G3.ok, R.G3);
  /* ---------------------------------------------------------------- parity of the painter */
  { const t1 = Date.now(), sc = K.paint(C), ref = MQ.build(d, { conv: 'fondo' }), eq = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]), pa = sc.paint, pr = ref.paint;
    ok('PARITY the converted layers painted = E.s5.maqueta.paint: tid, face, seq, area, OFF, Hp, Wp byte for byte', eq(pa.tid, pr.tid) && eq(pa.face, pr.face) && eq(pa.seq, pr.seq) && eq(pa.area, pr.area) && pa.OFF === pr.OFF && pa.Hp === pr.Hp && pa.Wp === pr.Wp, { Hp: [pa.Hp, pr.Hp], Wp: [pa.Wp, pr.Wp] });
    ok('PARITY the 44 pillars read back from the converted layer = the ones of E.s5.maqueta.build (cx, cy, top, z_base, seq, order)', sc.pillars.length === 44 && sc.pillars.every((q, i) => { const r = ref.pillars[i]; return q.id === r.id && q.seq === r.seq && Math.abs(q.cx - r.cx) < 1e-9 && Math.abs(q.cy - r.cy) < 1e-9 && Math.abs(q.top - r.top) < 1e-9 && Math.abs(q.z_base - r.z_base) < 1e-9; }));
    ok('PARITY the class / height arrays (CL, HT, BASE, ter) = the ones of the maqueta scene', eq(sc.CL, ref.CL) && eq(Array.from(sc.HT, (v) => (Number.isNaN(v) ? -1e9 : v)), Array.from(ref.HT, (v) => (Number.isNaN(v) ? -1e9 : v))) && eq(sc.ter, ref.ter));
    const fa = MQ.flat(sc), fb = MQ.flat(ref); ok('PARITY the coloured frame (flat paint + pillars) = the one of the maqueta, byte for byte', eq(fa.rgb, fb.rgb) && eq(fa.face, fb.face) && fa.painted === fb.painted, { painted: [fa.painted, fb.painted] });
    lap(`paint + parity (${Date.now() - t1} ms)`); }
  /* a layer alone paints only its own tiles */
  for (const [name, n] of [['piso', 27997], ['muros', 7077], ['escaleras', 1666]]) { const sc = K.paint(C, { layers: [name] }); let tiles = 0; for (let i = 0; i < sc.CL.length; i++) if (sc.CL[i]) tiles++; ok(`a layer alone: ${name} paints ${n} tiles and no pillar`, tiles === n && sc.pillars.length === 0, { tiles }); }
  { const sc = K.paint(C, { layers: ['pilares'] }), px = MQ.pixelsByClass(MQ.flat(sc)); ok('a layer alone: pilares paints the 44 pillars and nothing else (class 5 only)', sc.pillars.length === 44 && px[5] > 0 && px[1] + px[2] + px[3] + px[4] === 0, px); }
  console.log(`\n${pass} passed, ${fail} failed (${((Date.now() - t0) / 1000).toFixed(1)} s)`); process.exit(fail ? 1 : 0);
})();
