/* STAGE 5 (mode 7), V1 "SCENE" in the viewer: the readout of the 2.5D scene of the hero's room (src/s5/scene.js read from the live shape, src/ui.js scene25Text).
   (1) in mode 7 the info line gives, for each room of the chain 27 > 20 > 17 > 6 > 5, the SAME numbers as the golden of the mock (mock/golden/report_room<id>_ps2.json): pillars, wall tiles, connectors, fully hidden floor tiles of the walkable ones (room 17: 28, 47, 1, 64 of 319 = 20.1 %);
   (2) the shape of the live page is the one the golden was made with (no extra level, same walkable count);
   (3) the other modes are untouched: mode 3 (Stage) shows no 2.5D readout, with the same example room; Terrain (mode 1) neither; the module is loaded only as `window.EVO.s5`.
     NODE_PATH=$(npm root -g) node tools/ui/test_stage5_scene_ui.js */
const fs = require('fs'), path = require('path');
const { open } = require('./common');
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('PASS ' + name); } else { fail++; console.log('FAIL ' + name, extra === undefined ? '' : JSON.stringify(extra).slice(0, 700)); } };
const GOLD = path.join(__dirname, '../../docs/crystallizers/07-stage5/mock/golden');
(async () => {
  const a = await open({ w: 1500, h: 900, modes: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle();
  const goRoom = async (id) => { await ev((id) => { const e = window.__evo, S = e.S(), c = window.EVO.stage.roomCentre(S, id); e.st.stageIdx = e.st.stageRooms.indexOf(id); e.st.follow = true; e.st.hero = { x: S.ox + c.x, y: S.oy + c.y }; e.redraw(); }, id); await idle(); await idle(); };
  const info = () => ev(() => document.querySelector('#info').innerText);
  await ev(() => window.__evo.setMode('stage5')); await idle(); await idle();
  const state = await ev(() => ({ mode: window.__evo.st.modeId, rooms: window.__evo.st.stageRooms.slice(), terH: window.__evo.P.terH, S: !!window.EVO.s5 && !!window.EVO.s5.scene }));
  ok('mode 7 opens with the window 27 > 20 > 17 > 6 > 5, terH 4 and the module E.s5.scene loaded', state.mode === 'stage5' && JSON.stringify(state.rooms) === '[27,20,17,6,5]' && state.terH === 4 && state.S, state);
  for (const id of [27, 20, 17, 6, 5]) {
    await goRoom(id); const t = await info(), g = JSON.parse(fs.readFileSync(path.join(GOLD, `report_room${id}_ps2.json`), 'utf8'));
    const m = t.match(/2\.5D scene, room (\d+): (\d+) pillars, (\d+) wall tiles, (\d+) connectors?, (\d+) of (\d+) floor tiles hidden \(([\d.]+) %\)/);
    const exp = [id, g.pillars.count, g.wall_tiles, g.connectors.length, g.floor_visibility.fully_hidden, g.floor_visibility.tiles];
    ok(`room ${id}: the readout gives the golden numbers (${g.pillars.count} pillars, ${g.wall_tiles} wall tiles, ${g.connectors.length} connectors, ${g.floor_visibility.fully_hidden} of ${g.floor_visibility.tiles} hidden = ${(100 * g.floor_visibility.fully_hidden / g.floor_visibility.tiles).toFixed(1)} %)`,
      !!m && JSON.stringify(m.slice(1, 7).map(Number)) === JSON.stringify(exp) && Number(m[7]) === +(100 * g.floor_visibility.fully_hidden / g.floor_visibility.tiles).toFixed(1), { text: m && m[0], exp });
  }
  // the same room in the other modes: nothing of the scene appears
  await ev(() => window.__evo.setMode('stage')); await idle(); await idle(); await goRoom(17);
  const t3 = await info(); ok('mode 3 (Stage) shows no 2.5D readout in the same example', !/2\.5D scene/.test(t3), t3.slice(0, 300));
  await ev(() => window.__evo.setMode('terrain')); await idle(); await idle();
  const t1 = await info(); ok('mode 1 (Terrain) shows no 2.5D readout', !/2\.5D scene/.test(t1), t1.slice(0, 300));
  await ev(() => window.__evo.setMode('stage5')); await idle(); await idle();
  await goRoom(17); const again = await info(); ok('coming back to mode 7 gives the room 17 numbers again (28 pillars, 47 wall tiles)', /room 17: 28 pillars, 47 wall tiles/.test(again), again.slice(0, 300));
  ok('no page error', a.errs.length === 0, a.errs.slice(0, 3));
  console.log(`\n${pass} passed, ${fail} failed`); await a.browser.close(); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
