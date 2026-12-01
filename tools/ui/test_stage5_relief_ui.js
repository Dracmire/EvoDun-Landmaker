/* STAGE 5 (mode 7), V6 "RELIEF": the Display switch of Cam 9 in the viewer (src/ui.js, src/controls.js, src/fields.js; the node gates are tools/test_scene25d_relief.js and tools/test_scene25d_relief_view.js).
   (1) it is ON by default in mode 7, enabled in Cam 9 and disabled elsewhere (requirement `s5Cam9`), and the scene of the room is the relief scene;
   (2) Off is the scene of the mock (a different picture, no relief flag), On again gives back the same pixels;
   (3) the manifest: `viewer.stage5.relief` is written only when OFF ({ relief: false }), an absent key loads as ON, the round trip keeps the state and the pixels;
   (4) the depth pass: with the relief the pointer picks a pose of the wide continuous range (far left = (-1.5, 0)), without it the grid of six (far left = (-1, 0)); and with the relief a pose that is not ready NEVER drops the panel
       back to the flat scene once a frame exists (the nearest ready pose stays on it); entering the mode again resets the switch to ON;
   (5) no page error.
     NODE_PATH=$(npm root -g) node tools/ui/test_stage5_relief_ui.js */
const { open } = require('./common');
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('PASS ' + name); } else { fail++; console.log('FAIL ' + name, extra === undefined ? '' : JSON.stringify(extra).slice(0, 700)); } };
(async () => {
  const a = await open({ w: 1500, h: 900, modes: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle();
  const hashCanvas = () => ev(() => { const cv = document.querySelector('#stage figure:not([hidden]) canvas'), d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let h = 2166136261 >>> 0; for (let i = 0; i < d.length; i += 4) { h ^= d[i] | (d[i + 1] << 8) | (d[i + 2] << 16); h = Math.imul(h, 16777619) >>> 0; } return h; });
  const waitFor = async (fn, arg, ms = 90000) => { const t0 = Date.now(); for (;;) { if (await ev(fn, arg)) return Date.now() - t0; if (Date.now() - t0 > ms) return -1; await page.waitForTimeout(25); } };
  const setCheck = async (id, on) => { await page.evaluate(([id, on]) => { const i = document.querySelector(id); i.checked = on; i.dispatchEvent(new Event('change', { bubbles: true })); }, [id, on]); await idle(); await idle(); };
  const at = async (fx, fy) => { const bb = await page.locator('#stage figure:not([hidden]) canvas').boundingBox(); await page.mouse.move(bb.x + bb.width * fx, bb.y + bb.height * fy); };
  const vb = () => ev(() => JSON.parse(JSON.stringify(window.__evo.viewerBlock())));
  const room = () => ev(() => window.__evo.s5Room());
  const reliefOf = () => ev(() => { const e = window.__evo, sc = e.scene25Get(e.s5Room()); return sc && !sc.error ? { relief: !!sc.relief, zGain: sc.zGain } : sc; });

  await ev(() => window.__evo.setMode('stage5')); await idle(); await idle(); await idle();
  // (1) the default
  const sw = () => ev(() => ({ on: document.querySelector('#t-s5Relief').checked, st: window.__evo.st.s5r.on, dis: document.querySelector('#t-s5Relief').disabled, vis: !document.querySelector('#t-s5Relief').closest('label').hidden && !document.querySelector('#t-s5Relief').closest('.mh') }));
  let c = await sw(); ok('mode 7: the Relief switch exists, is ON and enabled in Cam 9', c.on && c.st && !c.dis && c.vis, c);
  let r = await reliefOf(); ok('the scene of the room is the relief scene (flag and Z gain)', r.relief === true && r.zGain > 1, r);
  const hOn = await hashCanvas();
  await page.click('#presets button[data-id="oblique"]'); await idle(); await idle(); c = await sw();
  ok('at another camera the switch is disabled (requires Cam 9)', c.dis === true, c); await page.click('#presets button[data-id="s5"]'); await idle(); await idle();
  // (2) off = the mock
  await setCheck('#t-s5Relief', false); r = await reliefOf(); const hOff = await hashCanvas();
  ok('Off: the scene of the mock (no relief flag, gain 1)', r.relief === false && r.zGain === 1, r);
  ok('Off: another picture than On (the stair, the tone of the terraces)', hOff !== hOn, { hOn, hOff });
  await setCheck('#t-s5Relief', true); const hOn2 = await hashCanvas(); ok('On again: the same pixels as the first time', hOn2 === hOn, { hOn, hOn2 });
  // (3) the manifest
  let b = await vb(); ok('defaults: no stage5 key', !('stage5' in b), b.stage5);
  await setCheck('#t-s5Relief', false); b = await vb(); ok('Off alone writes { relief: false }', JSON.stringify(b.stage5) === '{"relief":false}', b.stage5);
  const hA = await hashCanvas(); await setCheck('#t-s5Relief', true);
  await ev((v) => { window.__evo.applyViewerBlock(v); window.__evo.redraw(); }, b); await idle(); await idle(); c = await sw(); const hB = await hashCanvas();
  ok('applying the block restores Off (control and state) and the pixels', c.on === false && c.st === false && hB === hA, { c, hA, hB });
  await ev((v) => { const w = JSON.parse(JSON.stringify(v)); delete w.stage5; window.__evo.applyViewerBlock(w); window.__evo.redraw(); }, b); await idle(); await idle(); c = await sw();
  ok('a block without relief loads as ON (a pack saved before V6 opens with the relief)', c.on === true && c.st === true, c);
  // (4) the depth pass
  await setCheck('#t-s5Depth', true); await at(0.5, 0.5);
  let t = await waitFor(() => { const s = window.__evo.st.s5Stats; return s && s.depth && s.exact && s.pose.join() === '0,0'; }); ok('relief on: the base pose arrives', t > 0, t);
  await at(0.02, 0.5); const seen = []; const t0 = Date.now(); let last = null;
  for (;;) { const s = await ev(() => { const x = window.__evo.st.s5Stats; return x ? { d: x.depth, p: x.pose.join(), e: !!x.exact, sh: x.shown ? x.shown.join() : null } : null; }); if (s) { seen.push(s); last = s; } if (last && last.p === '-1.5,0' && last.e) break; if (Date.now() - t0 > 120000) break; await page.waitForTimeout(15); }
  ok('relief on: the far left of the panel is the pose (-1.5, 0) of the wide range', !!last && last.p === '-1.5,0' && last.e, last);
  const far = seen.filter((s) => s.p === '-1.5,0'), inter = far.filter((s) => !s.e);
  ok('relief on: while that pose is computed the panel keeps a DEPTH frame (the nearest ready pose), never the flat scene', far.length > 0 && far.every((s) => s.d === true) && inter.length > 0 && inter.every((s) => s.sh !== null), { n: far.length, inter: inter.length, flat: far.filter((s) => !s.d).length, sample: inter[0] });
  // a click under a pose of the wide range (-0.5, -0.5): the parallax of the frame on the panel is undone, the hero goes to the tile that was clicked
  await at(0.38, 0.25); t = await waitFor(() => { const s = window.__evo.st.s5Stats; return s && s.depth && s.exact && s.pose.join() === '-0.5,-0.5'; }); ok('relief on: the pose (-0.5, -0.5) arrives (exact)', t > 0, t);
  const spot = await ev(() => { const e = window.__evo, sc = e.scene25Get(e.s5Room()), g = e.s5Geo(), PNT = window.EVO.s5.paint, { tid, face, area, Wp, Hp } = sc.paint, S = e.S(), cnt = new Int32Array(sc.Wc * sc.Hc); for (let p = 0; p < Wp * Hp; p++) if (face[p] === 1) cnt[tid[p]]++;
    const hc = sc.toC(Math.floor(e.st.hero.x) - S.ox, Math.floor(e.st.hero.y) - S.oy), cv = document.querySelector('#stage figure:not([hidden]) canvas'), W = cv.clientWidth, H = cv.clientHeight; let best = null;
    for (let i = 0; i < sc.walk.length; i++) { if (!(sc.walk[i] && area[i] > 0 && cnt[i] / area[i] >= 0.9) || Math.hypot(i % sc.Wc - hc[0], ((i / sc.Wc) | 0) - hc[1]) <= 4) continue;
      const cx = i % sc.Wc, cy = (i / sc.Wc) | 0, b = PNT.tilePx(sc, cx, cy), d = g.shift ? g.shift(b[0], b[1]) : [0, 0], sx = g.x + (b[0] + d[0] - g.org[0]) * g.s, sy = g.y + (b[1] + d[1] - g.org[1]) * g.s, m = sc.toMap(cx, cy);
      if (window.EVO.s5.depthview.poseOf(2 * sx / W - 1, 2 * sy / H - 1, true).join() === '-0.5,-0.5' && Math.hypot(d[0], d[1]) >= 1 && S.roomMap && window.EVO.stage.walkable(S, m[1] * S.W + m[0]) && (!best || Math.hypot(d[0], d[1]) > best.sh)) best = { screen: [sx, sy], map: m, sh: Math.hypot(d[0], d[1]) }; }
    return best; });
  ok('relief on: there is a visible tile under that pose whose pixel the parallax moves', !!spot, spot);
  if (spot) { const bb = await page.locator('#stage figure:not([hidden]) canvas').boundingBox(); await page.mouse.move(bb.x + spot.screen[0], bb.y + spot.screen[1]); await idle(); await idle();
    const pz = await ev(() => window.__evo.st.s5d.pose.join()); await page.mouse.click(bb.x + spot.screen[0], bb.y + spot.screen[1]); await idle();
    const hh = await ev(() => { const e = window.__evo, S = e.S(); return [Math.floor(e.st.hero.x) - S.ox, Math.floor(e.st.hero.y) - S.oy]; });
    ok('relief on: the click (pose -0.5, -0.5, parallax undone) puts the hero on the tile that was clicked', pz === '-0.5,-0.5' && hh[0] === spot.map[0] && hh[1] === spot.map[1], { pz, hero: hh, want: spot.map, sh: spot.sh }); }
  await setCheck('#t-s5Relief', false); await at(0.5, 0.5);
  t = await waitFor(() => { const s = window.__evo.st.s5Stats; return s && s.depth && s.exact && s.pose.join() === '0,0'; }); await at(0.02, 0.5);
  t = await waitFor(() => { const s = window.__evo.st.s5Stats; return s && s.depth && s.exact && s.pose.join() === '-1,0'; });
  ok('relief off: the far left is the pose (-1, 0) of the grid of six, as in V3', t > 0, t);
  // entering the mode again resets the switch to ON
  await setCheck('#t-s5Depth', false); await ev(() => window.__evo.setMode('terrain')); await idle(); await ev(() => window.__evo.setMode('stage5')); await idle(); await idle(); c = await sw();
  ok('entering mode 7 again: Relief is ON again', c.on === true && c.st === true, c);
  ok('no page error', a.errs.length === 0, a.errs.slice(0, 3));
  console.log(`${pass} passed, ${fail} failed`); await a.browser.close(); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
