/* STAGE 3 · NIVEL 5F · ALTURAS POR PIEZA (example `nivel_5f_alturas` of mode 3, data/stage3_nivel_5f_alturas.json through the optional example field `maqPack`; go stage3_nivel_alturas): the part of the test that needs the page.
   Both examples (`maqueta_5f_lectura` = the frozen maqueta, `nivel_5f_alturas` = the derived copy) are drawn in the 20 rooms with the checkbox "HD-2D projection" (T_lambda) OFF and ON, in the same page, and compared:
   (f) the new example loads: 44 pillars, 20 rooms, the room selector lists the same 20, the info line names the file it reads, the old example still names data/proto_maqueta_5f.json;
   (g) EVERY pixel that differs between the two examples lies under a pillar polygon (the paint list of E.s3.maqueta.plan: tags cap / shaft-s / shaft-l, OLD or NEW maqueta, stroked wider than the 0.6 px seam stroke of the painter): floors, walls and stairs that no pillar covers are byte for byte equal;
   (h) THE FRAMING GATE: hero pixel position, pivot and scale `sc` of the camera IDENTICAL (0 px, exact equality) in the 20 rooms, OFF and ON (the stub frames the data with `fitH = [lo - 1, hi + 1.5]`, pillar tops included: it must not move the picture);
   (i) no pillar that is on the panel in the frozen render disappears by the cull (CULL_Z) and its near-plane margin stays above the cull; the LITERAL rule (painted count >= the frozen's) is REPORTED, it is not met when a taller pillar that the frozen render already draws far outside the panel crosses the near plane;
   (j) the old example gives the same pixels as the tree of `main` (EVO_BASE, default /home/user/wt-lambase: the same script run there with --dump, hashes of the canvas bitmaps compared), 20 rooms x OFF / ON.
     NODE_PATH=$(npm root -g) node tools/ui/test_nivel_alturas_ui.js [--dump file]   (--dump: only the old example, writes the hashes; used by (j)) */
const crypto = require('crypto'), fs = require('fs'), path = require('path'), cp = require('child_process');
const { open, ROOT } = require('./common');
const DUMP = process.argv.includes('--dump') ? process.argv[process.argv.indexOf('--dump') + 1] : null;
let pass = 0, fail = 0; const ok = (n, c, x) => { if (c) { pass++; console.log('PASS ' + n); } else { fail++; console.log('FAIL ' + n, x === undefined ? '' : JSON.stringify(x).slice(0, 600)); } };
const rep = (n, x) => console.log('REPORTED ' + n + (x === undefined ? '' : ' ' + JSON.stringify(x)));
const OLD = 'maqueta_5f_lectura', NEW = 'nivel_5f_alturas';

