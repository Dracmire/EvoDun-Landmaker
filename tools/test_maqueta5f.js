/* STAGE 5 (mode 7), "PROTO MAQUETA 5F": the tests of src/s5/maqueta.js and of data/proto_maqueta_5f.json.
   G1 (identical data): the sha256 of the source npz, the md5 of every matrix of the npz (read here with a zip + npy parser of our own, no numpy) with the h20 PATCH applied (tools/maqueta5f_h20_patch.js, [U] 2026-12-09: the
      west flank of the island of h20, 14 wall cells -> floor of h24 + 7 railings) = the md5 stored in the pack = the md5 of the bytes the viewer decodes (`face` is not touched by the patch: npz = pack); class counts
      8214 / 27997 / 1666 / 6434 / 643 (before the patch 8214 / 27983 / 1666 / 6448 / 643); the 44 pillars (26 simple / 12 medio / 6 doble) = the table of the request (Apendice A, tools/ pilares csv); the committed JSON = a fresh build of tools/derive_maqueta5f.py (--check).
   PARITY of the painter: the id buffer (tid, face, area, OFF, Hp, Wp) of `E.s5.maqueta.paint` = the one of `E.s5.scene.build` on the same class / height arrays, byte for byte, for the 5 DAC rooms, the rows c / fondo / piso.
   PILLARS: the 44 pillars are drawn in every row (pixels of class 5 per pillar), in painter order; colours of class 5 = the ones of E.s5.paint for a class-5 tile; the maqueta scene has no effect of the DAC scene (no talud, plates, relief, rails).
   `node tools/test_maqueta5f.js` (the parity part builds the DAC3 window of the fixture: a few seconds). */
const fs = require('fs'), path = require('path'), zlib = require('zlib'), crypto = require('crypto'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'), DIR = path.join(ROOT, 'docs/crystallizers/07-stage5/proto_maqueta_5f');
const md5 = (b) => crypto.createHash('md5').update(b).digest('hex'), sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
/* a zip (stored or deflate) of .npy files -> { name: { dtype, shape, bytes } } */
function readNpz(buf) {
  let e = buf.length - 22; while (e >= 0 && buf.readUInt32LE(e) !== 0x06054b50) e--; const n = buf.readUInt16LE(e + 10); let p = buf.readUInt32LE(e + 16); const out = {};
  for (let k = 0; k < n; k++) { const meth = buf.readUInt16LE(p + 10), csz = buf.readUInt32LE(p + 20), nl = buf.readUInt16LE(p + 28), xl = buf.readUInt16LE(p + 30), cl = buf.readUInt16LE(p + 32), lo = buf.readUInt32LE(p + 42), name = buf.toString('latin1', p + 46, p + 46 + nl).replace(/\.npy$/, '');
    const lnl = buf.readUInt16LE(lo + 26), lxl = buf.readUInt16LE(lo + 28), data = buf.subarray(lo + 30 + lnl + lxl, lo + 30 + lnl + lxl + csz), raw = meth === 0 ? data : zlib.inflateRawSync(data);
    const hl = raw[6] === 1 ? raw.readUInt16LE(8) : raw.readUInt32LE(8), hs = raw[6] === 1 ? 10 : 12, hdr = raw.toString('latin1', hs, hs + hl), dt = /'descr': *'([^']+)'/.exec(hdr)[1], fo = /'fortran_order': *(\w+)/.exec(hdr)[1], sh = /'shape': *\(([^)]*)\)/.exec(hdr)[1].split(',').map((s) => s.trim()).filter(Boolean).map(Number);
    if (fo !== 'False') throw new Error('fortran order'); out[name] = { dtype: dt, shape: sh, bytes: raw.subarray(hs + hl) }; p += 46 + nl + xl + cl; }
  return out; }

