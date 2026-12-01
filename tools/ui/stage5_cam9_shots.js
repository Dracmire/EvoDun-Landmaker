/* STAGE 5, V2: screenshots of Cam 9 (the flat 2.5D scene of the hero's room) for the five rooms of the chain 27 > 20 > 17 > 6 > 5, plus the whole page at Cam 9 and the same room at Cam 6 (terrain) for comparison.
   -> docs/crystallizers/07-stage5/shots/v2/   NODE_PATH=$(npm root -g) node tools/ui/stage5_cam9_shots.js [outDir] */
const path = require('path'), fs = require('fs');
const { open } = require('./common');
const OUT = process.argv[2] || path.join(__dirname, '../../docs/crystallizers/07-stage5/shots/v2');
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const a = await open({ w: 1500, h: 900, modes: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle();
  const goRoom = async (id) => { await ev((id) => { const e = window.__evo, S = e.S(), c = window.EVO.stage.roomCentre(S, id); e.st.stageIdx = e.st.stageRooms.indexOf(id); e.st.follow = true; e.st.hero = { x: S.ox + c.x, y: S.oy + c.y }; e.redraw(); }, id); await idle(); await idle(); };
  await ev(() => window.__evo.setMode('stage5')); await idle(); await idle();
  for (const id of [27, 20, 17, 6, 5]) { await goRoom(id); await page.locator('#stage figure:not([hidden])').screenshot({ path: path.join(OUT, `cam9_room${id}.png`) }); }
  await goRoom(17); await page.screenshot({ path: path.join(OUT, 'cam9_page_room17.png') });
  await page.click('#presets button[data-id="stage"]'); await idle(); await idle(); await page.screenshot({ path: path.join(OUT, 'cam6_page_room17.png') });
  console.log('shots in', OUT, 'errors', a.errs.length); await a.browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
