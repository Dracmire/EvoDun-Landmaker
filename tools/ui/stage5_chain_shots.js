/* STAGE 5, V4: screenshots of the chain in Cam 9: for each room of the chain 27 > 20 > 17 > 6 > 5 the flat scene with the route and the hero (the hero on the first tile of the route in the room, the way a chip click leaves it) and the base pose of the depth pass;
   room 17 with the guide off, the chain strip, the whole page in Cam 9 and in Cam 3 (the strip in another camera), and room 17 on the left pose after a click on a tile. -> docs/crystallizers/07-stage5/shots/v4/
     NODE_PATH=$(npm root -g) node tools/ui/stage5_chain_shots.js [outDir] */
const path = require('path'), fs = require('fs');
const { open } = require('./common');
const OUT = process.argv[2] || path.join(__dirname, '../../docs/crystallizers/07-stage5/shots/v4');
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const a = await open({ w: 1500, h: 900, modes: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle();
  const go = async (k) => { await page.click(`#s5chain button[data-k="${k}"]`); await idle(); await idle(); };
  const waitFrame = async (pose) => { for (let i = 0; i < 3000; i++) { const s = await ev(() => window.__evo.st.s5Stats); if (s && s.depth && s.pose.join() === pose.join()) return; await page.waitForTimeout(30); } throw new Error('no frame ' + pose); };
  const shot = (name) => page.locator('#stage figure:not([hidden])').screenshot({ path: path.join(OUT, name) });
  const at = async (fx, fy) => { const bb = await page.locator('#stage figure:not([hidden]) canvas').boundingBox(); await page.mouse.move(bb.x + bb.width * fx, bb.y + bb.height * fy); await idle(); };
  const sw = async (id, on) => { await page.evaluate(([id, on]) => { const i = document.querySelector(id); i.checked = on; i.dispatchEvent(new Event('change', { bubbles: true })); }, [id, on]); await idle(); await idle(); };
  await ev(() => window.__evo.setMode('stage5')); await idle(); await idle(); await idle();
  const rooms = [27, 20, 17, 6, 5];
  for (let k = 0; k < rooms.length; k++) {
    await go(k); await page.mouse.move(2, 2); await idle(); await shot(`room${rooms[k]}_flat.png`);
    await sw('#t-s5Depth', true); await at(0.5, 0.8); await waitFrame([0, 0]); await shot(`room${rooms[k]}_depth_base.png`); await sw('#t-s5Depth', false);
  }
  await go(2); await page.mouse.move(2, 2); await idle();
  await sw('#t-s5Guide', false); await shot('room17_guide_off.png'); await sw('#t-s5Guide', true);
  await page.locator('#s5chain').screenshot({ path: path.join(OUT, 'strip.png') });
  await page.screenshot({ path: path.join(OUT, 'page_room17.png') });
  // a click on a tile under the depth pass: the first pose (left, right, top third) that has visible tiles whose pixel the parallax moves; the tile with the largest shift
  await sw('#t-s5Depth', true);
  for (const [key, fx, fy] of [['-1,0', 0.1, 0.8], ['1,0', 0.9, 0.8], ['0,-1', 0.5, 0.1]]) {
    await at(fx, fy); await waitFrame(key.split(',').map(Number));
    const spot = await ev((key) => { const e = window.__evo, sc = e.scene25Get(e.s5Room()), g = e.s5Geo(), PNT = window.EVO.s5.paint, { face, tid, area, Wp, Hp } = sc.paint, cnt = new Int32Array(sc.Wc * sc.Hc); for (let p = 0; p < Wp * Hp; p++) if (face[p] === 1) cnt[tid[p]]++;
      const cv = document.querySelector('#stage figure:not([hidden]) canvas'), W = cv.clientWidth, H = cv.clientHeight; let best = null;
      for (let i = 0; i < sc.walk.length; i++) { if (!(sc.walk[i] && area[i] > 0 && cnt[i] / area[i] >= 0.9)) continue; const cx = i % sc.Wc, cy = (i / sc.Wc) | 0, b = PNT.tilePx(sc, cx, cy), d = g.shift(b[0], b[1]), sx = g.x + (b[0] + d[0] - g.org[0]) * g.s, sy = g.y + (b[1] + d[1] - g.org[1]) * g.s;
        if (window.EVO.s5.depthview.poseOf(2 * sx / W - 1, 2 * sy / H - 1).join() === key && Math.hypot(d[0], d[1]) >= 1 && (!best || Math.hypot(d[0], d[1]) > best.m)) best = { screen: [sx, sy], m: Math.hypot(d[0], d[1]) }; }
      return best; }, key);
    if (!spot) continue;
    const bb = await page.locator('#stage figure:not([hidden]) canvas').boundingBox(); await page.mouse.move(bb.x + spot.screen[0], bb.y + spot.screen[1]); await idle(); await idle(); await page.mouse.click(bb.x + spot.screen[0], bb.y + spot.screen[1]); await idle(); await idle(); await waitFrame(key.split(',').map(Number)); await shot('room17_depth_after_click.png'); console.log('click shot at pose', key, 'shift', spot.m.toFixed(1), 'px'); break;
  }
  await sw('#t-s5Depth', false);
  await page.click('#presets button[data-id="oblique"]'); await idle(); await idle(); await page.screenshot({ path: path.join(OUT, 'page_cam3.png') });
  console.log('shots in', OUT, 'errors', a.errs.length); await a.browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
