/* STAGE 5, 5F maqueta, P7 "PINTURA POR CAPAS" (request of [U] 2026-12-09 22:50): the CHECKS of src/s5/maqueta_pintura.js (the painted stack, pure) and src/s5/maqueta_pintura_prof.js (the depth layers) as functions of a loaded state.
   tools/test_maqueta5f_pintura.js asserts them, tools/test_maqueta5f_pintura_mut.js breaks the SOURCE on purpose (`setup({ patch })`, texts that must occur exactly once) and sees them go red, tools/export_maqueta5f_pintura.js builds the pack with the same state.
   Nothing here writes the maqueta (data/, the npz, capas_pack, profundidad_pack): everything is read.
   KEYS: G2 the flat stack = the fused frame byte for byte (+ the table of inversions and parts) - G3a the painted stack = F_pint - G3b alpha only on the footprint and the whole footprint covered - G3c the painting reads no depth (static + a shifted w / a changed g change nothing)
   - G3d no contact shadow (a floor top has one colour per (terrace, sub-level, checker)) - G4a the composite of every combination = A1 at pose (0, 0) within 1 level (+ K, + the w of P5) - G4b alpha only where the painted layer is seen - G4c halo 0 px
   - G4d two Zh, the same frame - G4e two runs, the same sha256 - G4f edgeK 0 draws no line - G4g the difference table between combinations (informed, never asserted). */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');
const CH = require('./maqueta_depth_checks.js');
const ROOT = path.join(__dirname, '..');
exports.ROOT = ROOT;
exports.KEYS = ['G2', 'G3a', 'G3b', 'G3c', 'G3d', 'G4a', 'G4b', 'G4c', 'G4d', 'G4e', 'G4f', 'G4g'];
/* the constants of the go (B4), written here a second time on purpose: the test compares them with PT.COMBOS and PT.KW */
exports.LITERAL = {
  combos: [{ id: 'c1_sutil', K: 2, g: 1, edgeK: 0 }, { id: 'c2_base', K: 3, g: 1, edgeK: 0 }, { id: 'c3_marcado', K: 4, g: 3 * Math.SQRT2, edgeK: 0.5 }],
  kw: { light: 0.4, core: 0.55, bl: [8, 24], ao: 0.8, ao_s: 10, fog: 0.5, edges: true, fast: true, kj: 0.65, kc: 0.45, efloor: 0.35, dark_max: 0.5 }
};
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex'), u8 = (a) => Buffer.from(a.buffer, a.byteOffset, a.byteLength);
exports.sha = sha;
const MODS = ['maqueta_pintura', 'maqueta_pintura_prof'];

