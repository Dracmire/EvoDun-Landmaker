/* STAGE 5 (mode 7), P5 "visible depth" in the viewer (example `proto_maqueta_5f_capas`, src/s5/maqueta_depth.js drawn by src/ui.js, scheduled by E.s5.depthview):
   (1) the three new controls (Depth window (room), Depth keys (K), Height gain (depth)) are offered with the example and greyed while "Depth pass" is off; defaults room 20, K 3, g 1;
   (2) Depth pass OFF is the frame of today pixel for pixel: the canvas is the same before the first use and after switching the pass on and off again;
   (3) Depth pass ON shows the WINDOW of room 20 (the one of tools/maqueta_depth_checks.js: bbox + 40), the pass answers to the pointer (the canvas at a wide pose differs from the one at pose 0, and pose 0 again gives the first canvas back);
   (4) K = 2 / 3 / 4 give three different canvases at a wide pose; K = 3 again gives the K 3 canvas back; the keys the page reports are K of them and the ones of node;
   (5) the height gain changes the canvas at a wide pose and g = 1 gives it back; the room selector changes the window (another size, depthRoom 19) and the Zh of the page = the Zh of node;
   (6) the other mode-7 examples are untouched: "Proto maqueta 5F" gives the canvas of before the visit; the chain example has the three new controls greyed; no page error.
     NODE_PATH=$(npm root -g) node tools/ui/test_stage5_maqueta_depth_ui.js */
