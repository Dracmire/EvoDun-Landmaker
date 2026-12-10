/* STAGE 5 (mode 7), P7 B5-B9 in the viewer (example `proto_maqueta_5f_pintura`, src/s5/maqueta_pintura_view.js drawn by src/ui.js):
   (1) the example offers ONLY its layer panel (presets, depth radio, layers) and Cam 9; the live depth controls of P5 are not offered;
   (2) it computes lazily (nothing runs before the example is chosen), reports progress, and the painted stack = 87 layers in four folders;
   (3) the canvas of each preset = the Node composite within 1 level (B-G5): "Modelo 1 solo" = the fused flat frame, "Pintura" = F_pint, "Pintura + profundidad" (Base) = the composite of tools/maqueta_pintura_checks.js (+ Sutil and Marcado with --all);
   (4) toggling a layer off and on again restores the canvas; opacity 0 = hidden; "solo" shows one layer; the radio changes the stack (156 depth layers per combination);
   (5) the other mode-7 examples are untouched (the canvas of "Proto maqueta 5F" and of "capas" is the same before and after the visit); no page error. Prints the seconds of every step and the page memory.
     NODE_PATH=$(npm root -g) node --max-old-space-size=6000 tools/ui/test_stage5_maqueta_pintura_ui.js [--all] */
