/* STAGE 5, V12: screenshots of the room tint (the panel only): the common plane (rooms 27 > 20 > 17 > 6 > 5, the page's default since V8) in Cam 9 with the tint off (V11), at the default strength 0.4,
   0.7 and 1, and the default tint with the depth pass on. -> docs/crystallizers/07-stage5/shots/v12/ (the sheet: python3 tools/s5_roomtint_sheet.py)
     NODE_PATH=$(npm root -g) node tools/ui/stage5_roomtint_shots.js [outDir] */
const path = require('path'), fs = require('fs');
const { open } = require('./common');
const OUT = process.argv[2] || path.join(__dirname, '../../docs/crystallizers/07-stage5/shots/v12');
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const a = await open({ w: 1500, h: 900, modes: true, union: true, flow: true, pillars: true, roomTint: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle();
  const waitFrame = async () => { for (let i = 0; i < 3000; i++) { const s = await ev(() => window.__evo.st.s5Stats); if (s && s.depth && s.pose.join() === '0,0') return; await page.waitForTimeout(30); } throw new Error('no frame'); };
  const shot = (name) => page.locator('#stage figure:not([hidden])').screenshot({ path: path.join(OUT, name) });
  const setCheck = async (id, on) => { await ev(([id, on]) => { const i = document.querySelector(id); i.checked = on; i.dispatchEvent(new Event('change', { bubbles: true })); }, [id, on]); await idle(); await idle(); };
  const setK = async (v) => { await ev((v) => { const i = document.querySelector('#s-s5RoomTintK'); i.value = String(v); i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); }, v); await idle(); await idle(); };
  await ev(() => window.__evo.setMode('stage5')); await idle(); await idle(); await idle();
  await page.mouse.move(5, 5);
  await setCheck('#t-s5RoomTint', false); await shot('union_off.png');
  await setCheck('#t-s5RoomTint', true);
  for (const k of [0.4, 0.7, 1]) { await setK(k); await shot(`union_k${String(k).replace('.', '')}.png`); }
  await setK(0.4); await setCheck('#t-s5Depth', true); await waitFrame(); await shot('union_k04_depth.png');
  console.log('shots in', OUT, 'errors', a.errs.length); await a.browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
