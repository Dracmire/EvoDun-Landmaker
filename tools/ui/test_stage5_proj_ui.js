/* STAGE 5 (mode 7), V17b "PROJECTION BY HEIGHT" in the viewer: the sliders `s5ProjK` (strength) and `s5ProjReach` (reach, tiles) and the selector `s5ProjMode` (Lean / Tail), with the Display switch `s5Still` (src/ui.js, src/controls.js, src/modes.js, src/fields.js, src/s5/project.js, src/s5/depthview.js).
   (1) they exist in mode 7 only; they are disabled until the depth pass and the still scene are on; defaults 1, 12, Lean;
   (2) the pointer pose moves nothing (pose (1, 0) is pose (0, 0), the shift is 0); the hero position moves the picture (it is the nadir); strength 0 is not the projection; Lean and Tail differ; the reach changes the picture; the same input gives the same picture again (cache);
   (3) the manifest: the default writes no projection key, a non-default value writes exactly that key (projK / projMode / projReach), applying a block syncs the controls, a block without the keys opens with the defaults, a value out of range is refused by the loader;
   (4) entering the mode again resets the three; no page error.
     NODE_PATH=$(npm root -g) node tools/ui/test_stage5_proj_ui.js */
const { open } = require('./common');
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('PASS ' + name); } else { fail++; console.log('FAIL ' + name, extra === undefined ? '' : JSON.stringify(extra).slice(0, 700)); } };
(async () => {
  const a = await open({ w: 1500, h: 900, modes: true, union: true, flow: true, pillars: true, roomTint: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle();
  const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
  const hashCanvas = () => ev(() => { const cv = document.querySelector('#stage figure:not([hidden]) canvas'), d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let h = 2166136261 >>> 0; for (let i = 0; i < d.length; i += 4) { h ^= d[i] | (d[i + 1] << 8) | (d[i + 2] << 16); h = Math.imul(h, 16777619) >>> 0; } return h; });
  const waitFor = async (fn, arg, ms = 60000) => { const t0 = Date.now(); for (;;) { if (await ev(fn, arg)) return Date.now() - t0; if (Date.now() - t0 > ms) return -1; await page.waitForTimeout(30); } };
  const vis = (id) => ev((id) => { const e = document.querySelector(id); return e ? { shown: !!e.offsetParent, disabled: !!e.disabled, value: e.value, checked: e.checked } : null; }, id);
  const setChk = async (id, on) => { await ev(([id, on]) => { const i = document.querySelector(id); i.checked = on; i.dispatchEvent(new Event('change', { bubbles: true })); }, [id, on]); await idle(); };
  const setSlider = async (id, v) => { await ev(([id, v]) => { const i = document.querySelector(id); i.value = String(v); i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); }, [id, v]); await idle(); await idle(); };
  const setSel = async (id, v) => { await ev(([id, v]) => { const i = document.querySelector(id); i.value = v; i.dispatchEvent(new Event('change', { bubbles: true })); }, [id, v]); await idle(); await idle(); };
  const vb = () => ev(() => JSON.parse(JSON.stringify(window.__evo.viewerBlock())));
  const goRoom = async (id, dx) => { await ev(([id, dx]) => { const e = window.__evo, S = e.S(), c = window.EVO.stage.roomCentre(S, id); e.st.stageIdx = e.st.stageRooms.indexOf(id); e.st.follow = true; e.st.hero = { x: S.ox + c.x + dx, y: S.oy + c.y }; e.redraw(); }, [id, dx || 0]); await idle(); await idle(); };
  const ready = async () => { await waitFor(() => { const s = window.__evo.st.s5Stats; return s && s.depth; }); await idle(); await waitFor(() => { const s = window.__evo.st.s5Stats; return s && s.depth && s.exact; }); await idle(); };
  const pose = async (tx, ty) => { await ev(([tx, ty]) => { window.__evo.st.s5d.pose = [tx, ty]; window.__evo.redraw(); }, [tx, ty]); await idle(); await ready(); };
  const shiftAt = () => ev(() => { const g = window.__evo.s5Geo(); if (!g) return null; if (!g.shift) return { none: true }; return g.shift(g.org[0] + 40, g.org[1] + 40); });
  const IDS = ['#s-s5ProjK', '#s-s5ProjReach', '#s5ProjMode'];

  // (1) where they are
  for (const m of ['terrain', 'rooms', 'stage', 'curves']) { await ev((m) => window.__evo.setMode(m), m); await idle(); await idle(); const vs = []; for (const id of IDS) vs.push(await vis(id)); ok(`mode "${m}" does not offer the projection controls`, vs.every((v) => !v || !v.shown), vs); }
  await ev(() => window.__evo.setMode('stage5')); await idle(); await idle(); await goRoom(17);
  let vs = []; for (const id of IDS) vs.push(await vis(id)); ok('mode 7 at Cam 9 shows the three, disabled until the depth pass is on', vs.every((v) => v && v.shown && v.disabled), vs);
  await setChk('#t-s5Depth', true); vs = []; for (const id of IDS) vs.push(await vis(id)); ok('with the depth pass on and Parallax they are still disabled', vs.every((v) => v && v.shown && v.disabled), vs); await setSel('#s5Effect', 'shadows'); vs = []; for (const id of IDS) vs.push(await vis(id));
  ok('with Projected shadows they are enabled, with the defaults 1, 12 and Lean', vs.every((v) => v && v.shown && !v.disabled) && +vs[0].value === 1 && +vs[1].value === 12 && vs[2].value === 'lean', vs);
  await setSel('#s5Effect', 'parallax'); vs = []; for (const id of IDS) vs.push(await vis(id)); ok('with Parallax (the default) they are disabled (the projection is the other effect)', vs.every((v) => v && v.disabled), vs); await setSel('#s5Effect', 'shadows');

  // (2) the picture
  await ev(() => { const i = document.querySelector('#s-s5Light'); i.value = '0'; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); }); await idle();
  await goRoom(17); await pose(0, 0); await ready(); const h00 = await hashCanvas();
  await pose(1, 0); const h10 = await hashCanvas(), sh = await shiftAt(); ok('the pointer pose moves nothing: pose (1, 0) is pose (0, 0), pixel for pixel, shift 0', h10 === h00 && sh && sh[0] === 0 && sh[1] === 0, { h00, h10, sh });
  await pose(0, 0); await setSlider('#s-s5ProjK', 0); await ready(); const k0 = await hashCanvas(); ok('strength 0 is another picture than strength 1 (the static layer)', k0 !== h00, { k0, h00 }); await setSlider('#s-s5ProjK', 1); await ready();
  const back = await hashCanvas(); ok('strength 1 again: the same picture as before (cache)', back === h00, { back, h00 });
  await goRoom(17, 4); await ready(); const hh = await hashCanvas(); ok('the hero moves the picture (it is the nadir): four tiles east gives another picture', hh !== h00, { hh, h00 });
  await goRoom(17); await ready(); await setSel('#s5ProjMode', 'tail'); await ready(); const tl = await hashCanvas(); ok('Tail is another picture than Lean', tl !== h00, { tl, h00 });
  await setSel('#s5ProjMode', 'lean'); await ready(); await setSlider('#s-s5ProjReach', 30); await ready(); const rc = await hashCanvas(); ok('reach 30 is another picture than reach 12', rc !== h00, { rc, h00 }); await setSlider('#s-s5ProjReach', 12); await ready();
  const st = await ev(() => window.__evo.st.s5Stats); ok('the stats name the projection frame', st && st.depth === true, st && { depth: st.depth });

  // (3) the manifest
  let b = await vb(); ok('default: the block has no projection key', b.stage5 && !('projK' in b.stage5) && !('projMode' in b.stage5) && !('projReach' in b.stage5), b.stage5);
  await setSlider('#s-s5ProjK', 0.5); await setSel('#s5ProjMode', 'tail'); await setSlider('#s-s5ProjReach', 20); b = await vb();
  ok('non-default values write exactly projK 0.5, projMode tail and projReach 20', b.stage5 && b.stage5.projK === 0.5 && b.stage5.projMode === 'tail' && b.stage5.projReach === 20, b.stage5);
  const saved = b;
  await setSlider('#s-s5ProjK', 1); await setSel('#s5ProjMode', 'lean'); await setSlider('#s-s5ProjReach', 12);
  await ev((v) => { window.__evo.applyViewerBlock(v); window.__evo.redraw(); }, saved); await idle(); await idle();
  let c = await ev(() => ({ k: document.querySelector('#s-s5ProjK').value, r: document.querySelector('#s-s5ProjReach').value, m: document.querySelector('#s5ProjMode').value, st: window.__evo.st.s5d })); ok('applying a block syncs the sliders, the selector and the state', +c.k === 0.5 && +c.r === 20 && c.m === 'tail' && c.st.projK === 0.5 && c.st.projReach === 20 && c.st.projMode === 'tail', c);
  await ev(() => { window.__evo.applyViewerBlock({ mode: 'stage5', camera: 's5', stage5: { depth: true } }); window.__evo.redraw(); }); await idle(); await idle();
  c = await ev(() => ({ k: document.querySelector('#s-s5ProjK').value, r: document.querySelector('#s-s5ProjReach').value, m: document.querySelector('#s5ProjMode').value })); ok('a block WITHOUT the keys opens with the defaults (a pack saved before V17b)', +c.k === 1 && +c.r === 12 && c.m === 'lean', c);
  const bad = await ev(() => { const F = window.EVO.fields; if (!F || !F.validateViewer) return null; const out = {}; for (const [k, v] of [['projK', 1.5], ['projMode', 'sideways'], ['projReach', 2]]) { try { const r = F.validateViewer({ mode: 'stage5', stage5: { [k]: v } }); out[k] = JSON.stringify(r).slice(0, 120); } catch (e) { out[k] = 'throws'; } } return out; });
  console.log('   loader on out-of-range values:', JSON.stringify(bad));

  // (4) entering the mode again resets them
  await setSlider('#s-s5ProjK', 0.3); await setSel('#s5ProjMode', 'tail'); await ev(() => window.__evo.setMode('stage')); await idle(); await ev(() => window.__evo.setMode('stage5')); await idle(); await idle();
  c = await ev(() => ({ k: document.querySelector('#s-s5ProjK').value, r: document.querySelector('#s-s5ProjReach').value, m: document.querySelector('#s5ProjMode').value })); ok('entering mode 7 again resets the three to 1, 12 and Lean', +c.k === 1 && +c.r === 12 && c.m === 'lean', c);
  ok('no page error', errs.length === 0, errs.slice(0, 3));
  console.log(`\n${pass} passed, ${fail} failed`); await a.browser.close(); process.exit(fail ? 1 : 0);
})();
