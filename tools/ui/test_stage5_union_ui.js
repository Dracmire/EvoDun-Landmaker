/* STAGE 5 (mode 7), V8 "COMMON PLANE" in the viewer: the rooms of the window drawn as ONE 2.5D scene (src/ui.js `s5UnionOn` / `s5SceneOf`, src/s5/scene.js with a list of rooms, src/s5/paint.js `followPan`).
   (1) the switch `#t-s5Union` exists in mode 7 only (hidden in the Stage), is ON by default and is enabled in Cam 9;
   (2) the panel shows the union: the caption and the info line name the five rooms, the scene is the union (rooms 27, 20, 17, 6, 5, one route stretch of 71 tiles, valid, no gates between the rooms) and it is wider than the scene of one room;
   (3) the chain strip keeps one chip per room with the numbers from the ONE scene (pillars, % hidden, route tiles): the pillars and the route tiles of the chips add up to the scene's;
   (4) the switch off gives the scene of the hero's room (the caption says room 27, another picture), back on gives the same pixels as before;
   (5) the window is wider than the panel: zoomed in the view FOLLOWS the hero (its feet stay at the centre of the panel) when the chain strip sends it to another room, a drag stops the follow, a chip starts it again;
   (6) a click on a visible walkable tile of ANOTHER room of the union puts the hero there; the chips send the hero to the first route tile of their room;
   (7) the manifest: `viewer.stage5.union` is written only when off, a block with `union: false` loads with the switch off, an absent key means on, and entering the mode again resets it;
   (8) the depth pass runs on the union (the frame arrives; its time is MEASURED, not asserted); no page error.
     NODE_PATH=$(npm root -g) node tools/ui/test_stage5_union_ui.js */
