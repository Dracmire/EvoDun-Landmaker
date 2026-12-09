/* STAGE 5, 5F maqueta, P4 (request of [U] 2026-12-09): DEPTH AS DATA on the converted 3D (row `fondo`, example `proto_maqueta_5f_capas`). It MEASURES, it paints nothing, it adds nothing to the maqueta, it never calls A1 (src/s5/depth.js works on the painted frame: "2D first"); it only
   borrows A1's constants as PROVISIONAL (HYP below). The depth of a point is its w = -T.w (the Z of the frame, already in the P3 pack); the A1 Z of the pass is Z = w - w_min + Z_NEAR.
   DEFINITIONS (as implemented; the README 1.31 repeats them):
   - FRAGMENT: one pixel of one face (top / south / east) of one element. The frame of main (and of the P3 pack) keeps the WINNER of each pixel; the HIDDEN fragments are the others. They come from the SAME polygons and the SAME painter order as K.paint (E.s5.scene.polyRows over e.top / e.south / e.east, elements
     by seq), with w from the plane of the face (top: the pixel on z = z; south: on y + 1; east: on x + 1), exactly the formulas of paint.js for a plain tile. Stair slopes and the shaft of a pillar are not re-derived: the pillars come from their layer-alone buffer (exact), the stairs use the plane of their top (the winners are compared with the pack, see G2g).
   - POSE (tx, ty): a fragment moves by -Kc (1 / Z - 1 / Zh) (tx, ty) px (A1's law, the sub-sample splat of A1 at SS = 3: nearest u per pixel, round half to even, NO fill of any kind). Z = w - w_min(window) + 84; Kc = 24 px / max |u - uh| over the visible fragments of the window; the window of a room = the box of its
     pixels in the frame of pose 0 + PAD 40 px (A1's). Zh = the w of the walkable floor / stair cell nearest to the centroid of the room (PRIMARY); CONTROL = the median w of all the floor elements (`ZH` below, one place).
   - COVERED pixel: at least one of its 9 sub-samples receives a visible fragment. HOLE: an uncovered pixel of the silhouette of the frame of pose 0. GRIETA: a hole pixel NOT inside a fully uncovered 4 x 4 square (width <= 3 px); HUECO ANCHO: inside one (the morphological opening by a 4 x 4 square).
     DATA BEHIND (a): a hidden fragment of the window lands on the pixel; NO DATA (b): none does.
   - CAJON: an interval of w; an element belongs to the cajon that holds its w (the centre of its top, from the pack; a pillar: its cap); a pixel belongs to the cajon of the element that owns it in the fused frame.
   - RESIDUE of a rigid plane: |m(w of the pixel) - m(median w of its cajon)| |t| px, m(w) = -Kc (1 / Z - 1 / Zh), global Z / Kc / Zh (control Zh).
   - JUMP: two 4-adjacent painted pixels of DIFFERENT elements with |ln Za - ln Zb| > 0.04 (A1's JUMP_LN; Z from the window of the room of the nearer pixel). CREASE: two 4-adjacent pixels with faces {top, south} or {top, east}, counted by layer pair. */
'use strict';
const D = exports;
D.FORMAT = 'evodun-maqueta-profundidad-pack/0.1';
D.HYP = { Z_NEAR: 84, KC_PX: 24, JUMP_LN: 0.04, SS: 3, PAD: 40, KEY_SAMPLE: 60000, SQ: 4 };   // A1's constants (PROV), tools do not change them
D.ZH = { primary: 'the w of the walkable floor / stair cell nearest to the centroid of the room', control: 'the median w of every floor element' };
D.POSES = [[-1, -1], [0, -1], [1, -1], [-1, 0], [0, 0], [1, 0], [-1.5, 0], [1.5, 0], [0, 0.5], [-1.5, -1], [1.5, -1], [-1.5, 0.5], [1.5, 0.5]];   // the grid of 6 (x -1 0 1, y -1 0) + the ends of the wide range of V6 (x +-1.5, y -1 up .. 0.5 down)
D.LAYERS = ['piso', 'etiquetas', 'muros', 'escaleras', 'pilares'];   // the order of the P3 pack
D.TILE = ['piso', 'muros', 'escaleras'];
const LCODE = { piso: 0, muros: 1, escaleras: 2, pilares: 3 }, LNAME = ['piso', 'muros', 'escaleras', 'pilares'];
D.LCODE = LCODE; D.LNAME = LNAME;
const r4 = (v) => Math.round(v * 1e4) / 1e4, r6 = (v) => Math.round(v * 1e6) / 1e6;
D.r4 = r4;

