/* STAGE 5 (mode 7), V3 "DEPTH PASS" in the viewer (src/s5/depth.js + src/s5/depthview.js driven by src/ui.js in Cam 9).
   (1) the switch "Depth pass" and the slider "Halo" exist in mode 7 only (modes 1-4 and 6 do not offer them) and are greyed out outside Cam 9;
   (2) OFF (the default) = the flat scene of V2, pixel for pixel: the canvas hash before switching it on equals the hash after switching it on and off again;
   (3) ON: the flat scene stays on the panel while the pass is computed (caption "computing"), then the frame of the pose arrives (caption "depth pass", pose (0, 0)); the canvas differs from the flat one;
       the time to the first frame of every room of the chain is MEASURED and printed (the V3 gate of the README is about 1 s for room 6);
   (4) the page does not block: while room 6 is computed the longest gap between two animation frames is MEASURED, and a bound is asserted (the monolithic frame takes 5 s);
   (5) the pointer picks the pose: the left third gives pose (-1, 0), another frame; back in the middle gives the base frame again at once, the same pixels as before (cached);
   (6) the halo slider recomputes the pose with another halo (the canvas changes where the parallax uncovers holes, pose (-1, 0));
   (7) a wheel zoom and a drag pan move the depth frame without recomputing it; Cam 1 shows the terrain and greys the controls; the other modes do not show them; no page error.
     NODE_PATH=$(npm root -g) node tools/ui/test_stage5_depth_ui.js */
