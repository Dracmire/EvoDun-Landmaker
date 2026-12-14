/* STAGE 3 · lambda OFFSET sheets (go stage3_lam_offset): for the rooms Y10, Y11, Y16, h24, X0, X3, X5 the SAME room and the SAME hero in four panels, the camera limit OFF (hero centred):
     1 Cam 6 (checkbox OFF) | 2 checkbox ON, offset 0 | 3 offset +0.5 | 4 offset -0.5     (maqueta_5f_lectura)
   Also the share of VOID (the background gradient of the panel, +-3 levels per channel) of EVERY room with the camera limit OFF and ON, checkbox OFF (Cam 6) and ON (offset 0).
   Raw shots + meta.json -> tools/ui/out/lamoff (git-ignored); sheets: python3 tools/ui/lam_offset_sheets.py <rawDir> <sheetDir>
     NODE_PATH=$(npm root -g) node tools/ui/lam_offset_sheets.js [rawDir] */
const path = require('path'), fs = require('fs');
const { open } = require('./common');
const RAW = process.argv[2] || path.join(__dirname, 'out/lamoff'), ROOMS = ['Y10', 'Y11', 'Y16', 'h24', 'X0', 'X3', 'X5'];
(async () => {
  fs.mkdirSync(RAW, { recursive: true });
  const a = await open({ w: 1500, h: 900, modes: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle();
  await ev(() => window.__evo.setMode('stage')); await idle(); await page.click('#examples button[data-id="maqueta_5f_lectura"]');
  await page.waitForFunction(() => window.__evo.st.maqLM, null, { timeout: 120000 }); await idle(); await ev(() => window.__evo.redraw()); await idle();
  const rooms = await ev(() => window.__evo.st.maqLM.model.rooms.map((r) => ({ id: r.id, name: r.name, lam: r.lam, z: r.z, hero: r.hero, n: r.n })));
  const lam = async (want) => { const cur = await ev(() => document.querySelector('#t-stageLam').checked); if (cur !== want) { await ev(() => document.querySelector('#t-stageLam').click()); await idle(); } await ev(() => window.__evo.redraw()); await idle(); };
  const clamp = async (want) => { const cur = await ev(() => document.querySelector('#t-maqLamClamp').checked); if (cur !== want) { await ev(() => document.querySelector('#t-maqLamClamp').click()); await idle(); } await ev(() => window.__evo.redraw()); await idle(); };
  const off = async (v) => { await ev((v) => { const s = document.querySelector('#stageLamOffset'); s.value = String(v); s.dispatchEvent(new Event('change', { bubbles: true })); }, v); await idle(); await ev(() => window.__evo.redraw()); await idle(); };
  const go = async (id) => { await page.selectOption('#maqLamRoom', String(id)); await idle(); await ev(() => window.__evo.redraw()); await idle(); };
  const shot = async (name) => { await ev(() => window.__evo.redraw()); await idle(); await page.mouse.move(2, 2); await idle(); await page.locator('#stage figure:not([hidden]) canvas').first().screenshot({ path: path.join(RAW, name) }); };
  const st = () => ev(() => { const e = window.__evo, cv = document.querySelector('#stage canvas'), h = e.O.hero; return { w: cv.clientWidth, h: cv.clientHeight, centre: h.stats.centre, lam: e.view().lam, clamped: !!e.st.stageClamp }; });
  const voidPct = () => ev(() => { const cv = document.querySelector('#stage canvas'), g = cv.getContext('2d'), w = cv.width, h = cv.height, d = g.getImageData(0, 0, w, h).data; let n = 0; // the background gradient #2a2540 -> #171424 over the canvas height
    for (let y = 0; y < h; y++) { const t = y / h, r = 42 + (23 - 42) * t, gg = 37 + (20 - 37) * t, b = 64 + (36 - 64) * t; for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (Math.abs(d[i] - r) <= 3 && Math.abs(d[i + 1] - gg) <= 3 && Math.abs(d[i + 2] - b) <= 3) n++; } } return +(100 * n / (w * h)).toFixed(2); });
  const meta = { rooms: {}, void: {} };
  // the void of the 20 rooms: limit OFF / ON x checkbox OFF / ON (offset 0)
  for (const lim of [false, true]) { await clamp(lim); for (const l of [false, true]) { await lam(l); for (const r of rooms) { await go(r.id); const k = r.name; (meta.void[k] = meta.void[k] || {})[`limit${lim ? 'ON' : 'OFF'}_${l ? 'lam' : 'cam6'}`] = await voidPct(); (meta.void[k] = meta.void[k] || {})[`centrePx_limit${lim ? 'ON' : 'OFF'}`] = await ev(() => { const e = window.__evo, h = e.O.hero, cv = document.querySelector('#stage canvas'); return +Math.hypot(h.stats.centre[0] - cv.clientWidth / 2, h.stats.centre[1] - (e.st.persH || cv.clientHeight) / 2).toFixed(1); }); } } }
  // the four panels, limit OFF
  await clamp(false); await lam(false);
  for (const n of ROOMS) { const r = rooms.find((q) => q.name === n); await go(r.id); const m = { id: r.id, lam: r.lam, hero: r.hero, floor: r.z, walkable: r.n, panels: {} };
    await lam(false); await off(0); await shot(`${n}_p1_cam6.png`); m.panels.cam6 = await st();
    await lam(true); await off(0); await shot(`${n}_p2_off0.png`); m.panels.off0 = await st();
    await off(0.5); await shot(`${n}_p3_p05.png`); m.panels.p05 = await st();
    await off(-0.5); await shot(`${n}_p4_m05.png`); m.panels.m05 = await st(); await off(0); await lam(false); meta.rooms[n] = m; }
  fs.writeFileSync(path.join(RAW, 'meta.json'), JSON.stringify(meta, null, 1));
  console.log('raw shots in', RAW, 'errors', a.errs.length, a.errs.slice(0, 3)); await a.browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
