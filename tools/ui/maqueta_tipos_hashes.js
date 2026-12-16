/* STAGE 3 · MAQUETA 5F (READING), go stage3_maqueta_tipos_barandas, gate (a): sha1 of the canvas (and of the info text without its timings) of the two maqueta examples in a fixed grid of states, to prove that with BOTH switches OFF ("Pillar types", "Rails") the pictures are those of origin/main:
   the 20 rooms x the three projections (Cam 6, HD-2D T_lambda, T) x the two examples. On a tree WITHOUT the switches (main) nothing is clicked; on this tree both are unchecked first (state `off`); `--on` leaves them at their default (ON) and names the states `on`.
   Run it on both trees and diff the two JSON files (the state names are the same on both trees, so `diff` of the files says it; the `on` states differ on purpose):
     NODE_PATH=$(npm root -g) [EVO_ROOT=<dir>] node tools/ui/maqueta_tipos_hashes.js <out.json> [--on] [--rooms Y10,X3] */
const fs = require('fs'), crypto = require('crypto');
const { open } = require('./common');
const sha = (b) => crypto.createHash('sha1').update(b).digest('hex').slice(0, 12);
const out = process.argv[2], ON = process.argv.includes('--on'), ri = process.argv.indexOf('--rooms'), ONLY = ri > 0 ? process.argv[ri + 1].split(',') : null;
(async () => {
  const a = await open({ w: 1500, h: 900, modes: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle(), T = {};
  const click = async (id, want) => { const cur = await ev((id) => { const e = document.querySelector(id); return e ? e.checked : null; }, id); if (cur === null || cur === want) return cur !== null; await ev((id) => document.querySelector(id).click(), id); await idle(); return true; };
  let hasSw = false;
  for (const ex of ['maqueta_5f_lectura', 'nivel_5f_alturas']) {
    await ev(() => window.__evo.setMode('stage')); await idle(); await page.click(`#examples button[data-id="${ex}"]`); await idle(); await idle();
    await page.waitForFunction(() => window.__evo.st.maqLM, null, { timeout: 120000 }); await idle(); await ev(() => window.__evo.redraw()); await idle();
    hasSw = (await click('#t-maqTypeTint', ON)) && (await click('#t-maqRails', ON));
    const rooms = await ev(() => window.__evo.st.maqLM.model.rooms.map((r) => ({ id: r.id, name: r.name }))).then((r) => r.filter((q) => !ONLY || ONLY.includes(q.name)));
    for (const k of ['cam6', 'lam', 'xf']) {
      for (const [id, want] of [['#t-stageLam', k === 'lam'], ['#t-stageXf', k === 'xf']]) await click(id, want);
      await ev(() => window.__evo.redraw()); await idle();
      for (const r of rooms) { await page.selectOption('#maqLamRoom', String(r.id)); await idle(); await ev(() => window.__evo.redraw()); await idle();
        const [u, i] = await ev(() => [document.querySelector('#stage canvas').toDataURL('image/png'), document.querySelector('#info').innerText.replace(/\d+(\.\d+)?\s*(ms|s)\b/g, 'T')]);
        T[`${ex} ${k} ${r.name} ${ON ? 'on' : 'off'}`] = sha(Buffer.from(u.split(',')[1], 'base64')) + ' ' + sha(Buffer.from(i)); } }
    for (const id of ['#t-stageLam', '#t-stageXf']) await click(id, false);
  }
  T.errors = a.errs.length; T.hasSwitches = hasSw; fs.writeFileSync(out, JSON.stringify(T, null, 1)); console.log(Object.keys(T).length - 2, 'states, switches in the page:', hasSw, 'page errors', a.errs.length); await a.browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
