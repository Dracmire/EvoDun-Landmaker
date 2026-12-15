/* STAGE 3 · COORDINATE TRANSFORM T sheets (go stage3_transformacion_T, 1.4): raw panel shots + meta for tools/ui/xf_sheets.py.
   - the Maqueta 5F (Cam 6 only): rooms Y10, X3, h24, X5, Y11, Y16, X0 in the columns  T off · sigma 1 tilt = camera (about 2 vanishing points) · sigma 1 theta 0 (1) · sigma 1 theta 13 (about 1.5) · sigma 2 theta = camera · sigma -1 theta = camera (the perspective removed),
     with the normalizer 'cavalier' (the example's own); plus the normalizer sheet  T off · cavalier (sigma 0) · cavalierLocal (sigma 0) · cavalier + sigma 1 · cavalierLocal + sigma 1;
   - the throne (throne_aliahan) and the mocks (mockt_z14, mockt_x44) under Cam 3 and Cam 6, same columns (sigma -1 only in Cam 6), identity normalizer;
   - the EXPORT sheet: the maqueta polygons through E.xf.pipeline ALONE drawn by an independent pinhole against the viewer's panel (rooms Y10, X3, h24).
   Raw shots -> tools/ui/out/xf (git-ignored); the sheets -> docs/crystallizers/03-stage/shots/xf/ (python3 tools/ui/xf_sheets.py <rawDir> <sheetDir>).
     NODE_PATH=$(npm root -g) node tools/ui/xf_sheets.js [rawDir] */
