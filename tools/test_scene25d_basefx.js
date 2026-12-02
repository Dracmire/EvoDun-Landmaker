/* STAGE 5 (mode 7), V11 "DEPTH EFFECT AT THE BASE" (no browser): the depth pass scales its effect (darkening, edge weight, AO occluders, backlight) by a per-pixel factor
   m = base + (1 - base) * T, with T = the height above the foot of the wall / pillar face the pixel belongs to (1 at the top, 0 at the foot; tops, floors, stairs and the hero T = 1).
   `base` = 1 (or absent) is the pass of V3-V10 byte for byte; a lower value weakens the effect toward the foot: a gradient, strongest at the tip (user, 2026-12-02: "el pase de profundidad se supone es mas
   debil en la base y mas fuerte en la punta ... que sea un gradiente"; "slider ... con 1: igual en toda su superficie, otros valores menores generan un gradiente").
   (1) the flat paint gives `ht` (Uint8, 255 = T 1): top faces 255, a pillar front falls from 255 at its top row to ~0 at its foot, monotone, never written into the scene;
   (2) the A1 input carries it cropped like every other plane (`inp.ht`), the hero pixels 255;
   (3) `fx` with base 1 or absent = the same bytes as without the key; the golden of V3 (tools/test_scene25d_depth.js) therefore stays;
   (4) base < 1 lightens the foot of a pillar more than its tip, base 0 lightens it most (monotone in base), top faces far from every T < 1 pixel do not change;
   (5) the scheduler: another base is another frame (cache key), the frame equals the monolithic fx with the same parameters, `fr.base` says which.
   Mutations (run once by hand, listed in the PR): ignore `base` in fxGen; T = 1 - T; drop `base` from the frame key; flat() without `ht`: each turns a check red.
     node tools/test_scene25d_basefx.js */
const crypto = require('crypto');
const fx = require('./s5_fixture.js');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const hash = (b) => crypto.createHash('sha1').update(Buffer.from(b.buffer, b.byteOffset, b.byteLength)).digest('hex');

