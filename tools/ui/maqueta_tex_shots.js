/* STAGE 3 · HD-2D TEXTURE shots (go "Y10 en HD-2D sin efectos", step 2): Y10, maqueta_5f_lectura, camera v2 with the DQ3 values (PROVISIONAL s 48 / v0 270), Pillar types off; without texture, with 8 and with 16 pixels per tile.
   Prints the real time of each frame (the render's own ms and the wall time of the redraw).   NODE_PATH=$(npm root -g) node tools/ui/maqueta_tex_shots.js <outDir> */
const fs = require('fs'), path = require('path'), { open } = require('./common');
const out = process.argv[2] || 'docs/crystallizers/03-stage/shots/hd2d_textura';
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const a = await open({ w: 1500, h: 900, modes: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle();
  await ev(() => window.__evo.setMode('stage')); await idle(); await page.click('#examples button[data-id="maqueta_5f_lectura"]'); await idle(); await idle();
  await page.waitForFunction(() => window.__evo.st.maqLM, null, { timeout: 120000 }); await idle();
  const id = await ev(() => window.__evo.st.maqLM.model.rooms.find((q) => q.name === 'Y10').id); await page.selectOption('#maqLamRoom', String(id)); await idle();
  const click = async (s) => { await ev((s) => document.querySelector(s).click(), s); await idle(); };
  const setv = async (s, v) => { await ev(([s, v]) => { const e = document.querySelector(s); e.value = String(v); e.dispatchEvent(new Event('change', { bubbles: true })); }, [s, v]); await idle(); };
  await click('#t-maqV2'); await setv('#maqV2Game', 'dq3'); await ev(() => { const e = document.querySelector('#t-maqTypeTint'); if (e.checked) e.click(); }); await idle();
  const shot = async (n) => { const t0 = Date.now(); await ev(() => window.__evo.redraw()); await idle(); const wall = Date.now() - t0, st = await ev(() => { const r = window.__evo.st.maqLMStats; return { ms: r.ms, polys: r.polys, texels: r.texels || 0 }; }); await page.locator('#stage canvas').first().screenshot({ path: path.join(out, n) }); console.log(n, JSON.stringify(st), 'wall ms', wall); };
  await shot('y10_flat.png');
  await click('#t-maqTex'); await setv('#maqTexP', 8); await shot('y10_tex8.png'); await setv('#maqTexP', 16); await shot('y10_tex16.png');
  await ev(() => { window.__evo.st.hero.x += 0; }); console.log('page errors', a.errs.length, a.errs.join(' | ').slice(0, 300)); await a.browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