/* ---------------------------------------------------------------- the law: where a fragment goes. o.flip / o.byZ are the test hooks of the mutations (never used by the real run) */
D.shift = function (Z, Zh, Kc, tx, ty, o) {
  o = o || {}; let m = o.byZ ? -Kc * (Z - Zh) : -Kc * (1 / Z - 1 / Zh); if (o.flip) m = -m; return [m * tx, m * ty]; };
const rint = (v) => { const f = Math.floor(v), e = v - f; return e > 0.5 ? f + 1 : e < 0.5 ? f : ((f & 1) ? f + 1 : f); };   // round half to even (numpy rint, as A1)

/* the splat of A1 at SS sub-samples per pixel, coverage only: fr = { n, x, y, Z } (x, y in the window), win = { W, H }, par = { Zh, Kc }. Returns the sub-sample flags (NW x NH) and, with o.render, the winner of every sub-sample (the nearest, max u). */
D.splat = function (fr, win, par, tx, ty, o) {
  o = o || {}; const ss = D.HYP.SS, NW = win.W * ss, NH = win.H * ss, sub = new Uint8Array(NW * NH), zb = o.render ? new Float32Array(NW * NH) : null, wn = o.render ? new Int32Array(NW * NH).fill(-1) : null;
  for (let k = 0; k < fr.n; k++) { const Z = fr.Z[k], u = 1 / Z, sh = D.shift(Z, par.Zh, par.Kc, tx, ty, o), dx = sh[0] * ss, dy = sh[1] * ss;
    for (let j = 0; j < ss; j++) { const yd = rint(fr.y[k] * ss + j + dy); if (yd < 0 || yd >= NH) continue;
      for (let i = 0; i < ss; i++) { const xd = rint(fr.x[k] * ss + i + dx); if (xd < 0 || xd >= NW) continue; const q = yd * NW + xd; sub[q] = 1; if (zb && u >= zb[q]) { zb[q] = u; wn[q] = k; } } } }
  return { sub, NW, NH, zb, wn }; };
/* sub-sample flags -> covered sub-samples per pixel (0..9) */
D.reduce = function (sp, W, H) { const ss = D.HYP.SS, cnt = new Uint8Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let c = 0; for (let j = 0; j < ss; j++) { const row = (y * ss + j) * sp.NW + x * ss; for (let i = 0; i < ss; i++) c += sp.sub[row + i]; } cnt[y * W + x] = c; } return cnt; };

/* GRIETA / HUECO ANCHO: unc = Uint8 W x H (1 = a hole pixel). Returns Uint8 (0 none, 1 grieta, 2 ancho): a hole pixel inside a fully uncovered SQ x SQ square is ancho. */
D.classify = function (unc, W, H, sq) {
  sq = sq || D.HYP.SQ; const S = new Int32Array((W + 1) * (H + 1)); for (let y = 0; y < H; y++) { let row = 0; for (let x = 0; x < W; x++) { row += unc[y * W + x]; S[(y + 1) * (W + 1) + x + 1] = S[y * (W + 1) + x + 1] + row; } }
  const df = new Int32Array((W + 1) * (H + 1)); for (let y = 0; y + sq <= H; y++) for (let x = 0; x + sq <= W; x++) { const s = S[(y + sq) * (W + 1) + x + sq] - S[y * (W + 1) + x + sq] - S[(y + sq) * (W + 1) + x] + S[y * (W + 1) + x]; if (s === sq * sq) { df[y * (W + 1) + x]++; df[y * (W + 1) + x + sq]--; df[(y + sq) * (W + 1) + x]--; df[(y + sq) * (W + 1) + x + sq]++; } }
  const out = new Uint8Array(W * H);
  // 2D prefix sums of the difference array: P(x, y) = how many fully uncovered squares contain the pixel (x, y)
  const P = new Int32Array((W + 1) * (H + 1)); for (let y = 0; y < H; y++) { let run = 0; for (let x = 0; x < W; x++) { run += df[y * (W + 1) + x]; P[y * (W + 1) + x] = run + (y ? P[(y - 1) * (W + 1) + x] : 0); } }
  for (let p = 0; p < W * H; p++) { const y = (p / W) | 0, x = p - y * W; if (unc[p]) out[p] = P[y * (W + 1) + x] > 0 ? 2 : 1; }
  return out; };

