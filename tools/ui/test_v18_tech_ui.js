/* STAGE 5 (mode 7), V18b: the techniques A, B ("Distance") and C ("Curves") are offered next to Box, for Cam 1-8; since V21 also in Cam 9 (the 3D model of the 2.5D scene, tools/ui/test_stage5_tech_ui.js).
   (1) the technique bar of mode 7 shows Box, A, B, C; the controls smooth, curvesPreset, wallPass, wallExtrude are visible; Compare is offered and OFF at entry; mode 3 keeps ['box', 'B'] and no Compare;
   (2) Cam 9 (EXPECTATION CHANGED ON PURPOSE in V21, announced: it was "the canvas is the same with Box, A, B and C"): the technique chosen in Cam 3 is the model drawn in Cam 9: Box gives the same pixels as Box again, and B or C give other pixels (A is Box up to 0.15 %, it may stay equal in a room);
   (2b) EXPECTATION CHANGED ON PURPOSE in V21 (it was "the four buttons are disabled in Cam 9", V20): the four buttons of the technique bar are ENABLED in Cam 9 and in Cam 1-8 (Cam 1 to Cam 8); Compare (2 x 2) is the one disabled in Cam 9, with "Requires: Cam 1-8";
   (3) Cam 3 and Cam 6, the five rooms of the chain, techniques A, B and C: no page error, the stair coverage of each technique (info line), time to the frame (ms), wall pass of C (T3 default) on;
   (4) Compare (2 x 2) on the chain window in Cam 3: four panels, no error.      NODE_PATH=$(npm root -g) node tools/ui/test_v18_tech_ui.js [--rooms 27,20,17,6,5] */
