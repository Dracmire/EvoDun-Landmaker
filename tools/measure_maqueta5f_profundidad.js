/* STAGE 5, 5F maqueta, P4 (request of [U] 2026-12-09, README of 07-stage5 section 1.31): DEPTH AS DATA on the converted 3D. Library tools/maqueta_profundidad.js (definitions at its head). Reads the P3 pack (the committed one by default), measures, writes
   docs/crystallizers/07-stage5/proto_maqueta_5f/profundidad_pack/ (manifest.json cites the sha256 of the P3 manifest; the P3 folder is not touched). It paints nothing and adds nothing to the maqueta; every number is a measure, no verdict.
   `node tools/export_maqueta5f_profundidad.js [--check]` writes (or checks) the folder; the tests call `build(ctx, o)` (o = the hooks of the mutations). */
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto'), PK = require('./maqueta_capas_pack.js'), D = require('./maqueta_profundidad.js'), W = require('./maqueta_muros.js');
const ROOT = path.join(__dirname, '..'), P3 = path.join(ROOT, 'docs/crystallizers/07-stage5/proto_maqueta_5f/capas_pack');
exports.P3 = P3;
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex'), r4 = D.r4, r6 = (v) => Math.round(v * 1e6) / 1e6;
const csv = (rows, cols) => cols.map((c) => c[0]).join(',') + '\n' + rows.map((r) => cols.map(([, f]) => { const v = typeof f === 'function' ? f(r) : r[f]; return v === null || v === undefined ? '' : String(v).includes(',') ? '"' + v + '"' : String(v); }).join(',')).join('\n') + '\n';
const json = (o) => Buffer.from(JSON.stringify(o, null, 1) + '\n');

