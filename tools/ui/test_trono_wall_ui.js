/* STAGE 3 · THRONE IN HD-2D, THE BACK WALL (fix of the cull in M.paint, src/s3/maqueta.js): a cell was dropped when its top and the point 14 cells below it were both off screen, so a wall taller than 14 cells above its foot lost the whole column although the foot was on screen.
   Now the probe reaches the FOOT of the wall (BASE of a class 4 cell, never higher than the old 14 cells). The test recomputes the rule independently in the page from the camera of the render: the cells that must be culled = exactly `culled` of the render; at the door (17, 23) and the centre (17, 18)
   no wall cell with its foot on screen is culled, and the back wall has painted pixels in the upper part of the screen. Prints the redraw time (median of 5).   NODE_PATH=$(npm root -g) node tools/ui/test_trono_wall_ui.js */
const { open } = require('./common');
let pass = 0, fail = 0; const ok = (n, c, x) => { if (c) { pass++; console.log('PASS ' + n); } else { fail++; console.log('FAIL ' + n, x === undefined ? '' : JSON.stringify(x).slice(0, 400)); } };
(async () => {
  const a = await open({ w: 1500, h: 900, modes: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle();
  await ev(() => window.__evo.setMode('stage')); await idle();
  await page.click('#examples button[data-id="throne_aliahan_hd2d"]'); await idle(); await idle(); await page.waitForFunction(() => window.__evo.st.maqLM, null, { timeout: 120000 }); await idle();
  for (const [name, tx, ty] of [['door', 17, 23], ['centre', 17, 18]]) {
    await ev(([tx, ty]) => { const d = window.EVO_SALA_TRONO.dac, c = d.cropTiles; window.__evo.st.hero = { x: (tx - c.x0) * d.cellsPerTile + d.cellsPerTile / 2, y: (ty - c.y0) * d.cellsPerTile + d.cellsPerTile / 2 }; }, [tx, ty]);
    const ms = []; for (let k = 0; k < 5; k++) { await ev(() => window.__evo.redraw()); await idle(); ms.push(await ev(() => window.__evo.st.maqLMStats.ms)); } ms.sort((p, q) => p - q);
    const m = await ev(() => { const r = window.__evo.st.maqLMStats, cam = r.cam, model = window.__evo.st.maqLM.model, { W, H, CL, HT, BASE } = model, D = cam.D, w = r.w, h = r.h, xc = cam.pivot[0];
      const zOf = (x, y, hh) => D - cam.depth(x, y, hh), P = cam.p; let exp = 0, footOn = 0, footCulled = 0, walls = 0;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, hh = HT[i]; if (Number.isNaN(hh)) continue;
        const wall = CL[i] === 4 && Number.isFinite(BASE[i]), low = wall ? Math.min(hh - 14, BASE[i]) : hh - 14, A = P(x + 0.5, y + 0.5, hh), B = P(x + 0.5, y + 1.0, low), zd = Math.min(zOf(x, y + 1, hh + 12), zOf(x, y, hh + 12));
        const cul = !(zd > 0.12 * D) || !(Math.max(A[0], B[0]) > -80) || !(Math.min(A[0], B[0]) < w + 80) || !(Math.max(A[1], B[1]) > -80) || !(Math.min(A[1], B[1]) < h + 80); if (cul) exp++;
        if (wall) { walls++; const F = P(x + 0.5, y + 1.0, BASE[i]); if (zd > 0.12 * D && F[0] > 0 && F[0] < w && F[1] > 0 && F[1] < h) { footOn++; if (cul) footCulled++; } } }
      // pixels of the back wall: wall-coloured (not the gradient, not the floor) in the upper third
      const cv = document.querySelector('#stage canvas'), g = cv.getContext('2d'), Wp = cv.width, Hp = cv.height, d = g.getImageData(0, 0, Wp, Math.floor(Hp / 3)).data; let bg = 0; for (let y = 0; y < Math.floor(Hp / 3); y++) { const f = y / (Hp - 1), r0 = 0x2a + (0x17 - 0x2a) * f, g0 = 0x25 + (0x14 - 0x25) * f, b0 = 0x40 + (0x24 - 0x40) * f; for (let x = 0; x < Wp; x++) { const k = (y * Wp + x) * 4; if (Math.abs(d[k] - r0) <= 3 && Math.abs(d[k + 1] - g0) <= 3 && Math.abs(d[k + 2] - b0) <= 3) bg++; } }
      return { culled: r.culled, exp, walls, footOn, footCulled, emptyTop: bg / (Wp * Math.floor(Hp / 3)) }; });
    console.log(`${name}: redraw median ${ms[2].toFixed(0)} ms (min ${ms[0].toFixed(0)}, max ${ms[4].toFixed(0)}); culled ${m.culled}, wall cells ${m.walls}, with the foot on screen ${m.footOn}, of them culled ${m.footCulled}, empty share of the upper third ${(100 * m.emptyTop).toFixed(1)} %`);
    ok(`${name}: the cells culled by the render are exactly the ones the rule to the wall foot culls (${m.culled} vs ${m.exp})`, m.culled === m.exp, m);
    ok(`${name}: no wall cell whose foot is on screen is culled (${m.footCulled} of ${m.footOn})`, m.footCulled === 0, m);
    ok(`${name}: the upper third of the screen is not empty (the back wall is painted): ${(100 * m.emptyTop).toFixed(1)} % empty`, m.emptyTop < 0.05, m);
  }
  ok('no page errors', a.errs.length === 0, a.errs);
  console.log(`\n${pass} passed, ${fail} failed`); await a.browser.close(); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
