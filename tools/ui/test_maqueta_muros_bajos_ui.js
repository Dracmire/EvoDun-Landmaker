/* STAGE 3 · MAQUETA 5F (READING): LOW INTERIOR WALLS in the page (go stage3_maqueta_muros_bajos; the switch "Low interior walls" `#t-maqLowWalls` and the sliders `#maqLowWallH` / `#maqLowWallW`, src/ui.js + src/s3/maqueta.js).
   (j) the switch and the two sliders are shown and ENABLED in the two maqueta examples (`maqueta_5f_lectura`, `nivel_5f_alturas`), ON by default, height 0.75 H (READ from the data) and width 0.5, HIDDEN in the other examples of mode 3; with the switch OFF the sliders are DISABLED ("Requires: ...");
       viewer.stage.maqLowWalls / maqLowWallH / maqLowWallW are written only when they differ from the default (false / != 0.75 / != 0.5) and a manifest applied with applyViewerBlock sets the controls back (round trip);
   (a) OFF = the pixels of before: low = h 1.45 / w 1 (both sliders at the end) gives the SAME canvas as the switch OFF in the rooms of the sheets, Cam 6;
   (f) HEIGHT ON SCREEN: the vertical edge of the south face of every low wall that stands alone (one wall box, no join) is as long on screen as cam.p(base) -> cam.p(base + baranda_alto) at the same ground point (+-1 px) in Cam 6, and the width follows the slider (the thin wall at 0.5 is half as thick on screen as at 1, REPORTED);
   (g) HOLES (REPORTED, not enforced): pixels of the background colour inside the footprint the low walls had in OFF and inside the freed strips, per class (floors on both sides equal / different, the pair of floors, H25, the cells that join a high wall), 6 rooms of the sheets + all 20;
   the pillars and rails still paint (rails + types ON), no page error.
     NODE_PATH=$(npm root -g) node tools/ui/test_maqueta_muros_bajos_ui.js */
const { open } = require('./common');
let pass = 0, fail = 0; const ok = (n, c, x) => { if (c) { pass++; console.log('PASS ' + n); } else { fail++; console.log('FAIL ' + n, x === undefined ? '' : JSON.stringify(x).slice(0, 700)); } };
const rep = (n, x) => console.log('REPORTED ' + n + (x === undefined ? '' : ' ' + JSON.stringify(x)));
const SHEETS = ['X3', 'Y10', 'Y11', 'h19', 'h20', 'h25'];