/* o = { packFiles (Map; default the committed P3 pack), conv ('fondo'), mutateCut (hook on a partition before it is written: the mutation test moves a cut), shift {flip, byZ}, zhOther (the hero plane is another one: the mutation test), poses, rooms (a list: a fast run) } */
exports.build = async function (ctx, o) {
  o = o || {}; const { E, K, d, et, S } = ctx, files = new Map(), put = (name, buf) => files.set(name, Buffer.isBuffer(buf) ? buf : Buffer.from(buf)), T0 = Date.now(), lap = {}; const tick = (k) => { lap[k] = Date.now() - T0; };
  const files3 = o.packFiles || PK.readDir(P3), rd = await PK.read(files3, E), man3 = rd.manifest, Wp = rd.Wp, Hp = rd.Hp, n = Wp * Hp, Wc = d.Wc, N = Wc * d.Hc;
  const C = K.convert(S, o.conv || 'fondo'), U = PK.compose(rd, {}), room = D.rooms(rd, ctx), LC = D.LCODE; tick('read');
  // ---- the fused frame as per-pixel arrays: layer code (255 none), element id, face, w, room (-2 not painted, -1 painted without room)
  const lay = new Uint8Array(n).fill(255), eid = new Int32Array(n).fill(-1), fz = U.Z, face = U.face, proom = new Int16Array(n).fill(-2), cache = new Map();
  for (let p = 0; p < n; p++) { if (!face[p]) continue; const own = U.owner[p], L = LC[own]; lay[p] = L; const id = own === 'pilares' ? U.pid[p] : U.tid[p]; eid[p] = id; proom[p] = own === 'pilares' ? (room.pilares.get(id) ?? -1) : room[own][id]; }
  let painted = 0, wmin = Infinity, wmax = -Infinity; for (let p = 0; p < n; p++) if (face[p]) { painted++; if (fz[p] < wmin) wmin = fz[p]; if (fz[p] > wmax) wmax = fz[p]; }
  // ---- the elements of the pack (w from the pack, never recomputed)
  const el = {}; for (const nme of D.LAYERS) { const c = rd.elements[nme]; if (nme === 'pilares') el[nme] = { id: c.id, w: c.cap.map((q) => q[2]), room: c.room, x: c.cx, y: c.cy }; else el[nme] = { id: c.i, w: c.w, room: nme === 'muros' ? c.i.map((i) => room.muros[i]) : c.room, x: c.x, y: c.y, walk: c.walk }; }
  const idToK = {}; for (const nme of D.LAYERS) { const m = new Map(); el[nme].id.forEach((id, k) => m.set(id, k)); idToK[nme] = m; }
  // ---- deep fragments
  const fr = D.fragments(ctx, C, null, Wp, Hp); tick('fragments');
  const hidden = { pix: [], w: [], layer: [], id: [] }, nTile = fr.n; let vTile = 0, mism = 0, wErr = { piso: 0, muros: 0, escaleras: 0 }, agree = 0, cmp = 0;
  for (let q = 0; q < nTile; q++) { const p = fr.pix[q], L = fr.layer[q]; if (lay[p] !== 3 && fr.winner[q]) { vTile++; cmp++; if (lay[p] === L && eid[p] === fr.id[q] && face[p] === fr.face[q]) agree++; else mism++; const e = Math.abs(fz[p] - fr.w[q]); if (e > wErr[D.LNAME[L]]) wErr[D.LNAME[L]] = e; } else { hidden.pix.push(p); hidden.w.push(fr.w[q]); hidden.layer.push(L); hidden.id.push(fr.id[q]); } }
  const pl = rd.layers.pilares; let pHidden = 0, pVis = 0; for (let p = 0; p < n; p++) if (pl.face[p]) { if (lay[p] === 3 && eid[p] === pl.id[p]) pVis++; else { pHidden++; hidden.pix.push(p); hidden.w.push(pl.Z[p]); hidden.layer.push(3); hidden.id.push(pl.id[p]); } }
  const nh = hidden.pix.length, hp = Int32Array.from(hidden.pix), hw = Float32Array.from(hidden.w), hl = Uint8Array.from(hidden.layer), hi = Int32Array.from(hidden.id);
  const rowStart = new Int32Array(Hp + 2); for (let q = 0; q < nh; q++) rowStart[((hp[q] / Wp) | 0) + 1]++; for (let y = 0; y < Hp; y++) rowStart[y + 1] += rowStart[y]; const byRow = new Int32Array(nh), fill = rowStart.slice(); for (let q = 0; q < nh; q++) byRow[fill[(hp[q] / Wp) | 0]++] = q;
  const deep = { fragments: nTile + pl.face.reduce((a, v) => a + (v ? 1 : 0), 0), visible: painted, hidden: nh, tileVisible: vTile, winnersAgree: agree, winnersCompared: cmp, winnersMismatch: mism, wMaxErrorWinners: { piso: r6(wErr.piso), muros: r6(wErr.muros), escaleras: r6(wErr.escaleras) }, pillarsVisible: pVis, pillarsHidden: pHidden };
  tick('deep');
  // ---- global parameters (Zh control = the median w of every floor element)
  const pisoW = Array.from(el.piso.w), wFloorMedian = D.median(pisoW);
  const zOf = (w, zmin) => w - zmin + D.HYP.Z_NEAR;
  // ---- the partitions of cajones
  const sampleStride = Math.max(1, Math.ceil(painted / D.HYP.KEY_SAMPLE)), sample = []; { let k = 0; for (let p = 0; p < n; p++) if (face[p]) { if (k % sampleStride === 0) sample.push(fz[p]); k++; } }
  const lloyd = D.lloyd3(sample), allPixW = []; for (let p = 0; p < n; p++) if (face[p]) allPixW.push(fz[p]);
  const parts = [{ id: 'capa', name: 'by layer (the five that exist)', method: 'layer', boxes: D.LAYERS.map((nm) => ({ name: nm })) },
    { id: 'k3', name: 'K = 3, A1\'s keys method (Lloyd 1D on the w of the painted pixels, sample stride ' + sampleStride + ')', method: 'lloyd3', params: { centres: lloyd.centres.map(r6), sampleStride, sampleSize: sample.length }, cuts: lloyd.cuts.map(r6) }];
  for (const N_ of [3, 4, 6]) { const v = D.valleys(allPixW, N_); parts.push({ id: 'huecos' + N_, name: 'natural gaps of the histogram of w, N = ' + N_, method: 'valleys', params: { binWidth: 1, smoothing: '3 bins', minSeparationBins: 10, found: v.found, wanted: v.wanted, prominence: v.prominence }, cuts: v.cuts.map(r6) }); }
  for (const p of parts) { if (p.method !== 'layer') { p.boxes = []; for (let k = 0; k <= p.cuts.length; k++) p.boxes.push({ name: 'c' + k, lo: k ? p.cuts[k - 1] : null, hi: k < p.cuts.length ? p.cuts[k] : null }); p.assignCuts = p.cuts.slice(); } if (o.mutateCut) o.mutateCut(p); }   // mutateCut moves the cut written in the file, not the assignment
  const boxOfEl = (p, layer, k) => p.method === 'layer' ? D.LAYERS.indexOf(layer) : D.boxOf(p.assignCuts, el[layer].w[k]);
  for (const p of parts) { p.assign = {}; for (const nm of D.LAYERS) p.assign[nm] = Array.from(el[nm].w, (w, k) => boxOfEl(p, nm, k)); }
  // pixel -> cajon (through the element that owns the pixel in the fused frame); fragments -> cajon (visible and hidden)
  const boxPx = (p) => { const out = new Int16Array(n).fill(-1); for (let q = 0; q < n; q++) if (face[q]) { const L = lay[q], nm = D.LNAME[L]; out[q] = p.assign[nm][idToK[nm].get(eid[q])]; } return out; };
  const partStats = [], residues = [];
  // global residue parameters
  const zminG = wmin, ZhC = zOf(wFloorMedian, zminG); let umaxG = 0; for (let q = 0; q < n; q++) if (face[q]) { const dd = Math.abs(1 / zOf(fz[q], zminG) - 1 / ZhC); if (dd > umaxG) umaxG = dd; } const KcG = D.HYP.KC_PX / umaxG, parG = { Zh: ZhC, Kc: KcG };
  for (const p of parts) { const pb = boxPx(p), nb = p.boxes.length, cntPx = new Int32Array(nb), layers = []; for (let k = 0; k < nb; k++) layers.push({}); const vals = []; for (let k = 0; k < nb; k++) vals.push([]);
    const Zs = [], bx = []; for (let q = 0; q < n; q++) if (pb[q] >= 0) { cntPx[pb[q]]++; vals[pb[q]].push(fz[q]); Zs.push(zOf(fz[q], zminG)); bx.push(pb[q]); }
    const ln = new Array(nb).fill(0).map(() => ({})); for (const nm of D.LAYERS) p.assign[nm].forEach((b) => { ln[b][nm] = (ln[b][nm] || 0) + 1; });
    const wr = new Array(nb).fill(0).map(() => ({ min: Infinity, max: -Infinity, ws: [] })); for (const nm of D.LAYERS) el[nm].w.forEach((w, k) => { const b = p.assign[nm][k], r = wr[b]; if (w < r.min) r.min = w; if (w > r.max) r.max = w; r.ws.push(w); });
    // occlusion: a hidden fragment of cajon j under the winner of cajon i
    const O = new Array(nb).fill(0).map(() => new Array(nb).fill(0)), totalFrag = new Array(nb).fill(0), hiddenFrag = new Array(nb).fill(0);
    const boxOfFrag = (L, id) => { const nm = D.LNAME[L]; return p.assign[nm][idToK[nm].get(id)]; };
    for (let q = 0; q < n; q++) if (face[q]) totalFrag[pb[q]]++;
    for (let q = 0; q < nh; q++) { const j = boxOfFrag(hl[q], hi[q]), i = pb[hp[q]]; totalFrag[j]++; hiddenFrag[j]++; if (i >= 0) O[i][j]++; }
    const residue = D.residue({ n: Zs.length, Z: Float64Array.from(Zs), box: Int16Array.from(bx) }, vals.map((v) => zOf(D.median(v), zminG)), parG, D.POSES);
    // the pixels counted only once: the pixel box map is a function; the check is in tools/maqueta_profundidad_checks.js
    partStats.push({ id: p.id, name: p.name, method: p.method, params: p.params || null, cuts: p.cuts || null, boxes: p.boxes.map((b, k) => ({ name: b.name, lo: b.lo === undefined ? null : b.lo, hi: b.hi === undefined ? null : b.hi, elements: ln[k], elementsTotal: Object.values(ln[k]).reduce((a, v) => a + v, 0), pixels: cntPx[k], pctPixels: r4(100 * cntPx[k] / painted), wMin: wr[k].ws.length ? r4(wr[k].min) : null, wMax: wr[k].ws.length ? r4(wr[k].max) : null, wMedian: wr[k].ws.length ? r4(D.median(wr[k].ws)) : null, pixelWMedian: vals[k].length ? r4(D.median(vals[k])) : null, fragments: totalFrag[k], hiddenFragments: hiddenFrag[k], pctHidden: totalFrag[k] ? r4(100 * hiddenFrag[k] / totalFrag[k]) : 0 })),
      occlusion: { note: 'O[i][j] = % of the fragments of cajon j (visible + hidden) that lie under a visible fragment of cajon i in the frame of pose 0', matrix: O.map((row, i) => row.map((v, j) => totalFrag[j] ? r4(100 * v / totalFrag[j]) : 0)), counts: O },
      residue: residue.map((r) => ({ pose: r.pose, boxes: r.boxes.map((b) => ({ n: b.n, max: r4(b.max), p95: r4(b.p95) })) })) });
    p.px = pb; }
  tick('cajones');
  // the cajon files (one per partition): the interval of w of each cajon and, per element, its cajon (the column lives HERE, not in the P3 elements)
  for (const p of parts) put(`cajones/cajones_${p.id}.json`, json({ format: D.FORMAT, partition: p.id, name: p.name, method: p.method, params: p.params || null, boxes: p.boxes.map((b) => ({ name: b.name, lo: b.lo === undefined ? null : b.lo, hi: b.hi === undefined ? null : b.hi })), cut: p.cuts || null, w: 'the w of the P3 pack (-T.w): piso, etiquetas, muros, escaleras = the centre of the top; pilares = the centre of the cap', elements: Object.fromEntries(D.LAYERS.map((nm) => [nm, { id: Array.from(el[nm].id), box: p.assign[nm] }])) }));
  // ---- per layer / per room ranges and histograms of w
  const hist = (a, bin) => { const h = {}; for (const v of a) { const k = Math.floor(v / bin) * bin; h[k] = (h[k] || 0) + 1; } return h; }, rng = (a) => ({ n: a.length, min: a.length ? r4(Math.min(...a)) : null, max: a.length ? r4(Math.max(...a)) : null, median: a.length ? r4(D.median(a)) : null });
  const wRanges = { frame: { painted, wMin: r4(wmin), wMax: r4(wmax) }, perLayer: {}, perRoom: {} };
  for (const nm of D.LAYERS) wRanges.perLayer[nm] = { ...rng(Array.from(el[nm].w)), hist5: hist(Array.from(el[nm].w), 5) };
  const byRoom = new Map(); for (const nm of D.LAYERS) el[nm].w.forEach((w, k) => { const r = el[nm].room[k]; if (!byRoom.has(r)) byRoom.set(r, []); byRoom.get(r).push(w); });
  for (const [r, a] of [...byRoom].sort((x, y) => x[0] - y[0])) wRanges.perRoom[r] = rng(a);
  put('cajones/w_rangos.json', json(wRanges));
  // ---- rooms and windows
  const fnRows = {}; for (const r of man3.functions.rows) fnRows[r.id] = r.fn.join('+') || 'sin declarar'; const fnOf = (r) => r < 0 ? 'sin sala' : (fnRows[r] || 'sin declarar');
  const rb = new Map(); for (let p = 0; p < n; p++) { const r = proom[p]; if (r < 0) continue; const y = (p / Wp) | 0, x = p - y * Wp; let b = rb.get(r); if (!b) { b = { x0: x, x1: x, y0: y, y1: y, px: 0 }; rb.set(r, b); } if (x < b.x0) b.x0 = x; if (x > b.x1) b.x1 = x; if (y < b.y0) b.y0 = y; if (y > b.y1) b.y1 = y; b.px++; }
  const roomList = [...rb.keys()].sort((a, b) => a - b).filter((r) => !o.rooms || o.rooms.includes(r));
  const walk = []; for (const nm of ['piso', 'escaleras']) el[nm].id.forEach((id, k) => { if (el[nm].walk[k]) walk.push({ nm, id, k, room: el[nm].room[k], x: el[nm].x[k], y: el[nm].y[k], w: el[nm].w[k] }); });
  const zminRoom = new Map(), recs = [], pose0 = D.POSES, masks = {}, noData = new Map(), winInfo = [];
  for (const [tx, ty] of pose0) masks[tx + ',' + ty] = new Uint8Array(n);
  for (const r of roomList) { const b = rb.get(r), x0 = Math.max(0, b.x0 - D.HYP.PAD), x1 = Math.min(Wp - 1, b.x1 + D.HYP.PAD), y0 = Math.max(0, b.y0 - D.HYP.PAD), y1 = Math.min(Hp - 1, b.y1 + D.HYP.PAD), Ww = x1 - x0 + 1, Hh = y1 - y0 + 1;
    let zmin = Infinity; const sil = new Uint8Array(Ww * Hh), inRoom = new Uint8Array(Ww * Hh), vx = [], vy = [], vw = []; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const p = y * Wp + x; if (!face[p]) continue; sil[(y - y0) * Ww + x - x0] = 1; if (proom[p] === r) inRoom[(y - y0) * Ww + x - x0] = 1; if (fz[p] < zmin) zmin = fz[p]; vx.push(x - x0); vy.push(y - y0); vw.push(fz[p]); }
    zminRoom.set(r, zmin); const vis = { n: vx.length, x: Int32Array.from(vx), y: Int32Array.from(vy), Z: Float64Array.from(vw, (w) => zOf(w, zmin)) };
    const hx = [], hy = [], hz = []; for (let y = y0; y <= y1; y++) for (let k = rowStart[y]; k < rowStart[y + 1]; k++) { const q = byRow[k], x = hp[q] - y * Wp; if (x >= x0 && x <= x1) { hx.push(x - x0); hy.push(y - y0); hz.push(zOf(hw[q], zmin)); } } const hid = { n: hx.length, x: Int32Array.from(hx), y: Int32Array.from(hy), Z: Float64Array.from(hz) };
    // the hero plane of the room: the w of the walkable cell nearest to the centroid (PRIMARY) / the median w of the floor (CONTROL)
    const hp_ = D.heroPlane(walk.filter((q) => q.room === r), wFloorMedian, { zhOther: o.zhOther }), whP = hp_.w, hero = hp_.cell;
    const variants = [{ name: 'primary', wh: whP === null ? wFloorMedian : whP }, { name: 'control', wh: wFloorMedian }];
    winInfo.push({ room: r, fn: fnOf(r), window: [x0, y0, Ww, Hh], silhouettePx: b.px, zmin: r4(zmin), hero: hero ? { layer: hero.nm, cell: [hero.x, hero.y], w: r4(hero.w) } : null, heroFallbackToControl: whP === null, visibleFragments: vis.n, hiddenFragments: hid.n });
    for (const v of variants) { const Zh = zOf(v.wh, zmin), uh = 1 / Zh; let umax = 0; for (let k = 0; k < vis.n; k++) { const dd = Math.abs(1 / vis.Z[k] - uh); if (dd > umax) umax = dd; } const par = { Zh, Kc: umax > 0 ? D.HYP.KC_PX / umax : 0 };
      for (const [tx, ty] of pose0) { const H_ = D.holes(vis, hid, { W: Ww, H: Hh }, par, tx, ty, sil, o.shift); let sp = 0, unc = 0, g = 0, a = 0, aG = 0, bG = 0, aA = 0, bA = 0; const mk = masks[tx + ',' + ty];
        for (let p = 0; p < Ww * Hh; p++) { if (!inRoom[p]) continue; sp++; if (!H_.unc[p]) continue; unc++; const wide = H_.cls[p] === 2, dat = H_.data[p] === 1; if (wide) { if (dat) aA++; else bA++; } else { if (dat) aG++; else bG++; }
          if (v.name === 'primary') { const gx = x0 + (p % Ww), gy = y0 + ((p / Ww) | 0), gp = gy * Wp + gx; mk[gp] = wide ? (dat ? 3 : 4) : (dat ? 1 : 2);
            if (!dat) { const key = lay[gp] * 16777216 + eid[gp]; let t = noData.get(r + ':' + key); if (!t) { t = { room: r, layer: lay[gp], id: eid[gp], maxPx: 0, poses: 0, sumPx: 0, byPose: new Map() }; noData.set(r + ':' + key, t); } t.byPose.set(tx + ',' + ty, (t.byPose.get(tx + ',' + ty) || 0) + 1); } } }
        recs.push({ room: r, fn: fnOf(r), variant: v.name, pose: [tx, ty], silhouettePx: sp, holePx: unc, grietaDatos: aG, grietaSinDatos: bG, anchoDatos: aA, anchoSinDatos: bA, Zh: r4(Zh), Kc: r4(par.Kc) }); } } }
  tick('huecos');
  // no data, per element (layer, room, cell): the worst pose
  const ndRows = []; for (const t of noData.values()) { let mx = 0, mp = '', tot = 0; for (const [ps, c] of t.byPose) { tot += c; if (c > mx || (c === mx && ps < mp)) { mx = c; mp = ps; } } const nm = D.LNAME[t.layer], k = idToK[nm].get(t.id), x = nm === 'pilares' ? el.pilares.x[k] : el[nm].x[k], y = nm === 'pilares' ? el.pilares.y[k] : el[nm].y[k]; ndRows.push({ layer: nm, room: t.room, fn: fnOf(t.room), id: t.id, x, y, maxPx: mx, atPose: mp, poses: t.byPose.size }); }
  ndRows.sort((a, b) => (a.layer < b.layer ? -1 : a.layer > b.layer ? 1 : a.room - b.room || a.id - b.id));
  // ---- jumps and creases on the frame of pose 0
  const ZP = (p, r) => zOf(fz[p], zminRoom.has(r) ? zminRoom.get(r) : wmin), pairs = new Map(), crease = new Map(), lname = (L) => D.LNAME[L];
  const visit = (p, q) => { if (!face[p] || !face[q]) return; const a = lay[p] * 16777216 + eid[p], b = lay[q] * 16777216 + eid[q];
    const f1 = face[p], f2 = face[q]; if ((f1 === 1 && (f2 === 2 || f2 === 3)) || (f2 === 1 && (f1 === 2 || f1 === 3))) { const t = f1 === 1 ? f2 : f1, la = lname(lay[p]), lb = lname(lay[q]), key = (la < lb ? la + '/' + lb : lb + '/' + la) + ' | ' + (t === 2 ? 'tapa-cara sur' : 'tapa-cara este'); crease.set(key, (crease.get(key) || 0) + 1); }
    if (a === b) return; const near = fz[p] <= fz[q] ? p : q, rr = proom[near], za = ZP(p, rr), zb = ZP(q, rr); if (!D.jump(za, zb)) return;
    const lo = Math.min(a, b), hi_ = Math.max(a, b), key = lo * 67108864 + hi_; let t = pairs.get(key); if (!t) { t = { a: lo, b: hi_, edges: 0, maxDw: 0, room: proom[near], dwNear: 0 }; pairs.set(key, t); } t.edges++; const dw = Math.abs(fz[p] - fz[q]); if (dw > t.maxDw) t.maxDw = dw; };
  for (let y = 0; y < Hp; y++) for (let x = 0; x < Wp; x++) { const p = y * Wp + x; if (x + 1 < Wp) visit(p, p + 1); if (y + 1 < Hp) visit(p, p + Wp); }
  const cellOf = (key) => { const L = Math.floor(key / 16777216), id = key - L * 16777216, nm = lname(L), k = idToK[nm].get(id); return { layer: nm, id, x: nm === 'pilares' ? el.pilares.x[k] : el[nm].x[k], y: nm === 'pilares' ? el.pilares.y[k] : el[nm].y[k] }; };
  const jumpRows = [...pairs.values()].sort((u, v) => u.a - v.a || u.b - v.b).map((t) => { const A = cellOf(t.a), B = cellOf(t.b); return { layerA: A.layer, xA: A.x, yA: A.y, layerB: B.layer, xB: B.x, yB: B.y, room: t.room, fn: fnOf(t.room), edges: t.edges, maxDw: r4(t.maxDw), pair: A.layer < B.layer ? A.layer + '/' + B.layer : B.layer + '/' + A.layer }; });
  const jt = {}, jf = {}; for (const r of jumpRows) { const k = r.pair; (jt[k] = jt[k] || { pairs: 0, edges: 0 }); jt[k].pairs++; jt[k].edges += r.edges; const k2 = r.pair + ' | ' + r.fn; (jf[k2] = jf[k2] || { pairs: 0, edges: 0 }); jf[k2].pairs++; jf[k2].edges += r.edges; }
  tick('saltos');
  // ---- section 4.1: the Z of the pass today (row c, ZH 3.0) against the exact w of T.fwd
  const Tc = E.s5.xform.make('c', { ps: 1, ox: 0, oy: 0, zGain: 3.0 }), Tf = C.T, A = 71 * Math.PI / 180, objs = [['hero (4 cells)', 4], ['terrace jump (5.81)', 5.81], ['wall (5.81)', 5.81], ['pillar (7.77)', 7.77]];
  const zRows = objs.map(([name, h]) => { const c = Math.abs(Tc.w(0, 0, h) - Tc.w(0, 0, 0)), f = Math.abs(Tf.w(0, 0, h) - Tf.w(0, 0, 0)), Z0 = 100, kc = KcG, u = (dz) => 1 / (Z0 + dz); return { object: name, h, dZ_pass_today: r4(c), dZ_exact_w: r4(f), error: r4(c - f), errorPct: r4(100 * (c - f) / f), pxAtPose15: r4(kc * Math.abs(u(c) - u(f)) * 1.5), note: 'px = Kc |1 / (Z0 + dZ_today) - 1 / (Z0 + dZ_exact)| 1.5 at Z0 = 100, Kc of the whole frame' }; });
  const cosA = Math.cos(A), sinA = Math.sin(A), zhClaim = { ZH: 3.0, oneOverCos71: r6(1 / cosA), relativeDifferencePct: r4(100 * Math.abs(3.0 - 1 / cosA) / (1 / cosA)), claimed: '<= 0.7 %', holds: Math.abs(3.0 - 1 / cosA) / (1 / cosA) * 100 <= 0.7,
    heightToGroundGain: { passToday_row_c: r4(sinA * 3.0 / cosA), exact_row_fondo: r4(Math.abs(Tf.w(0, 0, 1) - Tf.w(0, 0, 0)) / Math.abs(Tf.w(0, 1, 0) - Tf.w(0, 0, 0))) }, groundPerCell: { passToday_row_c: r4(Math.abs(Tc.w(0, 1, 0) - Tc.w(0, 0, 0))), exact_row_fondo: r4(Math.abs(Tf.w(0, 1, 0) - Tf.w(0, 0, 0))) } };
  // ---- assemble the results
  const poseKey = (p) => p[0] + ',' + p[1];
  const sens = []; for (const r of roomList) { for (const p of pose0) { const a = recs.find((q) => q.room === r && q.variant === 'primary' && poseKey(q.pose) === poseKey(p)), b = recs.find((q) => q.room === r && q.variant === 'control' && poseKey(q.pose) === poseKey(p)); if (a && b) sens.push({ room: r, pose: p, primaryPct: a.silhouettePx ? r4(100 * a.holePx / a.silhouettePx) : 0, controlPct: b.silhouettePx ? r4(100 * b.holePx / b.silhouettePx) : 0, deltaPct: r4((b.silhouettePx ? 100 * b.holePx / b.silhouettePx : 0) - (a.silhouettePx ? 100 * a.holePx / a.silhouettePx : 0)) }); } }
  const R = { format: D.FORMAT, hyp: D.HYP, zh: D.ZH, poses: pose0, deep, wFloorMedian: r4(wFloorMedian), global: { wMin: r4(wmin), Kc: r4(KcG), ZhControl: r4(ZhC) }, partitions: partStats, windows: winInfo, holes: recs, sensitivity: sens, noData: ndRows, jumps: { total: jumpRows.length, byPair: jt, byPairAndFunction: jf, creases: Object.fromEntries([...crease].sort(([a], [b]) => (a < b ? -1 : 1))) }, section41: { rows: zRows, claim: zhClaim } };
  put('huecos/huecos.json', json({ format: D.FORMAT, hyp: D.HYP, zh: D.ZH, poses: pose0, windows: winInfo, records: recs, sensitivity: sens }));
  put('huecos/huecos.csv', csv(recs, [['room', 'room'], ['fn', 'fn'], ['variant', 'variant'], ['tx', (r) => r.pose[0]], ['ty', (r) => r.pose[1]], ['silhouette_px', 'silhouettePx'], ['hole_px', 'holePx'], ['hole_pct', (r) => r.silhouettePx ? r4(100 * r.holePx / r.silhouettePx) : 0], ['grieta_con_datos', 'grietaDatos'], ['grieta_sin_datos', 'grietaSinDatos'], ['ancho_con_datos', 'anchoDatos'], ['ancho_sin_datos', 'anchoSinDatos'], ['Zh', 'Zh'], ['Kc', 'Kc']]));
  put('huecos/sensibilidad_zh.csv', csv(sens, [['room', 'room'], ['tx', (r) => r.pose[0]], ['ty', (r) => r.pose[1]], ['primary_pct', 'primaryPct'], ['control_pct', 'controlPct'], ['delta_pct', 'deltaPct']]));
  put('huecos/no_hay_dato.csv', csv(ndRows, [['layer', 'layer'], ['room', 'room'], ['fn', 'fn'], ['cell_x', 'x'], ['cell_y', 'y'], ['id', 'id'], ['max_px_at_one_pose', 'maxPx'], ['pose_of_max', 'atPose'], ['poses', 'poses']]));
  for (const [k, m] of Object.entries(masks)) put(`huecos/mascaras/mask_${k.replace(',', '_').replace('-', 'm').replace('-', 'm')}.png`, PK.png(Wp, Hp, 1, 8, m));
  put('saltos/saltos.json', json({ format: D.FORMAT, definition: 'two 4-adjacent painted pixels of different elements with |ln Za - ln Zb| > 0.04 (A1 JUMP_LN, PROV); Z from the window of the room of the nearer pixel', total: jumpRows.length, byPair: jt, byPairAndFunction: jf, creases: R.jumps.creases }));
  put('saltos/saltos_pares.csv', csv(jumpRows, [['pair', 'pair'], ['layer_a', 'layerA'], ['x_a', 'xA'], ['y_a', 'yA'], ['layer_b', 'layerB'], ['x_b', 'xB'], ['y_b', 'yB'], ['room', 'room'], ['fn', 'fn'], ['edge_px', 'edges'], ['max_dw', 'maxDw']]));
  put('saltos/pliegues.csv', csv(Object.entries(R.jumps.creases), [['layers | transition', (r) => r[0]], ['edges', (r) => r[1]]]));
  for (const p of partStats) { put(`cajones/cajones_${p.id}_estadisticas.csv`, csv(p.boxes.map((b, k) => ({ ...b, k })), [['box', 'name'], ['w_lo', 'lo'], ['w_hi', 'hi'], ['elements', 'elementsTotal'], ['pixels', 'pixels'], ['pct_pixels', 'pctPixels'], ['w_min', 'wMin'], ['w_max', 'wMax'], ['w_median', 'wMedian'], ['pct_fragments_hidden', 'pctHidden'], ['layers', (r) => Object.entries(r.elements).map(([a, b]) => a + ':' + b).join(' ')]])); put(`cajones/cajones_${p.id}_residuo.csv`, csv(p.residue.flatMap((r) => r.boxes.map((b, k) => ({ tx: r.pose[0], ty: r.pose[1], box: p.boxes[k].name, ...b }))), [['tx', 'tx'], ['ty', 'ty'], ['box', 'box'], ['pixels', 'n'], ['max_px', 'max'], ['p95_px', 'p95']])); }
  put('cierres/z_pase_vs_w.csv', csv(zRows, [['object', 'object'], ['h_cells', 'h'], ['dZ_pass_today', 'dZ_pass_today'], ['dZ_exact_w', 'dZ_exact_w'], ['error', 'error'], ['error_pct', 'errorPct'], ['px_at_pose_1.5', 'pxAtPose15']]));
  put('cierres/z_pase_vs_w.json', json(R.section41));
  const manifest = { format: D.FORMAT, source: { p3_manifest_sha256: sha(files3.get('manifest.json')), p3_format: man3.format, row: man3.row, note: 'w read from the P3 pack; the P3 folder is not modified' }, constants: { hyp: D.HYP, provisional: 'A1\'s values (src/s5/depth.js), used as PROV; A1 itself is never called', zh: D.ZH }, poses: pose0, global: R.global, deep, partitions: parts.map((p) => ({ id: p.id, name: p.name, method: p.method, cuts: p.cuts || null, boxes: p.boxes.length })), rooms: roomList.length, files: {} };
  const tmpR = R; tmpR.timeMs = lap;
  return { files, manifest, R, mem: { U, lay, eid, proom, fz, face, parts, el, idToK, rd, Wp, Hp, n, wmin, zminG, parG, fr, hidden: { hp, hw, hl, hi }, fnOf, painted, C } }; };

/* the manifest lists the sha256 of every other file; written after the files exist */
exports.finish = function (B) { const m = B.manifest; for (const [k, v] of [...B.files].sort(([a], [b]) => (a < b ? -1 : 1))) m.files[k] = { bytes: v.length, sha256: sha(v) }; B.files.set('manifest.json', json(m)); return B; };
exports.sha = sha;
exports.write = function (dir, files) { for (const [name, buf] of files) { const f = path.join(dir, name); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, buf); } };
exports.readDir = function (dir) { const m = new Map(), walk = (rel) => { for (const e of fs.readdirSync(path.join(dir, rel), { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) { const r = rel ? rel + '/' + e.name : e.name; if (e.isDirectory()) walk(r); else m.set(r, fs.readFileSync(path.join(dir, r))); } }; walk(''); return m; };
