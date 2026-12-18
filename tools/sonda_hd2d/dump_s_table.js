/* STAGE 3 · SONDA HD-2D ROUND 3, part A (go stage3_sonda_hd2d_ronda3): the floor table of room Y10 as a function of the depth stretch s of the normalizer N_A, with T ON and the declared per-room table, Cam 6.
   WHICH KNOB. src/xf.js (X.norm): the `cavalier` base stretches the ground depth by us = sin(X.CAV.v) / sin(pitch) (v = 71 deg: 2.238 at pitch 25) and the heights by hs = 1 / cos(pitch); X.CAV.K is read only by `cavalierLocal` (the exponential
   normalizer), NOT by `cavalier`. So s is varied here through the live X.CAV.v of the page (v = asin(s sin pitch), the heights keep hs = 1 / cos pitch) and, for s = 1 with hs = 1 too, through the base `identity` (st.stage.xfBase). Nothing of src/ is touched (a page-level assignment, like the
   other state of the harness). The NAMED MUTATION `SONDA_MUT=sKnobIgnored` skips the knob (every row then reads the default stretch).
   Writes OUT/s_table/{table.json, <id>.png}; every row: hero / panel height, feet / panel, depth / width of the floor tile under the feet, and the info string of T.
     NODE_PATH=$(npm root -g) node tools/sonda_hd2d/dump_s_table.js [room (Y10)] [outDir] */
const fs = require('fs'), path = require('path');
const { open } = require('../ui/common');
const S = require('./sonda');
const ROOM = process.argv[2] || 'Y10', OUT = process.argv[3] || path.join(__dirname, '../ui/out/sonda_hd2d_y10'), MUT = process.env.SONDA_MUT || '';
const SV = [2.238, 1.75, 1.5, 1.25, 1];
(async () => {
  const D = path.join(OUT, 's_table'); fs.mkdirSync(D, { recursive: true });
  const a = await open({ w: 1500, h: 900, modes: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle(), measFn = require('./measure_fn');
  await ev(() => window.__evo.setMode('stage')); await idle(); await page.click('#examples button[data-id="maqueta_5f_lectura"]'); await idle(); await idle();
  await page.waitForFunction(() => window.__evo.st.maqLM, null, { timeout: 120000 }); await idle();
  await a.preset('stage'); await idle();
  const xfNow = await ev(() => document.querySelector('#t-stageXf').checked); if (!xfNow) { await ev(() => document.querySelector('#t-stageXf').click()); await idle(); }
  const all = await ev(() => window.__evo.st.maqLM.model.rooms.map((r) => ({ id: r.id, name: r.name }))), r = all.find((q) => q.name === ROOM); if (!r) throw new Error('no room ' + ROOM);
  await page.selectOption('#maqLamRoom', String(r.id)); await idle(); await ev(() => window.__evo.redraw()); await idle(); await page.mouse.move(2, 2); await idle();
  const pitch = await ev(() => window.__evo.st.xfNow.pitch), cav0 = await ev(() => ({ v: window.EVO.xf.CAV.v, K: window.EVO.xf.CAV.K, base: window.__evo.st.stage.xfBase }));
  const rows = [];
  const setCfg = async (cfg) => { await ev(({ base, v, K }) => { const X = window.EVO.xf; window.__evo.st.stage.xfBase = base; if (v !== undefined) X.CAV.v = v; if (K !== undefined) X.CAV.K = K; window.__evo.redraw(); }, cfg); await idle(); await page.mouse.move(2, 2); await idle(); };
  const shoot = async (id, label, cfg, extra) => {
    await setCfg(cfg); const m = await ev(measFn), info = await ev(() => { const q = window.__evo.st.xfNow; return q ? { sigma: q.sigma, theta: q.theta, pitch: q.pitch, eff: !!q.eff } : null; });
    S.writePng(path.join(D, id + '.png'), m.w, m.h, Buffer.from(m.live, 'base64'), 4); delete m.live; rows.push(Object.assign({ id, label, cfg, T: info }, extra || {}, m)); };
  // T off reference (the checkbox, then back on)
  await ev(() => document.querySelector('#t-stageXf').click()); await idle(); await ev(() => window.__evo.redraw()); await idle(); { const m = await ev(measFn); S.writePng(path.join(D, 'T_off.png'), m.w, m.h, Buffer.from(m.live, 'base64'), 4); delete m.live; rows.push(Object.assign({ id: 'T_off', label: 'T off', cfg: null }, m)); } await ev(() => document.querySelector('#t-stageXf').click()); await idle();
  const vOf = (s) => (MUT === 'sKnobIgnored' || s === 2.238 ? cav0.v : Math.asin(Math.min(1, s * Math.sin(pitch * Math.PI / 180))));
  for (const s of SV) await shoot('s' + s, `cavalier, s = ${s}` + (s === 2.238 ? ' (the example\'s own)' : ''), { base: 'cavalier', v: vOf(s) }, { s, us: s });
  await shoot('identity', 'identity (s = 1, heights x 1)', { base: 'identity' }, { s: 1, us: 1 });
  await shoot('K_noop', 'cavalier, v = 71, K = 3.5 (K is read only by cavalierLocal)', { base: 'cavalier', v: cav0.v, K: 3.5 }, { s: 2.238, us: 2.238 });
  await setCfg({ base: cav0.base, v: cav0.v, K: cav0.K });
  fs.writeFileSync(path.join(D, 'table.json'), JSON.stringify({ room: ROOM, pitch, cav0, mutation: MUT || null, rows }, null, 1));
  console.log(rows.map((q) => [q.id, +q.tile.depthOverWidth.toFixed(3), +q.hero.heightFrac.toFixed(4), +q.hero.feetFrac.toFixed(4)].join(' ')).join('\n')); console.log('pitch', pitch, cav0);
  await a.browser.close().catch(() => {}); process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