const { open } = require('./common');
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('PASS ' + name); } else { fail++; console.log('FAIL ' + name, extra === undefined ? '' : JSON.stringify(extra).slice(0, 700)); } };
(async () => {
  const a = await open({ w: 1500, h: 900, modes: true, union: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle();
  const hashCanvas = () => ev(() => { const cv = document.querySelector('#stage figure:not([hidden]) canvas'), d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let h = 2166136261 >>> 0; for (let i = 0; i < d.length; i += 4) { h ^= d[i] | (d[i + 1] << 8) | (d[i + 2] << 16); h = Math.imul(h, 16777619) >>> 0; } return h; });
  const cap = () => ev(() => (document.querySelector('#stage figure:not([hidden]) figcaption') || {}).innerText || '');
  const info = () => ev(() => (document.querySelector('#info') || {}).innerText || '');
  const hero = () => ev(() => { const e = window.__evo, S = e.S(); return { x: e.st.hero.x, y: e.st.hero.y, room: e.s5Room(), idx: e.st.stageIdx, tile: (Math.floor(e.st.hero.y) - S.oy) * S.W + Math.floor(e.st.hero.x) - S.ox }; });
  const chips = () => ev(() => [...document.querySelectorAll('#s5chain button')].map((b) => ({ k: +b.dataset.k, room: +b.dataset.room, on: b.classList.contains('on'), text: b.innerText.replace(/\s+/g, ' ').trim() })));
  const setCheck = async (id, v) => { await ev(([id, v]) => { const i = document.querySelector(id); i.checked = v; i.dispatchEvent(new Event('change', { bubbles: true })); }, [id, v]); await idle(); await idle(); };
  const waitFor = async (fn, arg, ms = 120000) => { const t0 = Date.now(); for (;;) { if (await ev(fn, arg)) return Date.now() - t0; if (Date.now() - t0 > ms) return -1; await page.waitForTimeout(30); } };
  const vis = (id) => ev((id) => { const e = document.querySelector(id); return e ? { shown: !!e.offsetParent, disabled: !!e.disabled, checked: !!e.checked } : null; }, id);
  const heroScreen = () => ev(() => { const e = window.__evo, g = e.s5Geo(), sc = g.sc, S = e.S(), c = sc.toC(Math.floor(e.st.hero.x) - S.ox, Math.floor(e.st.hero.y) - S.oy), b = window.EVO.s5.paint.tilePx(sc, c[0], c[1]), cv = document.querySelector('#stage figure:not([hidden]) canvas');
    return { x: g.x + (b[0] - g.org[0]) * g.s, y: g.y + (b[1] - g.org[1]) * g.s, w: cv.clientWidth, h: cv.clientHeight, zoom: e.st.s5v ? e.st.s5v.zoom : 1, panX: e.st.s5v ? e.st.s5v.panX : 0, panY: e.st.s5v ? e.st.s5v.panY : 0, moved: !!(e.st.s5v && e.st.s5v.moved) }; });
  const vb = () => ev(() => JSON.parse(JSON.stringify(window.__evo.viewerBlock())));
  const box = async () => page.locator('#stage figure:not([hidden]) canvas').boundingBox();
  const IDS = [27, 20, 17, 6, 5];

  // (1) where the switch is
  await ev(() => window.__evo.setMode('stage')); await idle(); await idle();
  { const v = await vis('#t-s5Union'); ok('in the Stage (mode 3) the common-plane switch is not offered', !v || !v.shown, v); }
  await ev(() => window.__evo.setMode('stage5')); await idle(); await idle(); await idle();
  { const v = await vis('#t-s5Union'); ok('in Stage 5 the common-plane switch is offered, ON by default and enabled in Cam 9', !!v && v.shown && v.checked && !v.disabled, v); }
  ok('the page says the common plane is on (the window has five rooms)', await ev(() => window.__evo.s5UnionOn()) === true);

  // (2) the union is on the panel
  const U = await ev(() => { const e = window.__evo, sc = e.s5Scene(), one = e.scene25Get(27), rs = sc.routeStretch;
    return { rooms: sc.rooms, err: sc.error || null, gates: sc.gates ? sc.gates.length : -1, route: rs ? rs.tiles : -1, valid: rs ? rs.validConverted : null, stretches: rs ? rs.stretches : null, Wc: sc.Wc, Hc: sc.Hc, oneW: one.Wc, oneH: one.Hc, pillars: sc.pillars.length, per: sc.perRoom }; });
  ok('the scene of the panel is the union of the five rooms (27, 20, 17, 6, 5), no error', !U.err && U.rooms && U.rooms.join() === IDS.join(), U);
  ok('the union has no gates between the rooms and ONE route stretch of 71 tiles, valid', U.gates === 0 && U.route === 71 && U.valid === true && U.stretches === 1, { g: U.gates, r: U.route, v: U.valid, s: U.stretches });
  ok('the union is wider than the scene of room 27 alone', U.Wc > U.oneW, [U.Wc, U.oneW]);
  { const c = await cap(), i = await info(); ok('the caption names the five rooms', /rooms 27 · 20 · 17 · 6 · 5/.test(c), c); ok('the info line names the five rooms', /2\.5D scene, rooms 27, 20, 17, 6, 5:/.test(i), i.slice(0, 260)); }
  const stats = await ev(() => JSON.parse(JSON.stringify(window.EVO && window.__evo.st.s5Stats || null)));
  ok('the stats say the panel is a union', !!stats && stats.union === true, stats);
  const sizeUnion = stats ? [stats.w, stats.h] : [0, 0];

  // (3) the chain strip: the numbers come from the ONE scene
  const cs = await chips();
  ok('five chips, rooms 27, 20, 17, 6, 5, each with pillars, % hidden', cs.length === 5 && cs.map((c) => c.room).join() === IDS.join() && cs.every((c) => /\d+ pillars · \d+ % hidden/.test(c.text)), cs);
  { const sumP = cs.reduce((n, c) => n + +/(\d+) pillars/.exec(c.text)[1], 0), sumR = cs.reduce((n, c) => n + (/route (\d+)/.exec(c.text) ? +/route (\d+)/.exec(c.text)[1] : 0), 0);
    ok(`the pillars of the chips add up to the union's (${U.pillars}) and the route tiles to 71`, sumP === U.pillars && sumR === 71, { sumP, sumR, pillars: U.pillars }); }
  ok('the chips agree with the scene\'s perRoom', cs.every((c) => { const pr = U.per[c.room]; return pr && new RegExp(`^.*${pr.pillars} pillars`).test(c.text); }), U.per);

  // (4) the switch off: the room of the hero; back on: the same pixels
  const hU = await hashCanvas();
  await setCheck('#t-s5Union', false);
  { const c = await cap(), st2 = await ev(() => JSON.parse(JSON.stringify(window.__evo.st.s5Stats))), hOff = await hashCanvas(), un = await ev(() => window.__evo.s5UnionOn());
    ok('off: the page says it is not a union and the caption names room 27 only', un === false && /room 27/.test(c) && !/rooms 27/.test(c), { un, c });
    ok('off: the panel is another picture and a narrower frame', hOff !== hU && st2.union === false && st2.w < sizeUnion[0], { hOff, hU, w: st2.w, wU: sizeUnion[0] }); }
  await setCheck('#t-s5Union', true);
  { const h2 = await hashCanvas(); ok('back on: the same pixels as the first time', h2 === hU, [h2, hU]); }

  // (5) the view follows the hero when the window is zoomed in
  await ev(() => document.querySelector('#reset').click()); await idle(); await idle();
  { const b = await box(); await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); for (let k = 0; k < 8; k++) { await page.mouse.wheel(0, -100); await idle(); } await idle(); }
  const near = (h) => Math.abs(h.x - h.w / 2) <= 3 && Math.abs(h.y - h.h / 2) <= 3;
  { const h0 = await heroScreen(); ok(`zoomed in (x${h0.zoom.toFixed(2)}): the hero's feet are at the centre of the panel (${h0.x.toFixed(1)}, ${h0.y.toFixed(1)} of ${h0.w} x ${h0.h})`, h0.zoom > 1.8 && near(h0), h0);
    await page.click('#s5chain button[data-k="4"]'); await idle(); await idle(); const h1 = await heroScreen(), hh = await hero();
    ok('the chip of room 5 sends the hero there and the view travels with it: the hero is at the centre again and the pan changed', hh.room === 5 && near(h1) && (Math.abs(h1.panX - h0.panX) > 50 || Math.abs(h1.panY - h0.panY) > 50), { h0, h1, room: hh.room });
    const b = await box(); await page.mouse.move(b.x + 300, b.y + 300); await page.mouse.down(); await page.mouse.move(b.x + 420, b.y + 360, { steps: 6 }); await page.mouse.up(); await idle(); await idle();
    const h2 = await heroScreen(); ok('after a drag the pan is the user\'s: the hero is no longer at the centre and the view is marked as moved', h2.moved && !near(h2), h2);
    await page.click('#s5chain button[data-k="0"]'); await idle(); await idle(); const h3 = await heroScreen(); ok('the chip of room 27 starts the follow again: the hero is at the centre', !h3.moved && near(h3), h3); }
  await ev(() => document.querySelector('#reset').click()); await idle(); await idle();
  { const h = await heroScreen(); ok('reset (double click): zoom 1, the whole union on the panel, no pan', h.zoom === 1 && h.panX === 0 && h.panY === 0, h); }

  // (6) a click on another room of the union; the chips go to the first route tile of their room
  const spot = await ev(() => { const e = window.__evo, g = e.s5Geo(), sc = g.sc, S = e.S(), PNT = window.EVO.s5.paint, { tid, face, area, Wp, Hp } = sc.paint, cnt = new Int32Array(sc.Wc * sc.Hc);
    for (let p = 0; p < Wp * Hp; p++) if (face[p] === 1) cnt[tid[p]]++;
    const cand = []; for (let i = 0; i < sc.walk.length; i++) { if (!sc.walk[i] || !(area[i] > 0) || cnt[i] / area[i] < 0.9) continue; const cx = i % sc.Wc, cy = (i / sc.Wc) | 0, m = sc.toMap(cx, cy), t = m[1] * S.W + m[0]; if (S.roomMap[t] === 6 && window.EVO.stage.walkable(S, t)) cand.push([cx, cy, m, t]); }
    if (!cand.length) return null; const [cx, cy, m, t] = cand[Math.floor(cand.length / 2)], b = PNT.tilePx(sc, cx, cy); return { n: cand.length, screen: [g.x + (b[0] - g.org[0]) * g.s, g.y + (b[1] - g.org[1]) * g.s], map: [S.ox + m[0], S.oy + m[1]], t }; });
  ok('the union offers visible walkable tiles of room 6 to click', !!spot && spot.n > 5, spot);
  if (spot) { const b = await box(); await page.mouse.click(b.x + spot.screen[0], b.y + spot.screen[1]); await idle(); await idle(); const h = await hero();
    ok(`a click on a tile of room 6 puts the hero there (${spot.map}) and the lit chip is room 6`, Math.floor(h.x) === spot.map[0] && Math.floor(h.y) === spot.map[1] && h.room === 6 && (await chips()).find((c) => c.on).room === 6, { h, spot }); }
  for (const k of [3, 1, 4, 0, 2]) { await page.click(`#s5chain button[data-k="${k}"]`); await idle(); await idle(); const h = await hero(), want = await ev((id) => { const e = window.__evo, S = e.S(), rt = e.s5RouteTiles(); return rt.find((q) => S.roomMap[q] === id); }, IDS[k]);
    ok(`chip ${k + 1} (room ${IDS[k]}): the hero is on the first tile of the route in that room`, h.room === IDS[k] && h.idx === k && h.tile === want, { h, want }); }

  // (7) the manifest
  { const v0 = await vb(); ok('union on: no `union` key in the manifest block', !(v0.stage5 && 'union' in v0.stage5), v0.stage5); }
  await setCheck('#t-s5Union', false);
  { const v1 = await vb(); ok('union off: the block carries `union: false`', v1.stage5 && v1.stage5.union === false, v1.stage5);
    await setCheck('#t-s5Union', true); const v2 = await vb(); ok('union back on: the key is gone', !(v2.stage5 && 'union' in v2.stage5), v2.stage5);
    await ev((v) => { window.__evo.applyViewerBlock(v); window.__evo.redraw(); }, v1); await idle(); await idle();
    ok('loading a block with `union: false` leaves the switch off and the panel on one room', await ev(() => window.__evo.s5UnionOn()) === false && !(await vis('#t-s5Union')).checked && /room \d+/.test(await cap()) && !/rooms /.test(await cap()), await cap());
    await ev((v) => { const o = Object.assign({}, v); delete o.stage5; window.__evo.applyViewerBlock(o); window.__evo.redraw(); }, v1); await idle(); await idle();
    ok('loading a block without the key opens the common plane (a pack saved before V8)', await ev(() => window.__evo.s5UnionOn()) === true && /rooms 27 · 20/.test(await cap()), await cap()); }
  await setCheck('#t-s5Union', false);
  await ev(() => window.__evo.setMode('stage')); await idle(); await idle(); await ev(() => window.__evo.setMode('stage5')); await idle(); await idle(); await idle();
  ok('entering the mode again resets the switch to ON', await ev(() => window.__evo.s5UnionOn()) === true && (await vis('#t-s5Union')).checked);

  // (8) the depth pass on the union: the frame arrives (its time is measured)
  await setCheck('#t-s5Depth', true);
  { const t = await waitFor(() => { const s = window.__evo.st.s5Stats; return !!s && s.depth === true; }, undefined, 180000), s = await ev(() => JSON.parse(JSON.stringify(window.__evo.st.s5Stats)));
    console.log(`MEASURED depth pass on the union in the page: first frame after ${t} ms; frame ${s && s.w} x ${s && s.h} px, pass ${s && s.ms ? s.ms.toFixed(0) : '?'} ms`);
    ok('the depth pass delivers a frame for the union (the caption names the five rooms)', t >= 0 && /rooms 27 · 20 · 17 · 6 · 5/.test(await cap()), { t, cap: await cap() }); }
  await setCheck('#t-s5Depth', false);
  ok('no page error', a.errs.length === 0, a.errs.slice(0, 3));
  console.log(`\n${pass} passed, ${fail} failed`); await a.browser.close(); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
