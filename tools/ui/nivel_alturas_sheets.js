/* STAGE 3 · NIVEL 5F · ALTURAS POR PIEZA sheets (go stage3_nivel_alturas): for the rooms Y10, Y11, Y16, h24, X0, X3, X5 the SAME room and hero in four panels, the checkbox "HD-2D projection" (T_lambda) ON:
     frozen = example maqueta_5f_lectura | simple 3.7 | simple 4.5 = example nivel_5f_alturas (the versioned file) | simple 5.0
   The 3.7 and 5.0 variants are NOT versioned: they are built in the page by changing `alto` of the pillars IN MEMORY (frozen alto + SIMPLE_H * 4 - 7.771, 3 decimals) before E.s3.maqueta.prepare, like tools/ui/maqueta_lam_sheets.js.
   The hero is centred: ONLY in this script E.stage.clamp is replaced by the identity before drawing (no change in src/).
   Raw shots + meta.json -> tools/ui/out/nivel_alturas (git-ignored); then `python3 tools/ui/nivel_alturas_sheets.py <rawDir> <sheetDir>` composes the sheets and the table.
   Per state the page measures with an id buffer (the paint list of E.s3.maqueta.paint drawn flat: pillar polygons vs the rest): pillar pixels over painted pixels, void (no polygon covers the pixel; and the colour definition: within 3 levels of the background gradient),
   and the apparent height of the nearest pillar that touches the panel, in multiples of the hero's on-screen height (the box of 1 H).
     NODE_PATH=$(npm root -g) node tools/ui/nivel_alturas_sheets.js [rawDir] */
