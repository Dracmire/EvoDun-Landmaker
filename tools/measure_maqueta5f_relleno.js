/* STAGE 5, 5F maqueta, PHASE B (request of [U] 2026-12-08, README of 07-stage5 section 1.28): the HOLES of the converted frame, what the 3D has behind each one, the cause, the fill, and the captures BEFORE | AFTER (+ PHASE B2: `pozo` in relleno.json and the pozo_* captures: the frame of phase B | the frame with the pit plane).
   `node tools/measure_maqueta5f_relleno.js OUTDIR` writes in OUTDIR: relleno.json (the table of section 4 of the request, the sensitivity of the solids model, the counts) and the .rgba (+ .json with the size) of the captures:
   piece<k>_1x / piece<k>_4x (before | after | changed, k = 0..4 in size order), frame_before, frame_after, frame_changed. tools/maqueta_capas_shots.py turns the .rgba into PNG.
   The cause is read from the ray of EVERY hole pixel (K.cast with a visit hook): "enters no column" (it crosses only void cells) or "passes under the base of a wall / cara column" with how far under (dz = the base minus the z where the ray crosses the face). */
const fs = require('fs'), path = require('path'), X = require('./maqueta_capas_checks.js');
(async () => {
  const O = process.argv[2] || path.join(__dirname, '../../shots_relleno'); fs.mkdirSync(O, { recursive: true });
  const ctx = await X.setup(), { E, K, MQ, d, S } = ctx, C = K.convert(S, 'fondo'), T = C.T, Wc = d.Wc, PNT = E.s5.paint, KN = { 1: 'floor', 2: 'stair', 3: 'wall', 4: 'cara' };
  const t0 = Date.now(), sc = K.paint(C), F = K.fill(C, sc, { pit: false }), tFill = Date.now() - t0, { Wp, Hp } = sc.paint, surf = K.surface(C), out = { buffer: [Wp, Hp], fillMs: tFill };
  const fl0 = MQ.flat(sc), fl1 = MQ.flat(F.scene), fr0 = PNT.frame(fl0), fr1 = PNT.frame(fl1), P2 = K.fill(C, sc), fr2 = PNT.frame(MQ.flat(P2.scene)), filledAt = new Map(F.filled.map((f) => [f.p, f]));
  out.before = { holePx: F.before.px.length, pieces: F.before.pieces.length }; out.after = { holePx: F.after.px.length, pieces: F.after.pieces.length };
  out.filledPx = F.filled.length; out.voidPx = F.voided.length;
  // PHASE B2: the same holes with the pit plane: filled (a column) + pit (the plane) per piece, the pit depth, and the frame difference to phase B
  { const pz = P2.pit.length ? P2.pit[0].z : null, st = K.surface(C, null, { pit: true }); out.pozo = { filledPx: P2.filled.length, pitPx: P2.pit.length, voidPx: P2.voided.length, holesAfter: P2.after ? P2.after.px.length : null, colour: K.PIT.RGB, depth: K.PIT.DEPTH, planeZ: st.pit, lowestColumnBottom: st.zmin, highestTop: st.zmax,
      byPiece: F.before.pieces.map((pc, k) => { const s2 = new Set(pc.px); return { piece: k, px: pc.px.length, filled: P2.filled.filter((f) => s2.has(f.p)).length, pit: P2.pit.filter((q) => s2.has(q.p)).length }; }) }; }
  // the table of the request, section 4.2 / 4.3: per piece, what the rays say
  const cellName = (i) => `(${i % Wc}, ${(i / Wc) | 0}) ${KN[surf.el[i] ? surf.el[i].k : 0] || 'void'}`;
  out.pieces = F.before.pieces.map((pc, k) => { const kinds = {}, under = [], cells = new Map(); let hitN = 0;
    for (const p of pc.px) { const r = (p / Wp) | 0, c = p - r * Wp; let first = null, any = false;
      const hit = K.cast(T, surf, c + 0.5, r + 0.5, (v) => { if (!Number.isNaN(v.h)) { any = true; if (!first && v.via && v.zEnter <= v.h && v.zEnter < v.lo) first = v; } });
      if (hit) { hitN++; const key = `${cellName(hit.i)} face ${['', 'top', 'south', 'east'][hit.face]}`; kinds[key] = (kinds[key] || 0) + 1; }
      else if (first) { under.push(first.lo - first.zEnter); const key = cellName(first.i) + ` base ${first.lo.toFixed(2)}`; cells.set(key, (cells.get(key) || 0) + 1); }
      else kinds['the ray crosses only void cells'] = (kinds['the ray crosses only void cells'] || 0) + 1; }
    under.sort((a, b) => a - b); const cx = (pc.bbox[0] + pc.bbox[2]) / 2, cy = (pc.bbox[1] + pc.bbox[3]) / 2;
    // the cell nearest to the middle of the piece (the one the tile buffer shows around it): read at the middle pixel
    const mid = pc.px[pc.px.length >> 1], mr = (mid / Wp) | 0, mc = mid - mr * Wp, nb = []; for (const q of [mid - 1, mid + 1, mid - Wp, mid + Wp]) if (sc.paint.face[q]) nb.push(sc.paint.tid[q]);
    return { piece: k, px: pc.px.length, bbox: pc.bbox, middle: [mc, mr], rayHit: hitN, noSurface: pc.px.length - hitN, hits: kinds, passesUnder: under.length ? { px: under.length, dzMin: +under[0].toFixed(3), dzMedian: +under[under.length >> 1].toFixed(3), dzMax: +under[under.length - 1].toFixed(3), columns: Object.fromEntries(cells) } : null, bordersCells: [...new Set(nb)].map((i) => cellName(i)) }; });
  // sensitivity of the model of the solids (D1 = the default): how many hole pixels have a surface behind them under other assumptions
  const idx = new Map(); F.before.pieces.forEach((pc, k) => pc.px.forEach((p) => idx.set(p, k)));
  const V = { 'painter faces only (a wall has no column below its drawn face)': { wallBase: false }, 'D1 default (walls and cara down to their base, floors only the drawn faces)': {}, 'floors with a slab of 2 (the painter drop at a void)': { slab: 2 }, 'walls and floors solid 20 below': { slab: 20, wallDeep: 20 } };
  out.sensitivity = {}; for (const [n, o] of Object.entries(V)) { const s = K.surface(C, null, o), per = [0, 0, 0, 0, 0]; let t = 0; for (const p of F.before.px) { const r = (p / Wp) | 0, c = p - r * Wp; if (K.cast(T, s, c + 0.5, r + 0.5)) { t++; per[idx.get(p)]++; } } out.sensitivity[n] = { holePxWithSurface: t, byPiece: per }; }
  // agreement of the ray with the painter over every painted pixel of the tile buffer, and unpainted pixels that are NOT enclosed (border-connected) with a surface behind them
  { const tid = sc.paint.tid, face = sc.paint.face, sP = K.surface(C, null, { wallBase: false }); let painted = 0, agree = 0, unpHitHolePainter = 0, unpHitOutPainter = 0, unpHitOutD1 = 0;
    for (let p = 0; p < Wp * Hp; p++) { const r = (p / Wp) | 0, c = p - r * Wp;
      if (face[p]) { painted++; const h = K.cast(T, sP, c + 0.5, r + 0.5); if (h && h.i === tid[p] && h.face === face[p]) agree++; }
      else { if (K.cast(T, sP, c + 0.5, r + 0.5)) { if (F.before.mask[p]) unpHitHolePainter++; else unpHitOutPainter++; } if (!F.before.mask[p] && K.cast(T, surf, c + 0.5, r + 0.5)) unpHitOutD1++; } }
    out.agreement = { paintedPx: painted, sameCellAndFace: agree, unpaintedWithPainterSurfaceInHoles: unpHitHolePainter, unpaintedWithPainterSurfaceOutside: unpHitOutPainter, unpaintedNotEnclosedWithD1Surface: unpHitOutD1 }; }
  // the captures: before | after | changed
  const raw = (file, w, h, rgba) => { fs.writeFileSync(path.join(O, file + '.rgba'), Buffer.from(rgba.buffer, rgba.byteOffset, rgba.byteLength)); fs.writeFileSync(path.join(O, file + '.json'), JSON.stringify({ w, h })); };
  const [r0, , c0] = fr0.box, W = fr0.w, Hh = fr0.h, GAP = 6, GREY = [60, 56, 72], px = (fr, x, y) => { const o = (y * fr.w + x) * 4; return [fr.rgba[o], fr.rgba[o + 1], fr.rgba[o + 2]]; };
  const compose = (x0, y0, x1, y1, sc4, fa, fb) => { fa = fa || fr0; fb = fb || fr1; const w = x1 - x0, h = y1 - y0, pw = w * sc4, ph = h * sc4, tw = pw * 3 + GAP * 2, rgba = new Uint8ClampedArray(tw * ph * 4); for (let i = 0; i < tw * ph; i++) { rgba[i * 4] = 15; rgba[i * 4 + 1] = 12; rgba[i * 4 + 2] = 25; rgba[i * 4 + 3] = 255; }
    for (let y = 0; y < ph; y++) for (let x = 0; x < pw; x++) { const sx = x0 + ((x / sc4) | 0), sy = y0 + ((y / sc4) | 0); if (sx < 0 || sy < 0 || sx >= W || sy >= Hh) continue; const a = px(fa, sx, sy), b = px(fb, sx, sy), ch = a[0] !== b[0] || a[1] !== b[1] || a[2] !== b[2];
      const put = (panel, col) => { const o = (y * tw + panel * (pw + GAP) + x) * 4; rgba[o] = col[0]; rgba[o + 1] = col[1]; rgba[o + 2] = col[2]; }; put(0, a); put(1, b); put(2, ch ? [255, 0, 220] : [(a[0] + GREY[0]) >> 1, (a[1] + GREY[1]) >> 1, (a[2] + GREY[2]) >> 1]); }
    return { w: tw, h: ph, rgba }; };
  F.before.pieces.forEach((pc, k) => { const PAD = 30, [bx0, by0, bx1, by1] = pc.bbox, x0 = bx0 - c0 - PAD, y0 = by0 - r0 - PAD, x1 = bx1 - c0 + 1 + PAD, y1 = by1 - r0 + 1 + PAD;
    for (const sc4 of [1, 4]) { const im = compose(x0, y0, x1, y1, sc4); raw(`piece${k}_${sc4}x`, im.w, im.h, im.rgba);
      const iz = compose(x0, y0, x1, y1, sc4, fr1, fr2); raw(`pozo_piece${k}_${sc4}x`, iz.w, iz.h, iz.rgba); } });   // pozo_*: BEFORE = the frame of phase B, AFTER = with the pit
  { const rgba = new Uint8ClampedArray(fr1.rgba), diff = new Uint8ClampedArray(fr0.rgba); for (let i = 0; i < W * Hh; i++) { diff[i * 4] = (fr0.rgba[i * 4] * 0.5) | 0; diff[i * 4 + 1] = (fr0.rgba[i * 4 + 1] * 0.5) | 0; diff[i * 4 + 2] = (fr0.rgba[i * 4 + 2] * 0.5) | 0; }
    for (const f of F.filled) { const r = ((f.p / Wp) | 0) - r0, c = (f.p % Wp) - c0; for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const x = c + dx, y = r + dy; if (x < 0 || y < 0 || x >= W || y >= Hh) continue; const o = (y * W + x) * 4; diff[o] = 255; diff[o + 1] = 0; diff[o + 2] = 220; } }
    raw('frame_before', W, Hh, fr0.rgba); raw('frame_after', W, Hh, rgba); raw('frame_changed', W, Hh, diff);
    const dz = new Uint8ClampedArray(fr1.rgba); for (let i = 0; i < W * Hh; i++) { dz[i * 4] = (fr1.rgba[i * 4] * 0.5) | 0; dz[i * 4 + 1] = (fr1.rgba[i * 4 + 1] * 0.5) | 0; dz[i * 4 + 2] = (fr1.rgba[i * 4 + 2] * 0.5) | 0; }
    for (const q of P2.pit) { const r = ((q.p / Wp) | 0) - r0, c = (q.p % Wp) - c0; for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const x = c + dx, y = r + dy; if (x < 0 || y < 0 || x >= W || y >= Hh) continue; const o = (y * W + x) * 4; dz[o] = 255; dz[o + 1] = 0; dz[o + 2] = 220; } }
    raw('pozo_frame_before', W, Hh, fr1.rgba); raw('pozo_frame_after', W, Hh, fr2.rgba); raw('pozo_frame_changed', W, Hh, dz); }
  out.frame = [W, Hh]; fs.writeFileSync(path.join(O, 'relleno.json'), JSON.stringify(out, null, 1));
  console.log(`holes before ${out.before.holePx} px in ${out.before.pieces} pieces | filled ${out.filledPx} | left (real void) ${out.voidPx} | after ${out.after.holePx} px in ${out.after.pieces} pieces | fill ${tFill} ms`);
  for (const p of out.pieces) console.log(`piece ${p.piece} ${String(p.px).padStart(4)} px bbox ${p.bbox.join(',')} ray hit ${p.rayHit} / no surface ${p.noSurface} | ${JSON.stringify(p.hits)} | under ${p.passesUnder ? JSON.stringify(p.passesUnder) : '-'}`);
  console.log(`B2 pit: filled ${out.pozo.filledPx} | pit ${out.pozo.pitPx} | voided ${out.pozo.voidPx} | holes after ${out.pozo.holesAfter} | plane z ${out.pozo.planeZ} (lowest column bottom ${out.pozo.lowestColumnBottom}, depth ${out.pozo.depth}) | colour ${out.pozo.colour} | by piece ${JSON.stringify(out.pozo.byPiece)}`);
  console.log('sensitivity', JSON.stringify(out.sensitivity)); console.log('agreement', JSON.stringify(out.agreement));
})();
