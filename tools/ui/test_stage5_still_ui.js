/* STAGE 5 (mode 7), V17 "STILL SCENE" in the viewer: the Display switch `s5Still` ("Still scene", default ON; src/ui.js, src/controls.js, src/modes.js, src/fields.js, src/s5/still.js, src/s5/depthview.js).
   (1) it exists in mode 7 only, is disabled until the depth pass is on, enabled with it, checked by default;
   (2) with it ON the floor does not move: halo 0 at pose (1, 0) is the picture of pose (0, 0), pixel for pixel; halo -1 and halo 0.7 change the picture at pose (1, 0), and the two poses (1, 0) and (-1, 0) give two different shadows;
       the geometry the guide reads (`shift`) is zero at every pose (hero, route and click do not move); with it OFF the splat of V3-V16 comes back (pose (1, 0) differs from (0, 0) at halo 0, the shift is not zero);
   (3) the state, the manifest and the controls agree: the default writes no `still` key, OFF writes `viewer.stage5.still` = false (and nothing else new), applying that block unchecks the switch and brings the splat back, a block WITHOUT the key opens WITH the still scene;
   (4) entering the mode again resets it to ON; no page error.
     NODE_PATH=$(npm root -g) node tools/ui/test_stage5_still_ui.js */
const { open } = require('./common');
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('PASS ' + name); } else { fail++; console.log('FAIL ' + name, extra === undefined ? '' : JSON.stringify(extra).slice(0, 700)); } };
(async () => {
  const a = await open({ w: 1500, h: 900, modes: true, union: true, flow: true, pillars: true, roomTint: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle();
  const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
  const hashCanvas = () => ev(() => { const cv = document.querySelector('#stage figure:not([hidden]) canvas'), d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let h = 2166136261 >>> 0; for (let i = 0; i < d.length; i += 4) { h ^= d[i] | (d[i + 1] << 8) | (d[i + 2] << 16); h = Math.imul(h, 16777619) >>> 0; } return h; });
  const waitFor = async (fn, arg, ms = 60000) => { const t0 = Date.now(); for (;;) { if (await ev(fn, arg)) return Date.now() - t0; if (Date.now() - t0 > ms) return -1; await page.waitForTimeout(30); } };
  const vis = (id) => ev((id) => { const e = document.querySelector(id); return e ? { shown: !!e.offsetParent, disabled: !!e.disabled, checked: e.checked, value: e.value } : null; }, id);
  const setDepth = async (on) => { await ev((on) => { const i = document.querySelector('#t-s5Depth'); i.checked = on; i.dispatchEvent(new Event('change', { bubbles: true })); }, on); await idle(); };
  const setStill = async (on) => { await ev((on) => { const i = document.querySelector('#s5Effect'); i.value = on ? 'shadows' : 'parallax'; i.dispatchEvent(new Event('change', { bubbles: true })); }, on); await idle(); };
  const setHalo = async (v) => { await ev((v) => { const i = document.querySelector('#s-s5Light'); i.value = String(v); i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); }, v); await idle(); };
  const vb = () => ev(() => JSON.parse(JSON.stringify(window.__evo.viewerBlock())));
  const goRoom = async (id) => { await ev((id) => { const e = window.__evo, S = e.S(), c = window.EVO.stage.roomCentre(S, id); e.st.stageIdx = e.st.stageRooms.indexOf(id); e.st.follow = true; e.st.hero = { x: S.ox + c.x, y: S.oy + c.y }; e.redraw(); }, id); await idle(); await idle(); };
  const pose = async (tx, ty) => { await ev(([tx, ty]) => { window.__evo.st.s5d.pose = [tx, ty]; window.__evo.redraw(); }, [tx, ty]); await idle(); const t = await waitFor(([tx, ty]) => { const s = window.__evo.st.s5Stats; return s && s.depth && s.pose.join() === [tx, ty].join() && s.exact; }, [tx, ty]); await idle(); return t; };
  const shiftAt = () => ev(() => { const g = window.__evo.s5Geo(); if (!g) return null; if (!g.shift) return { none: true }; const bx = g.org[0] + 40, by = g.org[1] + 40; return g.shift(bx, by); });

  await ev(() => { window.EVO.s5.still.HYP.MODEL = 'shadow'; });   // V17b: this script reads the shadow / edge model of V17, a test flag now; the projection has its own script (test_stage5_proj_ui.js)
  // (1) where it is
  for (const m of ['terrain', 'rooms', 'stage', 'curves']) { await ev((m) => window.__evo.setMode(m), m); await idle(); await idle(); const v = await vis('#s5Effect'); ok(`mode "${m}" does not offer the depth effect selector`, !v || !v.shown, v); }
  await ev(() => window.__evo.setMode('stage5')); await idle(); await idle(); await goRoom(17);
  let v = await vis('#s5Effect'); ok('mode 7 at Cam 9 shows the selector, disabled until the depth pass is on, Parallax (the V17c default)', v && v.shown && v.disabled && v.value === 'parallax', v);
  await setDepth(true); v = await vis('#s5Effect'); ok('with the depth pass on the selector is enabled and says Parallax (the default); Projected shadows switches the still scene on', v && v.shown && !v.disabled && v.value === 'parallax' && (await ev(() => window.__evo.st.s5d.still)) === false, v); await setStill(true); ok('Projected shadows: the state is the still scene', (await ev(() => window.__evo.st.s5d.still)) === true);

  // (2) the floor does not move
  await setHalo(0); const t0 = await pose(0, 0); ok(`halo 0, pose (0, 0): the still frame arrives (${t0} ms)`, t0 >= 0); const h00 = await hashCanvas();
  const t1 = await pose(1, 0), h10 = await hashCanvas(), sh1 = await shiftAt(); ok(`still ON, halo 0: pose (1, 0) is the picture of pose (0, 0), pixel for pixel (${t1} ms), shift 0`, t1 >= 0 && h10 === h00 && sh1 && sh1[0] === 0 && sh1[1] === 0, { h00, h10, sh1 });
  await pose(-1, 0); const hm10 = await hashCanvas(); ok('still ON, halo 0: pose (-1, 0) is the same picture too', hm10 === h00, { h00, hm10 });
  await setHalo(-1); await pose(1, 0); const s1 = await hashCanvas(); await pose(-1, 0); const s2 = await hashCanvas(); await pose(0, 0); const s0 = await hashCanvas();
  ok('halo -1: the shadow changes the picture at (1, 0) and (-1, 0), differently on each side; at the centre pose (no tilt) there is none', s1 !== h00 && s2 !== h00 && s1 !== s2 && s0 === h00, { h00, s1, s2, s0 });
  await setHalo(0.7); await pose(1, 0); const e1 = await hashCanvas(); await pose(0, 0); const e0 = await hashCanvas(); ok('halo 0.7: the light edge changes the picture at (1, 0), not at the centre pose', e1 !== h00 && e1 !== s1 && e0 === h00, { h00, e1, e0 });
  const st1 = await ev(() => window.__evo.st.s5Stats); ok('the stats name the still frame (pose layer, not a splat)', st1 && st1.depth === true, st1 && { depth: st1.depth });
  // OFF = the splat of V3-V16
  await setHalo(0); await setStill(false); await pose(0, 0); const o00 = await hashCanvas(); await pose(1, 0); const o10 = await hashCanvas(), osh = await shiftAt();
  ok('still OFF, halo 0: the splat is back, pose (1, 0) differs from (0, 0) and the shift is not zero', o10 !== o00 && osh && (osh.none || osh[0] !== 0 || osh[1] !== 0), { o00, o10, osh });
  await setStill(true); await pose(1, 0); const back = await hashCanvas(); ok('still ON again: the still picture again, pixel for pixel (cached)', back === h00, { h00, back });

  // (3) the manifest (V17c: the key is `effect: 'shadows'`, written only for Projected shadows; Parallax is the default and writes nothing)
  await setStill(false); await setHalo(0.4); let b = await vb(); ok('default (Parallax): the block has no `effect` and no `still` key', b.stage5 && !('effect' in b.stage5) && !('still' in b.stage5), b.stage5);
  await setStill(true); await setHalo(0); b = await vb(); ok('Projected shadows writes `effect: shadows` beside depth (halo 0 is its default: no halo key)', JSON.stringify(b.stage5) === '{"depth":true,"effect":"shadows"}', b.stage5);
  const vbOn = b; await setStill(false);
  await ev((v) => { window.__evo.applyViewerBlock(v); window.__evo.redraw(); }, vbOn); await idle(); await idle();
  let c = await ev(() => ({ chk: document.querySelector('#s5Effect').value, st: window.__evo.st.s5d.still, light: window.__evo.st.s5d.light })); ok('applying a block with effect shadows selects Projected shadows (halo 0)', c.chk === 'shadows' && c.st === true && c.light === 0, c);
  await ev(() => { window.__evo.applyViewerBlock({ mode: 'stage5', camera: 's5', stage5: { depth: true } }); window.__evo.redraw(); }); await idle(); await idle();
  c = await ev(() => ({ chk: document.querySelector('#s5Effect').value, st: window.__evo.st.s5d.still, light: window.__evo.st.s5d.light })); ok('a block WITHOUT the key opens with Parallax (a pack saved before V17c, with or without `still`)', c.chk === 'parallax' && c.st === false && c.light === 0.4, c);

  // (4) entering the mode again resets it
  await setStill(true); await ev(() => window.__evo.setMode('stage')); await idle(); await ev(() => window.__evo.setMode('stage5')); await idle(); await idle();
  c = await ev(() => ({ chk: document.querySelector('#s5Effect').value, st: window.__evo.st.s5d.still })); ok('entering mode 7 again resets the selector to Parallax', c.chk === 'parallax' && c.st === false, c);
  ok('no page error', errs.length === 0, errs.slice(0, 3));
  console.log(`\n${pass} passed, ${fail} failed`); await a.browser.close(); process.exit(fail ? 1 : 0);
})();
