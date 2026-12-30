/* STAGE 3 · CAMERA v2 / DQ3 gate (go stage3_camara_dq3 section 5, item 1): sha1 of the canvas of `maqueta_5f_lectura` with the camera v2 ON and the OT2 values (the defaults), in room Y10 and X3, rise on / off, k 2.35 and 3, and the player moved by arrows.
   Run it on this tree and on a tree of `dcff08a` (EVO_ROOT=<dir>) and diff the two json files: they must be identical (the new controls exist only in this tree and are left at their defaults).
     NODE_PATH=$(npm root -g) [EVO_ROOT=<dir>] node tools/ui/camara_v2_hashes.js <out.json> */
const fs = require('fs'), crypto = require('crypto'), { open } = require('./common');
const sha = (b) => crypto.createHash('sha1').update(b).digest('hex').slice(0, 12);
(async () => {
  const a = await open({ w: 1500, h: 900, modes: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle(), T = {};
  await ev(() => window.__evo.setMode('stage')); await idle(); await page.click('#examples button[data-id="maqueta_5f_lectura"]'); await idle(); await idle();
  await page.waitForFunction(() => window.__evo.st.maqLM, null, { timeout: 120000 }); await idle();
  const shot = async (n) => { await ev(() => window.__evo.redraw()); await idle(); T[n] = sha(Buffer.from((await ev(() => document.querySelector('#stage canvas').toDataURL('image/png'))).split(',')[1], 'base64')); };
  const click = async (id) => { await ev((id) => document.querySelector(id).click(), id); await idle(); };
  const setv = async (id, v) => { await ev(([id, v]) => { const e = document.querySelector(id); e.value = String(v); e.dispatchEvent(new Event('change', { bubbles: true })); }, [id, v]); await idle(); };
  for (const room of ['Y10', 'X3']) {
    await shot(`${room} v2 off`);
    const id = await ev((n) => window.__evo.st.maqLM.model.rooms.find((q) => q.name === n).id, room); await page.selectOption('#maqLamRoom', String(id)); await idle();
    await click('#t-maqV2'); await shot(`${room} v2 on`);
    for (const k of ['ArrowUp', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'ArrowDown']) { await page.keyboard.press(k); await idle(); await shot(`${room} v2 on after ${k} ${Object.keys(T).length}`); }
    await click('#t-maqV2Rise'); await shot(`${room} v2 rise off`); await click('#t-maqV2Rise');
    await setv('#maqV2K', 3); await shot(`${room} v2 k3`); await setv('#maqV2K', 2.35);
    await setv('#maqV2Game', 'dq3'); await shot(`${room} DQ3`); await page.keyboard.press('ArrowUp'); await idle(); await shot(`${room} DQ3 after ArrowUp`); await setv('#maqV2Game', 'ot2');
    await click('#t-maqV2');
  }
  T.errors = a.errs.length; fs.writeFileSync(process.argv[2], JSON.stringify(T, null, 1)); console.log(Object.keys(T).length, 'states; page errors', a.errs.length); await a.browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
