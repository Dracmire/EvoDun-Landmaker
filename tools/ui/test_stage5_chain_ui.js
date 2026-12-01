/* STAGE 5 (mode 7), V4 "THE CHAIN" in the viewer: the chain strip, the route of the incursion over the 2.5D scene, the hero by click, marks by click, and the guide switch (src/ui.js + src/s5/paint.js + src/s5/depthview.js).
   (1) the strip `#s5chain` exists in mode 7 only (modes 1-4 and 6 hide it), in every camera of the mode (so the canvas keeps its size), with one chip per room of the window in order (27, 20, 17, 6, 5), the numbers of each room's
       scene (pillars, % hidden, route tiles), the stake and the goal tags on the chips of the rooms that hold them, and exactly one lit chip: the hero's room;
   (2) the example declares the stake and the goal of its chain: the incursion info reports the route (71 tiles, the 71 of the mock's golden), the scene of each room is built WITH it (route tiles per room, summing to 71) and the
       route in the scene's order starts at the stake and ends at the goal;
   (3) a click on a chip sends the hero to the first tile of the route in that room (else its centre), lights the chip and changes the panel's room;
   (4) a click on a visible walkable tile of the scene puts the hero there (3 tiles), a click on a wall top or on the background leaves it; the caption keeps the room;
   (5) the route is on the canvas: the midpoint of every segment between two visible tiles is the colour of the route (measured on the pixels); the guide switch off removes it (and the flat hero) and back on gives the same pixels;
   (6) a mark mode + a click places the mark on the tile of the scene (a second objective: the route now ends there), cleaned afterwards;
   (7) with the depth pass on, a click moves the hero (a new job: the scene is drawn flat until the frame of the new hero arrives, then the frame carries a shift closure), and the click is resolved under the parallax of the pose;
   (8) the guide control is offered in mode 7 only and greyed outside Cam 9; no page error.
     NODE_PATH=$(npm root -g) node tools/ui/test_stage5_chain_ui.js */
