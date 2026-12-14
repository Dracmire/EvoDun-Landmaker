/* T_lambda sheets (go v2 1.6): for the rooms 17, 20, 27, 6, 5 of dac_stage, the SAME room and the SAME hero tile in three views, and the per-room difference of the checkbox OFF vs ON.
     2D      = Stage 3, Cam 5 (Top 80)
     2.5D    = Stage 5, example chain_27_20_17_6_5, Cam 9 (flat scene, no depth pass)
     HD-2D prototype = Stage 3, Cam 6 with the checkbox "HD-2D projection" ON (Box)
   The hero tile is the one Stage 5 leaves the hero on (the first tile of the route in the room); Stage 3 is told to put the hero on that tile. Raw panel shots -> tools/ui/out/lam/ (git-ignored); the sheets and the
   difference table -> docs/crystallizers/03-stage/shots/lam/ (the second argument).
     NODE_PATH=$(npm root -g) node tools/ui/lam_sheets.js [rawDir] [sheetDir]   (then python3 tools/ui/lam_sheets.py <rawDir> <sheetDir>) */
const path = require('path'), fs = require('fs');
const { open } = require('./common');
const RAW = process.argv[2] || path.join(__dirname, 'out/lam');
(async () => {
  fs.mkdirSync(RAW, { recursive: true });
  const a = await open({ w: 1500, h: 900, modes: true, orient: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle();
  const shot = async (name) => { await ev(() => window.__evo.draw()); await idle(); await page.mouse.move(2, 2); await idle(); await page.locator('#stage figure:not([hidden]) canvas').first().screenshot({ path: path.join(RAW, name) }); };
  const cam = async (id) => { await ev((id) => { const b = document.querySelector(`#presets button[data-id=${id}]`); if (b) b.click(); }, id); await idle(); await idle(); };
  const lam = async (want) => { const cur = await ev(() => document.querySelector('#t-stageLam').checked); if (cur !== want) { await ev(() => document.querySelector('#t-stageLam').click()); await idle(); await idle(); } };
  const rooms = [17, 20, 27, 6, 5], chain = [27, 20, 17, 6, 5], meta = {};
  // 1. Stage 5: the hero tile of each room and the 2.5D shot
  await ev(() => window.__evo.setMode('stage5')); await idle(); await idle(); await idle();
  const heroes = {};
  for (const r of rooms) {
    await page.click(`#s5chain button[data-k="${chain.indexOf(r)}"]`); await idle(); await idle();
    const on = await ev(() => { const c = document.querySelector('#t-s5Depth'); return c ? c.checked : null; }); if (on) { await ev(() => { const c = document.querySelector('#t-s5Depth'); c.checked = false; c.dispatchEvent(new Event('change', { bubbles: true })); }); await idle(); await idle(); }
    heroes[r] = await ev(() => ({ x: window.__evo.st.hero.x, y: window.__evo.st.hero.y, cam: window.__evo.st.preset, room: window.__evo.st.stageRooms[window.__evo.st.stageIdx] }));
    await shot(`room${r}_s5_cam9.png`);
  }
  // 2. Stage 3: the same tile, Cam 5 (2D), Cam 6 OFF and ON
  await ev(() => window.__evo.setMode('stage')); await idle(); await page.click('#examples button[data-id="dac_stage"]'); await idle(); await idle();
  for (const r of rooms) {
    for (let i = 0; i < 8; i++) { const cur = await ev(() => window.__evo.st.stageRooms[window.__evo.st.stageIdx]); if (cur === r) break; await page.click('#stageNext'); await idle(); }
    await ev((h) => { window.__evo.st.hero = { x: h.x, y: h.y }; window.__evo.redraw(); }, heroes[r]); await idle(); await idle();
    await cam('top'); await shot(`room${r}_s3_cam5.png`);
    await cam('stage'); await lam(false); await shot(`room${r}_s3_cam6_off.png`);
    // the same share as the ON state (0.097) with the checkbox OFF: isolates the projection from the zoom the checkbox also changes
    { const f0 = await ev(() => window.__evo.st.stage.heroFrac); await ev(() => { window.__evo.st.stage.heroFrac = 0.097; }); await shot(`room${r}_s3_cam6_off097.png`); await ev((f) => { window.__evo.st.stage.heroFrac = f; }, f0); }
    await lam(true); await shot(`room${r}_s3_cam6_on.png`);
    meta[r] = await ev(() => { const e = window.__evo, v = e.view(), rid = e.st.stageRooms[e.st.stageIdx], rec = e.S().orient.byId.get(e.st.orientId || rid); return { room: rid, role: rec && rec.dir, lam: v.lam, yaw: v.yaw, hero: e.st.hero, clamped: !!e.st.stageClamp }; });
    await lam(false);
  }
  fs.writeFileSync(path.join(RAW, 'meta.json'), JSON.stringify({ heroes, meta }, null, 1));
  console.log('raw shots in', RAW, 'errors', a.errs.length, a.errs.slice(0, 3)); await a.browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
