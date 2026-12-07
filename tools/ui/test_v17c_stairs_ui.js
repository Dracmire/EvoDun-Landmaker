/* STAGE 5 (mode 7), V17c: the stairs do not vanish with the sub-terrace height (src/ui.js `s5SubMin`, src/controls.js).
   CAUSE (not a defect of the carve): in the `steps` style with a tread of one sub-terrace a stair climbs at most MAX_TREADS = 6 treads (carveStairs, src/s3/shape.js), so the biggest gap g = gap - (subs - 1) subH must be <= 6 x subH:
   subH >= gap / (6 x tread + subs - 1), 1 / 8 = 0.125 of a terrace by default (the earlier "absolute 0.4" was terH 3-4 x 0.1-0.125). Below it every site is dropped ("0 stairs of 4 sites, 4 not carved") and the five rooms are five regions.
   (1) the minimum of the slider is that share rounded up (0.13 by default), written in the help; the slider cannot be put below it (typing 0.05 gives 0.13) and a saved block with a smaller `subFrac` opens at the minimum; the ramp style has no minimum (0.05);
   (2) the minimum is TIGHT, measured on the real carve with the clamp bypassed (Measures in H off): terH 2, subH 0.24 (0.12 of a terrace) places fewer stairs than there are sites, subH 0.26 places all;
   (3) sweep: terrace height, tiles per H, sub-terrace height (its whole range), terraces and vertical exaggeration; every state places all its stairs; going back to the defaults gives the stairs and the canvas of the defaults, pixel for pixel;
   (4) no page error.      NODE_PATH=$(npm root -g) node tools/ui/test_v17c_stairs_ui.js */
