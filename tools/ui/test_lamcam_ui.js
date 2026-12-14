/* T_lambda (go v2, src/s3/lamcam.js; the checkbox "HD-2D projection" of the Stage 3 panel, `st.stage.lam`, OFF by default): the part of the test that needs the page.
   (g) the checkbox exists only in mode 3, in the window, with Cam 6, and is DISABLED where the example declares heroScreen and with Cam 8 and every other camera; the hero share is 0.097 while ON (st.stage.heroFrac untouched, it comes
       back by itself); the manifest writes `viewer.stage.lam` only when ON; leaving the window / the mode turns it off;
   (e) in every room of the dac_stage window the hero's centre is at the centre of the panel with the checkbox ON (unclamped rooms; the clamped ones are REPORTED), the lambda of the view is the one of the room's role, the cut between rooms
       (px for the same hero and view) and the clamp's near deviation (the clamp keeps the Cam 6 formula, src/stage.js is not touched) are REPORTED;
   (f) the picker against a per-pixel z-buffer is `tools/ui/test_pick_ui.js --cam lam` (MEASURED, not enforced).
   "OFF = identical to origin/main" is the canvas-hash table: `node tools/ui/test_lamcam_ui.js --hashes <out.json>` (EVO_ROOT=<dir> runs another checkout of the viewer) and a diff of the two files.
   The mutations of the projection (pp = 0, role ignored, unp with the Cam 6 constants) live in tools/test_lamcam.js.
     NODE_PATH=$(npm root -g) node tools/ui/test_lamcam_ui.js [--hashes out.json] */
const fs = require('fs'), crypto = require('crypto');
const { open } = require('./common');
let pass = 0, fail = 0; const ok = (n, c, x) => { if (c) { pass++; console.log('PASS ' + n); } else { fail++; console.log('FAIL ' + n, x === undefined ? '' : JSON.stringify(x).slice(0, 400)); } };
const rep = (n, x) => console.log('REPORTED ' + n + (x === undefined ? '' : ' ' + JSON.stringify(x)));
const sha = (b) => crypto.createHash('sha1').update(b).digest('hex').slice(0, 12);
const hi = process.argv.indexOf('--hashes'), HASHES = hi > 0 ? process.argv[hi + 1] : null;

