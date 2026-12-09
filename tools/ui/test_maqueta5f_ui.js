/* STAGE 5 (mode 7), "PROTO MAQUETA 5F" in the viewer (example `proto_maqueta_5f` of mode 7, src/s5/maqueta.js drawn by src/ui.js):
   (1) the example is offered by mode 7 (button) and shows the maqueta in Cam 9: the caption and the stats say 247 x 182 cells and 44 pillars, no page error, the info line speaks of the maqueta (not of the source behind the example);
   (2) it offers ONLY the controls that apply: the viewer selector (conversion), the Cam 9 button and Reset view; no other camera, no technique, no Compare, no other control of the mode (hidden, not greyed);
   (3) the canvas is what the node painter makes: sha256 of the frame the page builds = sha256 of the frame `E.s5.maqueta` makes in node; the viewer selector changes the picture (fondo, piso; c only with the test flag);
   (4) a click on the scene places nothing (no stake, objective or hero), the example has no route, chain strip or hero; zoom and pan move the scene;
   (5) leaving it for the chain example gives the DAC3 scene and all controls back; the maqueta leaves no state behind (`s5Stats.maqueta` gone);
   (6) the effects of the DAC scene are not applied: the maqueta scene has no talud / plates / relief / rails / room tint, whatever the page state.
     NODE_PATH=$(npm root -g) node tools/ui/test_maqueta5f_ui.js */
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');
const { open } = require('./common');
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('PASS ' + name); } else { fail++; console.log('FAIL ' + name, extra === undefined ? '' : JSON.stringify(extra).slice(0, 700)); } };
const ROOT = path.join(__dirname, '../..');
(async () => {
  const t0 = Date.now(), lap = (s) => console.log(`  [${((Date.now() - t0) / 1000).toFixed(1)} s] ${s}`);
  const a = await open({ w: 1500, h: 900, modes: true, conv: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle();
  await ev(() => window.__evo.setMode('stage5')); await idle();
  const visible = () => ev(() => { const out = []; const vi = (el) => !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length); for (const en of window.EVO.controls.TABLE) if ([...document.querySelectorAll(en.dom)].some(vi)) out.push(en.id); return out; });
  const chainVis = await visible(); lap('mode 7 (chain example)');
  ok('(1) mode 7 offers the example "Proto maqueta 5F"', await ev(() => !!document.querySelector('#examples button[data-id="proto_maqueta_5f"]')));
  await page.click('#examples button[data-id="proto_maqueta_5f"]'); await page.waitForFunction(() => window.__evo.st.s5Stats && window.__evo.st.s5Stats.maqueta, null, { timeout: 60000 }); await idle(); lap('maqueta example');
  const S0 = await ev(() => ({ s5: window.__evo.st.s5Stats, cap: document.querySelector('#stage figcaption').innerText, info: document.querySelector('#info').innerText, preset: window.__evo.st.preset, ex: window.__evo.st.exampleId, panels: document.querySelectorAll('#stage figure:not([hidden])').length }));
  ok('(1) Cam 9, one panel, the stats say 182 x 247 cells and 44 pillars', S0.preset === 's5' && S0.ex === 'proto_maqueta_5f' && S0.panels === 1 && S0.s5.cells.join() === '182,247' && S0.s5.pillars === 44 && S0.s5.painted > 2000000, S0);
  ok('(1) the caption and the info line speak of the maqueta, not of the source behind it', /Proto maqueta 5F/.test(S0.cap) && /Proto maqueta 5F/.test(S0.info) && !/Shrine/.test(S0.info) && /44 pillars/.test(S0.info) && /void 8214, floor 27997, stair 1666, wall 6434, face \(cara\) 643/.test(S0.info), S0.info);
  const vis = await visible();
  ok('(2) the only controls offered are the viewer selector, Cam 9 and Reset view', JSON.stringify(vis.sort()) === JSON.stringify(['cams', 'reset', 's5Conv']), vis);
  const bar = await ev(() => ({ cams: [...document.querySelectorAll('#presets button')].filter((b) => b.offsetWidth).map((b) => b.dataset.id), techs: [...document.querySelectorAll('#techs button')].filter((b) => b.offsetWidth).length, compare: !!document.querySelector('#mode').offsetWidth }));
  ok('(2) no other camera, no technique, no Compare', bar.cams.join() === 's5' && bar.techs === 0 && !bar.compare, bar);
  ok('(2) the chain example offered many more controls (that is what was hidden)', chainVis.length > 30, chainVis.length);
  /* (3) the same pixels as node */
  const hashPage = (conv) => ev(async (conv) => { const E = window.EVO, MQ = E.s5.maqueta, d = window.__evo.st.maqD, sc = MQ.build(d, { conv }), fr = E.s5.paint.frame(MQ.flat(sc)), h = await crypto.subtle.digest('SHA-256', fr.rgba); return { w: fr.w, h: fr.h, sha: [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, '0')).join('') }; }, conv);
  global.window = global; for (const f of ['png', 'fields', 'shape', 'tech', 'rooms', 'roomtypes', 's3/ns', 's3/shape', 's3/rooms', 's3/roomtypes', 's3/pocket', 'stage', 'orient', 's5/ns', 's5/xform', 's5/scene', 's5/paint', 's5/maqueta']) vm.runInThisContext(fs.readFileSync(path.join(ROOT, `src/${f}.js`), 'utf8'), { filename: `src/${f}.js` });
  const MQ = window.EVO.s5.maqueta, d = await MQ.load(JSON.parse(fs.readFileSync(path.join(ROOT, 'data/proto_maqueta_5f.json'), 'utf8'))), nodeHash = (conv) => { const fr = window.EVO.s5.paint.frame(MQ.flat(MQ.build(d, { conv }))); return { w: fr.w, h: fr.h, sha: crypto.createHash('sha256').update(Buffer.from(fr.rgba.buffer)).digest('hex') }; };
  const row = {}; for (const conv of ['fondo', 'piso', 'c']) { const p = await hashPage(conv), n = nodeHash(conv); row[conv] = p.sha; ok(`(3) row ${conv}: the frame of the page = the frame of node (${p.w} x ${p.h}, ${p.sha.slice(0, 12)})`, p.sha === n.sha && p.w === n.w && p.h === n.h, { p, n }); }
  ok('(3) the three rows are different pictures', new Set(Object.values(row)).size === 3);
  const canvasSha = () => ev(async () => { const cv = document.querySelector('#stage figure:not([hidden]) canvas'), c2 = document.createElement('canvas'); c2.width = cv.width; c2.height = cv.height; const x = c2.getContext('2d'); x.drawImage(cv, 0, 0); const id = x.getImageData(0, 0, c2.width, c2.height), h = await crypto.subtle.digest('SHA-256', id.data); return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, '0')).join(''); });
  const cvFondo = await canvasSha();
  await ev(() => { const s = document.querySelector('#s5Conv'); s.value = 'piso'; s.dispatchEvent(new Event('change')); }); await idle(); const cvPiso = await canvasSha();
  ok('(3) the viewer selector changes the canvas (fondo -> piso)', cvFondo !== cvPiso && (await ev(() => window.__evo.st.s5Stats.conv)) === 'piso');
  await ev(() => { const s = document.querySelector('#s5Conv'); s.value = 'fondo'; s.dispatchEvent(new Event('change')); }); await idle();
  ok('(3) back to fondo = the same canvas as at the start', (await canvasSha()) === cvFondo);
  /* (4) click, zoom, pan */
  const marks0 = await ev(() => ({ stake: window.__evo.inc ? window.__evo.inc.stake : null }));
  const box = await ev(() => { const r = document.querySelector('#stage figure:not([hidden]) canvas').getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });
  await page.mouse.click(box.x + box.w / 2, box.y + box.h / 2); await idle();
  const after = await ev(() => ({ hero: window.__evo.st.hero || null, stake: window.__evo.inc ? window.__evo.inc.stake : null, geo: window.__evo.st.s5geo || null, info: document.querySelector('#info').innerText }));
  ok('(4) a click on the scene places no hero, stake or objective and no route / chain appears', !after.hero && !after.stake && !after.geo && /Proto maqueta 5F/.test(after.info) && !(await ev(() => !!document.querySelector('#s5Chain .chip, #s5chain .chip'))), after);
  const z0 = await ev(() => window.__evo.st.s5v.zoom); await page.mouse.move(box.x + box.w / 2, box.y + box.h / 2); await page.mouse.wheel(0, -300); await idle(); const z1 = await ev(() => window.__evo.st.s5v.zoom);
  await page.mouse.move(box.x + 100, box.y + 100); await page.mouse.down(); await page.mouse.move(box.x + 160, box.y + 130, { steps: 4 }); await page.mouse.up(); await idle(); const pan = await ev(() => [window.__evo.st.s5v.panX, window.__evo.st.s5v.panY]);
  ok('(4) the wheel zooms and a drag pans the scene', z1 > z0 && (pan[0] !== 0 || pan[1] !== 0), { z0, z1, pan });
  /* (6) no DAC effect */
  const eff = await ev(() => { const sc = window.__evo.st.maqS.fondo; return { talud: !!sc.talud, plates: !!sc.plates, relief: !!sc.relief, rails: !!sc.rails, roomTint: !!sc.roomTint, under: !!sc.paint.under, rail: !!sc.paint.rail }; });
  ok('(6) the maqueta scene carries none of the effects of the DAC scene', Object.values(eff).every((v) => !v), eff);
  ok('(1) no page error', a.errs.length === 0, a.errs);
  /* (5) back to the chain example */
  await page.click('#examples button[data-id="chain_27_20_17_6_5"]'); await page.waitForFunction(() => window.__evo.st.s5Stats && !window.__evo.st.s5Stats.maqueta && window.__evo.st.s5Stats.room, null, { timeout: 120000 }); await idle(); lap('chain example again');
  const back = await ev(() => ({ cap: document.querySelector('#stage figcaption').innerText, cams: [...document.querySelectorAll('#presets button')].filter((b) => b.offsetWidth).length }));
  const visBack = await visible();
  ok('(5) the chain example is the DAC3 scene again, with all its controls and cameras', /2\.5D scene/.test(back.cap) && !/Proto maqueta/.test(back.cap) && back.cams >= 5 && visBack.length === chainVis.length && JSON.stringify(visBack) === JSON.stringify(chainVis), { cap: back.cap, cams: back.cams, n: [visBack.length, chainVis.length] });
  ok('(5) no page error after the round trip', a.errs.length === 0, a.errs);
  await a.browser.close();
  console.log(`\n${pass} passed, ${fail} failed (${((Date.now() - t0) / 1000).toFixed(1)} s)`); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
