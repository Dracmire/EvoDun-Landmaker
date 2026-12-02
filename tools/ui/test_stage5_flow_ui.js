/* STAGE 5 (mode 7), V9 "FLOW" in the viewer: the role of every room of the incursion, the convergence of the whole map around it and the doors, read from the room graph (src/s5/flow.js) and shown by the page
   (src/ui.js `s5FlowGet`, the chain strip, the info line, `E.s5.paint.doorMarks` / the overlay of Cam 9).
   (1) the switch `#t-s5Flow` exists in mode 7 only (hidden in the Stage), is ON by default and enabled;
   (2) the page's analysis is the module's analysis of the SAME route and walking graph (called independently here), and it says what the window is: sequence 27, 20, 17, 6, 5, a role per room, convergence rooms that
       are progress points in route order, a central room;
   (3) the chain strip tags every chip with its role, the progress step and the number of false entrances; the info line carries the summary and the text of the hero's room;
   (4) Cam 9 draws the door marks: their number is the number `doorMarks` gives, the canvas differs from the one without the switch ONLY next to a mark, and switching off gives back the same pixels;
   (5) the marks also stand on the depth pass frame (the guide is drawn over it);
   (6) the manifest: `viewer.stage5.flow` is written only when off, a block with `flow: false` loads with the switch off, an absent key means on, entering the mode again resets it;
   (7) no page error.
     NODE_PATH=$(npm root -g) node tools/ui/test_stage5_flow_ui.js */
