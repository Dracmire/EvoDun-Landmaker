/* STAGE 5 (mode 7), P5: the time of the depth pass of `proto_maqueta_5f_capas` in headless Chromium (software rasteriser, +-30 %), per room and K, g = 1: the milliseconds of the first frame at pose (1.5, 0) (the pass of the pose, `s5Stats.ms`)
   and the wall time from the click on the selector to the frame on the canvas (it includes the input and the prepare of the room). MEASURED, NOT ENFORCED.
     NODE_PATH=$(npm root -g) node tools/ui/measure_stage5_maqueta_depth.js */
const { open } = require('./common');
(async () => {
  const a = await open({ w: 1500, h: 900, modes: true }), page = a.page, ev = (f, x) => page.evaluate(f, x);
  await ev(() => window.__evo.setMode('stage5')); await a.idle();
  await page.click('#examples button[data-id="proto_maqueta_5f_capas"]'); await page.waitForFunction(() => window.__evo.st.s5Stats && window.__evo.st.s5Stats.capas, null, { timeout: 90000 }); await a.idle();
  await page.click('#t-s5Depth'); await page.waitForFunction(() => window.__evo.st.s5Stats && window.__evo.st.s5Stats.depth, null, { timeout: 180000 }); await a.idle();
  const box = await ev(() => { const r = document.querySelector('#stage figure:not([hidden]) canvas').getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });
  await page.mouse.move(box.x + box.w * 0.97, box.y + box.h * 0.5);
  const set = (id, v) => ev(([id, v]) => { const s = document.getElementById(id); s.value = String(v); s.dispatchEvent(new Event('change')); }, [id, v]);
  const rows = [];
  for (const room of [19, 20, 24, 11, 0, 17]) for (const K of [2, 3, 4]) {
    const t0 = Date.now(); await set('s5DepthRoom', room); await set('s5DepthK', K);
    await page.waitForFunction(([room, K]) => { const s = window.__evo.st.s5Stats; return s && s.depth && s.exact && s.depthRoom === room && s.K === K && s.pose[0] > 1; }, [room, K], { timeout: 180000 });
    const s = await ev(() => window.__evo.st.s5Stats); rows.push({ room, K, passMs: Math.round(s.ms), wallMs: Date.now() - t0, window: [s.w, s.h] }); console.log(JSON.stringify(rows[rows.length - 1]));
  }
  console.log('errors', a.errs.length); await a.browser.close();
})().catch((e) => { console.error(e); process.exit(2); });
