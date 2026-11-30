/* STAGE 5, PR 1b (the control cleanup): screenshots of the PANEL of mode 7 "Stage 5" to look at, and the same panel of mode 3 for comparison.
   Four shots of mode 7: at entry (folds closed, first screen 1500x900), with the terrain and advanced folds open on a tall page (every offered control on one image), the next room of the chain, and Cam 7. One of mode 3 (tall, folds closed) for what mode 7 no longer offers.
   Also prints the visible controls (ids of the controls table that have a client rect) so the list in docs/crystallizers/07-stage5/README.md 1.1 can be checked against the page.
   Output: <outDir>/pr1b_<name>.png
     NODE_PATH=$(npm root -g) node tools/ui/stage5_pr1b_shots.js <outDir> */
const fs = require('fs'), path = require('path');
const { open } = require('./common');
(async () => {
  const out = process.argv[2]; if (!out) { console.error('usage: stage5_pr1b_shots.js <outDir>'); process.exit(2); }
  fs.mkdirSync(out, { recursive: true });
  const a = await open({ w: 1500, h: 900, modes: true, orient: true }), page = a.page, ev = (f, x) => page.evaluate(f, x);
  const shot = async (name) => { await a.idle(); await page.waitForTimeout(300); await a.idle(); await page.screenshot({ path: path.join(out, `pr1b_${name}.png`) }); console.log(name, (await ev(() => document.querySelector('#info').innerText)).split('\n')[0].slice(0, 120)); };
  const visibleIds = () => ev(() => window.EVO.controls.TABLE.filter((en) => [...document.querySelectorAll(en.dom)].some((el) => el.getClientRects().length > 0)).map((en) => en.id));
  const openFolds = async () => { await ev(() => { for (const b of document.querySelectorAll('.advtoggle')) if (b.getClientRects().length > 0 && !/Hide/i.test(b.textContent)) b.click(); }); await page.waitForTimeout(200); };
  const toRoom = async (id) => { await ev((id) => { const e = window.__evo, c = window.EVO.stage.roomCentre(e.S(), id); e.st.follow = true; e.st.hero = { x: e.S().ox + c.x, y: e.S().oy + c.y }; e.redraw(); }, id); };
  await ev(() => window.__evo.setMode('stage5')); await a.idle(); await a.idle();
  await shot('mode7_entry_folded');
  console.log('visible at entry:', (await visibleIds()).join(' '));
  await page.setViewportSize({ width: 1500, height: 2100 }); await openFolds(); await a.idle();
  await shot('mode7_panel_all_open');
  console.log('visible with every fold open:', (await visibleIds()).join(' '));
  await page.setViewportSize({ width: 1500, height: 900 });
  await toRoom(17); await shot('mode7_room17_cam6');
  await ev(() => document.querySelector('#presets button[data-id="classic"], [data-id="classic"]').click()); await a.idle();
  await toRoom(20); await shot('mode7_room20_cam7');
  await ev(() => window.__evo.setMode('stage')); await a.idle(); await a.idle();
  await page.setViewportSize({ width: 1500, height: 2100 }); await openFolds(); await a.idle();
  await shot('mode3_panel_all_open_for_comparison');
  console.log('visible in mode 3 with every fold open:', (await visibleIds()).join(' '));
  console.log('errors:', a.errs.length, a.errs.slice(0, 3));
  await a.browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
