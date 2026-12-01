/* STAGE 5, V3: screenshots of the depth pass in Cam 9 (the panel only, plus the whole page once): for each room of the chain 27 > 20 > 17 > 6 > 5 the flat scene (V2), the base pose and the poses left / up with the pass on,
   and the halo of room 17 at 0, 0.4 and 1 on the left pose (where the parallax uncovers the holes). -> docs/crystallizers/07-stage5/shots/v3/
     NODE_PATH=$(npm root -g) node tools/ui/stage5_depth_shots.js [outDir] */
const path = require('path'), fs = require('fs');
const { open } = require('./common');
const OUT = process.argv[2] || path.join(__dirname, '../../docs/crystallizers/07-stage5/shots/v3');
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const a = await open({ w: 1500, h: 900, modes: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle();
  const goRoom = async (id) => { await ev((id) => { const e = window.__evo, S = e.S(), c = window.EVO.stage.roomCentre(S, id); e.st.stageIdx = e.st.stageRooms.indexOf(id); e.st.follow = true; e.st.hero = { x: S.ox + c.x, y: S.oy + c.y }; e.redraw(); }, id); await idle(); await idle(); };
  const waitFrame = async (pose) => { for (let i = 0; i < 3000; i++) { const s = await ev(() => window.__evo.st.s5Stats); if (s && s.depth && s.pose.join() === pose.join()) return; await page.waitForTimeout(30); } throw new Error('no frame ' + pose); };
  const shot = (name) => page.locator('#stage figure:not([hidden])').screenshot({ path: path.join(OUT, name) });
  const at = async (fx, fy) => { const bb = await page.locator('#stage figure:not([hidden]) canvas').boundingBox(); await page.mouse.move(bb.x + bb.width * fx, bb.y + bb.height * fy); await idle(); };
  const depth = async (on) => { await page.evaluate((on) => { const i = document.querySelector('#t-s5Depth'); i.checked = on; i.dispatchEvent(new Event('change', { bubbles: true })); }, on); await idle(); };
  const halo = async (v) => { await page.evaluate((v) => { const i = document.querySelector('#s-s5Light'); i.value = String(v); i.dispatchEvent(new Event('change', { bubbles: true })); }, v); await idle(); };
  await ev(() => window.__evo.setMode('stage5')); await idle(); await idle();
  for (const id of [27, 20, 17, 6, 5]) {
    await goRoom(id); await depth(false); await shot(`room${id}_flat.png`);
    await depth(true); await at(0.5, 0.8); await waitFrame([0, 0]); await shot(`room${id}_base.png`);
    await at(0.1, 0.8); await waitFrame([-1, 0]); await shot(`room${id}_left.png`);
    await at(0.5, 0.1); await waitFrame([0, -1]); await shot(`room${id}_up.png`);
    await at(0.5, 0.8); await waitFrame([0, 0]);
  }
  await goRoom(17); await at(0.1, 0.8); await waitFrame([-1, 0]);
  for (const h of [0, 1]) { await halo(h); await waitFrame([-1, 0]); await shot(`room17_left_halo${h}.png`); }
  await halo(0.4); await waitFrame([-1, 0]); await page.screenshot({ path: path.join(OUT, 'page_room17_left.png') });
  console.log('shots in', OUT, 'errors', a.errs.length); await a.browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
