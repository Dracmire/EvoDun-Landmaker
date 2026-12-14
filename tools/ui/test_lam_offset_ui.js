/* Stage 3 · the common lambda OFFSET and the maqueta CAMERA LIMIT (go stage3_lam_offset). The part of the test that needs the page.
   Part 1 (slider "stageLamOffset", st.stage.lamOffset, 0 by default; lambda_eff = clamp(lambda_room + offset, 0, 1), ONE helper in ui.js for view(), the room-fit view and the info line):
     (a) it is in mode 3 next to the checkbox, DISABLED with a "Requires: turn on HD-2D projection" tooltip while the checkbox is OFF, enabled when ON; it is in the maqueta example too; manifest viewer.stage.lamOffset only when not 0 (validated in fields.js);
         it ends with the window session; (b) with the checkbox OFF a non-zero offset does not change one pixel; (c) view().lam is the saturated sum in every room of dac_stage and of the maqueta, and the info line says "lambda a + offset b = c" (not at offset 0);
         (d) the hero stays at the centre of the panel for -1 -0.5 0 +0.5 +1 and the room framing (Framing: Room) fits the same projection as view() (the 8 corners at the 0.94 margin) with offsets +-0.5; the round trip unp(p()) <= 0.01 tile;
         (e) maqueta: offset +1 gives the SAME PIXELS as the checkbox OFF (Cam 6) in 7 rooms, offset -1 keeps the pillar verticals vertical.
   Part 2 (checkbox "maqLamClamp", st.stage.maqClamp, OFF by default; only in the maqueta example, HIDDEN in the other examples of mode 3): (f) with it OFF the hero is at the centre of the panel in the 20 rooms (the Cam 6 clamp is not called), with it ON the
         clamped rooms are those of PR #178 (Y10, Y11, Y16; REPORTED); manifest viewer.stage.maqClamp only when ON; ends with the session.
   `--hashes out.json`: the canvas hashes of the 20 maqueta rooms with the limit ON and the checkbox OFF / ON (diff against EVO_ROOT=<main>: with the limit ON they must be the pixels of main).
     NODE_PATH=$(npm root -g) node tools/ui/test_lam_offset_ui.js [--hashes out.json] */
const fs = require('fs'), crypto = require('crypto');
const { open } = require('./common');
let pass = 0, fail = 0; const ok = (n, c, x) => { if (c) { pass++; console.log('PASS ' + n); } else { fail++; console.log('FAIL ' + n, x === undefined ? '' : JSON.stringify(x).slice(0, 500)); } };
const rep = (n, x) => console.log('REPORTED ' + n + (x === undefined ? '' : ' ' + JSON.stringify(x)));
const sha = (b) => crypto.createHash('sha1').update(b).digest('hex').slice(0, 12);
const hi = process.argv.indexOf('--hashes'), HASHES = hi > 0 ? process.argv[hi + 1] : null;
const SEVEN = ['Y10', 'Y11', 'Y16', 'h24', 'X0', 'X3', 'X5'];

