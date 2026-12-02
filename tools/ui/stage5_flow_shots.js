/* STAGE 5, V9 "FLOW": screenshots of the flow marks. The union of the five rooms in Cam 9 with the marks (flat and with the depth pass), the same view with the switch off, the chain strip with and without the tags,
   and one room at game scale (zoomed in on the hero) so the door marks can be read. -> docs/crystallizers/07-stage5/shots/v9/
     NODE_PATH=$(npm root -g) node tools/ui/stage5_flow_shots.js [outDir] */
const path = require('path'), fs = require('fs');
const { open } = require('./common');
const OUT = process.argv[2] || path.join(__dirname, '../../docs/crystallizers/07-stage5/shots/v9');
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const a = await open({ w: 1500, h: 900, modes: true, union: true, flow: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle();
  const shot = (name) => page.locator('#stage figure:not([hidden])').screenshot({ path: path.join(OUT, name) });
  const sw = async (id, on) => { await ev(([id, on]) => { const i = document.querySelector(id); i.checked = on; i.dispatchEvent(new Event('change', { bubbles: true })); }, [id, on]); await idle(); await idle(); };
  const waitFrame = async () => { for (let i = 0; i < 6000; i++) { const s = await ev(() => window.__evo.st.s5Stats); if (s && s.depth) return; await page.waitForTimeout(30); } throw new Error('no depth frame'); };
  await ev(() => window.__evo.setMode('stage5')); await idle(); await idle(); await idle(); await page.mouse.move(2, 2); await idle();
  await shot('union_flow_on.png'); await page.locator('#s5chain').screenshot({ path: path.join(OUT, 'strip_on.png') });
  await page.screenshot({ path: path.join(OUT, 'page_flow_on.png') });
  await sw('#t-s5Flow', false); await shot('union_flow_off.png'); await page.locator('#s5chain').screenshot({ path: path.join(OUT, 'strip_off.png') }); await sw('#t-s5Flow', true);
  // game scale: zoom the view in on the hero of each room of the chain (the view follows the hero)
  for (const [k, id] of [[0, 27], [1, 20], [2, 17], [3, 6]]) {
    await page.click(`#s5chain button[data-k="${k}"]`); await idle(); await idle();
    await ev(() => { const v = window.__evo.st.s5v || (window.__evo.st.s5v = { zoom: 1, panX: 0, panY: 0 }); v.zoom = 3; v.moved = false; window.__evo.redraw(); }); await idle(); await idle(); await page.mouse.move(2, 2); await idle(); await shot(`room${id}_zoom.png`);
  }
  await ev(() => { window.__evo.st.s5v = null; window.__evo.redraw(); }); await idle(); await idle();
  await sw('#t-s5Depth', true); const bb = await page.locator('#stage figure:not([hidden]) canvas').boundingBox(); await page.mouse.move(bb.x + bb.width * 0.5, bb.y + bb.height * 0.8); await waitFrame(); await shot('union_flow_depth.png'); await sw('#t-s5Depth', false);
  console.log('shots in', OUT, 'errors', a.errs.length, a.errs.slice(0, 2)); await a.browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