/* ---------------------------------------------------------------- the elements of the pack: flat views (layer code, index, element id, w, room) */
/* rd = PK.read(...). Room of every element = the one the P3 pack carries (since the P3-fix the walls, cara, rails and ring pillars have it too: adjacency S N E W, -1 = touches no floor; `D.wallRoomsDerived` re-derives the wall rule as a check). */
D.rooms = function (rd, ctx) {
  const Wc = ctx.d.Wc, Hc = ctx.d.Hc, N = Wc * Hc, room = { piso: new Int16Array(N).fill(-1), muros: new Int16Array(N).fill(-1), escaleras: new Int16Array(N).fill(-1), pilares: null };
  for (const n of ['piso', 'escaleras', 'muros']) { const c = rd.elements[n]; for (let k = 0; k < c.i.length; k++) room[n][c.i[k]] = c.room[k]; }   // the room of every wall is READ from the pack (P3-fix: adjacency S N E W, -1 = touches no floor)
  const pc = rd.elements.pilares; room.pilares = new Map(pc.id.map((id, k) => [id, pc.room[k]])); return room; };
/* the rule the P3-fix wrote into the pack, derived again here ONLY as a check (P4 used it before the pack carried the room): the room of the first 4-neighbour that is floor, in the order S N E W, -1 if none */
D.wallRoomsDerived = function (rd, ctx) {
  const lab = ctx.et.lab, cl = ctx.d.a.clase, Wc = ctx.d.Wc, Hc = ctx.d.Hc, out = new Map(), c = rd.elements.muros;
  for (let k = 0; k < c.i.length; k++) { const i = c.i[k], x = i % Wc, y = (i - x) / Wc; let r = -1; for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= Wc || yy >= Hc) continue; const j = yy * Wc + xx; if ((cl[j] === 1 || cl[j] === 2) && lab[j] >= 0) { r = lab[j]; break; } } out.set(i, r); }
  return out; };

/* ---------------------------------------------------------------- the deep fragments (visible + hidden) of the three tile layers: the polygons and the order of K.paint, w from the plane of the face */
D.fragments = function (ctx, C, rdLayerPil, Wp, Hp) {
  const { E, K } = ctx, SC = E.s5.scene, T = C.T, F = C.frame, T0 = F.T0, { Wc, Hc } = C, order = F.conv !== 'c' ? T0.order : { x: 1, y: 1 }, keyOfCell = (x, y) => (order.y > 0 ? y : Hc - 1 - y) * Wc + (order.x > 0 ? x : Wc - 1 - x);
  const WEST = F.conv !== 'c' && !T0.vis(1, 0) && T0.vis(-1, 0);
  const els = []; for (const n of D.TILE) for (const e of C[n]) { const rc = K.recoverCell(T, e, Wc); els.push({ e, n, key: keyOfCell(rc.x, rc.y) }); }
  els.sort((a, b) => a.key - b.key);
  const wTop = (pu, pv, z) => { const q = T.invAtZ(pu, pv, z); return -T.w(q[0], q[1], z); }, wSouth = (pu, pv, y1, row) => { const q = T.invAtY(pu, pv, y1), wh = T.zAtV(row, y1); return -T.w(q[0], y1, wh); }, wEast = (pu, pv, xp) => { const q = T.invAtX(pu, pv, xp); return -T.w(xp, q[0], q[1]); };
  const run = (emit) => { let seqNo = 0; for (const { e, n } of els) { const i = e.i, x = i % Wc, y = (i - x) / Wc, cur = seqNo++, L = LCODE[n];
      const put = (pts, f) => SC.polyRows(pts, Hp, Wp, (r, c) => { const p = r * Wp + c, pu = c + 0.5, pv = r + 0.5; let w; if (f === 1) w = wTop(pu, pv, e.z); else if (f === 2) w = wSouth(pu, pv, y + 1, r); else w = wEast(pu, pv, WEST ? x : x + 1); emit(p, L, i, f, w, cur); });
      put(e.top, 1); const east = () => { if (e.east) put(e.east, 3); }, south = () => { if (e.south) put(e.south, 2); }; if (e.hez < e.hsz) { east(); south(); } else { south(); east(); } } };
  let n = 0; run(() => { n++; });
  const fr = { n, pix: new Int32Array(n), layer: new Uint8Array(n), id: new Int32Array(n), face: new Uint8Array(n), w: new Float32Array(n), ord: new Int32Array(n) }, last = new Int32Array(Wp * Hp).fill(-1); let k = 0;
  run((p, L, i, f, w, cur) => { fr.pix[k] = p; fr.layer[k] = L; fr.id[k] = i; fr.face[k] = f; fr.w[k] = w; fr.ord[k] = cur; last[p] = k; k++; });
  fr.winner = new Uint8Array(n); for (let q = 0; q < n; q++) fr.winner[q] = last[fr.pix[q]] === q ? 1 : 0;
  return fr; };

