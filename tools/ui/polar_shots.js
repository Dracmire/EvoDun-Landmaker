/* STAGE 3 · POLAR COORDINATE CHANGE, the shots of the brief (go conversion_polar section 7): the maqueta 5F with our render, room Y10 (and X3), Cam 6 as the reference and the polar change at f/W 2.05, 1.0 and 6, the two ways to apply it at the default value, and the hero a few cells ahead.
   Writes docs/crystallizers/03-stage/shots/conversion_polar/<name>.png (our own render: nothing of a third party) and a small numbers file. NODE_PATH=$(npm root -g) node tools/ui/polar_shots.js [--rooms Y10,X3] */
const fs = require('fs'), path = require('path');
const { open } = require('./common');
const OUT = path.join(__dirname, '../../docs/crystallizers/03-stage/shots/conversion_polar'); fs.mkdirSync(OUT, { recursive: true });
const ri = process.argv.indexOf('--rooms'), ROOMS = ri > 0 ? process.argv[ri + 1].split(',') : ['Y10'];
(async () => {
  const a = await open({ w: 1500, h: 900, modes: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle(), N = {};
  await ev(() => window.__evo.setMode('stage')); await idle(); await page.click('#examples button[data-id="maqueta_5f_lectura"]'); await idle(); await idle();
  await page.waitForFunction(() => window.__evo.st.maqLM, null, { timeout: 120000 }); await idle(); await ev(() => window.__evo.redraw()); await idle();
  const set = async (id, v) => { await ev(([id, v]) => { const e = document.querySelector(id); if (e.type === 'checkbox') { if (e.checked !== v) e.click(); } else { e.value = String(v); e.dispatchEvent(new Event('change', { bubbles: true })); } }, [id, v]); };
  const shot = async (name) => { await ev(() => window.__evo.redraw()); await idle(); const u = await ev(() => document.querySelector('#stage canvas').toDataURL('image/png')); fs.writeFileSync(path.join(OUT, name + '.png'), Buffer.from(u.split(',')[1], 'base64')); const m = await ev(() => ({ cap: document.querySelector('#stage .cap, #caption, .cap') ? (document.querySelector('#stage .cap, #caption, .cap').innerText) : '', st: window.__evo.st.maqLMStats && { cells: window.__evo.st.maqLMStats.cells, pillars: window.__evo.st.maqLMStats.pillars, polys: window.__evo.st.maqLMStats.polys, ms: window.__evo.st.maqLMStats.ms } })); N[name] = m; };
  for (const room of ROOMS) {
    const sel = await ev((n) => { const r = window.__evo.st.maqLM.model.rooms.find((q) => q.name === n); return r ? r.id : null; }, room); if (sel === null) throw new Error('room ' + room);
    await page.selectOption('#maqLamRoom', String(sel)); await idle(); await ev(() => window.__evo.redraw()); await idle();
    await set('#t-maqPolar', false); await shot(`${room}_cam6_reference`);
    await set('#t-maqPolar', true); await set('#maqPolarMode', 'points');
    if (process.argv.includes('--round2')) {   // go conversion_polar section 8: tau 25 / 35 at f/W 2.05 and tau 25 at f/W 0.8
      for (const [tau, f] of [[25, 2.05], [35, 2.05], [25, 0.8]]) { await set('#maqPolarTau', tau); await set('#maqPolarF', f); await shot(`${room}_polar_tau${tau}_f${String(f).replace('.', '_')}`); }
      await set('#maqPolarTau', 25); await set('#maqPolarF', 2.05);
    } else {
    for (const f of [2.05, 1.0, 6]) { await set('#maqPolarF', f); await shot(`${room}_polar_f${String(f).replace('.', '_')}_points`); }
    await set('#maqPolarF', 2.05); await set('#maqPolarMode', 'pieces'); await shot(`${room}_polar_f2_05_pieces`);
    await set('#maqPolarMode', 'points');
    const h0 = await ev(() => ({ x: window.__evo.st.hero.x, y: window.__evo.st.hero.y })); N[room + '_hero'] = h0;
    await ev(() => { window.__evo.st.hero.y -= 6; }); await shot(`${room}_polar_f2_05_points_hero_ahead6`);
    await ev((h) => { window.__evo.st.hero.x = h.x; window.__evo.st.hero.y = h.y; }, h0); }
    await set('#t-maqPolar', false);
  }
  N.errors = a.errs; fs.writeFileSync(path.join(OUT, process.argv.includes('--round2') ? 'shots_round2.json' : 'shots.json'), JSON.stringify(N, null, 1)); console.log(Object.keys(N).length, 'entries; page errors', a.errs.length, a.errs.slice(0, 3)); await a.browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
