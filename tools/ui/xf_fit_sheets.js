/* STAGE 3 · T FIT BY ROOM sheets, first half (go stage3_ajuste_T_por_sala 4): raw shots of the maqueta (Cam 6, cavalier normalizer) for the 7 DQ3 rooms, three states each:
     off · fitted (T ON, the table of the example: xfByRoom[id].eff) · s1cam (T ON, sigma 1, tilt = the camera pitch: about Cam 6 itself; the sliders touched, the table bypassed)
   Raw shots -> tools/ui/out/xf_fit (git-ignored); tools/ui/xf_fit_sheets.py composes OUR sheets (committed) and, only with --judge <folder>, the judge | T off | T fitted sheets (third-party frames: ONLY into tools/ui/out/xf_fit).
     NODE_PATH=$(npm root -g) node tools/ui/xf_fit_sheets.js [rawDir] */
const path = require('path'), fs = require('fs');
const { open } = require('./common');
const RAW = process.argv[2] || path.join(__dirname, 'out/xf_fit/raw'), ROOMS = ['Y10', 'Y11', 'Y16', 'h24', 'X0', 'X3', 'X5'], EX = process.argv[3] || 'maqueta_5f_lectura';
(async () => {
  fs.mkdirSync(RAW, { recursive: true });
  const a = await open({ w: 1500, h: 900, modes: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle();
  const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
  const chk = async (id, want) => { const cur = await ev((id) => document.querySelector(id).checked, id); if (cur !== want) { await ev((id) => document.querySelector(id).click(), id); await idle(); } };
  const rng = async (id, v) => { await ev(({ id, v }) => { const e = document.querySelector(id); e.value = String(v); e.dispatchEvent(new Event('input')); e.dispatchEvent(new Event('change')); }, { id, v }); await idle(); };
  const grab = async (name) => { await ev(() => window.__evo.redraw()); await idle(); await ev(() => window.__evo.redraw()); await idle(); const u = await ev(() => document.querySelector('#stage canvas').toDataURL('image/png')); fs.writeFileSync(path.join(RAW, name), Buffer.from(u.split(',')[1], 'base64'));
    return ev(() => { const t = document.querySelector('#info').textContent, m = /T( \(effective\))?: .*?(?=, \d+ cells culled|$)/.exec(t); return m ? m[0] : 'T off'; }); };
  await ev(() => window.__evo.setMode('stage')); await idle(); await page.click(`#examples button[data-id="${EX}"]`); await page.waitForFunction(() => window.__evo.st.maqLM, null, { timeout: 120000 }); await idle();
  const rooms = await ev(() => window.__evo.st.maqLM.model.rooms.map((r) => ({ id: r.id, name: r.name }))), meta = { example: EX, rooms: {} };
  for (const n of ROOMS) { const r = rooms.find((q) => q.name === n); await page.selectOption('#maqLamRoom', String(r.id)); await idle(); meta.rooms[n] = {};
    await chk('#t-stageXf', false); meta.rooms[n].off = await grab(`${n}_off.png`);
    await chk('#t-stageXf', true); meta.rooms[n].fitted = await grab(`${n}_fitted.png`);              // the table (sliders untouched)
    await rng('#stageXfP', 1); await chk('#t-stageXfTiltAuto', true); meta.rooms[n].s1cam = await grab(`${n}_s1cam.png`);   // touched: the table is bypassed, sigma 1, tilt = camera
    await chk('#t-stageXf', false); }
  fs.writeFileSync(path.join(RAW, 'meta.json'), JSON.stringify(meta, null, 1)); console.log('raw shots in', RAW, 'errors', errs.length, errs.slice(0, 3)); await a.browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