const path = require('path'), fs = require('fs');
const { open } = require('./common');
const RAW = process.argv[2] || path.join(__dirname, 'out/xf'), MROOMS = ['Y10', 'X3', 'h24', 'X5', 'Y11', 'Y16', 'X0'], EXPORT_ROOMS = ['Y10', 'X3', 'h24'];
const COLS = [['off', 'T off'], ['s1auto', 'sigma 1 · tilt = camera (≈ 2 vanishing points)'], ['s1t0', 'sigma 1 · theta 0° (1 vanishing point)'], ['s1t13', 'sigma 1 · theta 13° (≈ 1.5)'], ['s2auto', 'sigma 2 · tilt = camera'], ['m1auto', 'sigma -1 · tilt = camera (perspective removed)']];
const SPEC = { off: null, s1auto: { s: 1, auto: true }, s1t0: { s: 1, auto: false, t: 0 }, s1t13: { s: 1, auto: false, t: 13 }, s2auto: { s: 2, auto: true }, m1auto: { s: -1, auto: true } };
(async () => {
  fs.mkdirSync(RAW, { recursive: true });
  const a = await open({ w: 1500, h: 900, modes: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle();
  const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
  const meta = { maqueta: {}, norm: {}, examples: {}, export: {} };
  const grab = async (name) => { await ev(() => window.__evo.redraw()); await idle(); await ev(() => window.__evo.redraw()); await idle(); const u = await ev(() => document.querySelector('#stage canvas').toDataURL('image/png')); fs.writeFileSync(path.join(RAW, name), Buffer.from(u.split(',')[1], 'base64'));
    return ev(() => { const t = document.querySelector('#info').textContent, m = /T: σ.*?(?= · |$)/.exec(t); return m ? m[0] : 'T off'; }); };
  const chk = async (id, want) => { const cur = await ev((id) => document.querySelector(id).checked, id); if (cur !== want) { await ev((id) => document.querySelector(id).click(), id); await idle(); } };
  const rng = async (id, v) => { await ev(({ id, v }) => { const e = document.querySelector(id); e.value = String(v); e.dispatchEvent(new Event('input')); e.dispatchEvent(new Event('change')); }, { id, v }); await idle(); };
  const setT = async (sp, base) => { if (!sp) { await chk('#t-stageXf', false); return; } await chk('#t-stageXf', true); await rng('#stageXfP', sp.s); await chk('#t-stageXfTiltAuto', !!sp.auto); if (!sp.auto) await rng('#stageXfTilt', sp.t);
    if (base) { await ev((b) => { window.__evo.st.stage.xfBase = b; }, base); } };
  const enter = async (id) => { await ev(() => window.__evo.setMode('stage')); await idle(); await page.click(`#examples button[data-id="${id}"]`); await idle(); await idle(); };
  const cam = async (id) => { await ev((id) => document.querySelector(`#presets button[data-id=${id}]`).click(), id); await idle(); await ev(() => window.__evo.redraw()); await idle(); };

  // ---- the maqueta ----
  await ev(() => window.__evo.setMode('stage')); await idle(); await page.click('#examples button[data-id="maqueta_5f_lectura"]'); await page.waitForFunction(() => window.__evo.st.maqLM, null, { timeout: 120000 }); await idle(); await ev(() => window.__evo.redraw()); await idle();
  const rooms = await ev(() => window.__evo.st.maqLM.model.rooms.map((r) => ({ id: r.id, name: r.name, hero: r.hero, z: r.z })));
  for (const n of MROOMS) { const r = rooms.find((q) => q.name === n); await page.selectOption('#maqLamRoom', String(r.id)); await idle(); await ev(() => window.__evo.redraw()); await idle(); meta.maqueta[n] = { hero: r.hero, floor: r.z, cols: {} };
    for (const [k] of COLS) { await setT(SPEC[k], 'cavalier'); meta.maqueta[n].cols[k] = await grab(`${n}_${k}.png`); }
    await setT(null);
    const NC = [['off', null, null], ['cav0', { s: 0, auto: true }, 'cavalier'], ['loc0', { s: 0, auto: true }, 'cavalierLocal'], ['cav1', { s: 1, auto: true }, 'cavalier'], ['loc1', { s: 1, auto: true }, 'cavalierLocal']];
    meta.norm[n] = {}; for (const [k, sp, base] of NC) { await setT(sp, base); meta.norm[n][k] = await grab(`${n}_norm_${k}.png`); } await setT(null); await ev(() => { window.__evo.st.stage.xfBase = 'cavalier'; }); }
  // ---- the export sheet: P through E.xf alone + an independent pinhole, against the viewer's panel ----
  await setT({ s: 1, auto: true }, 'cavalier');
  for (const n of EXPORT_ROOMS) { const r = rooms.find((q) => q.name === n); await page.selectOption('#maqLamRoom', String(r.id)); await idle(); await ev(() => window.__evo.redraw()); await idle(); await ev(() => window.__evo.redraw()); await idle();
    const res = await ev(() => { const e = window.__evo, E = window.EVO, S = e.S(), cv = document.querySelector('#stage canvas'), w = cv.clientWidth, h = cv.clientHeight, v = e.view(), cam = E.makeCam(S, e.P, v, w, h), model = e.st.maqLM.model, pl = E.xf.pipeline(v.xf, v.yaw, v.pitch, cam.inner.D), inner = cam.inner, ref = v.xf.ref;
      const sp = Math.sin(v.pitch * Math.PI / 180), cp = Math.cos(v.pitch * Math.PI / 180), pin = (Q) => { const a = Q[0] - ref[0], u = Q[1] - ref[1], hp = Q[2] - ref[2], vv = u * sp - hp * cp, nn = u * cp + hp * sp, k = inner.D / Math.max(inner.D - nn, 0.05 * inner.D); return [a * k * inner.sc + w / 2, vv * k * inner.sc + h / 2]; };   // the pinhole of Cam 6, written out
      const dpr = window.devicePixelRatio || 1, mk = () => { const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; const x = c.getContext('2d', { willReadFrequently: true }); x.setTransform(dpr, 0, 0, dpr, 0, 0); const bg = x.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#2a2540'); bg.addColorStop(1, '#171424'); x.fillStyle = bg; x.fillRect(0, 0, w, h); x.lineJoin = 'round'; x.lineWidth = 0.6; return [c, x]; };
      const [cA, xA] = mk(), [cB, xB] = mk(); let nPoly = 0, worst = 0;
      const draw = (ctx, proj) => (pts, rgb) => { const c = `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`; ctx.fillStyle = ctx.strokeStyle = c; ctx.beginPath(); for (let k = 0; k < 4; k++) { const s = proj(pts[k]); if (k) ctx.lineTo(s[0], s[1]); else ctx.moveTo(s[0], s[1]); } ctx.closePath(); ctx.fill(); ctx.stroke(); };
      E.s3.maqueta.paint(model, cam, { w, h }, draw(xA, (p) => cam.p(p[0], p[1], p[2])));
      E.s3.maqueta.paint(model, cam, { w, h }, (pts, rgb) => { nPoly++; for (const p of pts) { const A = pin(pl.toP(p[0], p[1], p[2])), B = cam.p(p[0], p[1], p[2]); worst = Math.max(worst, Math.hypot(A[0] - B[0], A[1] - B[1])); } draw(xB, (p) => pin(pl.toP(p[0], p[1], p[2])))(pts, rgb); });
      const A = xA.getImageData(0, 0, cA.width, cA.height).data, B = xB.getImageData(0, 0, cB.width, cB.height).data; let diff = 0, big = 0; for (let i = 0; i < A.length; i += 4) { const d = Math.max(Math.abs(A[i] - B[i]), Math.abs(A[i + 1] - B[i + 1]), Math.abs(A[i + 2] - B[i + 2])); if (d > 0) diff++; if (d > 24) big++; }
      return { urlViewer: cA.toDataURL('image/png'), urlExport: cB.toDataURL('image/png'), nPoly, worstPx: worst, diffPx: diff, bigDiffPx: big, total: A.length / 4, info: (/T: σ.*?(?= · |$)/.exec(document.querySelector('#info').textContent) || [''])[0] }; });
    fs.writeFileSync(path.join(RAW, `${n}_exp_viewer.png`), Buffer.from(res.urlViewer.split(',')[1], 'base64')); fs.writeFileSync(path.join(RAW, `${n}_exp_export.png`), Buffer.from(res.urlExport.split(',')[1], 'base64'));
    meta.export[n] = { nPoly: res.nPoly, worstPx: res.worstPx, diffPx: res.diffPx, bigDiffPx: res.bigDiffPx, total: res.total, info: res.info }; }
  await setT(null);
  // ---- the throne and the mocks, Cam 3 and Cam 6 ----
  for (const id of ['throne_aliahan', 'mockt_z14', 'mockt_x44']) { await enter(id); meta.examples[id] = {};
    for (const c of ['oblique', 'stage']) { await cam(c); meta.examples[id][c] = {};
      for (const [k] of COLS) { if (k === 'm1auto' && c !== 'stage') continue; await setT(SPEC[k]); meta.examples[id][c][k] = await grab(`${id}_${c}_${k}.png`); }
      await setT(null); } }
  fs.writeFileSync(path.join(RAW, 'meta.json'), JSON.stringify(meta, null, 1)); console.log('raw shots in', RAW, 'errors', errs.length, errs.slice(0, 3)); await a.browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
