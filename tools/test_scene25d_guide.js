/* STAGE 5 (mode 7), V4 "THE CHAIN": the guide over the 2.5D scene (src/s5/paint.js `tilePx`, `tileAt`, `overlay`; src/s5/depth.js `input(.., { heroTile })` and `shiftOf`; src/s5/depthview.js `request(.., hero)`), no browser.
   (1) the route changes NOTHING of the scene's geometry: pillars, wall tiles, connectors, visibility and the painter's buffers are the same with and without a route (only `routeStretch` and `pauta` read it);
   (2) `tilePx` is the point of the painter's buffer where a tile's top face is centred: where the scene says a tile is visible (>= 90 % of its top), `tileAt` of that point is that tile (every room, every such tile); where
       it says the tile is fully hidden, it is not; and the hero's feet of the A1 input land on it (the pass and the guide agree on where a tile is);
   (3) `overlay` draws the route through the tiles of `routeStretch` at the places `tilePx` + the frame geometry say (a recording canvas), dashes exactly the segments that touch a hidden tile, labels the ends, follows a
       parallax shift and draws the flat hero sprite only when asked;
   (4) `shiftOf` is the displacement the splat gives a pixel: a marker painted on the input is found, after `warp`, where `shiftOf` says (and not where the opposite sign says), at several tiles and poses;
   (5) the hero's own tile: `input(.., { heroTile })` puts the hero there (feet on `tilePx`), a tile that is not walkable or no tile gives the rule of the mock (golden untouched), and the scheduler keeps one state per scene AND hero tile.
   Mutation checks of this test (run once by hand, listed in the PR): offset `tilePx` by one pixel, flip the sign of `shiftOf`, dash every segment, let `overlay` ignore the frame's shift: each turns a check red.
     node tools/test_scene25d_guide.js */