const { open } = require('./common');
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('PASS ' + name); } else { fail++; console.log('FAIL ' + name, extra === undefined ? '' : JSON.stringify(extra).slice(0, 700)); } };
(async () => {
  const a = await open({ w: 1500, h: 900, modes: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle();
  const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
  const hashCanvas = () => ev(() => { const cv = document.querySelector('#stage figure:not([hidden]) canvas'), d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let h = 2166136261 >>> 0; for (let i = 0; i < d.length; i += 4) { h = Math.imul(h ^ d[i], 16777619) >>> 0; h = Math.imul(h ^ d[i + 1], 16777619) >>> 0; h = Math.imul(h ^ d[i + 2], 16777619) >>> 0; } return h.toString(16) + ':' + cv.width + 'x' + cv.height; });
  const goRoom = async (id) => { await ev((id) => { const e = window.__evo, S = e.S(), c = window.EVO.stage.roomCentre(S, id); e.st.stageIdx = e.st.stageRooms.indexOf(id); e.st.follow = true; e.st.hero = { x: S.ox + c.x, y: S.oy + c.y }; e.redraw(); }, id); await idle(); await idle(); };
  const tech = async (t) => { await page.click(`#techs button[data-id="${t}"]`); await idle(); await idle(); };
  const cam = async (id) => { await page.click(`#presets button[data-id="${id}"]`); await idle(); await idle(); };
  const vis = (sel) => ev((sel) => { const e = document.querySelector(sel); return !!(e && e.offsetParent); }, sel);
  await ev(() => window.__evo.setMode('stage5')); await idle(); await idle();
  // (1) the bar
  const bar = await ev(() => [...document.querySelectorAll('#techs button')].filter((b) => b.offsetParent).map((b) => b.dataset.id));
  ok('the technique bar of mode 7 shows box, A, B, C', JSON.stringify(bar) === JSON.stringify(['box', 'A', 'B', 'C']), bar);
  // the tuning controls belong to a technique: shown (not hidden by the mode: class mh) and enabled when it is chosen
  const ctlOf = (id) => ev((id) => { const e = document.querySelector(id), r = e && (e.closest('label') || e.closest('.row') || e); return e ? { mh: !!(r && r.closest('.mh')) || e.classList.contains('mh'), disabled: !!e.disabled } : null; }, id);
  const ctl = {};
  await cam('oblique'); await tech('C'); for (const [k, id] of [['curvesPreset', '#curvesPreset'], ['wallPass', '#wallPass'], ['wallExtrude', '#s-wallExtrude']]) ctl[k] = await ctlOf(id);
  const pl = await ev(() => { const m = window.EVO.modes; return m.plan(m.byId('stage5'), {}); });
  ok('the tuning controls of C (curves preset, wall pass, wall extrusion) are shown by mode 7 and enabled with C; smooth (A) is one of the folded terrain controls', ['curvesPreset', 'wallPass', 'wallExtrude'].every((k) => pl[k] === 'show' && ctl[k] && !ctl[k].mh && !ctl[k].disabled) && pl.smooth === 'fold', { pl: { smooth: pl.smooth, cp: pl.curvesPreset, wp: pl.wallPass, we: pl.wallExtrude }, ctl });
  await tech('box'); await cam('s5');
  const cmp = await ev(() => { const b = document.querySelector('#modeCompare, #compareBtn, button[data-mode="compare"]'); return { m: window.__evo.st.mode, btn: b ? { shown: !!b.offsetParent } : null }; });
  ok('Compare is OFF at entry (single view)', cmp.m === 'single', cmp);
  await ev(() => window.__evo.setMode('stage')); await idle(); await idle();
  const bar3 = await ev(() => [...document.querySelectorAll('#techs button')].filter((b) => b.offsetParent).map((b) => b.dataset.id));
  ok('mode 3 (Stage) keeps box and B only', JSON.stringify(bar3) === JSON.stringify(['box', 'B']), bar3);
  await ev(() => window.__evo.setMode('stage5')); await idle(); await idle();
  const rooms = (process.argv.find((x) => x.startsWith('--rooms=')) || '--rooms=27,20,17,6,5').slice(8).split(',').map(Number);
  // (2) Cam 9: the technique chosen is the model that is drawn (V21)
  const h9 = {}; for (const r of [rooms[0], rooms[3]]) { await goRoom(r); for (const t of ['box', 'A', 'B', 'C', 'box']) { await cam('oblique'); await tech(t); await cam('s5'); await idle(); await page.waitForFunction(() => !/computing the model/.test(document.querySelector('#stage figure:not([hidden]) figcaption').innerText), null, { timeout: 120000 }); await idle(); (h9[r] = h9[r] || {})[t === 'box' && h9[r].box ? 'box2' : t] = await hashCanvas(); } }
  ok('Cam 9 (V21): Box again gives the pixels of Box; B or C draw other pixels (rooms ' + [rooms[0], rooms[3]] + ')', Object.values(h9).every((o) => o.box === o.box2) && Object.values(h9).some((o) => o.B !== o.box || o.C !== o.box), h9);
  // (2b) V21: enabled in Cam 9 and in Cam 1-8; Compare disabled in Cam 9
  const barState = () => ev(() => [...document.querySelectorAll('#techs button')].map((b) => ({ id: b.dataset.id, off: !!b.disabled, tip: (b.closest('label, .row') || b).title || b.title })));
  const s9 = await barState(); ok('Cam 9 (V21): the four technique buttons are enabled', s9.length === 4 && s9.every((b) => !b.off), s9);
  const cmp9 = await ev(() => { const m = document.querySelector('#mode'); return { dis: m.disabled, title: m.title }; }); ok('Cam 9 (V21): Compare is disabled with "Requires: Cam 1-8"', cmp9.dis && /Requires: Cam 1-8/.test(cmp9.title), cmp9);
  const en = {}; for (const c of ['isoE', 'isoW', 'oblique', 'low', 'top', 'stage', 'classic']) { await cam(c); en[c] = (await barState()).every((b) => !b.off); }
  const c8 = await ev(() => { const b = [...document.querySelectorAll('#presets button')].map((x) => x.dataset.id); return b; });
  ok('Cam 1-8 (the cameras of the bar): the four technique buttons are enabled', Object.values(en).every(Boolean), { en, cams: c8 });
  await cam('oblique'); await tech('box');
  // (3) Cam 3 and Cam 6
  const rows = [];
  for (const c of ['oblique', 'stage']) {
    await cam(c);
    for (const r of rooms) {
      await goRoom(r);
      for (const t of ['A', 'B', 'C']) {
        await tech(t); const ms = await ev(() => { const t = window.__evo.st.timing; return t ? Math.round(t.all != null ? t.all : t.first) : -1; });
        const row = await ev(() => { const txt = document.querySelector('#info').innerText, m = /stair coverage A ([^·]*)· B ([^·]*)(?:· C ([^·\n]*))?/.exec(txt); return { cov: m ? m.slice(1).map((x) => (x || '').trim()) : null, gaps: window.__evo.S().stairInfo.placed + '/' + window.__evo.S().stairInfo.sites }; });
        row.room = r; row.cam = c; row.tech = t; row.ms = ms; rows.push(row);
      }
    }
  }
  console.log('cam | room | tech | stairs | coverage A / B / C | ms\n' + rows.map((r) => `${r.cam} | ${r.room} | ${r.tech} | ${r.gaps} | ${r.cov ? r.cov.join(' / ') : '?'} | ${r.ms}`).join('\n'));
  ok('Cam 3 / Cam 6, five rooms, A / B / C: every state drew (coverage read from the info line)', rows.length === 2 * rooms.length * 3 && rows.every((r) => r.cov), rows.filter((r) => !r.cov).slice(0, 3));
  await cam('oblique'); await tech('C');
  const wall = await ev(() => ({ wp: window.__evo.P.wallPass, ex: window.__evo.P.wallExtrude })); ok('the wall pass of C is on (T3 default) in Cam 3', wall.wp === 'T3' || wall.wp === 3 || !!wall.wp, wall);
  // (4) Compare
  const cb = await ev(() => { const b = [...document.querySelectorAll('button')].find((x) => /compare/i.test(x.textContent) && x.offsetParent); return b ? b.id || b.dataset.id || b.textContent : null; });
  if (cb) { await ev(() => { const b = [...document.querySelectorAll('button')].find((x) => /compare/i.test(x.textContent) && x.offsetParent); b.click(); }); await idle(); await idle(); const n = await ev(() => document.querySelectorAll('#stage figure:not([hidden]) canvas').length); ok('Compare shows four panels (Box | A | B | C)', n === 4, n); } else ok('a Compare button is shown', false, cb);
  ok('no page error', errs.length === 0, errs.slice(0, 3));
  console.log(`\n${pass} passed, ${fail} failed`); await a.browser.close(); process.exit(fail ? 1 : 0);
})();
