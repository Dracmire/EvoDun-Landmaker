/* STAGE 3 · T · THE WORLD BEND sheets and measurements (go stage3_T_bend; first half: the raw shots and the numbers; the second half is tools/ui/xf_bend_sheets.py, Pillow).
   For the rooms X3, Y10, Y11, h19, h20, h25 of the maqueta (`maqueta_5f_lectura`, Cam 6, T ON with the declared per-room table, the low walls at their default): the SAME room and camera, only the bend changes:
   OFF | c +0.02 | +0.04 | -0.02 | -0.04 (d0 = 0) and one more state c +0.04 with d0 = 4 H. Plus `dac_stage` (Cam 6, T ON): OFF | +0.04 | -0.04. Only OUR renders (nothing of the judge's frames); no verdict.
   MEASURED per room / state (REPORTED, nothing enforced; the numbers of section 8 of the go): the farthest vertex the maqueta painter emits (its distance from the hero in H of the frame, N_A included), how far the bend moves it (H of the frame and pixels), the culled cells and the points counted on
   the singular plane (stats.sing, which counts the calls of one paint), the painter against a per-pixel z-buffer (% of covered pixels where the painter shows a surface farther than the nearest: the same measurement as tools/ui/test_xf_ui.js), the share of a 40 x 24 pixel grid with TWO roots in unp.
   Raw shots -> tools/ui/out/bend (git-ignored) with meta.json.   NODE_PATH=$(npm root -g) node tools/ui/xf_bend_sheets.js [rawDir] */