(async () => {
  const a = await open({ w: 1500, h: 900, modes: true, orient: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle();
  const enter = async (id) => { await ev(() => window.__evo.setMode('stage')); await idle(); await page.click(`#examples button[data-id="${id}"]`); await idle(); await idle(); };
  const enterMaq = async () => { await enter('maqueta_5f_lectura'); await page.waitForFunction(() => window.__evo.st.maqLM, null, { timeout: 120000 }); await idle(); await ev(() => window.__evo.redraw()); await idle(); };
  const lamClick = async (want) => { const cur = await ev(() => document.querySelector('#t-stageLam').checked); if (cur !== want) { await ev(() => document.querySelector('#t-stageLam').click()); await idle(); } await ev(() => window.__evo.redraw()); await idle(); };
  const clampClick = async (want) => { const cur = await ev(() => document.querySelector('#t-maqLamClamp').checked); if (cur !== want) { await ev(() => document.querySelector('#t-maqLamClamp').click()); await idle(); } await ev(() => window.__evo.redraw()); await idle(); };
  const setOff = async (v) => { await ev((v) => { const s = document.querySelector('#stageLamOffset'); s.value = String(v); s.dispatchEvent(new Event('change', { bubbles: true })); }, v); await idle(); await ev(() => window.__evo.redraw()); await idle(); };
  const goRoom = async (id) => { await page.selectOption('#maqLamRoom', String(id)); await idle(); await ev(() => window.__evo.redraw()); await idle(); };
  const shot = async () => { const u = await ev(() => document.querySelector('#stage canvas').toDataURL('image/png')); return Buffer.from(u.split(',')[1], 'base64'); };
  const SL = () => { const s = document.querySelector('#stageLamOffset'), c = document.querySelector('#t-maqLamClamp'), shown = (e) => !!e && !!e.closest('label') && e.closest('label').offsetParent !== null && !e.closest('label').classList.contains('mh');
    return { slider: s ? { shown: shown(s), disabled: s.disabled, value: +s.value, min: +s.min, max: +s.max, step: +s.step, title: (s.closest('label').title || s.title || '') } : null, clamp: c ? { shown: shown(c), checked: c.checked, disabled: c.disabled } : null }; };

  if (HASHES) { // canvas hashes of the maqueta rooms, limit ON (= main) with the checkbox OFF and ON
    const T = {}; await enterMaq(); if (await ev(() => !!document.querySelector('#t-maqLamClamp'))) await clampClick(true);
    const rooms = await ev(() => window.__evo.st.maqLM.model.rooms.map((r) => ({ id: r.id, name: r.name })));
    for (const lam of [false, true]) { await lamClick(lam); for (const r of rooms) { await goRoom(r.id); const [u, i] = await ev(() => [document.querySelector('#stage canvas').toDataURL('image/png'), document.querySelector('#info').textContent.replace(/\d+(\.\d+)? ?m?s\b/g, '')]); T[`maqueta ${lam ? 'ON' : 'OFF'} ${r.name}`] = { canvas: sha(Buffer.from(u.split(',')[1], 'base64')), info: sha(Buffer.from(i.replace(/ \d+(\.\d+)?$/, ''))) }; } }
    fs.writeFileSync(HASHES, JSON.stringify(T, null, 1)); console.log('wrote ' + HASHES + ' (' + Object.keys(T).length + ' states)'); await a.browser.close(); process.exit(0);
  }

  // ---------------- Part 1 · the offset in dac_stage ----------------
  await enter('dac_stage');
  const s0 = await ev(SL);
  ok('(a) dac_stage: the offset slider is in the panel, -1 .. +1 step 0.05, at 0, DISABLED with "Requires: turn on HD-2D projection" while the checkbox is OFF', s0.slider && s0.slider.shown && s0.slider.disabled && s0.slider.value === 0 && s0.slider.min === -1 && s0.slider.max === 1 && s0.slider.step === 0.05 && /Requires: turn on HD-2D projection/.test(s0.slider.title), s0);
  ok('(a) dac_stage: the maqueta camera-limit checkbox is not offered (hidden, not greyed)', !s0.clamp || !s0.clamp.shown, s0);
  const base = await ev(() => { const e = window.__evo; return { cv: [document.querySelector('#stage canvas').clientWidth], info: document.querySelector('#info').textContent }; });
  // (b) checkbox OFF: the offset changes nothing
  await ev(() => window.__evo.redraw()); await idle(); await ev(() => window.__evo.redraw()); await idle(); const p0 = await shot(); await ev(() => { window.__evo.st.stage.lamOffset = 0.5; }); await ev(() => window.__evo.redraw()); await idle(); const pOff = await shot(); await ev(() => { window.__evo.st.stage.lamOffset = 0; }); await ev(() => window.__evo.redraw()); await idle();
  ok('(b) the checkbox OFF: an offset of +0.5 does not change one pixel of the canvas', p0.equals(pOff));
  await lamClick(true); const s1 = await ev(SL);
  ok('(a) the checkbox ON enables the slider', s1.slider && !s1.slider.disabled, s1);
  const ids = await ev(() => window.__evo.st.stageRooms.slice());
  // (c) the lambda of the view in each room and the info line
  const base0 = {}, rowsC = [];
  for (let i = 0; i < ids.length; i++) { if (i > 0) { await page.click('#stageNext'); await idle(); } await ev(() => window.__evo.draw()); await idle(); base0[ids[i]] = (await ev(() => window.__evo.view().lam)); }
  for (const off of [-1, -0.5, 0.05, 0.5, 1]) { await setOff(off); for (let i = 0; i < ids.length; i++) { await ev((i) => { const e = window.__evo; while (e.st.stageRooms[e.st.stageIdx] !== e.st.stageRooms[i]) document.querySelector('#stageNext').click(); }, i); await idle(); await ev(() => window.__evo.draw()); await idle();
      rowsC.push(await ev(([off, id]) => { const e = window.__evo, v = e.view(), t = document.querySelector('#info').textContent; return { off, id, lam: v.lam, info: (/λ ([\d.]+) \+ offset (-?[\d.]+) = ([\d.]+)/.exec(t) || []).slice(1).map(Number) }; }, [off, ids[i]])); } }
  const sat = (l, o) => Math.min(1, Math.max(0, l + o));
  ok(`(c) view().lam = clamp(lambda of the room + offset, 0, 1) in ${ids.length} rooms x 5 offsets (${rowsC.filter((r) => Math.abs(r.lam - sat(base0[r.id], r.off)) < 1e-9).length} of ${rowsC.length})`, rowsC.every((r) => Math.abs(r.lam - sat(base0[r.id], r.off)) < 1e-9), rowsC.filter((r) => Math.abs(r.lam - sat(base0[r.id], r.off)) >= 1e-9).slice(0, 3));
  ok('(c) the info line says "lambda base + offset = effective" with the SAME effective lambda as the view (and the base without the offset)', rowsC.every((r) => r.info.length === 3 && Math.abs(r.info[2] - r.lam) < 1e-4 && Math.abs(r.info[0] - base0[r.id]) < 1e-4 && Math.abs(r.info[1] - r.off) < 1e-9), rowsC.filter((r) => !(r.info.length === 3 && Math.abs(r.info[2] - r.lam) < 1e-4)).slice(0, 3));
  await setOff(0); const t0 = await ev(() => document.querySelector('#info').textContent); ok('(c) offset 0: the info line carries no offset text (it reads as before)', !/offset/.test(t0));
  // (d) the hero stays at the centre, the room framing fits the same projection, the round trip
  const rowsD = [];
  for (const off of [-1, -0.5, 0, 0.5, 1]) { await setOff(off); for (let i = 0; i < ids.length; i++) { await ev((i) => { const e = window.__evo; while (e.st.stageRooms[e.st.stageIdx] !== e.st.stageRooms[i]) document.querySelector('#stageNext').click(); }, i); await idle(); await ev(() => window.__evo.draw()); await idle();
      rowsD.push(await ev(([off]) => { const e = window.__evo, E = window.EVO, S = e.S(), P = e.P, st = e.st, cv = document.querySelector('#stage canvas'), w = cv.clientWidth, h = st.persH || cv.clientHeight, v = e.view(), hx = st.hero.x - S.ox, hy = st.hero.y - S.oy, hc = v.focus[2], c = E.makeCam(S, P, v, w, h), q = c.p(hx, hy, hc), u = c.unp(q[0], q[1], hc);
        return { off, room: st.stageRooms[st.stageIdx], dx: q[0] - w / 2, dy: q[1] - h / 2, clamped: !!st.stageClamp, rt: Math.hypot(u[0] - hx, u[1] - hy), cellSame: E.stage.cellOf(S, Math.floor(u[0]), Math.floor(u[1])) === E.stage.cellOf(S, Math.floor(hx), Math.floor(hy)) }; }, [off])); } }
  const unc = rowsD.filter((r) => !r.clamped);
  ok(`(d) offsets -1 -0.5 0 +0.5 +1: the hero's centre is at the centre of the panel in the ${unc.length} unclamped (room, offset) views (worst ${Math.max(0, ...unc.map((r) => Math.hypot(r.dx, r.dy))).toFixed(3)} px)`, unc.length > 20 && unc.every((r) => Math.hypot(r.dx, r.dy) < 0.75), unc.filter((r) => Math.hypot(r.dx, r.dy) >= 0.75).slice(0, 3));
  ok(`(d) the round trip unp(p(hero)) is the hero within 0.01 tile and the tile under the hero is the same, over ${rowsD.length} views (worst ${Math.max(...rowsD.map((r) => r.rt)).toExponential(1)} tile)`, rowsD.every((r) => r.rt <= 0.01 && r.cellSame), rowsD.filter((r) => !(r.rt <= 0.01 && r.cellSame)).slice(0, 3));
  await ev(() => { const f = document.querySelector('#stageFrame'); f.value = 'room'; f.dispatchEvent(new Event('change', { bubbles: true })); }); await idle();
  const fr = [];
  for (const off of [-0.5, 0.5]) { await setOff(off); for (let i = 0; i < ids.length; i++) { await ev((i) => { const e = window.__evo; while (e.st.stageRooms[e.st.stageIdx] !== e.st.stageRooms[i]) document.querySelector('#stageNext').click(); }, i); await idle(); await ev(() => window.__evo.draw()); await idle();
      fr.push(await ev(([off]) => { const e = window.__evo, E = window.EVO, S = e.S(), P = e.P, st = e.st, cv = document.querySelector('#stage canvas'), w = cv.clientWidth, h = st.persH || cv.clientHeight, v = e.view(), r = S.orient.byId.get(st.orientId), b = r.bbox, c = E.makeCam(S, P, v, w, h); let m = 0;
        for (const x of [b[0], b[2]]) for (const y of [b[1], b[3]]) for (const z of [r.hMin, r.hMax]) { const q = c.p(x, y, z); m = Math.max(m, Math.abs(q[0] - w / 2) / (w / 2), Math.abs(q[1] - h / 2) / (h / 2)); } return { off, room: r.id, lam: v.lam, tight: +m.toFixed(4) }; }, [off])); } }
  ok(`(d) Framing: Room with offset +-0.5: the 8 corners of every room touch the 0.94 margin under the SAME effective lambda as view() (${fr.length} views, worst error ${Math.max(...fr.map((x) => Math.abs(x.tight - 0.94))).toFixed(4)})`, fr.every((x) => Math.abs(x.tight - 0.94) < 0.004), fr.filter((x) => Math.abs(x.tight - 0.94) >= 0.004).slice(0, 3));
  await ev(() => { const f = document.querySelector('#stageFrame'); f.value = 'hero'; f.dispatchEvent(new Event('change', { bubbles: true })); }); await idle();
  // manifest, session end
  await setOff(0.35); const vb = await ev(() => window.__evo.viewerBlock()); await setOff(0); const vb0 = await ev(() => window.__evo.viewerBlock());
  ok('(a) manifest: viewer.stage.lamOffset is written only when not 0 (0.35 here)', vb.stage && vb.stage.lamOffset === 0.35 && vb0.stage && vb0.stage.lamOffset === undefined, { on: vb.stage, off: vb0.stage });
  await setOff(-0.4); await ev(() => window.__evo.setMode('terrain')); await idle(); const ex1 = await ev(() => ({ off: window.__evo.st.stage.lamOffset, v: document.querySelector('#stageLamOffset').value })); await enter('dac_stage'); const ex2 = await ev(() => ({ off: window.__evo.st.stage.lamOffset, lam: window.__evo.st.stage.lam, v: document.querySelector('#stageLamOffset').value }));
  ok('(a) the offset ends with the window session on every exit (a new session starts at 0 with the checkbox OFF)', ex1.off === 0 && ex1.v === '0' && ex2.off === 0 && ex2.lam === 'off' && ex2.v === '0', { ex1, ex2 });

  // ---------------- Part 1 + 2 · the maqueta ----------------
  await enterMaq();
  const m0 = await ev(SL);
  ok('(a) maqueta: the offset slider is offered (disabled while the checkbox is OFF); the camera-limit checkbox is offered and UNCHECKED', m0.slider && m0.slider.shown && m0.slider.disabled && m0.clamp && m0.clamp.shown && !m0.clamp.checked && !m0.clamp.disabled, m0);
  const rooms = await ev(() => window.__evo.st.maqLM.model.rooms.map((r) => ({ id: r.id, name: r.name, lam: r.lam })));
  const byName = Object.fromEntries(rooms.map((r) => [r.name, r]));
  // (f) limit OFF (default): the hero at the centre in the 20 rooms, checkbox OFF and ON
  const cen = {};
  for (const lam of [false, true]) { await lamClick(lam); for (const r of rooms) { await goRoom(r.id); (cen[r.name] = cen[r.name] || {})[lam ? 'on' : 'off'] = await ev(() => { const e = window.__evo, h = e.O.hero, cv = document.querySelector('#stage canvas'), hh = e.st.persH || cv.clientHeight; return { dx: h.stats.centre[0] - cv.clientWidth / 2, dy: h.stats.centre[1] - hh / 2, clamped: !!e.st.stageClamp }; }); } }
  const worst = (k) => Math.max(...rooms.map((r) => Math.hypot(cen[r.name][k].dx, cen[r.name][k].dy)));
  ok(`(f) camera limit OFF (the default): the hero is at the centre of the panel in ${rooms.length} of 20 rooms, checkbox OFF (worst ${worst('off').toFixed(3)} px) and ON (${worst('on').toFixed(3)} px); the clamp is never applied`, rooms.length === 20 && worst('off') < 0.75 && worst('on') < 0.75 && rooms.every((r) => !cen[r.name].off.clamped && !cen[r.name].on.clamped), rooms.filter((r) => Math.hypot(cen[r.name].off.dx, cen[r.name].off.dy) >= 0.75).map((r) => [r.name, cen[r.name].off]));
  // limit ON: the clamped rooms of PR #178
  await clampClick(true); const clOn = {}; for (const lam of [false, true]) { await lamClick(lam); for (const r of rooms) { await goRoom(r.id); (clOn[r.name] = clOn[r.name] || {})[lam ? 'on' : 'off'] = await ev(() => { const e = window.__evo, h = e.O.hero, cv = document.querySelector('#stage canvas'), hh = e.st.persH || cv.clientHeight; return { px: Math.hypot(h.stats.centre[0] - cv.clientWidth / 2, h.stats.centre[1] - hh / 2), clamped: !!e.st.stageClamp }; }); } }
  const off3 = rooms.filter((r) => clOn[r.name].off.px > 0.75).map((r) => r.name);
  ok('(f) camera limit ON: the hero is off the centre exactly in the rooms of PR #178 (Y10, Y11, Y16), the same with the checkbox OFF and ON', off3.join() === 'Y10,Y11,Y16' && rooms.filter((r) => clOn[r.name].on.px > 0.75).map((r) => r.name).join() === 'Y10,Y11,Y16', { off3, clOn: Object.fromEntries(['Y10', 'Y11', 'Y16'].map((n) => [n, clOn[n]])) });
  rep('hero off the centre with the limit ON (px, checkbox OFF)', Object.fromEntries(off3.map((n) => [n, +clOn[n].off.px.toFixed(1)])));
  const vbc = await ev(() => window.__evo.viewerBlock()); await clampClick(false); const vbc0 = await ev(() => window.__evo.viewerBlock());
  ok('(f) manifest: viewer.stage.maqClamp is written only when ON', vbc.stage && vbc.stage.maqClamp === true && vbc0.stage && vbc0.stage.maqClamp === undefined, { on: vbc.stage, off: vbc0.stage });
  // (e) offset +1 = Cam 6 pixels, offset -1 = vertical pillars
  await lamClick(false); { const eq = {}; let n = 0;
    for (const nm of SEVEN) { await lamClick(false); await goRoom(byName[nm].id); const off = await shot(); await lamClick(true); await setOff(1); const on1 = await shot(); await setOff(0); eq[nm] = off.equals(on1); if (eq[nm]) n++; }
    ok(`(e) maqueta: offset +1 gives the SAME PIXELS as the checkbox OFF (Cam 6) in ${n} of ${SEVEN.length} rooms (canvas bitmaps, byte for byte)`, n === SEVEN.length, eq); }
  { const vert = {}; await lamClick(true); await setOff(-1);
    for (const nm of SEVEN) { await goRoom(byName[nm].id); vert[nm] = await ev(() => { const e = window.__evo, E = window.EVO, S = e.S(), P = e.P, cv = document.querySelector('#stage canvas'), w = cv.clientWidth, h = e.st.persH || cv.clientHeight, v = e.view(), c = E.makeCam(S, P, v, w, h); let m = 0; for (const [dx, dy, hh] of [[5, -10, 3], [-12, 7, 6], [20, 9, -2], [0, 0, 4]]) { const x = v.focus[0] + dx, y = v.focus[1] + dy, a = c.p(x, y, v.focus[2] + hh)[0], b = c.p(x, y, v.focus[2])[0]; m = Math.max(m, Math.abs(a - b)); } return { lam: v.lam, shift: m }; }); }
    ok('(e) maqueta: offset -1 puts every room at lambda 0 and keeps the verticals vertical (worst x shift ' + Math.max(...SEVEN.map((n) => vert[n].shift)).toExponential(1) + ' px)', SEVEN.every((n) => vert[n].lam === 0 && vert[n].shift < 1e-6), vert);
    for (const off of [-1, -0.5, 0.05]) { await setOff(off); const r = await ev(() => { const e = window.__evo, t = document.querySelector('#info').textContent, m = /λ ([\d.]+) \+ offset (-?[\d.]+) = ([\d.]+)/.exec(t); return { lam: e.view().lam, m: m ? m.slice(1).map(Number) : null }; });
      ok(`(c) maqueta, offset ${off}: the info line reads "lambda base + offset = effective" and the effective lambda is the one of the view (${r.m ? r.m.join(' / ') : 'no text'}; view ${r.lam})`, r.m && Math.abs(r.m[2] - r.lam) < 1e-4 && Math.abs(r.m[1] - off) < 1e-9 && Math.abs(r.lam - Math.min(1, Math.max(0, r.m[0] + off))) < 1e-4, r); } await setOff(0); }
  // (b) the other examples of mode 3: neither offered
  await ev(() => window.__evo.setMode('stage')); await idle();
  const exIds = await ev(() => window.EVO.modes.byId('stage').examples.map((e) => e.id)), shownIn = [];
  for (const id of exIds) { await page.click(`#examples button[data-id="${id}"]`); await idle(); await idle(); const r = await ev(SL); if (r.clamp && r.clamp.shown) shownIn.push(id); }
  ok(`(b) the camera-limit checkbox is shown only in maqueta_5f_lectura (${exIds.length} examples of mode 3 checked)`, shownIn.join() === 'maqueta_5f_lectura', shownIn);
  ok('no page errors', a.errs.length === 0, a.errs);
  console.log(`\n${pass} passed, ${fail} failed`); await a.browser.close(); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
