/* STAGE 5 (mode 7), V21 part B (V19 PR 2): the four technique buttons choose the 3D model of Cam 9 (src/ui.js `s5Tech`, `s5RefineGet`, `scene25Key`; src/s5/model.js; README 1.22 / 1.23 / 1.25).
   Box = the scene of before (k 1); A / B / C = the shape refined k 2 (rigid 'walk') + the route refined + `opts.ringTech`, the build of tools/s5_v19b_measure.js.
   (1) in Cam 9 of mode 7 the four buttons are ENABLED; the Compare button is disabled with "Requires: Cam 1-8"; Cam 1-8 as before;
   (2) Box = the pixels of main: the canvas hash of the default state equals the one of the tree given by EVO_BASE (e.g. /home/user/wt-main), when it is given;
   (3) A / B / C draw the scene of the same room set with their own model: the route is valid (the union) and the stairs placed are those of Box in every technique, the FLAT PAINTER (as tools/s5_v19b_measure.js, exact, no alignment) differs from BOX AT K 2 (`E.s5TechTest.boxK2`, the reference of README 1.23) in each of the five rooms by at most A 0.16 %, B 1.45 %, C 1.41 % of the painted px (the union is reported, not enforced); the crop origin shift of the canvas is reported; at the level of the canvas only that B or C differ from Box in some scene
       going back to Box gives the pixels of Box again; a repeated technique is served from the cache (no second refine);
   (4) the manifest: tech A / B / C is saved in viewer.stage5.tech and restored; Box writes no key; a manifest without the key opens in Box; a bad value is refused by the validator;
   (5) MUTATIONS (copies of the tree in /tmp): `s5Tech` ignoring the technique turns (3) red; the requirement `techCams` put back on the technique buttons turns (1) red;   (6) no page error.
     NODE_PATH=$(npm root -g) node tools/ui/test_stage5_tech_ui.js  [EVO_BASE=<tree of main>]  [EVO_MUT=ignore|disabled]  [EVO_SHOT=<dir>: one PNG per room x technique] */
const fs = require('fs'), path = require('path'), cp = require('child_process');
if (process.env.EVO_MUT) { const dst = '/tmp/evo_v21_mut_' + process.env.EVO_MUT; fs.rmSync(dst, { recursive: true, force: true }); fs.mkdirSync(dst, { recursive: true }); const R = path.resolve(__dirname, '../..');
  for (const n of ['index.html', 'src', 'data']) fs.cpSync(path.join(R, n), path.join(dst, n), { recursive: true });
  const edit = (f, a, b) => { const p = path.join(dst, f), s = fs.readFileSync(p, 'utf8'); if (!s.includes(a)) throw new Error('mutation anchor missing: ' + a); fs.writeFileSync(p, s.replace(a, b)); };
  if (process.env.EVO_MUT === 'ignore') edit('src/ui.js', "const s5Tech = () => (st.modeId === 'stage5' &&", "const s5Tech = () => (false &&");
  else edit('src/controls.js', "e('tech', '#techs button', 'View bar', ALL, [],", "e('tech', '#techs button', 'View bar', ALL, ['techCams'],");
  process.env.EVO_ROOT = dst; }
