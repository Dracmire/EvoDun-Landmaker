/* STAGE 3 · THREE DAC3 ROOMS AS MAQUETAS, shots (go "tres salas DAC en HD-2D"): the examples sala_dac_27 / 6 / 5 as they open (camera v2, OT2 values, HD-2D texture 16, sprite). Prints the render ms and the wall ms of the redraw.
     NODE_PATH=$(npm root -g) node tools/ui/sala_dac_shots.js <outDir> */
const fs = require('fs'), path = require('path'), { open } = require('./common');
const out = process.argv[2] || 'docs/crystallizers/03-stage/shots/salas_dac';
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const a = await open({ w: 1500, h: 900, modes: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle();
  await ev(() => window.__evo.setMode('stage')); await idle();
  for (const id of [27, 6, 5]) {
    await page.click(`#examples button[data-id="sala_dac_${id}"]`); await idle(); await idle();
    await page.waitForFunction(() => window.__evo.st.maqLM && window.__evo.st.maqLMStats, null, { timeout: 120000 }); await idle();
    const t0 = Date.now(); await ev(() => window.__evo.redraw()); await idle(); const wall = Date.now() - t0;
    const st = await ev(() => { const r = window.__evo.st.maqLMStats; return { ms: r.ms, polys: r.polys, texels: r.texels || 0, cells: r.cells }; });
    await page.locator('#stage canvas').first().screenshot({ path: path.join(out, `sala_dac_${id}_ot2_tex16.png`) });
    console.log(`sala_dac_${id}`, JSON.stringify(st), 'wall ms', wall, '|', await ev(() => document.querySelector('#stage figcaption').textContent));
  }
  console.log('page errors', a.errs.length, a.errs.join(' | ').slice(0, 400)); await a.browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
