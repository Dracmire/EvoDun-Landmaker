/* STAGE 3 · RECOVERY MOCKS (go stage3_ajuste_T_por_sala, part 1.5): our own maqueta rooms rendered by the viewer with KNOWN effective (sigma_eff, theta_eff) declared in `xfByRoom[id].eff`
   (T ON, Cam 6, the example's own normalizer 'cavalier'); tools/fugas/fit_tk.py --recover runs the same blind fit on them and reports how well the known values come back.
   One PNG per (room, case) into <out> (git-ignored scratch, our own renders, no judge frames) + meta.json.
     NODE_PATH=$(npm root -g) node tools/ui/render_xf_eff.js <outDir> [--rooms Y10,X3,...] [--cases 1:25,0.8:12,...] [--example maqueta_5f_lectura] [--pitch off] */
const path = require('path'), fs = require('fs');
const { open } = require('./common');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const OUT = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : path.join(__dirname, 'out/xf_fit/recover');
const ROOMS = arg('rooms', 'Y10,X3,h24,X5,Y11,Y16,X0').split(','), EX = arg('example', 'maqueta_5f_lectura');
const CASES = arg('cases', '1:25,0.8:12,1.3:25,1:0').split(',').map((s) => s.split(':').map(Number));
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const a = await open({ w: 1500, h: 900, modes: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle();
  const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
  await ev(() => window.__evo.setMode('stage')); await idle(); await page.click(`#examples button[data-id="${EX}"]`); await page.waitForFunction(() => window.__evo.st.maqLM, null, { timeout: 120000 }); await idle();
  const rooms = await ev(() => window.__evo.st.maqLM.model.rooms.map((r) => ({ id: r.id, name: r.name })));
  const chk = async (id, want) => { const cur = await ev((id) => document.querySelector(id).checked, id); if (cur !== want) { await ev((id) => document.querySelector(id).click(), id); await idle(); } };
  await chk('#t-stageXf', true);
  const meta = { example: EX, cases: CASES, rooms: {}, files: [] };
  for (const n of ROOMS) {
    const r = rooms.find((q) => q.name === n); await page.selectOption('#maqLamRoom', String(r.id)); await idle();
    for (const [s, t] of CASES) {
      await ev(({ id, s, t }) => { window.__evo.st.stage.xfByRoom = { [id]: { eff: { sigma: s, theta: t }, origen: 'mock' } }; }, { id: r.id, s, t });
      await ev(() => window.__evo.redraw()); await idle(); await ev(() => window.__evo.redraw()); await idle();
      const u = await ev(() => document.querySelector('#stage canvas').toDataURL('image/png')), f = `${n}_s${s}_t${t}.png`;
      fs.writeFileSync(path.join(OUT, f), Buffer.from(u.split(',')[1], 'base64'));
      const info = await ev(() => (/T \(effective\).*?(?= · [^·]*cells culled|$)/.exec(document.querySelector('#info').textContent) || [document.querySelector('#info').textContent.slice(-300)])[0]);
      meta.files.push({ room: n, sigma: s, theta: t, file: f, info });
    }
  }
  fs.writeFileSync(path.join(OUT, 'meta.json'), JSON.stringify(meta, null, 1)); console.log('mocks in', OUT, meta.files.length, 'errors', errs.length, errs.slice(0, 3)); await a.browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
