/* STAGE 5, P5b: page screenshots of the new controls: the maqueta example with the Depth pass on, "Edge lines" at 0 (default) and "Floor still" ticked (the projection controls enabled), and the DAC chain example with the slider. -> docs/crystallizers/07-stage5/proto_maqueta_5f/bordes_p5b/
     NODE_PATH=$(npm root -g) node tools/ui/stage5_bordes_shots.js [outDir] */
const path = require('path'), fs = require('fs'), { open } = require('./common');
const OUT = process.argv[2] || path.join(__dirname, '../../docs/crystallizers/07-stage5/proto_maqueta_5f/bordes_p5b');
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const a = await open({ w: 1500, h: 900, modes: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle();
  const settle = async () => { await page.waitForFunction(() => { const c = window.__evo.st.s5ctl, s = window.__evo.st.s5Stats; return c && !c.pending() && s && s.exact !== false; }, null, { timeout: 180000 }); await idle(); await idle(); };
  const tick = async (id, on) => { await ev(([id, on]) => { const i = document.getElementById(id); i.checked = on; i.dispatchEvent(new Event('change', { bubbles: true })); }, [id, on]); await idle(); await settle(); };
  await ev(() => window.__evo.setMode('stage5')); await idle(); await idle();
  await tick('t-s5Depth', true); await page.screenshot({ path: path.join(OUT, 'visor_dac_edge0.png') });
  await page.click('#examples button[data-id="proto_maqueta_5f_capas"]'); await page.waitForFunction(() => window.__evo.st.s5Stats && window.__evo.st.s5Stats.capas, null, { timeout: 90000 }); await idle();
  await tick('t-s5Depth', true); await page.screenshot({ path: path.join(OUT, 'visor_maqueta_edge0.png') });
  await tick('t-s5DepthStill', true); await page.screenshot({ path: path.join(OUT, 'visor_maqueta_piso_quieto.png') });
  console.log('errors', a.errs.length); await a.browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