const { open } = require('./common');
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('PASS ' + name); } else { fail++; console.log('FAIL ' + name, extra === undefined ? '' : JSON.stringify(extra).slice(0, 700)); } };
(async () => {
  const a = await open({ w: 1500, h: 900, modes: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle();
  const hashCanvas = () => ev(() => { const cv = document.querySelector('#stage figure:not([hidden]) canvas'), d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let h = 2166136261 >>> 0; for (let i = 0; i < d.length; i += 4) { h ^= d[i] | (d[i + 1] << 8) | (d[i + 2] << 16); h = Math.imul(h, 16777619) >>> 0; } return h.toString(16) + ':' + cv.width + 'x' + cv.height; });
  const canvasSize = () => ev(() => { const r = document.querySelector('#stage figure:not([hidden]) canvas').getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; });
  const cap = () => ev(() => (document.querySelector('#stage figure:not([hidden]) figcaption') || {}).innerText || '');
  const hero = () => ev(() => { const e = window.__evo, S = e.S(); return { x: e.st.hero.x, y: e.st.hero.y, room: e.s5Room(), idx: e.st.stageIdx, tile: S.roomMap[(Math.floor(e.st.hero.y) - S.oy) * S.W + Math.floor(e.st.hero.x) - S.ox] }; });
  const chips = () => ev(() => [...document.querySelectorAll('#s5chain button')].map((b) => ({ k: +b.dataset.k, room: +b.dataset.room, on: b.classList.contains('on'), text: b.innerText.replace(/\s+/g, ' ').trim(), tags: [...b.querySelectorAll('em')].map((x) => x.textContent) })));
  const waitFor = async (fn, arg, ms = 60000) => { const t0 = Date.now(); for (;;) { if (await ev(fn, arg)) return Date.now() - t0; if (Date.now() - t0 > ms) return -1; await page.waitForTimeout(30); } };
  const click = async (p) => { const bb = await page.locator('#stage figure:not([hidden]) canvas').boundingBox(); await page.mouse.click(bb.x + p[0], bb.y + p[1]); await idle(); await idle(); };
  const panel = (fn, arg) => ev(fn, arg);
  const vis = (id) => ev((id) => { const e = document.querySelector(id); return e ? { shown: !!e.offsetParent, disabled: !!e.disabled } : null; }, id);

  // (1) where the strip is
  for (const m of ['terrain', 'rooms', 'stage', 'curves', 'floors', 'macroform']) { await ev((m) => window.__evo.setMode(m), m); await idle(); await idle(); const s = await ev(() => { const e = document.querySelector('#s5chain'); return e ? { shown: !!e.offsetParent, n: e.children.length } : null; }), g = await vis('#t-s5Guide'); ok(`mode "${m}": no chain strip and no guide switch`, s && !s.shown && s.n === 0 && (!g || !g.shown), { s, g }); }
  await ev(() => window.__evo.setMode('stage5')); await idle(); await idle(); await idle();
  await ev(() => { const i = document.querySelector('#t-s5Relief'); i.checked = false; i.dispatchEvent(new Event('change', { bubbles: true })); }); await idle(); // V6 (announced in the PR): this test measures the scene of the MOCK (golden colours / the V3-V4 behaviour of the flat fallback and the grid of six poses), so Relief is switched off; the relief itself is tools/ui/test_stage5_relief_ui.js
  await ev(() => { const i = document.querySelector('#t-s5Talud'); i.checked = false; i.dispatchEvent(new Event('change', { bubbles: true })); }); await idle(); // V7 (announced in the PR): the talud is ON by default since [U] 2026-12-01 13:28; this test measures the scene of the MOCK, so the talud is switched off like the relief
  await ev(() => { const i = document.querySelector('#s-s5StairLen'); i.value = 1; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); }); await idle(); // V7.6 (announced in the PR): the stairs are cut to 0.5 of the DAC length by default since [U]'s 2026-12-01 16:19 request; this test measures the scene of the mock (the golden, the DAC length), so it sets the slider to 1
  // the strip is shown by the info pass AFTER the first draw: the canvas shrinks and its bitmap must follow without any input (found by tools/ui/test_modes_ui.js in the closing pass of V5: 1 canvas of 1220 x 767 laid out at 1220 x 684, so the browser squeezed the picture)
  const bmp = () => ev(() => [...document.querySelectorAll('#stage canvas')].filter((c) => !c.closest('figure').hidden).map((c) => [c.width, c.height, c.clientWidth, c.clientHeight]));
  const b9 = await bmp(); ok('entering mode 7, no input: every visible canvas has the bitmap size of its laid-out size (the strip appears after the first draw)', b9.length > 0 && b9.every((x) => x[0] === x[2] && x[1] === x[3]), b9);
  const size9 = await canvasSize(), c9 = await chips();
  ok('mode 7: the strip shows one chip per room of the window in order 27, 20, 17, 6, 5', c9.length === 5 && c9.map((c) => c.room).join() === '27,20,17,6,5', c9.map((c) => c.room));
  ok('every chip carries the numbers of its scene: pillars, % hidden and the tiles of the route', c9.every((c) => /\d+ pillars · \d+ % hidden · route \d+/.test(c.text)), c9.map((c) => c.text));
  ok('the stake tag is on room 27 and the goal tag on room 5, nowhere else', JSON.stringify(c9.map((c) => c.tags.join('+'))) === JSON.stringify(['stake', '', '', '', 'goal']), c9.map((c) => c.tags));
  ok('exactly one chip is lit: the hero\'s room (the hero starts at the centre of the first room, 27)', c9.filter((c) => c.on).length === 1 && c9[0].on, c9.map((c) => c.on));
  await page.click('#presets button[data-id="oblique"]'); await idle(); await idle();
  const size3 = await canvasSize(), c3 = await chips();
  ok('Cam 3 of the same mode keeps the strip (the canvas keeps its size from Cam 9 to Cam 3)', c3.length === 5 && size3.join() === size9.join(), { size9, size3 });
  await page.click('#presets button[data-id="s5"]'); await idle(); await idle();

  // (2) the route
  const info = await ev(() => document.querySelector('#incInfo').innerText), rt = await ev(() => { const e = window.__evo, S = e.S(), r = e.s5RouteTiles(); return r ? { n: r.length, first: [S.ox + (r[0] % S.W), S.oy + ((r[0] / S.W) | 0)], last: [S.ox + (r[r.length - 1] % S.W), S.oy + ((r[r.length - 1] / S.W) | 0)], inc: JSON.parse(JSON.stringify({ s: e.inc.stake, o: e.inc.objectives })) } : null; });
  ok('the incursion info reports the route of the chain: 71 tiles to the stake', /route of 71 tiles to the stake/.test(info), info.slice(0, 160));
  ok('the route of the scene starts at the stake (93, 120) and ends at the goal (34, 131), in that order', !!rt && rt.n === 71 && rt.first.join() === '93,120' && rt.last.join() === '34,131', rt);
  const per = await ev(() => [27, 20, 17, 6, 5].map((id) => { const s = window.__evo.scene25Get(id); return s && s.routeStretch ? s.routeStretch.tiles : -1; }));
  console.log('MEASURED route tiles per room [27, 20, 17, 6, 5] in the page: ' + per.join(', ') + ' (the golden of the mock: 16, 13, 16, 4, 22)');
  ok('the scene of every room is built with the route: each has a stretch, and they sum to the 71 tiles', per.every((n) => n > 0) && per.reduce((x, y) => x + y, 0) === 71, per);

  // (3) the chain strip sends the hero
  const to = async (k) => { await page.click(`#s5chain button[data-k="${k}"]`); await idle(); await idle(); };
  for (const k of [2, 4, 0, 3]) {
    await to(k); const h = await hero(), cs = await chips(), id = [27, 20, 17, 6, 5][k], expect = await ev((id) => { const e = window.__evo, sc = e.scene25Get(id), S = e.S(), m = sc.toMap(sc.routeStretch.seg[0][0], sc.routeStretch.seg[0][1]); return [S.ox + m[0] + 0.5, S.oy + m[1] + 0.5]; }, id);
    ok(`chip ${k + 1} (room ${id}): the hero stands on the first tile of the route in that room, the room and the lit chip follow, the panel says room ${id}`, h.room === id && h.idx === k && h.x === expect[0] && h.y === expect[1] && cs.filter((c) => c.on).map((c) => c.room).join() === String(id) && new RegExp(`room ${id}\\b`).test(await cap()), { h, expect, lit: cs.filter((c) => c.on).map((c) => c.room), cap: (await cap()).slice(0, 100) }); }

  // (3b) the arrow keys of the Stage machinery still move the hero in Cam 9: up on the screen is away from the camera (the scene is turned 180 degrees: +y on the map)
  await to(2); { const h0 = await hero(), c0 = await hashCanvas(); await page.keyboard.press('ArrowUp'); await idle(); const h1 = await hero(), c1 = await hashCanvas(); await page.keyboard.press('ArrowDown'); await idle(); const h2 = await hero(), c2 = await hashCanvas();
    ok('the arrow keys move the hero in Cam 9: up goes +0.5 tile on y (a quarter of a hero height), the flat hero moves with it (another picture), down brings it back to the same pixels', h1.x === h0.x && h1.y === h0.y + 0.5 && c1 !== c0 && h2.x === h0.x && h2.y === h0.y && c2 === c0, { h0, h1, h2 }); }

  // (4) clicking tiles of the scene
  await to(2);
  const spots = await ev(() => { const e = window.__evo, sc = e.scene25Get(17), g = e.s5Geo(), PNT = window.EVO.s5.paint, { tid, face, area, Wp, Hp } = sc.paint, cnt = new Int32Array(sc.Wc * sc.Hc);
    for (let p = 0; p < Wp * Hp; p++) if (face[p] === 1) cnt[tid[p]]++;
    const at = (bx, by) => [g.x + (bx - g.org[0]) * g.s, g.y + (by - g.org[1]) * g.s], hc = (() => { const S = e.S(), c = sc.toC(Math.floor(e.st.hero.x) - S.ox, Math.floor(e.st.hero.y) - S.oy); return c; })(), tiles = [];
    for (let i = 0; i < sc.walk.length; i++) if (sc.walk[i] && area[i] > 0 && cnt[i] / area[i] >= 0.9 && !(i % sc.Wc === hc[0] && ((i / sc.Wc) | 0) === hc[1])) tiles.push(i);
    const pick = [tiles[0], tiles[Math.floor(tiles.length / 2)], tiles[tiles.length - 1]].map((i) => { const cx = i % sc.Wc, cy = (i / sc.Wc) | 0, b = PNT.tilePx(sc, cx, cy), m = sc.toMap(cx, cy); return { cell: [cx, cy], screen: at(b[0], b[1]), map: m }; });
    let wall = null, back = null; for (let p = 0; p < Wp * Hp && !wall; p += 3) { const bx = p % Wp, by = (p / Wp) | 0, inFrame = bx >= g.org[0] + 8 && by >= g.org[1] + 8; if (!inFrame) continue; if (!wall && face[p] === 1 && !sc.walk[tid[p]]) wall = at(bx + 0.5, by + 0.5); }
    const cv = document.querySelector('#stage figure:not([hidden]) canvas'); back = g.x > 12 ? [g.x / 2, g.y + 40] : [g.x + 40, Math.max(2, g.y / 2)]; return { pick, wall, back, frame: [g.x, g.y, cv.clientWidth, cv.clientHeight], n: tiles.length }; });
  ok('the page offers visible walkable tiles to click in room 17 (and a wall top and a background pixel)', spots.n > 20 && spots.pick.length === 3 && !!spots.wall && !!spots.back, { n: spots.n, wall: spots.wall, back: spots.back, frame: spots.frame });
  for (const sp of spots.pick) { await click(sp.screen); const h = await hero(); ok(`a click on the scene tile ${sp.cell} puts the hero on its tile (S ${sp.map})`, Math.floor(h.x) === (await ev(() => window.__evo.S().ox)) + sp.map[0] && Math.floor(h.y) === (await ev(() => window.__evo.S().oy)) + sp.map[1] && h.room === 17, { h, sp }); }
  const before = await hero(); await click(spots.wall); const afterWall = await hero(); ok('a click on the top of a wall or a pillar leaves the hero where it was', afterWall.x === before.x && afterWall.y === before.y, { before, afterWall });
  await click(spots.back); const afterBack = await hero(); ok('a click on the background leaves the hero where it was', afterBack.x === before.x && afterBack.y === before.y, { before, afterBack });
  ok('the caption still names room 17 after the clicks', /room 17\b/.test(await cap()));

  // (5) the route on the pixels, and the guide switch
  const route = () => ev(() => { const e = window.__evo, sc = e.scene25Get(17), g = e.s5Geo(), PNT = window.EVO.s5.paint, seg = sc.routeStretch.seg, cv = document.querySelector('#stage figure:not([hidden]) canvas'), ctx = cv.getContext('2d'), dpr = cv.width / cv.clientWidth, { tid, face, Wp, Hp } = sc.paint;
    const vt = (c) => { const [bx, by] = PNT.tilePx(sc, c[0], c[1]), x = Math.round(bx), y = Math.round(by), p = y * Wp + x; return x >= 0 && y >= 0 && x < Wp && y < Hp && face[p] === 1 && tid[p] === c[1] * sc.Wc + c[0]; };
    const at = (c) => { const b = PNT.tilePx(sc, c[0], c[1]); return [g.x + (b[0] - g.org[0]) * g.s, g.y + (b[1] - g.org[1]) * g.s]; };
    let segs = 0, hit = 0, hidden = 0; const pix = [];
    for (let i = 0; i + 1 < seg.length; i++) { if (!vt(seg[i]) || !vt(seg[i + 1])) { hidden++; continue; } segs++; const p = at(seg[i]), q = at(seg[i + 1]), mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, nb = []; let found = false;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const d = ctx.getImageData(Math.round((mx + dx) * dpr), Math.round((my + dy) * dpr), 1, 1).data; nb.push([d[0], d[1], d[2]]); if (Math.abs(d[0] - 255) <= 8 && Math.abs(d[1] - 236) <= 8 && Math.abs(d[2] - 190) <= 8) found = true; }
      if (found) hit++; pix.push(nb); }
    return { segs, hit, hidden, total: seg.length - 1, pix }; });
  const onPix = await route(), hOn = await hashCanvas();
  console.log(`MEASURED route on the canvas: ${onPix.hit} of ${onPix.segs} midpoints hold the exact route colour (the line is 1.6 px wide at scale 1: a segment on a pixel boundary is antialiased over the dark edge, e.g. (211, 195, 160) at 80 % coverage)`);
  await page.evaluate(() => { const i = document.querySelector('#t-s5Guide'); i.checked = false; i.dispatchEvent(new Event('change', { bubbles: true })); }); await idle(); const hOff = await hashCanvas(), offPix = await route();
  const drawn = onPix.pix.filter((nb, i) => nb.some((c, k) => Math.abs(c[0] - offPix.pix[i][k][0]) + Math.abs(c[1] - offPix.pix[i][k][1]) + Math.abs(c[2] - offPix.pix[i][k][2]) >= 60)).length;
  ok(`the route is on the canvas: ${drawn} of the ${onPix.segs} segments between two visible tiles change at least one pixel around their midpoint by 60 or more against the same panel with the guide off (${onPix.hidden} segments touch a hidden tile and are dashed)`, onPix.segs >= 5 && onPix.segs === offPix.segs && drawn === onPix.segs , { onPix: { segs: onPix.segs, hit: onPix.hit, hidden: onPix.hidden }, drawn });
  ok('guide off: the route and the flat hero are gone (another picture, no route-coloured midpoint)', hOff !== hOn && offPix.hit === 0, { offPix: { segs: offPix.segs, hit: offPix.hit } });
  await page.evaluate(() => { const i = document.querySelector('#t-s5Guide'); i.checked = true; i.dispatchEvent(new Event('change', { bubbles: true })); }); await idle(); const hBack = await hashCanvas();
  ok('guide on again: the same pixels as before', hBack === hOn, { hOn, hBack });

  // (6) a mark mode places the mark on the scene
  { const st0 = await ev(() => { const e = window.__evo; e.setIncMode('obj'); return e.inc.objectives.length; });
    const sp = spots.pick[1]; await click(sp.screen); const m = await ev(() => { const e = window.__evo, S = e.S(), r = e.s5RouteTiles(); return { n: e.inc.objectives.length, last: e.inc.objectives[e.inc.objectives.length - 1], routeLast: r ? [S.ox + (r[r.length - 1] % S.W), S.oy + ((r[r.length - 1] / S.W) | 0)] : null, info: document.querySelector('#incInfo').innerText }; });
    const S0 = await ev(() => ({ ox: window.__evo.S().ox, oy: window.__evo.S().oy }));
    ok('with "Add objective" on, a click on a scene tile adds the objective on that tile and the route of the scene now ends there', m.n === st0 + 1 && m.last.x === S0.ox + sp.map[0] && m.last.y === S0.oy + sp.map[1] && m.routeLast.join() === [m.last.x, m.last.y].join() && /Objective 2/.test(m.info), m);
    await ev(() => { const e = window.__evo; e.inc.objectives.pop(); e.setIncMode(null); e.redraw(); }); await idle(); await idle();
    ok('the example\'s route is back after removing it (71 tiles)', (await ev(() => window.__evo.s5RouteTiles().length)) === 71); }

  // (7) the depth pass with the hero by click
  await page.evaluate(() => { const i = document.querySelector('#t-s5Depth'); i.checked = true; i.dispatchEvent(new Event('change', { bubbles: true })); }); await idle();
  const t1 = await waitFor(() => { const s = window.__evo.st.s5Stats; return s && s.depth; }); ok(`depth pass on: the frame arrives (${t1} ms) and the geometry of the click carries the shift of the pose`, t1 > 0 && (await ev(() => typeof window.__evo.s5Geo().shift)) === 'function', t1);
  const dBase = await hashCanvas(), dHero = await hero(), bb = await page.locator('#stage figure:not([hidden]) canvas').boundingBox();
  // the pointer picks the pose of the parallax: find a pose (left, right, top third) with visible tiles under it whose pixel the parallax moves, and click on one of them there
  const hover = { '-1,0': [0.1, 0.8], '1,0': [0.9, 0.8], '0,-1': [0.5, 0.1] };
  let spotsD = { list: [], n: 0 }, poseKey = '', tPose = -1;
  for (const key of Object.keys(hover)) {
    await page.mouse.move(bb.x + bb.width * hover[key][0], bb.y + bb.height * hover[key][1]); await idle(); tPose = await waitFor((k) => { const s = window.__evo.st.s5Stats; return s && s.depth && s.pose.join() === k; }, key);
    spotsD = await ev((key) => { const e = window.__evo, sc = e.scene25Get(e.s5Room()), g = e.s5Geo(), PNT = window.EVO.s5.paint, { tid, face, area, Wp, Hp } = sc.paint, cnt = new Int32Array(sc.Wc * sc.Hc); for (let p = 0; p < Wp * Hp; p++) if (face[p] === 1) cnt[tid[p]]++;
      const S = e.S(), hc = sc.toC(Math.floor(e.st.hero.x) - S.ox, Math.floor(e.st.hero.y) - S.oy), cv = document.querySelector('#stage figure:not([hidden]) canvas'), W = cv.clientWidth, H = cv.clientHeight, out = [];
      for (let i = 0; i < sc.walk.length; i++) { if (!(sc.walk[i] && area[i] > 0 && cnt[i] / area[i] >= 0.9) || Math.hypot(i % sc.Wc - hc[0], ((i / sc.Wc) | 0) - hc[1]) <= 4) continue;
        const cx = i % sc.Wc, cy = (i / sc.Wc) | 0, b = PNT.tilePx(sc, cx, cy), d = g.shift ? g.shift(b[0], b[1]) : [0, 0], sx = g.x + (b[0] + d[0] - g.org[0]) * g.s, sy = g.y + (b[1] + d[1] - g.org[1]) * g.s;
        if (window.EVO.s5.depthview.poseOf(2 * sx / W - 1, 2 * sy / H - 1).join() === key && Math.hypot(d[0], d[1]) >= 1) out.push({ screen: [sx, sy], map: sc.toMap(cx, cy), shift: d, cell: [cx, cy] }); }
      return { list: out.slice(0, 40), n: out.length, frame: [g.x, g.y, W, H] }; }, key);
    poseKey = key; if (spotsD.n >= 3) break; }
  ok(`depth pass, pose (${poseKey}) (${tPose} ms): there are visible tiles under that pose whose pixel is moved by the parallax (at least 1 buffer px)`, tPose > 0 && spotsD.n >= 3, { tPose, n: spotsD.n, frame: spotsD.frame });
  const sx = spotsD.list.sort((p, q) => Math.hypot(q.shift[0], q.shift[1]) - Math.hypot(p.shift[0], p.shift[1]))[0]; // the tile with the largest shift
  const S0 = await ev(() => ({ ox: window.__evo.S().ox, oy: window.__evo.S().oy }));
  await page.mouse.move(bb.x + sx.screen[0], bb.y + sx.screen[1]); await idle(); await idle(); const poseHere = await ev(() => window.__evo.st.s5d.pose.join());
  ok('the pointer on that pixel is still on the same pose (the picture the click is read from)', poseHere === poseKey, { poseHere, poseKey });
  await click(sx.screen); const t2 = await waitFor((k) => { const s = window.__evo.st.s5Stats; return s && s.depth && s.pose.join() === k; }, poseKey, 60000), dNew = await hero();
  ok(`depth pass on: a click on a tile drawn ${sx.shift.map((v) => v.toFixed(1))} buffer px from its flat place puts the hero on THAT tile (S ${sx.map})`, Math.floor(dNew.x) === S0.ox + sx.map[0] && Math.floor(dNew.y) === S0.oy + sx.map[1], { dNew, sx });
  const naive = await ev((sx) => { const e = window.__evo, sc = e.scene25Get(e.s5Room()), g = e.s5Geo(), PNT = window.EVO.s5.paint, hit = PNT.tileAt(sc, g.org[0] + (sx.screen[0] - g.x) / g.s, g.org[1] + (sx.screen[1] - g.y) / g.s); return hit ? sc.toMap(hit[0], hit[1]) : null; }, sx);
  console.log('MEASURED the naive reading (no shift undone) of that click gives S ' + JSON.stringify(naive) + ' against the right ' + JSON.stringify(sx.map));
  ok('the new hero is a new job: the depth frame of it arrives (the scene was flat while it ran) and is another picture', t2 > 0 && (await hashCanvas()) !== dBase && /depth pass/.test(await cap()), { t2, dHero, dNew });
  await page.evaluate(() => { const i = document.querySelector('#t-s5Depth'); i.checked = false; i.dispatchEvent(new Event('change', { bubbles: true })); }); await idle(); await idle();

  // (8) the control
  const gv = await vis('#t-s5Guide'); ok('Cam 9 of mode 7: the guide switch is offered and enabled (on by default)', gv && gv.shown && !gv.disabled && await ev(() => document.querySelector('#t-s5Guide').checked), gv);
  await page.click('#presets button[data-id="oblique"]'); await idle(); await idle(); const gv3 = await vis('#t-s5Guide'), tt = await ev(() => document.querySelector('#t-s5Guide').closest('label').title || '');
  ok('Cam 3: the guide switch is greyed with "Requires: ..."', gv3 && gv3.disabled && /Requires/.test(tt), { gv3, tt: tt.slice(0, 100) });
  await ev(() => window.__evo.setMode('terrain')); await idle(); await idle(); await idle();
  const bt = await bmp(); ok('leaving mode 7 (the strip hides, the canvas grows back), no input: the bitmap still equals the laid-out size', bt.length > 0 && bt.every((x) => x[0] === x[2] && x[1] === x[3]), bt);
  ok('no page error', a.errs.length === 0, a.errs.slice(0, 3));
  console.log(`\n${pass} passed, ${fail} failed`); await a.browser.close(); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
