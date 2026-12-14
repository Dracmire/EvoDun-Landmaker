/* STAGE 3 · MAQUETA 5F (READING) (example `maqueta_5f_lectura` of mode 3, src/s3/maqueta.js + the branch of src/ui.js; go stage3_maqueta_lam): the part of the test that needs the page.
   (a) the example opens with the checkbox "HD-2D projection" OFF and ENABLED, Cam 6, one panel, and offers only its own controls (Cam 6 alone, no techniques, no Compare, the room list, Previous / Next, the checkbox); the manifest writes viewer.stage.lam only when ON;
   (b) OFF = the Cam 6 projection of the drawing (the view carries no factory); with lambda = 1 ON gives the SAME PIXELS as OFF (lambda 1 IS Cam 6) in every room;
   (c) the lambda of the view in each of the 20 rooms (checkbox ON) = the one of the initial of its name; the hero stands on the hero cell of the room (walkable cell of the modal floor height nearest to the centroid) and does not walk (arrow keys, a click on the panel);
   (d) the painter against a per-pixel z-buffer on 5 rooms, OFF and ON: MEASURED, NOT ENFORCED (CLAUDE.md limitation 15: under perspective a tile order is not an exact depth order); the same primitives (E.s3.maqueta.plan) are rasterised twice at the pixel centres, painter order (last wins)
       and nearest wins; a pixel counts as different when the painter's surface is farther than the nearest one by more than 0.1 %;
   (e) the hero's centre is at the centre of the panel in every room with the checkbox OFF and ON (the clamped ones are REPORTED), the share of the panel height is 0.097; OFF / ON difference per room (% of pixels that change by more than 24 levels) and the cost per frame are REPORTED;
   (f) leaving the example gives the DAC3 window back (no stand-in shape left, no page error).
     NODE_PATH=$(npm root -g) node tools/ui/test_maqueta_lam_ui.js */
const crypto = require('crypto');
const { open } = require('./common');
let pass = 0, fail = 0; const ok = (n, c, x) => { if (c) { pass++; console.log('PASS ' + n); } else { fail++; console.log('FAIL ' + n, x === undefined ? '' : JSON.stringify(x).slice(0, 500)); } };
const rep = (n, x) => console.log('REPORTED ' + n + (x === undefined ? '' : ' ' + JSON.stringify(x)));
const ZROOMS = ['Y10', 'Y16', 'h24', 'X0', 'X5'];   // the 5 rooms of the z-buffer measurement