const crypto = require('crypto');
const { open } = require('./common');
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('PASS ' + name); } else { fail++; console.log('FAIL ' + name, extra === undefined ? '' : JSON.stringify(extra).slice(0, 700)); } };
(async () => {
  const a = await open({ w: 1500, h: 900, modes: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle();
  await ev(() => { window.EVO.s5.still.HYP.MODEL = 'shadow'; });   /* V17b: this script measures the pictures that the POINTER pose changes (the V17 pose layer); in the projection model the pose moves nothing, so it runs with the V17 shadow / edge model, a test flag (the same mechanism as test_stage5_still_ui.js) */
  const goRoom = async (id) => { await ev((id) => { const e = window.__evo, S = e.S(), c = window.EVO.stage.roomCentre(S, id); e.st.stageIdx = e.st.stageRooms.indexOf(id); e.st.follow = true; e.st.hero = { x: S.ox + c.x, y: S.oy + c.y }; e.redraw(); }, id); await idle(); await idle(); };
  const hashCanvas = () => ev(() => { const cv = document.querySelector('#stage figure:not([hidden]) canvas'), d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let h = 2166136261 >>> 0; for (let i = 0; i < d.length; i += 4) { h ^= d[i] | (d[i + 1] << 8) | (d[i + 2] << 16); h = Math.imul(h, 16777619) >>> 0; } return h.toString(16) + ':' + cv.width + 'x' + cv.height; });
  const cap = () => ev(() => (document.querySelector('#stage figure:not([hidden]) figcaption') || {}).innerText || '');
  const sts = () => ev(() => { const s = window.__evo.st; return { preset: s.preset, d: s.s5d, s5: s.s5Stats || null }; });
  const waitFrame = async (pose, ms = 60000) => { const t0 = Date.now(); for (;;) { const s = await sts(); if (s.s5 && s.s5.depth && s.s5.pose.join() === pose.join()) return Date.now() - t0; if (Date.now() - t0 > ms) return -1; await page.waitForTimeout(30); } };
  const setDepth = async (on) => { await page.evaluate((on) => { const i = document.querySelector('#t-s5Depth'); i.checked = on; i.dispatchEvent(new Event('change', { bubbles: true })); }, on); await idle(); };
  const panelBox = async () => page.locator('#stage figure:not([hidden]) canvas').boundingBox();

  // (1) where the controls are
  const vis = (id) => ev((id) => { const e = document.querySelector(id); return e ? { shown: !!e.offsetParent, disabled: !!e.disabled } : null; }, id);
  for (const m of ['terrain', 'rooms', 'stage', 'curves']) { await ev((m) => window.__evo.setMode(m), m); await idle(); await idle(); const v = await vis('#t-s5Depth'), h = await vis('#s-s5Light'); ok(`mode "${m}" does not offer the depth pass switch or the halo slider`, (!v || !v.shown) && (!h || !h.shown), { v, h }); }
  await ev(() => window.__evo.setMode('stage5')); await idle(); await idle(); await goRoom(17);
  await ev(() => { const i = document.querySelector('#t-s5Relief'); i.checked = false; i.dispatchEvent(new Event('change', { bubbles: true })); }); await idle(); // V6 (announced in the PR): this test measures the scene of the MOCK (golden colours / the V3-V4 behaviour of the flat fallback and the grid of six poses), so Relief is switched off; the relief itself is tools/ui/test_stage5_relief_ui.js
  await ev(() => { const i = document.querySelector('#t-s5Talud'); i.checked = false; i.dispatchEvent(new Event('change', { bubbles: true })); }); await idle(); // V7 (announced in the PR): the talud is ON by default since [U] 2026-12-01 13:28; this test measures the scene of the MOCK, so the talud is switched off like the relief
  await ev(() => { const i = document.querySelector('#s-s5StairLen'); i.value = 1; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); }); await idle(); // V7.6 (announced in the PR): the stairs are cut to 0.5 of the DAC length by default since [U]'s 2026-12-01 16:19 request; this test measures the scene of the mock (the golden, the DAC length), so it sets the slider to 1
  let v = await vis('#t-s5Depth'), h = await vis('#s-s5Light');
  /* EXPECTATION CHANGED ON PURPOSE (V6, announced in the PR): V3 asserted that the halo slider is ENABLED with the pass off. With the pass off the halo changes nothing, so it now requires the pass ("Requires: turn on the Depth pass": `s5DepthOn`): shown but disabled until the switch is on (checked below). */
ok('mode 7 at Cam 9 offers the switch (off, enabled) and shows the halo slider disabled until the depth pass is on', v && v.shown && !v.disabled && h && h.shown && h.disabled && (await sts()).d.on === false, { v, h });
  ok('the default state of the pass is OFF and the halo is 0.4 (the mock)', (await sts()).d.on === false && (await sts()).d.light === 0.4);

  // (2) OFF = V2
  const flat0 = await hashCanvas(), cap0 = await cap();
  ok('off: the caption is the V2 caption (room 17, painted px, no depth words)', /2\.5D scene · room 17/.test(cap0) && !/depth/i.test(cap0), cap0.slice(0, 120));

  // (3) ON
  // V6 (announced in the PR): `idle()` now waits for the depth pass too (slStats().pending counts the scheduler, so the main control s5Depth changes the canvas by the time a harness looks), so the moment "flat while computing" is observed
  // WITHOUT waiting: the switch is dispatched and the caption is polled until it says computing (the pass takes 0.5-1.6 s)
  await page.evaluate(() => { const i = document.querySelector('#t-s5Depth'); i.checked = true; i.dispatchEvent(new Event('change', { bubbles: true })); });
  { const t0 = Date.now(); while (!/computing pose/.test(await cap()) && Date.now() - t0 < 5000) await page.waitForTimeout(10); }
  const capBusy = await cap(), flatWhile = await hashCanvas(); await idle();
  { const h2 = await vis('#s-s5Light'); ok('on: the halo slider is enabled', h2 && h2.shown && !h2.disabled, h2); }
  ok('on: the flat scene stays on the panel while the pose is computed (same pixels, caption says computing)', flatWhile === flat0 && /computing pose \(0, 0\)/.test(capBusy), { capBusy: capBusy.slice(0, 120), same: flatWhile === flat0 });
  const t17 = await waitFrame([0, 0]); const base17 = await hashCanvas(), capOn = await cap();
  ok(`room 17: the frame of the base pose arrives (${t17} ms in this browser), caption "depth pass", the canvas is no longer the flat one`, t17 > 0 && base17 !== flat0 && /depth pass/.test(capOn) && /pose \(0, 0\)/.test(capOn), { t17, capOn: capOn.slice(0, 160) });
  const s17 = await sts(); ok('room 17: the stats carry the depth frame (w x h, the pass milliseconds)', s17.s5.depth === true && s17.s5.w > 300 && s17.s5.h > 300 && s17.s5.ms > 0, s17.s5);
  console.log('MEASURED room 17 base pose in this browser: ' + t17 + ' ms after the switch call returned (prepare + warp + effect, time-sliced), the pass itself ' + Math.round(s17.s5.ms) + ' ms');

  // (5) the pose by the pointer
  const bb = await panelBox();
  await page.mouse.move(bb.x + bb.width * 0.1, bb.y + bb.height * 0.8); await idle();
  const tL = await waitFrame([-1, 0]), left17 = await hashCanvas();
  ok(`the pointer on the left third gives pose (-1, 0) (${tL} ms) and another picture`, tL > 0 && left17 !== base17, { tL });
  await page.mouse.move(bb.x + bb.width * 0.5, bb.y + bb.height * 0.8); await idle();
  const tB = await waitFrame([0, 0], 5000), back17 = await hashCanvas();
  ok('back in the middle: the base pose is drawn again at once, the same pixels as before (cached frame)', tB >= 0 && tB < 400 && back17 === base17, { tB });
  await page.mouse.move(bb.x + bb.width * 0.5, bb.y + bb.height * 0.1); await idle();
  const tU = await waitFrame([0, -1]); ok(`the top third gives pose (0, -1) (${tU} ms)`, tU > 0 && (await hashCanvas()) !== base17);
  await page.mouse.move(bb.x + bb.width * 0.5, bb.y + bb.height * 0.8); await idle(); await waitFrame([0, 0], 5000);

  // (6) the halo
  await page.mouse.move(bb.x + bb.width * 0.1, bb.y + bb.height * 0.8); await idle(); await waitFrame([-1, 0], 5000); const l04 = await hashCanvas();
  await page.evaluate(() => { const i = document.querySelector('#s-s5Light'); i.value = '0.9'; i.dispatchEvent(new Event('change', { bubbles: true })); }); await idle();
  const tH = await waitFrame([-1, 0]); const l09 = await hashCanvas(), sH = await sts();
  ok(`the halo slider (0.9) recomputes the pose (-1, 0) (${tH} ms) and the holes are lit differently`, tH > 0 && sH.d.light === 0.9 && l09 !== l04, { tH, light: sH.d.light });
  await page.evaluate(() => { const i = document.querySelector('#s-s5Light'); i.value = '0.4'; i.dispatchEvent(new Event('change', { bubbles: true })); }); await idle(); await waitFrame([-1, 0], 20000);
  ok('halo back to 0.4: the pose (-1, 0) is the first picture again (cached by pose and halo)', (await hashCanvas()) === l04);
  // (6b) V16 H4: the SIGNED halo: range -1 .. 1, -0.5 recomputes and shades, 0 is another picture and is written, 0.4 is not written, the manifest round trip
  { const setH = async (v) => { await page.evaluate((v) => { const i = document.querySelector('#s-s5Light'); i.value = String(v); i.dispatchEvent(new Event('change', { bubbles: true })); }, v); await idle(); await waitFrame([-1, 0], 20000); };
    const rng = await page.evaluate(() => { const i = document.querySelector('#s-s5Light'); return [+i.min, +i.max, +i.step]; }); ok('H4 the halo slider ranges -1 .. 1 in steps of 0.05', rng[0] === -1 && rng[1] === 1 && rng[2] === 0.05, rng);
    await setH(-0.5); const hN = await hashCanvas(), sN = await sts(), bN = await page.evaluate(() => JSON.parse(JSON.stringify(window.__evo.viewerBlock())));
    ok('H4 -0.5 recomputes the pose and gives a picture that is neither 0.4 nor 0.9', sN.d.light === -0.5 && hN !== l04 && hN !== l09, { light: sN.d.light });
    ok('H4 the manifest writes halo -0.5', bN.stage5 && bN.stage5.halo === -0.5, bN.stage5);
    await setH(0); const h0 = await hashCanvas(), b0 = await page.evaluate(() => JSON.parse(JSON.stringify(window.__evo.viewerBlock())));
    ok('H4 halo 0 is another picture (no halo at all) and the manifest writes halo 0', h0 !== l04 && h0 !== hN && b0.stage5 && b0.stage5.halo === 0, b0.stage5);
    await setH(0.4); const b4 = await page.evaluate(() => JSON.parse(JSON.stringify(window.__evo.viewerBlock()))); ok('H4 halo 0.4 writes no key and is the first picture again', !(b4.stage5 && 'halo' in b4.stage5) && (await hashCanvas()) === l04, b4.stage5); }

  // (7) zoom and pan do not recompute
  await page.mouse.move(bb.x + bb.width * 0.5, bb.y + bb.height * 0.8); await idle(); await waitFrame([0, 0], 5000);
  const f0 = await ev(() => window.__evo.st.s5Stats.ms); await page.mouse.wheel(0, -100); await idle(); const wz = await sts();
  ok('a wheel step zooms the depth frame and does not recompute it (same pass milliseconds)', wz.s5.depth === true && wz.s5.ms === f0 && wz.d.pose.join() === '0,0', { f0, now: wz.s5.ms });
  await ev(() => { window.__evo.st.s5v = null; window.__evo.redraw(); }); await idle();

  // (4) the page does not block: room 6, the biggest one
  await setDepth(false); await goRoom(6); const flat6 = await hashCanvas();
  await ev(() => { window.__gaps = { max: 0, n: 0, last: performance.now(), stop: false }; const tick = () => { const t = performance.now(), g = window.__gaps; g.max = Math.max(g.max, t - g.last); g.last = t; g.n++; if (!g.stop) requestAnimationFrame(tick); }; requestAnimationFrame(tick); });
  const tOn = Date.now(); await setDepth(true); const t6 = await waitFrame([0, 0], 90000); const wall6 = Date.now() - tOn;
  await ev(() => { window.__gaps.stop = true; }); const gaps = await ev(() => ({ max: window.__gaps.max, n: window.__gaps.n }));
  const s6 = await sts();
  console.log(`MEASURED room 6 in this browser: first frame ${t6} ms after the switch (the pass ${Math.round(s6.s5.ms || 0)} ms, the monolithic one takes 5 s in Node); longest gap between two animation frames while it ran: ${Math.round(gaps.max)} ms over ${gaps.n} frames`);
  ok('room 6: the first frame arrives', t6 > 0 && (await hashCanvas()) !== flat6, { t6 });
  ok(`room 6: the page keeps painting while the pass runs: the longest gap between animation frames is ${Math.round(gaps.max)} ms (bound 1500 ms; the room is prepared in one go, the pass is sliced)`, gaps.max < 1500 && gaps.n > 10, gaps);
  void wall6;

  // (7b) the other cameras and the way back to off
  await page.click('#presets button[data-id="oblique"]'); await idle(); await idle();
  v = await vis('#t-s5Depth'); const tt = await ev(() => document.querySelector('#t-s5Depth').closest('label').title || '');
  ok('Cam 3 in mode 7 shows the terrain and greys out the switch ("Requires: ...")', !/2\.5D scene/.test(await cap()) && v && v.disabled && /Requires/.test(tt), { v, tt: tt.slice(0, 120) });
  await page.click('#presets button[data-id="s5"]'); await idle(); await idle();
  await setDepth(false); await goRoom(17); const flat1 = await hashCanvas();
  ok('off again: the flat scene of room 17 is the same pixels as before the pass was ever switched on', flat1 === flat0, { flat0, flat1 });
  ok('no page error', a.errs.length === 0, a.errs.slice(0, 3));
  console.log(`\n${pass} passed, ${fail} failed`); await a.browser.close(); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
