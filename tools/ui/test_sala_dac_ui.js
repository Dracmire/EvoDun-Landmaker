/* STAGE 3 · THREE DAC3 ROOMS AS MAQUETAS, UI (go "tres salas DAC en HD-2D"): the examples sala_dac_27 / 6 / 5 sit in Stage next to the Maqueta 5F, open with the camera v2 (OT2), the HD-2D texture (16) and the sprite, offer the controls of the camera v2 and of the texture and NOT the ones of
   T, bend, lambda or the local reference, show the room and "DAC3" in the foot, and the arrow keys respect the walking graph of DAC3 (room 6: a drop between two terraces blocks, a stair lets the player pass). The default example of Stage is not changed.
     NODE_PATH=$(npm root -g) node tools/ui/test_sala_dac_ui.js */
const { open } = require('./common'), L = require('../sala_dac_lib.js');
let pass = 0, fail = 0; const chk = (n, ok, note) => { if (ok) { pass++; console.log('PASS ' + n); } else { fail++; console.log('FAIL ' + n + (note ? '  ' + note : '')); } };
(async () => {
  const { E, S, P, orient } = await L.setup(), c6 = E.s3.salaDac.convert(S, P, orient, 6), a6 = c6.a, W6 = c6.Wc, B = E.s3.salaDac.BITS;
  // a drop (a walkable cell pair across two tiles, different terraces, no stair, edge closed) and a stair pair (open), in the frame of the pack
  let drop = null, stair = null;
  for (let cy = 0; cy < c6.Hc && !(drop && stair); cy++) for (let cx = 0; cx < W6 - 1; cx++) { const q = cy * W6 + cx, q2 = q + 1; if (!a6.caminable[q] || !a6.caminable[q2] || (cx >> 1) === ((cx + 1) >> 1)) continue;
    const dh = Math.abs(a6.altura[q] - a6.altura[q2]), open = (a6.paso[q] & B.E) !== 0;
    if (!drop && !open && dh > 4 && a6.clase[q] === 1 && a6.clase[q2] === 1) drop = { x: cx, y: cy, dh }; if (!stair && open && dh > 0.1 && (a6.clase[q] === 2 || a6.clase[q2] === 2)) stair = { x: cx, y: cy, dh }; }
  const a = await open({ w: 1500, h: 900, modes: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle();
  await ev(() => window.__evo.setMode('stage')); await idle();
  const ids = await ev(() => Array.from(document.querySelectorAll('#examples button')).map((b) => b.dataset.id));
  chk('the three examples sit in Stage next to the Maqueta 5F', ['sala_dac_27', 'sala_dac_6', 'sala_dac_5', 'maqueta_5f_lectura'].every((i) => ids.includes(i)), ids.join());
  const defId = await ev(() => window.__evo.st.curEx ? window.__evo.st.curEx.id : null);
  for (const id of [27, 6, 5]) {
    await page.click(`#examples button[data-id="sala_dac_${id}"]`); await idle(); await idle();
    await page.waitForFunction(() => window.__evo.st.maqLM && window.__evo.st.maqLMStats, null, { timeout: 120000 }); await idle();
    const s = await ev(() => { const q = (x) => document.querySelector(x), vis = (x) => { const e = q(x); return !!e && !e.hidden && e.offsetParent !== null && !e.closest('.mh'); }; return { v2: window.__evo.st.stage.v2, game: window.__evo.st.stage.v2Game, tex: window.__evo.st.stage.maqTex, texP: window.__evo.st.stage.maqTexP, texChk: q('#t-maqTex').checked, v2Chk: q('#t-maqV2').checked, low: window.__evo.st.stage.maqLowWalls, cap: q('#stage figcaption').textContent, info: q('#info').textContent,
      shown: ['#t-maqV2', '#maqV2Game', '#maqV2K', '#t-maqV2Grid', '#t-maqTex', '#maqTexP'].filter(vis), hidden: ['#t-stageXf', '#t-stageLam', '#t-stageBend', '#stageLamOffset', '#maqV2Ref', '#t-maqLowWalls', '#t-maqRails', '#t-maqTypeTint'].filter((x) => !vis(x)), st: window.__evo.st.maqLMStats }; });
    chk(`room ${id}: opens with the camera v2 (OT2), the HD-2D texture 16 and no pass of the maqueta (low walls off)`, s.v2 === 'on' && s.game === 'ot2' && s.tex === 'on' && s.texP === 16 && s.texChk && s.v2Chk && s.low === 'off', s);
    chk(`room ${id}: the controls of the camera v2 and the texture are shown, the ones of T / bend / lambda / local reference / maqueta passes are hidden`, s.shown.length === 6 && s.hidden.length === 8, JSON.stringify({ shown: s.shown, hidden: s.hidden }));
    chk(`room ${id}: the foot names the room and DAC3 (${s.cap.slice(0, 60)})`, /DAC/.test(s.cap) && /DAC3/.test(s.cap) && s.st.texels > 10000 && s.info.includes('DAC3'), s.cap);
    console.log(`  room ${id}: render ${s.st.ms.toFixed(0)} ms, ${s.st.cells} cells, ${s.st.polys} polygons, ${s.st.texels} texels`);
  }
  // walking, room 6
  await page.click('#examples button[data-id="sala_dac_6"]'); await idle(); await idle(); await page.waitForFunction(() => window.__evo.st.maqLM && window.__evo.st.maqLMStats, null, { timeout: 120000 }); await idle();
  chk(`room 6 has a drop that blocks (${drop ? drop.dh.toFixed(1) + ' cells' : 'none'}) and a stair that opens (${stair ? stair.dh.toFixed(2) + ' cells' : 'none'}) in the test data`, !!drop && !!stair);
  const place = async (x, y) => { await ev(([x, y]) => { window.__evo.st.hero.x = x; window.__evo.st.hero.y = y; window.__evo.redraw(); }, [x + 0.5, y + 0.5]); await idle(); };
  const hero = () => ev(() => [window.__evo.st.hero.x, window.__evo.st.hero.y]);
  await place(drop.x, drop.y); await page.keyboard.press('ArrowRight'); await idle(); const h1 = await hero();
  chk(`room 6: the arrow toward a drop between two terraces does not move the player (${drop.x + 0.5}, ${drop.y + 0.5}) -> (${h1})`, h1[0] === drop.x + 0.5 && h1[1] === drop.y + 0.5, h1);
  await place(stair.x, stair.y); await page.keyboard.press('ArrowRight'); await idle(); const h2 = await hero();
  chk(`room 6: the arrow along a stair moves the player one cell (${stair.x + 0.5}) -> (${h2[0]})`, h2[0] === stair.x + 1.5 && h2[1] === stair.y + 0.5, h2);
  // a long walk: no step higher than a stair tread / sub-terrace
  const feet = () => ev(() => { const m = window.__evo.st.maqLM.model, W = m.W; return m.HT[Math.floor(window.__evo.st.hero.y) * W + Math.floor(window.__evo.st.hero.x)]; });
  let prev = await feet(), maxStep = 0, moved = 0, last = await hero(); const keys = ['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft'];
  for (let k = 0; k < 160; k++) { await page.keyboard.press(keys[(k * 7 + (k >> 3)) % 4]); if (k % 8 === 0) await idle(); const f = await feet(), hp = await hero(); if (hp[0] !== last[0] || hp[1] !== last[1]) { moved++; maxStep = Math.max(maxStep, Math.abs(f - prev)); } prev = f; last = hp; }
  chk(`room 6: a walk of 160 keys moved the player ${moved} times and no step was higher than ${maxStep.toFixed(2)} cells (a terrace is ${2 * P.terH})`, moved > 20 && maxStep < 2 * P.terH, { moved, maxStep });
  // the default example is not changed
  chk('the default example of Stage is still the one of before (not a sala)', !/^sala_dac/.test(String(await ev(() => window.__evo.st.modeId && document.querySelector('#examples button')?.dataset.id))));
  chk('no page errors', a.errs.length === 0, a.errs.join(' | ').slice(0, 300));
  console.log(`${pass} passed, ${fail} failed`); await a.browser.close(); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