/* setup(patch): src/ loaded as the viewer loads it (tools/maqueta_depth_checks.js) + the two P7 modules, with optional text patches [{ file: 's5/maqueta_pintura', from, to }] (each `from` once) */
exports.setup = async function (patch) {
  patch = patch || []; const cx0 = await CH.setup(patch.filter((p) => !MODS.some((m) => p.file === 's5/' + m)));
  const srcs = {};
  for (const m of MODS) { let src = fs.readFileSync(path.join(ROOT, 'src/s5', m + '.js'), 'utf8');
    for (const p of patch) if (p.file === 's5/' + m) { const n = src.split(p.from).length - 1; if (n !== 1) throw new Error(`patch of ${m}: the text occurs ${n} times, not once`); src = src.replace(p.from, () => p.to); }
    srcs[m] = src; vm.runInThisContext(src, { filename: m }); }
  const E = window.EVO, PT = E.s5.maqueta.pintura, PTP = PT.prof, { C, scU, F } = cx0, ctx = PT.create(C, scU, F), els = ctx._els = PT.elements(ctx), plan = ctx._plan = PT.groups(ctx, els);
  const S = Object.assign(cx0, { PT, PTP, ctx, els, plan, runs: {}, ms: {}, src: {} }); S.src.pintura = srcs.maqueta_pintura; const t = (k, f) => { const t0 = Date.now(), r = f(); S.ms[k] = Date.now() - t0; return r; };
  S.fp = t('paintFrame', () => PT.paintFrame(ctx, els)); S.paint = t('stackPaint', () => PT.stack(ctx, 'paint', plan)); S.paintComp = PT.compose(ctx, S.paint.layers);
  S.flatStack = () => S.flat || (S.flat = t('stackFlat', () => PT.stack(ctx, 'flat', plan)));
  return S;
};
/* the stack of ONE combination: every painted layer, then its affine depth layer, then its "ajuste" layer */
exports.interleave = function (painted, depth) { const out = []; painted.forEach((L, k) => { out.push(L); for (const d of depth) if (d.capaIndex === k && !d.ajuste) out.push(d); for (const d of depth) if (d.capaIndex === k && d.ajuste) out.push(d); }); return out; };
/* run one combination: the three passes (real, black, white), the decomposition, the composite. Cached in S.runs. */
exports.run = function (S, id) {
  if (S.runs[id]) return S.runs[id]; const { PT, PTP, ctx } = S, combo = PT.COMBOS.find((c) => c.id === id); let t = Date.now();
  const res = PTP.drain(PTP.combo(ctx, S.fp, combo)), tPass = Date.now() - t; t = Date.now(); const dec = PTP.decompose(ctx, S.paint.layers, S.fp, res, combo, S.paintComp.owner), tDec = Date.now() - t;
  const all = exports.interleave(S.paint.layers, dec.layers), times = [], comp = PT.compose(ctx, all, null, times);
  return (S.runs[id] = { combo, res, dec, all, comp, times, ms: { pass: tPass, decompose: tDec } });
};

