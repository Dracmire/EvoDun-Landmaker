/* STAGE 5 (mode 7), V10 "PILLAR RULE" in the viewer (src/ui.js, src/controls.js, src/fields.js; README 1.11): the Display switch "Pillar rule" (`s5PillarRule`, ON by default) and the slider "Pillar spacing" (`s5PillarGap`, 0-16 cells, 6).
   (1) the defaults: the switch on, the slider 6 and enabled, the scene of the union carries `pillarRule` and fewer pillars than the mock's rule;
   (2) the switch off: the scene is the mock's (no `pillarRule`), another canvas, the slider disabled; on again: the same canvas as before (the scene is cached by its key);
   (3) the slider: 0 = every candidate (the mock's count), a wider spacing = fewer pillars, the canvas changes;
   (4) the pixels: the pillar class covers fewer pixels and the wall class more with the rule than without;
   (5) the manifest: the defaults write no key, off writes `pillarRule: false`, a spacing writes `pillarGap`, the block applied sets the controls and the pixels;
   (6) entering mode 7 again resets the switch and the slider; no other mode writes the keys;
   (7) no page error.
     NODE_PATH=$(npm root -g) node tools/ui/test_stage5_pillars_ui.js */
const { open } = require('./common');
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('PASS ' + name); } else { fail++; console.log('FAIL ' + name, extra === undefined ? '' : JSON.stringify(extra).slice(0, 700)); } };
(async () => {
  const a = await open({ w: 1500, h: 900, modes: true, union: true, flow: true, pillars: true, roomTint: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle();
  const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
  const hashCanvas = () => ev(() => { const cv = document.querySelector('#stage figure:not([hidden]) canvas'), d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let h = 2166136261 >>> 0; for (let i = 0; i < d.length; i += 4) { h ^= d[i] | (d[i + 1] << 8) | (d[i + 2] << 16); h = Math.imul(h, 16777619) >>> 0; } return h; });
  const setCheck = async (id, on) => { await ev(([id, on]) => { const i = document.querySelector(id); i.checked = on; i.dispatchEvent(new Event('change', { bubbles: true })); }, [id, on]); await idle(); await idle(); };
  const setGap = async (v) => { await ev((v) => { const i = document.querySelector('#s-s5PillarGap'); i.value = String(v); i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); }, v); await idle(); await idle(); };
  const vb = () => ev(() => JSON.parse(JSON.stringify(window.__evo.viewerBlock())));
  const ctl = () => ev(() => ({ on: document.querySelector('#t-s5PillarRule').checked, gap: +document.querySelector('#s-s5PillarGap').value, out: document.querySelector('#o-s5PillarGap').textContent, gapDisabled: document.querySelector('#s-s5PillarGap').disabled, st: { on: window.__evo.st.s5p.on, gap: window.__evo.st.s5p.gap } }));
  // the scene the page draws for the window (the union), its pillars and the pixel share of the pillar and wall classes
  const scene = () => ev(() => { const rooms = window.__evo.st.stageRooms.slice(), sc = window.__evo.scene25Get(rooms); if (!sc || sc.error) return { error: sc && sc.error }; const fl = window.EVO.s5.paint.flat(sc), c = {}; let tot = 0; for (let p = 0; p < fl.cls.length; p++) if (fl.face[p]) { c[fl.cls[p]] = (c[fl.cls[p]] || 0) + 1; tot++; } return { pillars: sc.pillars.length, rule: sc.pillarRule ? { gap: sc.pillarRule.gap, candidates: sc.pillarRule.candidates, kept: sc.pillarRule.kept } : null, wall: (c[4] || 0) / tot, pillar: (c[5] || 0) / tot, floor: sc.walkableTiles, rooms: rooms.length }; });

  await ev(() => window.__evo.setMode('stage5')); await idle(); await idle(); await idle();
  // (1) the defaults
  let c = await ctl(), s = await scene(), b = await vb();
  ok('the defaults: the switch is on and the slider reads 6 and is enabled', c.on === true && c.gap === 6 && c.out === '6' && c.gapDisabled === false && c.st.on === true && c.st.gap === 6, c);
  ok('the scene of the union carries the rule: gap 6 and fewer pillars than the mock rule\'s candidates', !s.error && s.rule && s.rule.gap === 6 && s.rule.kept < s.rule.candidates && s.pillars === s.rule.kept && s.rooms > 1, s);
  ok('mode 7 at its defaults still writes no stage5 key (the rule is the default)', !('stage5' in b), b);
  const hOn = await hashCanvas();

  // (2) off: the pillars of the mock
  await setCheck('#t-s5PillarRule', false); c = await ctl(); const sOff = await scene(), hOff = await hashCanvas(); b = await vb();
  ok('off: no `pillarRule` in the scene, the mock\'s pillar count (the candidates of the rule)', !sOff.error && sOff.rule === null && sOff.pillars === s.rule.candidates, { sOff, cand: s.rule.candidates });
  ok('off: another picture, and the slider is disabled with its value kept', hOff !== hOn && c.gapDisabled === true && c.gap === 6, { hOn, hOff, c });
  ok('off writes { pillarRule: false } and nothing else', JSON.stringify(b.stage5) === '{"pillarRule":false}', b.stage5);
  await setCheck('#t-s5PillarRule', true); const hBack = await hashCanvas();
  ok('on again: the very picture of before (the scene comes back from the cache)', hBack === hOn, { hOn, hBack });

  // (3) the slider
  const counts = {}; for (const g of [0, 2, 6, 12, 16]) { await setGap(g); const sg = await scene(); counts[g] = sg.pillars; }
  ok('gap 0 keeps every candidate of the mock rule', counts[0] === s.rule.candidates, counts);
  ok('a wider spacing keeps fewer pillars (never more)', counts[0] >= counts[2] && counts[2] >= counts[6] && counts[6] >= counts[12] && counts[12] >= counts[16] && counts[16] > 0 && counts[6] < counts[0], counts);
  await setGap(12); const h12 = await hashCanvas(); await setGap(6); const h6 = await hashCanvas();
  ok('the canvas follows the slider (12 is not 6) and 6 is the default picture again', h12 !== h6 && h6 === hOn, { h12, h6, hOn });

  // (4) the pixels
  await setCheck('#t-s5PillarRule', false); const pOff = await scene(); await setCheck('#t-s5PillarRule', true); const pOn = await scene();
  console.log(`  pixels: pillars ${(100 * pOff.pillar).toFixed(1)} % -> ${(100 * pOn.pillar).toFixed(1)} %, walls ${(100 * pOff.wall).toFixed(1)} % -> ${(100 * pOn.wall).toFixed(1)} %, pillars ${pOff.pillars} -> ${pOn.pillars}`);
  ok('with the rule the pillars cover fewer pixels and the walls more, and the walls carry more than the pillars', pOn.pillar < pOff.pillar && pOn.wall > pOff.wall && pOn.wall > pOn.pillar, { pOff, pOn });
  ok('the floor is the same with and without the rule', pOn.floor === pOff.floor, { pOff, pOn });

  // (5) the manifest
  await setGap(10); b = await vb(); ok('a spacing alone writes { pillarGap: 10 }', JSON.stringify(b.stage5) === '{"pillarGap":10}', b.stage5);
  await setCheck('#t-s5PillarRule', false); b = await vb(); ok('off and a spacing write both keys', JSON.stringify(b.stage5) === '{"pillarRule":false,"pillarGap":10}', b.stage5);
  const hA = await hashCanvas(), vbA = b;
  await setCheck('#t-s5PillarRule', true); await setGap(6); b = await vb(); ok('back to the defaults: the key is gone again', !('stage5' in b), b);
  await ev((v) => { window.__evo.applyViewerBlock(v); window.__evo.redraw(); }, vbA); await idle(); await idle();
  c = await ctl(); const hB = await hashCanvas();
  ok('applying the block sets the controls (off, spacing 10 with its output) and the very picture it was saved with', c.on === false && c.st.on === false && c.gap === 10 && c.out === '10' && c.st.gap === 10 && hB === hA, { c, hA, hB });
  await ev(() => window.__evo.applyViewerBlock({ mode: 'stage5', camera: 's5' })); await idle(); await idle(); c = await ctl();
  ok('a block with no stage5 applies the defaults (rule on, spacing 6): a manifest saved before V10 opens with the rule', c.on === true && c.gap === 6 && c.out === '6', c);

  // (6) mode entry resets; other modes never write the keys
  await setCheck('#t-s5PillarRule', false); await setGap(14);
  await ev(() => window.__evo.setMode('terrain')); await idle(); await idle(); b = await vb();
  ok('another mode never writes the keys, even with the Stage 5 state not at the default', !('stage5' in b), b);
  await ev(() => window.__evo.setMode('stage5')); await idle(); await idle(); await idle(); c = await ctl();
  ok('entering mode 7 again resets the switch and the slider', c.on === true && c.gap === 6 && c.out === '6' && c.st.on === true && c.st.gap === 6, c);

  // (7)
  ok('no page error', errs.length === 0, errs.slice(0, 2));
  await a.browser.close(); console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
