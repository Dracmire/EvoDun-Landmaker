/* STAGE 5 (mode 7), V16 part C in the viewer: the switch "Wall dressing" at Cam 9 (the viewer rows fondo and piso).
   U1 the switch is shown and enabled in mode 7, off = the picture of before, on changes the picture (flat scene and depth pass), off again = the first picture pixel for pixel; both rows; the manifest does not gain a key (viewer.dress is the old one);
   the info line counts the elements (walls, strata, lips, foot, rocks); it combines with the four controls of part B (terrace, exaggeration) without an error.
     CHROMIUM=... NODE_PATH=$(npm root -g) node tools/ui/test_stage5_dress_ui.js */
const { open } = require('./common');
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('PASS ' + name); } else { fail++; console.log('FAIL ' + name, extra === undefined ? '' : JSON.stringify(extra).slice(0, 700)); } };
(async () => {
  const a = await open({ w: 1500, h: 900, modes: true, union: true, flow: true, pillars: true, roomTint: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle();
  const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
  const hashCanvas = () => ev(() => { const cv = document.querySelector('#stage figure:not([hidden]) canvas'), d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let h = 2166136261 >>> 0; for (let i = 0; i < d.length; i += 4) { h ^= d[i] | (d[i + 1] << 8) | (d[i + 2] << 16); h = Math.imul(h, 16777619) >>> 0; } return h; });
  const waitFor = async (fn, arg, ms = 60000) => { const t0 = Date.now(); for (;;) { if (await ev(fn, arg)) return Date.now() - t0; if (Date.now() - t0 > ms) return -1; await page.waitForTimeout(30); } };
  const vis = (id) => ev((id) => { const e = document.querySelector(id); if (!e) return null; const l = e.closest('label.sl, label.tg') || e; return { shown: !!e.offsetParent, disabled: !!e.disabled, checked: !!e.checked, title: l.title || e.title || '' }; }, id);
  const setT = async (id, on) => { await page.evaluate(([id, on]) => { const i = document.querySelector(id); i.checked = on; i.dispatchEvent(new Event('change', { bubbles: true })); }, [id, on]); await idle(); await idle(); };
  const setS = async (id, v) => { await page.evaluate(([id, v]) => { const i = document.querySelector('#s-' + id); i.value = String(v); i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); }, [id, v]); await idle(); await idle(); };
  const setRow = async (r) => { await ev((r) => { const c = document.querySelector('#s5Conv'); c.value = r; c.dispatchEvent(new Event('change', { bubbles: true })); }, r); await idle(); await idle(); };
  const goRoom = async (id) => { await ev((id) => { const e = window.__evo, S = e.S(), c = window.EVO.stage.roomCentre(S, id); e.st.stageIdx = e.st.stageRooms.indexOf(id); e.st.follow = true; e.st.hero = { x: S.ox + c.x, y: S.oy + c.y }; e.redraw(); }, id); await idle(); await idle(); };
  const info = () => ev(() => document.querySelector('#info').textContent);
  const frame = () => waitFor(() => { const s = window.__evo.st.s5Stats; return s && s.depth && s.pose.join() === '0,0'; });
  await ev(() => window.__evo.setMode('stage5')); await idle(); await idle(); await goRoom(17);
  { const v = await vis('#t-dress'); ok('the harness opens the test-only row c: the switch is greyed with the Requires text (the row c has no dressing)', v && v.shown && v.disabled && /Requires: use the viewer Fondo or Piso/.test(v.title), v); }
  await setRow('fondo'); { const v = await vis('#t-dress'); ok('in the viewer Fondo the switch is shown, enabled and off', v && v.shown && !v.disabled && !v.checked, v); }
  for (const row of ['fondo', 'piso']) {
    await setRow(row); await setT('#t-s5Depth', false); await setT('#t-dress', false); const h0 = await hashCanvas();
    await setT('#t-dress', true); const h1 = await hashCanvas(), inf = await info();
    ok(`${row}: dress on changes the picture of the flat scene`, h1 !== h0, { h0, h1 });
    ok(`${row}: the info line counts the dressing (${(inf.match(/dress[^.]*\./i) || [''])[0].slice(0, 120)})`, /dress/i.test(inf) && /strata|lips|foot/i.test(inf), inf.slice(0, 300));
    await setT('#t-dress', false); ok(`${row}: dress off again = the first picture pixel for pixel`, (await hashCanvas()) === h0);
    // depth pass on: the frames are computed with the dressed scene
    await setT('#t-s5Depth', true); await frame(); const d0 = await hashCanvas(); await setT('#t-dress', true); await frame(); const d1 = await hashCanvas();
    ok(`${row}: dress on with the depth pass on changes the picture`, d1 !== d0, { d0, d1 });
    await setT('#t-dress', false); await frame(); ok(`${row}: dress off with the depth pass on = the first depth picture pixel for pixel`, (await hashCanvas()) === d0);
    await setT('#t-s5Depth', false); }
  // together with part B controls
  await setRow('fondo'); await setT('#t-dress', true); const e0 = await hashCanvas(); await setS('s5TerH', 3); await setS('s5Exag', 2); const e1 = await hashCanvas(); ok('dress on together with terrace 3 H and exaggeration 2: another picture, no error', e1 !== e0 && errs.length === 0, errs);
  await setS('s5TerH', 2); await setS('s5Exag', 1); ok('back to terrace 2 / exaggeration 1: the dressed first picture pixel for pixel', (await hashCanvas()) === e0);
  { const b = await ev(() => JSON.parse(JSON.stringify(window.__evo.viewerBlock()))); ok('the manifest block has no new key for the dressing (viewer.dress is the old one)', !b.stage5 || !Object.keys(b.stage5).some((k) => /dress/i.test(k)), b.stage5); }
  ok('no page error', errs.length === 0, errs);
  console.log(`\n${pass} passed, ${fail} failed`); await a.browser.close(); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