/* ---------------------------------------------------------------------------------------------------------------------------------------------- B-G2 */
exports.g2 = function (S) {
  const { PT, ctx, els, plan } = S, fs2 = S.flatStack(), c = PT.compose(ctx, fs2.layers), ref = PT.fusedFrame(ctx); let diff = 0; for (let i = 0; i < ref.length; i++) if (c.rgb[i] !== ref[i]) diff++;
  const inv = PT.inversions(ctx, els), by = {}; for (const l of plan.layers) by[l.cls] = (by[l.cls] || 0) + 1;
  return { ok: diff === 0, diff, layers: fs2.layers.length, byClass: by, inversions: inv, parts: { elements: els.length, initialGroups: plan.initial, rounds: plan.rounds, groups: plan.groups.length, layers: plan.layers.length } };
};
/* ---------------------------------------------------------------------------------------------------------------------------------------------- B-G3 */
exports.g3a = function (S) { const { ctx, fp, paintComp } = S; let diff = 0; for (let i = 0; i < fp.rgb.length; i++) if (paintComp.rgb[i] !== fp.rgb[i]) diff++; return { ok: diff === 0, diff, layers: S.paint.layers.length }; };
exports.g3b = function (S) {
  const { PT, ctx, els, plan, paint } = S, n = ctx.n; let outside = 0, missing = 0, layers = 0;
  plan.layers.forEach((l, k) => { const L = paint.layers[k], fpn = PT.footprint(ctx, els, l.ids), want = new Uint8Array(n); for (const p of fpn.p) want[p] = 1; const have = new Uint8Array(n);
    for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) if (L.rgba[(y * L.w + x) * 4 + 3]) have[(y + L.y0) * ctx.Wp + x + L.x0] = 1;
    for (let p = 0; p < n; p++) { if (have[p] && !want[p]) outside++; if (want[p] && !have[p]) missing++; } layers++; });
  const { owner } = S.paintComp; let covered = 0, hidden = 0; for (let p = 0; p < n; p++) if (owner[p] >= 0) covered++; for (const L of paint.layers) hidden += L.count; hidden -= covered;
  return { ok: outside === 0 && missing === 0, outside, missing, layers, visiblePx: covered, hiddenPx: hidden };
};
const stripComments = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"\\])\/\/.*$/gm, '$1');
exports.g3c = function (S) {
  const { PT, ctx, els, fp } = S, src = stripComments(S.src.pintura), bad = [];   // the text that was LOADED (a patched copy in the mutation tests), not the file on disk
  const RX = [/\bDEP\b/, /E\.depth\b/, /\.Z\b/, /\bprof\b/, /\bZ_NEAR\b/, /\bT\.w\b/, /\bT\.inv\w*\b/, /\bwmin\b/, /require\(/, /\bgain\b/];
  for (const r of RX) if (r.test(src)) bad.push(String(r));
  // dynamic: add a constant to every w, change the gain term of the camera: the paint does not move
  const T2 = Object.create(ctx.T); T2.w = (...a) => ctx.T.w(...a) + 7; T2.M = ctx.T.M.map((r) => r.slice()); T2.M[2][2] *= 2; const ctx2 = Object.assign({}, ctx, { T: new Proxy(T2, { get: (t, k) => (k === 'w' ? t.w : (typeof ctx.T[k] === 'function' ? ctx.T[k].bind(ctx.T) : t[k])) }) });
  const fp2 = PT.paintFrame(ctx2, els); let diff = 0; for (let i = 0; i < fp.rgb.length; i++) if (fp2.rgb[i] !== fp.rgb[i]) diff++;
  return { ok: !bad.length && diff === 0, forbidden: bad, shifted: diff };
};
exports.g3d = function (S) {
  const { ctx, els, fp } = S, groups = new Map(); let tiles = 0;
  for (let p = 0; p < ctx.n; p++) { const k = fp.seen[p]; if (k < 0 || fp.face[p] !== 1) continue; const el = els[k]; if (el.kind !== 'cell' || el.layer !== 'piso') continue;
    const key = el.e.ter + '|' + el.sub.toFixed(4) + '|' + ((el.x + el.y) & 1), col = fp.rgb[p * 3] + ',' + fp.rgb[p * 3 + 1] + ',' + fp.rgb[p * 3 + 2]; let g = groups.get(key); if (!g) groups.set(key, g = new Set()); g.add(col); tiles++; }
  const bad = [...groups].filter(([k, g]) => g.size > 1).map(([k, g]) => k + ':' + g.size); return { ok: bad.length === 0, classes: groups.size, floorTopPx: tiles, bad: bad.slice(0, 8) };
};
/* ---------------------------------------------------------------------------------------------------------------------------------------------- B-G4 */
exports.g4a = function (S, id) {
  const { PT, ctx, cx, MD, DEP } = S, r = exports.run(S, id), lit = exports.LITERAL.combos.find((c) => c.id === id), { res, comp } = r;
  let mx = 0, nd = 0, tot = 0; for (let p = 0; p < ctx.n; p++) { if (!res.geo.painted[p]) continue; tot++; let e = 0; for (let c = 0; c < 3; c++) e = Math.max(e, Math.abs(comp.rgb[p * 3 + c] - res.Y[p * 3 + c])); if (e > mx) mx = e; if (e > 1) nd++; }
  // the constants of the combination = the go's; the keys of the pass = K; the w of the painted pixels = the w of P5 (MD.wGain) except the rails (which P5 does not have)
  const cmpC = JSON.stringify(PT.COMBOS.find((c) => c.id === id)) === JSON.stringify(Object.assign({ nombre: r.combo.nombre }, lit)) || (r.combo.K === lit.K && r.combo.g === lit.g && r.combo.edgeK === lit.edgeK);
  const keysOk = res.info.keys.length === lit.K; let worstW = 0, nw = 0; const geo = res.geo, CROP = DEP.HYP.CROP, W = geo.W;
  for (let p = 0; p < ctx.n; p += 7) { if (!geo.painted[p]) continue; const k = S.fp.seen[p]; if (S.els[k].kind === 'rail') continue; const y = (p / ctx.Wp) | 0, x = p - y * ctx.Wp, q = (y + CROP) * W + x + CROP; const want = MD.wGain(cx, p, cx.flatF, lit.g) - geo.wmin + DEP.HYP.Z_NEAR; const e = Math.abs(geo.prof[q] - want); if (e > worstW) worstW = e; nw++; }
  const hist = {}; for (const k of Object.keys(r.dec.stats)) hist[k] = r.dec.stats[k];
  return { ok: mx <= 1 && cmpC && keysOk && worstW < 0.05, max: mx, differing: nd, painted: tot, pctDiff: +(100 * nd / tot).toFixed(4), constantsOk: cmpC, keys: res.info.keys.length, keysOk, wCheckedPx: nw, wWorst: worstW, stats: hist, layers: r.dec.layers.length };
};
exports.g4b = function (S, id) {
  const r = exports.run(S, id), owner = S.paintComp.owner, { ctx } = S; let outside = 0, layers = 0;
  for (const d of r.dec.layers) { layers++; for (let y = 0; y < d.h; y++) for (let x = 0; x < d.w; x++) { if (!d.rgba[(y * d.w + x) * 4 + 3]) continue; const p = (y + d.y0) * ctx.Wp + x + d.x0; if (owner[p] !== d.capaIndex) outside++; } }
  return { ok: outside === 0, outside, layers };
};
exports.g4c = function (S, id) { const r = exports.run(S, id); return { ok: r.res.info.holesPct === 0 && r.res.info.wideHolesPct === 0, holesPct: r.res.info.holesPct, wideHolesPct: r.res.info.wideHolesPct }; };
const realPass = (S, id, o, kwf) => { const { PT, PTP, ctx } = S, combo = PT.COMBOS.find((c) => c.id === id), geo = o.geo || PTP.geometry(ctx, S.fp, combo.g), F = S.fp.rgb, k0 = PTP.kw;
  if (kwf) PTP.kw = (c) => kwf(k0(c)); try { return PTP.drain(PTP.pass(ctx, geo, combo, (p) => [F[p * 3], F[p * 3 + 1], F[p * 3 + 2]], o)); } finally { PTP.kw = k0; } };
exports.g4d = function (S, id) { const a = realPass(S, id, {}), b = realPass(S, id, { Zh: 60 }), c = realPass(S, id, { Zh: 200 }), h = (r) => sha(u8(r.rgb)); return { ok: h(a) === h(b) && h(b) === h(c), sha: [h(a), h(b), h(c)].map((s) => s.slice(0, 12)) }; };
exports.g4e = function (S, id) { const a = realPass(S, id, {}), b = realPass(S, id, {}), r = S.runs[id]; return { ok: sha(u8(a.rgb)) === sha(u8(b.rgb)) && (!r || sha(u8(a.rgb)) === sha(u8(r.res.Y))), sha: sha(u8(a.rgb)).slice(0, 12) }; };
exports.g4f = function (S, id) { const a = realPass(S, id, {}), b = realPass(S, id, {}, (kw) => Object.assign({}, kw, { edges: false })), diff = (() => { let d = 0; for (let i = 0; i < a.rgb.length; i++) if (a.rgb[i] !== b.rgb[i]) d++; return d; })(); return { ok: diff === 0, diff, edgePct: a.edgePct }; };
exports.g4g = function (S, ids) {
  const out = [], { ctx } = S; for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) { const A = exports.run(S, ids[i]), B = exports.run(S, ids[j]); let sum = 0, gt4 = 0, tot = 0;
    for (let p = 0; p < ctx.n; p++) { if (!A.res.geo.painted[p]) continue; let e = 0; for (let c = 0; c < 3; c++) e += Math.abs(A.res.Y[p * 3 + c] - B.res.Y[p * 3 + c]); e /= 3; sum += e; if (e > 4) gt4++; tot++; }
    out.push({ a: ids[i], b: ids[j], meanAbsDY: +(sum / tot).toFixed(3), pctGt4: +(100 * gt4 / tot).toFixed(3) }); }
  return out;
};