/* ---------------------------------------------------------------- Lloyd 1D (A1's K = 3: init at the 1/6, 1/2, 5/6 quantiles, 200 iterations, ties to the first); the cuts are the midpoints of the sorted centres */
D.lloyd3 = function (vals) {
  const s = Float64Array.from(vals).sort(), n = s.length; let c = [s[Math.floor(n / 6)], s[Math.floor(n / 2)], s[Math.floor(5 * n / 6)]];
  for (let it = 0; it < 200; it++) { const sum = [0, 0, 0], cnt = [0, 0, 0]; for (let i = 0; i < n; i++) { const v = s[i], d0 = Math.abs(v - c[0]), d1 = Math.abs(v - c[1]), d2 = Math.abs(v - c[2]), k = d0 <= d1 && d0 <= d2 ? 0 : (d1 <= d2 ? 1 : 2); sum[k] += v; cnt[k]++; }
    const nc = c.map((v, k) => cnt[k] ? sum[k] / cnt[k] : v); if (nc.every((v, k) => v === c[k])) break; c = nc; }
  c.sort((a, b) => a - b); return { centres: c, cuts: [(c[0] + c[1]) / 2, (c[1] + c[2]) / 2] }; };
/* natural gaps of the histogram of w: bins of 1 unit of w, counts smoothed over 3 bins; the N - 1 local minima (the smoothed count <= the neighbours within 3 bins) with the greatest PROMINENCE (the lower of the two highest peaks on its sides minus its own count: a valley between two crowds, not the thin tail of the range),
   at least 10 bins apart; the cut is the centre of the bin. */
D.valleys = function (vals, N) {
  let lo = Infinity, hi = -Infinity; for (const v of vals) { if (v < lo) lo = v; if (v > hi) hi = v; } const b0 = Math.floor(lo), nb = Math.floor(hi) - b0 + 1, h = new Float64Array(nb); for (const v of vals) h[Math.floor(v) - b0]++;
  const sm = new Float64Array(nb); for (let i = 0; i < nb; i++) { let s = 0, c = 0; for (let j = i - 1; j <= i + 1; j++) if (j >= 0 && j < nb) { s += h[j]; c++; } sm[i] = s / c; }
  const pre = new Float64Array(nb), suf = new Float64Array(nb); for (let i = 0; i < nb; i++) pre[i] = Math.max(i ? pre[i - 1] : 0, sm[i]); for (let i = nb - 1; i >= 0; i--) suf[i] = Math.max(i < nb - 1 ? suf[i + 1] : 0, sm[i]);
  const mins = []; for (let i = 3; i < nb - 3; i++) { let ok = true; for (let j = i - 3; j <= i + 3; j++) if (sm[j] < sm[i] || (j < i && sm[j] === sm[i])) ok = false; if (ok) mins.push({ bin: i, prom: Math.min(pre[i], suf[i]) - sm[i] }); }
  mins.sort((a, b) => b.prom - a.prom || a.bin - b.bin); const pick = []; for (const m of mins) { if (pick.length >= N - 1) break; if (pick.every((q) => Math.abs(q.bin - m.bin) >= 10)) pick.push(m); }
  pick.sort((a, b) => a.bin - b.bin); return { cuts: pick.map((m) => b0 + m.bin + 0.5), found: pick.length, wanted: N - 1, prominence: pick.map((m) => r4(m.prom)), binWidth: 1, lo, hi }; };