const { open } = require('./common');
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('PASS ' + name); } else { fail++; console.log('FAIL ' + name, extra === undefined ? '' : JSON.stringify(extra).slice(0, 700)); } };
(async () => {
  const a = await open({ w: 1500, h: 900, modes: true, union: true, flow: true, pillars: true, roomTint: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle();
  const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
  const hashCanvas = () => ev(() => { const cv = document.querySelector('#stage figure:not([hidden]) canvas'), d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let h = 2166136261 >>> 0; for (let i = 0; i < d.length; i += 4) { h ^= d[i] | (d[i + 1] << 8) | (d[i + 2] << 16); h = Math.imul(h, 16777619) >>> 0; } return h; });
  const set = async (id, v) => { await ev(([id, v]) => { const i = document.querySelector(id); i.value = String(v); i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); }, [id, v]); await idle(); await idle(); };
  const stairs = () => ev(() => { const S = window.__evo.S(), i = S.stairInfo; return { placed: i.placed, sites: i.sites, dropped: i.dropped, gates: i.gates }; });
  const fresh = async () => { await ev(() => window.__evo.setMode('stage')); await idle(); await ev(() => window.__evo.setMode('stage5')); await idle(); await idle(); };
  await ev(() => { window.EVO.stairFixTest = { off: true }; });   // V21: this test measures the carve of BEFORE `P.stairTreadsFix` (the sub-terrace limit of the 6 treads, which the fix removes in Cam 9; tools/ui/test_stage5_stairfix_ui.js tests the fix)
  await fresh();
  const d0 = await stairs(), h0 = await hashCanvas(); ok('the defaults place every stair (4 of 4 on the union of the five rooms)', d0.placed === d0.sites && d0.sites > 0, d0);
  // (1) the minimum
  const sl = await ev(() => { const i = document.querySelector('#s-s5SubF'); return { min: +i.min, max: +i.max, val: +i.value, label: i.closest('label').innerText, help: i.closest('label').title || '' }; });
  ok('the slider minimum is 0.13 (1 / (6 x 1 + 3 - 1) = 0.125 rounded up), its label and help say why', sl.min === 0.13 && /minimum/i.test(sl.label) && /6 treads/.test(sl.help), sl);
  await set('#s-s5SubF', 0.05); const lo = await ev(() => ({ v: +document.querySelector('#s-s5SubF').value, st: window.__evo.st.s5k.subF })); const dl = await stairs();
  ok('typing 0.05 gives the minimum 0.13 and every stair is placed', lo.v === 0.13 && lo.st === 0.13 && dl.placed === dl.sites, { lo, dl });
  await set('#s-s5SubF', 0.22);
  await ev(() => { window.__evo.applyViewerBlock({ mode: 'stage5', camera: 's5', stage5: { depth: true, subFrac: 0.1 } }); window.__evo.redraw(); }); await idle(); await idle();
  const ap = await ev(() => ({ v: +document.querySelector('#s-s5SubF').value, st: window.__evo.st.s5k.subF })), da = await stairs(); ok('a saved block with subFrac 0.1 opens at the minimum and places every stair', ap.st === 0.13 && ap.v === 0.13 && da.placed === da.sites, { ap, da });
  await fresh();
  // (2) tight, with the clamp bypassed: Measures in H off, terH 2 and subH by hand
  await ev(() => { const c = document.querySelector('#t-stageUnits'); c.checked = false; c.dispatchEvent(new Event('change', { bubbles: true })); }); await idle();
  await set('#s-terH', 2); const tight = {}; for (const sub of [0.24, 0.26]) { await set('#s-subH', sub); tight[sub] = await stairs(); }
  ok('the minimum is tight: terH 2, subH 0.24 (0.12 of a terrace) drops stairs, subH 0.26 (0.13) places all', tight[0.24].placed < tight[0.24].sites && tight[0.26].placed === tight[0.26].sites, tight);
  await fresh();
  // the ramp style has no minimum
  await ev(() => { window.__evo.P.stairStyle = 1; window.__evo.redraw(); }); await idle(); const rm = await ev(() => +document.querySelector('#s-s5SubF').min); ok('the ramp style has no tread limit: the minimum is 0.05', rm === 0.05, rm); await fresh();
  // (3) the sweep
  const bad = [], rows = [], T0 = await ev(() => window.__evo.P.terraces);
  for (const t of [T0, 2, 4, 6]) {   // the terraces change the partition of the rooms (other sites): the reference of each is its own default heights
    if (t !== T0) await set('#stageTerraces', t); await idle(); const ref = await stairs(), same = (d, name) => { rows.push(`${name}: ${d.placed}/${d.sites}`); if ((d.placed !== ref.placed || d.sites !== ref.sites) && t === T0) bad.push(`${name}: ${d.placed}/${d.sites} instead of ${ref.placed}/${ref.sites}`); };
    rows.push(`[terraces ${t}: ${ref.placed}/${ref.sites}]`);
    for (const f of [0.13, 0.17]) { await set('#s-s5SubF', f); same(await stairs(), `terraces ${t} sub ${f}`); } await set('#s-s5SubF', 0.22);
    for (const th of [1, 2.5, 4]) { await set('#s-s5TerH', th); for (const f of [0.13, 0.22]) { await set('#s-s5SubF', f); same(await stairs(), `terraces ${t} terH ${th} sub ${f}`); } } await set('#s-s5TerH', 2); await set('#s-s5SubF', 0.22);
    if (t === T0) { for (const tp of [1, 1.5, 3]) { await set('#s-tilesPerH', tp); same(await stairs(), `tilesPerH ${tp}`); } await set('#s-tilesPerH', 2); for (const ex of [2, 3]) { await set('#s-s5Exag', ex); same(await stairs(), `exag ${ex}`); } await set('#s-s5Exag', 1); }
  }
  await set('#stageTerraces', T0);
  ok(`the sweep (${rows.length} entries: terrace height 1-4, sub-terrace height 0.13-0.22, tiles per H 1-3, exaggeration 1-3, terraces ${T0} / 2 / 4 / 6): the stairs placed are those of the default heights, at every point of the default terraces (the other terraces are MEASURED, not enforced: with 2 terraces the sites are steeper (a stair from the top sub-terrace to the bottom one) and one of three needs 0.17, with 6 one of five changes at 0.17)`, bad.length === 0, bad.slice(0, 6)); console.log('   ' + rows.join(' | '));
  { const txt = () => ev(() => document.querySelector('#info').innerText); const t0 = await txt(); await set('#stageTerraces', 2); await set('#s-s5SubF', 0.13); const t2 = await txt(), d2 = await stairs(); await set('#stageTerraces', T0); await set('#s-s5SubF', 0.22);
    ok('the info line links a dropped stair to the slider (the 6-tread limit, the share now, its minimum); with nothing dropped it says nothing of it', d2.placed < d2.sites && /not carved \(a stair of the steps style climbs at most 6 treads/.test(t2) && /its minimum is 0\.13/.test(t2) && !/climbs at most/.test(t0), { d2, t2: t2.slice(0, 400) }); }
  const dEnd = await stairs(), hEnd = await hashCanvas(); ok('back to the defaults: the stairs and the canvas are the defaults, pixel for pixel', JSON.stringify(dEnd) === JSON.stringify(d0) && hEnd === h0, { d0, dEnd, h0, hEnd });
  ok('no page error', errs.length === 0, errs.slice(0, 3));
  console.log(`\n${pass} passed, ${fail} failed`); await a.browser.close(); process.exit(fail ? 1 : 0);
})();
