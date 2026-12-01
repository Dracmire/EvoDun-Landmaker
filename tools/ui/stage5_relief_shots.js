/* STAGE 5, V6 "RELIEF": before / after shots of the Cam 9 panel (Relief off = the scene of the mock of V2-V5, Relief on = the page's default). For rooms 17 (the stair the user flagged), 6 and 20:
   the flat scene and the depth pass at the left pose, with the relief off and on (on: the wide pose at the far left, x = -1.5). -> docs/crystallizers/07-stage5/shots/v6/ (the montage with `tools/s5_relief_sheet.py`)
     NODE_PATH=$(npm root -g) node tools/ui/stage5_relief_shots.js [outDir] */
const path = require('path'), fs = require('fs');
const { open } = require('./common');
const OUT = process.argv[2] || path.join(__dirname, '../../docs/crystallizers/07-stage5/shots/v6');
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const a = await open({ w: 1500, h: 900, modes: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle();
  const goRoom = async (id) => { await ev((id) => { const e = window.__evo, S = e.S(), c = window.EVO.stage.roomCentre(S, id); e.st.stageIdx = e.st.stageRooms.indexOf(id); e.st.follow = true; e.st.hero = { x: S.ox + c.x, y: S.oy + c.y }; e.redraw(); }, id); await idle(); await idle(); };
  const waitExact = async (pose) => { for (let i = 0; i < 4000; i++) { const s = await ev(() => window.__evo.st.s5Stats); if (s && s.depth && s.exact && s.pose.join() === pose.join()) return; await page.waitForTimeout(30); } throw new Error('no exact frame ' + pose); };
  const shot = (name) => page.locator('#stage figure:not([hidden])').screenshot({ path: path.join(OUT, name) });
  const at = async (fx, fy) => { const bb = await page.locator('#stage figure:not([hidden]) canvas').boundingBox(); await page.mouse.move(bb.x + bb.width * fx, bb.y + bb.height * fy); await idle(); };
  const sw = async (id, on) => { await page.evaluate(([id, on]) => { const i = document.querySelector(id); i.checked = on; i.dispatchEvent(new Event('change', { bubbles: true })); }, [id, on]); await idle(); };
  await ev(() => window.__evo.setMode('stage5')); await idle(); await idle();
  for (const id of [17, 6, 20]) {
    await goRoom(id);
    for (const rel of [false, true]) {
      const tag = rel ? 'on' : 'off', far = rel ? [-1.5, 0] : [-1, 0];
      await sw('#t-s5Relief', rel); await sw('#t-s5Depth', false); await shot(`room${id}_${tag}_flat.png`);
      await sw('#t-s5Depth', true); await at(0.5, 0.5); await waitExact([0, 0]); await shot(`room${id}_${tag}_base.png`);
      await at(0.02, 0.5); await waitExact(far); await shot(`room${id}_${tag}_far.png`);
      await at(0.5, 0.5); await waitExact([0, 0]);
    }
    await sw('#t-s5Depth', false); await sw('#t-s5Relief', true);
  }
  console.log('shots in', OUT, 'errors', a.errs.length); await a.browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
