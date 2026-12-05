/* STAGE 5 (mode 7), V11 "DEPTH EFFECT AT THE BASE" in the viewer: the Display slider `s5BaseFx` ("Depth effect at the base", 0-1, default 1; src/ui.js, src/controls.js, src/modes.js, src/fields.js).
   (1) it exists in mode 7 only (modes 1-4 do not offer it), is shown disabled until the Depth pass is on, enabled with it, default 1 (readout "1");
   (2) with the depth pass on, 1 = the picture of V3-V10: lowering it to 0.3 gives ANOTHER frame of the same pose; putting it back to 1 gives the first picture again, pixel for pixel (the cached frame);
   (3) the state, the manifest and the controls agree: 0.3 writes `viewer.stage5.baseFx` = 0.3 (and nothing else), 1 writes no key, applying the block sets the slider, its readout and the pixels; a manifest without the key opens at 1;
   (4) entering the mode again resets it to 1; no page error.
     NODE_PATH=$(npm root -g) node tools/ui/test_stage5_basefx_ui.js */
const { open } = require('./common');
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('PASS ' + name); } else { fail++; console.log('FAIL ' + name, extra === undefined ? '' : JSON.stringify(extra).slice(0, 700)); } };
(async () => {
  const a = await open({ w: 1500, h: 900, modes: true, union: true, flow: true, pillars: true, roomTint: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle();
  const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
  const hashCanvas = () => ev(() => { const cv = document.querySelector('#stage figure:not([hidden]) canvas'), d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let h = 2166136261 >>> 0; for (let i = 0; i < d.length; i += 4) { h ^= d[i] | (d[i + 1] << 8) | (d[i + 2] << 16); h = Math.imul(h, 16777619) >>> 0; } return h.toString(16); });
  const waitFor = async (fn, arg, ms = 60000) => { const t0 = Date.now(); for (;;) { if (await ev(fn, arg)) return Date.now() - t0; if (Date.now() - t0 > ms) return -1; await page.waitForTimeout(30); } };
  const frame = () => waitFor(() => { const s = window.__evo.st.s5Stats; return s && s.depth && s.pose.join() === '0,0'; });
  const vis = (id) => ev((id) => { const e = document.querySelector(id); return e ? { shown: !!e.offsetParent, disabled: !!e.disabled, value: e.value } : null; }, id);
  const setBase = async (v) => { await page.evaluate((v) => { const i = document.querySelector('#s-s5BaseFx'); i.value = String(v); i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); }, v); await idle(); };
  const setDepth = async (on) => { await page.evaluate((on) => { const i = document.querySelector('#t-s5Depth'); i.checked = on; i.dispatchEvent(new Event('change', { bubbles: true })); }, on); await idle(); };
  const vb = () => ev(() => JSON.parse(JSON.stringify(window.__evo.viewerBlock())));
  const goRoom = async (id) => { await ev((id) => { const e = window.__evo, S = e.S(), c = window.EVO.stage.roomCentre(S, id); e.st.stageIdx = e.st.stageRooms.indexOf(id); e.st.follow = true; e.st.hero = { x: S.ox + c.x, y: S.oy + c.y }; e.redraw(); }, id); await idle(); await idle(); };

  // (1) where it is
  for (const m of ['terrain', 'rooms', 'stage', 'curves']) { await ev((m) => window.__evo.setMode(m), m); await idle(); await idle(); const v = await vis('#s-s5BaseFx'); ok(`mode "${m}" does not offer the base slider`, !v || !v.shown, v); }
  await ev(() => window.__evo.setMode('stage5')); await idle(); await idle(); await goRoom(17);
  let v = await vis('#s-s5BaseFx');
  ok('mode 7 at Cam 9 shows the slider, disabled until the depth pass is on, at 1', v && v.shown && v.disabled && +v.value === 1 && (await ev(() => document.querySelector('#o-s5BaseFx').textContent)) === '1', v);
  await setDepth(true); v = await vis('#s-s5BaseFx'); ok('with the depth pass on the slider is enabled', v && v.shown && !v.disabled, v);
  const t0 = await frame(); const h1 = await hashCanvas();
  ok(`the depth frame of the base pose arrives (${t0} ms)`, t0 > 0);

  // (2) another value is another picture, back to 1 is the first one again
  await setBase(0.3); const t1 = await frame(), h03 = await hashCanvas();
  ok(`base 0.3: another frame of the same pose arrives (${t1} ms) and the picture changes`, t1 > 0 && h03 !== h1, { h1, h03 });
  ok('the state follows the slider', (await ev(() => window.__evo.st.s5d.base)) === 0.3);
  await setBase(0); const tz = await frame(), h0 = await hashCanvas(); ok('base 0: yet another picture', tz > 0 && h0 !== h03 && h0 !== h1, { h1, h03, h0 });
  await setBase(1); const t2 = await frame(), hBack = await hashCanvas();
  ok('back to 1: the first picture again, pixel for pixel', t2 >= 0 && hBack === h1, { h1, hBack });

  // (3) the manifest
  let b = await vb(); ok('at 1 the block has no baseFx (and no stage5 key but the depth switch)', b.stage5 && !('baseFx' in b.stage5) && JSON.stringify(b.stage5) === '{"depth":true}', b.stage5);
  await setBase(0.3); await frame(); b = await vb(); ok('at 0.3 the block writes baseFx: 0.3 beside depth', JSON.stringify(b.stage5) === '{"depth":true,"baseFx":0.3}', b.stage5);
  const hA = await hashCanvas(), vbA = b;
  await setBase(1); await frame();
  await ev((v) => { window.__evo.applyViewerBlock(v); window.__evo.redraw(); }, vbA); await idle(); await idle(); await frame();
  const c = await ev(() => ({ val: +document.querySelector('#s-s5BaseFx').value, out: document.querySelector('#o-s5BaseFx').textContent, st: window.__evo.st.s5d.base })), hB = await hashCanvas();
  ok('applying the block sets the slider, its readout, the state and the pixels', c.val === 0.3 && c.out === '0.3' && c.st === 0.3 && hB === hA, { c, hA, hB });
  await ev(() => { window.__evo.applyViewerBlock({ mode: 'stage5', camera: 's5', stage5: { depth: true } }); window.__evo.redraw(); }); await idle(); await idle();
  const c2 = await ev(() => ({ val: +document.querySelector('#s-s5BaseFx').value, st: window.__evo.st.s5d.base })); ok('a block without baseFx opens at 1', c2.val === 1 && c2.st === 1, c2);

  // V16 H4: the signed halo round trip: a block with halo -0.5 sets the slider, its readout and the state; a block without halo opens at 0.4; entering the mode again resets it
  await ev(() => { window.__evo.applyViewerBlock({ mode: 'stage5', camera: 's5', stage5: { depth: true, halo: -0.5 } }); window.__evo.redraw(); }); await idle(); await idle();
  const hz = await ev(() => ({ val: +document.querySelector('#s-s5Light').value, out: document.querySelector('#o-s5Light').textContent, st: window.__evo.st.s5d.light })); ok('H4 applying {halo: -0.5} sets the halo slider, its readout and the state', hz.val === -0.5 && hz.out === '-0.5' && hz.st === -0.5, hz);
  await ev(() => { window.__evo.applyViewerBlock({ mode: 'stage5', camera: 's5', stage5: { depth: true } }); window.__evo.redraw(); }); await idle(); await idle();
  const hz2 = await ev(() => ({ val: +document.querySelector('#s-s5Light').value, st: window.__evo.st.s5d.light })); ok('H4 a block without halo opens at 0.4', hz2.val === 0.4 && hz2.st === 0.4, hz2);
  // (4) entering the mode again resets it
  await setBase(0.5); await ev(() => window.__evo.setMode('terrain')); await idle(); await ev(() => window.__evo.setMode('stage5')); await idle(); await idle();
  const c3 = await ev(() => ({ val: +document.querySelector('#s-s5BaseFx').value, st: window.__evo.st.s5d.base })); ok('entering mode 7 again resets the slider to 1', c3.val === 1 && c3.st === 1, c3);
  ok('no page error', errs.length === 0, errs);
  console.log(`\n${pass} passed, ${fail} failed`); await a.browser.close(); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
