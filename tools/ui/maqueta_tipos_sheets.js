/* STAGE 3 · MAQUETA 5F (READING) sheets, go stage3_maqueta_tipos_barandas (first half: the raw shots; the second half is tools/ui/maqueta_tipos_sheets.py): for the rooms Y10, h24, X3, Y12, X0 of the frozen maqueta (`maqueta_5f_lectura`) and one sheet of `nivel_5f_alturas`,
   Cam 6, the SAME room in four panels: today (both switches OFF) | pillar types | rails | both. Only OUR renders (nothing of the judge's frames). Raw shots -> tools/ui/out/tipos (git-ignored) with meta.json.
     NODE_PATH=$(npm root -g) node tools/ui/maqueta_tipos_sheets.js [rawDir] */
const path = require('path'), fs = require('fs');
const { open } = require('./common');
const RAW = process.argv[2] || path.join(__dirname, 'out/tipos'), JOBS = [['maqueta_5f_lectura', ['Y10', 'h24', 'X3', 'Y12', 'X0']], ['nivel_5f_alturas', ['Y12', 'X3']]];
(async () => {
  fs.mkdirSync(RAW, { recursive: true });
  const a = await open({ w: 1500, h: 900, modes: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle(), meta = {};
  const sw = async (id, want) => { const cur = await ev((id) => document.querySelector(id).checked, id); if (cur !== want) { await ev((id) => document.querySelector(id).click(), id); await idle(); } };
  const COMBOS = [['today', false, false], ['types', true, false], ['rails', false, true], ['both', true, true]];
  for (const [ex, rooms] of JOBS) {
    await ev(() => window.__evo.setMode('stage')); await idle(); await page.click(`#examples button[data-id="${ex}"]`); await idle(); await idle();
    await page.waitForFunction(() => window.__evo.st.maqLM, null, { timeout: 120000 }); await idle(); await ev(() => window.__evo.redraw()); await idle();
    const all = await ev(() => window.__evo.st.maqLM.model.rooms.map((r) => ({ id: r.id, name: r.name })));
    for (const n of rooms) { const r = all.find((q) => q.name === n); await page.selectOption('#maqLamRoom', String(r.id)); await idle(); await ev(() => window.__evo.redraw()); await idle();
      for (const [k, t, rl] of COMBOS) { await sw('#t-maqTypeTint', t); await sw('#t-maqRails', rl); await ev(() => window.__evo.redraw()); await idle(); await page.mouse.move(2, 2); await idle();
        await page.locator('#stage figure:not([hidden]) canvas').first().screenshot({ path: path.join(RAW, `${ex}_${n}_${k}.png`) });
        meta[`${ex}_${n}_${k}`] = await ev(() => { const s = window.__evo.st.maqLMStats, M = window.EVO.s3.maqueta, e = window.__evo, E = window.EVO, S = e.S(), cv = document.querySelector('#stage canvas'), cam = E.makeCam(S, e.P, e.view(), cv.clientWidth, cv.clientHeight), t = {}, pl = M.plan(e.st.maqLM.model, cam, { w: cv.clientWidth, h: cv.clientHeight, tint: e.st.stage.maqTypeTint !== 'off', rails: e.st.stage.maqRails !== 'off' }).list;
          for (const q of pl) if (q.tag.k === 'cap') { const p = e.st.maqLM.model.pillars.find((u) => u.id === q.tag.i); t[p.tipo] = (t[p.tipo] || 0) + 1; }
          return { polys: s.polys, rails: s.rails === undefined ? 0 : s.rails, capsInView: t, w: cv.clientWidth, h: cv.clientHeight, ms: s.ms }; }); }
      await sw('#t-maqTypeTint', true); await sw('#t-maqRails', true); } }
  fs.writeFileSync(path.join(RAW, 'meta.json'), JSON.stringify(meta, null, 1)); console.log('raw shots in', RAW, 'errors', a.errs.length, a.errs.slice(0, 3)); await a.browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
