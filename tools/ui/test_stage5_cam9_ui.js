/* STAGE 5 (mode 7), V2 "CAM 9 + FLAT PAINTER" in the viewer (src/s5/paint.js drawn by src/ui.js when the preset `s5` is on in mode 7).
   (1) Cam 9 is offered by mode 7 ONLY and is its default; modes 1 and 3 do not show the button and keep their own default camera;
   (2) in Cam 9 the panel shows the sprite scene of the hero's room: for each room of the chain 27 > 20 > 17 > 6 > 5 the frame has the size of the golden trim box, the painted-pixel count of the
       golden (mock/golden/paint_room<id>_ps2.json) and, at the 48 golden sample points, the canvas colour is the golden colour truncated like numpy's astype(uint8) (the real canvas, read back);
   (3) zoom and pan of the viewer move / scale the scene (sample points follow); a click on the background of the canvas does not place the hero, the stake or an objective (the terrain pickers do not apply; since V4 a click on a tile of the scene moves the hero, see test_stage5_chain_ui.js);
   (4) Cam 1-8 of mode 7 still show the terrain (no scene caption) and Cam 9 brings the scene back; a manifest saved at Cam 9 carries `camera: s5` and loads back;
   (5) no page error.
     NODE_PATH=$(npm root -g) node tools/ui/test_stage5_cam9_ui.js */
