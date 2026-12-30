/* STAGE 3 · THREE DAC3 ROOMS AS MAQUETAS, gate "hashes of the existing examples equal to main": sha1 of the canvas of `maqueta_5f_lectura` (camera v2 OT2 and DQ3, HD-2D texture OFF and ON 8 / 16, room Y10 and X3, the player moved by arrows) and of the default example of mode 3, `dac_stage`.
   Run it on this tree and on a tree of origin/main (EVO_ROOT=<dir>) and diff the two json files: identical.
     NODE_PATH=$(npm root -g) [EVO_ROOT=<dir>] node tools/ui/sala_dac_hashes.js <out.json> */
const fs = require('fs'), crypto = require('crypto'), { open } = require('./common');
const sha = (b) => crypto.createHash('sha1').update(b).digest('hex').slice(0, 12);
(async () => {
  const a = await open({ w: 1500, h: 900, modes: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle(), T = {};
  const shot = async (n) => { await ev(() => window.__evo.redraw()); await idle(); T[n] = sha(Buffer.from((await ev(() => document.querySelector('#stage canvas').toDataURL('image/png'))).split(',')[1], 'base64')); };
  const click = async (id) => { await ev((id) => document.querySelector(id).click(), id); await idle(); };
  const setv = async (id, v) => { await ev(([id, v]) => { const e = document.querySelector(id); e.value = String(v); e.dispatchEvent(new Event('change', { bubbles: true })); }, [id, v]); await idle(); };
  await ev(() => window.__evo.setMode('stage')); await idle();
  await shot('stage default example'); await page.click('#examples button[data-id="dac_stage"]'); await idle(); await idle(); await shot('dac_stage');
  await page.click('#examples button[data-id="maqueta_5f_lectura"]'); await idle(); await idle();
  await page.waitForFunction(() => window.__evo.st.maqLM, null, { timeout: 120000 }); await idle();
  for (const room of ['Y10', 'X3']) {
    const id = await ev((n) => window.__evo.st.maqLM.model.rooms.find((q) => q.name === n).id, room); await page.selectOption('#maqLamRoom', String(id)); await idle();
    await shot(`${room} cam6 tex off`); await click('#t-maqV2');
    for (const g of ['ot2', 'dq3']) { await setv('#maqV2Game', g); await shot(`${room} ${g} tex off`);
      await click('#t-maqTex'); for (const p of [16, 8]) { await setv('#maqTexP', p); await shot(`${room} ${g} tex ${p}`); }
      await page.keyboard.press('ArrowUp'); await idle(); await shot(`${room} ${g} tex 8 after ArrowUp`); await click('#t-maqTex'); await page.keyboard.press('ArrowDown'); await idle(); await shot(`${room} ${g} tex off after ArrowDown`); }
    await setv('#maqV2Game', 'ot2'); await click('#t-maqV2'); }
  T.errors = a.errs.length; fs.writeFileSync(process.argv[2], JSON.stringify(T, null, 1)); console.log(Object.keys(T).length, 'states; page errors', a.errs.length); await a.browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