const path = require('path'), fs = require('fs');
const { open } = require('./common');
const RAW = process.argv[2] || path.join(__dirname, 'out/nivel_alturas'), ROOMS = ['Y10', 'Y11', 'Y16', 'h24', 'X0', 'X3', 'X5'];
const VARIANTS = [{ key: 'frozen', title: 'frozen' }, { key: 's37', title: 'simple 3.7', h: 3.7 }, { key: 's45', title: 'simple 4.5 (the file)' }, { key: 's50', title: 'simple 5.0', h: 5.0 }];
(async () => {
  fs.mkdirSync(RAW, { recursive: true });
  const a = await open({ w: 1500, h: 900, modes: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle(), meta = {};
  await ev(() => { window.EVO.stage.clamp = (tx, ty) => ({ x: tx, y: ty, side: null, near: false, far: false, clamped: false }); });   // the hero centred (this script only)
  await ev(() => window.__evo.setMode('stage')); await idle();
  const pick = async (id) => { await page.click(`#examples button[data-id="${id}"]`); await page.waitForFunction(() => window.__evo.st.maqLM && window.__evo.st.maqLMStats, null, { timeout: 120000 }); await idle(); };
  const settle = async () => { await ev(() => window.__evo.redraw()); await idle(); await ev(() => window.__evo.redraw()); await idle(); };
  const MEAS = () => { const e = window.__evo, st = e.st, M = window.EVO.s3.maqueta, m = st.maqLM, cv = document.querySelector('#stage canvas'), cam = st.maqLMStats.cam, w = cv.clientWidth, h = cv.clientHeight, dpr = cv.width / w, hero = e.O.hero;
    const oc = document.createElement('canvas'); oc.width = cv.width; oc.height = cv.height; const x = oc.getContext('2d', { willReadFrequently: true }); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.lineJoin = 'round'; x.lineWidth = 0.6;
    const boxes = {}; M.paint(m.model, cam, { w, h }, (pts, rgb, tag) => { const pil = tag.k === 'cap' || tag.k === 'shaft-s' || tag.k === 'shaft-l'; x.fillStyle = x.strokeStyle = pil ? '#ff0000' : '#0000ff'; x.beginPath(); const sp = pts.map((q) => cam.p(q[0], q[1], q[2])); sp.forEach((q, k) => (k ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]))); x.closePath(); x.fill(); x.stroke();
      if (pil) { const b = boxes[tag.i] || (boxes[tag.i] = [Infinity, Infinity, -Infinity, -Infinity]); for (const q of sp) { b[0] = Math.min(b[0], q[0]); b[1] = Math.min(b[1], q[1]); b[2] = Math.max(b[2], q[0]); b[3] = Math.max(b[3], q[1]); } } });
    const id = x.getImageData(0, 0, oc.width, oc.height).data, N = oc.width * oc.height; let painted = 0, pil = 0; for (let i = 0; i < N; i++) { if (id[i * 4 + 3] >= 128) { painted++; if (id[i * 4] > id[i * 4 + 2]) pil++; } }
    const rc = cv.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, cv.width, cv.height).data; let voidCol = 0; for (let j = 0; j < cv.height; j++) { const t = j / (cv.height - 1), bg = [42 + (23 - 42) * t, 37 + (20 - 37) * t, 64 + (36 - 64) * t]; for (let i = 0; i < cv.width; i++) { const o = (j * cv.width + i) * 4; if (Math.abs(rc[o] - bg[0]) <= 3 && Math.abs(rc[o + 1] - bg[1]) <= 3 && Math.abs(rc[o + 2] - bg[2]) <= 3) voidCol++; } }
    const zOf = (px, py, hh) => cam.D - cam.depth(px, py, hh); let near = null;
    for (const p of m.model.pillars) { const b = boxes[p.id]; if (!b || b[2] < 0 || b[0] > w || b[3] < 0 || b[1] > h) continue; const zb = zOf(p.cx, p.cy, p.z_base); if (!near || zb < near.z) { const a0 = cam.p(p.cx, p.cy, p.z_base), a1 = cam.p(p.cx, p.cy, p.top); near = { id: p.id, tipo: p.tipo, z: zb, apparentPx: Math.abs(a0[1] - a1[1]) }; } }
    return { w, h, hpx: hero.stats.hpx, centre: hero.stats.centre, painted, pil, total: N, pillarPctOfPainted: +(100 * pil / painted).toFixed(2), voidPct: +(100 * (1 - painted / N)).toFixed(2), voidColourPct: +(100 * voidCol / N).toFixed(2),
      nearest: near ? { id: near.id, tipo: near.tipo, apparentHeroHeights: +(near.apparentPx / hero.stats.hpx).toFixed(2), apparentPx: Math.round(near.apparentPx) } : null, pillarsOnPanel: Object.keys(boxes).filter((k) => { const b = boxes[k]; return !(b[2] < 0 || b[0] > w || b[3] < 0 || b[1] > h); }).length }; };
  const shot = async (name) => { const u = await ev(() => document.querySelector('#stage canvas').toDataURL('image/png')); fs.writeFileSync(path.join(RAW, name), Buffer.from(u.split(',')[1], 'base64')); };
  for (const V of VARIANTS) {
    await pick(V.key === 's45' ? 'nivel_5f_alturas' : 'maqueta_5f_lectura');
    if (V.h) { await ev((H) => { const st = window.__evo.st, d = st.maqD, delta = Math.round((H * 4 - 7.771) * 1000) / 1000; const d2 = Object.assign({}, d, { pilares: d.pilares.map((p) => Object.assign({}, p, { alto: Math.round((p.alto + delta) * 1000) / 1000 })) }); st.maqD = d2; st.maqLM = undefined; }, V.h); await settle(); }   // in memory, before E.s3.maqueta.prepare (maqLamModel rebuilds it)
    const cur = await ev(() => document.querySelector('#t-stageLam').checked); if (!cur) { await ev(() => document.querySelector('#t-stageLam').click()); await idle(); } await settle();
    const rooms = await ev(() => window.__evo.st.maqLM.model.rooms.map((r) => ({ id: r.id, name: r.name, lam: r.lam, z: r.z, hero: r.hero })));
    const tops = await ev(() => { const o = {}; for (const p of window.__evo.st.maqLM.model.pillars) (o[p.tipo] = o[p.tipo] || new Set()).add(Math.round(p.alto * 1000) / 1000); return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, [...v]])); });
    for (const n of ROOMS) { const r = rooms.find((q) => q.name === n); await page.selectOption('#maqLamRoom', String(r.id)); await idle(); await settle(); await shot(`${n}_${V.key}.png`);
      const mm = await ev(MEAS); (meta[n] = meta[n] || { id: r.id, lam: r.lam, floor: r.z, hero: r.hero })[V.key] = Object.assign(mm, { centreOffPx: +Math.hypot(mm.centre[0] - mm.w / 2, mm.centre[1] - mm.h / 2).toFixed(3), altos: tops }); }
    console.log('variant', V.key, 'done', JSON.stringify(tops));
  }
  fs.writeFileSync(path.join(RAW, 'meta.json'), JSON.stringify(meta, null, 1));
  console.log('raw shots in', RAW, 'errors', a.errs.length, a.errs.slice(0, 3)); await a.browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
