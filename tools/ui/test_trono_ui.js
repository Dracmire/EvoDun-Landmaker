/* STAGE 3 · THRONE OF ALIAHAN IN HD-2D, UI (go "sala nueva en HD-2D, copia de la sala del trono"): the copy opens with the checkbox ON (camera v2 dq3, texture 16, sprite, the player at the door), arrows walk door -> dais -> throne and back, the throne's own controls are inactive while ON, the camera v2 rules although the
   example declares heroScreen, OFF draws exactly like `throne_aliahan`, ON again restores the maqueta.   NODE_PATH=$(npm root -g) node tools/ui/test_trono_ui.js */
const crypto = require('crypto'), { open } = require('./common');
const sha = (b) => crypto.createHash('sha1').update(b).digest('hex').slice(0, 12);
let pass = 0, fail = 0; const ok = (n, c, x) => { if (c) { pass++; console.log('PASS ' + n); } else { fail++; console.log('FAIL ' + n, x === undefined ? '' : JSON.stringify(x).slice(0, 300)); } };
(async () => {
  const a = await open({ w: 1500, h: 900, modes: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle();
  const hash = async () => { await ev(() => window.__evo.redraw()); await idle(); return sha(Buffer.from((await ev(() => document.querySelector('#stage canvas').toDataURL('image/png'))).split(',')[1], 'base64')); };
  await ev(() => window.__evo.setMode('stage')); await idle();
  await page.click('#examples button[data-id="throne_aliahan"]'); await idle(); await idle(); const hOrig = await hash();
  await page.click('#examples button[data-id="throne_aliahan_hd2d"]'); await idle(); await idle(); await page.waitForFunction(() => window.__evo.st.maqLM, null, { timeout: 120000 }); await idle();
  const S0 = await ev(() => ({ hd2d: window.__evo.st.stage.hd2d, v2: window.__evo.st.stage.v2, game: window.__evo.st.stage.v2Game, tex: window.__evo.st.stage.maqTex, texP: window.__evo.st.stage.maqTexP, hs: !!window.__evo.st.stage.heroScreen, hero: window.__evo.st.hero, chk: document.querySelector('#t-hd2dTrono').checked, vis: !!document.querySelector('#t-hd2dTrono').offsetParent }));
  ok('opens with the checkbox ON and visible, camera v2 with the dq3 values, texture 16, sprite', S0.hd2d === 'on' && S0.chk && S0.vis && S0.v2 === 'on' && S0.game === 'dq3' && S0.tex === 'on' && S0.texP === 16, S0);
  ok('the example still declares heroScreen and the camera v2 rules (the original is excluded by it)', S0.hs === true);
  ok('the player starts at the door: cell (82.5, 94.5) = tile (17, 23)', S0.hero.x === 82.5 && S0.hero.y === 94.5, S0.hero);
  const hON = await hash(); ok('ON draws something else than throne_aliahan', hON !== hOrig);
  const dis = await ev(() => ['t-stageVolumes', 't-stageObjects', 's-vScale', 's-exag'].map((id) => { const e = document.getElementById(id); return [id, !e || e.disabled || !!e.closest('.mh') || e.offsetParent === null]; }));
  ok('the throne\'s own controls (volumes, objects, heights) are inactive or hidden while ON', dis.every(([, d]) => d), dis);
  // walk
  const pos = () => ev(() => ({ ...window.__evo.st.hero })); const path = [await pos()];
  for (let i = 0; i < 70; i++) { await page.keyboard.press('ArrowUp'); await idle(); path.push(await pos()); }
  const last = path[path.length - 1], moved = path.filter((p, i) => i && (p.x !== path[i - 1].x || p.y !== path[i - 1].y)).length, tile = (p) => [Math.floor(p.x / 3) - 10, Math.floor(p.y / 3) - 8];
  ok(`ArrowUp walks from the door north cell by cell (${moved} cells) to the north end of the nave: tile ${tile(last)}`, moved === 58 && tile(last)[1] === 4 && tile(last)[0] === 17, [moved, tile(last)]);
  ok('the path passes the dais tile (17, 8) and the throne rows (y 6-7)', path.some((p) => tile(p)[1] === 8) && path.some((p) => tile(p)[1] === 6), null);
  ok('the player never leaves the carpet column (x constant) walking straight', path.every((p) => p.x === 82.5));
  for (let i = 0; i < 70; i++) { await page.keyboard.press('ArrowDown'); await idle(); }
  const back = await pos(); ok(`ArrowDown walks back south to the south edge of the door tile (17, 23): cell y ${back.y}, tile ${tile(back)}`, back.x === 82.5 && tile(back)[0] === 17 && tile(back)[1] === 23 && back.y >= 94.5, back);
  for (let i = 0; i < 90; i++) { await page.keyboard.press('ArrowLeft'); await idle(); }
  const w = await pos(); ok(`ArrowLeft stops at the west wall of the nave (tile ${tile(w)})`, tile(w)[0] === 2 && tile(w)[1] === 23, w);
  // off / on
  await ev(() => document.querySelector('#t-hd2dTrono').click()); await idle(); await idle(); const hOFF = await hash();
  ok('OFF: the copy draws exactly like throne_aliahan (same canvas hash)', hOFF === hOrig, [hOFF, hOrig]);
  const dis2 = await ev(() => ['t-stageVolumes', 't-stageObjects'].map((id) => { const e = document.getElementById(id); return [id, !!e && !e.disabled && e.offsetParent !== null]; }));
  ok('OFF: the throne controls (volumes, objects) are active again', dis2.every(([, d]) => d), dis2);
  await ev(() => document.querySelector('#t-hd2dTrono').click()); await idle(); await idle(); await page.waitForFunction(() => window.__evo.st.maqLM, null, { timeout: 120000 }); await idle();
  const hON2 = await hash(); ok('ON again: the maqueta comes back (same canvas as the first ON)', hON2 === hON, [hON2, hON]);
  ok('no page errors', a.errs.length === 0, a.errs);
  console.log(`\n${pass} passed, ${fail} failed`); await a.browser.close(); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