const fs = require('fs'), path = require('path');
const { open } = require('./common');
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('PASS ' + name); } else { fail++; console.log('FAIL ' + name, extra === undefined ? '' : JSON.stringify(extra).slice(0, 700)); } };
const GOLD = path.join(__dirname, '../../docs/crystallizers/07-stage5/mock/golden');
const BG = [26, 22, 38];
(async () => {
  const a = await open({ w: 1500, h: 900, modes: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle();
  const goRoom = async (id) => { await ev((id) => { const e = window.__evo, S = e.S(), c = window.EVO.stage.roomCentre(S, id); e.st.stageIdx = e.st.stageRooms.indexOf(id); e.st.follow = true; e.st.hero = { x: S.ox + c.x, y: S.oy + c.y }; e.redraw(); }, id); await idle(); await idle(); };
  const stats = () => ev(() => { const s = window.__evo.st; return { preset: s.preset, s5: s.s5Stats || null, cap: (document.querySelector('#stage figcaption') || {}).innerText || '', panels: document.querySelectorAll('#stage figure:not([hidden]) canvas').length, follow: s.follow, zoom: s.zoom }; });
  // the canvas pixel under frame pixel (fr, fc): the panel is centred (zoom 1, pan 0) and drawn at `scale`, rounded like the drawImage call of paint.js
  const px = (sx, sy) => ev(({ sx, sy }) => { const cv = document.querySelector('#stage figure:not([hidden]) canvas'), d = cv.width / cv.clientWidth, x = Math.floor(sx * d), y = Math.floor(sy * d); if (x < 0 || y < 0 || x >= cv.width || y >= cv.height) return null; return Array.from(cv.getContext('2d').getImageData(x, y, 1, 1).data.slice(0, 3)); }, { sx, sy });
  const panel = () => ev(() => { const cv = document.querySelector('#stage figure:not([hidden]) canvas'); return { pw: cv.clientWidth, ph: cv.clientHeight }; });
  const samplesAt = async (g, st, zoom, panX, panY) => { // returns the number of golden samples whose canvas colour is the golden colour (truncated) and the total checked
    const { pw, ph } = await panel(), w = g.box[3] - g.box[2], h = g.box[1] - g.box[0], s = st.s5.scale, x0 = Math.round((pw - w * s) / 2 + panX), y0 = Math.round((ph - h * s) / 2 + panY);
    let good = 0, n = 0, off = 0; const bad = [];
    for (const [r, c, R, G, B] of g.samples) {
      const fr = r - g.box[0], fc = c - g.box[2]; if (fr < 0 || fc < 0 || fr >= h || fc >= w) continue; n++;
      const got = await px(x0 + (fc + 0.5) * s, y0 + (fr + 0.5) * s), exp = [Math.floor(R), Math.floor(G), Math.floor(B)];
      if (!got) { off++; continue; } // outside the panel (zoomed or panned away): nothing to read
      if (got.every((v, i) => v === exp[i])) good++; else if (bad.length < 3) bad.push({ r, c, got, exp });
    }
    return { good, n: n - off, off, bad, x0, y0, s };
  };
  // (1) the camera bar per mode
  const btn = () => ev(() => { const b = document.querySelector('#presets button[data-id="s5"]'); return b ? { shown: !!b.offsetParent, on: b.classList.contains('on'), label: b.textContent } : null; });
  await ev(() => window.__evo.setMode('stage5')); await idle(); await idle();
  let b = await btn(), s0 = await stats();
  ok('mode 7 opens at Cam 9 (preset s5, the button is shown and active, labelled "Cam 9")', s0.preset === 's5' && b && b.shown && b.on && b.label === 'Cam 9', { s0: s0.preset, b });
  const others = await ev(() => ['isoE', 'isoW', 'oblique', 'low', 'top', 'stage', 'classic', 'stagez'].map((id) => { const x = document.querySelector(`#presets button[data-id="${id}"]`); return !!x && !!x.offsetParent; }));
  ok('mode 7 still offers Cam 1-8 (the Stage cameras of mode 3)', others.every(Boolean), others);
  await ev(() => window.__evo.setMode('stage')); await idle(); await idle();
  b = await btn(); s0 = await stats();
  ok('mode 3 (Stage) does not show Cam 9 and keeps its default camera (Cam 6)', b && !b.shown && s0.preset === 'stage', { b, preset: s0.preset });
  await ev(() => window.__evo.setMode('terrain')); await idle(); await idle();
  b = await btn(); s0 = await stats();
  ok('mode 1 (Terrain) does not show Cam 9 and keeps Cam 3', b && !b.shown && s0.preset === 'oblique', { b, preset: s0.preset });
  // (2) the scene of each room of the chain
  await ev(() => window.__evo.setMode('stage5')); await idle(); await idle();
  await ev(() => { const i = document.querySelector('#t-s5Relief'); i.checked = false; i.dispatchEvent(new Event('change', { bubbles: true })); }); await idle(); // V6 (announced in the PR): this test measures the scene of the MOCK (golden colours / the V3-V4 behaviour of the flat fallback and the grid of six poses), so Relief is switched off; the relief itself is tools/ui/test_stage5_relief_ui.js
  await ev(() => { const i = document.querySelector('#t-s5Talud'); i.checked = false; i.dispatchEvent(new Event('change', { bubbles: true })); }); await idle(); // V7 (announced in the PR): the talud is ON by default since [U] 2026-12-01 13:28; this test measures the scene of the MOCK, so the talud is switched off like the relief
  await ev(() => { const i = document.querySelector('#s-s5StairLen'); i.value = 1; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); }); await idle(); // V7.6 (announced in the PR): the stairs are cut to 0.5 of the DAC length by default since [U]'s 2026-12-01 16:19 request; this test measures the scene of the mock (the golden, the DAC length), so it sets the slider to 1
  // V4 (announced in the PR): the guide (route, entry / exit marks, hero) is drawn OVER the scene and covers some golden sample points; this test measures the V2 painter, so the guide is off here (test_stage5_chain_ui.js tests it)
  await page.evaluate(() => { const i = document.querySelector('#t-s5Guide'); if (i) { i.checked = false; i.dispatchEvent(new Event('change', { bubbles: true })); } }); await idle();
  for (const id of [27, 20, 17, 6, 5]) {
    await goRoom(id); const g = JSON.parse(fs.readFileSync(path.join(GOLD, `paint_room${id}_ps2.json`), 'utf8')), st = await stats(), w = g.box[3] - g.box[2], h = g.box[1] - g.box[0];
    ok(`room ${id}: one panel, caption "2.5D scene · room ${id}", frame ${w} x ${h}, ${g.painted} painted px (the golden of the mock)`,
      st.panels === 1 && st.s5 && st.s5.room === id && st.s5.w === w && st.s5.h === h && st.s5.painted === g.painted && new RegExp(`2\\.5D scene · room ${id}`).test(st.cap), { s5: st.s5, cap: st.cap.slice(0, 120), exp: [w, h, g.painted] });
    const r = await samplesAt(g, st, 1, 0, 0), pn = await panel(), integer = Math.abs(st.s5.scale - Math.round(st.s5.scale)) < 1e-9;
    if (integer) ok(`room ${id}: the canvas shows the golden colour at the ${r.n} sample points inside the frame (integer scale ${st.s5.scale})`, r.n >= 40 && r.good === r.n, r);
    else ok(`room ${id}: the frame does not fit the panel at 1, so it takes the exact fraction ${+st.s5.scale.toFixed(4)} of the tighter side and is fully visible (nearest-neighbour: no exact pixel to compare)`,
      Math.abs(st.s5.scale - Math.min(pn.pw / w, pn.ph / h)) < 1e-9 && st.s5.scale < 1 && r.x0 >= 0 && r.y0 >= 0 && r.x0 + w * st.s5.scale <= pn.pw + 1 && r.y0 + h * st.s5.scale <= pn.ph + 1, { s: st.s5.scale, pn, w, h, r: [r.x0, r.y0] });
    if (id === 17) {
      const corner = await px(r.x0 + 0.5 * st.s5.scale, r.y0 + 0.5 * st.s5.scale);
      ok('room 17: the unpainted margin of the frame is the background colour of the mock', corner.join() === BG.join(), corner);
      // (3) zoom, pan, click
      await ev(() => { const e = window.__evo; e.st.s5v = { zoom: 2, panX: 40, panY: -30 }; e.redraw(); }); await idle(); await idle();
      const sz = await stats(), rz = await samplesAt(g, sz, 2, 40, -30);
      ok('zoom 2 and a pan of (40, -30) px: the scale doubles and the sample points follow', Math.abs(sz.s5.scale - 2 * st.s5.scale) < 1e-9 && rz.good === rz.n && rz.n >= 20, { scale: sz.s5.scale, rz });
      await ev(() => { const e = window.__evo; e.st.s5v = null; e.redraw(); }); await idle(); await idle();
      // the real wheel and drag act on the Cam 9 view only: the hero tracking of Cam 6 (follow, zoom) is not touched
      const bb0 = await page.locator('#stage figure:not([hidden]) canvas').boundingBox(), t0 = await stats(), cx = bb0.x + bb0.width / 2, cy = bb0.y + bb0.height / 2;
      await page.mouse.move(cx, cy); await page.mouse.wheel(0, -100); await idle();
      const tw = await stats(); ok('one wheel step zooms the scene by 1.1 and leaves the hero tracking (follow, zoom) alone', Math.abs(tw.s5.scale / t0.s5.scale - 1.1) < 1e-6 && tw.follow === t0.follow && tw.zoom === t0.zoom, { t0: t0.s5.scale, tw: tw.s5.scale, f: [t0.follow, tw.follow], z: [t0.zoom, tw.zoom] });
      await page.mouse.move(cx, cy); await page.mouse.down(); await page.mouse.move(cx + 37, cy - 21, { steps: 4 }); await page.mouse.up(); await idle();
      const pn = await ev(() => ({ v: window.__evo.st.s5v, follow: window.__evo.st.follow, yaw: window.__evo.st.yawOff, pitch: window.__evo.st.pitchOff }));
      ok('a drag pans the scene by the mouse offset (37, -21), does not orbit and keeps the follow', Math.abs(pn.v.panX - 37) < 1e-9 && Math.abs(pn.v.panY + 21) < 1e-9 && pn.follow === t0.follow && pn.yaw === 0 && pn.pitch === 0, pn);
      await page.dblclick('#stage figure:not([hidden]) canvas'); await idle();
      const rs = await ev(() => window.__evo.st.s5v); ok('a double click resets the Cam 9 view (zoom 1, no pan)', rs === null || (rs.zoom === 1 && rs.panX === 0 && rs.panY === 0), rs);
      const before = await ev(() => { const e = window.__evo; return JSON.stringify({ hero: e.st.hero, idx: e.st.stageIdx, stake: e.inc && e.inc.stake, obj: e.inc && e.inc.objectives }); });
      const bb = await page.locator('#stage figure:not([hidden]) canvas').boundingBox(); await page.mouse.click(bb.x + 4, bb.y + 4); await idle(); // V4 (announced in the PR): a click on a TILE of the scene now moves the hero (test_stage5_chain_ui.js); the corner of the panel is outside the scene
      const after = await ev(() => { const e = window.__evo; return JSON.stringify({ hero: e.st.hero, idx: e.st.stageIdx, stake: e.inc && e.inc.stake, obj: e.inc && e.inc.objectives }); });
      ok('a click on the background of the Cam 9 canvas (outside the scene) does not move the hero, the room or the marks (the terrain pickers do not apply)', before === after, { before, after });
      const scoped = await ev(() => window.EVO.s5.scene.build && true); ok('the scene module is the namespace `E.s5` (no new top-level name)', scoped === true);
    }
  }
  // (4) the terrain cameras of mode 7 and the way back
  await page.click('#presets button[data-id="oblique"]'); await idle(); await idle();
  let t = await stats();
  ok('Cam 3 in mode 7 shows the terrain: no scene caption, the terrain technique caption instead', t.preset === 'oblique' && !/2\.5D scene/.test(t.cap) && /polys|walls/.test(t.cap), t.cap.slice(0, 160));
  await page.click('#presets button[data-id="stage"]'); await idle(); await idle();
  t = await stats(); ok('Cam 6 in mode 7 shows the terrain too', t.preset === 'stage' && !/2\.5D scene/.test(t.cap), t.cap.slice(0, 160));
  await page.click('#presets button[data-id="s5"]'); await idle(); await idle();
  t = await stats(); ok('back to Cam 9: the scene of the hero\'s room is drawn again (room 5, the last one visited: cached after the first build)', t.preset === 's5' && t.s5 && t.s5.room === 5 && t.s5.cached === true, t);
  // (5) the manifest
  const vb = await ev(() => window.__evo.viewerBlock());
  ok('the manifest block written at Cam 9 has camera s5 and mode stage5', vb.camera === 's5' && vb.mode === 'stage5', vb);
  await ev((vb) => window.__evo.applyViewerBlock(vb), vb); await idle(); await idle();
  t = await stats(); ok('applying that block again keeps Cam 9 in mode 7', t.preset === 's5' && !!t.s5, t.preset);
  ok('no page error', a.errs.length === 0, a.errs.slice(0, 3));
  console.log(`\n${pass} passed, ${fail} failed`); await a.browser.close(); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