const path = require('path'), fs = require('fs');
const { open } = require('./common');
const RAW = process.argv[2] || path.join(__dirname, 'out/bend'), ROOMS = ['X3', 'Y10', 'Y11', 'h19', 'h20', 'h25'];
const STATES = [['off', null], ['p02', { c: 0.02, d0: 0 }], ['p04', { c: 0.04, d0: 0 }], ['m02', { c: -0.02, d0: 0 }], ['m04', { c: -0.04, d0: 0 }], ['p04d4', { c: 0.04, d0: 4 }]];
(async () => {
  fs.mkdirSync(RAW, { recursive: true });
  const a = await open({ w: 1500, h: 900, modes: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle(), meta = {};
  const click = async (id, want) => { const cur = await ev((id) => document.querySelector(id).checked, id); if (cur !== want) { await ev((id) => document.querySelector(id).click(), id); await idle(); } };
  const setRange = async (id, v) => { await ev(({ id, v }) => { const e = document.querySelector(id); e.value = String(v); e.dispatchEvent(new Event('input')); e.dispatchEvent(new Event('change')); }, { id, v }); await idle(); };
  const setState = async (st) => { if (!st) { await click('#t-stageBend', false); } else { await click('#t-stageBend', true); await setRange('#stageBendC', st.c); await setRange('#stageBendD0', st.d0); } await ev(() => window.__evo.redraw()); await idle(); await page.mouse.move(2, 2); await idle(); };
  const measure = () => ev(() => { const e = window.__evo, E = window.EVO, S = e.S(), cv = document.querySelector('#stage canvas'), w = cv.clientWidth, h = cv.clientHeight, v = e.view(), xv = v.xf, M = E.s3.maqueta, maq = /^(maqueta|nivel)/.test(e.st.exampleId || '') && !!e.st.maqLM;
    const out = { bend: !!(xv && xv.bend), info: (/ · bend c [^·]*/.exec(document.querySelector('#info').textContent) || [''])[0].trim() }; if (!xv) return out;
    const cam = E.makeCam(S, e.P, v, w, h), camNo = E.makeCam(S, e.P, Object.assign({}, v, { xf: Object.assign({}, xv, { bend: undefined }) }), w, h), ref = xv.ref, yaw = (v.yaw || 0) * Math.PI / 180, cy = Math.cos(yaw), sy = Math.sin(yaw), N = cam.xfNorm, Hh = e.st.stage.tilesPerH;
    let far = null, nV = 0;
    const fr = (x, y) => N.fn(sy * (x - ref[0]) + cy * (y - ref[1]));
    if (maq) { const model = e.st.maqLM.model; const st = M.paint(model, cam, { w, h }, (pts) => { for (const [x, y, z] of pts) { nV++; const d = -fr(x, y) / Hh; if (!far || d > far.d) far = { d, x, y, z }; } }); out.culled = st && st.culled; out.sing = cam.xf.stats.sing; out.verts = nV; }
    if (far) { const u = fr(far.x, far.y), q = cam.p(far.x, far.y, far.z), q0 = camNo.p(far.x, far.y, far.z); out.far = { dH: +far.d.toFixed(2), dropH: cam.bend ? +(cam.bend.drop(u) / Hh).toFixed(2) : 0, shiftPx: +Math.hypot(q[0] - q0[0], q[1] - q0[1]).toFixed(1), at: q.map((x) => Math.round(x)), atNo: q0.map((x) => Math.round(x)) }; }
    // the farthest point of the top edge of the view (the ground at the hero's height): distance and drop
    const bf = cam.bendFar ? cam.bendFar(w / 2, 0) : null; if (bf) out.topEdge = { dH: +bf.d.toFixed(2), dropH: +bf.drop.toFixed(2) };
    // the pixels with two roots (a pixel grid at the focus height)
    { let n = 0, two = 0, none = 0; for (let gy = 0; gy < 24; gy++) for (let gx = 0; gx < 40; gx++) { const r = cam.unpAll((gx + 0.5) * w / 40, (gy + 0.5) * h / 24, ref[2]); n++; if (r.all.length > 1) two++; else if (r.all.length === 0) none++; } out.grid = { n, two, none }; }
    if (maq) { // the painter against a per-pixel z-buffer (the same measurement as tools/ui/test_xf_ui.js)
      const pl = M.plan(e.st.maqLM.model, cam, { w, h }).list, NN = w * h, pid = new Int32Array(NN).fill(-1), pz = new Float32Array(NN).fill(Infinity), zid = new Int32Array(NN).fill(-1), zz = new Float32Array(NN).fill(Infinity);
      for (let n = 0; n < pl.length; n++) { const q = pl[n].pts; for (const tri of [[0, 1, 2], [0, 2, 3]]) { const [A, B, C] = tri.map((k) => q[k]); const x0 = Math.max(0, Math.floor(Math.min(A[0], B[0], C[0]))), x1 = Math.min(w - 1, Math.ceil(Math.max(A[0], B[0], C[0]))), y0 = Math.max(0, Math.floor(Math.min(A[1], B[1], C[1]))), y1 = Math.min(h - 1, Math.ceil(Math.max(A[1], B[1], C[1])));
        const den = (B[1] - C[1]) * (A[0] - C[0]) + (C[0] - B[0]) * (A[1] - C[1]); if (Math.abs(den) < 1e-12) continue; const iA = 1 / A[2], iB = 1 / B[2], iC = 1 / C[2];
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const px = x + 0.5, py = y + 0.5, l1 = ((B[1] - C[1]) * (px - C[0]) + (C[0] - B[0]) * (py - C[1])) / den, l2 = ((C[1] - A[1]) * (px - C[0]) + (A[0] - C[0]) * (py - C[1])) / den, l3 = 1 - l1 - l2; if (l1 < -1e-9 || l2 < -1e-9 || l3 < -1e-9) continue;
          const z = 1 / (l1 * iA + l2 * iB + l3 * iC), p = y * w + x; pid[p] = n; pz[p] = z; if (z < zz[p]) { zz[p] = z; zid[p] = n; } } } }
      let covered = 0, diff = 0; for (let p = 0; p < NN; p++) { if (pid[p] < 0) continue; covered++; if (pid[p] === zid[p]) continue; if (pz[p] <= zz[p] * 1.001) continue; diff++; }
      out.zbuf = { prims: pl.length, covered, diff, pct: +(100 * diff / Math.max(1, covered)).toFixed(3) }; }
    return out; });
  const shoot = async (name) => { await page.locator('#stage figure:not([hidden]) canvas').first().screenshot({ path: path.join(RAW, name + '.png') }); };

  // ---- the maqueta ----
  await ev(() => window.__evo.setMode('stage')); await idle(); await page.click('#examples button[data-id="maqueta_5f_lectura"]'); await idle(); await idle();
  await page.waitForFunction(() => window.__evo.st.maqLM, null, { timeout: 120000 }); await idle(); await a.preset('stage'); await idle(); await click('#t-stageXf', true); await ev(() => window.__evo.redraw()); await idle();
  const all = await ev(() => window.__evo.st.maqLM.model.rooms.map((r) => ({ id: r.id, name: r.name })));
  for (const n of ROOMS) { const r = all.find((q) => q.name === n); await page.selectOption('#maqLamRoom', String(r.id)); await idle(); await ev(() => window.__evo.redraw()); await idle();
    for (const [k, st] of STATES) { await setState(st); await shoot(`${n}_${k}`); meta[`${n}_${k}`] = await measure(); } await setState(null); }
  // ---- dac_stage ----
  await ev(() => window.__evo.setMode('stage')); await idle(); await page.click('#examples button[data-id="dac_stage"]'); await idle(); await idle(); await a.preset('stage'); await idle(); await click('#t-stageXf', true); await ev(() => window.__evo.redraw()); await idle();
  for (const [k, st] of [STATES[0], STATES[2], STATES[4]]) { await setState(st); await shoot(`dac_stage_${k}`); meta[`dac_stage_${k}`] = await measure(); }
  fs.writeFileSync(path.join(RAW, 'meta.json'), JSON.stringify(meta, null, 1)); console.log('raw shots in', RAW, 'errors', a.errs.length, a.errs.slice(0, 3)); await a.browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