const { open } = require('./common');
const Y = require('../maqueta_depth_checks.js');
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('PASS ' + name); } else { fail++; console.log('FAIL ' + name, extra === undefined ? '' : JSON.stringify(extra).slice(0, 700)); } };
(async () => {
  const t0 = Date.now(), lap = (s) => console.log(`  [${((Date.now() - t0) / 1000).toFixed(1)} s] ${s}`);
  const a = await open({ w: 1500, h: 900, modes: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle();
  await ev(() => window.__evo.setMode('stage5')); await idle();
  const NEW = ['s5DepthRoom', 's5DepthK', 's5DepthG'];
  const visible = () => ev(() => { const out = []; const vi = (el) => !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length); for (const en of window.EVO.controls.TABLE) if ([...document.querySelectorAll(en.dom)].some(vi)) out.push(en.id); return out; });
  const disabled = (id) => ev((id) => { const e = document.getElementById(id); return !!e && e.disabled; }, id);
  const canvasSha = () => ev(async () => { const cv = document.querySelector('#stage figure:not([hidden]) canvas'), c2 = document.createElement('canvas'); c2.width = cv.width; c2.height = cv.height; const x = c2.getContext('2d'); x.drawImage(cv, 0, 0); const i = x.getImageData(0, 0, c2.width, c2.height), h = await crypto.subtle.digest('SHA-256', i.data); return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, '0')).join(''); });
  const box = () => ev(() => { const r = document.querySelector('#stage figure:not([hidden]) canvas').getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });
  const stats = () => ev(() => window.__evo.st.s5Stats);
  const exact = (f) => page.waitForFunction((f) => { const s = window.__evo.st.s5Stats; return s && s.depth && s.exact && eval(f)(s); }, f, { timeout: 180000 });
  const pose = async (fx, fy) => { const b = await box(); await page.mouse.move(b.x + b.w * fx, b.y + b.h * fy); };
  const setSel = async (id, v) => { await ev(([id, v]) => { const s = document.getElementById(id); s.value = String(v); s.dispatchEvent(new Event('change')); }, [id, v]); };
  const setG = async (v) => { await ev((v) => { const s = document.getElementById('s-s5DepthG'); s.value = String(v); s.dispatchEvent(new Event('input')); s.dispatchEvent(new Event('change')); }, v); };
  const wide = async (fn) => { await pose(0.97, 0.5); await exact(`(s) => s.pose[0] > 1 && ${fn}`); await idle(); };
  /* the chain example first (the new controls are not there) */
  { const dis = await Promise.all(['s5DepthRoom', 's5DepthK', 's-s5DepthG'].map(disabled)); ok('(6) the chain example of mode 7: the three new controls are greyed (they need the maqueta frame)', dis.every(Boolean), dis); }
  await page.click('#examples button[data-id="proto_maqueta_5f"]'); await page.waitForFunction(() => window.__evo.st.s5Stats && window.__evo.st.s5Stats.maqueta && !window.__evo.st.s5Stats.capas, null, { timeout: 90000 }); await idle();
  const protoBefore = await canvasSha(); lap('Proto maqueta 5F (before)');
  await page.click('#examples button[data-id="proto_maqueta_5f_capas"]'); await page.waitForFunction(() => window.__evo.st.s5Stats && window.__evo.st.s5Stats.capas, null, { timeout: 90000 }); await idle(); lap('layers example');
  const vis = await visible();
  ok('(1) the three controls are offered with the example (and Depth pass, Halo)', NEW.every((id) => vis.includes(id)) && vis.includes('s5Depth') && vis.includes('s5Light'), vis);
  ok('(1) they are greyed while the Depth pass is off', (await Promise.all(['s5DepthRoom', 's5DepthK', 's-s5DepthG'].map(disabled))).every(Boolean));
  const flat0 = await canvasSha(), S0 = await stats();
  ok('(2) off: the stats are those of the frame of today (no depthRoom)', S0.capas && S0.depthRoom === undefined && S0.cells.join() === '182,247', S0);
  await page.click('#t-s5Depth'); await page.waitForFunction(() => window.__evo.st.s5Stats && window.__evo.st.s5Stats.depth, null, { timeout: 180000 }); await idle(); lap('the pass, first frame');
  ok('(1) on: the controls are enabled', (await Promise.all(['s5DepthRoom', 's5DepthK', 's-s5DepthG'].map(disabled))).every((x) => !x));
  const D0 = await ev(() => ({ s: window.__evo.st.s5Stats, room: document.getElementById('s5DepthRoom').value, k: document.getElementById('s5DepthK').value, g: document.getElementById('s-s5DepthG').value, n: document.getElementById('s5DepthRoom').options.length, cap: document.querySelector('#stage figcaption').innerText }));
  ok('(1) defaults: room 20, K 3, g 1; 29 rooms in the selector', D0.room === '20' && D0.k === '3' && +D0.g === 1 && D0.n === 29 && D0.s.depthRoom === 20 && D0.s.K === 3 && D0.s.gain === 1, { room: D0.room, k: D0.k, g: D0.g, n: D0.n, s: D0.s });
  /* node: the input of room 20 */
  const ctx = await Y.setup(), inp = ctx.MD.input(ctx.cx, 20, {}), rm = ctx.DEP.prepare(inp, { K: 3 }), win = ctx.MD.window(ctx.cx, 20);
  ok('(3) the page shows the window of room 20 (node: bbox + 40, Zh, Kc, keys)', D0.s.w === inp.W - 2 * ctx.DEP.HYP.CROP && D0.s.h === inp.H - 2 * ctx.DEP.HYP.CROP && Math.abs(D0.s.Zh - inp.Zh) < 1e-3 && Math.abs(D0.s.Kc - rm.Kc) < 1e-6 && D0.s.keys.length === 3 && D0.s.keys.every((v, i) => Math.abs(v - rm.keys[i]) < 1e-6), { page: { w: D0.s.w, h: D0.s.h, Zh: D0.s.Zh, Kc: D0.s.Kc, keys: D0.s.keys }, node: { W: inp.W, H: inp.H, Zh: inp.Zh, Kc: rm.Kc, keys: rm.keys, win } });
  await pose(0.5, 0.5); await exact('(s) => s.pose[0] === 0 && s.pose[1] === 0'); await idle(); const p0 = await canvasSha();
  await wide('true'); const pW = await canvasSha(), SW = await stats();
  ok('(3) the pass answers to the pointer: the canvas at a wide pose differs from the one at pose 0', p0 !== pW && SW.pose[0] > 1, { p0: p0.slice(0, 12), pW: pW.slice(0, 12), pose: SW.pose });
  ok('(3) ... and the pass is on the window: the canvas is not the flat frame of today', pW !== flat0 && p0 !== flat0);
  await pose(0.5, 0.5); await exact('(s) => s.pose[0] === 0 && s.pose[1] === 0'); await idle(); ok('(3) pose 0 again gives the first canvas back (deterministic)', (await canvasSha()) === p0);
  /* (4) K */
  const byK = {}; byK[3] = pW; lap('K');
  for (const K of [2, 4]) { await setSel('s5DepthK', K); await wide(`s.K === ${K}`); byK[K] = await canvasSha(); const s = await stats(), r2 = ctx.DEP.prepare(inp, { K });
    ok(`(4) K = ${K}: the page reports ${K} keys, the ones of node`, s.K === K && s.keys.length === K && s.keys.every((v, i) => Math.abs(v - r2.keys[i]) < 1e-6), { page: s.keys, node: r2.keys }); }
  ok('(4) K = 2, 3 and 4 give three different canvases at a wide pose', new Set([byK[2], byK[3], byK[4]]).size === 3, { k2: byK[2].slice(0, 10), k3: byK[3].slice(0, 10), k4: byK[4].slice(0, 10) });
  await setSel('s5DepthK', 3); await wide('s.K === 3'); ok('(4) K = 3 again gives the K 3 canvas back', (await canvasSha()) === byK[3]);
  /* (5) gain, room */
  await setG(3); await wide('s.gain === 3'); const g3 = await canvasSha(), Sg = await stats(); lap('gain');
  ok('(5) g = 3 changes the canvas and the pivot Zh of the page = the one of node with g = 3', g3 !== byK[3] && Math.abs(Sg.Zh - ctx.MD.input(ctx.cx, 20, { gain: 3 }).Zh) < 1e-3, { g3: g3.slice(0, 10), k3: byK[3].slice(0, 10), Zh: Sg.Zh });
  await setG(1); await wide('s.gain === 1'); ok('(5) g = 1 gives the K 3 canvas back', (await canvasSha()) === byK[3]);
  await setSel('s5DepthRoom', 19); await wide('s.depthRoom === 19'); const r19 = await canvasSha(), S19 = await stats(), i19 = ctx.MD.input(ctx.cx, 19, {});
  ok('(5) room 19: another window (size and canvas), Zh of the page = node', r19 !== byK[3] && S19.depthRoom === 19 && S19.w === i19.W - 2 * ctx.DEP.HYP.CROP && S19.h === i19.H - 2 * ctx.DEP.HYP.CROP && Math.abs(S19.Zh - i19.Zh) < 1e-3, { page: [S19.w, S19.h, S19.Zh], node: [i19.W, i19.H, i19.Zh] });
  await setSel('s5DepthRoom', 20); await wide('s.depthRoom === 20'); ok('(5) room 20 again gives the room 20 canvas back', (await canvasSha()) === byK[3]);
  /* (2) off */
  await page.click('#t-s5Depth'); await page.waitForFunction(() => window.__evo.st.s5Stats && !window.__evo.st.s5Stats.depth && window.__evo.st.s5Stats.depthRoom === undefined, null, { timeout: 60000 }); await idle();
  ok('(2) off again: the canvas is the frame of today pixel for pixel (the one before the first use of the pass)', (await canvasSha()) === flat0);
  /* (6) the other examples */
  await page.click('#examples button[data-id="proto_maqueta_5f"]'); await page.waitForFunction(() => window.__evo.st.s5Stats && window.__evo.st.s5Stats.maqueta && !window.__evo.st.s5Stats.capas, null, { timeout: 90000 }); await idle();
  ok('(6) "Proto maqueta 5F" is untouched: its canvas is the one of before the visit', (await canvasSha()) === protoBefore);
  ok('(6) no page error', a.errs.length === 0, a.errs);
  await a.browser.close(); lap('done'); console.log(`\n${pass} pass, ${fail} fail`); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
