/* STAGE 5 (mode 7), V5: the optional `viewer.stage5` block of the manifest in the viewer (src/ui.js viewerBlock / applyViewerBlock, src/fields.js).
   (1) mode 7 at its defaults writes mode and camera and NO stage5 key (a saved pack stays small);
   (2) the three controls write only what is not the default: depth alone, halo alone, guide alone, all three;
   (3) round trip: the state set with the controls, the block read, the state reset, the block applied: the controls, the state and the PIXELS are the same (the depth frame of the base pose arrives);
   (4) a block without stage5 applies the defaults (depth off, halo 0.4, guide on): a manifest saved before V5 loads as it always did;
   (5) the other modes never write the key, even while the Stage 5 state is not the default; entering mode 7 again resets depth and guide (V3 / V4) and keeps the halo;
   (6) no page error.
     NODE_PATH=$(npm root -g) node tools/ui/test_stage5_manifest_ui.js */
const { open } = require('./common');
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('PASS ' + name); } else { fail++; console.log('FAIL ' + name, extra === undefined ? '' : JSON.stringify(extra).slice(0, 700)); } };
(async () => {
  const a = await open({ w: 1500, h: 900, modes: true, union: true, flow: true, pillars: true, plates: true, roomTint: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle();
  const hashCanvas = () => ev(() => { const cv = document.querySelector('#stage figure:not([hidden]) canvas'), d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let h = 2166136261 >>> 0; for (let i = 0; i < d.length; i += 4) { h ^= d[i] | (d[i + 1] << 8) | (d[i + 2] << 16); h = Math.imul(h, 16777619) >>> 0; } return h.toString(16); });
  const waitFor = async (fn, arg, ms = 60000) => { const t0 = Date.now(); for (;;) { if (await ev(fn, arg)) return Date.now() - t0; if (Date.now() - t0 > ms) return -1; await page.waitForTimeout(30); } };
  const setCheck = async (id, on) => { await page.evaluate(([id, on]) => { const i = document.querySelector(id); i.checked = on; i.dispatchEvent(new Event('change', { bubbles: true })); }, [id, on]); await idle(); await idle(); };
  const setHalo = async (v) => { await page.evaluate((v) => { const i = document.querySelector('#s-s5Light'); i.value = String(v); i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); }, v); await idle(); };
  const vb = () => ev(() => JSON.parse(JSON.stringify(window.__evo.viewerBlock())));
  const ctl = () => ev(() => ({ depth: document.querySelector('#t-s5Depth').checked, guide: document.querySelector('#t-s5Guide').checked, halo: +document.querySelector('#s-s5Light').value, out: document.querySelector('#o-s5Light').textContent, st: { d: window.__evo.st.s5d.on, l: window.__evo.st.s5d.light, g: window.__evo.st.s5g.on } }));
  const reset = async () => { await setCheck('#t-s5Depth', false); await setCheck('#t-s5Guide', true); await setHalo(0.4); };

  await ev(() => window.__evo.setMode('stage5')); await idle(); await idle(); await idle();
  // (1) the defaults
  let b = await vb();
  ok('mode 7 at its defaults: the block has mode stage5 and camera s5 and no stage5 key', b.mode === 'stage5' && b.camera === 's5' && !('stage5' in b), b);
  // (2) the controls write what is not the default
  await setCheck('#t-s5Depth', true); b = await vb(); ok('depth on alone writes { depth: true }', JSON.stringify(b.stage5) === '{"depth":true}', b.stage5);
  await reset(); await setHalo(0.9); b = await vb(); ok('halo 0.9 alone writes { halo: 0.9 }', JSON.stringify(b.stage5) === '{"halo":0.9}', b.stage5);
  await reset(); await setCheck('#t-s5Guide', false); b = await vb(); ok('guide off alone writes { guide: false }', JSON.stringify(b.stage5) === '{"guide":false}', b.stage5);
  await reset(); b = await vb(); ok('back to the defaults: the key is gone again', !('stage5' in b), b);
  // (3) the round trip, pixels included
  await setCheck('#t-s5Depth', true); await setHalo(0.9); await setCheck('#t-s5Guide', false);
  const t1 = await waitFor(() => { const s = window.__evo.st.s5Stats; return s && s.depth && s.pose.join() === '0,0'; }), hA = await hashCanvas(), vbA = await vb();
  ok('all three non-default: the block is { depth: true, halo: 0.9, guide: false }', JSON.stringify(vbA.stage5) === '{"depth":true,"halo":0.9,"guide":false}' && t1 > 0, { s5: vbA.stage5, t1 });
  await reset(); const t2 = await waitFor(() => { const s = window.__evo.st.s5Stats; return s && !s.depth; }), hDef = await hashCanvas();
  ok('reset to the defaults: another picture (flat, guide on)', hDef !== hA && t2 >= 0, { hA, hDef });
  await ev((v) => { window.__evo.applyViewerBlock(v); window.__evo.redraw(); }, vbA); await idle(); await idle();
  const c1 = await ctl(), t3 = await waitFor(() => { const s = window.__evo.st.s5Stats; return s && s.depth && s.pose.join() === '0,0'; }), hB = await hashCanvas();
  ok('applying the block sets the controls and the state: depth on, guide off, halo 0.9 with its output', c1.depth === true && c1.guide === false && c1.halo === 0.9 && c1.out === '0.9' && c1.st.d === true && c1.st.g === false && c1.st.l === 0.9, c1);
  ok('and the pixels are the ones the controls gave (the depth frame of the base pose arrives and is the same picture)', t3 > 0 && hB === hA, { hA, hB, t3 });
  // (4) a block without stage5 applies the defaults
  await ev((v) => { const o = Object.assign({}, v); delete o.stage5; window.__evo.applyViewerBlock(o); window.__evo.redraw(); }, vbA); await idle(); await idle();
  const c2 = await ctl(); ok('a block without stage5 applies the defaults: depth off, halo 0.4, guide on (a manifest saved before V5)', c2.depth === false && c2.guide === true && c2.halo === 0.4 && c2.st.d === false && c2.st.g === true && c2.st.l === 0.4, c2);
  await waitFor(() => { const s = window.__evo.st.s5Stats; return s && !s.depth; }); const hD2 = await hashCanvas(); ok('and the picture is the default one again', hD2 === hDef, { hD2, hDef });
  // (5) the other modes
  await setCheck('#t-s5Depth', true); await setHalo(0.7);
  for (const m of ['terrain', 'rooms', 'stage', 'curves']) { await ev((m) => window.__evo.setMode(m), m); await idle(); await idle(); const bm = await vb(); ok(`mode "${m}" never writes stage5 (the Stage 5 state is not the default)`, !('stage5' in bm) && bm.mode === m, bm); }
  await ev(() => window.__evo.setMode('stage5')); await idle(); await idle(); b = await vb();
  // entering a mode applies its example, and since V3 / V4 that puts depth off and guide on; the halo is a tuning value that has never been reset there (the slider keeps it)
  const c3 = await ctl();
  ok('back in mode 7 the example has reset depth and guide (as since V3 / V4) and the halo 0.7 stayed: the block is { halo: 0.7 }', JSON.stringify(b.stage5) === '{"halo":0.7}' && c3.depth === false && c3.guide === true, { s5: b.stage5, c3 });
  ok('and the halo slider and its output agree with the state', c3.halo === 0.7 && c3.out === '0.7' && c3.st.l === 0.7, c3);
  ok('no page error', a.errs.length === 0, a.errs.slice(0, 3));
  console.log(`\n${pass} passed, ${fail} failed`); await a.browser.close(); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
