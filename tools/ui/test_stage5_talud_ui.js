/* STAGE 5 (mode 7), V7 "TALUD": the Display switch of Cam 9 in the viewer (src/ui.js, src/controls.js, src/modes.js, src/fields.js; the node gates are tools/test_scene25d_talud.js and tools/test_manifest_stage5.js).
   (1) it is OFF by default in mode 7, enabled in Cam 9 and disabled elsewhere (requirement `s5Cam9`); no other mode offers it; the scene of the room is the V6 scene (no talud flag);
   (2) On: the scene of the room is the talud scene (flag, lean in px) and the picture changes; Off again gives back the SAME pixels as the first time;
   (3) the manifest: `viewer.stage5.talud` is written only when ON ({ talud: true }), an absent key loads as OFF, the round trip keeps the state and the pixels; entering the mode again resets the switch to OFF;
   (4) with the depth pass on, the switch gives another scene and another set of frames (the pose goes back to the base one and a depth frame arrives);
   (5) no page error.
     NODE_PATH=$(npm root -g) node tools/ui/test_stage5_talud_ui.js */
const { open } = require('./common');
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('PASS ' + name); } else { fail++; console.log('FAIL ' + name, extra === undefined ? '' : JSON.stringify(extra).slice(0, 700)); } };
(async () => {
  const a = await open({ w: 1500, h: 900, modes: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle();
  const hashCanvas = () => ev(() => { const cv = document.querySelector('#stage figure:not([hidden]) canvas'), d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let h = 2166136261 >>> 0; for (let i = 0; i < d.length; i += 4) { h ^= d[i] | (d[i + 1] << 8) | (d[i + 2] << 16); h = Math.imul(h, 16777619) >>> 0; } return h; });
  const waitFor = async (fn, arg, ms = 90000) => { const t0 = Date.now(); for (;;) { if (await ev(fn, arg)) return Date.now() - t0; if (Date.now() - t0 > ms) return -1; await page.waitForTimeout(25); } };
  const setCheck = async (id, on) => { await page.evaluate(([id, on]) => { const i = document.querySelector(id); i.checked = on; i.dispatchEvent(new Event('change', { bubbles: true })); }, [id, on]); await idle(); await idle(); };
  const vb = () => ev(() => JSON.parse(JSON.stringify(window.__evo.viewerBlock())));
  const taludOf = () => ev(() => { const e = window.__evo, sc = e.scene25Get(e.s5Room()); return sc && !sc.error ? { talud: !!sc.talud, lean: sc.hyp && sc.hyp.LEAN, relief: !!sc.relief } : sc; });
  const sw = () => ev(() => { const i = document.querySelector('#t-s5Talud'); return i ? { on: i.checked, st: window.__evo.st.s5t.on, dis: i.disabled, vis: !i.closest('label').hidden && !i.closest('.mh') } : null; });

  await ev(() => window.__evo.setMode('stage5')); await idle(); await idle(); await idle();
  // (1) the default
  let c = await sw(); ok('mode 7: the Talud switch exists, is OFF and enabled in Cam 9', c && c.on === false && c.st === false && c.dis === false && c.vis, c);
  let r = await taludOf(); ok('the scene of the room is the V6 scene (no talud flag, no lean)', r.talud === false && r.lean === undefined && r.relief === true, r);
  const hOff = await hashCanvas();
  await page.click('#presets button[data-id="oblique"]'); await idle(); await idle(); c = await sw();
  ok('at another camera the switch is disabled (requires Cam 9)', c.dis === true, c); await page.click('#presets button[data-id="s5"]'); await idle(); await idle();
  for (const m of ['terrain', 'rooms', 'stage', 'curves']) { await ev((m) => window.__evo.setMode(m), m); await idle(); const here = await sw(); ok(`mode "${m}" does not offer the switch`, here === null || here.vis === false, here); }
  await ev(() => window.__evo.setMode('stage5')); await idle(); await idle(); await idle();
  // (2) on = the talud scene
  await setCheck('#t-s5Talud', true); r = await taludOf(); const hOn = await hashCanvas();
  ok('On: the talud scene (flag and a lean of 2 px per side at PS 2)', r.talud === true && r.lean === 2 && r.relief === true, r);
  ok('On: another picture than Off (the walls lean, the pillars flare)', hOn !== hOff, { hOff, hOn });
  await setCheck('#t-s5Talud', false); const hOff2 = await hashCanvas(); ok('Off again: the same pixels as the first time', hOff2 === hOff, { hOff, hOff2 });
  // (3) the manifest
  let b = await vb(); ok('defaults: no stage5 key', !('stage5' in b), b.stage5);
  await setCheck('#t-s5Talud', true); b = await vb(); ok('On alone writes { talud: true }', JSON.stringify(b.stage5) === '{"talud":true}', b.stage5);
  const hA = await hashCanvas(); await setCheck('#t-s5Talud', false);
  await ev((v) => { window.__evo.applyViewerBlock(v); window.__evo.redraw(); }, b); await idle(); await idle(); c = await sw(); const hB = await hashCanvas();
  ok('applying the block restores On (control and state) and the pixels', c.on === true && c.st === true && hB === hA, { c, hA, hB });
  await ev((v) => { const o = Object.assign({}, v); delete o.stage5; window.__evo.applyViewerBlock(o); window.__evo.redraw(); }, b); await idle(); await idle(); c = await sw();
  ok('a block without stage5 applies OFF (a manifest saved before V7)', c.on === false && c.st === false, c);
  await setCheck('#t-s5Talud', true); await ev(() => window.__evo.setMode('stage')); await idle(); await ev(() => window.__evo.setMode('stage5')); await idle(); await idle(); await idle(); c = await sw();
  ok('entering the mode again resets the switch to OFF', c.on === false && c.st === false, c);
  // (4) the depth pass: another scene, another set of frames
  await setCheck('#t-s5Depth', true); const t1 = await waitFor(() => { const s = window.__evo.st.s5Stats; return s && s.depth && s.pose.join() === '0,0'; }), hD0 = await hashCanvas();
  await setCheck('#t-s5Talud', true); const t2 = await waitFor(() => { const s = window.__evo.st.s5Stats; return s && s.depth && s.pose.join() === '0,0'; }), hD1 = await hashCanvas();
  ok('with the depth pass the switch gives another scene and its own depth frame', t1 > 0 && t2 > 0 && hD1 !== hD0, { t1, t2, hD0, hD1 });
  await setCheck('#t-s5Talud', false); const t3 = await waitFor(() => { const s = window.__evo.st.s5Stats; return s && s.depth && s.pose.join() === '0,0'; }), hD2 = await hashCanvas();
  ok('and Off again gives back the first depth frame, pixel for pixel', t3 > 0 && hD2 === hD0, { t3, hD0, hD2 });
  ok('no page error', a.errs.length === 0, a.errs.slice(0, 3));
  console.log(`\n${pass} passed, ${fail} failed`); await a.browser.close(); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