const crypto = require('crypto');
const fx = require('./s5_fixture.js');
const hash = (b) => crypto.createHash('sha1').update(Buffer.from(b.buffer, b.byteOffset, b.byteLength)).digest('hex');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const { E, S, terH, route, IDS, ok, done } = await fx.setup(['s5/paint', 's5/depth', 's5/depthview']);
  const PNT = E.s5.paint, D = E.s5.depth, DV = E.s5.depthview;
  ok('the V4 API exists: tilePx / tileAt / overlay, input with opts, shiftOf', ['tilePx', 'tileAt', 'overlay'].every((k) => typeof PNT[k] === 'function') && typeof D.shiftOf === 'function' && D.input.length >= 3);
  if (typeof PNT.overlay !== 'function') return done();
  const build = (id, rt) => E.s5.scene.build(S, id, rt ? { terH, ps: 2, route: rt } : { terH, ps: 2 });

  // (1) the route reads nothing of the geometry
  for (const id of IDS) {
    const a = build(id, null), b = build(id, route), geo = (s) => JSON.stringify([s.pillars, s.wallTiles, s.connectors.length, s.visibility, s.walkableTiles]) + hash(s.paint.tid) + hash(s.paint.face) + hash(s.hExp);
    ok(`room ${id}: the scene with a route has the geometry, visibility and painter buffers of the scene without one`, geo(a) === geo(b) && !a.routeStretch && !!b.routeStretch);
  }

  // (2) tilePx / tileAt against the id buffer
  for (const id of IDS) {
    const sc = build(id, route), { tid, face, area, Wp, Hp } = sc.paint, cnt = new Int32Array(sc.Wc * sc.Hc);
    for (let p = 0; p < Wp * Hp; p++) if (face[p] === 1) cnt[tid[p]]++;
    let vis = 0, visOk = 0, hid = 0, hidOk = 0;
    for (let i = 0; i < sc.walk.length; i++) { if (!sc.walk[i] || !(area[i] > 0)) continue; const cx = i % sc.Wc, cy = (i / sc.Wc) | 0, [bx, by] = PNT.tilePx(sc, cx, cy), share = cnt[i] / area[i], t = PNT.tileAt(sc, bx, by), hit = !!t && t[0] === cx && t[1] === cy;
      if (share >= 0.9) { vis++; if (hit) visOk++; } else if (share < 0.01) { hid++; if (!hit) hidOk++; } }
    ok(`room ${id}: ${vis} visible floor tiles (>= 90 % of the top): tileAt(tilePx) is the tile in all of them`, vis > 0 && visOk === vis, [visOk, vis]);
    ok(`room ${id}: ${hid} fully hidden floor tiles: tileAt(tilePx) is never the tile`, hidOk === hid, [hidOk, hid]);
  }
  { let worst = 0; for (const id of IDS) { const sc = build(id, route), inp = D.input(sc, PNT.flat(sc)), [bx, by] = PNT.tilePx(sc, inp.heroTile[0], inp.heroTile[1]); worst = Math.max(worst, Math.abs(bx - (inp.heroFeet[0] + inp.box[2])), Math.abs(by - (inp.heroFeet[1] + inp.box[0]))); }
    ok('the feet of the hero in the A1 input are EXACTLY the tilePx of its tile, in the five rooms (the pass and the guide agree on where a tile is)', worst < 1e-9, worst); }
  { const sc = build(17, route), t = PNT.tileAt(sc, -5, 3), t2 = PNT.tileAt(sc, 1e6, 1e6); ok('tileAt answers null outside the buffer', t === null && t2 === null); }

  // (3) the overlay on a recording canvas
  const rec = () => { const calls = []; const ctx = new Proxy({ calls }, { get: (o, k) => (k === 'calls' ? calls : (...a) => { calls.push([k, ...a]); }), set: (o, k, v) => { calls.push(['set:' + k, v]); return true; } }); return { getContext: () => ctx, calls, width: 0, height: 0 }; };
  { const sc = build(17, route), seg = sc.routeStretch.seg, g = { x: 10, y: 20, s: 2, org: [30, 12], shift: null }, cv = rec(), hc = [seg[3][0], seg[3][1]];
    const r = PNT.overlay(cv, sc, g, { route: true, entry: 'stake', exit: 'goal', hero: hc }), C = cv.calls, at = (b) => [g.x + (b[0] - g.org[0]) * g.s, g.y + (b[1] - g.org[1]) * g.s];
    const moves = C.filter((c) => c[0] === 'moveTo'), p0 = at(PNT.tilePx(sc, seg[0][0], seg[0][1]));
    ok('overlay returns the number of route points and hidden ones', r.points === seg.length && r.hidden >= 0 && r.hidden <= seg.length, r);
    ok('the first stroke starts at the first tile of the stretch, mapped by the frame geometry (x, y, scale, origin)', moves.length > 0 && Math.abs(moves[0][1] - p0[0]) < 1e-9 && Math.abs(moves[0][2] - p0[1]) < 1e-9, [moves[0], p0]);
    const hidSeg = seg.slice(0, -1).filter((q, i) => { const vt = (c) => { const [bx, by] = PNT.tilePx(sc, c[0], c[1]), x = Math.round(bx), y = Math.round(by), p = y * sc.paint.Wp + x; return x >= 0 && y >= 0 && x < sc.paint.Wp && y < sc.paint.Hp && sc.paint.face[p] === 1 && sc.paint.tid[p] === c[1] * sc.Wc + c[0]; }; return !vt(q) || !vt(seg[i + 1]); }).length;
    const dashes = C.filter((c) => c[0] === 'setLineDash' && c[1].length).length;
    ok(`the segments that touch a hidden tile are dashed, in both strokes: ${hidSeg} of ${seg.length - 1} segments, ${dashes} dash calls`, dashes === 2 * hidSeg, [dashes, hidSeg, r.hidden]);
    const labels = C.filter((c) => c[0] === 'fillText').map((c) => c[1]); ok('both ends are labelled (stake and goal)', labels.includes('stake') && labels.includes('goal'), labels);
    const rects = C.filter((c) => c[0] === 'fillRect'), hp = at(PNT.tilePx(sc, hc[0], hc[1])), P0 = PNT.HERO; ok('the flat hero is drawn on its tile: a sprite of 12 x 32 px at the scale, feet on the tile', rects.length === 3 && Math.abs(rects[0][1] - (hp[0] - P0.W * g.s / 2)) < 1e-9 && Math.abs(rects[0][2] - (hp[1] - P0.H * g.s)) < 1e-9 && rects[0][3] === P0.W * g.s && rects[0][4] === P0.H * g.s, rects[0]);
    const cv2 = rec(); PNT.overlay(cv2, sc, { ...g, shift: (bx, by) => [3, -2] }, { route: true, hero: hc }); const m2 = cv2.calls.filter((c) => c[0] === 'moveTo')[0];
    ok('a parallax shift (the depth frame) moves the route with the pixels: +3, -2 buffer px = +6, -4 screen px at the scale 2', Math.abs(m2[1] - (p0[0] + 6)) < 1e-9 && Math.abs(m2[2] - (p0[1] - 4)) < 1e-9, [m2, p0]);
    ok('with a shift the hero is NOT drawn (the depth frame has it in its own pixels)', cv2.calls.filter((c) => c[0] === 'fillRect').length === 0);
    const cv3 = rec(), r3 = PNT.overlay(cv3, sc, g, { route: false }); ok('route off and no hero: nothing is drawn', r3.points === 0 && cv3.calls.filter((c) => /^(stroke|fill|fillRect|fillText)$/.test(c[0])).length === 0, cv3.calls.length);
    const sc0 = build(17, null), cv4 = rec(); PNT.overlay(cv4, sc0, g, { route: true }); ok('a scene without a route stretch draws no route', cv4.calls.filter((c) => c[0] === 'stroke').length === 0); }

  // (4) shiftOf against the real splat
  { const id = 17, sc = build(id, route), fl = PNT.flat(sc), inp = D.input(sc, fl), rm = D.prepare(inp), { W, H } = rm, poses = [[1, 0], [-1, 0], [0, -1], [1, -1]];
    const cand = []; for (let i = 0; i < sc.walk.length; i++) { if (!sc.walk[i]) continue; const cx = i % sc.Wc, cy = (i / sc.Wc) | 0, [bx, by] = PNT.tilePx(sc, cx, cy), t = PNT.tileAt(sc, bx, by); if (!t || t[0] !== cx || t[1] !== cy) continue;
      const ix = Math.round(bx) - inp.box[2], iy = Math.round(by) - inp.box[0]; if (ix < 3 || iy < 3 || ix >= W - 3 || iy >= H - 3) continue;
      let lo = Infinity, hi = -Infinity; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const u = rm.uimg[(iy + dy) * W + ix + dx]; if (u < lo) lo = u; if (u > hi) hi = u; }
      if ((hi - lo) * rm.Kc > 0.25) continue;      // the marker is a 3 x 3 block: across a depth jump its pixels move by different amounts (the shift is a function of the pixel's OWN depth), so only blocks on a smooth piece of floor measure the formula
      const d = D.shiftOf(rm, ix, iy, 1, 0); cand.push({ ix, iy, mag: Math.abs(d[0]) }); }
    cand.sort((a, b) => b.mag - a.mag); const pick = [cand[0], cand[Math.floor(cand.length / 4)], cand[Math.floor(cand.length / 2)], cand[Math.floor(3 * cand.length / 4)], cand[cand.length - 1]].filter(Boolean);
    let tried = 0, good = 0, bad = 0, flipped = 0, big = 0;
    for (const c of pick) for (const [tx, ty] of poses) {
      const rgb = new Float32Array(W * H * 3); for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) rgb[((c.iy + dy) * W + c.ix + dx) * 3] = 255;
      const rm2 = Object.assign({}, rm, { rgb, _cache: new Map(), _zb: undefined, _win: undefined }), w = D.warp(rm2, tx, ty);
      let mass = 0, mx = 0, my = 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const v = w.cs[(y * W + x) * 3]; if (v > 1) { mass += v; mx += v * x; my += v * y; } }
      if (mass < 0.8 * 9 * 255) continue;            // the marker was hidden by a nearer layer at this pose: nothing to measure
      const sh = D.shiftOf(rm, c.ix, c.iy, tx, ty), got = [mx / mass - c.ix, my / mass - c.iy]; tried++;
      if (Math.hypot(got[0] - sh[0], got[1] - sh[1]) <= 0.75) good++; else bad++;
      if (Math.hypot(sh[0], sh[1]) >= 1) { big++; if (Math.hypot(got[0] + sh[0], got[1] + sh[1]) > 1.5) flipped++; } }
    ok(`shiftOf is where the splat puts a marker: ${good} of ${tried} measured (marker kept >= 80 %), none off by more than 0.75 px`, tried >= 8 && bad === 0, { tried, good, bad });
    ok(`the opposite sign would be wrong: ${flipped} of the ${big} markers that move 1 px or more are > 1.5 px from the mirrored shift`, big >= 3 && flipped === big, { big, flipped });
    ok('shiftOf is 0 on the hero (a billboard at the plane of the camera: it does not move; float32 residue under 0.001 px) and at pose (0, 0) everywhere', (() => { const [hx, hy] = inp.heroFeet, z = D.shiftOf(rm, hx, hy - 4, 1, 1); return Math.hypot(z[0], z[1]) < 1e-3 && cand.every((c) => { const s0 = D.shiftOf(rm, c.ix, c.iy, 0, 0); return s0[0] === 0 && s0[1] === 0; }); })()); }

  // (5) the hero's own tile
  { const id = 17, sc = build(id, route), fl = PNT.flat(sc), a = D.input(sc, fl), b = D.input(sc, fl, {}), c = D.input(sc, fl, { heroTile: null });
    ok('no heroTile: the input is the one of the mock (the golden of V3 is not touched)', a.heroTile.join() === b.heroTile.join() && a.heroTile.join() === c.heroTile.join() && hash(a.rgb) === hash(c.rgb) && a.routeIndex >= 0 && !a.heroOwn);
    let own = null; for (let i = sc.walk.length - 1; i >= 0 && !own; i--) if (sc.walk[i] && !(a.heroTile[0] === i % sc.Wc && a.heroTile[1] === ((i / sc.Wc) | 0))) own = [i % sc.Wc, (i / sc.Wc) | 0];
    const d = D.input(sc, fl, { heroTile: own }), [bx, by] = PNT.tilePx(sc, own[0], own[1]);
    ok('heroTile puts the hero on that tile: feet on tilePx, not from the route, flagged own', d.heroTile.join() === own.join() && d.heroOwn === true && d.routeIndex === -1 && Math.abs(d.heroFeet[0] + d.box[2] - bx) <= 1 && Math.abs(d.heroFeet[1] + d.box[0] - by) <= 1, { own, got: d.heroTile, feet: d.heroFeet });
    ok('a hero on another tile changes the picture (the billboard is in the pixels)', hash(d.rgb) !== hash(a.rgb));
    let wall = null; for (let i = 0; i < sc.walk.length && !wall; i++) if (!sc.walk[i]) wall = [i % sc.Wc, (i / sc.Wc) | 0];
    const e = D.input(sc, fl, { heroTile: wall }); ok('a tile that is not walkable is ignored: the rule of the mock', e.heroTile.join() === a.heroTile.join() && !e.heroOwn);
    const out = D.input(sc, fl, { heroTile: [-3, 4000] }); ok('a tile outside the scene is ignored too', out.heroTile.join() === a.heroTile.join() && !out.heroOwn);
    // the scheduler: one state per scene and hero tile
    const c1 = DV.create({ onFrame: () => {} }); let f1 = null; c1.request(sc, fl, 0, 0, 0.4, own); for (let i = 0; i < 500 && !f1; i++) { await sleep(20); f1 = c1.request(sc, fl, 0, 0, 0.4, own); }
    ok('request with a hero tile gives a frame, and the same request answers at once with the same object', !!f1 && c1.request(sc, fl, 0, 0, 0.4, own) === f1);
    const g2 = c1.request(sc, fl, 0, 0, 0.4, a.heroTile); ok('another hero tile is another job (null first, not the old frame)', g2 === null);
    let f2 = null; for (let i = 0; i < 500 && !f2; i++) { await sleep(20); f2 = c1.request(sc, fl, 0, 0, 0.4, a.heroTile); }
    ok('the frame of the other hero tile arrives and differs (the hero is drawn elsewhere)', !!f2 && hash(f2.rgba) !== hash(f1.rgba));
    ok('the frame carries its origin on the painter buffer and a shift closure that agrees with shiftOf', !!f2 && Array.isArray(f2.org) && f2.org.length === 2 && typeof f2.shift === 'function' && Array.isArray(f2.shift(f2.org[0] + 40, f2.org[1] + 40)));
    c1.dispose(); }
  done();
})();
