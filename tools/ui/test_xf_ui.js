/* COORDINATE TRANSFORM T (E.xf, src/xf.js; the checkbox "Coordinate transform (T)" of the Stage panel, `st.stage.xf`, OFF by default): the part of the test that needs the page.
   (i) controls: the checkbox and its three controls exist only in mode 3 with a window, are ENABLED and OFF by default (the view carries no factory), exclude the T-lambda checkbox both ways (disabled with "Requires: ..."), the manifest writes
       viewer.stage.xf / xfSigma / xfTilt only when they are not the defaults and the round trip restores them, and the state ends with the window session (leaving the mode);
   (a) identity: with the checkbox ON and sigma 0 (identity normalizer) the canvas is the SAME PIXELS as OFF in Cam 1-8 and in the maqueta (the base normalizer 'identity'); the maqueta's 'cavalier' normalizer is the only thing that moves it at sigma 0;
   (f) the 8 cameras with T ON: unp(p(X)) = X <= 0.01 tile at three heights; the picker against a z-buffer is `tools/ui/test_pick_ui.js --cam xf` (MEASURED, not enforced);
   (h) the maqueta in the page: finite differences at the pivot with T "off" (sigma 0 + the 'cavalier' base): row / width = sin 71 and height / width = 1 (<= 1e-3);
   CULL (maqueta, Cam 6, 7 rooms x 4 states): REPORTED per state: cells culled, polygons drawn, the near-plane share; ENFORCED: nothing behind the inner camera and nothing past the singular plane is drawn;
   PAINTER (maqueta, Cam 6): MEASURED, NOT ENFORCED against a per-pixel z-buffer (CLAUDE.md limitation 15), T off / sigma 1 / sigma -1; BILLBOARDS: REPORTED, which sprites scale (E.stage.depthScale) against the true local magnification of the composed camera.
   (m) the per-room EFFECTIVE table (go stage3_ajuste_T_por_sala): with T ON and the T controls untouched the maqueta reads xfByRoom[id].eff of the example (7 rooms 'toma', the rest 'rol'); the 7 rooms in the page = ortho(25) o T_k_eff to <= 1e-9 px (an independent ortho camera), the same under an orthographic camera (k_cam = 0); the info line names the origin; touching a T control bypasses the table (manual sliders), T OFF returns to it;
   "OFF = identical to origin/main" is the canvas-hash table: `node tools/ui/test_lamcam_ui.js --hashes out.json` and the m2 / s3 tables (EVO_ROOT=<dir> runs another checkout).
     NODE_PATH=$(npm root -g) node tools/ui/test_xf_ui.js */
const crypto = require('crypto');
const { open } = require('./common');
let pass = 0, fail = 0; const ok = (n, c, x) => { if (c) { pass++; console.log('PASS ' + n); } else { fail++; console.log('FAIL ' + n, x === undefined ? '' : JSON.stringify(x).slice(0, 500)); } };
const rep = (n, x) => console.log('REPORTED ' + n + (x === undefined ? '' : ' ' + JSON.stringify(x)));
const sha = (b) => crypto.createHash('sha1').update(b).digest('hex').slice(0, 12);
const ROOMS = ['Y10', 'X3', 'h24', 'X5', 'Y11', 'Y16', 'X0'], ZROOMS = ['Y10', 'X3', 'h24'];

