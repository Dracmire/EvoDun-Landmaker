/* STAGE 5 (mode 7), P5b "floor still" in the viewer (checkbox `s5DepthStill` of the example `proto_maqueta_5f_capas`, src/ui.js; the model of "Projected shadows" V17b over the maqueta frame: E.s5.maqueta.depthin.projSrc + E.s5.project, scheduled by E.s5.depthview).
   Request of [U] 2026-12-09 14:47: "un checkbox que mantenga el piso quieto y solo se muevan los halos, sino parece camara".
   (1) the checkbox is offered with the maqueta example (default OFF), greyed while the Depth pass is off, enabled when it is on; the strength / reach / Lean-Tail controls of the projection are offered with the example and greyed until the checkbox is ticked; the chain example (DAC) has the checkbox greyed;
   (2) OFF = today: the canvas of the parallax pass is the same before the first use of the checkbox and after ticking and unticking it;
   (3) ON: the floor does not move: the canvas is the same with the pointer at two (and three) positions, it differs from the parallax canvas, the stats say still and the share of the window that leans; strength 0 differs from strength 1 (the structures lean) and the halo (-0.5 / 0 / +0.5) changes the canvas (it tints the fill);
   (4) the halo default follows the effect as in the DAC selector (0 with the checkbox ticked, 0.4 after unticking it) and a halo the user chose is kept;
   (5) manifest: ticked = stage5.effect 'shadows' (no new key), read back sets the checkbox, a block without it unticks it; entering another example resets it; no page error.
     NODE_PATH=$(npm root -g) node tools/ui/test_stage5_maqstill_ui.js */
