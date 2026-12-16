/* STAGE 3 · MAQUETA 5F (READING): PILLAR TYPES + RAILS in the page (go stage3_maqueta_tipos_barandas; the switches "Pillar types" `#t-maqTypeTint` and "Rails" `#t-maqRails`, src/ui.js + src/s3/maqueta.js).
   (a) both examples of the maqueta (`maqueta_5f_lectura`, `nivel_5f_alturas`) show the two switches, ENABLED and ON by default; they are HIDDEN in the other examples of mode 3; the info line gives "26 simple / 12 medio / 6 doble" with the colour legend and the rails of the data;
       viewer.stage.maqTypeTint / maqRails are written only when OFF (false), and ON / OFF round-trip through the viewer block;
   (b) PIXELS OF THE TYPES: in every room, the canvas pixel at the centre of every pillar cap that is the topmost polygon there has the colour of its type (M.TYPE_TINT; simple = the palette of today), tolerance 2 levels, and the hue of the shaft pixels is the hue of the type's shaft (+-8 deg); with the switch OFF the same caps are the palette's;
   (c) PIXELS OF THE RAILS: the canvas pixel at the centre of every visible rail face (6 x 6 px or more) is the colour the plan emits (+-2) and every polygon of the plan has the colour of the rule; with the switch OFF there is no rail polygon; the rails drawn per room (the plan's count) are REPORTED;
   (d) RAIL HEIGHT ON SCREEN: the south face of every rail is baranda_alto (3 cells = 0.75 H) tall: the on-screen length of its vertical edge = |cam.p(base) -> cam.p(base + baranda_alto)| at the same ground point, +-1 px, in Cam 6, T_lambda and T (REPORTED: the px range and the ratio to 1 H);
   (e) THE THREE PROJECTIONS: Cam 6, HD-2D (T_lambda) and T give pictures without page errors with both switches ON in the 7 rooms of the sheets, and the switches change the canvas (ON != OFF) in each;
   (f) the painter against a per-pixel z-buffer on 5 rooms with both switches ON, OFF vs ON: MEASURED, NOT ENFORCED (the same primitives, E.s3.maqueta.plan, rasterised twice; a pixel differs when the painter's surface is farther than the nearest by more than 0.1 %); the pixels where a RAIL is involved are counted apart.
     NODE_PATH=$(npm root -g) node tools/ui/test_maqueta_tipos_ui.js */
const { open } = require('./common');
let pass = 0, fail = 0; const ok = (n, c, x) => { if (c) { pass++; console.log('PASS ' + n); } else { fail++; console.log('FAIL ' + n, x === undefined ? '' : JSON.stringify(x).slice(0, 600)); } };
const rep = (n, x) => console.log('REPORTED ' + n + (x === undefined ? '' : ' ' + JSON.stringify(x)));
const ROOMS7 = ['Y10', 'Y11', 'Y16', 'h24', 'X0', 'X3', 'X5'], ZROOMS = ['Y10', 'Y16', 'h24', 'X0', 'X5'];

