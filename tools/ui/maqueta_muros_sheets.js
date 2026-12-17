/* STAGE 3 · MAQUETA 5F (READING) sheets, go stage3_maqueta_muros_bajos (first half: the raw shots; the second half is tools/ui/maqueta_muros_sheets.py): for the rooms X3, Y10, Y11, h19, h20, h25 of the frozen maqueta (`maqueta_5f_lectura`), Cam 6 and Cam 7,
   the SAME room in two panels: OFF (the pixels of before) | ON (low interior walls at the defaults). Plus a close-up of a wall between floor 0 and floor 6 with its junction to a high wall (`close`). Only OUR renders (nothing of the judge's frames).
   Raw shots -> tools/ui/out/muros (git-ignored) with meta.json.   NODE_PATH=$(npm root -g) node tools/ui/maqueta_muros_sheets.js [rawDir] */
const path = require('path'), fs = require('fs');
const { open } = require('./common');
const RAW = process.argv[2] || path.join(__dirname, 'out/muros'), ROOMS = ['X3', 'Y10', 'Y11', 'h19', 'h20', 'h25'], CAMS = [['stage', 'cam6']];   // Cam 7 is not offered in the maqueta example and its painter fails on main too (`cam.pivot` is undefined for the oblique projection): Cam 6 only
const CLOSE = { cell: [72, 77], z: 6 };   // a wall of 2 cells between floor 0 (north) and floor 6 (south), joined to a high wall at its west end (cell 71)
(async () => {
  fs.mkdirSync(RAW, { recursive: true });
  const a = await open({ w: 1500, h: 900, modes: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle(), meta = {};
  const sw = async (want) => { const cur = await ev(() => document.querySelector('#t-maqLowWalls').checked); if (cur !== want) { await ev(() => document.querySelector('#t-maqLowWalls').click()); await idle(); } };
  await ev(() => window.__evo.setMode('stage')); await idle(); await page.click('#examples button[data-id="maqueta_5f_lectura"]'); await idle(); await idle();
  await page.waitForFunction(() => window.__evo.st.maqLM, null, { timeout: 120000 }); await idle(); await ev(() => window.__evo.redraw()); await idle();
  const all = await ev(() => window.__evo.st.maqLM.model.rooms.map((r) => ({ id: r.id, name: r.name })));
  for (const [cid, ctag] of CAMS) { await a.preset(cid); await idle();
    for (const n of ROOMS) { const r = all.find((q) => q.name === n); if (!r) { meta[`${n}_${ctag}`] = 'no room'; continue; } await page.selectOption('#maqLamRoom', String(r.id)); await idle(); await ev(() => window.__evo.redraw()); await idle();
      for (const [k, on] of [['off', false], ['on', true]]) { await sw(on); await ev(() => window.__evo.redraw()); await idle(); await page.mouse.move(2, 2); await idle();
        await page.locator('#stage figure:not([hidden]) canvas').first().screenshot({ path: path.join(RAW, `${n}_${ctag}_${k}.png`) });
        meta[`${n}_${ctag}_${k}`] = await ev(() => { const s = window.__evo.st.maqLMStats; return { polys: s.polys, low: s.low || null, ms: s.ms }; }); }
      await sw(true); } }

  { // the close-up: the room whose window holds the cell, OFF and ON, with the screen position of the cell (the python half crops and enlarges)
    const [cx, cy] = CLOSE.cell; const rid = await ev(([cx, cy]) => { const rs = window.__evo.st.maqLM.model.rooms; let b = null, bd = 1e9; for (const r of rs) { const d = Math.hypot(r.cx - cx, r.cy - cy); if (d < bd) { bd = d; b = r; } } return b.id; }, [cx, cy]);
    await page.selectOption('#maqLamRoom', String(rid)); await idle(); await ev(() => window.__evo.redraw()); await idle();
    for (const [k, on] of [['off', false], ['on', true]]) { await sw(on); await ev(() => window.__evo.redraw()); await idle(); await page.mouse.move(2, 2); await idle();
      await page.locator('#stage figure:not([hidden]) canvas').first().screenshot({ path: path.join(RAW, `close_${k}.png`) }); }
    meta.close = await ev(([cx, cy, z]) => { const e = window.__evo, E = window.EVO, S = e.S(), cv = document.querySelector('#stage canvas'), cam = E.makeCam(S, e.P, e.view(), cv.clientWidth, cv.clientHeight);
      return { room: e.st.maqLM.model.rooms.find((r) => Math.hypot(r.cx - cx, r.cy - cy) < 1e9).name, at: cam.p(cx + 0.5, cy + 1, z), w: cv.clientWidth, h: cv.clientHeight, sc: cam.sc }; }, [cx, cy, CLOSE.z]);
    await sw(true); }
  fs.writeFileSync(path.join(RAW, 'meta.json'), JSON.stringify(meta, null, 1)); console.log('raw shots in', RAW, 'errors', a.errs.length, a.errs.slice(0, 3)); await a.browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