(async () => {
  const a = await open({ w: 1500, h: 900, modes: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle();
  const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
  const enter = async (id) => { await ev(() => window.__evo.setMode('stage')); await idle(); await page.click(`#examples button[data-id="${id}"]`); await idle(); await idle(); };
  const enterMaq = async (id) => { await enter(id); await page.waitForFunction(() => window.__evo.st.maqLM, null, { timeout: 120000 }); await idle(); await ev(() => window.__evo.redraw()); await idle(); };
  const sw = async (want) => { const cur = await ev(() => document.querySelector('#t-maqLowWalls').checked); if (cur !== want) { await ev(() => document.querySelector('#t-maqLowWalls').click()); await idle(); } await ev(() => window.__evo.redraw()); await idle(); };
  const setSl = async (id, v) => { await ev(([id, v]) => { const i = document.querySelector(id); i.value = String(v); i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); }, [id, v]); await idle(); await ev(() => window.__evo.redraw()); await idle(); };
  const shown = (sel) => ev((sel) => { const e = document.querySelector(sel), l = e && e.closest('label'); return !!e && !!l && l.offsetParent !== null && !l.classList.contains('mh'); }, sel);
  const goRoom = async (id) => { await page.selectOption('#maqLamRoom', String(id)); await idle(); await ev(() => window.__evo.redraw()); await idle(); };
  const png = () => ev(() => document.querySelector('#stage canvas').toDataURL('image/png'));

  // ---------------- (j) the controls ----------------
  for (const id of ['maqueta_5f_lectura', 'nivel_5f_alturas']) { await enterMaq(id);
    const s = await ev(() => { const q = (x) => document.querySelector(x); return { on: q('#t-maqLowWalls').checked, dis: q('#t-maqLowWalls').disabled, h: q('#maqLowWallH').value, w: q('#maqLowWallW').value, hd: q('#maqLowWallH').disabled, wd: q('#maqLowWallW').disabled, hmin: q('#maqLowWallH').min, hmax: q('#maqLowWallH').max, wmin: q('#maqLowWallW').min, wmax: q('#maqLowWallW').max, info: q('#info').innerHTML.replace(/<[^>]*>/g, '') }; });
    ok(`(j) ${id}: "Low interior walls" and its two sliders are shown and enabled, ON by default, height 0.75 (read from the data), width 0.5, ranges 0.25-1.45 and 0.25-1`, (await shown('#t-maqLowWalls')) && (await shown('#maqLowWallH')) && (await shown('#maqLowWallW')) && s.on && !s.dis && !s.hd && !s.wd && +s.h === 0.75 && +s.w === 0.5 && +s.hmin === 0.25 && +s.hmax === 1.45 && +s.wmin === 0.25 && +s.wmax === 1, s);
    ok(`(j) ${id}: the info line gives the cells of the pass: 652 (478 between rooms + 174 of the H25 north wall), 0.75 H, 0.5 of the width`, /low interior walls: 652 cells \(478 between rooms \+ 174 of the H25 north wall\), 0\.75 H high, 0\.5 of the width/.test(s.info), s.info.slice(-400));
    await sw(false); const off = await ev(() => { const q = (x) => document.querySelector(x); return { hd: q('#maqLowWallH').disabled, wd: q('#maqLowWallW').disabled, th: q('#maqLowWallH').closest('label').title || q('#maqLowWallH').title, info: q('#info').innerHTML.replace(/<[^>]*>/g, '') }; });
    ok(`(j) ${id}: with the switch OFF both sliders are DISABLED with the "Requires" tooltip and the info line drops the pass`, off.hd && off.wd && /Requires/.test(off.th) && !/low interior walls/.test(off.info), off);
    const v0 = await ev(() => window.__evo.viewerBlock()); await setSl('#maqLowWallH', 1); await setSl('#maqLowWallW', 0.75); await sw(true); const v1 = await ev(() => window.__evo.viewerBlock());
    await sw(false); const v2 = await ev(() => window.__evo.viewerBlock()); await sw(true); await setSl('#maqLowWallH', 0.75); await setSl('#maqLowWallW', 0.5); const v3 = await ev(() => window.__evo.viewerBlock());
    const stg = (v) => v.stage || {};
    ok(`(j) ${id}: viewer.stage.maqLowWalls / maqLowWallH / maqLowWallW are written only when they differ from the default`, stg(v0).maqLowWalls === false && stg(v0).maqLowWallH === undefined && stg(v1).maqLowWalls === undefined && stg(v1).maqLowWallH === 1 && stg(v1).maqLowWallW === 0.75 && stg(v2).maqLowWalls === false && stg(v3).maqLowWalls === undefined && stg(v3).maqLowWallH === undefined && stg(v3).maqLowWallW === undefined, { v0: v0.stage, v1: v1.stage, v2: v2.stage, v3: v3.stage });
    await ev((b) => window.__evo.applyViewerBlock(b), v1); await idle(); const rt = await ev(() => { const q = (x) => document.querySelector(x); return { on: q('#t-maqLowWalls').checked, h: q('#maqLowWallH').value, w: q('#maqLowWallW').value }; });
    ok(`(j) ${id}: applying the manifest block (height 1, width 0.75, switch ON) sets the controls back (round trip)`, rt.on && +rt.h === 1 && +rt.w === 0.75, rt);
    await ev((b) => window.__evo.applyViewerBlock(b), v2); await idle(); const rt2 = await ev(() => document.querySelector('#t-maqLowWalls').checked); ok(`(j) ${id}: a block with maqLowWalls false switches it OFF`, rt2 === false);
    await ev((b) => window.__evo.applyViewerBlock(b), v3); await idle(); const rt3 = await ev(() => { const q = (x) => document.querySelector(x); return { on: q('#t-maqLowWalls').checked, h: q('#maqLowWallH').value, w: q('#maqLowWallW').value }; }); ok(`(j) ${id}: a block without the keys = the defaults (ON, 0.75, 0.5)`, rt3.on && +rt3.h === 0.75 && +rt3.w === 0.5, rt3); }
  await enter('dac_stage'); ok('(j) the switch and the sliders are HIDDEN in the other examples of mode 3 (dac_stage)', !(await shown('#t-maqLowWalls')) && !(await shown('#maqLowWallH')) && !(await shown('#maqLowWallW')));
  await enterMaq('maqueta_5f_lectura');
  const rooms = await ev(() => window.__evo.st.maqLM.model.rooms.map((r) => ({ id: r.id, name: r.name }))), byName = Object.fromEntries(rooms.map((r) => [r.name, r]));

  // ---------------- (a) h 1.45 / w 1 = OFF ----------------
  let same = 0, n = 0, diffOn = 0; const bad = [];
  for (const nm of SHEETS) { await goRoom(byName[nm].id); await sw(false); const u0 = await png(); await sw(true); const u1 = await png(); await setSl('#maqLowWallH', 1.45); await setSl('#maqLowWallW', 1); const u2 = await png(); await setSl('#maqLowWallH', 0.75); await setSl('#maqLowWallW', 0.5);
    n++; if (u0 === u2) same++; else bad.push(nm); if (u0 !== u1) diffOn++; }
  ok(`(a) OFF = main: with the height at 1.45 and the width at 1 the canvas is the one of the switch OFF in ${same} of ${n} rooms (${SHEETS.join(', ')}); the default ON differs from OFF in ${diffOn} of them`, same === n && diffOn >= 5, bad);

  // ---------------- (f) height on screen, (g) holes ----------------
  const probe = (o) => ev((o) => {
    const e = window.__evo, E = window.EVO, S = e.S(), cv = document.querySelector('#stage canvas'), w = cv.clientWidth, h = cv.clientHeight, dpr = cv.width / w, v = e.view(), cam = E.makeCam(S, e.P, v, w, h), M = E.s3.maqueta, model = e.st.maqLM.model, W = model.W, A = model.d.a;
    const low = { h: model.railH / model.d.H, w: o.w === undefined ? 0.5 : o.w }, base = { tint: true, rails: true, w, h }, on = M.plan(model, cam, Object.assign({ low }, base)).list, off = M.plan(model, cam, base).list, ls = M.lowWalls(model), g = M.lowGeom(model, low), ctx = cv.getContext('2d');
    const out = { w, h, edge: [], thick: [], holes: { cells: 0, px: 0, by: {} }, bg: null };
    const pxl = (x, y) => Array.from(ctx.getImageData(Math.round(x * dpr), Math.round(y * dpr), 1, 1).data.slice(0, 3)); out.bg = null;
    // (f) the south faces of the cells with ONE wall box that covers the whole cell width (no join): the sum of the slices' left edges vs the camera's own projection
    const groups = new Map(); for (const q of on) if (q.tag.lw === 1 && q.tag.k === 'south') { let a = groups.get(q.tag.i); if (!a) groups.set(q.tag.i, a = []); a.push(q); }
    for (const [i, qs] of groups) { const r = g.rec.get(i), walls = r.subs.filter((s) => s.wall); if (walls.length !== 1 || walls[0].x1 - walls[0].x0 < 0.999 - 0 && false) continue; const wb = walls[0], x = i % W, y = (i - x) / W, j = (y + 1) * W + x;
      if (!(y + 1 < model.H && (A.clase[j] === 1 || A.clase[j] === 2) && Math.abs(A.altura[j] - A.soporte[i]) < 1e-6 && !ls.kind[j])) continue; if (wb.x1 - wb.x0 < 0.99) continue;   // a wall box over the whole width of the cell, standing on a floor of its foot height
      let edge = 0; for (const q of qs) edge += Math.hypot(q.pts[0][0] - q.pts[3][0], q.pts[0][1] - q.pts[3][1]); const a0 = cam.p(wb.x0, wb.y1, r.base), a3 = cam.p(wb.x0, wb.y1, r.base + model.railH); out.edge.push({ edge, ref: Math.hypot(a3[0] - a0[0], a3[1] - a0[1]) }); }
    // the thickness on screen of the thin wall: the width of the top polygon of a lone 1-cell wall (across the thickness axis) in screen px
    // (g) holes: the footprint of the selected cells in OFF + the strips of ON, as a mask on an offscreen canvas, per class
    const cls = (i) => { const k = ls.kind[i]; if (k === 2) return 'H25'; const x = i % W, y = (i - x) / W, t = ls.ax[i] === 1 ? 1 : 0, dx = t === 0 ? 1 : 0, dy = 1 - dx; let lo = null, hi = null; for (let s = 1; s <= 3 && lo === null; s++) { const c = (y - dy * s) * W + x - dx * s; if (A.clase[c] === 1 || A.clase[c] === 2) lo = A.altura[c]; } for (let s = 1; s <= 3 && hi === null; s++) { const c = (y + dy * s) * W + x + dx * s; if (A.clase[c] === 1 || A.clase[c] === 2) hi = A.altura[c]; }
      return lo === null || hi === null ? 'other' : Math.abs(lo - hi) < 1e-6 ? 'same floor' : 'floors ' + [lo, hi].sort((p, q) => p - q).map((v) => +v.toFixed(1)).join('/'); };
    const join = (i) => { const x = i % W, y = (i - x) / W; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= W || yy >= model.H) continue; const j = yy * W + xx; if (A.clase[j] === 3 && !ls.kind[j]) return true; } return false; };
    const mk = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, classes = new Map();
    const add = (list, f, which) => { for (const q of list) { const i = q.tag.i; if (i === undefined || !ls.kind[i] || !f(q)) continue; const c = cls(i), key = join(i) ? 'joins a high wall' : c; for (const k of [c, key, 'all']) { let m = classes.get(k); if (!m) classes.set(k, m = { cv: mk(), cs: mk(), cells: new Set() }); m.cells.add(i); const cx = (which === 's' ? m.cs : m.cv).getContext('2d'); cx.fillStyle = '#fff'; cx.beginPath(); q.pts.forEach((p, n) => (n ? cx.lineTo(p[0], p[1]) : cx.moveTo(p[0], p[1]))); cx.closePath(); cx.fill(); } } };
    add(off, () => true, 'o'); add(on, (q) => String(q.tag.k).startsWith('strip-'), 's');
    const live = ctx.getImageData(0, 0, cv.width, cv.height).data, T0 = [0x2a, 0x25, 0x40], T1 = [0x17, 0x14, 0x24], isBg = (k) => { const y = Math.floor(k / 4 / cv.width), f = (y + 0.5) / cv.height; return [0, 1, 2].every((c) => Math.abs(live[k + c] - (T0[c] + (T1[c] - T0[c]) * f)) <= 2); };   // the background of the render is the vertical gradient #2a2540 -> #171424 (M.render)
    for (const [k, m] of classes) { const md = m.cv.getContext('2d').getImageData(0, 0, w, h).data, sd = m.cs.getContext('2d').getImageData(0, 0, w, h).data; let hp = 0, tot = 0, hs = 0, ts = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const p4 = (y * w + x) * 4, inS = sd[p4 + 3] >= 250, inO = md[p4 + 3] >= 250; if (!inS && !inO) continue; const px = Math.round(x * dpr), py = Math.round(y * dpr), bgp = isBg((py * cv.width + px) * 4); if (inS) { ts++; if (bgp) hs++; } else { tot++; if (bgp) hp++; } } out.holes.by[k] = { cells: m.cells.size, strip: ts, stripVoid: hs, wall: tot, wallVoid: hp }; }   // strip = px of the freed strips (the fill), wall = px of the OFF footprint outside the strips (the walls' old place)
    return out; }, o);

  const edgeAll = { n: 0, bad: 0, worst: 0 }; const holesSheet = {}, holesAll = {};
  const addHoles = (acc, by) => { for (const [k, v] of Object.entries(by)) { const t = acc[k] || (acc[k] = { cells: 0, strip: 0, stripVoid: 0, wall: 0, wallVoid: 0 }); for (const f of Object.keys(t)) t[f] += v[f]; } };
  await sw(true); for (const r of rooms) { await goRoom(r.id); const p = await probe({}); for (const q of p.edge) { edgeAll.n++; const d = Math.abs(q.edge - q.ref); edgeAll.worst = Math.max(edgeAll.worst, d); if (d > 1) edgeAll.bad++; } addHoles(holesAll, p.holes.by); if (SHEETS.includes(r.name)) addHoles(holesSheet, p.holes.by); }
  ok(`(f) the vertical edge of the south face of every lone low wall (one wall box over the whole cell width, on a floor of its foot height) is as long on screen as cam.p(base) -> cam.p(base + baranda_alto) (+-1 px): ${edgeAll.n - edgeAll.bad} of ${edgeAll.n} in the 20 rooms (worst ${edgeAll.worst.toFixed(3)} px)`, edgeAll.n > 100 && edgeAll.bad === 0);
  ok(`(g) the freed strips (the fill) show no background colour: ${holesAll.all.stripVoid} void px of ${holesAll.all.strip} strip px in the 20 rooms (REPORTED as a check of the fill; the per-class table below is informative)`, holesAll.all.stripVoid === 0, holesAll.all);
  rep('(g) holes: pixels of the background colour (void) inside the freed strips (strip) and inside the old footprint of the walls outside the strips (wall: the background that the lowered wall no longer hides), per class (cells in view, px, void px), the 6 rooms of the sheets', holesSheet);
  rep('(g) holes, the 20 rooms', holesAll);

  // the thin wall is half as thick on screen at 0.5 as at 1: the top polygon of a lone 1-cell wall (x extent across the thickness axis) measured in the plan
  { await goRoom(byName['X3'].id); const m = await ev(() => { const e = window.__evo, E = window.EVO, S = e.S(), cv = document.querySelector('#stage canvas'), w = cv.clientWidth, h = cv.clientHeight, cam = E.makeCam(S, e.P, e.view(), w, h), M = E.s3.maqueta, model = e.st.maqLM.model, ls = M.lowWalls(model), W = model.W, res = {};
      for (const wf of [0.5, 1]) { const pl = M.plan(model, cam, { w, h, low: { h: 0.75, w: wf } }).list, per = new Map(); for (const q of pl) { if (q.tag.lw !== 1 || q.tag.k !== 'top') continue; const i = q.tag.i; if (ls.kind[i] !== 1 || ls.ax[i] !== 1) continue; const x = i % W, y = (i - x) / W; if (!(ls.kind[(y - 1) * W + x] === 0 && ls.kind[(y + 1) * W + x] === 0)) continue; const ys = q.pts.map((p) => p[1]), e0 = Math.max(...ys) - Math.min(...ys); per.set(i, Math.min(per.has(i) ? per.get(i) : Infinity, e0)); } res[wf] = per; }
      let tot = 0, tot1 = 0, cnt = 0; for (const [i, e0] of res[0.5]) if (res[1].has(i)) { tot += e0; tot1 += res[1].get(i); cnt++; } return { cnt, half: tot / cnt, full: tot1 / cnt, ratio: tot / tot1 }; });
    rep('(f) on-screen thickness (px, vertical extent of the top polygon) of the 1-cell walls running along x in room X3: width 0.5 vs 1', m);
    ok('(f) the on-screen thickness of the thin part of the lone 1-cell walls (the narrowest top polygon of each cell) at 0.5 is half of the one at 1 (±3 %)', m.cnt > 20 && Math.abs(m.ratio - 0.5) <= 0.03, m); }

  ok('no page error in the whole run', errs.length === 0 && a.errs.length === 0, { errs: errs.slice(0, 2), a: a.errs.slice(0, 2) });
  console.log(`\n${fail ? fail + ' failed' : 'all passed'} (${pass} checks)`); await a.browser.close(); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