const { open } = require('./common');
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('PASS ' + name); } else { fail++; console.log('FAIL ' + name, extra === undefined ? '' : JSON.stringify(extra).slice(0, 800)); } };
(async () => {
  const a = await open({ w: 1500, h: 900, modes: true, union: true, flow: true, pillars: true, roomTint: true, plates: true, conv: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle();
  const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
  const ready = async () => { await page.waitForFunction(() => !/computing the model/.test(document.querySelector('#stage figure:not([hidden]) figcaption').innerText), null, { timeout: 120000 }); await idle(); await idle(); };
  const tech = async (t) => { await page.click(`#techs button[data-id=${t}]`, { timeout: 8000 }); await idle(); await ready(); };
  const bar = () => ev(() => { const o = {}; for (const b of document.querySelectorAll('#techs button')) o[b.dataset.id] = { dis: b.disabled, hidden: b.hidden, title: b.title }; const m = document.querySelector('#mode'); o.mode = { dis: m.disabled, title: m.title }; return o; });
  const snap = (name) => ev((name) => { const cv = document.querySelector('#stage figure:not([hidden]) canvas'), d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height), g = window.__evo.s5Geo(); (window.__snap = window.__snap || {})[name] = { d, x: g ? g.x : 0, y: g ? g.y : 0 }; let h = 2166136261 >>> 0; for (let i = 0; i < d.data.length; i += 4) { h ^= d.data[i] | (d.data[i + 1] << 8) | (d.data[i + 2] << 16); h = Math.imul(h, 16777619) >>> 0; } return { h, w: cv.width, hh: cv.height, at: g ? [g.x, g.y] : null }; }, name);
  /* NUMERIC CHECK AT THE LEVEL OF THE FLAT PAINTER (user's decision 2026-12-07 14:58, "expectation changed on purpose": it was a canvas comparison with a best alignment; the canvas of B / C in room 27 and in the union is placed by the box of its painted pixels, which moves by a FRACTION of a pixel, and that re-antialiases every edge: not a measure of the model).
     The same method as tools/s5_v19b_measure.js: `E.s5.paint.flat(sc)` of the scene the page built (Box k 2 = `E.s5TechTest.boxK2`, A, B, C), a pixel differs when its class (face ? cls : 0), its rgb or its Z differ, EXACT, no tolerance per channel, no search for an alignment, % of the painted pixels of Box k 2. */
  const flat = (name) => ev((name) => { const sc = window.__evo.s5Scene(); if (!sc || sc.error) return false; (window.__fl = window.__fl || {})[name] = { fl: window.EVO.s5.paint.flat(sc), Wp: sc.paint.Wp, Hp: sc.paint.Hp }; return true; }, name);
  const fdiff = (n1, n2) => ev(([n1, n2]) => { const A = window.__fl[n1], B = window.__fl[n2]; if (A.Wp !== B.Wp || A.Hp !== B.Hp || A.fl.cls.length !== B.fl.cls.length) return { size: false, a: [A.Wp, A.Hp], b: [B.Wp, B.Hp] }; const a = A.fl, b = B.fl; let d = 0;
    for (let p = 0; p < a.cls.length; p++) { const pa = a.face[p] ? a.cls[p] : 0, pb = b.face[p] ? b.cls[p] : 0; if (pa !== pb || a.rgb[p * 3] !== b.rgb[p * 3] || a.rgb[p * 3 + 1] !== b.rgb[p * 3 + 1] || a.rgb[p * 3 + 2] !== b.rgb[p * 3 + 2] || a.Z[p] !== b.Z[p]) d++; }
    return { size: true, d, painted: a.painted, pct: +(100 * d / Math.max(1, a.painted)).toFixed(3) }; }, [n1, n2]);
  /* the five rooms, ENFORCED: the build of tools/s5_v19b_measure.js (its PAGE options, the five-room window of the page, its route), run in the page: Box k 2 = refine(S, P, 'box', 2) + ringTech, A / B / C = refine(S, P, tech, 2); the diff counts a pixel when class (face ? cls : 0), rgb or Z differ, exact */
  const roomsFlat = () => ev(() => { const E = window.EVO, S = window.__evo.S(), P = window.__evo.P, rt = window.__evo.s5RouteTiles(), MD = E.s5.model, SC = E.s5.scene, PNT = E.s5.paint, terH = P.terH;
    const PAGE = { terH, subH: P.subH, direct: true, stairFit: true, relief: true, treads: true, treadsN: 3, rails: true, railW: 3, talud: true, taludPillar: 0.7, taludWall: 1, taludOverlap: true, taludSub: true, taludSubK: 1, pillarRule: true, pillarGap: 6, stairLen: 0.75, conv: 'fondo' };
    const run = (room, t) => { const Sk = MD.refine(S, P, t, 2, { rigid: 'walk', route: rt }), sc = SC.build(Sk, room, { ...PAGE, route: MD.refineRoute(rt, S.W, 2), k: 2, ringTech: true }); return { sc, fl: PNT.flat(sc) }; };
    const out = {}; for (const room of [27, 20, 17, 6, 5]) { const base = run(room, 'box'), a = base.fl, row = { painted: a.painted, frame: [base.sc.paint.Wp, base.sc.paint.Hp] };
      for (const t of ['A', 'B', 'C']) { const r = run(room, t), b = r.fl; if (a.cls.length !== b.cls.length) { row[t] = { size: false, frame: [r.sc.paint.Wp, r.sc.paint.Hp] }; continue; } let d = 0;
        for (let p = 0; p < a.cls.length; p++) { const pa = a.face[p] ? a.cls[p] : 0, pb = b.face[p] ? b.cls[p] : 0; if (pa !== pb || a.rgb[p * 3] !== b.rgb[p * 3] || a.rgb[p * 3 + 1] !== b.rgb[p * 3 + 1] || a.rgb[p * 3 + 2] !== b.rgb[p * 3 + 2] || a.Z[p] !== b.Z[p]) d++; }
        row[t] = { size: true, d, pct: +(100 * d / Math.max(1, a.painted)).toFixed(3) }; } out[room] = row; } return out; });
  const info = () => ev(() => { const sc = window.__evo.s5Scene(); return sc && !sc.error ? { reach: !!(sc.pauta && sc.pauta.reachable), stairs: sc.connectors.filter((e) => e.fits).length, k: sc.k || 1, walk: sc.walkableTiles, frame: [sc.paint.Wp, sc.paint.Hp] } : { err: sc && sc.error }; });
  await ev(() => window.__evo.setMode('stage')); await idle(); await ev(() => window.__evo.setMode('stage5')); await idle(); await idle();
  if (process.env.EVO_PRINT_ONLY) { await ev(() => { window.__evo.stageSetRooms([27, 20, 17, 6, 5]); }); await idle(); await idle(); console.log('BOXHASH ' + (await snap('boxfinal')).h); await a.browser.close(); process.exit(0); }   // the tree of main: only the hash of its default Cam 9
  // (1) the bar
  const b1 = await bar(); ok('(1) Cam 9 of mode 7: Box, A, B and C are enabled', ['box', 'A', 'B', 'C'].every((t) => b1[t] && !b1[t].dis && !b1[t].hidden), b1);
  ok('(1) Cam 9: Compare is disabled with "Requires: Cam 1-8"', b1.mode.dis && /Requires: Cam 1-8/.test(b1.mode.title), b1.mode);
  // default window = the union of the five rooms, then every room alone
  const SETS = [['union', null], ...[27, 20, 17, 6, 5].map((r) => ['room' + r, [r]])], res = {}; let anyBC = false; const shot = process.env.EVO_SHOT; if (shot) fs.mkdirSync(shot, { recursive: true });
  { const RF = await roomsFlat(), lim = { A: 0.16, B: 1.45, C: 1.41 }; let anyRF  /* A raised from 0.15 to 0.16 on purpose, approved by [U] 2026-12-07 17:37: the rounding of the 0.154 % measured in room 6 (542 of 351335 px) */ = false;
    for (const r of [27, 20, 17, 6, 5]) { const row = RF[r], over = ['A', 'B', 'C'].filter((t) => !row[t].size || row[t].pct > lim[t] + 1e-9); ok(`(3) room ${r}: flat painter (the method of tools/s5_v19b_measure.js) vs Box k 2: A ${row.A.pct} %, B ${row.B.pct} %, C ${row.C.pct} % of the painted px (bounds .16 / 1.45 / 1.41, enforced)`, over.length === 0, { over, row }); }
    for (const r of [27, 20, 17, 6, 5]) if (RF[r].B.d > 0 || RF[r].C.d > 0) anyRF = true; ok('(3) B or C differ from Box k 2 at the flat painter in at least one room', anyRF, RF); }
  for (const [name, rooms] of SETS) {
    if (rooms) { await ev((r) => window.__evo.stageSetRooms(r), rooms); await idle(); await idle(); }
    await ev(() => { window.__evo.st.s5u.on = name === 'union'; window.__evo.redraw(); }); await idle();
    const row = {}; for (const t of ['box', 'A', 'B', 'C']) { await tech(t); row[t] = { ...(await snap(name + t)), info: await info() }; if (name === 'union') await flat(name + t); if (shot) await page.screenshot({ path: path.join(shot, `tech_${name}_${t}.png`) }); }
    await tech('box'); await ev(() => { window.EVO.s5TechTest = { boxK2: true }; window.__evo.redraw(); }); await idle(); await ready(); row.box2 = { ...(await snap(name + 'box2m')), info: await info() }; if (name === 'union') await flat(name + 'box2m'); await ev(() => { window.EVO.s5TechTest = undefined; window.__evo.redraw(); }); await idle();   // Box on the refined shape (k 2): the reference of README 1.23
    if (name === 'union') for (const t of ['A', 'B', 'C']) row[t].diff = await fdiff(name + 'box2m', name + t); res[name] = row;
    const geo = (t) => (row[t].at || [0, 0]), shiftOf = (t) => [geo(t)[0] - geo('box2')[0], geo(t)[1] - geo('box2')[1]]; for (const t of ['A', 'B', 'C']) row[t].shift = shiftOf(t);
    const bad = []; for (const t of ['A', 'B', 'C']) { const r = row[t], b = row.box; if (r.info.reach !== b.info.reach || (name === 'union' && r.info.reach !== true)) bad.push(t + ' route ' + JSON.stringify(r.info)); if (r.info.stairs !== b.info.stairs) bad.push(t + ' stairs ' + r.info.stairs + ' vs ' + b.info.stairs); if (!(r.info.k === 2)) bad.push(t + ' k ' + r.info.k); }
    ok(`(3) ${name}: route valid, same stairs placed as Box (the route only in the union: a single room has no stake), model k 2 in A / B / C (Box k ${row.box.info.k})`, bad.length === 0 && row.box.info.k === 1, { bad, box: row.box.info });
    // a technique whose ring changes the size of the frame (README 1.23: "FRAME SIZE DIFFERS") is not comparable one to one: the frame is reported (<= 1 tile = 16 px in each direction)
    ok(`(3) ${name}: the frame of every technique is within 16 px of Box k 2`, ['A', 'B', 'C'].every((t) => Math.abs(row[t].info.frame[0] - row.box2.info.frame[0]) <= 16 && Math.abs(row[t].info.frame[1] - row.box2.info.frame[1]) <= 16), ['A', 'B', 'C'].map((t) => row[t].info.frame.join('x') + ' vs ' + row.box2.info.frame.join('x')));
    console.log(`INFO (3) ${name}: the crop origin of the canvas moves A / B / C by ${['A', 'B', 'C'].map((t) => row[t].shift.join(',')).join(' / ')} px with respect to Box k 2 (polish T120, not fixed in V21)` + (name === 'union' ? `; flat painter of the page scene vs Box k 2 (REPORTED, not enforced: V19b did not measure the union): A ${row.A.diff.pct} %, B ${row.B.diff.pct} %, C ${row.C.diff.pct} % of the painted px` : ''));
    if (['B', 'C'].some((t) => row[t].h !== row.box2.h)) anyBC = true;
    await tech('box'); const again = await snap(name + 'box2'); ok(`(3) ${name}: back to Box gives the pixels of Box again`, again.h === row.box.h, [again.h, row.box.h]);
  }
  ok('(3) the canvas of B or C differs from Box k 2 in at least one of the six scenes (no % bound at the level of the canvas)', anyBC, Object.fromEntries(Object.entries(res).map(([k, v]) => [k, [v.box2.h, v.B.h, v.C.h]])));
  // cache: a technique seen again does not refine again
  await ev(() => { window.__evo.stageSetRooms([27, 20, 17, 6, 5]); }); await idle(); await ev(() => { window.__evo.st.s5u.on = true; window.__evo.redraw(); }); await idle();
  await tech('B'); const t0 = Date.now(); await tech('box'); await tech('B'); const tAgain = Date.now() - t0; ok('(3) B again is served from the cache (box -> B under 3 s, the refine of B alone takes about 1 s)', tAgain < 3000, tAgain);
  // (2) Box = the pixels of main
  await tech('box'); await ev(() => { window.__evo.stageSetRooms([27, 20, 17, 6, 5]); }); await idle(); await idle(); const boxHash = (await snap('boxfinal')).h; console.log('BOXHASH ' + boxHash);
  if (process.env.EVO_BASE && !process.env.EVO_MUT && !process.env.EVO_PRINT_ONLY) { const r = cp.spawnSync('node', [__filename], { env: { ...process.env, EVO_ROOT: process.env.EVO_BASE, EVO_PRINT_ONLY: '1' }, encoding: 'utf8' }), m = /BOXHASH (\d+)/.exec(r.stdout || ''); ok('(2) Box in Cam 9 = the pixels of main (canvas hash of the default scene)', !!m && +m[1] === boxHash, { main: m && m[1], here: boxHash, err: (r.stderr || '').slice(0, 200) }); }
  // (4) the manifest
  if (!process.env.EVO_PRINT_ONLY) {
    const vb = () => ev(() => window.__evo.viewerBlock()), set = async (t) => { await tech(t); return vb(); };
    const vBox = await set('box'); ok('(4) Box writes no tech key', !(vBox.stage5 && 'tech' in vBox.stage5), vBox.stage5);
    for (const t of ['A', 'B', 'C']) { const v = await set(t); ok(`(4) ${t} is saved as viewer.stage5.tech`, v.stage5 && v.stage5.tech === t, v.stage5); await tech('box');
      await ev((v) => { window.__evo.applyViewerBlock(v); window.__evo.redraw(); }, v); await idle(); await idle(); const back = await ev(() => window.__evo.st.tech); ok(`(4) the block with tech ${t} restores the technique`, back === t, back); }
    await ev((v) => { window.__evo.applyViewerBlock(v); window.__evo.redraw(); }, vBox); await idle(); ok('(4) a block without the key opens in Box', (await ev(() => window.__evo.st.tech)) === 'box');
    const verr = await ev(() => { try { window.EVO.parseManifest({ format: 'evodun-pack/0.3', roles: {}, viewer: { mode: 'stage5', stage5: { tech: 'Z' } } }); return null; } catch (e) { return String(e.message); } });
    ok('(4) a bad value of tech is refused by the validator (tools/test_manifest_stage5.js covers the rest of the keys)', verr !== null && /viewer\.stage5\.tech/.test(verr), verr);
  }
  ok('(6) no page error', errs.length === 0 && a.errs.length === 0, [...errs, ...a.errs]);
  console.log(`\n${pass} passed, ${fail} failed`); await a.browser.close();
  if (!process.env.EVO_MUT && !process.env.EVO_PRINT_ONLY) { let allRed = true; for (const m of ['ignore', 'disabled']) { const r = cp.spawnSync('node', [__filename], { env: { ...process.env, EVO_MUT: m, EVO_BASE: '' }, encoding: 'utf8' }), red = r.status !== 0 && (m === 'ignore' ? /FAIL \(3\)/ : /FAIL \(1\) Cam 9 of mode 7/).test(r.stdout); if (!red) allRed = false;
      console.log((red ? 'PASS' : 'FAIL') + ` (5) MUTATION ${m}: ${m === 'ignore' ? 's5Tech ignores the technique' : 'techCams back on the technique buttons'} turns the test red`); if (red) pass++; else fail++; } console.log(`\n${pass} passed, ${fail} failed`); }
  process.exit(process.env.EVO_PRINT_ONLY ? 0 : (fail ? 1 : 0));
})();
