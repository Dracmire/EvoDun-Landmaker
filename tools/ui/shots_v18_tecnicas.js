/* STAGE 5 (mode 7), V18b: screenshots Box | A | B | C (Compare 2 x 2) of one room of the chain in Cam 3 and Cam 6.
     NODE_PATH=$(npm root -g) node tools/ui/shots_v18_tecnicas.js [--out dir] [--rooms 17,6] */
const { open } = require('./common'), fs = require('fs'), path = require('path');
const argv = process.argv.slice(2), arg = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : d; };
const OUT = path.resolve(arg('out', '/tmp/v18tech')), ROOMS = arg('rooms', '17,6').split(',').map(Number);
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const a = await open({ w: 1500, h: 900, modes: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle();
  await ev(() => window.__evo.setMode('stage5')); await idle(); await idle();
  const goRoom = async (id) => { await ev((id) => { const e = window.__evo, S = e.S(), c = window.EVO.stage.roomCentre(S, id); e.st.stageIdx = e.st.stageRooms.indexOf(id); e.st.follow = true; e.st.hero = { x: S.ox + c.x, y: S.oy + c.y }; e.redraw(); }, id); await idle(); await idle(); };
  for (const cam of ['oblique', 'stage']) {
    await page.click(`#presets button[data-id="${cam}"]`); await idle(); await idle();
    await page.click('#mode'); await idle(); await idle(); await idle();   // Compare
    for (const r of ROOMS) { await goRoom(r); await idle(); await page.locator('#stage').screenshot({ path: path.join(OUT, `room${r}_${cam}_box_A_B_C.png`) }); console.log('shot', r, cam); }
    await page.click('#mode'); await idle();   // back to single
  }
  await a.browser.close();
})();