/* the cajon of a value by the cuts (ascending): 0 .. cuts.length */
D.boxOf = (cuts, w) => { let k = 0; while (k < cuts.length && w >= cuts[k]) k++; return k; };
const median = (a) => { if (!a.length) return NaN; const s = Float64Array.from(a).sort(), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const pct = (sorted, q) => { if (!sorted.length) return NaN; const idx = q / 100 * (sorted.length - 1), lo = Math.floor(idx), f = idx - lo; return lo + 1 < sorted.length ? sorted[lo] + (sorted[lo + 1] - sorted[lo]) * f : sorted[lo]; };
D.median = median; D.pct = pct;

/* RESIDUE of a rigid plane. px = { n, Z (of each pixel), box (cajon index of each pixel) }, boxMedianZ[k], par = { Zh, Kc } and the poses. The residue of a pixel is |m(Z) - m(median Z of its cajon)| |t|, linear in |t|: the distribution of |m - m_med| is sorted once per cajon.
   Returns per pose and cajon { n, max, p95 } (px). */
D.residue = function (px, boxMedianZ, par, poses) {
  const nb = boxMedianZ.length, mOf = (Z) => -par.Kc * (1 / Z - 1 / par.Zh), lists = []; for (let k = 0; k < nb; k++) lists.push([]);
  for (let i = 0; i < px.n; i++) lists[px.box[i]].push(Math.abs(mOf(px.Z[i]) - mOf(boxMedianZ[px.box[i]])));
  const base = lists.map((l) => { const s = Float64Array.from(l).sort(); return { n: s.length, max: s.length ? s[s.length - 1] : 0, p95: s.length ? pct(s, 95) : 0 }; });
  return poses.map(([tx, ty]) => { const t = Math.hypot(tx, ty); return { pose: [tx, ty], boxes: base.map((b) => ({ n: b.n, max: b.max * t, p95: b.p95 * t })) }; }); };

/* THE HERO PLANE of a room (one place): the w of the walkable cell nearest to the centroid of the cells (PRIMARY); null when the room has none (the caller falls back to the control: the median w of the floor).
   o.zhOther(w, control) is the hook of the mutation test (the hero plane is another one). */
D.heroPlane = function (cells, control, o) {
  o = o || {}; if (!cells.length) return { w: null, cell: null }; const cx = cells.reduce((a, q) => a + q.x, 0) / cells.length, cy = cells.reduce((a, q) => a + q.y, 0) / cells.length; let best = Infinity, hero = null;
  for (const q of cells) { const dd = (q.x - cx) ** 2 + (q.y - cy) ** 2; if (dd < best || (dd === best && q.id < hero.id)) { best = dd; hero = q; } }
  return { w: o.zhOther ? o.zhOther(hero.w, control) : hero.w, cell: hero }; };

/* a JUMP between two Z (A1's JUMP_LN, PROV) */
D.jump = (za, zb) => Math.abs(Math.log(za) - Math.log(zb)) > D.HYP.JUMP_LN;

/* ---------------------------------------------------------------- holes of one window at one pose (the code the synthetic map of G3 runs too).
   vis / hid = fragments { n, x, y, Z } of the window (visible at pose 0 / hidden), sil = Uint8 W x H, 1 = painted in the frame of pose 0 (the silhouette), par = { Zh, Kc }.
   Returns { cnt (covered sub-samples per pixel), unc (a hole pixel), cls (0 none / 1 grieta / 2 ancho), data (a hidden fragment lands on the pixel), counts } */
D.holes = function (vis, hid, win, par, tx, ty, sil, o) {
  const { W, H } = win, spV = D.splat(vis, win, par, tx, ty, o), cnt = D.reduce(spV, W, H), unc = new Uint8Array(W * H), data = new Uint8Array(W * H);
  const spH = hid && hid.n ? D.splat(hid, win, par, tx, ty, o) : null, cH = spH ? D.reduce(spH, W, H) : null;
  for (let p = 0; p < W * H; p++) { if (sil[p] && cnt[p] === 0) unc[p] = 1; if (cH && cH[p] > 0) data[p] = 1; }
  const cls = D.classify(unc, W, H); return { cnt, unc, cls, data, spV }; };
