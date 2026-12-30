/* STAGE 3 · CAMERA DQ3 shots (go stage3_camara_dq3): maqueta_5f_lectura, camera v2 with the DQ3 values (PROVISIONAL s = 48, v0 = 270), the grid of 1 H, at two player positions of room Y10 (the player walks with the arrows).
   No third-party image: the shots hold only the viewer. A comparison with the judge goes only to tools/ui/out/.   NODE_PATH=$(npm root -g) node tools/ui/camara_dq3_shots.js <outDir> */
const fs = require('fs'), path = require('path'), { open } = require('./common');
const out = process.argv[2] || 'docs/crystallizers/03-stage/shots/camara_dq3', GAME = process.argv[3] || null;   // GAME = dq3_5f: one shot of that table (go stage3_camara_dq3_5f); absent = the three shots of go stage3_camara_dq3
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const a = await open({ w: 1500, h: 900, modes: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle();
  await ev(() => window.__evo.setMode('stage')); await idle(); await page.click('#examples button[data-id="maqueta_5f_lectura"]'); await idle(); await idle();
  await page.waitForFunction(() => window.__evo.st.maqLM, null, { timeout: 120000 }); await idle();
  const id = await ev(() => window.__evo.st.maqLM.model.rooms.find((q) => q.name === 'Y10').id); await page.selectOption('#maqLamRoom', String(id)); await idle();
  const click = async (s) => { await ev((s) => document.querySelector(s).click(), s); await idle(); };
  await click('#t-maqV2'); await ev(() => { const e = document.querySelector('#maqV2Game'); e.value = 'dq3'; e.dispatchEvent(new Event('change', { bubbles: true })); }); await idle(); await click('#t-maqV2Grid');
  const shot = async (n) => { await ev(() => window.__evo.redraw()); await idle(); const h = await ev(() => window.__evo.st.hero); await page.locator('#stage canvas').first().screenshot({ path: path.join(out, n) }); console.log(n, JSON.stringify(h)); };
  if (GAME) { await ev((g) => { const e = document.querySelector('#maqV2Game'); e.value = g; e.dispatchEvent(new Event('change', { bubbles: true })); }, GAME); await idle(); for (let i = 0; i < 6; i++) { await page.keyboard.press('ArrowUp'); await idle(); } for (let i = 0; i < 4; i++) { await page.keyboard.press('ArrowLeft'); await idle(); } await shot(GAME + '_grid.png'); console.log('page errors', a.errs.length); await a.browser.close(); return; }
  await shot('dq3_grid_pos1.png');
  for (let i = 0; i < 6; i++) { await page.keyboard.press('ArrowUp'); await idle(); } for (let i = 0; i < 4; i++) { await page.keyboard.press('ArrowLeft'); await idle(); }
  await shot('dq3_grid_pos2.png');
  await click('#t-maqV2Grid'); await ev(() => { const e = document.querySelector('#maqV2Game'); e.value = 'ot2'; e.dispatchEvent(new Event('change', { bubbles: true })); }); await idle(); await click('#t-maqV2Grid'); await shot('ot2_grid_pos2.png');
  console.log('page errors', a.errs.length); await a.browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
