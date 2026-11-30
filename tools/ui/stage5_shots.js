/* STAGE 5, PR 1 (the shell): screenshots of mode 7 "Stage 5" to look at: the panel at entry (the chain example, Cam 6, the controls the mode keeps), the next room of the chain, and the same chain with Cam 7 (the camera closest to the planned 2.5D one) and mode 3 for comparison.
   The whole page is shot (the info line, with the Stage readout first, is in it). Output: <outDir>/pr1_<name>.png
     NODE_PATH=$(npm root -g) node tools/ui/stage5_shots.js <outDir> */
const fs = require('fs'), path = require('path');
const { open } = require('./common');
(async () => {
  const out = process.argv[2]; if (!out) { console.error('usage: stage5_shots.js <outDir>'); process.exit(2); }
  fs.mkdirSync(out, { recursive: true });
  const a = await open({ w: 1500, h: 900, modes: true, orient: true }), page = a.page, ev = (f, x) => page.evaluate(f, x);
  const shot = async (name) => { await a.idle(); await page.waitForTimeout(300); await a.idle(); await page.screenshot({ path: path.join(out, `pr1_${name}.png`) }); console.log(name, (await ev(() => document.querySelector('#info').innerText)).split('\n')[0].slice(0, 230)); };
  const toRoom = async (id) => { await ev((id) => { const e = window.__evo, c = window.EVO.stage.roomCentre(e.S(), id); e.st.follow = true; e.st.hero = { x: e.S().ox + c.x, y: e.S().oy + c.y }; e.redraw(); }, id); };
  await ev(() => window.__evo.setMode('stage5')); await a.idle(); await a.idle();
  await shot('mode7_entry_chain_room27');
  await toRoom(17); await shot('mode7_room17_cam6');
  await ev(() => document.querySelector('#presets button[data-id="classic"], [data-id="classic"]').click()); await a.idle();
  await toRoom(20); await shot('mode7_room20_cam7');
  await ev(() => window.__evo.setMode('stage')); await a.idle(); await a.idle();
  await shot('mode3_entry_for_comparison');
  console.log('errors:', a.errs.length, a.errs.slice(0, 3));
  await a.browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
