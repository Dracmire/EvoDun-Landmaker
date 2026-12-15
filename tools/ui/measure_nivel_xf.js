/* STAGE 3 · NIVEL 5F x T (follow-up of go stage3_nivel_alturas after #181): the apparent height of the NEAREST pillar (same definition as tools/ui/nivel_alturas_sheets.js: the pillar of the paint list that touches the panel with the smallest
   camera distance of its base; its height on screen = the screen distance from its base to its top, in multiples of the hero's on-screen height `hero.stats.hpx`) in the rooms Y10, Y11, Y16, h24, X0, X3, X5, for the frozen maqueta (example
   maqueta_5f_lectura) and the derived one (example nivel_5f_alturas, simple 4.5), in three states: Cam 6 (T and T_lambda off) | T_lambda ON (the state of the #180 sheets) | T ON (sigma 1, tilt = camera pitch, normalizer 'cavalier', the example's own).
   The normalizer multiplies the heights by 1/cos(25) = 1.103 and the delta of #180 was calibrated without it: the table reports the ratio T on / T off per example. Also the hero's on-screen height (px) in every state.
   The hero is centred (this script only: E.stage.clamp replaced by the identity, like the sheets). Nothing is changed in src/. Output: JSON + Markdown (default docs/crystallizers/03-stage/shots/nivel_5f_alturas/medidas_xf.{json,md}).
     NODE_PATH=$(npm root -g) node tools/ui/measure_nivel_xf.js [outBase] */
