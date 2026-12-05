/* STAGE 5 (mode 7), V16 part B in the viewer: the four 2D-HD controls of Cam 9 (hero size = Stage unit `tilesPerH`, `s5TerH`, `s5SubF`, `s5Exag`; vScale and heroFrac grey with the requirement text). Fondo (the default) and piso.
   U1 each control changes the canvas (or says why); defaults are the picture of before; Measures in H derives terH / subH from the controls; terrace and sub-terrace rebuild the shape, exaggeration does not; the sub-terrace slider follows the DAC cap;
   vScale / heroFrac are disabled with "Requires: use a perspective camera" at Cam 9; manifest keys (written only when not the default, read back, an old pack opens with the defaults); entering the mode resets.
     CHROMIUM=... NODE_PATH=$(npm root -g) node tools/ui/test_stage5_controls16_ui.js */
const { open } = require('./common');
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('PASS ' + name); } else { fail++; console.log('FAIL ' + name, extra === undefined ? '' : JSON.stringify(extra).slice(0, 700)); } };
(async () => {
  const a = await open({ w: 1500, h: 900, modes: true, union: true, flow: true, pillars: true, roomTint: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle();
  const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
  const hashCanvas = () => ev(() => { const cv = document.querySelector('#stage figure:not([hidden]) canvas'), d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let h = 2166136261 >>> 0; for (let i = 0; i < d.length; i += 4) { h ^= d[i] | (d[i + 1] << 8) | (d[i + 2] << 16); h = Math.imul(h, 16777619) >>> 0; } return h.toString(16) + ':' + cv.width + 'x' + cv.height; });
  const waitFor = async (fn, arg, ms = 60000) => { const t0 = Date.now(); for (;;) { if (await ev(fn, arg)) return Date.now() - t0; if (Date.now() - t0 > ms) return -1; await page.waitForTimeout(30); } };
  const vis = (id) => ev((id) => { const e = document.querySelector(id); if (!e) return null; const l = e.closest('label.sl, label.tg') || e; return { shown: !!e.offsetParent, disabled: !!e.disabled, value: e.value, title: l.title || e.title || '' }; }, id);
  const setS = async (id, v) => { await page.evaluate(([id, v]) => { const i = document.querySelector('#s-' + id); i.value = String(v); i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); }, [id, v]); await idle(); await idle(); };
  const goRoom = async (id) => { await ev((id) => { const e = window.__evo, S = e.S(), c = window.EVO.stage.roomCentre(S, id); e.st.stageIdx = e.st.stageRooms.indexOf(id); e.st.follow = true; e.st.hero = { x: S.ox + c.x, y: S.oy + c.y }; e.redraw(); }, id); await idle(); await idle(); };
  const P = () => ev(() => { const e = window.__evo; return { terH: e.P.terH, subH: e.P.subH, tp: e.st.stage.tilesPerH, k: e.st.s5k, units: e.st.stageUnits }; });
  const vb = () => ev(() => JSON.parse(JSON.stringify(window.__evo.viewerBlock())));
  const scene = () => ev(() => { const s = window.__evo.s5Scene(); return s && !s.error ? { Hp: s.paint.Hp, Wp: s.paint.Wp, hmax: Math.max.apply(null, Array.from(s.hExp)), walk: s.walkableTiles, terH: s.terH } : s; });
  await ev(() => window.__evo.setMode('stage5')); await idle(); await idle(); await goRoom(17);
  const base = { h: await hashCanvas(), p: await P(), sc: await scene() };
  ok('opens at the defaults: terrace 2 H, sub-terrace 0.22, exaggeration 1, tilesPerH 2 (terH 4, subH 0.88)', base.p.k.terH === 2 && base.p.k.subF === 0.22 && base.p.k.exag === 1 && base.p.tp === 2 && base.p.terH === 4 && Math.abs(base.p.subH - 0.88) < 1e-9, base.p);
  for (const id of ['#s-s5TerH', '#s-s5SubF', '#s-s5Exag']) { const v = await vis(id); ok(`${id} is shown and enabled at Cam 9 with Measures in H on`, v && v.shown && !v.disabled, v); }
  for (const id of ['#s-vScale', '#s-heroFrac']) { const v = await vis(id); ok(`${id} is greyed at Cam 9 with the perspective requirement`, v && v.disabled && /Requires: .*perspective camera/.test(v.title), v); }
  { const t = await vis('#s-terH'); ok('the terH terrain slider stays hidden with Measures in H on (the new one is the handle)', !t || !t.shown, t); }
  // hero size (the Stage unit): the sprite and, with Measures in H, the terrace follow
  await setS('tilesPerH', 3); { const p = await P(), sc = await scene(), h = await hashCanvas(); ok('tilesPerH 3: terH 6, subH 1.32 (Measures in H) and the picture changes', p.tp === 3 && p.terH === 6 && Math.abs(p.subH - 1.32) < 1e-9 && h !== base.h, { p, h }); ok('tilesPerH 3: the scene is taller (terraces 1.5 times)', sc.hmax > base.sc.hmax * 1.4, { b: base.sc.hmax, n: sc.hmax }); }
  await setS('tilesPerH', 2); ok('tilesPerH back to 2: the first picture pixel for pixel', (await hashCanvas()) === base.h);
  // terrace
  let t0 = Date.now(); await setS('s5TerH', 3); { const p = await P(), sc = await scene(), h = await hashCanvas(); ok(`terrace 3 H: terH 6, subH 1.32 and a taller scene (${Date.now() - t0} ms with the rebuild)`, p.terH === 6 && Math.abs(p.subH - 1.32) < 1e-9 && sc.hmax > base.sc.hmax * 1.4 && h !== base.h, { p, hmax: sc.hmax }); }
  await setS('s5TerH', 2); ok('terrace back to 2: the first picture pixel for pixel', (await hashCanvas()) === base.h);
  // sub-terrace: capped by DAC
  { const mx = await ev(() => +document.querySelector('#s-s5SubF').max), subs = await ev(() => window.__evo.P.subs); ok('the sub-terrace slider maximum is the DAC cap floor(100 / (subs + climb - 0.5)) / 100', mx === Math.floor(100 / (subs + 2 - 0.5)) / 100, { mx, subs }); }
  await setS('s5SubF', 0.12); { const p = await P(), h = await hashCanvas(); ok('sub-terrace 0.12: subH = 0.12 x terH (0.48) and the picture changes', Math.abs(p.subH - 0.48) < 1e-9 && h !== base.h, { p }); }
  await setS('s5SubF', 0.22); ok('sub-terrace back to 0.22: the first picture pixel for pixel', (await hashCanvas()) === base.h);
  // exaggeration: scene-level, no shape rebuild
  { const P0 = await P(); const t = Date.now(); await setS('s5Exag', 2); const p = await P(), sc = await scene(), h = await hashCanvas(); ok(`exaggeration 2: heights x2, the same walkable tiles, terH / subH untouched, another picture (${Date.now() - t} ms)`, Math.abs(sc.hmax - 2 * base.sc.hmax) < 1e-6 && sc.walk === base.sc.walk && p.terH === P0.terH && p.subH === P0.subH && h !== base.h, { b: base.sc, sc }); }
  const hx2 = await hashCanvas(); await setS('s5Exag', 1); ok('exaggeration back to 1: the first picture pixel for pixel', (await hashCanvas()) === base.h);
  // piso too
  await ev(() => { const c = document.querySelector('#s5Conv'); c.value = 'piso'; c.dispatchEvent(new Event('change', { bubbles: true })); }); await idle(); await idle(); const pBase = await hashCanvas(); await setS('s5Exag', 2); ok('piso: exaggeration 2 changes the picture and 1 brings it back', (await hashCanvas()) !== pBase && (await setS('s5Exag', 1), (await hashCanvas()) === pBase));
  await ev(() => { const c = document.querySelector('#s5Conv'); c.value = 'fondo'; c.dispatchEvent(new Event('change', { bubbles: true })); }); await idle(); await idle();
  // manifest
  { const b0 = await vb(); ok('defaults write no terraceH / subFrac / exag', b0.stage5 === undefined || !('terraceH' in b0.stage5 || 'subFrac' in b0.stage5 || 'exag' in b0.stage5), b0.stage5);
    await setS('s5TerH', 3); await setS('s5SubF', 0.15); await setS('s5Exag', 1.5); const b1 = await vb(); ok('non-default values are written: terraceH 3, subFrac 0.15, exag 1.5', b1.stage5 && b1.stage5.terraceH === 3 && b1.stage5.subFrac === 0.15 && b1.stage5.exag === 1.5, b1.stage5);
    await ev(() => { window.__evo.applyViewerBlock({ mode: 'stage5', camera: 's5', stage5: {} }); window.__evo.redraw(); }); await idle(); await idle(); const p0 = await P(); ok('a block without the keys (an old pack) opens at the defaults (terH 4, subH 0.88)', p0.k.terH === 2 && p0.k.subF === 0.22 && p0.k.exag === 1 && p0.terH === 4 && Math.abs(p0.subH - 0.88) < 1e-9, p0);
    await ev((v) => { window.__evo.applyViewerBlock(v); window.__evo.redraw(); }, b1); await idle(); await idle(); const p1 = await P(); ok('applying the block sets the state, the sliders and terH 6', p1.k.terH === 3 && p1.k.subF === 0.15 && p1.k.exag === 1.5 && p1.terH === 6 && (await ev(() => +document.querySelector('#s-s5Exag').value)) === 1.5, p1); }
  // entering the mode again resets
  await ev(() => window.__evo.setMode('terrain')); await idle(); await ev(() => window.__evo.setMode('stage5')); await idle(); await idle(); { const p = await P(); ok('entering mode 7 again resets the three controls', p.k.terH === 2 && p.k.subF === 0.22 && p.k.exag === 1, p.k); }
  ok('no page error', errs.length === 0, errs);
  console.log(`\n${pass} passed, ${fail} failed`); await a.browser.close(); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