const { open } = require('./common');
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('PASS ' + name); } else { fail++; console.log('FAIL ' + name, extra === undefined ? '' : JSON.stringify(extra).slice(0, 700)); } };
(async () => {
  const a = await open({ w: 1500, h: 900, modes: true, union: true, flow: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle();
  const cap = () => ev(() => (document.querySelector('#stage figure:not([hidden]) figcaption') || {}).innerText || '');
  const info = () => ev(() => (document.querySelector('#info') || {}).innerText || '');
  const chips = () => ev(() => [...document.querySelectorAll('#s5chain button')].map((b) => ({ k: +b.dataset.k, room: +b.dataset.room, text: b.innerText.replace(/\s+/g, ' ').trim(), title: b.title })));
  const setCheck = async (id, v) => { await ev(([id, v]) => { const i = document.querySelector(id); i.checked = v; i.dispatchEvent(new Event('change', { bubbles: true })); }, [id, v]); await idle(); await idle(); };
  const waitFor = async (fn, arg, ms = 120000) => { const t0 = Date.now(); for (;;) { if (await ev(fn, arg)) return Date.now() - t0; if (Date.now() - t0 > ms) return -1; await page.waitForTimeout(30); } };
  const vis = (id) => ev((id) => { const e = document.querySelector(id); return e ? { shown: !!e.offsetParent, disabled: !!e.disabled, checked: !!e.checked } : null; }, id);
  const vb = () => ev(() => JSON.parse(JSON.stringify(window.__evo.viewerBlock())));
  const snap = (name) => ev((name) => { const cv = document.querySelector('#stage figure:not([hidden]) canvas'); window['__snap_' + name] = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data.slice(); return [cv.width, cv.height]; }, name);
  // pixels that differ between two snapshots, and how many of them are farther than `slack` px from every mark centre (marks = screen positions of the doors, from the geometry the page used)
  const diffNearMarks = (A, B, slack) => ev(([A, B, slack]) => { const e = window.__evo, g = e.s5Geo(), cv = document.querySelector('#stage figure:not([hidden]) canvas'), k = cv.width / cv.clientWidth, fl = e.s5Flow(), PNT = window.EVO.s5.paint, S = e.S();
    const ms = (window.__dm0 || PNT.doorMarks)(g.sc, fl.doors, [S.ox, S.oy]).map((m) => { const b = PNT.tilePx(g.sc, m.cx, m.cy); return [(g.x + (b[0] - g.org[0]) * g.s) * k, (g.y + (b[1] - g.org[1]) * g.s) * k]; });
    const R = (PNT.DOORS.R * Math.max(1, g.s) + 3) * k + slack, d1 = window['__snap_' + A], d2 = window['__snap_' + B]; let diff = 0, far = 0;
    for (let p = 0; p < d1.length; p += 4) { if (d1[p] === d2[p] && d1[p + 1] === d2[p + 1] && d1[p + 2] === d2[p + 2]) continue; diff++; const x = (p / 4) % cv.width, y = ((p / 4) / cv.width) | 0; if (!ms.some((q) => Math.hypot(q[0] - x, q[1] - y) <= R)) far++; }
    return { diff, far, marks: ms.length }; }, [A, B, slack]);
  const same = (A, B) => ev(([A, B]) => { const d1 = window['__snap_' + A], d2 = window['__snap_' + B]; if (d1.length !== d2.length) return false; for (let i = 0; i < d1.length; i++) if (d1[i] !== d2[i]) return false; return true; }, [A, B]);
  const IDS = [27, 20, 17, 6, 5];

  // (1) where the switch is
  await ev(() => window.__evo.setMode('stage')); await idle(); await idle();
  { const v = await vis('#t-s5Flow'); ok('in the Stage (mode 3) the flow switch is not offered', !v || !v.shown, v); }
  await ev(() => window.__evo.setMode('stage5')); await idle(); await idle(); await idle();
  { const v = await vis('#t-s5Flow'); ok('in Stage 5 the flow switch is offered, ON by default and enabled', !!v && v.shown && v.checked && !v.disabled, v); }

  // (2) the analysis of the page
  const F = await ev(() => { const e = window.__evo, f = e.s5Flow(); if (!f) return null; const S = e.S(), P = e.P, rt = e.s5RouteTiles(), indep = window.EVO.s5.flow.analyse(S, rt, { nb: window.EVO.s3.walkGraph(S, P) });
    return { page: JSON.parse(JSON.stringify(f)), indep: JSON.parse(JSON.stringify(indep)) }; });
  ok('the page has an analysis of the route (stake -> goal of the example)', !!F && !!F.page && !!F.page.rooms, F && F.page && Object.keys(F.page));
  if (!F || !F.page) { console.log('no analysis: the rest cannot run'); console.log(`\n${pass} passed, ${fail} failed`); await a.browser.close(); process.exit(1); }
  ok('it is the module\'s analysis of the same route and walking graph, called independently here', JSON.stringify(F.page) === JSON.stringify(F.indep));
  const A = F.page, R = (id) => A.rooms[id];
  ok('the sequence is the window: 27, 20, 17, 6, 5', JSON.stringify(A.sequence) === JSON.stringify(IDS), A.sequence);
  ok('every room of the route has a role (X, Z or Hub) and an entry and an exit', IDS.every((id) => ['X', 'Z', 'Hub'].includes(R(id).role) && R(id).entry && R(id).exit), IDS.map((id) => R(id).role));
  ok('convergence rooms are progress points in route order, numbered from 1; the goal room is none', IDS.every((id) => (R(id).convergence ? R(id).step > 0 : R(id).step === 0)) && JSON.stringify(A.progress) === JSON.stringify(IDS.filter((id) => R(id).convergence)) && !R(5).convergence, { progress: A.progress, steps: IDS.map((id) => R(id).step) });
  ok('the central room is one of the route\'s rooms and has the most false entrances', IDS.includes(A.central) && IDS.every((id) => R(id).falseCount <= R(A.central).falseCount), { central: A.central, false: IDS.map((id) => R(id).falseCount) });
  console.log('     MEASURED in the page: ' + await ev(() => window.EVO.s5.flow.summary(window.__evo.s5Flow())));

  // (3) the chain strip and the info line
  { const cs = await chips();
    ok('every chip carries the role of its room', cs.length === 5 && cs.every((c) => new RegExp('\\b' + R(c.room).role + '\\b').test(c.text)), cs.map((c) => c.text));
    ok('the progress points carry their step, the others do not', cs.every((c) => (R(c.room).step ? new RegExp('step ' + R(c.room).step + '\\b').test(c.text) : !/step \d/.test(c.text))), cs.map((c) => c.text));
    ok('the chips say how many false entrances each room has (none: nothing)', cs.every((c) => (R(c.room).falseCount ? new RegExp('\\b' + R(c.room).falseCount + ' false\\b').test(c.text) : !/ false\b/.test(c.text))), cs.map((c) => c.text));
    ok('the title of a chip is the text of its room (role, direction, entrances)', cs.every((c) => c.title.indexOf('room ' + c.room + ': ') >= 0 && c.title.indexOf(R(c.room).role) >= 0), cs.map((c) => c.title)); }
  { const i = await info(), s = await ev(() => window.EVO.s5.flow.summary(window.__evo.s5Flow()));
    ok('the info line carries the summary of the flow', i.indexOf(s) >= 0, i.slice(0, 400)); }

  // (4) the marks on Cam 9
  await snap('on'); const nOn = await ev(() => window.__evo.st.s5Stats && window.__evo.st.s5Stats.doors), want = await ev(() => { const e = window.__evo, g = e.s5Geo(), S = e.S(); return window.EVO.s5.paint.doorMarks(g.sc, e.s5Flow().doors, [S.ox, S.oy]).length; });
  ok('the page draws as many door marks as `doorMarks` gives for the scene it shows', want > 0 && nOn === want, { nOn, want });
  // the SAME layout without the marks (the strip keeps its tags, so the canvas keeps its size): `doorMarks` answers nothing for one redraw
  await ev(() => { const P = window.EVO.s5.paint; window.__dm0 = P.doorMarks; P.doorMarks = () => []; window.__evo.redraw(); }); await idle(); await idle(); await snap('nomarks');
  await ev(() => { window.EVO.s5.paint.doorMarks = window.__dm0; window.__evo.redraw(); }); await idle(); await idle();
  { const d = await diffNearMarks('on', 'nomarks', 2);
    ok('the marks change pixels, and every changed pixel is next to a mark (the rest of the scene is untouched)', d.diff > 0 && d.far === 0 && d.marks === want, d); }
  const before = await ev(() => { const cv = document.querySelector('#stage figure:not([hidden]) canvas'); return { bitmap: [cv.width, cv.height], strip: document.querySelector('#s5chain').offsetHeight }; });
  await setCheck('#t-s5Flow', false); await snap('off');
  { const after = await ev(() => { const cv = document.querySelector('#stage figure:not([hidden]) canvas'); return { bitmap: [cv.width, cv.height], strip: document.querySelector('#s5chain').offsetHeight }; });
    console.log('     MEASURED layout: chain strip ' + before.strip + ' px with the flow tags, ' + after.strip + ' px without; canvas ' + before.bitmap.join(' x ') + ' -> ' + after.bitmap.join(' x '));
    ok('toggling the switch does not move the layout: the chain strip and the canvas keep their size (the tags of a chip are one row)', before.strip === after.strip && before.bitmap.join() === after.bitmap.join(), { before, after });
    { const d = await diffNearMarks('on', 'off', 2); ok('switched off, the canvas differs from the switched-on one only next to the marks (the whole scene is otherwise the same pixels)', d.diff > 0 && d.far === 0 && d.marks === want, d); }
    ok('with the switch off there are no door marks in the page and no summary in the info line', (await ev(() => window.__evo.st.s5Stats && window.__evo.st.s5Stats.doors)) === 0 && !/flow [XZ]|flow Hub/.test(await info()), (await info()).slice(0, 200));
    ok('with the switch off the chips have no role, step or false count (the strip of V8)', (await chips()).every((c) => !/\bstep \d|\bfalse\b/.test(c.text) && !/\bX\b|\bZ\b|\bHub\b/.test(c.text.replace(/room \d+/, ''))), (await chips())[0]); }
  await setCheck('#t-s5Flow', true); await snap('on2');
  ok('switching it on again gives back the same pixels', await same('on', 'on2'));

  // (5) the depth pass keeps the marks
  await setCheck('#t-s5Depth', true);
  { const t = await waitFor(() => { const s = window.__evo.st.s5Stats; return !!s && s.depth === true; }, undefined, 180000), n = await ev(() => window.__evo.st.s5Stats && window.__evo.st.s5Stats.doors);
    ok('on the depth pass frame the marks are drawn too (same number)', t >= 0 && n === want, { t, n, want }); }
  await setCheck('#t-s5Depth', false);

  // (6) the manifest
  { const v0 = await vb(); ok('flow on: no `flow` key in the manifest block', !(v0.stage5 && 'flow' in v0.stage5), v0.stage5); }
  await setCheck('#t-s5Flow', false);
  { const v1 = await vb(); ok('flow off: the block carries `flow: false`', v1.stage5 && v1.stage5.flow === false, v1.stage5);
    await setCheck('#t-s5Flow', true); const v2 = await vb(); ok('flow back on: the key is gone', !(v2.stage5 && 'flow' in v2.stage5), v2.stage5);
    await ev((v) => { window.__evo.applyViewerBlock(v); window.__evo.redraw(); }, v1); await idle(); await idle();
    ok('loading a block with `flow: false` leaves the switch off and the page without marks', !(await vis('#t-s5Flow')).checked && (await ev(() => window.__evo.st.s5Stats && window.__evo.st.s5Stats.doors)) === 0, await vis('#t-s5Flow'));
    await ev((v) => { const o = Object.assign({}, v); delete o.stage5; window.__evo.applyViewerBlock(o); window.__evo.redraw(); }, v1); await idle(); await idle();
    ok('loading a block without the key opens the flow marks (a pack saved before V9)', (await vis('#t-s5Flow')).checked && (await ev(() => window.__evo.st.s5Stats && window.__evo.st.s5Stats.doors)) === want, await vis('#t-s5Flow')); }
  await setCheck('#t-s5Flow', false);
  await ev(() => window.__evo.setMode('stage')); await idle(); await idle(); await ev(() => window.__evo.setMode('stage5')); await idle(); await idle(); await idle();
  ok('entering the mode again resets the switch to ON', (await vis('#t-s5Flow')).checked);

  ok('no page error', a.errs.length === 0, a.errs.slice(0, 3));
  console.log(`\n${pass} passed, ${fail} failed`); await a.browser.close(); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
