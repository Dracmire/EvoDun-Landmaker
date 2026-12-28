/* STAGE 3 · CAMERA v2 (go stage3_camara_v2 section 6): the shots of the maqueta 5F (lectura) walked with the camera v2: a room with the player in three positions, a stair (another height) with "The camera rises with the player" ON and OFF, and Y10.
   Writes docs/crystallizers/03-stage/shots/camara_v2/*.png and shots.json (our own render, nothing of a third party). NODE_PATH=$(npm root -g) node tools/ui/camara_v2_shots.js */
const fs = require('fs'), path = require('path');
const { open } = require('./common');
const OUT = path.join(__dirname, '../../docs/crystallizers/03-stage/shots/camara_v2'); fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const a = await open({ w: 1500, h: 900, modes: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle(), N = {};
  await ev(() => window.__evo.setMode('stage')); await idle(); await page.click('#examples button[data-id="maqueta_5f_lectura"]'); await idle(); await idle();
  await page.waitForFunction(() => window.__evo.st.maqLM, null, { timeout: 120000 }); await idle(); await ev(() => window.__evo.redraw()); await idle();
  const chk = async (id, want) => { await ev(([id, want]) => { const e = document.querySelector(id); if (e.checked !== want) e.click(); }, [id, want]); await idle(); };
  const room = async (name) => { const id = await ev((n) => window.__evo.st.maqLM.model.rooms.find((q) => q.name === n).id, name); await page.selectOption('#maqLamRoom', String(id)); await idle(); await ev(() => window.__evo.redraw()); await idle(); };
  const at = async (x, y) => { await ev(([x, y]) => { window.__evo.st.hero = { x, y }; window.__evo.redraw(); }, [x, y]); await idle(); };
  const shot = async (name) => { await ev(() => window.__evo.redraw()); await idle(); const u = await ev(() => document.querySelector('#stage canvas').toDataURL('image/png')); fs.writeFileSync(path.join(OUT, name + '.png'), Buffer.from(u.split(',')[1], 'base64'));
    N[name] = await ev(() => { const st = window.__evo.st, h = st.hero, m = st.maqLM.model, i = Math.floor(h.y) * m.W + Math.floor(h.x); return { hero: [h.x, h.y], feet: m.HT[i], info: document.querySelector('#info').innerText.slice(0, 300), stats: st.maqLMStats && { polys: st.maqLMStats.polys, ms: Math.round(st.maqLMStats.ms) } }; }); };
  // walkable-cell helper (the page's own data)
  const walk = (x, y) => ev(([x, y]) => { const m = window.__evo.st.maqLM.model, W = m.W, i = Math.floor(y) * W + Math.floor(x); return x >= 0 && y >= 0 && x < W && y < m.H && m.d.a.caminable[i] > 0 && !Number.isNaN(m.HT[i]); }, [x, y]);
  const near = async (x, y) => { for (let r = 0; r < 12; r++) for (let dx = -r; dx <= r; dx++) for (let dy = -r; dy <= r; dy++) if (Math.max(Math.abs(dx), Math.abs(dy)) === r && await walk(x + dx, y + dy)) return [Math.floor(x + dx) + 0.5, Math.floor(y + dy) + 0.5]; return null; };
  await room('Y10'); const h0 = await ev(() => ({ x: window.__evo.st.hero.x, y: window.__evo.st.hero.y })); N.y10_centre = h0;
  await chk('#t-maqV2', false); await shot('Y10_cam6_off');
  await chk('#t-maqV2', true);
  for (const [i, [dx, dy]] of [[0, 0], [1, -4], [2, 4]].entries()) { const p = await near(h0.x + dx, h0.y + dy); await at(p[0], p[1]); await shot(`Y10_v2_pos${i + 1}`); }
  // a stair: two adjacent walkable cells whose heights differ by >= 0.75 cell, found in the data of the maqueta
  const st = await ev(() => { const m = window.__evo.st.maqLM.model, W = m.W, H = m.H, c = m.d.a.caminable; let best = null; for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (!(c[i] > 0) || Number.isNaN(m.HT[i])) continue; for (const j of [i + 1, i - 1, i + W, i - W]) { if (!(c[j] > 0) || Number.isNaN(m.HT[j])) continue; const d = m.HT[j] - m.HT[i]; if (d >= 0.75 && d <= 6) { const lab = m.lab[i], r = m.byId.get(lab); if (r && (!best || r.name === 'Y10')) best = { lo: [x % W + 0.5, y + 0.5], hi: [j % W + 0.5, Math.floor(j / W) + 0.5], dh: d, room: r.name, loH: m.HT[i], hiH: m.HT[j] }; } } } return best; });
  N.stair = st; console.log('stair', JSON.stringify(st));
  await room(st.room); await chk('#t-maqV2', false); await chk('#t-maqV2', true); await chk('#t-maqV2Rise', true); await at(st.lo[0], st.lo[1]);
  // v2 was turned on with the player at the low cell: the fixed height (rise OFF) is over THAT floor
  await chk('#t-maqV2', false); await at(st.lo[0], st.lo[1]); await chk('#t-maqV2', true);
  await shot('stair_low_rise_on'); await at(st.hi[0], st.hi[1]); await shot('stair_high_rise_on');
  await chk('#t-maqV2Rise', false); await at(st.lo[0], st.lo[1]); await chk('#t-maqV2Rise', true); await chk('#t-maqV2Rise', false);   // the fixed height is the floor of the low cell
  await at(st.lo[0], st.lo[1]); await shot('stair_low_rise_off'); await at(st.hi[0], st.hi[1]); await shot('stair_high_rise_off');
  N.errors = a.errs; fs.writeFileSync(path.join(OUT, 'shots.json'), JSON.stringify(N, null, 1)); console.log(Object.keys(N).length, 'entries; page errors', a.errs.length, a.errs.slice(0, 3)); await a.browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