const { open } = require('./common');
const K = require('../maqueta_pintura_checks.js');
const ALL = process.argv.includes('--all');
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('PASS ' + name); } else { fail++; console.log('FAIL ' + name, extra === undefined ? '' : JSON.stringify(extra).slice(0, 700)); } };
(async () => {
  const t0 = Date.now(), lap = (s) => console.log(`  [${((Date.now() - t0) / 1000).toFixed(1)} s] ${s}`);
  const a = await open({ w: 1500, h: 900, modes: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle();
  await ev(() => window.__evo.setMode('stage5')); await idle();
  const canvasSha = () => ev(async () => { const cv = document.querySelector('#stage figure:not([hidden]) canvas'), c2 = document.createElement('canvas'); c2.width = cv.width; c2.height = cv.height; c2.getContext('2d').drawImage(cv, 0, 0); const d = c2.getContext('2d').getImageData(0, 0, c2.width, c2.height).data, h = await crypto.subtle.digest('SHA-256', d); return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, '0')).join(''); });
  const visible = () => ev(() => { const out = []; const vi = (el) => !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length); for (const en of window.EVO.controls.TABLE) if ([...document.querySelectorAll(en.dom)].some(vi)) out.push(en.id); return out; });
  const pageRgb = () => ev(() => { const V = window.EVO.s5.maqueta.pintura.view, im = V.pixels(window.__evo.st.pt), n = im.width * im.height, rgb = new Uint8Array(n * 3); for (let p = 0; p < n; p++) { rgb[p * 3] = im.data[p * 4]; rgb[p * 3 + 1] = im.data[p * 4 + 1]; rgb[p * 3 + 2] = im.data[p * 4 + 2]; } let s = ''; const CH = 0x8000; for (let i = 0; i < rgb.length; i += CH) s += String.fromCharCode.apply(null, rgb.subarray(i, i + CH)); return btoa(s); }).then((b) => Buffer.from(b, 'base64'));
  const cmp = (got, want) => { let mx = 0, nd = 0, n = want.length / 3; for (let i = 0; i < want.length; i += 3) { let e = 0; for (let c = 0; c < 3; c++) e = Math.max(e, Math.abs(got[i + c] - want[i + c])); if (e > mx) mx = e; if (e > 1) nd++; } return { max: mx, over1: nd, pct: +(100 * nd / n).toFixed(4) }; };
  const ready = (f) => page.waitForFunction(f, null, { timeout: 600000 });
  const click = async (sel) => { await page.click(sel); };
  /* the other examples first */
  await page.click('#examples button[data-id="proto_maqueta_5f"]'); await page.waitForFunction(() => window.__evo.st.s5Stats && window.__evo.st.s5Stats.maqueta && !window.__evo.st.s5Stats.capas, null, { timeout: 90000 }); await idle(); const protoBefore = await canvasSha();
  await page.click('#examples button[data-id="proto_maqueta_5f_capas"]'); await page.waitForFunction(() => window.__evo.st.s5Stats && window.__evo.st.s5Stats.capas, null, { timeout: 90000 }); await idle(); const capasBefore = await canvasSha(); lap('other examples');
  ok('(2) lazy: nothing of the painting exists before the example is chosen', await ev(() => !window.__evo.st.pt));
  await page.click('#examples button[data-id="proto_maqueta_5f_pintura"]'); await ready(() => window.__evo.st.pt && window.__evo.st.pt.ready); await idle(); lap('painted stack ready');
  const vis = await visible(), ms = await ev(() => ({ ms: window.__evo.st.pt.ms, pass: window.__evo.st.pt.passMs }));
  ok('(1) the example offers its panel (presets, depth radio, layers) and not the live depth controls', ['ptPresets', 'ptDepth', 'ptLayers'].every((x) => vis.includes(x)) && !['s5Depth', 's5DepthRoom', 's5DepthK', 's5DepthG', 's5DepthStill'].some((x) => vis.includes(x)), vis);
  const cams = await ev(() => [...document.querySelectorAll('#presets button')].filter((b) => b.offsetWidth).map((b) => b.dataset.id)); ok('(1) Cam 9 only', cams.join() === 's5', cams);
  const nl = await ev(() => ({ rows: document.querySelectorAll('#ptLayers .ptr').length, folders: [...document.querySelectorAll('#ptLayers details')].map((d) => d.dataset.g), n: window.__evo.st.pt.layers.length }));
  ok('(2) the painted stack: 87 layers in four folders (Piso, Escaleras, Muros y barandas, Pilares)', nl.n === 87 && nl.rows === 87 && nl.folders.length === 4, nl); console.log('  base job ms ' + JSON.stringify(ms));
  /* Node references */
  const S = await K.setup(), refFused = S.PT.fusedFrame(S.ctx), refPaint = S.fp.rgb; lap('node setup');
  await click('#ptPresets button[data-pre="modelo1"]'); await idle(); const m1 = await pageRgb(); const c1 = cmp(m1, refFused); ok('(3) "Modelo 1 solo (control 4d)" = the fused flat frame (canvas vs node, B-G5)', c1.max <= 1 && c1.over1 === 0, c1);
  await click('#ptPresets button[data-pre="pintura"]'); await idle(); const pt = await pageRgb(); const c2 = cmp(pt, refPaint); ok('(3) "Pintura" = F_pint (canvas vs node)', c2.max <= 1 && c2.over1 === 0, c2);
  const sha0 = await canvasSha();
  /* toggling a layer */
  const id0 = await ev(() => window.__evo.st.pt.layers[5].id);
  await ev((id) => { const c = document.querySelector(`#ptLayers [data-eye="${id}"]`); c.checked = false; c.dispatchEvent(new Event('input', { bubbles: true })); }, id0); await idle(); const shaOff = await canvasSha();
  await ev((id) => { const c = document.querySelector(`#ptLayers [data-eye="${id}"]`); c.checked = true; c.dispatchEvent(new Event('input', { bubbles: true })); }, id0); await idle(); const shaOn = await canvasSha();
  ok('(4) a layer off changes the canvas and on again restores it (B-G5)', shaOff !== sha0 && shaOn === sha0);
  await ev((id) => { const r = document.querySelector(`#ptLayers [data-op="${id}"]`); r.value = '0'; r.dispatchEvent(new Event('input', { bubbles: true })); }, id0); await idle(); const shaOp0 = await canvasSha();
  await ev((id) => { const r = document.querySelector(`#ptLayers [data-op="${id}"]`); r.value = '100'; r.dispatchEvent(new Event('input', { bubbles: true })); }, id0); await idle(); const shaOp100 = await canvasSha();
  ok('(4) opacity 0 = the layer off, opacity 100 restores', shaOp0 === shaOff && shaOp100 === sha0);
  await ev((id) => { document.querySelector(`#ptLayers [data-solo="${id}"]`).closest('details').open = true; }, id0); await click(`#ptLayers [data-solo="${id0}"]`); await idle(); const shaSolo = await canvasSha(), stSolo = await ev(() => window.__evo.st.pt.preset); ok('(4) "solo" shows one layer (preset solo, another canvas)', stSolo === 'solo' && shaSolo !== sha0 && shaSolo !== shaOff);
  await click('#ptPresets button[data-pre="pintura"]'); await idle();
  /* the depth radio */
  const combos = ALL ? ['c2_base', 'c1_sutil', 'c3_marcado'] : ['c2_base']; const tm = {};
  for (const id of combos) { const t1 = Date.now(); await click(`#ptDepth input[value="${id}"]`); await page.waitForFunction((id) => { const s = window.__evo.st.pt; return s.combos[id] && (s.combos[id].status === 'ready' || s.combos[id].status === 'error') && !s.job; }, id, { timeout: 900000 }); await idle(); tm[id] = (Date.now() - t1) / 1000; lap('combo ' + id + ' ' + tm[id] + ' s');
    const info = await ev((id) => { const s = window.__evo.st.pt; return { status: s.combos[id].status, n: s.combos[id].layers.length, preset: s.preset, rows: document.querySelectorAll('#ptLayers .ptr').length, ms: s.combos[id].ms, stats: s.combos[id].stats, heap: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1e6) : null }; }, id);
    ok(`(4) the radio ${id}: ${info.n} depth layers, the preset is "Pintura + profundidad", the list has ${info.rows} rows`, info.status === 'ready' && info.n === 156 && info.preset === 'profundidad' && info.rows === 87 + 156, info); console.log('  ' + JSON.stringify({ ms: info.ms, heapMB: info.heap }));
    const R = K.run(S, id), got = await pageRgb(), c = cmp(got, R.comp.rgb); ok(`(3) "Pintura + profundidad" ${id} = the node composite of its layers (canvas vs node, B-G5)`, c.max <= 1 && c.over1 === 0, c); console.log('  canvas vs node ' + id + ': ' + JSON.stringify(c));
    const first = await canvasSha(); const id1 = await ev((id) => window.__evo.st.pt.combos[id].layers[3].id, id);
    await ev((id) => { const c = document.querySelector(`#ptLayers [data-eye="${id}"]`); c.checked = false; c.dispatchEvent(new Event('input', { bubbles: true })); }, id1); await idle(); const off = await canvasSha();
    await ev((id) => { const c = document.querySelector(`#ptLayers [data-eye="${id}"]`); c.checked = true; c.dispatchEvent(new Event('input', { bubbles: true })); }, id1); await idle(); const on = await canvasSha(); ok(`(4) a depth layer of ${id} off / on restores the canvas`, off !== first && on === first); }
  await click('#ptDepth input[value="none"]'); await idle(); const back = await ev(() => ({ preset: window.__evo.st.pt.preset, combo: window.__evo.st.pt.combo })); ok('(4) the radio "ninguna" goes back to the painted stack', back.preset === 'pintura' && back.combo === 'none', back);
  /* the others untouched */
  await page.click('#examples button[data-id="proto_maqueta_5f"]'); await page.waitForFunction(() => window.__evo.st.s5Stats && window.__evo.st.s5Stats.maqueta && !window.__evo.st.s5Stats.capas, null, { timeout: 90000 }); await idle(); const protoAfter = await canvasSha();
  await page.click('#examples button[data-id="proto_maqueta_5f_capas"]'); await page.waitForFunction(() => window.__evo.st.s5Stats && window.__evo.st.s5Stats.capas && !window.__evo.st.s5Stats.pintura, null, { timeout: 90000 }); await idle(); const capasAfter = await canvasSha();
  ok('(5) "Proto maqueta 5F" and "capas" give the canvas of before the visit', protoAfter === protoBefore && capasAfter === capasBefore);
  ok('no page error', a.errs.length === 0, a.errs.slice(0, 3));
  console.log(`\n${pass} passed, ${fail} failed, ${((Date.now() - t0) / 1000).toFixed(0)} s; combo seconds ${JSON.stringify(tm)}`); await a.browser.close(); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
