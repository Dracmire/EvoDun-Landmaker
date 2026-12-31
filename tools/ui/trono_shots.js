/* STAGE 3 · THRONE OF ALIAHAN IN HD-2D, shots (go "sala nueva en HD-2D, copia de la sala del trono"): the copy `throne_aliahan_hd2d` with the checkbox ON as it opens, the player at the door (17, 23), the centre (17, 18), the dais (17, 8) and against the west wall (2, 18).
   Per shot: % of EMPTY screen (pixels equal, within 3 levels, to the panel's vertical gradient #2a2540 -> #171424: nothing of the maqueta covers them) and the VISIBLE share of the sprite (pixels of the exact sprite palette at that position / at the door, where nothing covers it; < 100 % = a pillar or wall is in front of the hero).
   Also prints the redraw time. Writes the PNGs to <outDir>.   NODE_PATH=$(npm root -g) node tools/ui/trono_shots.js <outDir> */
const fs = require('fs'), path = require('path'), { open } = require('./common');
const out = process.argv[2] || 'docs/crystallizers/03-stage/shots/trono_hd2d';
const SPOTS = [['door', 17, 23], ['centre', 17, 18], ['dais', 17, 8], ['wall_west', 2, 18]];
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const a = await open({ w: 1500, h: 900, modes: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle();
  await ev(() => window.__evo.setMode('stage')); await idle();
  await page.click('#examples button[data-id="throne_aliahan_hd2d"]'); await idle(); await idle();
  await page.waitForFunction(() => window.__evo.st.maqLM, null, { timeout: 120000 }); await idle();
  const res = {};
  for (const [name, tx, ty] of SPOTS) {
    await ev(([tx, ty]) => { const d = window.EVO_SALA_TRONO.dac; const c = d.cropTiles; window.__evo.st.hero = { x: (tx - 0 - c.x0) * d.cellsPerTile + d.cellsPerTile / 2, y: (ty - 0 - c.y0) * d.cellsPerTile + d.cellsPerTile / 2 }; }, [tx, ty]);
    const t0 = Date.now(); await ev(() => window.__evo.redraw()); await idle(); const wall = Date.now() - t0;
    const m = await ev(() => { const cv = document.querySelector('#stage canvas'), g = cv.getContext('2d'), W = cv.width, H = cv.height, d = g.getImageData(0, 0, W, H).data, a0 = [0x2a, 0x25, 0x40], a1 = [0x17, 0x14, 0x24];
      const PAL = Object.values(window.EVO.s3.maquetaTex.SPRITE_PAL); const key = new Set(PAL.map((c) => c.join(',')));
      let empty = 0, spr = 0; for (let y = 0; y < H; y++) { const f = y / (H - 1), r = a0[0] + (a1[0] - a0[0]) * f, gg = a0[1] + (a1[1] - a0[1]) * f, b = a0[2] + (a1[2] - a0[2]) * f; for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; if (Math.abs(d[i] - r) <= 3 && Math.abs(d[i + 1] - gg) <= 3 && Math.abs(d[i + 2] - b) <= 3) empty++; if (key.has(d[i] + ',' + d[i + 1] + ',' + d[i + 2])) spr++; } }
      const r = window.__evo.st.maqLMStats; return { W, H, empty, spr, ms: r.ms, hero: window.__evo.st.hero }; });
    res[name] = Object.assign({ tile: [tx, ty], wallMs: wall }, m);
    await page.locator('#stage canvas').first().screenshot({ path: path.join(out, `trono_${name}.png`) });
  }
  const ref = res.door.spr;
  for (const [name] of SPOTS) { const r = res[name]; console.log(`${name.padEnd(10)} tile (${r.tile}) hero cell (${r.hero.x}, ${r.hero.y}) | empty ${(100 * r.empty / (r.W * r.H)).toFixed(1)} % | sprite visible ${(100 * r.spr / ref).toFixed(1)} % (${r.spr} of ${ref} px) | render ${r.ms.toFixed(0)} ms (wall ${r.wallMs} ms)`); }
  fs.writeFileSync(path.join(out, 'metrics.json'), JSON.stringify(res, null, 1));
  console.log('page errors', a.errs.length); await a.browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