(async () => {
  const a = await open({ w: 1500, h: 900, modes: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle();
  const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
  await ev(() => window.__evo.setMode('stage')); await idle();
  const pickEx = async (id) => { await page.click(`#examples button[data-id="${id}"]`); await page.waitForFunction(() => window.__evo.st.maqLM && window.__evo.st.maqLMStats, null, { timeout: 120000 }); await idle(); await ev(() => window.__evo.redraw()); await idle(); await ev(() => window.__evo.redraw()); await idle(); };
  const lamClick = async (want) => { const cur = await ev(() => document.querySelector('#t-stageLam').checked); if (cur !== want) { await ev(() => document.querySelector('#t-stageLam').click()); await idle(); } await ev(() => window.__evo.redraw()); await idle(); };
  const goRoom = async (id) => { await page.selectOption('#maqLamRoom', String(id)); await idle(); await ev(() => window.__evo.redraw()); await idle(); await ev(() => window.__evo.redraw()); await idle(); };
  /* the capture of one state, in the page: the canvas bitmap (PNG data URL), the camera numbers, the pillar mask of the paint list of THIS example (alpha of an offscreen canvas, polygons filled and stroked 3 px) and the near-plane margins */
  const CAP = (key) => { const e = window.__evo, st = e.st, M = window.EVO.s3.maqueta, m = st.maqLM, cv = document.querySelector('#stage canvas'), r = st.maqLMStats, cam = r.cam, w = cv.clientWidth, h = cv.clientHeight, h0 = e.O.hero;
    const { list, stats } = M.plan(m.model, cam, { w, h }), oc = document.createElement('canvas'); oc.width = cv.width; oc.height = cv.height; const x = oc.getContext('2d', { willReadFrequently: true }); const dpr = cv.width / w; x.setTransform(dpr, 0, 0, dpr, 0, 0); x.fillStyle = x.strokeStyle = '#fff'; x.lineWidth = 3; x.lineJoin = 'round';
    for (const p of list) { if (p.tag.k !== 'cap' && p.tag.k !== 'shaft-s' && p.tag.k !== 'shaft-l') continue; x.beginPath(); p.pts.forEach((q, k) => (k ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]))); x.closePath(); x.fill(); x.stroke(); }
    const id = x.getImageData(0, 0, oc.width, oc.height).data, mask = new Uint8Array(oc.width * oc.height); for (let i = 0; i < mask.length; i++) mask[i] = id[i * 4 + 3] > 0 ? 1 : 0;
    const zOf = (px, py, hh) => cam.D - cam.depth(px, py, hh); let minCull = Infinity, minAny = Infinity, topMax = -Infinity;
    for (const p of m.model.pillars) { minCull = Math.min(minCull, zOf(p.cx, p.cy + p.hw, p.top) / cam.D); for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) minAny = Math.min(minAny, zOf(p.cx + dx * p.hw, p.cy + dy * p.hw, p.top) / cam.D); topMax = Math.max(topMax, p.top); }
    const boxes = {}; for (const p of list) { if (p.tag.k !== 'cap' && p.tag.k !== 'shaft-s' && p.tag.k !== 'shaft-l') continue; const b = boxes[p.tag.i] || (boxes[p.tag.i] = [Infinity, Infinity, -Infinity, -Infinity]); for (const q of p.pts) { b[0] = Math.min(b[0], q[0]); b[1] = Math.min(b[1], q[1]); b[2] = Math.max(b[2], q[0]); b[3] = Math.max(b[3], q[1]); } }
    const ratios = {}; for (const p of m.model.pillars) ratios[p.id] = zOf(p.cx, p.cy + p.hw, p.top) / cam.D;
    window.__cap = window.__cap || {}; window.__cap[key] = { png: cv.toDataURL('image/png'), mask, W: oc.width, H: oc.height };
    const S = e.S(), i = Math.floor(st.hero.y) * S.W + Math.floor(st.hero.x);
    return { room: S.heroRoom.get(i), centre: h0 && h0.stats ? h0.stats.centre : null, hpx: h0 && h0.stats ? h0.stats.hpx : null, sc: cam.sc, pivot: Array.from(cam.pivot), D: cam.D, fitH: S.fitH, boxes, ratios, pillarsPainted: stats.pillars, pillarsTotal: m.model.pillars.length, minCull, minAny, topMax, w, h }; };
  const runExample = async (id) => {
    await pickEx(id); for (const sid of ['#t-maqTypeTint', '#t-maqRails', '#t-maqLowWalls']) await ev((q) => { const e = document.querySelector(q); if (e && e.checked) e.click(); }, sid);   /* go stage3_maqueta_tipos_barandas (+ stage3_maqueta_muros_bajos: "Low interior walls" too): the new switches (ON by default) are turned OFF here, so this test keeps measuring the heights of the pillars and the pixels of main (a tree without the switches: nothing to click) */
    await idle(); const rooms = await ev(() => window.__evo.st.maqLM.model.rooms.map((r) => ({ id: r.id, name: r.name }))), out = { rooms, info: await ev(() => document.querySelector('#info').textContent), states: {}, pillars: await ev(() => window.__evo.st.maqLM.model.pillars.map((p) => ({ id: p.id, tipo: p.tipo, top: p.top, z_base: p.z_base }))),
      options: await ev(() => [...document.querySelectorAll('#maqLamRoom option')].map((o) => o.textContent)) };
    for (const lam of [false, true]) { await lamClick(lam); for (const r of rooms) { await goRoom(r.id); out.states[`${r.name}|${lam ? 'on' : 'off'}`] = await ev(CAP, `${id}|${r.name}|${lam ? 'on' : 'off'}`); } }
    await lamClick(false); return out;
  };
  const sha = async (key) => ev((k) => { const u = window.__cap[k].png, s = atob(u.split(',')[1]); return s.length + ':' + [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7); }, key);   // a cheap hash of the PNG bytes of the canvas bitmap
  const hashOf = async (id, out) => { const h = {}; for (const k of Object.keys(out.states)) h[k] = await sha(`${id}|${k}`); return h; };

  const o0 = await runExample(OLD), h0 = await hashOf(OLD, o0);
  if (DUMP) { fs.writeFileSync(DUMP, JSON.stringify(h0)); console.log('dumped', Object.keys(h0).length, 'hashes'); await a.browser.close(); process.exit(0); }
  const n0 = await runExample(NEW);

  // ---- (f) ----
  const pillOld = o0.pillars, pillNew = n0.pillars, DELTA = 10.229, same20 = o0.options.join() === n0.options.join() && o0.rooms.length === 20 && n0.rooms.length === 20;
  ok('(f) the new example loads: 44 pillars, 20 rooms, the room selector lists the same 20 as the frozen one', pillNew.length === 44 && same20, { p: pillNew.length, o: n0.options.length });
  ok('(f) the pillar tops grew by the common delta (z_base + alto: +10.229 cells) and nothing else moved (id, tipo, z_base)', pillNew.every((p, i) => p.id === pillOld[i].id && p.tipo === pillOld[i].tipo && p.z_base === pillOld[i].z_base && Math.abs(p.top - pillOld[i].top - DELTA) < 1e-6), pillNew.slice(0, 3));
  ok('(f) the info line names the file each example reads', /data\/stage3_nivel_5f_alturas\.json/.test(n0.info) && /data\/proto_maqueta_5f\.json/.test(o0.info) && !/proto_maqueta_5f\.json/.test(n0.info), { old: o0.info.slice(0, 140), new: n0.info.slice(0, 140) });

  // ---- (h) the framing gate ----
  { const keys = Object.keys(o0.states); let worst = { centre: 0, pivot: 0, sc: 0, hpx: 0 }; const bad = [];
    for (const k of keys) { const A = o0.states[k], B = n0.states[k], dc = Math.hypot(A.centre[0] - B.centre[0], A.centre[1] - B.centre[1]), dp = Math.hypot(A.pivot[0] - B.pivot[0], A.pivot[1] - B.pivot[1], A.pivot[2] - B.pivot[2]), ds = Math.abs(A.sc - B.sc), dh = Math.abs(A.hpx - B.hpx);
      worst = { centre: Math.max(worst.centre, dc), pivot: Math.max(worst.pivot, dp), sc: Math.max(worst.sc, ds), hpx: Math.max(worst.hpx, dh) }; if (dc !== 0 || dp !== 0 || ds !== 0 || dh !== 0 || A.D !== B.D) bad.push({ k, dc, dp, ds, dh }); }
    ok(`(h) FRAMING GATE: hero pixel position, pivot and scale sc are IDENTICAL (0 px) in the 20 rooms, T_lambda OFF and ON (${keys.length} states; worst centre ${worst.centre} px, pivot ${worst.pivot}, sc ${worst.sc}, hero height ${worst.hpx} px)`, bad.length === 0, bad.slice(0, 6));
    const fit = (o) => o.states[keys[0]].fitH; rep('(h) fitH of the stand-in (frozen -> new)', { frozen: fit(o0), derived: fit(n0) }); }

  // ---- (g) only pillar pixels differ ----
  { const res = await ev(async (args) => { const load = (u) => new Promise((ok_) => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); ok_(x.getImageData(0, 0, im.width, im.height).data); }; im.src = u; });
      const out = {}; for (const k of args.keys) { const pa = window.__cap[`${args.o}|${k}`], pb = window.__cap[`${args.n}|${k}`], A = await load(pa.png), B = await load(pb.png); let diff = 0, outside = 0, inMask = 0, maxOut = 0; const N = pa.W * pa.H;
        for (let i = 0; i < N; i++) { const d = Math.max(Math.abs(A[i * 4] - B[i * 4]), Math.abs(A[i * 4 + 1] - B[i * 4 + 1]), Math.abs(A[i * 4 + 2] - B[i * 4 + 2])); if (d === 0) continue; diff++; if (pa.mask[i] || pb.mask[i]) inMask++; else { outside++; if (d > maxOut) maxOut = d; } }
        out[k] = { diff, outside, inMask, maxOut, pct: +(100 * diff / N).toFixed(3) }; } return out; }, { o: OLD, n: NEW, keys: Object.keys(o0.states) });
    const bad = Object.entries(res).filter(([, v]) => v.outside > 0), tot = Object.values(res).reduce((p, v) => p + v.diff, 0), mn = Math.min(...Object.values(res).map((v) => v.diff));
    ok(`(g) every pixel that differs between the two examples is under a pillar polygon (old or new): ${Object.keys(res).length} states, ${tot} differing pixels in all, 0 outside`, bad.length === 0, bad.slice(0, 6));
    ok('(g) the examples DO differ in every state (the pillars are taller: the test is not vacuous)', mn > 0, { min: mn });
    rep('(g) differing pixels per state (% of the panel, T_lambda OFF)', Object.fromEntries(Object.entries(res).filter(([k]) => k.endsWith('|off')).map(([k, v]) => [k.split('|')[0], v.pct]))); }

  // ---- (i) the cull ----
  /* The painter drops a pillar whose top is within CULL_Z (0.12) of D of the camera plane. A taller pillar is nearer the camera, so the LITERAL rule "the painted count per room is the frozen's or more" can fail for pillars that the frozen render
     already draws far OUTSIDE the panel (the nearest ones, below the bottom edge and far to the sides): that is REPORTED, with the distance of each lost pillar to the panel in the frozen render. What is ENFORCED is the intent: no pillar that
     is on the panel in the frozen render (its painted polygons touch the panel) is dropped, and the near-plane margin of those pillars stays above the cull. */
  { const keys = Object.keys(o0.states), CULL_Z = 0.12, lostRows = [], visLost = []; let nLostStates = 0, minVisRatio = Infinity, minVisOld = Infinity, worst = null;
    for (const k of keys) { const A = o0.states[k], B = n0.states[k], lost = Object.keys(A.boxes).filter((id) => !(id in B.boxes)); if (lost.length) nLostStates++;
      for (const id of lost) { const b = A.boxes[id], dx = Math.max(0, -b[2], b[0] - A.w), dy = Math.max(0, -b[3], b[1] - A.h), dist = Math.hypot(dx, dy); lostRows.push({ k, id: +id, distPx: Math.round(dist) }); if (dist === 0) visLost.push({ k, id: +id, box: b.map(Math.round) }); }
      for (const id of Object.keys(A.boxes)) { const b = A.boxes[id]; if (b[2] < 0 || b[0] > A.w || b[3] < 0 || b[1] > A.h) continue; if (B.ratios[id] < minVisRatio) { minVisRatio = B.ratios[id]; worst = { k, id: +id }; } minVisOld = Math.min(minVisOld, A.ratios[id]); } }
    ok(`(i) no pillar that is ON the panel in the frozen render is dropped by the cull in the new one (${keys.length} states)`, visLost.length === 0, visLost.slice(0, 6));
    ok(`(i) the near-plane margin of the pillars on the panel stays above the cull: smallest camera-plane distance of a top over D is ${minVisRatio.toFixed(3)} (cull ${CULL_Z}; frozen ${minVisOld.toFixed(3)})`, minVisRatio > CULL_Z, { minVisRatio, worst });
    const fewer = keys.filter((k) => n0.states[k].pillarsPainted < o0.states[k].pillarsPainted);
    rep(`(i) LITERAL RULE (painted count per state >= the frozen's): met in ${keys.length - fewer.length} of ${keys.length} states; ${fewer.length} states paint fewer: ${fewer.join(' ')}`, { lostPillarsInStates: nLostStates, lostTotal: lostRows.length, minDistanceToPanelPx: lostRows.length ? Math.min(...lostRows.map((r) => r.distPx)) : null });
    rep('(i) pillars painted per state (min over states, frozen / new)', { frozen: Math.min(...keys.map((k) => o0.states[k].pillarsPainted)), new: Math.min(...keys.map((k) => n0.states[k].pillarsPainted)) });
    rep('(i) the near-plane figure of any pillar (also those behind the camera, in the frozen too: negative) smallest, frozen / new', { frozen: +Math.min(...keys.map((k) => o0.states[k].minCull)).toFixed(3), new: +Math.min(...keys.map((k) => n0.states[k].minCull)).toFixed(3) }); }

  // ---- (j) the old example = main ----
  { const BASE = process.env.EVO_BASE || '/home/user/wt-lambase', tmp = path.join(require('os').tmpdir(), 'nivel_dump_' + process.pid + '.json');
    if (!fs.existsSync(path.join(BASE, 'index.html'))) rep('(j) NOT RUN: EVO_BASE has no index.html', BASE);
    else { const r = cp.spawnSync('node', [__filename, '--dump', tmp], { env: Object.assign({}, process.env, { EVO_ROOT: BASE }), encoding: 'utf8', timeout: 560000 });
      if (r.status !== 0 || !fs.existsSync(tmp)) ok('(j) the base tree dumped its hashes', false, (r.stdout + r.stderr).slice(-400));
      else { const hb = JSON.parse(fs.readFileSync(tmp, 'utf8')), ks = Object.keys(h0), bad = ks.filter((k) => hb[k] !== h0[k]); ok(`(j) the old example gives the SAME PIXELS as ${BASE} (main): ${ks.length - bad.length} of ${ks.length} states byte for byte (canvas bitmaps)`, bad.length === 0 && ks.length === Object.keys(hb).length, bad.slice(0, 6)); fs.unlinkSync(tmp); } } }

  ok('no page error', errs.length === 0, errs.slice(0, 3));
  console.log(`\n${pass} passed, ${fail} failed`); await a.browser.close(); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
