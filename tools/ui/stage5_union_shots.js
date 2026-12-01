/* STAGE 5, V8 "COMMON PLANE": the page at Cam 9 with the rooms of the window as ONE scene (flat and with the depth pass), the same window with the switch off (room 17 alone), and the view zoomed in following the hero in two rooms.
   -> docs/crystallizers/07-stage5/shots/v8/   NODE_PATH=$(npm root -g) node tools/ui/stage5_union_shots.js [outDir] */
const path = require('path'), fs = require('fs');
const { open } = require('./common');
const OUT = process.argv[2] || path.join(__dirname, '../../docs/crystallizers/07-stage5/shots/v8');
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const a = await open({ w: 1500, h: 900, modes: true, union: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle();
  const fig = () => page.locator('#stage figure:not([hidden])');
  const setCheck = async (id, v) => { await ev(([id, v]) => { const i = document.querySelector(id); i.checked = v; i.dispatchEvent(new Event('change', { bubbles: true })); }, [id, v]); await idle(); await idle(); };
  await ev(() => window.__evo.setMode('stage5')); await idle(); await idle(); await idle();
  await page.screenshot({ path: path.join(OUT, 'union_page_flat.png') }); await fig().screenshot({ path: path.join(OUT, 'union_flat.png') });
  await setCheck('#t-s5Depth', true); await fig().screenshot({ path: path.join(OUT, 'union_depth.png') }); await setCheck('#t-s5Depth', false);
  await setCheck('#t-s5Union', false); await ev(() => { const e = window.__evo, S = e.S(), c = window.EVO.stage.roomCentre(S, 17); e.st.stageIdx = e.st.stageRooms.indexOf(17); e.st.follow = true; e.st.hero = { x: S.ox + c.x, y: S.oy + c.y }; e.redraw(); }); await idle(); await idle();
  await fig().screenshot({ path: path.join(OUT, 'room17_alone.png') }); await setCheck('#t-s5Union', true);
  const b = await page.locator('#stage figure:not([hidden]) canvas').boundingBox(); await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); for (let k = 0; k < 8; k++) { await page.mouse.wheel(0, -100); await idle(); } await idle();
  for (const k of [0, 3]) { await page.click(`#s5chain button[data-k="${k}"]`); await idle(); await idle(); await fig().screenshot({ path: path.join(OUT, `union_follow_room${[27, 20, 17, 6, 5][k]}.png`) }); }
  console.log('shots in', OUT, 'errors', a.errs.length); await a.browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