(async () => {
  const a = await open({ w: 1500, h: 900, modes: true, orient: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle();
  const enter = async (id) => { await ev(() => window.__evo.setMode('stage')); await idle(); await page.click(`#examples button[data-id="${id}"]`); await idle(); await idle(); };
  const cam = async (id) => { await ev((id) => { const b = document.querySelector(`#presets button[data-id=${id}]`); if (b) b.click(); }, id); await idle(); };
  const CB = () => { const c = document.querySelector('#t-stageLam'); return c ? { exists: true, checked: c.checked, disabled: c.disabled, title: (c.closest('label') || c).title || c.title, shown: c.offsetParent !== null } : { exists: false }; };
  const lamClick = async (want) => { const cur = await ev(() => document.querySelector('#t-stageLam').checked); if (cur !== want) { await ev(() => document.querySelector('#t-stageLam').click()); await idle(); } };
  const STATE = () => { const e = window.__evo, v = e.view(), s = e.st.stage, sl = document.querySelector('#s-heroFrac'); return { lam: s.lam, heroFrac: s.heroFrac, lamFrac: s.lamFrac, slider: sl ? +sl.value : null, hasProj: !!v.proj, vlam: v.lam, preset: e.st.preset }; };

  if (HASHES) { // the canvas hash table of the states that must not change with the checkbox OFF (the default)
    const T = {}, grab = async (name) => { const [u, i] = await ev(() => { const c = document.querySelector('#stage canvas'); return [c.toDataURL('image/png'), document.querySelector('#info').textContent.replace(/\d+(\.\d+)? ?m?s\b/g, '')]; }); T[name] = { canvas: sha(Buffer.from(u.slice(22), 'base64')), info: sha(Buffer.from(i)) }; };
    await enter('dac_stage'); const ids = await ev(() => window.__evo.st.stageRooms.slice());
    for (let i = 0; i < ids.length; i++) { if (i > 0) { await page.click('#stageNext'); await idle(); } await grab('dac_stage Cam6 room ' + ids[i]); }
    for (const c of ['isoE', 'isoW', 'oblique', 'low', 'top', 'classic', 'stagez', 'stage']) { await cam(c); await grab('dac_stage ' + c); }
    for (const id of ['throne_aliahan', 'golden_door', 'golden_throne']) { await enter(id); await grab(id); }
    fs.writeFileSync(HASHES, JSON.stringify(T, null, 1)); console.log('wrote ' + HASHES + ' (' + Object.keys(T).length + ' states)');
    await a.browser.close(); process.exit(0);
  }

  // ---- (g) availability ----
  await enter('dac_stage');
  const c0 = await ev(CB), s0 = await ev(STATE);
  ok('(g) dac_stage, Cam 6: the checkbox exists, is enabled and OFF; the view carries no projection factory', c0.exists && c0.shown && !c0.disabled && !c0.checked && !s0.hasProj && s0.lam === 'off', { c0, s0 });
  await lamClick(true); const s1 = await ev(STATE);
  ok('(g) ON: the view carries the factory and the lambda of the room; st.stage.heroFrac is untouched; the effective share is 0.097 (the slider shows it at its 0.01 step)', s1.lam === 'on' && s1.hasProj && s1.vlam > 0 && s1.heroFrac === s0.heroFrac && Math.abs(s1.slider - 0.1) < 0.006, s1);
  await lamClick(false); const s2 = await ev(STATE);
  ok('(g) OFF again: no factory, heroFrac back to ' + s0.heroFrac + ' (slider ' + s2.slider + ')', s2.lam === 'off' && !s2.hasProj && s2.heroFrac === s0.heroFrac && Math.abs(s2.slider - s0.heroFrac) < 0.006, s2);
  await lamClick(true); const vbOn = await ev(() => window.__evo.viewerBlock()); await lamClick(false); const vbOff = await ev(() => window.__evo.viewerBlock());
  ok('(g) manifest: viewer.stage.lam is written only when ON', vbOn.stage && vbOn.stage.lam === true && vbOff.stage && vbOff.stage.lam === undefined, { on: vbOn.stage, off: vbOff.stage });
  const cams = {}; for (const id of ['isoE', 'isoW', 'oblique', 'low', 'top', 'classic', 'stagez']) { await cam(id); const x = await ev(CB); cams[id] = x.exists ? (x.disabled ? 'disabled' : 'ENABLED') : 'absent'; }
  ok('(g) with every camera but Cam 6 the checkbox is disabled (Cam 8 included): ' + JSON.stringify(cams), Object.values(cams).every((v) => v === 'disabled' || v === 'absent'), cams);
  await cam('stage'); await lamClick(true); await cam('stagez'); const s8 = await ev(STATE), s8c = await ev(CB);
  ok('(g) ON, then Cam 8: inactive (no factory, share back to heroFrac); the box keeps its value and is disabled', !s8.hasProj && s8.lam === 'on' && s8c.disabled && Math.abs(s8.slider - s0.heroFrac) < 0.006, { s8, s8c });
  await cam('stage'); const s9 = await ev(STATE); ok('(g) back to Cam 6: the effect returns', s9.hasProj && s9.lam === 'on', s9);
  const decl = {};
  for (const id of ['throne_aliahan', 'golden_door', 'golden_throne']) { await enter(id); const x = await ev(CB), st = await ev(STATE), hs = await ev(() => window.__evo.st.stage.heroScreen); decl[id] = { disabled: x.disabled, title: x.title.slice(0, 40), heroScreen: !!hs, factory: st.hasProj }; }
  ok('(g) the three examples that declare heroScreen: the checkbox is disabled with a "Requires" tooltip and no factory: ' + JSON.stringify(decl), Object.values(decl).every((d) => d.heroScreen && d.disabled && /Requires/.test(d.title) && !d.factory), decl);
  await enter('dac_stage'); await lamClick(true); await ev(() => window.__evo.setMode('terrain')); await idle();
  const ex1 = await ev(() => ({ lam: window.__evo.st.stage.lam, chk: (document.querySelector('#t-stageLam') || {}).checked })); await ev(() => window.__evo.setMode('stage')); await idle();
  ok('(g) leaving the window to a mode 1 example: the box is OFF and unchecked', ex1.lam === 'off' && ex1.chk === false, ex1);
  await enter('dac_stage'); const ex2 = await ev(STATE); ok('(g) a new window session starts with it OFF', ex2.lam === 'off' && !ex2.hasProj, ex2);
  for (const m of ['terrain', 'rooms', 'curves']) { await ev((m) => window.__evo.setMode(m), m); await idle(); const x = await ev(CB); ok(`(g) mode ${m}: the checkbox is not offered (hidden or absent)`, !x.exists || !x.shown, x); }

  // ---- (e) the rooms of the dac_stage window ----
  await enter('dac_stage'); await lamClick(true);
  const ids = await ev(() => window.__evo.st.stageRooms.slice()), rows = [];
  for (let i = 0; i < ids.length; i++) {
    if (i > 0) { await page.click('#stageNext'); await idle(); }
    await ev(() => window.__evo.draw()); await idle(); // the follow zoom settles on the second frame (as with Cam 6): measure after it
    rows.push(await ev(() => {
      const e = window.__evo, E = window.EVO, S = e.S(), P = e.P, st = e.st, cv = document.querySelector('#stage canvas'), w = cv.clientWidth, h = st.persH || cv.clientHeight, v = e.view();
      const rid = st.stageRooms[st.stageIdx], rec = S.orient.byId.get(st.orientId || rid), role = rec ? rec.dir : null;
      const hx = st.hero.x - S.ox, hy = st.hero.y - S.oy, hc = v.focus[2], c = E.makeCam(S, P, v, w, h), q = c.p(hx, hy, hc);
      const lams = [0.76, 0.79, 0.81].filter((x) => Math.abs(x - v.lam) > 1e-9), cut = {};
      for (const l2 of lams) { const c2 = E.makeCam(S, P, Object.assign({}, v, { lam: l2 }), w, h); let mf = 0, mh = 0; for (let dx = -20; dx <= 20; dx += 2) for (let dy = -12; dy <= 12; dy += 2) { const x = hx + dx, y = hy + dy, a0 = c.p(x, y, hc), a1 = c2.p(x, y, hc), b0 = c.p(x, y, hc + 2 * st.stage.tilesPerH), b1 = c2.p(x, y, hc + 2 * st.stage.tilesPerH); mf = Math.max(mf, Math.hypot(a0[0] - a1[0], a0[1] - a1[1])); mh = Math.max(mh, Math.hypot(b0[0] - b1[0], b0[1] - b1[1])); } cut[v.lam + '->' + l2] = [+mf.toFixed(2), +mh.toFixed(2)]; }
      // the clamp's near distance (the Cam 6 formula of src/stage.js) against the ground distance from the target to the bottom edge of THIS camera
      const FOV = 30 * Math.PI / 180, p = v.pitch * Math.PI / 180, dst = E.stage.dist(E.s3.lamCam.HERO_FRAC, st.stage.tilesPerH), near6 = dst * Math.cos(p) - dst * Math.sin(p) / Math.tan(p + FOV / 2);
      const gb = c.unp(w / 2, h, hc), yw = v.yaw * Math.PI / 180, uB = (gb[0] - hx) * Math.sin(yw) + (gb[1] - hy) * Math.cos(yw);
      const m = /hero ([\d.]+) % of the panel/.exec(document.querySelector('#info').textContent);
      return { room: rid, role, lam: v.lam, dx: q[0] - w / 2, dy: q[1] - h / 2, clamped: !!st.stageClamp, side: st.stageClamp ? (st.stageClamp.near ? 'near' : st.stageClamp.side) : null, heroPct: m ? +m[1] : null, cut, nearDev: +Math.abs(uB - near6).toFixed(3), w, h };
    }));
  }
  const LAMBDA = { Z: 0.76, X: 0.79, Hub: 0.81 };
  ok('(e) the lambda of the view in each room is the one of its role (Z 0.76, X 0.79, Hub 0.81): ' + rows.map((r) => r.room + ':' + r.role + ' ' + r.lam).join(', '), rows.every((r) => r.lam === (LAMBDA[r.role] !== undefined ? LAMBDA[r.role] : 0.75)), rows.map((r) => [r.room, r.role, r.lam]));
  const un = rows.filter((r) => !r.clamped), cl = rows.filter((r) => r.clamped);
  ok(`(e) the hero's centre is at the centre of the panel in the ${un.length} unclamped rooms (worst ${Math.max(0, ...un.map((r) => Math.hypot(r.dx, r.dy))).toFixed(3)} px)`, un.length > 0 && un.every((r) => Math.hypot(r.dx, r.dy) < 0.75), un);
  rep('the clamped rooms (the window box holds the camera, as with Cam 6): offset of the hero from the centre in px', cl.map((r) => ({ room: r.room, side: r.side, dxPx: +r.dx.toFixed(1), dyPx: +r.dy.toFixed(1) })));
  rep('hero share on screen (% of the panel height; the setting is 0.097 at the pivot)', rows.map((r) => [r.room, r.heroPct]));
  rep('the cut between rooms: max image movement in px of the same hero and patch if the OTHER lambdas were used (feet, head 2 H up) [lambda->other: feet px, head px]', rows.map((r) => [r.room, r.cut]));
  rep('the clamp near deviation in tiles (|ground distance to the bottom edge of the T_lambda view - the Cam 6 near distance|), panel ' + rows[0].w + ' x ' + rows[0].h, rows.map((r) => [r.room, r.lam, r.nearDev]));

  // ---- Framing: Room + the checkbox: roomFit computes the fit with the same projection as view() (T_lambda) ----
  await ev(() => { const f = document.querySelector('#stageFrame'); f.value = 'room'; f.dispatchEvent(new Event('change', { bubbles: true })); }); await idle();
  const fr = [];
  for (let i = 0; i < ids.length; i++) {
    await ev((i) => { const e = window.__evo; while (e.st.stageRooms[e.st.stageIdx] !== e.st.stageRooms[i]) document.querySelector('#stageNext').click(); }, i); await idle();
    await ev(() => window.__evo.draw()); await idle();
    fr.push(await ev(() => {
      const e = window.__evo, E = window.EVO, S = e.S(), P = e.P, st = e.st, cv = document.querySelector('#stage canvas'), w = cv.clientWidth, h = st.persH || cv.clientHeight, v = e.view(), r = S.orient.byId.get(st.orientId), b = r.bbox;
      const tight = (vv) => { const c = E.makeCam(S, P, vv, w, h); let m = 0; for (const x of [b[0], b[2]]) for (const y of [b[1], b[3]]) for (const z of [r.hMin, r.hMax]) { const q = c.p(x, y, z); m = Math.max(m, Math.abs(q[0] - w / 2) / (w / 2), Math.abs(q[1] - h / 2) / (h / 2)); } return +m.toFixed(4); };
      return { room: r.id, lam: v.lam, hasProj: !!v.proj, T_lambda: tight(v), cam6: tight(Object.assign({}, v, { proj: undefined, lam: undefined })) };
    }));
  }
  ok('(h) Framing: Room + the checkbox: the 8 corners of every window room touch the 0.94 margin of the panel under the SAME T_lambda projection (' + fr.map((x) => x.room + ': ' + x.T_lambda).join(', ') + ')', fr.every((x) => x.hasProj && Math.abs(x.T_lambda - 0.94) < 0.004), fr);
  ok('(h) the check discriminates: the same framing measured with the Cam 6 projection is off the margin in at least one room (' + fr.map((x) => x.room + ': ' + x.cam6).join(', ') + ')', fr.some((x) => Math.abs(x.cam6 - 0.94) > 0.008), fr);
  await lamClick(false); await ev(() => window.__evo.draw()); await idle();
  const fo = await ev(() => { const e = window.__evo, E = window.EVO, S = e.S(), st = e.st, cv = document.querySelector('#stage canvas'), w = cv.clientWidth, h = st.persH || cv.clientHeight, r = S.orient.byId.get(st.orientId), b = r.bbox, c = E.makeCam(S, e.P, e.view(), w, h); let m = 0; for (const x of [b[0], b[2]]) for (const y of [b[1], b[3]]) for (const z of [r.hMin, r.hMax]) { const q = c.p(x, y, z); m = Math.max(m, Math.abs(q[0] - w / 2) / (w / 2), Math.abs(q[1] - h / 2) / (h / 2)); } return +m.toFixed(4); });
  ok('(h) box OFF again: the room framing is the one of Cam 6 (corners at the 0.94 margin: ' + fo + ')', Math.abs(fo - 0.94) < 0.004, fo);

  ok('no page errors', a.errs.length === 0, a.errs);
  console.log(`\n${pass} passed, ${fail} failed`); await a.browser.close(); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