(async () => {
  let pass = 0, fail = 0; const ok = (name, cond, extra) => { if (cond) { pass++; console.log('PASS ' + name); } else { fail++; console.log('FAIL ' + name, extra === undefined ? '' : JSON.stringify(extra).slice(0, 700)); } };
  const t0 = Date.now(), lap = (s) => console.log(`  [${((Date.now() - t0) / 1000).toFixed(1)} s] ${s}`);
  const NPZ = path.join(DIR, 'vessel_prueba_B_5F.npz'), npzBytes = fs.readFileSync(NPZ), npz = readNpz(npzBytes), pack = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/proto_maqueta_5f.json'), 'utf8'));
  /* ---------------------------------------------------------------- G1 */
  ok('G1 sha256 of the source npz', sha(npzBytes) === 'f977a8b800bbaf94c6ff0ecd033d00bb865b6a138eba5aa3ef75a6c6ed1f5f86' && pack.source.sha256 === sha(npzBytes) && pack.source.bytes === 28550 && npzBytes.length === 28550, sha(npzBytes));
  const MATS = ['clase', 'altura', 'soporte', 'caminable', 'nivel', 'own', 'face', 'rails'];
  global.window = global; const vm = require('vm');
  for (const f of ['png', 'fields', 'shape', 'tech', 'rooms', 'roomtypes', 's3/ns', 's3/shape', 's3/rooms', 's3/roomtypes', 's3/pocket', 'stage', 'orient', 's5/ns', 's5/xform', 's5/scene', 's5/paint', 's5/maqueta']) vm.runInThisContext(fs.readFileSync(path.join(ROOT, `src/${f}.js`), 'utf8'), { filename: `src/${f}.js` });
  const E = window.EVO, MQ = E.s5.maqueta, d = await MQ.load(pack), H20 = require('./maqueta5f_h20_patch.js'), npzP = H20.apply(npz);
  const rows = {}; for (const k of MATS) rows[k] = { npz: md5(npzP[k].bytes), npzRaw: md5(npz[k].bytes), pack: pack.matrices[k].md5, viewer: md5(d.raw[k]), dtype: npzP[k].dtype === pack.matrices[k].dtype, shape: JSON.stringify(npzP[k].shape) === JSON.stringify(pack.matrices[k].shape) };
  for (const k of MATS) console.log(`  md5 ${k.padEnd(9)} npz+h20 ${rows[k].npz}  pack ${rows[k].pack}  viewer ${rows[k].viewer}`);
  for (const k of MATS) ok(`G1 md5 of ${k}: npz + h20 patch = pack = viewer (same dtype and shape)`, rows[k].npz === rows[k].pack && rows[k].pack === rows[k].viewer && rows[k].dtype && rows[k].shape, rows[k]);
  ok('G1 the h20 patch changes exactly the 14 cells x 110-111, y 174-180 (clase, altura, soporte, caminable, nivel, own; face and the rest of the npz untouched) and appends 7 railings; the 366 old rails are identical', (() => {
    const W = 182, N = 247 * W, SZ = { clase: 1, altura: 4, soporte: 4, caminable: 1, nivel: 8, own: 8, face: 8 }, set = new Set(H20.CELLS.map(([y, x]) => y * W + x)), res = {};
    for (const k of Object.keys(SZ)) { const a = npz[k].bytes, b = npzP[k].bytes; let n = 0, outside = 0; for (let i = 0; i < N; i++) { const same = a.compare(b, i * SZ[k], (i + 1) * SZ[k], i * SZ[k], (i + 1) * SZ[k]) === 0; if (!same) { n++; if (!set.has(i)) outside++; } } res[k] = { n, outside }; }
    const r0 = npz.rails.bytes, r1 = npzP.rails.bytes; res.rails = { old: r0.length / 24, new: r1.length / 24, prefix: r1.subarray(0, r0.length).equals(r0), added: Array.from({ length: 7 }, (_, i) => [0, 1, 2].map((j) => Number(r1.readBigInt64LE(r0.length + (i * 3 + j) * 8))).join()).join(' ') };
    return ['clase', 'altura', 'soporte', 'caminable', 'nivel', 'own'].every((k) => res[k].n === 14 && res[k].outside === 0) && res.face.n === 0 && res.rails.old === 366 && res.rails.new === 373 && res.rails.prefix && res.rails.added === '174,109,2 175,109,2 176,109,2 177,109,2 178,109,2 179,109,2 180,109,2' ? true : res; })() === true);
  const cnt = [0, 0, 0, 0, 0]; for (const v of d.a.clase) cnt[v]++; console.log('  class counts', JSON.stringify(cnt));
  ok('G1 class counts 8214 / 27997 / 1666 / 6434 / 643 (h20 patch: +14 floor, -14 wall)', cnt.join() === '8214,27997,1666,6434,643', cnt);
  const pil = d.pilares, by = { simple: 0, medio: 0, doble: 0 }; for (const p of pil) by[p.tipo]++;
  ok('G1 44 pillars, 26 simple / 12 medio / 6 doble, ids 13, 28 and 36 absent', pil.length === 44 && by.simple === 26 && by.medio === 12 && by.doble === 6 && ![13, 28, 36].some((i) => pil.some((p) => p.id === i)), by);
  const csv = fs.readFileSync(path.join(DIR, 'pilares_v46.csv'), 'utf8').trim().split('\n').slice(1).map((l) => l.split(','));
  ok('G1 the pillars of the pack = the rows of pilares_v46.csv (id, tipo, fila, col, z_base, alto, piso, muro, vacio)', csv.length === 44 && csv.every((r, i) => { const p = pil[i]; return +r[0] === p.id && r[1] === p.tipo && +r[2] === p.fila && +r[3] === p.col && +r[4] === p.z_base && +r[5] === p.alto && +r[6] === p.piso && +r[7] === p.muro && +r[8] === p.vacio; }));
  ok('G1 heights of the pillars: alto 3.885 (simple, from z_base) / 7.771 / 13.771 and only those', new Set(pil.map((p) => p.alto)).size === 3 && [3.885, 7.771, 13.771].every((a) => pil.some((p) => p.alto === a)), [...new Set(pil.map((p) => p.alto))]);
  ok('G1 scalars of the npz in the pack (muro_alto 5.81, baranda_alto 3, H 4, celda_px 8, origen)', pack.muro_alto === Math.fround(5.81) || Math.abs(pack.muro_alto - 5.81) < 1e-6 && pack.baranda_alto === 3 && pack.unidad_H_celdas === 4 && pack.celda_px === 8 && pack.origen_xy.join() === '-61,-46', [pack.muro_alto, pack.baranda_alto]);
  ok('G1 the committed JSON = a fresh build of tools/derive_maqueta5f.py (--check)', (() => { try { cp.execFileSync('python3', [path.join(__dirname, 'derive_maqueta5f.py'), '--check'], { stdio: 'pipe' }); return true; } catch (e) { return String(e.stderr || e.message); } })() === true);
  lap('G1');
  /* ---------------------------------------------------------------- classes */
  for (const cara of MQ.CARA_MODES) { const cl = MQ.classes(d, { cara }), c = cl.count; ok(`classes (cara = ${cara}): floors ${c[1] + c[2]} = 27997, stairs ${c[3]}, walls + cara`, c[1] + c[2] === 27997 && (cara === 'omitir' ? c[3] === 1666 && c[4] === 6434 : cara === 'rampa' ? c[3] === 1666 + 643 && c[4] === 6434 : c[3] === 1666 && c[4] === 6434 + 643), c); }
  /* ---------------------------------------------------------------- the maqueta scene, the three rows */
  const FR = {};
  for (const conv of ['c', 'fondo', 'piso']) { const t1 = Date.now(), sc = MQ.build(d, { conv }), fl = MQ.flat(sc), px = MQ.pixelsByClass(fl); FR[conv] = { sc, fl, px, ms: Date.now() - t1 };
    const alive = Object.keys(fl.pillarPx).length; console.log(`  row ${conv}: buffer ${sc.paint.Wp} x ${sc.paint.Hp} px, OFF ${sc.paint.OFF}, painted ${fl.painted}, per class ${JSON.stringify(px)}, pillars with pixels ${alive}/44 (${fl.pillarStats.px} px), ${FR[conv].ms} ms`);
    const hidden = sc.pillars.filter((q) => !fl.pillarPx[q.id]).map((q) => q.id); console.log(`  row ${conv}: pillars fully hidden behind a wall in front of them: ${JSON.stringify(hidden)}`);
    ok(`row ${conv}: the 44 pillars are built and painted in order (${fl.pillarStats.cap} caps, ${fl.pillarStats.south} south shafts); at most 2 are fully covered by the wall in front`, sc.pillars.length === 44 && fl.pillarStats.cap === 44 && alive >= 42, { alive, hidden });
    ok(`row ${conv}: no effect of the DAC scene (no talud / plates / relief / rails / roomTint / under)`, !sc.talud && !sc.plates && !sc.relief && !sc.rails && !sc.roomTint && !sc.paint.under && !sc.paint.rail);
    ok(`row ${conv}: every floor / stair tile has area in the id buffer (29663 = 27997 + 1666)`, sc.visibility.tiles === 29663, sc.visibility); }
  const h1 = (sc) => sha(Buffer.concat([Buffer.from(sc.paint.tid.buffer), Buffer.from(sc.paint.face.buffer)]));
  ok('deterministic: two builds give the same id buffer', h1(MQ.build(d, { conv: 'fondo' })) === h1(FR.fondo.sc));
  /* the colours of a class-5 pixel of the overlay = the ones E.s5.paint gives to a class-5 tile */
  { const PAL5 = E.s5.paint.PAL[5], fl = FR.fondo.fl; let capOk = 0, capN = 0; for (let p = 0; p < fl.face.length; p++) if (fl.face[p] === 1 && fl.cls[p] === 5) { capN++; if (fl.rgb[p * 3] === PAL5[0][0] && fl.rgb[p * 3 + 1] === PAL5[0][1] && fl.rgb[p * 3 + 2] === PAL5[0][2]) capOk++; }
    ok('pillar caps are PAL[5] top colour', capN > 0 && capOk === capN, { capN, capOk });
    // a class-5 TILE through E.s5.paint.flat: its south face foot tone = FRONT_TOP - FRONT_FOOT (the constants of paint.js repeated in maqueta.js)
    const tile = MQ.paint({ CL: new Uint8Array([0, 5, 0, 0, 1, 0]).slice(0, 6), HT: Float32Array.from([NaN, 6, NaN, NaN, 0, NaN]), BASE: Float32Array.from([NaN, 0, NaN, NaN, 0, NaN]), ter: new Uint8Array(6) }, 3, 2, { conv: 'c', ps: 1 }, []), ft = E.s5.paint.flat(tile);
    let lo = 1e9, hi = -1; for (let p = 0; p < ft.face.length; p++) if (ft.face[p] === 2 && ft.cls[p] === 5) { const g = ft.rgb[p * 3] / PAL5[1][0]; lo = Math.min(lo, g); hi = Math.max(hi, g); }
    ok('FRONT_TOP 0.92 / FRONT_FOOT 0.30 of maqueta.js = the tone range of a class-5 front face painted by E.s5.paint.flat (0.92 at the top, 0.62 at the foot)', Math.abs(hi - 0.92) < 0.03 && Math.abs(lo - 0.62) < 0.03, { lo, hi }); }
  lap('maqueta rows');
  /* ---------------------------------------------------------------- PARITY with E.s5.scene.build (the DAC rooms) */
  const fx = await require('./s5_fixture.js').setup(['s5/paint']), { S, terH, route, IDS } = fx, SCN = fx.E.s5.scene; lap('fixture');
  let compared = 0, bad = [];
  for (const conv of ['c', 'fondo', 'piso']) for (const id of IDS) { const sc = SCN.build(S, id, { terH, ps: 2, route, conv }); const mine = fx.E.s5.maqueta.paint({ CL: sc.CL, HT: sc.HT, BASE: sc.BASE, ter: sc.ter }, sc.Wc, sc.Hc, { conv, ps: 2 }, []);
    const A = sc.paint, B = mine.paint, same = A.OFF === B.OFF && A.Hp === B.Hp && A.Wp === B.Wp && Buffer.compare(Buffer.from(A.tid.buffer), Buffer.from(B.tid.buffer)) === 0 && Buffer.compare(Buffer.from(A.face.buffer), Buffer.from(B.face.buffer)) === 0 && Buffer.compare(Buffer.from(A.area.buffer), Buffer.from(B.area.buffer)) === 0;
    compared++; if (!same) { let nt = 0, nf = 0; for (let p = 0; p < A.tid.length; p++) { if (A.tid[p] !== B.tid[p]) nt++; if (A.face[p] !== B.face[p]) nf++; } bad.push({ conv, id, OFF: [A.OFF, B.OFF], dims: [A.Hp, A.Wp, B.Hp, B.Wp], nt, nf }); } }
  ok(`painter parity with E.s5.scene.build: tid / face / area / OFF / Hp / Wp identical, ${compared} cases (5 rooms x rows c, fondo, piso)`, bad.length === 0 && compared === 15, bad.slice(0, 4));
  lap('parity');
  console.log(`\n${pass} passed, ${fail} failed (${((Date.now() - t0) / 1000).toFixed(1)} s)`); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