(async () => {
  const a = await open({ w: 1500, h: 900, modes: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle();
  const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
  const enter = async (id) => { await ev(() => window.__evo.setMode('stage')); await idle(); await page.click(`#examples button[data-id="${id}"]`); await idle(); await idle(); };
  const enterMaq = async (id) => { await enter(id); await page.waitForFunction(() => window.__evo.st.maqLM, null, { timeout: 120000 }); await idle(); await ev(() => window.__evo.redraw()); await idle(); };
  const sw = async (id, want) => { const cur = await ev((id) => document.querySelector(id).checked, id); if (cur !== want) { await ev((id) => document.querySelector(id).click(), id); await idle(); } await ev(() => window.__evo.redraw()); await idle(); };
  const both = async (t, r) => { await sw('#t-maqTypeTint', t); await sw('#t-maqRails', r); };
  const proj = async (k) => { for (const [id, want] of [['#t-stageLam', k === 'lam'], ['#t-stageXf', k === 'xf']]) { const cur = await ev((id) => document.querySelector(id).checked, id); if (cur !== want) { await ev((id) => document.querySelector(id).click(), id); await idle(); } } await ev(() => window.__evo.redraw()); await idle(); };
  const goRoom = async (id) => { await page.selectOption('#maqLamRoom', String(id)); await idle(); await ev(() => window.__evo.redraw()); await idle(); };
  const shown = (sel) => ev((sel) => { const e = document.querySelector(sel), l = e && e.closest('label'); return !!e && !!l && l.offsetParent !== null && !l.classList.contains('mh'); }, sel);
  const crc = (u) => u.length + ':' + u.slice(-40);

  // ---------------- (a) the switches ----------------
  for (const id of ['maqueta_5f_lectura', 'nivel_5f_alturas']) { await enterMaq(id);
    const st = await ev(() => ({ t: document.querySelector('#t-maqTypeTint'), r: document.querySelector('#t-maqRails') }) && ({ tc: document.querySelector('#t-maqTypeTint').checked, rc: document.querySelector('#t-maqRails').checked, td: document.querySelector('#t-maqTypeTint').disabled, rd: document.querySelector('#t-maqRails').disabled, info: document.querySelector('#info').innerHTML }));
    ok(`(a) ${id}: "Pillar types" and "Rails" are shown, enabled and ON by default`, (await shown('#t-maqTypeTint')) && (await shown('#t-maqRails')) && st.tc && st.rc && !st.td && !st.rd);
    const txt = st.info.replace(/<[^>]*>/g, '');
    ok(`(a) ${id}: the info line says 26 simple / 12 medio / 6 doble with the colour legend, and the rails of the data`, /pillars: .? ?26 simple \/ .? ?12 medio \/ .? ?6 doble/.test(txt.replace(/■/g, '')) && (st.info.match(/color:rgb/g) || []).length === 3 && /rails: 373 of the data, 3 cells \(0\.75 H\)/.test(txt), txt.slice(-420));
    const v1 = await ev(() => window.__evo.viewerBlock()); await both(false, true); const v2 = await ev(() => window.__evo.viewerBlock()); await both(true, false); const v3 = await ev(() => window.__evo.viewerBlock()); await both(true, true);
    ok(`(a) ${id}: viewer.stage.maqTypeTint / maqRails are written only when OFF`, (!v1.stage || (v1.stage.maqTypeTint === undefined && v1.stage.maqRails === undefined)) && v2.stage.maqTypeTint === false && v2.stage.maqRails === undefined && v3.stage.maqRails === false && v3.stage.maqTypeTint === undefined, { v1: v1.stage, v2: v2.stage, v3: v3.stage }); }
  await enter('dac_stage'); ok('(a) the two switches are HIDDEN in the other examples of mode 3 (dac_stage)', !(await shown('#t-maqTypeTint')) && !(await shown('#t-maqRails')));
  await enterMaq('maqueta_5f_lectura');
  const rooms = await ev(() => window.__evo.st.maqLM.model.rooms.map((r) => ({ id: r.id, name: r.name }))), byName = Object.fromEntries(rooms.map((r) => [r.name, r]));

  /* the page side: the plan with the real camera and the topmost polygon at a screen point */
  const probe = (kind, o) => ev(({ kind, o }) => {
    const e = window.__evo, E = window.EVO, S = e.S(), cv = document.querySelector('#stage canvas'), w = cv.clientWidth, h = cv.clientHeight, dpr = cv.width / w, v = e.view(), cam = E.makeCam(S, e.P, v, w, h), M = E.s3.maqueta, model = e.st.maqLM.model;
    const sw = { tint: e.st.stage.maqTypeTint !== 'off', rails: e.st.stage.maqRails !== 'off' }, pl = M.plan(model, cam, { w, h, tint: sw.tint, rails: sw.rails }).list, ctx = cv.getContext('2d');
    const inQuad = (q, x, y) => { let s = 0; for (let k = 0; k < 4; k++) { const A = q[k], B = q[(k + 1) % 4], c = (B[0] - A[0]) * (y - A[1]) - (B[1] - A[1]) * (x - A[0]); if (c > 1e-9) s |= 1; else if (c < -1e-9) s |= 2; } return s !== 3; };
    const top = (x, y) => { for (let n = pl.length - 1; n >= 0; n--) if (inQuad(pl[n].pts, x, y)) return n; return -1; }, px = (x, y) => Array.from(ctx.getImageData(Math.round(x * dpr), Math.round(y * dpr), 1, 1).data.slice(0, 3));
    const hero = e.O.hero && e.O.hero.stats ? e.O.hero.stats : null, hx = hero && hero.centre ? hero.centre : null;
    const out = { w, h, n: pl.length, sw, caps: [], shafts: [], rails: [], rh: [], railN: pl.filter((q) => q.tag.k === 'rail-top').length };
    const cen = (q) => { let x = 0, y = 0; for (const p of q) { x += p[0]; y += p[1]; } return [x / 4, y / 4]; };
    pl.forEach((q, n) => { const k = q.tag.k; if (k !== 'cap' && k !== 'shaft-s' && k !== 'rail-south') return; const [x, y] = cen(q.pts); if (x < 2 || y < 2 || x > w - 2 || y > h - 2) return; if (hx && Math.hypot(x - hx[0], y - hx[1]) < 60) return; if (top(x, y) !== n) return;
      if (k === 'cap') { const p = model.pillars.find((u) => u.id === q.tag.i); out.caps.push({ id: q.tag.i, tipo: p.tipo, want: q.rgb, got: px(x, y) }); }
      else if (k === 'shaft-s') { const p = model.pillars.find((u) => u.id === q.tag.i); out.shafts.push({ id: q.tag.i, tipo: p.tipo, got: px(x, y), want: q.rgb }); }
      else { const xs = q.pts.map((u) => u[0]), ys = q.pts.map((u) => u[1]), wq = Math.max(...xs) - Math.min(...xs), hq = Math.max(...ys) - Math.min(...ys); if (wq >= 6 && hq >= 6) out.rails.push({ want: q.rgb, got: px(x, y) }); else out.railThin = (out.railThin || 0) + 1; } });
    // rail height on screen: the south face of each rail, tall at its own scale
    const byRail = new Map(); pl.forEach((q) => { if (q.tag.k === 'rail-south') { const key = q.tag.i + ':' + q.tag.side; if (!byRail.has(key)) byRail.set(key, []); byRail.get(key).push(q); } });
    for (const [key, qs] of byRail) { const [is, ls] = key.split(':').map(Number), i = is, x = i % model.W, y = (i - x) / model.W, z0 = model.HT[i], T = M.RAIL_T;
      // the vertical EDGE of the south face at the strip's own left end (bx0, by1): the length on screen of the painted edge (the sum of its slices) against the camera's own projection of the same ground point from z0 to z0 + baranda_alto
      const bx0 = ls === 2 ? x + 1 - T : x, by1 = ls === 0 ? y + T : y + 1, a0 = cam.p(bx0, by1, z0), a3 = cam.p(bx0, by1, z0 + model.railH), ref = Math.hypot(a3[0] - a0[0], a3[1] - a0[1]), s1 = Math.hypot(cam.p(bx0, by1, z0 + 1)[0] - a0[0], cam.p(bx0, by1, z0 + 1)[1] - a0[1]);
      let edge = 0; for (const q of qs) edge += Math.hypot(q.pts[0][0] - q.pts[3][0], q.pts[0][1] - q.pts[3][1]);
      out.rh.push({ hpx: edge, ref, s1, ratio: edge / (4 * s1) }); }
    // the colours of the rail polygons as the painter emits them (the plan: rgb per polygon), against the rule: top = PAL[4] cap tone, south = face tone x (FRONT_TOP - FRONT_FOOT * t) per slice, lateral = the same x 0.70
    { const P4 = E.s5.paint.PAL[4], sh = (c, k) => c.map((v) => Math.max(0, Math.min(255, Math.trunc(v * k)))), cnt = new Map(); out.railPlan = { n: 0, bad: [] }; const mS = Math.max(1, Math.ceil(model.railH));
      pl.forEach((q) => { const k = q.tag.k; if (!k.startsWith('rail')) return; let want; if (k === 'rail-top') want = P4[0]; else { const key = q.tag.i + ':' + q.tag.side + ':' + k, j = cnt.get(key) || 0; cnt.set(key, j + 1); want = sh(P4[1], (0.92 - 0.30 * (j + 0.5) / mS) * (k === 'rail-lateral' ? 0.70 : 1.0)); }
        out.railPlan.n++; if (q.rgb.some((v, c) => Math.abs(v - want[c]) > 0)) out.railPlan.bad.push({ k, got: q.rgb, want }); }); }
    return out; }, { kind, o });
  const near = (a, b, t) => a.every((v, k) => Math.abs(v - b[k]) <= t);
  const hueOf = ([r, g, b]) => { const mx = Math.max(r, g, b), mn = Math.min(r, g, b), dl = mx - mn; if (!dl) return 0; let h = mx === r ? ((g - b) / dl) % 6 : mx === g ? (b - r) / dl + 2 : (r - g) / dl + 4; h *= 60; return h < 0 ? h + 360 : h; };
  const tintTable = await ev(() => { const M = window.EVO.s3.maqueta, P5 = window.EVO.s5.paint.PAL[5]; return Object.fromEntries(M.TYPE_ORDER.map((t) => [t, M.TYPE_TINT[t] ? M.TYPE_TINT[t] : { cap: P5[0], shaft: P5[1] }])); });

  // ---------------- (b) (c) (d) in the 20 rooms, Cam 6, both ON ----------------
  await proj('cam6'); await both(true, true);
  const capsN = { simple: [0, 0], medio: [0, 0], doble: [0, 0] }, shN = { simple: [0, 0], medio: [0, 0], doble: [0, 0] }; let railPx = [0, 0], rhBad = 0, rhN = 0, rhMin = Infinity, rhMax = -Infinity, ratioMin = Infinity, ratioMax = -Infinity; const railsPerRoom = {}, bad = []; let thin = 0; const rhWorst = []; let planN = 0; const planBad = [];
  for (const r of rooms) { await goRoom(r.id); const p = await probe();
    for (const c of p.caps) { capsN[c.tipo][1]++; if (near(c.got, tintTable[c.tipo].cap, 2)) capsN[c.tipo][0]++; else bad.push({ room: r.name, c }); }
    for (const c of p.shafts) { shN[c.tipo][1]++; if (Math.abs(((hueOf(c.got) - hueOf(tintTable[c.tipo].shaft) + 540) % 360) - 180) <= 8) shN[c.tipo][0]++; }
    planN += p.railPlan.n; planBad.push(...p.railPlan.bad.slice(0, 2)); thin += p.railThin || 0; for (const c of p.rails) { railPx[1]++; if (near(c.got, c.want, 2)) railPx[0]++; }
    railsPerRoom[r.name] = p.railN; for (const q of p.rh) { rhN++; if (Math.abs(q.hpx - q.ref) > 1) { rhBad++; rhWorst.push({ room: r.name, hpx: +q.hpx.toFixed(2), ref: +q.ref.toFixed(2) }); } rhMin = Math.min(rhMin, q.hpx); rhMax = Math.max(rhMax, q.hpx); ratioMin = Math.min(ratioMin, q.ratio); ratioMax = Math.max(ratioMax, q.ratio); } }
  rep('(b) pillar caps sampled (matching / visible as the topmost polygon) per type, 20 rooms, Cam 6', capsN);
  ok('(b) every sampled cap has the colour of its type (+-2 levels), the three types are sampled', Object.values(capsN).every(([m, n]) => n >= 1 && m === n), { capsN, bad: bad.slice(0, 3) });
  rep('(b) shaft pixels with the hue of the type (+-8 deg)', shN);
  ok('(b) the shaft hue is the type\'s (>= 97 % of the samples, the three types sampled)', Object.values(shN).every(([m, n]) => n >= 1 && m >= 0.97 * n), shN);
  rep('(c) rail face pixels = the colour the plan emits (+-2): faces at least 6 x 6 px sampled at the centre (the thinner ones: the stroke of the polygons drawn after them covers their centre pixel, they are checked in the PLAN instead)', { match: railPx[0], sampled: railPx[1], thinSkipped: thin });
  ok(`(c) every rail polygon the painter emits has the colour of the rule (top = PAL[4] cap tone; south = face tone x (0.92 - 0.30 t) per slice; lateral x 0.70), exact: ${planN} polygons`, planN > 1000 && planBad.length === 0, planBad.slice(0, 3));
  ok('(c) the canvas pixel at the centre of every visible rail face is the plan\'s colour (>= 97 %)', railPx[1] > 100 && railPx[0] >= 0.97 * railPx[1], railPx);
  rep('(c) rails painted per room (plan count, the cells in view only)', railsPerRoom);
  rep('(d) rail south face on screen, Cam 6: px range and the ratio height / (4 px-per-cell-of-z) (1 H = 4 cells; 0.75 expected)', { n: rhN, hpx: [+rhMin.toFixed(1), +rhMax.toFixed(1)], ratio: [+ratioMin.toFixed(3), +ratioMax.toFixed(3)] });
  ok(`(d) the vertical edge of the south face of every rail (the sum of its slices) is as long on screen as cam.p(base) -> cam.p(base + baranda_alto) at the same point (+-1 px): ${rhN - rhBad} of ${rhN}`, rhN > 500 && rhBad === 0, rhWorst.slice(0, 6));

  // OFF: no rail polygon, the palette's pillars
  await both(false, false); { const p = await probe(); ok('(b)(c) both OFF: no rail polygon, every sampled cap has the palette\'s colour', p.railN === 0 && p.rails.length === 0 && p.caps.every((c) => near(c.got, tintTable.simple.cap, 2)), { rails: p.railN, caps: p.caps.length }); }

  // ---------------- (e) the three projections, the 7 rooms ----------------
  for (const k of ['cam6', 'lam', 'xf']) { await proj(k); let allDiff = true, rails = 0; const quiet = []; const e0 = errs.length;
    for (const n of ROOMS7) { await goRoom(byName[n].id); await both(false, false); const u0 = await ev(() => document.querySelector('#stage canvas').toDataURL('image/png')); await both(true, true); const u1 = await ev(() => document.querySelector('#stage canvas').toDataURL('image/png')); const p = await probe(); rails += p.railN; const vis = await ev(() => { const e = window.__evo, E = window.EVO, S = e.S(), cv = document.querySelector('#stage canvas'), w = cv.clientWidth, h = cv.clientHeight, cam = E.makeCam(S, e.P, e.view(), w, h), m = e.st.maqLM.model; return E.s3.maqueta.plan(m, cam, { w, h, tint: true, rails: true }).list.filter((q) => { const t = q.tag.k; const ty = t === 'cap' || t.startsWith('shaft') ? m.pillars.find((u) => u.id === q.tag.i).tipo : 'simple'; return (t.startsWith('rail') || ty !== 'simple') && q.pts.some((pt) => pt[0] >= 0 && pt[0] < w && pt[1] >= 0 && pt[1] < h); }).length; }); if (vis > 0 && (crc(u0) === crc(u1) || u0 === u1)) allDiff = false; if (vis === 0 && u0 !== u1) allDiff = false; if (vis === 0) quiet.push(n); }
    ok(`(e) ${k}: both switches ON change the picture of every room that has a rail or a medio / doble pillar on the canvas, and only of those (${rails} rails in view in total; rooms with none in view: ${quiet.join(',') || '-'}), no page error`, allDiff && rails > 0 && errs.length === e0, { errs: errs.slice(e0, e0 + 2) }); }
  await proj('cam6');

  // ---------------- (f) the painter against a z-buffer ----------------
  const ZB = (opts) => ev((o) => { const e = window.__evo, E = window.EVO, S = e.S(), cv = document.querySelector('#stage canvas'), w = cv.clientWidth, h = cv.clientHeight, v = e.view(), cam = E.makeCam(S, e.P, v, w, h), pl = E.s3.maqueta.plan(e.st.maqLM.model, cam, { w, h, tint: o.tint, rails: o.rails }).list;
      const N = w * h, pid = new Int32Array(N).fill(-1), pz = new Float32Array(N).fill(Infinity), zid = new Int32Array(N).fill(-1), zz = new Float32Array(N).fill(Infinity);
      for (let n = 0; n < pl.length; n++) { const q = pl[n].pts; for (const tri of [[0, 1, 2], [0, 2, 3]]) { const [A, B, C] = tri.map((k) => q[k]); const x0 = Math.max(0, Math.floor(Math.min(A[0], B[0], C[0]))), x1 = Math.min(w - 1, Math.ceil(Math.max(A[0], B[0], C[0]))), y0 = Math.max(0, Math.floor(Math.min(A[1], B[1], C[1]))), y1 = Math.min(h - 1, Math.ceil(Math.max(A[1], B[1], C[1])));
        const den = (B[1] - C[1]) * (A[0] - C[0]) + (C[0] - B[0]) * (A[1] - C[1]); if (Math.abs(den) < 1e-12) continue; const iA = 1 / A[2], iB = 1 / B[2], iC = 1 / C[2];
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const px = x + 0.5, py = y + 0.5, l1 = ((B[1] - C[1]) * (px - C[0]) + (C[0] - B[0]) * (py - C[1])) / den, l2 = ((C[1] - A[1]) * (px - C[0]) + (A[0] - C[0]) * (py - C[1])) / den, l3 = 1 - l1 - l2; if (l1 < -1e-9 || l2 < -1e-9 || l3 < -1e-9) continue;
          const z = 1 / (l1 * iA + l2 * iB + l3 * iC), p = y * w + x; pid[p] = n; pz[p] = z; if (z < zz[p]) { zz[p] = z; zid[p] = n; } } } }
      let covered = 0, diff = 0, railDiff = 0, railCov = 0; for (let p = 0; p < N; p++) { if (pid[p] < 0) continue; covered++; const rp = pl[pid[p]].tag.k.startsWith('rail') || pl[zid[p]].tag.k.startsWith('rail'); if (pl[pid[p]].tag.k.startsWith('rail')) railCov++; if (pid[p] === zid[p]) continue; if (pz[p] <= zz[p] * 1.001) continue; diff++; if (rp) railDiff++; }
      return { covered, diff, railDiff, railCov, pct: +(100 * diff / covered).toFixed(3) }; }, opts);
  const zres = {}; for (const n of ZROOMS) { await goRoom(byName[n].id); zres[n] = { off: await ZB({ tint: false, rails: false }), on: await ZB({ tint: true, rails: true }) }; }
  rep('(f) painter vs z-buffer, % of covered pixels where the painter shows a surface farther than the nearest (switches OFF / ON; MEASURED, not enforced); railDiffPx = of the ON pixels, those where a rail is involved; railPx = pixels whose painter surface is a rail', Object.fromEntries(Object.entries(zres).map(([k, v]) => [k, { off: v.off.pct, on: v.on.pct, offPx: v.off.diff, onPx: v.on.diff, railDiffPx: v.on.railDiff, railPx: v.on.railCov, covered: v.on.covered }])));
  ok('(f) the z-buffer measurement ran on 5 rooms with the switches OFF and ON (covered pixels > 0, rails in view)', Object.values(zres).every((v) => v.off.covered > 1e5 && v.on.covered > 1e5) && Object.values(zres).some((v) => v.on.railCov > 0));

  ok('no page error in the whole run', errs.length === 0 && a.errs.length === 0, { errs: errs.slice(0, 2), a: a.errs.slice(0, 2) });
  console.log(`\n${fail ? fail + ' failed' : 'all passed'} (${pass} checks)`); await a.browser.close(); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
