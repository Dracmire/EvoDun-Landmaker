/* STAGE 3 · MAQUETA 5F (READING) sheets (go stage3_maqueta_lam, 1.7): for the rooms Y10, Y11, Y16, h24, X0, X3, X5 the SAME room in three panels:
     2.5D    = Stage 5, example proto_maqueta_5f, Cam 9 (the flat scene of the maqueta), framed on the hero's cell at the scale of the Stage 3 panel (1 cell = the same px)
     OFF     = Stage 3, example maqueta_5f_lectura, Cam 6, checkbox "HD-2D projection" OFF
     ON      = Stage 3, the same, checkbox ON (T_lambda, the lambda of the room's initial)
   Raw panel shots -> tools/ui/out/mlam (git-ignored) with meta.json; the sheets and the OFF / ON difference table -> docs/crystallizers/03-stage/shots/lam_maqueta/ (python3 tools/ui/maqueta_lam_sheets.py <rawDir> <sheetDir>).
     NODE_PATH=$(npm root -g) node tools/ui/maqueta_lam_sheets.js [rawDir] */
const path = require('path'), fs = require('fs');
const { open } = require('./common');
const RAW = process.argv[2] || path.join(__dirname, 'out/mlam'), ROOMS = ['Y10', 'Y11', 'Y16', 'h24', 'X0', 'X3', 'X5'];
(async () => {
  fs.mkdirSync(RAW, { recursive: true });
  const a = await open({ w: 1500, h: 900, modes: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle();
  const shot = async (name) => { await ev(() => window.__evo.redraw()); await idle(); await page.mouse.move(2, 2); await idle(); await page.locator('#stage figure:not([hidden]) canvas').first().screenshot({ path: path.join(RAW, name) }); };
  const meta = {};
  // 1. Stage 3: the rooms, OFF and ON
  await ev(() => window.__evo.setMode('stage')); await idle(); await page.click('#examples button[data-id="maqueta_5f_lectura"]');
  await page.waitForFunction(() => window.__evo.st.maqLM, null, { timeout: 120000 }); await idle(); await ev(() => window.__evo.redraw()); await idle();
  const rooms = await ev(() => window.__evo.st.maqLM.model.rooms.map((r) => ({ id: r.id, name: r.name, cell: r.cell, lam: r.lam, z: r.z, hero: r.hero, n: r.n })));
  const lam = async (want) => { const cur = await ev(() => document.querySelector('#t-stageLam').checked); if (cur !== want) { await ev(() => document.querySelector('#t-stageLam').click()); await idle(); } await ev(() => window.__evo.redraw()); await idle(); };
  const st3 = () => ev(() => { const e = window.__evo, cv = document.querySelector('#stage canvas'), h = e.O.hero; return { w: cv.clientWidth, h: cv.clientHeight, centre: h.stats.centre, hpx: h.stats.hpx, clamped: !!e.st.stageClamp, lam: e.view().lam, ms: e.st.maqLMStats.ms, polys: e.st.maqLMStats.polys }; });
  for (const n of ROOMS) { const r = rooms.find((q) => q.name === n); await page.selectOption('#maqLamRoom', String(r.id)); await idle(); await ev(() => window.__evo.redraw()); await idle();
    await lam(false); await shot(`${n}_s3_off.png`); const off = await st3(); await lam(true); await shot(`${n}_s3_on.png`); const on = await st3(); await lam(false);
    meta[n] = { id: r.id, lam: r.lam, hero: r.hero, floor: r.z, walkable: r.n, off, on, offCentrePx: Math.hypot(off.centre[0] - off.w / 2, off.centre[1] - off.h / 2), onCentrePx: Math.hypot(on.centre[0] - on.w / 2, on.centre[1] - on.h / 2) }; }
  // 2. Stage 5: the flat scene of the maqueta framed on the same point at the same px per cell
  await ev(() => window.__evo.setMode('stage5')); await idle(); await page.click('#examples button[data-id="proto_maqueta_5f"]'); await page.waitForFunction(() => window.__evo.st.maqD, null, { timeout: 120000 }); await idle(); await idle();
  for (const n of ROOMS) { const m = meta[n];
    const fr = await ev(({ hero, tilePx }) => { const e = window.__evo, E = window.EVO, st = e.st, sc = st.maqS[st.s5x.conv], cv = document.querySelector('#stage canvas'), pw = cv.clientWidth, ph = cv.clientHeight, r0 = E.s5.maqueta.render(cv, sc, { zoom: 1 }, {}), T = sc.T;
      const c = T.fwd(hero.x, hero.y, hero.feet + 2), c1 = T.fwd(hero.x + 1, hero.y, hero.feet + 2), cellPx = Math.abs(c1[0] - c[0]), s = tilePx / cellPx, zoom = s / r0.scale, ix = c[0] - r0.org[0], iy = c[1] - r0.org[1];
      st.s5v = { zoom, panX: (r0.w / 2 - ix) * s, panY: (r0.h / 2 - iy) * s }; return { pw, ph, cellPx, s, zoom }; }, { hero: m.hero, tilePx: 0.097 * m.off.h / 4 });
    m.s5 = fr; await shot(`${n}_s5_cam9.png`); }
  fs.writeFileSync(path.join(RAW, 'meta.json'), JSON.stringify(meta, null, 1));
  console.log('raw shots in', RAW, 'errors', a.errs.length, a.errs.slice(0, 3)); await a.browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