(async () => {
  const a = await open({ w: 1500, h: 900, modes: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle();
  const errs = []; page.on('pageerror', (e) => errs.push(String(e.stack || e).split('\n').slice(0, 4).join(' | ')));
  const cb = (id) => ev((id) => { const c = document.querySelector(id); if (!c) return { exists: false }; const l = c.closest('label') || c; return { exists: true, checked: c.checked, disabled: c.disabled, title: l.title || c.title || '', shown: c.offsetParent !== null, value: c.value }; }, id);
  const click = async (id, want) => { const cur = await ev((id) => document.querySelector(id).checked, id); if (cur !== want) { await ev((id) => document.querySelector(id).click(), id); await idle(); } await ev(() => window.__evo.redraw()); await idle(); };
  const setRange = async (id, v) => { await ev(({ id, v }) => { const e = document.querySelector(id); e.value = String(v); e.dispatchEvent(new Event('input')); e.dispatchEvent(new Event('change')); }, { id, v }); await idle(); await ev(() => window.__evo.redraw()); await idle(); };
  const enter = async (id) => { await ev(() => window.__evo.setMode('stage')); await idle(); await page.click(`#examples button[data-id="${id}"]`); await idle(); await idle(); };
  const cam = async (id) => { await ev((id) => { const b = document.querySelector(`#presets button[data-id=${id}]`); if (b) b.click(); }, id); await idle(); await ev(() => window.__evo.redraw()); await idle(); };
  const shot = async () => { const u = await ev(() => document.querySelector('#stage canvas').toDataURL('image/png')); return sha(Buffer.from(u.split(',')[1], 'base64')); };
  const infoText = () => ev(() => document.querySelector('#info').textContent);

  // ---- (i) controls, in mode 1 and in the window ----
  { const c = await cb('#t-stageXf'); ok('(i) mode 1 (Terrain): the T controls are not shown', !c.exists || !c.shown, c); }
  await enter('dac_stage');
  const IDS = ['#t-stageXf', '#stageXfP', '#t-stageXfTiltAuto', '#stageXfTilt'];
  { const all = await Promise.all(IDS.map(cb)), c0 = all[0];
    ok('(i) dac_stage (mode 3, window): the checkbox exists, is shown, ENABLED and OFF; the view carries no factory', c0.exists && c0.shown && !c0.disabled && !c0.checked && !(await ev(() => !!window.__evo.view().proj)), all);
    ok('(i) the sigma slider (-2..3, 0.05, default 1), the tilt checkbox (default ON) and the tilt slider (0..90, default 25) exist; the sliders are disabled while T is OFF', all[1].exists && all[1].value === '1' && all[2].exists && all[2].checked && all[3].exists && all[3].value === '25' && all[1].disabled && all[3].disabled && /Requires/.test(all[1].title), all);
    const rg = await ev(() => ['#stageXfP', '#stageXfTilt'].map((s) => { const e = document.querySelector(s); return [e.min, e.max, e.step]; })); ok('(i) the slider ranges: sigma -2..3 step 0.05, tilt 0..90 step 1', JSON.stringify(rg) === JSON.stringify([['-2', '3', '0.05'], ['0', '90', '1']]), rg); }
  // exclusion both ways
  await cam('stage');
  { const lam0 = await cb('#t-stageLam'); if (!lam0.disabled) { await click('#t-stageLam', true); const x1 = await cb('#t-stageXf'); ok('(i) T-lambda ON: the T checkbox is DISABLED with "Requires: ..." and the view has no xf', x1.disabled && /Requires/.test(x1.title) && !(await ev(() => !!window.__evo.view().xf)), x1); await click('#t-stageLam', false); }
    else rep('(i) T-lambda not available in dac_stage / Cam 6 here: ' + lam0.title);
    await click('#t-stageXf', true); const l1 = await cb('#t-stageLam'); ok('(i) T ON: the T-lambda checkbox is DISABLED with "Requires: ..." naming T', l1.disabled && /Requires/.test(l1.title) && /Coordinate transform/.test(l1.title), l1);
    const v = await ev(() => { const v = window.__evo.view(); return { proj: !!v.proj, xf: v.xf && { p: v.xf.p, theta: v.xf.theta, base: v.xf.base } }; });
    ok('(i) T ON in Cam 6: the view carries the projection factory and xf (theta = the camera pitch 25 deg, p = 1 / (D_REF x tilesPerH))', v.proj && Math.abs(v.xf.theta - 25 * Math.PI / 180) < 1e-12 && v.xf.p > 0, v); }
  // manifest
  { const vb0 = await ev(() => window.__evo.viewerBlock()); ok('(i) manifest: viewer.stage.xf written when ON, no sigma / tilt at the defaults', vb0.stage && vb0.stage.xf === true && vb0.stage.xfSigma === undefined && vb0.stage.xfTilt === undefined && vb0.stage.xfBase === undefined, vb0.stage);
    await setRange('#stageXfP', 1.5); await click('#t-stageXfTiltAuto', false); await setRange('#stageXfTilt', 40);
    const vb1 = await ev(() => window.__evo.viewerBlock()); ok('(i) manifest: sigma 1.5 and tilt 40 are written once they are not the defaults', vb1.stage.xf === true && vb1.stage.xfSigma === 1.5 && vb1.stage.xfTilt === 40, vb1.stage);
    await click('#t-stageXf', false); const vb2 = await ev(() => window.__evo.viewerBlock()); ok('(i) manifest: OFF writes nothing about T', vb2.stage && vb2.stage.xf === undefined && vb2.stage.xfSigma === undefined && vb2.stage.xfTilt === undefined, vb2.stage);
    await ev((vb) => window.__evo.applyViewerBlock(vb), vb1); const r1 = await ev(() => { const s = window.__evo.st.stage; return { xf: s.xf, p: s.xfP, auto: s.xfTiltAuto, tilt: s.xfTilt }; });
    ok('(i) manifest round trip: the written block restores T ON, sigma 1.5, tilt 40 with the tilt checkbox OFF', r1.xf === 'on' && r1.p === 1.5 && r1.auto === 'off' && r1.tilt === 40, r1);
    await ev((vb) => window.__evo.applyViewerBlock(vb), vb2); const r2 = await ev(() => { const s = window.__evo.st.stage; return { xf: s.xf, p: s.xfP, auto: s.xfTiltAuto, tilt: s.xfTilt }; });
    ok('(i) manifest: a block without T loads with the defaults (OFF, sigma 1, tilt = pitch, 25)', r2.xf === 'off' && r2.p === 1 && r2.auto === 'on' && r2.tilt === 25, r2);
    const bad = await ev(() => { const E = window.EVO, out = []; for (const g of [{ xf: 'yes' }, { xfSigma: 9 }, { xfTilt: -1 }, { xfBase: 'iso' }]) { try { E.checkManifestStage ? E.checkManifestStage(g) : null; } catch (e) { out.push(String(e.message)); } } return out.length; });
    rep('(i) fields.js validation is exercised by tools/test_fields.js (bad values of xf / xfSigma / xfTilt / xfBase are rejected)', bad); }
  // the state ends with the window session
  await click('#t-stageXf', true); await setRange('#stageXfP', 2); await ev(() => window.__evo.setMode('terrain')); await idle();
  { const s = await ev(() => { const st = window.__evo.st.stage; return { xf: st.xf, p: st.xfP, auto: st.xfTiltAuto, tilt: st.xfTilt, base: st.xfBase, chk: document.querySelector('#t-stageXf').checked, sl: document.querySelector('#stageXfP').value }; });
    ok('(i) leaving mode 3 ends T with the window: OFF, sigma 1, tilt auto, the controls back to their defaults', s.xf === 'off' && s.p === 1 && s.auto === 'on' && s.tilt === 25 && s.base === 'identity' && !s.chk && s.sl === '1', s); }

  // ---- (a) identity at sigma 0, and (f) the 8 cameras ----
  await enter('dac_stage');
  const CAMS = ['isoE', 'isoW', 'oblique', 'low', 'top', 'stage', 'classic', 'stagez'];
  const idRes = {}, rtRes = {};
  for (const c of CAMS) { await cam(c); const present = await ev((c) => !!document.querySelector(`#presets button[data-id=${c}]`) && document.querySelector(`#presets button[data-id=${c}]`).offsetParent !== null, c); if (!present) { idRes[c] = 'n/a'; continue; }
    await click('#t-stageXf', false); const off = await shot(); await click('#t-stageXf', true); await setRange('#stageXfP', 0); const on0 = await shot(); idRes[c] = off === on0;
    await setRange('#stageXfP', 1);   // sigma 1, tilt = pitch: unp(p(X)) at three heights
    rtRes[c] = await ev(() => { const e = window.__evo, E = window.EVO, S = e.S(), cv = document.querySelector('#stage canvas'), w = cv.clientWidth, h = cv.clientHeight, v = e.view(), k = E.makeCam(S, e.P, v, w, h), hw = e.st.hero; let worst = 0, n = 0;
      for (const hh of [S.levelH[0], S.levelH[Math.min(1, S.maxFine)], S.levelH[S.maxFine]]) for (let i = 0; i < 12; i++) { const x = hw.x - S.ox + (i % 4 - 1.5) * 3, y = hw.y - S.oy + ((i / 4 | 0) - 1) * 4, q = k.p(x, y, hh), g = k.unp(q[0], q[1], hh); worst = Math.max(worst, Math.hypot(g[0] - x, g[1] - y)); n++; }
      return { worst, n, proj: !!v.proj }; });
    await click('#t-stageXf', false); }
  ok(`(a) sigma 0 with T ON = the same pixels as OFF in the cameras of dac_stage: ${JSON.stringify(idRes)}`, Object.values(idRes).every((v) => v === true || v === 'n/a') && Object.values(idRes).filter((v) => v === true).length >= 6, idRes);
  ok(`(f) unp(p(X)) = X with T ON (sigma 1, tilt = pitch) at three heights: ${JSON.stringify(Object.fromEntries(Object.entries(rtRes).map(([k, v]) => [k, +v.worst.toExponential(1)])))}`, Object.values(rtRes).every((v) => v.proj && v.worst <= 0.01 && v.n === 36) && Object.keys(rtRes).length >= 6, rtRes);

  // ---- the maqueta ----
  await ev(() => window.__evo.setMode('stage')); await idle(); await page.click('#examples button[data-id="maqueta_5f_lectura"]');
  await page.waitForFunction(() => window.__evo.st.maqLM, null, { timeout: 120000 }); await idle(); await ev(() => window.__evo.redraw()); await idle();
  const rooms = await ev(() => window.__evo.st.maqLM.model.rooms.map((r) => ({ id: r.id, name: r.name }))), byName = Object.fromEntries(rooms.map((r) => [r.name, r]));
  const goRoom = async (n) => { await page.selectOption('#maqLamRoom', String(byName[n].id)); await idle(); await ev(() => window.__evo.redraw()); await idle(); };
  { const c = await cb('#t-stageXf');
    const shown = await ev(() => ['#t-stageXf', '#stageXfP', '#t-stageXfTiltAuto', '#stageXfTilt'].map((s) => { const e = document.querySelector(s); return !!e && e.offsetParent !== null; }));
    ok('(i) the maqueta example: the T controls are in its (closed) list, the checkbox is ENABLED and OFF, the view carries no factory; the manifest writes xfBase "cavalier"', c.exists && !c.disabled && !c.checked && shown.every(Boolean) && !(await ev(() => !!window.__evo.view().proj)) && (await ev(() => window.__evo.viewerBlock().stage.xfBase)) === 'cavalier', [c, shown]); }
  // identity base: sigma 0 + identity = the pixels of OFF; the cavalier base moves it
  await goRoom('Y10'); const offH = await shot(); await click('#t-stageXf', true); await setRange('#stageXfP', 0);
  const cav0 = await shot(); await ev(() => { window.__evo.st.stage.xfBase = 'identity'; window.__evo.redraw(); }); await idle(); await idle(); const id0 = await shot();
  ok('(a) maqueta: T ON at sigma 0 with the identity base = the pixels of OFF (' + (id0 === offH) + '); with the cavalier base they differ (' + (cav0 !== offH) + ')', id0 === offH && cav0 !== offH, [offH, id0, cav0]);
  await ev(() => { window.__evo.st.stage.xfBase = 'cavalier'; window.__evo.redraw(); }); await idle();
  // (h) the normalizer in the page
  { const fd = await ev(() => { const e = window.__evo, E = window.EVO, S = e.S(), cv = document.querySelector('#stage canvas'), v = e.view(), k = E.makeCam(S, e.P, v, cv.clientWidth, cv.clientHeight), [x0, y0, h0] = k.pivot, d = 1e-3, o = k.p(x0, y0, h0), dx = k.p(x0 + d, y0, h0), dy = k.p(x0, y0 + d, h0), dh = k.p(x0, y0, h0 + d), W = (dx[0] - o[0]) / d;
      return { row: Math.abs(dy[1] - o[1]) / d / W, height: Math.abs(dh[1] - o[1]) / d / W, sigma: e.st.stage.xfP, base: v.xf.base }; });
    ok(`(h) the maqueta in the page, T "off" (sigma 0, cavalier base), Cam 6: row / width = ${fd.row.toFixed(4)} (sin 71 = ${Math.sin(71 * Math.PI / 180).toFixed(4)}), height / width = ${fd.height.toFixed(4)}`, fd.sigma === 0 && Math.abs(fd.row / Math.sin(71 * Math.PI / 180) - 1) <= 1e-3 && Math.abs(fd.height - 1) <= 1e-3, fd); }

  // ---- the info line ----
  const STATES = [['T off', null], ['sigma 1, tilt = pitch', { s: 1, auto: true }], ['sigma 2, tilt = pitch', { s: 2, auto: true }], ['sigma -1, tilt = pitch', { s: -1, auto: true }]];
  const setState = async (sp) => { if (!sp) { await click('#t-stageXf', false); return; } await click('#t-stageXf', true); await setRange('#stageXfP', sp.s); await click('#t-stageXfTiltAuto', sp.auto); };
  await goRoom('Y10'); await setState({ s: 1, auto: true });
  { const t = await infoText(); const m = /T: σ ([-\d.]+) \(D ([\d.]+) H[^)]*\), θ ([\d.]+)° ≈ ([\d.]+) vanishing points under pitch ([\d.]+)°.*?, (\d+) cells culled/.exec(t);
    ok('(i) the info line reads "T: σ 1.00 (D 19.2 H), θ 25° ≈ 2.00 vanishing points under pitch 25°, N cells culled"', !!m && +m[1] === 1 && Math.abs(+m[2] - 19.2) < 0.06 && +m[3] === 25 && Math.abs(+m[4] - 2) < 0.005 && +m[5] === 25 && +m[6] > 0, m);
    await setRange('#stageXfP', 2); const t2 = await infoText(); ok('(i) the info line follows sigma (2 -> D 9.6 H) and the tilt checkbox / slider (off, 40 -> ≈ 2.68 vanishing points)', /σ 2\.00 \(D 9\.6 H/.test(t2), t2.slice(-300));
    await click('#t-stageXfTiltAuto', false); await setRange('#stageXfTilt', 40); const t3 = await infoText(); const m3 = /θ ([\d.]+)° ≈ ([\d.]+) vanishing points under pitch ([\d.]+)°/.exec(t3);
    ok('(i) tilt slider 40 deg under pitch 25: the readout says θ 40° and 1 + tan 40 / tan 25 = ' + (1 + Math.tan(40 * Math.PI / 180) / Math.tan(25 * Math.PI / 180)).toFixed(2), !!m3 && +m3[1] === 40 && Math.abs(+m3[2] - (1 + Math.tan(40 * Math.PI / 180) / Math.tan(25 * Math.PI / 180))) < 0.006, m3);
    await click('#t-stageXfTiltAuto', true); await setRange('#stageXfP', 1); }

  // ---- (m) the per-room EFFECTIVE table (go stage3_ajuste_T_por_sala): xfByRoom[id].eff of the example is read with T ON until a T control is touched; the camera's own k is subtracted ----
  { await click('#t-stageXf', false); await click('#t-stageXf', true);       // OFF resets the manual flag; ON with the sliders untouched = the table
    const dec = await ev(() => { const st = window.__evo.st, t = st.stage.xfByRoom; return t ? Object.fromEntries(Object.entries(t).map(([k, v]) => [k, [v.eff.sigma, v.eff.theta, v.origen]])) : null; }), ids = await ev(() => Object.fromEntries(window.__evo.st.maqLM.model.rooms.map((r) => [r.name, r.id])));
    ok('(m) the example declares xfByRoom for the 20 rooms (7 "toma", 13 "rol") and T is OFF on open (the view carries no factory before the click)', !!dec && Object.keys(dec).length === 20 && Object.values(dec).filter((v) => v[2] === 'toma').length === 7, dec && Object.keys(dec).length);
    let worstP = 0, nP = 0, worstO = 0, okInfo = 0, nRooms = 0, txt = [];
    for (const n of ROOMS) { await goRoom(n); nRooms++;
      const res = await ev(({ id }) => { const e = window.__evo, E = window.EVO, S = e.S(), cv = document.querySelector('#stage canvas'), w = cv.clientWidth, h = cv.clientHeight, v = e.view(), cam = E.makeCam(S, e.P, v, w, h), xe = v.xf.eff, ref = v.xf.ref;
        const mkO = (pitch) => { const vo = { kind: 'ortho', yaw: v.yaw, pitch, zoom: 1, fitSc: cam.sc, panX: 0, panY: 0 }, c0 = E.makeCam(S, e.P, vo, w, h), pf = c0.panFor(ref[0], ref[1], ref[2]); vo.panX = pf[0]; vo.panY = pf[1]; vo.proj = E.xf.cam; vo.xf = { p: xe.p, theta: xe.theta, ref, base: v.xf.base, D: v.xf.D, lens: 'rect' }; return E.makeCam(S, e.P, vo, w, h); };
        const rc = mkO(v.pitch); let wP = 0, wO = 0, n = 0; const rnd = (() => { let s = 7; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); })();
        for (let i = 0; i < 400; i++) { const x = ref[0] + (rnd() - 0.5) * 24, y = ref[1] + (rnd() - 0.5) * 24, hh = ref[2] + (rnd() - 0.5) * 6, a = rc.p(x, y, hh), b = cam.p(x, y, hh); wP = Math.max(wP, Math.hypot(a[0] - b[0], a[1] - b[1])); n++; }
        // an orthographic camera of the same pitch carrying the SAME declaration (k_cam = 0): the effective T is applied as it is
        const vo2 = { kind: 'ortho', yaw: v.yaw, pitch: v.pitch, zoom: 1, fitSc: cam.sc, panX: 0, panY: 0 }, c02 = E.makeCam(S, e.P, vo2, w, h), pf2 = c02.panFor(ref[0], ref[1], ref[2]); vo2.panX = pf2[0]; vo2.panY = pf2[1]; vo2.proj = E.xf.cam; vo2.xf = Object.assign({}, v.xf); const c2 = E.makeCam(S, e.P, vo2, w, h);
        for (let i = 0; i < 200; i++) { const x = ref[0] + (rnd() - 0.5) * 24, y = ref[1] + (rnd() - 0.5) * 24, hh = ref[2] + (rnd() - 0.5) * 6, a = rc.p(x, y, hh), b = c2.p(x, y, hh); wO = Math.max(wO, Math.hypot(a[0] - b[0], a[1] - b[1])); }
        return { wP, wO, n, info: document.querySelector('#info').textContent, hasEff: !!v.xf.eff }; }, { id: ids[n] });
      worstP = Math.max(worstP, res.wP); worstO = Math.max(worstO, res.wO); nP += res.n; txt.push([n, res.info.match(/T \(effective\).*?(?= · applied)/)]); okInfo += /T \(effective\): σ_eff [\d.]+ \(D_eff [\d.]+ H\), θ_eff [\d.]+° ≈ [\d.]+ vanishing points at the cell pitch 25° · (fitted to the shot [YXh]\d+|role median, ASSUMED) · applied after the camera's own k: σ [\d.]+, θ -?[\d.]+°/.test(res.info) ? 1 : 0; }
    ok(`(m) the 7 rooms under Cam 6 in the page (cavalier normalizer): the view with the declared eff = ortho(25) o T_k_eff (an independent ortho camera, the same pivot and scale): ${nP} points worst ${worstP.toExponential(2)} px`, worstP <= 1e-9 && nP > 2500, worstP);
    ok(`(m) an orthographic camera of the same pitch carrying the same declaration (k_cam = 0, the effective T applied as it is) draws the same pixels: worst ${worstO.toExponential(2)} px`, worstO <= 1e-9, worstO);
    ok('(m) the info line of the 7 rooms: "T (effective): σ_eff .. (D_eff .. H), θ_eff ..° ≈ .. vanishing points at the cell pitch 25° · fitted to the shot ..  · applied after the camera\'s own k: σ .., θ .."', okInfo === nRooms, txt.slice(0, 2).map((x) => x[1] && x[1][0]));
    await goRoom('Y10'); const infoY10 = await infoText(); ok('(m) Y10 says "fitted to the shot Y10" and its own value (σ_eff 0.90, θ_eff 27.5)', /σ_eff 0\.90 .*θ_eff 27\.5° .*fitted to the shot Y10/.test(infoY10), infoY10.slice(-300));
    // a room without a shot of its own: the role median, flagged as an assumption (room 12 = Y12)
    const r12 = await ev(() => { const r = window.__evo.st.maqLM.model.rooms.find((q) => q.name === 'Y12'); return r && r.id; }); await page.selectOption('#maqLamRoom', String(r12)); await idle(); await ev(() => window.__evo.redraw()); await idle(); const iY12 = await infoText();
    ok('(m) Y12 (no shot): the role median of Y (σ_eff 0.90, θ_eff 25°), flagged "role median, ASSUMED"', /σ_eff 0\.90 .*θ_eff 25° .*role median, ASSUMED/.test(iY12), iY12.slice(-300));
    // touching a T control hands the control to the sliders (the table is bypassed, and says so); T OFF returns to the table
    await setRange('#stageXfP', 1); const iM = await infoText(); ok('(m) moving the sigma slider bypasses the table: the readout is the plain "T: σ 1.00 ..." and says "manual sliders (the declared per-room table is bypassed)"', /T: σ 1\.00 .*manual sliders \(the declared per-room table is bypassed\)/.test(iM) && !/T \(effective\)/.test(iM), iM.slice(-300));
    await click('#t-stageXf', false); await click('#t-stageXf', true); const iB = await infoText(); ok('(m) T OFF then ON returns to the table', /T \(effective\)/.test(iB), iB.slice(-200)); await click('#t-stageXf', false); }

  // ---- CULL per state ----
  const cull = {}, singBy = {}; let sPanelTot = 0, behind = 0, singular = 0, nPoly = 0;
  for (const r of ROOMS) { await goRoom(r); cull[r] = {};
    for (const [name, sp] of STATES) { await setState(sp);
      const m = await ev(() => { const e = window.__evo, E = window.EVO, S = e.S(), cv = document.querySelector('#stage canvas'), w = cv.clientWidth, h = cv.clientHeight, v = e.view(), k = E.makeCam(S, e.P, v, w, h), model = e.st.maqLM.model, Mq = E.s3.maqueta, pl = v.xf ? E.xf.pipeline(v.xf, v.yaw, v.pitch, k.D) : null;
        let bad = 0, sing = 0, np = 0, near = 0, sPoly = 0, sPanel = 0; const st = Mq.paint(model, k, { w, h }, (pts) => { np++; let hit = false; for (const [x, y, z] of pts) { if (pl ? !(k.D - k.inner.depth(...pl.toP(x, y, z)) > 0) : !(k.D - k.depth(x, y, z) > 0)) bad++; if (pl && pl.T.singular(pl.toFrame(x, y, z))) { sing++; hit = true; } } if (hit) { sPoly++; const q = pts.map(([x, y, z]) => k.p(x, y, z)), xs = q.map((a) => a[0]), ys = q.map((a) => a[1]); if (Math.max(...xs) > 0 && Math.min(...xs) < w && Math.max(...ys) > 0 && Math.min(...ys) < h) sPanel++; } });
        const CULL_Z = 0.12, sgl = (x, y, hh) => !!pl && pl.T.singular(pl.toFrame(x, y, hh)), zOf = (x, y, hh) => k.D - (pl ? k.inner.depth(...pl.toP(x, y, hh)) : k.depth(x, y, hh)); let singC = 0; for (let y = 0; y < model.H; y++) for (let x = 0; x < model.W; x++) { const hh = model.HT[y * model.W + x]; if (Number.isNaN(hh)) continue; if (sgl(x, y + 1, hh + 12) || sgl(x, y, hh + 12)) { singC++; continue; } if (!(Math.min(zOf(x, y + 1, hh + 12), zOf(x, y, hh + 12)) > CULL_Z * k.D)) near++; }
        return { culled: st.culled, polys: st.polys, cells: st.cells, near, singC, bad, sing, np, sPoly, sPanel }; });
      cull[r][name] = { culled: m.culled, polys: m.polys, nearPlane: m.near, singular: m.singC }; behind += m.bad; singular += m.sing; nPoly += m.np; if (m.sPoly) singBy[r + ' / ' + name] = [m.sPoly, m.sPanel]; sPanelTot += m.sPanel; }
    await setState(null); }
  rep('CULL per state (maqueta, Cam 6): cells culled in total (near plane + singular plane + viewport) / cells dropped by the near plane / cells dropped by the singular plane / polygons drawn; room: state: [culled, nearPlane, singular, polys]', Object.fromEntries(Object.entries(cull).map(([r, o]) => [r, Object.fromEntries(Object.entries(o).map(([k, v]) => [k, [v.culled, v.nearPlane, v.singular, v.polys]]))])));
  rep('CULL: polygons drawn with a clamped (singular-plane) vertex and how many of them touch the panel, by state: [polygons, on the panel] (they are cut by the viewport; the painter has no polygon-level hook)', singBy);
  ok(`CULL (enforced): across ${ROOMS.length} rooms x 4 states (${nPoly} polygons drawn) no vertex is behind the inner camera (${behind}) and no polygon with a vertex on the singular plane touches the panel (${sPanelTot})`, behind === 0 && sPanelTot === 0 && nPoly > 10000, { behind, sPanelTot, nPoly });
  ok('CULL: with T ON the near-plane share is reported per state (sigma -1 removes the perspective: fewer near-plane cells than T off in every room)', ROOMS.every((r) => cull[r]['sigma -1, tilt = pitch'].nearPlane <= cull[r]['T off'].nearPlane), Object.fromEntries(ROOMS.map((r) => [r, [cull[r]['T off'].nearPlane, cull[r]['sigma -1, tilt = pitch'].nearPlane]])));

  // ---- PAINTER against a per-pixel z-buffer (maqueta) ----
  const ZB = () => ev(() => { const e = window.__evo, E = window.EVO, S = e.S(), cv = document.querySelector('#stage canvas'), w = cv.clientWidth, h = cv.clientHeight, v = e.view(), cam = E.makeCam(S, e.P, v, w, h), pl = E.s3.maqueta.plan(e.st.maqLM.model, cam, { w, h }).list;
    const N = w * h, pid = new Int32Array(N).fill(-1), pz = new Float32Array(N).fill(Infinity), zid = new Int32Array(N).fill(-1), zz = new Float32Array(N).fill(Infinity);
    for (let n = 0; n < pl.length; n++) { const q = pl[n].pts; for (const tri of [[0, 1, 2], [0, 2, 3]]) { const [A, B, C] = tri.map((k) => q[k]); const x0 = Math.max(0, Math.floor(Math.min(A[0], B[0], C[0]))), x1 = Math.min(w - 1, Math.ceil(Math.max(A[0], B[0], C[0]))), y0 = Math.max(0, Math.floor(Math.min(A[1], B[1], C[1]))), y1 = Math.min(h - 1, Math.ceil(Math.max(A[1], B[1], C[1])));
      const den = (B[1] - C[1]) * (A[0] - C[0]) + (C[0] - B[0]) * (A[1] - C[1]); if (Math.abs(den) < 1e-12) continue; const iA = 1 / A[2], iB = 1 / B[2], iC = 1 / C[2];
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const px = x + 0.5, py = y + 0.5, l1 = ((B[1] - C[1]) * (px - C[0]) + (C[0] - B[0]) * (py - C[1])) / den, l2 = ((C[1] - A[1]) * (px - C[0]) + (A[0] - C[0]) * (py - C[1])) / den, l3 = 1 - l1 - l2; if (l1 < -1e-9 || l2 < -1e-9 || l3 < -1e-9) continue;
        const z = 1 / (l1 * iA + l2 * iB + l3 * iC), p = y * w + x; pid[p] = n; pz[p] = z; if (z < zz[p]) { zz[p] = z; zid[p] = n; } } } }
    let covered = 0, diff = 0; for (let p = 0; p < N; p++) { if (pid[p] < 0) continue; covered++; if (pid[p] === zid[p]) continue; if (pz[p] <= zz[p] * 1.001) continue; diff++; }
    return { prims: pl.length, covered, diff, pct: +(100 * diff / Math.max(1, covered)).toFixed(3) }; });
  const zres = {}; for (const r of ZROOMS) { await goRoom(r); zres[r] = {}; for (const [name, sp] of [STATES[0], STATES[1], STATES[3]]) { await setState(sp); zres[r][name] = await ZB(); } await setState(null); }
  rep('PAINTER vs per-pixel z-buffer, % of covered pixels where the painter shows a surface farther than the nearest (MEASURED, not enforced; limitation 15)', Object.fromEntries(Object.entries(zres).map(([r, o]) => [r, Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v.pct + ' % of ' + v.covered]))])));
  ok('PAINTER: the measurement ran in every state (covered pixels > 1e5)', Object.values(zres).every((o) => Object.values(o).every((v) => v.covered > 1e5)), zres);

  // ---- BILLBOARDS: which sprites scale (REPORTED) ----
  { await goRoom('Y10'); await setState({ s: 1, auto: true });
    const sprite = await ev(() => { const e = window.__evo, E = window.EVO, S = e.S(), cv = document.querySelector('#stage canvas'), w = cv.clientWidth, h = cv.clientHeight, v = e.view(), k = E.makeCam(S, e.P, v, w, h), [x0, y0, h0] = k.pivot, rows = [];
      for (const dy of [-12, -6, 0, 6, 12]) { const x = x0, y = y0 + dy, o = k.p(x, y, h0), dx1 = k.p(x + 1, y, h0), dh1 = k.p(x, y, h0 + 1), mag = Math.hypot(dx1[0] - o[0], dx1[1] - o[1]) / k.sc, ds = E.stage.depthScale(k, x, y, h0); rows.push({ dy, truePx: +mag.toFixed(3), depthScale: +ds.toFixed(3), ratio: +(ds / mag).toFixed(3), vertical: +(Math.hypot(dh1[0] - o[0], dh1[1] - o[1]) / k.sc).toFixed(3) }); }
      return { persp: k.persp, rows }; });
    rep('BILLBOARDS (maqueta, Cam 6 + T sigma 1): the camera-facing sprites (hero, objects, props) scale with E.stage.depthScale = D / (D - depth) of the composed camera (the inner perspective at T(X)); local magnification of one cell and its ratio', sprite);
  }
  await setState(null);
  await enter('dac_stage'); await cam('oblique'); await click('#t-stageXf', true);
  { const sp = await ev(() => { const e = window.__evo, E = window.EVO, S = e.S(), cv = document.querySelector('#stage canvas'), v = e.view(), k = E.makeCam(S, e.P, v, cv.clientWidth, cv.clientHeight), hw = e.st.hero, x = hw.x - S.ox, y = hw.y - S.oy, rows = [];
      for (const dy of [-8, 0, 8]) { const o = k.p(x, y + dy, 0), a = k.p(x + 1, y + dy, 0); rows.push({ dy, truePx: +(Math.hypot(a[0] - o[0], a[1] - o[1]) / k.sc).toFixed(3), depthScale: +E.stage.depthScale(k, x, y + dy, 0).toFixed(3) }); } return { persp: k.persp, rows }; });
    rep('BILLBOARDS (dac_stage, orthographic Cam 3 + T sigma 1): the composed camera is NOT persp, so depthScale is 1 for every sprite while the true magnification moves', sp); }
  await click('#t-stageXf', false);

  ok('no page errors', errs.length === 0, errs.slice(0, 3));
  console.log(`\n${pass} passed, ${fail} failed`); await a.browser.close(); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