(async () => {
  const { E, S, terH, route, ok, done } = await fx.setup(['s5/paint', 's5/depth', 's5/depthview']);
  const D = E.s5.depth, PNT = E.s5.paint, DV = E.s5.depthview, CROP = D.HYP.CROP;
  const KW = { ...DV.HYP.KW, light: 0.4 };
  const page = { terH, ps: 2, route, relief: true, treads: true, treadsN: 3, rails: true, railW: 3, talud: true, taludPillar: 0.7, taludWall: 1, taludOverlap: true, taludSub: true, taludSubK: 1, stairLen: 0.5 };
  const sc = E.s5.scene.build(S, 17, page), fl = PNT.flat(sc);
  const snap = () => hash(fl.rgb) + hash(fl.face) + hash(fl.Z) + hash(sc.paint.tid);
  const before = snap();

  // ------------------------------------------------------------------ (1) the flat paint
  const n = fl.Wp * fl.Hp;
  ok('the flat paint gives `ht`, one byte per pixel of the buffer', fl.ht instanceof Uint8Array && fl.ht.length === n);
  if (!(fl.ht instanceof Uint8Array)) return done();
  let topsOk = true, front = 0, frontLow = 0; for (let p = 0; p < n; p++) { if (fl.face[p] === 1 && fl.ht[p] !== 255) topsOk = false; if (fl.face[p] === 2) { front++; if (fl.ht[p] < 255) frontLow++; } }
  ok('every top face has T = 1 (255)', topsOk);
  ok('front faces have a gradient: most of them are below 255', front > 0 && frontLow / front > 0.5, { front, frontLow });
  const inp = D.input(sc, fl), W = inp.W, H = inp.H, [by0, , bx0] = inp.box;
  // the longest vertical run of ONE pillar (id 8 and the same tile) in the input: a column can cross two pillars, one in front of the other, and T restarts at the tip of the front one
  const tidAt = (x, y) => fl.tid[(y + by0) * fl.Wp + x + bx0];
  const runs = []; for (let x = 0; x < W; x++) { let y = 0; while (y < H) { if (inp.ids[y * W + x] === 8) { const y0 = y, t0 = tidAt(x, y); while (y < H && inp.ids[y * W + x] === 8 && tidAt(x, y) === t0) y++; runs.push({ x, y0, y1: y - 1, len: y - y0 }); } else y++; } }
  runs.sort((a, b) => b.len - a.len); const run = runs[0];
  ok('the room has a pillar run of at least 12 px to look at', !!run && run.len >= 12, run);
  const col = []; for (let y = run.y0; y <= run.y1; y++) col.push(fl.ht[(y + by0) * fl.Wp + run.x + bx0]);
  let falls = true; for (let i = 1; i < col.length; i++) if (col[i] > col[i - 1]) falls = false;
  ok('along a pillar the T falls from the tip to the foot, never rises', falls, col.join(','));
  ok('the tip of the pillar is 255 and its foot is near 0', col[0] === 255 && col[col.length - 1] <= 40, [col[0], col[col.length - 1]]);

  // ------------------------------------------------------------------ (2) the A1 input
  ok('the A1 input carries `ht` cropped like the other planes', inp.ht instanceof Uint8Array && inp.ht.length === W * H);
  let same = true, heroOk = true, cnt = 0; for (let y = 0; y < H && same; y++) for (let x = 0; x < W; x++) { const i = y * W + x, q = inp.ids[i]; if (q === 7) { if (inp.ht[i] !== 255) heroOk = false; continue; } if (q && inp.ht[i] !== fl.ht[(y + by0) * fl.Wp + x + bx0]) { same = false; break; } cnt++; }
  ok('`ht` of the input equals the flat paint at the same pixel (all non-hero pixels)', same && cnt > 1000, cnt);
  ok('the hero pixels are T = 1', heroOk);

  // ------------------------------------------------------------------ (3) base 1 / absent = the pass as it was
  const rm = D.prepare(inp), fr0 = D.fx(rm, 0, 0, KW), fr1 = D.fx(rm, 0, 0, { ...KW, base: 1 });
  ok('base 1 is byte for byte the pass without the key', hash(fr0.rgba) === hash(fr1.rgba));
  const frA = D.fx(rm, 0, 0, { ...KW, base: 0.3 }), frZ = D.fx(rm, 0, 0, { ...KW, base: 0 });
  ok('another base is another frame', hash(frA.rgba) !== hash(fr0.rgba) && hash(frZ.rgba) !== hash(frA.rgba));

  // ------------------------------------------------------------------ (4) what the gradient does on a pillar and on the floor
  const lum = (fr, x, y) => { const o = ((y - CROP) * fr.w + (x - CROP)) * 4; return 0.299 * fr.rgba[o] + 0.587 * fr.rgba[o + 1] + 0.114 * fr.rgba[o + 2]; };
  const rowsAt = (a, b) => { let s0 = 0, s1 = 0, sz = 0, c = 0; for (let y = a; y <= b; y++) { const x = run.x; if (y - CROP < 0 || y - CROP >= fr0.h || x - CROP < 0 || x - CROP >= fr0.w) continue; s0 += lum(fr0, x, y); s1 += lum(frA, x, y); sz += lum(frZ, x, y); c++; } return { base1: s0 / c, base03: s1 / c, base0: sz / c, c }; };
  const k = Math.max(2, Math.floor(run.len / 5));
  const tip = rowsAt(run.y0 + 1, run.y0 + k), foot = rowsAt(run.y1 - k, run.y1 - 1);
  const dTip = tip.base03 - tip.base1, dFoot = foot.base03 - foot.base1, dFoot0 = foot.base0 - foot.base1;
  ok('base 0.3 lightens the foot of the pillar more than its tip', dFoot > dTip + 1.0, { dTip: +dTip.toFixed(2), dFoot: +dFoot.toFixed(2) });
  ok('the tip is almost the same as with base 1 (T = 1 there)', Math.abs(dTip) < 2.5, +dTip.toFixed(2));
  ok('base 0 lightens the foot at least as much as base 0.3 (monotone in base)', dFoot0 >= dFoot - 0.01 && dFoot0 > 0, { dFoot: +dFoot.toFixed(2), dFoot0: +dFoot0.toFixed(2) });
  // top faces far from every pixel that has T < 1 (a wall, pillar or rail face, a riser of a floor step): unchanged. MEASURED (room 17, base 0.3, `/tmp` probe of the PR): the change falls with the distance to the
  // nearest T < 1 pixel, 36 % of the pixels changed within 8 px (max 14 levels), 27 % at 8-16 (8), 15 % at 16-24 (3), 3 % at 24-32 (1 level), none from 32 px: that is the support of the blurs of the pass (halo 24, AO 10).
  const FAR = 36, INF = 1e9, dist = new Float32Array(W * H).fill(INF);
  for (let i = 0; i < W * H; i++) if (inp.ids[i] && inp.ht[i] < 255) dist[i] = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let v = dist[y * W + x]; if (x > 0) v = Math.min(v, dist[y * W + x - 1] + 1); if (y > 0) v = Math.min(v, dist[(y - 1) * W + x] + 1); if (x > 0 && y > 0) v = Math.min(v, dist[(y - 1) * W + x - 1] + 1.414); if (x < W - 1 && y > 0) v = Math.min(v, dist[(y - 1) * W + x + 1] + 1.414); dist[y * W + x] = v; }
  for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) { let v = dist[y * W + x]; if (x < W - 1) v = Math.min(v, dist[y * W + x + 1] + 1); if (y < H - 1) v = Math.min(v, dist[(y + 1) * W + x] + 1); if (x < W - 1 && y < H - 1) v = Math.min(v, dist[(y + 1) * W + x + 1] + 1.414); if (x > 0 && y < H - 1) v = Math.min(v, dist[(y + 1) * W + x - 1] + 1.414); dist[y * W + x] = v; }
  let fl0 = 0, flDiff = 0, nearDiff = 0, nearN = 0;
  for (let y = CROP; y < H - CROP; y++) for (let x = CROP; x < W - CROP; x++) { const i = y * W + x; if (!inp.ids[i] || inp.ht[i] < 255) continue; const o = ((y - CROP) * fr0.w + (x - CROP)) * 4, d = fr0.rgba[o] !== frA.rgba[o] || fr0.rgba[o + 1] !== frA.rgba[o + 1] || fr0.rgba[o + 2] !== frA.rgba[o + 2];
    if (dist[i] >= FAR) { fl0++; if (d) flDiff++; } else if (dist[i] < 8) { nearN++; if (d) nearDiff++; } }
  ok('top faces 36 px or more from every T < 1 pixel are not changed by the base', fl0 > 100 && flDiff === 0, { fl0, flDiff });
  ok('and the pixels within 8 px of one do change (the effect is there)', nearN > 500 && nearDiff / nearN > 0.2, { nearN, nearDiff });

  // ------------------------------------------------------------------ (5) the scheduler
  const hero = null, c = DV.create({ onFrame: () => {} });
  const waitFor = async (f) => { for (let i = 0; i < 4000; i++) { const r = f(); if (r) return r; await sleep(5); } return null; };
  let a = c.request(sc, fl, 0, 0, 0.4, hero, { base: 1 }); a = await waitFor(() => c.request(sc, fl, 0, 0, 0.4, hero, { base: 1 }));
  ok('a frame with base 1 arrives', !!a && a.base === 1, a && a.base);
  const again = c.request(sc, fl, 0, 0, 0.4, hero, { base: 0.3 });
  ok('another base is not served the frame of the old one (it is pending)', again === null && c.pending());
  const b = await waitFor(() => c.request(sc, fl, 0, 0, 0.4, hero, { base: 0.3 }));
  ok('the frame of base 0.3 arrives, tagged, with other bytes than base 1', !!b && b.base === 0.3 && hash(b.rgba) !== hash(a.rgba));
  const mono = D.fx(D.prepare(D.input(sc, fl)), 0, 0, { ...DV.HYP.KW, light: 0.4, base: 0.3 });
  ok('the scheduler frame has the bytes of the monolithic fx with the same parameters', !!b && hash(b.rgba) === hash(mono.rgba));
  ok('the frame of base 1 is still cached and unchanged', hash(c.request(sc, fl, 0, 0, 0.4, hero, { base: 1 }).rgba) === hash(a.rgba));
  c.dispose();
  ok('the scene and the flat paint are never written', snap() === before);
  done();
})();