(async () => {
  const a = await open({ w: 1500, h: 900, modes: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle();
  const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
  await ev(() => window.__evo.setMode('stage')); await idle(); await page.click('#examples button[data-id="maqueta_5f_lectura"]');
  await page.waitForFunction(() => window.__evo.st.maqLM, null, { timeout: 120000 }); await idle(); await ev(() => window.__evo.redraw()); await idle();
  const lamClick = async (want) => { const cur = await ev(() => document.querySelector('#t-stageLam').checked); if (cur !== want) { await ev(() => document.querySelector('#t-stageLam').click()); await idle(); } await ev(() => window.__evo.redraw()); await idle(); };
  const goRoom = async (id) => { await page.selectOption('#maqLamRoom', String(id)); await idle(); await ev(() => window.__evo.redraw()); await idle(); };
  const rooms = await ev(() => window.__evo.st.maqLM.model.rooms.map((r) => ({ id: r.id, name: r.name, cell: r.cell, lam: r.lam, z: r.z, hero: r.hero })));
  const byName = Object.fromEntries(rooms.map((r) => [r.name, r]));
  const STATE = () => { const e = window.__evo, st = e.st, v = e.view(), cv = document.querySelector('#stage canvas'), h = e.O.hero, S = e.S(), i = S ? Math.floor(st.hero.y) * S.W + Math.floor(st.hero.x) : -1;
    return { idx: st.stageIdx, hero: st.hero, cell: i, room: S && S.heroRoom ? S.heroRoom.get(i) : null, lam: st.stage.lam, hasProj: !!v.proj, vlam: v.lam, w: cv.clientWidth, h: cv.clientHeight, centre: h && h.stats ? h.stats.centre : null, hpx: h && h.stats ? h.stats.hpx : null, clamped: !!st.stageClamp, feet: h ? h.feet : null, stats: st.maqLMStats ? { cells: st.maqLMStats.cells, pillars: st.maqLMStats.pillars, polys: st.maqLMStats.polys, ms: st.maqLMStats.ms } : null }; };
  const shot = async () => { const u = await ev(() => document.querySelector('#stage canvas').toDataURL('image/png')); return Buffer.from(u.split(',')[1], 'base64'); }; // the canvas bitmap itself (element screenshots are not byte-stable between identical states)

  // ---- (a) ----
  const c0 = await ev(() => { const c = document.querySelector('#t-stageLam'), vis = (s) => { const e = document.querySelector(s); return !!e && e.offsetParent !== null; };
    return { exists: !!c, checked: c && c.checked, disabled: c && c.disabled, shown: c && c.offsetParent !== null, preset: window.__evo.st.preset, panels: [...document.querySelectorAll('#stage figure')].filter((f) => !f.hidden).length, room: vis('#maqLamRoom'), prev: vis('#stagePrev'), next: vis('#stageNext'),
      cams: [...document.querySelectorAll('#presets button')].filter((b) => b.offsetParent !== null).map((b) => b.dataset.id), techs: [...document.querySelectorAll('#techs button')].filter((b) => b.offsetParent !== null).length, compare: vis('#mode'), hasProj: !!window.__evo.view().proj, info: document.querySelector('#info').textContent.slice(0, 140) }; });
  ok('(a) the example opens with the checkbox present, ENABLED and OFF, in Cam 6, one panel, no projection factory in the view', c0.exists && c0.shown && !c0.disabled && !c0.checked && c0.preset === 'stage' && c0.panels === 1 && !c0.hasProj, c0);
  ok('(a) it offers only its controls: Cam 6 alone, no techniques, no Compare, the room list and Previous / Next', c0.cams.join() === 'stage' && c0.techs === 0 && !c0.compare && c0.room && c0.prev && c0.next, c0);
  const vbOff = await ev(() => window.__evo.viewerBlock()); await lamClick(true); const vbOn = await ev(() => window.__evo.viewerBlock()); await lamClick(false);
  ok('(a) manifest: viewer.stage.lam only when ON', vbOn.stage && vbOn.stage.lam === true && (!vbOff.stage || vbOff.stage.lam === undefined), { on: vbOn.stage, off: vbOff.stage });
  ok('(a) the room list has the 20 rooms in the order of the window', (await ev(() => [...document.querySelectorAll('#maqLamRoom option')].map((o) => o.textContent).join())) === rooms.map((r) => r.name).join());

  // ---- (c) the hero in every room, the lambda of the view, no walking ----
  const per = {}; let heroOk = 0, lamOk = 0, ctrOff = [], ctrOn = [], shareOff = [], shareOn = [], ms = [];
  const hash = (b) => crypto.createHash('sha1').update(b).digest('hex').slice(0, 10);
  for (const r of rooms) { await lamClick(false); await goRoom(r.id); const s0 = await ev(STATE), p0 = await shot(); await lamClick(true); const s1 = await ev(STATE), p1 = await shot();
    per[r.name] = { off: s0, on: s1, pngOff: p0, pngOn: p1 };
    if (s0.cell === r.cell && s0.room === r.id && s0.feet === r.hero.feet && s0.idx === rooms.indexOf(r)) heroOk++;
    if (s1.hasProj && s1.vlam === r.lam && !s0.hasProj) lamOk++;
    ctrOff.push(Math.hypot(s0.centre[0] - s0.w / 2, s0.centre[1] - s0.h / 2)); ctrOn.push(Math.hypot(s1.centre[0] - s1.w / 2, s1.centre[1] - s1.h / 2)); shareOff.push(s0.hpx / s0.h); shareOn.push(s1.hpx / s1.h); ms.push(s0.stats.ms, s1.stats.ms); }
  ok(`(c) the hero stands on the hero cell of its room (walkable, modal floor height, nearest to the centroid) in ${heroOk} of ${rooms.length} rooms, at that floor's height`, heroOk === rooms.length);
  ok(`(c) with the checkbox ON the lambda of the view is the one of the initial in ${lamOk} of ${rooms.length} rooms; OFF carries no factory`, lamOk === rooms.length);
  { await lamClick(false); await goRoom(byName.X3.id); const before = await ev(() => JSON.stringify(window.__evo.st.hero)); for (const k of ['ArrowRight', 'ArrowUp', 'ArrowLeft', 'ArrowDown', 'd', 'w']) { await page.keyboard.press(k); await idle(); }
    const box = await page.locator('#stage canvas').first().boundingBox(); await page.mouse.click(box.x + box.width * 0.3, box.y + box.height * 0.7); await idle(); const after = await ev(() => JSON.stringify(window.__evo.st.hero));
    ok('(c) the hero does not walk: arrow keys and a click on the panel leave it where it is', before === after, { before, after }); }

  // ---- (b) lambda 1 ON = OFF, pixel for pixel ----
  { let same = 0, total = 0; const byRoom = {}; await ev(() => { window.__evo.st.stage.lambdaByRoom = Object.fromEntries(window.__evo.st.maqLM.model.rooms.map((r) => [r.id, 1])); });
    for (const r of rooms) { await lamClick(false); await goRoom(r.id); const off = await shot(); await lamClick(true); const on = await shot(); const eq = off.equals(on); if (eq) same++; byRoom[r.name] = eq ? 0 : 1; total++; }
    ok(`(b) lambda = 1 ON gives the SAME PIXELS as OFF in ${same} of ${total} rooms (canvas bitmaps, byte for byte)`, same === total, byRoom);
    await ev(() => { const L = {}; for (const r of window.__evo.st.maqLM.model.rooms) L[r.id] = r.lam; window.__evo.st.stage.lambdaByRoom = L; }); }
  const per2 = (arr) => ({ mean: +(arr.reduce((p, q) => p + q, 0) / arr.length).toFixed(2), max: +Math.max(...arr).toFixed(2) });
  // ---- (e) ----
  const cl = rooms.filter((r) => per[r.name].off.clamped || per[r.name].on.clamped).map((r) => r.name), nc = rooms.filter((r) => !per[r.name].off.clamped && !per[r.name].on.clamped);
  const worstOff = Math.max(...nc.map((r) => Math.hypot(per[r.name].off.centre[0] - per[r.name].off.w / 2, per[r.name].off.centre[1] - per[r.name].off.h / 2))), worstOn = Math.max(...nc.map((r) => Math.hypot(per[r.name].on.centre[0] - per[r.name].on.w / 2, per[r.name].on.centre[1] - per[r.name].on.h / 2)));
  ok(`(e) the hero's centre is at the centre of the panel in the ${nc.length} unclamped rooms (OFF worst ${worstOff.toFixed(3)} px, ON worst ${worstOn.toFixed(3)} px)`, worstOff < 0.5 && worstOn < 0.5, { worstOff, worstOn });
  rep('(e) rooms where the clamp (near side / sides of the map) moves the hero off the centre', cl.map((n) => ({ room: n, offPx: +Math.hypot(per[n].off.centre[0] - per[n].off.w / 2, per[n].off.centre[1] - per[n].off.h / 2).toFixed(1), onPx: +Math.hypot(per[n].on.centre[0] - per[n].on.w / 2, per[n].on.centre[1] - per[n].on.h / 2).toFixed(1) })));
  const sh = shareOff.concat(shareOn); ok(`(e) the hero is 0.097 of the panel height (min ${Math.min(...sh).toFixed(4)}, max ${Math.max(...sh).toFixed(4)} over 40 states)`, Math.abs(Math.min(...sh) - 0.097) < 0.002 && Math.abs(Math.max(...sh) - 0.097) < 0.002, { min: Math.min(...sh), max: Math.max(...sh) });
  rep('(e) cost per frame (the painter, ms, 40 states)', per2(ms)); rep('(e) the panel', { w: per[rooms[0].name].off.w, h: per[rooms[0].name].off.h });
  rep('(e) cells / polygons drawn per frame (min .. max over 20 rooms, OFF)', { cells: [Math.min(...rooms.map((r) => per[r.name].off.stats.cells)), Math.max(...rooms.map((r) => per[r.name].off.stats.cells))], polys: [Math.min(...rooms.map((r) => per[r.name].off.stats.polys)), Math.max(...rooms.map((r) => per[r.name].off.stats.polys))] });
  // OFF / ON difference per room (the screenshots of (c)): % of pixels that change by more than 24 levels, computed in the page from the two PNGs
  const diffPct = {}; for (const r of rooms) { const [a1, b1] = [per[r.name].pngOff, per[r.name].pngOn].map((b) => b.toString('base64'));
    diffPct[r.name] = await ev(async ({ a1, b1 }) => { const load = (b64) => new Promise((res) => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); res(x.getImageData(0, 0, c.width, c.height).data); }; im.src = 'data:image/png;base64,' + b64; });
      const A = await load(a1), B = await load(b1); let n = 0; for (let i = 0; i < A.length; i += 4) if (Math.max(Math.abs(A[i] - B[i]), Math.abs(A[i + 1] - B[i + 1]), Math.abs(A[i + 2] - B[i + 2])) > 24) n++; return +(100 * n / (A.length / 4)).toFixed(2); }, { a1, b1 }); }
  rep('(e) OFF / ON: % of the panel pixels that change by more than 24 levels, per room', diffPct);

  // ---- (d) the painter against a z-buffer ----
  const ZB = async (name, lamOn) => { await lamClick(lamOn); await goRoom(byName[name].id);
    return ev(() => { const e = window.__evo, E = window.EVO, S = e.S(), cv = document.querySelector('#stage canvas'), w = cv.clientWidth, h = cv.clientHeight, v = e.view(), cam = E.makeCam(S, e.P, v, w, h), pl = E.s3.maqueta.plan(e.st.maqLM.model, cam, { w, h }).list;
      const N = w * h, pid = new Int32Array(N).fill(-1), pz = new Float32Array(N).fill(Infinity), zid = new Int32Array(N).fill(-1), zz = new Float32Array(N).fill(Infinity);
      for (let n = 0; n < pl.length; n++) { const q = pl[n].pts; for (const tri of [[0, 1, 2], [0, 2, 3]]) { const [A, B, C] = tri.map((k) => q[k]); const x0 = Math.max(0, Math.floor(Math.min(A[0], B[0], C[0]))), x1 = Math.min(w - 1, Math.ceil(Math.max(A[0], B[0], C[0]))), y0 = Math.max(0, Math.floor(Math.min(A[1], B[1], C[1]))), y1 = Math.min(h - 1, Math.ceil(Math.max(A[1], B[1], C[1])));
        const den = (B[1] - C[1]) * (A[0] - C[0]) + (C[0] - B[0]) * (A[1] - C[1]); if (Math.abs(den) < 1e-12) continue; const iA = 1 / A[2], iB = 1 / B[2], iC = 1 / C[2];
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const px = x + 0.5, py = y + 0.5, l1 = ((B[1] - C[1]) * (px - C[0]) + (C[0] - B[0]) * (py - C[1])) / den, l2 = ((C[1] - A[1]) * (px - C[0]) + (A[0] - C[0]) * (py - C[1])) / den, l3 = 1 - l1 - l2; if (l1 < -1e-9 || l2 < -1e-9 || l3 < -1e-9) continue;
          const z = 1 / (l1 * iA + l2 * iB + l3 * iC), p = y * w + x; pid[p] = n; pz[p] = z; if (z < zz[p]) { zz[p] = z; zid[p] = n; } } } }
      let covered = 0, diff = 0, tie = 0; const kinds = {}; for (let p = 0; p < N; p++) { if (pid[p] < 0) continue; covered++; if (pid[p] === zid[p]) continue; if (pz[p] <= zz[p] * 1.001) { tie++; continue; } diff++; const k = pl[pid[p]].tag.k + '>' + pl[zid[p]].tag.k; kinds[k] = (kinds[k] || 0) + 1; }
      return { prims: pl.length, covered, diff, tie, pct: +(100 * diff / covered).toFixed(3), top: Object.entries(kinds).sort((x, y) => y[1] - x[1]).slice(0, 3) }; }); };
  const zres = {}; for (const name of ZROOMS) { zres[name] = { off: await ZB(name, false), on: await ZB(name, true) }; }
  rep('(d) painter vs per-pixel z-buffer, % of covered pixels where the painter shows a surface farther than the nearest (OFF / ON; MEASURED, not enforced)', Object.fromEntries(Object.entries(zres).map(([k, v]) => [k, { off: v.off.pct, on: v.on.pct, offPx: v.off.diff, onPx: v.on.diff, covered: v.off.covered, worst: v.on.top }])));
  ok('(d) the z-buffer measurement ran on 5 rooms with both projections (covered pixels > 0)', Object.values(zres).every((v) => v.off.covered > 1e5 && v.on.covered > 1e5));

  // ---- (f) leaving the example ----
  await lamClick(false); await page.click('#examples button[data-id="dac_stage"]'); await idle(); await idle();
  const out = await ev(() => ({ stub: !!(window.__evo.S() && window.__evo.S().maqueta), levels: window.__evo.S() && window.__evo.S().levelH && window.__evo.S().levelH.length, ex: window.__evo.st.exampleId, rooms: window.__evo.st.stageRooms.length }));
  ok('(f) back in dac_stage: the shape is the DAC3 one (no stand-in), the window is its own', !out.stub && out.ex === 'dac_stage' && out.rooms > 0 && out.levels > 0, out);
  ok('(f) no page error in the whole run', errs.length === 0, errs.slice(0, 3));
  await a.browser.close(); console.log(`\n${fail ? fail + ' failed' : 'all passed'} (${pass} checks)`); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
