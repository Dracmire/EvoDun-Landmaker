/* STAGE 5 (mode 7), P5b "no silhouette edge" in the viewer (slider "Edge lines" `s5DepthEdge`, src/ui.js; the option `edgeK` of E.s5.depth, scheduled by E.s5.depthview). Request of [U] 2026-12-09: the dark line the depth pass draws around the silhouettes keeps them from becoming part of the scene;
   answer 14:47: "si quitaselas a dac tambien" (DAC examples and maqueta share the slider and the default, 0).
   (1) the slider is offered in the chain example (DAC) and in the maqueta example, default 0, greyed while the Depth pass is off, enabled when it is on;
   (2) the canvas of the pass with edge 0 (the default), 0.5 and 1 are three different pictures, back to 0 gives the first one back, in BOTH the DAC example and the maqueta; the pass off ignores the slider (same canvas);
   (3) edge 1 = the pass of P5 (the tree before this PR) pixel for pixel: the canvas hashes of tools/ui/golden_p5b_edge1.json, written with `EVO_ROOT=<tree of PR #171> node tools/ui/test_stage5_depthedge_ui.js --write-golden` (same browser, same hashes);
   (4) manifest: written as stage5.depthEdge only when it is not 0, read back (slider and state), a block without the key opens with 0 (a pack saved before P5b), entering an example resets it to 0; no page error.
     NODE_PATH=$(npm root -g) node tools/ui/test_stage5_depthedge_ui.js */
