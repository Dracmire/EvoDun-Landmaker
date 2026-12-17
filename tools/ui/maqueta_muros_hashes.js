/* STAGE 3 · MAQUETA 5F (READING), go stage3_maqueta_muros_bajos, gate (a): sha1 of the canvas (and of the info text without its timings) of the two maqueta examples in a fixed grid of states, to prove that with "Low interior walls" OFF the pictures are those of origin/main
   (the switches of #183, "Pillar types" and "Rails", stay at their default, ON, on both trees): the 20 rooms x the three projections (Cam 6, HD-2D T_lambda, T) x the two examples. On a tree WITHOUT the switch (main) nothing is clicked; on this tree it is unchecked first
   (state `off`); `--low` leaves it at its default (ON) and names the states `low` (they differ from main on purpose; the info text carries the new line).
     NODE_PATH=$(npm root -g) [EVO_ROOT=<dir>] node tools/ui/maqueta_muros_hashes.js <out.json> [--low] [--rooms Y10,X3] */
const fs = require('fs'), crypto = require('crypto');
const { open } = require('./common');
const sha = (b) => crypto.createHash('sha1').update(b).digest('hex').slice(0, 12);
const out = process.argv[2], LOW = process.argv.includes('--low'), ri = process.argv.indexOf('--rooms'), ONLY = ri > 0 ? process.argv[ri + 1].split(',') : null;
(async () => {
  const a = await open({ w: 1500, h: 900, modes: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle(), T = {};
  const click = async (id, want) => { const cur = await ev((id) => { const e = document.querySelector(id); return e ? e.checked : null; }, id); if (cur === null || cur === want) return cur !== null; await ev((id) => document.querySelector(id).click(), id); await idle(); return true; };
  let hasSw = false;
  for (const ex of ['maqueta_5f_lectura', 'nivel_5f_alturas']) {
    await ev(() => window.__evo.setMode('stage')); await idle(); await page.click(`#examples button[data-id="${ex}"]`); await idle(); await idle();
    await page.waitForFunction(() => window.__evo.st.maqLM, null, { timeout: 120000 }); await idle(); await ev(() => window.__evo.redraw()); await idle();
    hasSw = await click('#t-maqLowWalls', LOW);
    const rooms = await ev(() => window.__evo.st.maqLM.model.rooms.map((r) => ({ id: r.id, name: r.name }))).then((r) => r.filter((q) => !ONLY || ONLY.includes(q.name)));
    for (const k of ['cam6', 'lam', 'xf']) {
      for (const [id, want] of [['#t-stageLam', k === 'lam'], ['#t-stageXf', k === 'xf']]) await click(id, want);
      await ev(() => window.__evo.redraw()); await idle();
      for (const r of rooms) { await page.selectOption('#maqLamRoom', String(r.id)); await idle(); await ev(() => window.__evo.redraw()); await idle();
        const [u, i] = await ev(() => [document.querySelector('#stage canvas').toDataURL('image/png'), document.querySelector('#info').innerText.replace(/\d+(\.\d+)?\s*(ms|s)\b/g, 'T')]);
        T[`${ex} ${k} ${r.name} ${LOW ? 'low' : 'off'}`] = sha(Buffer.from(u.split(',')[1], 'base64')) + ' ' + sha(Buffer.from(i)); } }
    for (const id of ['#t-stageLam', '#t-stageXf']) await click(id, false);
  }
  T.errors = a.errs.length; T.hasSwitch = hasSw; fs.writeFileSync(out, JSON.stringify(T, null, 1)); console.log(Object.keys(T).length - 2, 'states, switch in the page:', hasSw, 'page errors', a.errs.length); await a.browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
