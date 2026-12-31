/* STAGE 3 · THRONE OF ALIAHAN IN HD-2D, gate "hashes equal to main": sha1 of the canvas of throne_aliahan, the three DAC rooms (as they open), Maqueta 5F (lectura) as it opens and dac_stage, plus the copy `throne_aliahan_hd2d` with the checkbox OFF (it must equal throne_aliahan) and ON. Run on this tree and on origin/main (EVO_ROOT=<dir>) and diff the json of the common keys.
     NODE_PATH=$(npm root -g) [EVO_REAL=1] [EVO_ROOT=<dir>] node tools/ui/trono_hashes.js <out.json> */
const fs = require('fs'), crypto = require('crypto'), { open } = require('./common');
const sha = (b) => crypto.createHash('sha1').update(b).digest('hex').slice(0, 12);
(async () => {
  const REAL = process.env.EVO_REAL === '1', a = await open(Object.assign({ w: 1500, h: 900, modes: true }, REAL ? { orient: true, union: true, flow: true, pillars: true, plates: true, conv: true, roomTint: true } : {})),   // EVO_REAL=1: the page without any EVO_NO_* test flag
       page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle(), T = {};
  const shot = async (n) => { await ev(() => window.__evo.redraw()); await idle(); T[n] = sha(Buffer.from((await ev(() => document.querySelector('#stage canvas').toDataURL('image/png'))).split(',')[1], 'base64')); };
  const ex = async (id, wait) => { await page.click(`#examples button[data-id="${id}"]`); await idle(); await idle(); if (wait) { await page.waitForFunction(() => window.__evo.st.maqLM && (window.__evo.st.maqLMStats || true), null, { timeout: 120000 }); await idle(); } };
  await ev(() => window.__evo.setMode('stage')); await idle();
  for (const id of ['dac_stage', 'throne_aliahan']) { await ex(id); await shot(id); }
  for (const id of ['sala_dac_27', 'sala_dac_6', 'sala_dac_5', 'maqueta_5f_lectura']) { await ex(id, true); await shot(id); }
  if (await ev(() => !!document.querySelector('#examples button[data-id="throne_aliahan_hd2d"]'))) {
    await ex('throne_aliahan_hd2d', true); await shot('throne_aliahan_hd2d ON');
    await ev(() => document.querySelector('#t-hd2dTrono').click()); await idle(); await idle(); await shot('throne_aliahan_hd2d OFF');
  }
  T.errors = a.errs.length; fs.writeFileSync(process.argv[2], JSON.stringify(T, null, 1)); console.log(JSON.stringify(T)); await a.browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
