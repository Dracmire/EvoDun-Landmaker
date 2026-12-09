/* STAGE 5, P3 (look only, changes nothing): what Cam 1-9 show in the example `proto_maqueta_5f_capas`. The model is a 3D that emulates a 2D under ONE camera (row fondo, Cam 9); the other eight cameras are shown as they are, not as a claim.
   -> OUTDIR/cam1..cam9.png (the canvas of the stage) and the buttons offered by the bar.   NODE_PATH=$(npm root -g) node tools/ui/maqueta5f_capas_cams_shots.js [outDir] */
const path = require('path'), fs = require('fs');
const { open } = require('./common');
const OUT = process.argv[2] || path.join(__dirname, '../../docs/crystallizers/07-stage5/proto_maqueta_5f/capas_pack/camaras');
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const a = await open({ w: 1500, h: 900, modes: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), log = {};
  await ev(() => window.__evo.setMode('stage5')); await a.idle();
  await page.click('#examples button[data-id="proto_maqueta_5f_capas"]'); await page.waitForFunction(() => window.__evo.st.s5Stats && window.__evo.st.s5Stats.maqueta, null, { timeout: 60000 }); await a.idle();
  log.offered = await ev(() => [...document.querySelectorAll('#presets button')].map((b) => ({ id: b.dataset.id, label: b.textContent, hidden: b.hidden || b.offsetParent === null, disabled: b.disabled })));
  for (const [n, id] of [[1, 'isoE'], [2, 'isoW'], [3, 'oblique'], [4, 'low'], [5, 'top'], [6, 'stage'], [7, 'classic'], [8, 'stagez'], [9, 's5']]) {
    const hidden = await ev((id) => { const b = document.querySelector('#presets button[data-id="' + id + '"]'); if (!b) return 'no button'; const h = b.hidden || b.offsetParent === null || b.disabled; b.click(); return h ? 'button hidden or disabled in this mode (clicked from the script)' : 'offered'; }, id);
    await a.idle(); await a.idle(); log['cam' + n] = { preset: await ev(() => window.__evo.st.preset), offered: hidden };
    await page.locator('#stage figure:not([hidden])').screenshot({ path: path.join(OUT, 'cam' + n + '.png') }); }
  log.errors = a.errs.length; console.log(JSON.stringify(log, null, 1)); await a.browser.close();
})().catch((e) => { console.error(e); process.exit(2); });