const { open } = require('./common');
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('PASS ' + name); } else { fail++; console.log('FAIL ' + name, extra === undefined ? '' : JSON.stringify(extra).slice(0, 700)); } };
(async () => {
  const t0 = Date.now(), lap = (s) => console.log(`  [${((Date.now() - t0) / 1000).toFixed(1)} s] ${s}`);
  const a = await open({ w: 1500, h: 900, modes: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle();
  const canvasSha = () => ev(async () => { const cv = document.querySelector('#stage figure:not([hidden]) canvas'), c2 = document.createElement('canvas'); c2.width = cv.width; c2.height = cv.height; const x = c2.getContext('2d'); x.drawImage(cv, 0, 0); const i = x.getImageData(0, 0, c2.width, c2.height), h = await crypto.subtle.digest('SHA-256', i.data); return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, '0')).join(''); });
  const info = (id) => ev((id) => { const e = document.getElementById(id); return e ? { disabled: e.disabled, shown: !!(e.offsetWidth || e.offsetHeight || e.getClientRects().length), value: e.value, checked: e.checked } : null; }, id);
  const stats = () => ev(() => window.__evo.st.s5Stats), box = () => ev(() => { const r = document.querySelector('#stage figure:not([hidden]) canvas').getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });
  const settle = async () => { await page.waitForFunction(() => { const c = window.__evo.st.s5ctl, s = window.__evo.st.s5Stats; return c && !c.pending() && s && s.exact !== false; }, null, { timeout: 180000 }); await idle(); await idle(); };
  const pose = async (fx, fy) => { const b = await box(); await page.mouse.move(b.x + b.w * fx, b.y + b.h * fy); await idle(); await settle(); };
  const setPass = async (on) => { await ev((on) => { const i = document.querySelector('#t-s5Depth'); if (i.checked !== on) { i.checked = on; i.dispatchEvent(new Event('change', { bubbles: true })); } }, on); await idle(); if (on) await settle(); };
  const setStill = async (on) => { await ev((on) => { const i = document.getElementById('t-s5DepthStill'); i.checked = on; i.dispatchEvent(new Event('change', { bubbles: true })); }, on); await idle(); await settle(); };
  const setRange = async (id, v) => { await ev(([id, v]) => { const s = document.getElementById(id); s.value = String(v); s.dispatchEvent(new Event('input')); s.dispatchEvent(new Event('change')); }, [id, v]); await idle(); await settle(); };
  const st = () => ev(() => ({ still: window.__evo.st.s5d.still, light: window.__evo.st.s5d.light, edge: window.__evo.st.s5d.edge, projK: window.__evo.st.s5d.projK }));
  await ev(() => window.__evo.setMode('stage5')); await idle(); await idle();
  { const c = await info('t-s5DepthStill'); ok('(1) the chain example (DAC): the checkbox is greyed (it needs the maqueta frame)', c && c.disabled, c); }
  await page.click('#examples button[data-id="proto_maqueta_5f_capas"]'); await page.waitForFunction(() => window.__evo.st.s5Stats && window.__evo.st.s5Stats.capas, null, { timeout: 90000 }); await idle();
  { const c = await info('t-s5DepthStill'), p = await Promise.all(['s-s5ProjK', 's-s5ProjReach', 's5ProjMode'].map(info)); ok('(1) maqueta example: the checkbox is offered, OFF, greyed while the pass is off; the projection controls are offered', c && c.shown && !c.checked && c.disabled && p.every((x) => x && x.shown), { c, p }); }
  await setPass(true); await pose(0.5, 0.5);
  { const c = await info('t-s5DepthStill'), p = await Promise.all(['s-s5ProjK', 's-s5ProjReach', 's5ProjMode'].map(info)); ok('(1) pass on: the checkbox is enabled, the projection controls stay greyed until it is ticked', c && !c.disabled && !c.checked && p.every((x) => x.disabled), { c, p }); }
  const par0 = await canvasSha(); lap('parallax pose 0');
  await pose(0.97, 0.5); const parW = await canvasSha(), sW = await stats(); ok('(2) parallax: the pointer moves the scene (the canvas at a wide pose differs from pose 0)', parW !== par0 && sW.pose[0] > 1 && !sW.still, { pose: sW.pose, still: sW.still });
  /* ON */
  await setStill(true); const sOn = await stats(), c1 = await info('t-s5DepthStill'), pk = await info('s-s5ProjK'); await pose(0.5, 0.5); const still0 = await canvasSha(); lap('still on');
  ok('(3) ticked: the stats say still, the share of the window that leans is > 0, the projection controls are enabled', sOn.still === true && sOn.touchedPct > 0 && sOn.touchedPct < 60 && c1.checked && !pk.disabled, { still: sOn.still, touchedPct: sOn.touchedPct, pk });
  await pose(0.97, 0.5); const stillW = await canvasSha(); await pose(0.1, 0.9); const stillA = await canvasSha(); await pose(0.5, 0.05); const stillB = await canvasSha();
  ok('(3) the floor is still: the canvas is the same with the pointer in four places (centre, right, bottom left, top)', stillW === still0 && stillA === still0 && stillB === still0, { c: still0.slice(0, 8), w: stillW.slice(0, 8), a: stillA.slice(0, 8), b: stillB.slice(0, 8) });
  ok('(3) ... and it is not the parallax canvas (the structures lean from the hero)', still0 !== par0 && still0 !== parW);
  await setRange('s-s5ProjK', 0); const k0 = await canvasSha(); const sK0 = await stats(); await setRange('s-s5ProjK', 1); const k1 = await canvasSha();
  ok('(3) strength 0 = no projection (a different canvas, 0 % leaned), strength 1 gives the leaning canvas back', k0 !== still0 && k1 === still0 && sK0.touchedPct === 0, { k0: k0.slice(0, 8), k1: k1.slice(0, 8), still0: still0.slice(0, 8), t: sK0.touchedPct });
  await setRange('s-s5Light', -0.5); const hm = await canvasSha(); await setRange('s-s5Light', 0.5); const hp = await canvasSha(); await setRange('s-s5Light', 0); const h0 = await canvasSha();
  ok('(3) the halo tints the fill: -0.5 / 0 / +0.5 are three different canvases and 0 gives the first one back', new Set([hm, h0, hp]).size === 3 && h0 === still0, { hm: hm.slice(0, 8), h0: h0.slice(0, 8), hp: hp.slice(0, 8) });
  ok('(4) ticked: the halo default became 0 (the tone of the fill)', (await st()).light === 0 && (await st()).still === true);
  /* manifest */
  const vb = await ev(() => JSON.parse(JSON.stringify(window.__evo.viewerBlock()))); ok("(5) manifest: ticked = stage5.effect 'shadows' (no new key)", vb.stage5 && vb.stage5.effect === 'shadows' && vb.stage5.halo === undefined, vb.stage5);
  /* OFF = today */
  await setStill(false); await pose(0.5, 0.5); const offAgain = await canvasSha(); ok('(2) unticked: the parallax canvas of pose 0 is back, pixel for pixel (the frame of today)', offAgain === par0 && (await st()).still === false, { offAgain: offAgain.slice(0, 8), par0: par0.slice(0, 8) });
  ok('(4) unticked: the halo default is 0.4 again', (await st()).light === 0.4);
  await setRange('s-s5Light', 0.7); await setStill(true); ok('(4) a halo the user chose (0.7) is kept when the checkbox is ticked', (await st()).light === 0.7); await setRange('s-s5Light', 0); await setStill(false);
  await ev((v) => { window.__evo.applyViewerBlock(v); window.__evo.redraw(); }, vb); await idle(); await idle(); await settle(); ok("(5) applying the block sets the checkbox (effect 'shadows')", (await info('t-s5DepthStill')).checked && (await st()).still === true);
  const vb2 = JSON.parse(JSON.stringify(vb)); delete vb2.stage5.effect; await ev((v) => { window.__evo.applyViewerBlock(v); window.__evo.redraw(); }, vb2); await idle(); await idle(); await settle(); ok('(5) a block without it unticks the checkbox', !(await info('t-s5DepthStill')).checked && (await st()).still === false);
  await setStill(true); await page.click('#examples button[data-id="proto_maqueta_5f"]'); await idle(); await idle(); ok('(5) entering another example resets it (unticked)', !(await info('t-s5DepthStill')).checked && (await st()).still === false);
  ok('no page error', a.errs.length === 0, a.errs);
  await a.browser.close(); lap('done'); console.log(`\n${pass} pass, ${fail} fail`); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
