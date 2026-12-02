/* STAGE 5, V11: screenshots of the depth pass with the slider "Depth effect at the base" (the panel only): the common plane (rooms 27 > 20 > 17 > 6 > 5, the page's default since V8) at the base pose with the pass on and base 1 (V3-V10), 0.5 and 0.2;
   the sheet adds a x3 crop of a pillar-rich area so the gradient along the faces can be judged (the union is one scene: the room of the hero does not change the picture at the fit zoom). -> docs/crystallizers/07-stage5/shots/v11/ (the sheet: python3 tools/s5_basefx_sheet.py)
     NODE_PATH=$(npm root -g) node tools/ui/stage5_basefx_shots.js [outDir] */
const path = require('path'), fs = require('fs');
const { open } = require('./common');
const OUT = process.argv[2] || path.join(__dirname, '../../docs/crystallizers/07-stage5/shots/v11');
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const a = await open({ w: 1500, h: 900, modes: true, union: true, flow: true, pillars: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle();
  const goRoom = async (id) => { await ev((id) => { const e = window.__evo, S = e.S(), c = window.EVO.stage.roomCentre(S, id); e.st.stageIdx = e.st.stageRooms.indexOf(id); e.st.follow = true; e.st.hero = { x: S.ox + c.x, y: S.oy + c.y }; e.redraw(); }, id); await idle(); await idle(); };
  const waitFrame = async () => { for (let i = 0; i < 3000; i++) { const s = await ev(() => window.__evo.st.s5Stats); if (s && s.depth && s.pose.join() === '0,0') return; await page.waitForTimeout(30); } throw new Error('no frame'); };
  const shot = (name, clip) => page.locator('#stage figure:not([hidden])').screenshot({ path: path.join(OUT, name) });
  const setCheck = async (id, on) => { await page.evaluate(([id, on]) => { const i = document.querySelector(id); i.checked = on; i.dispatchEvent(new Event('change', { bubbles: true })); }, [id, on]); await idle(); };
  const setBase = async (v) => { await page.evaluate((v) => { const i = document.querySelector('#s-s5BaseFx'); i.value = String(v); i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); }, v); await idle(); await waitFrame(); };
  await ev(() => window.__evo.setMode('stage5')); await idle(); await idle();
  await page.mouse.move(5, 5); await setCheck('#t-s5Depth', true); await waitFrame();
  await goRoom(17); await waitFrame();
  for (const b of [1, 0.5, 0.2]) { await setBase(b); await shot(`union_base${String(b).replace('.', '')}.png`); }
  await setBase(1);
  console.log('shots in', OUT, 'errors', a.errs.length); await a.browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