const fs = require('fs'), path = require('path'), { open } = require('./common');
const GOLD = path.join(__dirname, 'golden_p5b_edge1.json'), WRITE = process.argv.includes('--write-golden');
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('PASS ' + name); } else { fail++; console.log('FAIL ' + name, extra === undefined ? '' : JSON.stringify(extra).slice(0, 700)); } };
(async () => {
  const t0 = Date.now(), lap = (s) => console.log(`  [${((Date.now() - t0) / 1000).toFixed(1)} s] ${s}`);
  const a = await open({ w: 1500, h: 900, modes: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle();
  const canvasSha = () => ev(async () => { const cv = document.querySelector('#stage figure:not([hidden]) canvas'), c2 = document.createElement('canvas'); c2.width = cv.width; c2.height = cv.height; const x = c2.getContext('2d'); x.drawImage(cv, 0, 0); const i = x.getImageData(0, 0, c2.width, c2.height), h = await crypto.subtle.digest('SHA-256', i.data); return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, '0')).join(''); });
  const dis = (id) => ev((id) => { const e = document.getElementById(id); return e ? { disabled: e.disabled, shown: !!(e.offsetWidth || e.offsetHeight || e.getClientRects().length), value: e.value } : null; }, id);
  const settle = async () => { await page.waitForFunction(() => { const c = window.__evo.st.s5ctl, s = window.__evo.st.s5Stats; return c && !c.pending() && (!s || !s.maqueta || s.exact); }, null, { timeout: 180000 }); await idle(); await idle(); };
  const setEdge = async (v) => { await ev((v) => { const s = document.getElementById('s-s5DepthEdge'); s.value = String(v); s.dispatchEvent(new Event('input')); s.dispatchEvent(new Event('change')); }, v); await settle(); };
  const setPass = async (on) => { await ev((on) => { const i = document.querySelector('#t-s5Depth'); if (i.checked !== on) { i.checked = on; i.dispatchEvent(new Event('change', { bubbles: true })); } }, on); await idle(); if (on) await settle(); };
  const edgeState = () => ev(() => window.__evo.st.s5d.edge);
  const gold = WRITE ? {} : (fs.existsSync(GOLD) ? JSON.parse(fs.readFileSync(GOLD, 'utf8')) : null), got = {};
  const hasSlider = await ev(() => !!document.getElementById('s-s5DepthEdge')); if (WRITE && hasSlider) { console.log('--write-golden needs the tree BEFORE this PR (EVO_ROOT=...); this tree has the slider'); process.exit(2); }
  await ev(() => window.__evo.setMode('stage5')); await idle(); await idle();
  /* ------------------------------------------------------------------ the DAC example (chain) */
  if (!WRITE) { const d0 = await dis('s-s5DepthEdge'); ok('(1) chain example: the slider is offered, value 0, greyed while the Depth pass is off', d0 && d0.shown && d0.disabled && +d0.value === 0 && (await edgeState()) === 0, d0); }
  const pOff = await canvasSha(); await setPass(true); got.chain = await canvasSha(); lap('chain, pass on');
  if (!WRITE) { const d1 = await dis('s-s5DepthEdge'); ok('(1) chain example: enabled when the pass is on', d1 && !d1.disabled, d1);
    const e0 = got.chain; await setEdge(1); const e1 = await canvasSha(); await setEdge(0.5); const eH = await canvasSha(); await setEdge(0); const e0b = await canvasSha();
    ok('(2) chain example: edge 0 / 0.5 / 1 are three different pictures and back to 0 gives the first one back', new Set([e0, e1, eH]).size === 3 && e0b === e0, { e0: e0.slice(0, 8), e1: e1.slice(0, 8), eH: eH.slice(0, 8), e0b: e0b.slice(0, 8) });
    if (gold) ok('(3) chain example: edge 1 = the pass of P5 pixel for pixel (golden of the tree of PR #171)', e1 === gold.chain, { got: e1.slice(0, 12), gold: (gold.chain || '').slice(0, 12) });
    await setPass(false); const pOff2 = await canvasSha(); await setEdge(1); const pOff3 = await canvasSha(); await setEdge(0);
    ok('(2) the pass off ignores the slider (the flat scene of V2, the same canvas at edge 0 and 1)', pOff2 === pOff && pOff3 === pOff, { pOff: pOff.slice(0, 8), a: pOff2.slice(0, 8), b: pOff3.slice(0, 8) }); }
  else await setPass(false);
  /* ------------------------------------------------------------------ the maqueta example */
  await page.click('#examples button[data-id="proto_maqueta_5f_capas"]'); await page.waitForFunction(() => window.__evo.st.s5Stats && window.__evo.st.s5Stats.capas, null, { timeout: 90000 }); await idle();
  if (!WRITE) { const d0 = await dis('s-s5DepthEdge'); ok('(1) maqueta example: the slider is offered, value 0, greyed while the pass is off', d0 && d0.shown && d0.disabled && +d0.value === 0 && (await edgeState()) === 0, d0); }
  await setPass(true); await ev(() => { const b = document.querySelector('#stage figure:not([hidden]) canvas').getBoundingClientRect(); return b; }); got.maqueta = await canvasSha(); lap('maqueta, pass on');
  if (!WRITE) { const e0 = got.maqueta; await setEdge(1); const e1 = await canvasSha(); await setEdge(0.5); const eH = await canvasSha(); await setEdge(0); const e0b = await canvasSha();
    ok('(2) maqueta: edge 0 / 0.5 / 1 are three different pictures and back to 0 gives the first one back', new Set([e0, e1, eH]).size === 3 && e0b === e0, { e0: e0.slice(0, 8), e1: e1.slice(0, 8), eH: eH.slice(0, 8) });
    if (gold) ok('(3) maqueta: edge 1 = the pass of P5 pixel for pixel (golden of the tree of PR #171, room 20, K 3, g 1, pose 0)', e1 === gold.maqueta, { got: e1.slice(0, 12), gold: (gold.maqueta || '').slice(0, 12) });
    /* (4) manifest */
    await setEdge(0.35); const vb = await ev(() => JSON.parse(JSON.stringify(window.__evo.viewerBlock())));
    ok('(4) manifest: stage5.depthEdge written when it is not 0', vb.stage5 && vb.stage5.depthEdge === 0.35, vb.stage5);
    await setEdge(0); const vb0 = await ev(() => JSON.parse(JSON.stringify(window.__evo.viewerBlock()))); ok('(4) ... and absent when it is 0 (the default)', !vb0.stage5 || vb0.stage5.depthEdge === undefined, vb0.stage5);
    await ev((v) => { window.__evo.applyViewerBlock(v); window.__evo.redraw(); }, vb); await idle(); await idle(); const ap = await dis('s-s5DepthEdge'); ok('(4) applying the block sets the state and the slider (0.35)', (await edgeState()) === 0.35 && +ap.value === 0.35, { st: await edgeState(), ap });
    const vb2 = JSON.parse(JSON.stringify(vb)); delete vb2.stage5.depthEdge; await ev((v) => { window.__evo.applyViewerBlock(v); window.__evo.redraw(); }, vb2); await idle(); await idle(); ok('(4) a block without the key opens with 0 (a pack saved before P5b)', (await edgeState()) === 0 && +(await dis('s-s5DepthEdge')).value === 0);
    await setEdge(0.6); await page.click('#examples button[data-id="proto_maqueta_5f"]'); await idle(); await idle(); ok('(4) entering another example resets it to 0', (await edgeState()) === 0 && +(await dis('s-s5DepthEdge')).value === 0);
    ok('no page error', a.errs.length === 0, a.errs); }
  else { fs.writeFileSync(GOLD, JSON.stringify(got, null, 1) + '\n'); console.log('golden written', GOLD, JSON.stringify(got)); }
  await a.browser.close(); lap('done'); console.log(`\n${pass} pass, ${fail} fail`); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