const path = require('path'), fs = require('fs');
const { open } = require('./common');
const OUT = process.argv[2] || path.join(__dirname, '../../docs/crystallizers/03-stage/shots/nivel_5f_alturas/medidas_xf'), ROOMS = ['Y10', 'Y11', 'Y16', 'h24', 'X0', 'X3', 'X5'];
const EX = [['frozen', 'maqueta_5f_lectura'], ['nivel', 'nivel_5f_alturas']], STATES = [['cam6', 'Cam 6 (T off, T_lambda off)'], ['tlam', 'T_lambda ON'], ['xf0', 'T ON sigma 0 (the normalizer alone)'], ['xf', 'T ON (sigma 1, cavalier)']];
(async () => {
  const a = await open({ w: 1500, h: 900, modes: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle(), res = {};
  await ev(() => { window.EVO.stage.clamp = (tx, ty) => ({ x: tx, y: ty, side: null, near: false, far: false, clamped: false }); });
  await ev(() => window.__evo.setMode('stage')); await idle();
  const settle = async () => { await ev(() => window.__evo.redraw()); await idle(); await ev(() => window.__evo.redraw()); await idle(); };
  const chk = async (id, want) => { const cur = await ev((id) => document.querySelector(id).checked, id); if (cur !== want) { await ev((id) => document.querySelector(id).click(), id); await idle(); } };
  const MEAS = () => { const e = window.__evo, st = e.st, M = window.EVO.s3.maqueta, m = st.maqLM, cv = document.querySelector('#stage canvas'), cam = st.maqLMStats.cam, w = cv.clientWidth, h = cv.clientHeight, hero = e.O.hero, boxes = {};
    M.paint(m.model, cam, { w, h }, (pts, rgb, tag) => { if (!(tag.k === 'cap' || tag.k === 'shaft-s' || tag.k === 'shaft-l')) return; const b = boxes[tag.i] || (boxes[tag.i] = [Infinity, Infinity, -Infinity, -Infinity]); for (const q of pts) { const s = cam.p(q[0], q[1], q[2]); b[0] = Math.min(b[0], s[0]); b[1] = Math.min(b[1], s[1]); b[2] = Math.max(b[2], s[0]); b[3] = Math.max(b[3], s[1]); } });
    let near = null; const all = {}, onp = {}; for (const p of m.model.pillars) { const a0 = cam.p(p.cx, p.cy, p.z_base), a1 = cam.p(p.cx, p.cy, p.top); all[p.id] = +Math.abs(a0[1] - a1[1]).toFixed(1); const b = boxes[p.id]; if (!b || b[2] < 0 || b[0] > w || b[3] < 0 || b[1] > h) continue; onp[p.id] = 1; const zb = cam.D - cam.depth(p.cx, p.cy, p.z_base); if (!near || zb < near.z) { const a0 = cam.p(p.cx, p.cy, p.z_base), a1 = cam.p(p.cx, p.cy, p.top); near = { id: p.id, tipo: p.tipo, z: zb, apparentPx: Math.abs(a0[1] - a1[1]) }; } }
    return { all, onp, hpx: hero.stats.hpx, centre: hero.stats.centre, w, h, info: (/T: σ.*?(?= · |$)/.exec(document.querySelector('#info').textContent) || [''])[0], nearest: near ? { id: near.id, tipo: near.tipo, apparentPx: +near.apparentPx.toFixed(1), apparentHeroHeights: +(near.apparentPx / hero.stats.hpx).toFixed(2) } : null }; };
  for (const [ek, eid] of EX) {
    await ev(() => window.__evo.setMode('stage')); await idle(); await page.click(`#examples button[data-id="${eid}"]`); await page.waitForFunction(() => window.__evo.st.maqLM && window.__evo.st.maqLMStats, null, { timeout: 120000 }); await idle();
    const rooms = await ev(() => window.__evo.st.maqLM.model.rooms.map((r) => ({ id: r.id, name: r.name })));
    for (const [sk] of STATES) {
      await chk('#t-stageLam', false); await chk('#t-stageXf', false);
      if (sk === 'tlam') await chk('#t-stageLam', true); if (sk === 'xf' || sk === 'xf0') { await chk('#t-stageXf', true); await ev((v) => { const e = document.querySelector('#stageXfP'); e.value = String(v); e.dispatchEvent(new Event('input')); e.dispatchEvent(new Event('change')); }, sk === 'xf0' ? 0 : 1); await idle(); }
      await settle();
      for (const n of ROOMS) { const r = rooms.find((q) => q.name === n); await page.selectOption('#maqLamRoom', String(r.id)); await idle(); await settle(); ((res[n] = res[n] || {})[ek] = res[n][ek] || {})[sk] = await ev(MEAS); }
    }
    await chk('#t-stageLam', false); await chk('#t-stageXf', false);
  }
  fs.mkdirSync(path.dirname(OUT), { recursive: true }); fs.writeFileSync(OUT + '.json', JSON.stringify(res, null, 1));
  const f = (x) => (x && x.nearest ? `${x.nearest.apparentHeroHeights.toFixed(2)} (id ${x.nearest.id}, ${x.nearest.tipo})` : '-'), same = (u, v) => { if (!u || !v || !u.nearest) return '-'; const id = u.nearest.id; return v.onp[id] ? (v.all[id] / u.all[id]).toFixed(3) + ` (id ${id})` : `off panel under T (id ${id})`; }, ratio = (u, v) => (u && v && u.nearest && v.nearest ? (v.nearest.apparentHeroHeights / u.nearest.apparentHeroHeights).toFixed(3) : '-');
  let md = '# Nivel 5F x T: apparent height of the nearest pillar\n\nGenerated by `tools/ui/measure_nivel_xf.js` (hero centred, 1500 x 900 viewport). Heights in multiples of the hero\'s on-screen height; `T / Cam 6 (nearest of each)` = ratio of the T-on value over the T-off value of the nearest pillar of each state (it is NOT the same pillar when T changes which pillar is nearest); `SAME pillar` = on-screen height in px of the pillar that is nearest in Cam 6, under T over under Cam 6 (the effect of T and of the normalizer on one pillar; the hero px are in the last column); `hero px` = the hero\'s on-screen height.\n\n';
  md += '| room | example | Cam 6 | T_lambda ON | T sigma 0 (normalizer alone) | T sigma 1 | sigma 1 / Cam 6 (nearest of each) | sigma 0 / Cam 6 (SAME pillar, the Cam 6 nearest) | sigma 1 / Cam 6 (SAME pillar) | hero px (Cam 6 / T_lambda / sigma 0 / sigma 1) |\n|---|---|---|---|---|---|---|---|---|---|\n';
  for (const n of ROOMS) for (const [ek] of EX) { const q = res[n][ek]; md += `| ${n} | ${ek} | ${f(q.cam6)} | ${f(q.tlam)} | ${f(q.xf0)} | ${f(q.xf)} | ${ratio(q.cam6, q.xf)} | ${same(q.cam6, q.xf0)} | ${same(q.cam6, q.xf)} | ${[q.cam6, q.tlam, q.xf0, q.xf].map((z) => z.hpx.toFixed(1)).join(' / ')} |\n`; }
  fs.writeFileSync(OUT + '.md', md); console.log(md); console.log('errors', a.errs.length, a.errs.slice(0, 3)); await a.browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
