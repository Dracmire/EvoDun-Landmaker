/* STAGE 5 (mode 7), "PROTO MAQUETA 5F, CONVERSION BY LAYERS" in the viewer (example `proto_maqueta_5f_capas`, src/s5/maqueta_capas.js drawn by src/ui.js):
   (1) mode 7 offers the example next to "Proto maqueta 5F"; the stats say 182 x 247 cells, 44 pillars, the caption and the info line speak of the five converted layers;
   (2) it offers only the Cam 9 button, Reset view and (P5) the depth pass with its controls (Depth pass, Halo, Depth window, Depth keys, Height gain); no other camera, technique, Compare, no viewer selector: it is the row fondo;
   (3) the canvas is what node makes: the frame of the page = the frame of K.paint(K.convert(K.split(...))) in node = the frame of the example "Proto maqueta 5F" in the row fondo (the layers lose nothing);
   (4) the example "Proto maqueta 5F" is untouched: the canvas of its rows fondo and c after visiting the new one equals the one before; click / wheel / pan as there; no effect of the DAC scene;
   (5) the chain example gives the DAC3 scene and all controls back. No page error.
     NODE_PATH=$(npm root -g) node tools/ui/test_maqueta5f_capas_ui.js */
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');
const { open } = require('./common');
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('PASS ' + name); } else { fail++; console.log('FAIL ' + name, extra === undefined ? '' : JSON.stringify(extra).slice(0, 700)); } };
const ROOT = path.join(__dirname, '../..');
(async () => {
  const t0 = Date.now(), lap = (s) => console.log(`  [${((Date.now() - t0) / 1000).toFixed(1)} s] ${s}`);
  const a = await open({ w: 1500, h: 900, modes: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle();
  await ev(() => window.__evo.setMode('stage5')); await idle();
  const visible = () => ev(() => { const out = []; const vi = (el) => !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length); for (const en of window.EVO.controls.TABLE) if ([...document.querySelectorAll(en.dom)].some(vi)) out.push(en.id); return out; });
  const canvasSha = () => ev(async () => { const cv = document.querySelector('#stage figure:not([hidden]) canvas'), c2 = document.createElement('canvas'); c2.width = cv.width; c2.height = cv.height; const x = c2.getContext('2d'); x.drawImage(cv, 0, 0); const i = x.getImageData(0, 0, c2.width, c2.height), h = await crypto.subtle.digest('SHA-256', i.data); return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, '0')).join(''); });
  const setConv = async (c) => { await ev((c) => { const s = document.querySelector('#s5Conv'); s.value = c; s.dispatchEvent(new Event('change')); }, c); await idle(); };
  const chainVis = await visible(); lap('mode 7 (chain example)');
  ok('(1) mode 7 offers "Proto maqueta 5F" and the new sample next to it', await ev(() => !!document.querySelector('#examples button[data-id="proto_maqueta_5f"]') && !!document.querySelector('#examples button[data-id="proto_maqueta_5f_capas"]')));
  /* the original example first: its canvas before */
  await page.click('#examples button[data-id="proto_maqueta_5f"]'); await page.waitForFunction(() => window.__evo.st.s5Stats && window.__evo.st.s5Stats.maqueta && !window.__evo.st.s5Stats.capas, null, { timeout: 60000 }); await idle();
  const before = {}; for (const c of ['fondo', 'c']) { await setConv(c); before[c] = await canvasSha(); } await setConv('fondo'); lap('Proto maqueta 5F (before)');
  await page.click('#examples button[data-id="proto_maqueta_5f_capas"]'); await page.waitForFunction(() => window.__evo.st.s5Stats && window.__evo.st.s5Stats.capas, null, { timeout: 90000 }); await idle(); lap('layers example');
  const S0 = await ev(() => ({ s5: window.__evo.st.s5Stats, cap: document.querySelector('#stage figcaption').innerText, info: document.querySelector('#info').innerText, preset: window.__evo.st.preset, ex: window.__evo.st.exampleId, panels: document.querySelectorAll('#stage figure:not([hidden])').length }));
  ok('(1) Cam 9, one panel, the stats say 182 x 247 cells, 44 pillars, row fondo', S0.preset === 's5' && S0.ex === 'proto_maqueta_5f_capas' && S0.panels === 1 && S0.s5.cells.join() === '182,247' && S0.s5.pillars === 44 && S0.s5.conv === 'fondo' && S0.s5.painted > 2000000, S0);
  ok('(1) the caption and the info line speak of the five converted layers (27997 floor, 29663 labels, 7077 walls + 373 rails, 1666 stair cells, 44 pillars)', /capas \(fondo\)/.test(S0.cap) && /27997/.test(S0.cap) && /29663/.test(S0.cap) && /7077/.test(S0.cap) && /373/.test(S0.cap) && /1666/.test(S0.cap) && /capas/.test(S0.info) && !/Shrine/.test(S0.info), { cap: S0.cap, info: S0.info.slice(0, 300) });
  const vis = await visible();
  ok('(2) the only controls offered are Cam 9, Reset view and the depth pass of P5 (Depth pass, Halo, Depth window, Depth keys, Height gain)', JSON.stringify(vis.sort()) === JSON.stringify(['cams', 'reset', 's5Depth', 's5DepthG', 's5DepthK', 's5DepthRoom', 's5Light']), vis);   // CHANGED ON PURPOSE (P5): the example offers the depth pass and its four controls, before it offered only Cam 9 and Reset view
  const bar = await ev(() => ({ cams: [...document.querySelectorAll('#presets button')].filter((b) => b.offsetWidth).map((b) => b.dataset.id), techs: [...document.querySelectorAll('#techs button')].filter((b) => b.offsetWidth).length, compare: !!document.querySelector('#compare') && !!document.querySelector('#compare').offsetWidth }));
  ok('(2) no other camera, no technique, no Compare', bar.cams.join() === 's5' && bar.techs === 0 && !bar.compare, bar);
  /* (3) the same pixels as node, and as the maqueta example */
  const pageSha = await ev(async () => { const E = window.EVO, cs = window.__evo.st.maqCS, fr = E.s5.paint.frame(E.s5.maqueta.flat(cs.sc)), h = await crypto.subtle.digest('SHA-256', fr.rgba); return { w: fr.w, h: fr.h, sha: [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, '0')).join('') }; });
  global.window = global; for (const f of ['png', 'fields', 'shape', 'tech', 'rooms', 'roomtypes', 's3/ns', 's3/shape', 's3/rooms', 's3/roomtypes', 's3/pocket', 'stage', 'orient', 's5/ns', 's5/xform', 's5/scene', 's5/paint', 's5/maqueta', 's5/maqueta_capas']) vm.runInThisContext(fs.readFileSync(path.join(ROOT, 'src', f + '.js'), 'utf8'), { filename: f });
  const MQ = window.EVO.s5.maqueta, K = MQ.capas, d = await MQ.load(JSON.parse(fs.readFileSync(path.join(ROOT, 'data/proto_maqueta_5f.json'), 'utf8'))), et = await K.loadLabels(JSON.parse(fs.readFileSync(path.join(ROOT, 'data/proto_maqueta_5f_etiquetas.json'), 'utf8')), d);
  const shaOf = (fr) => crypto.createHash('sha256').update(Buffer.from(fr.rgba.buffer)).digest('hex'), CC = K.convert(K.split(d, et), 'fondo'), PNTn = window.EVO.s5.paint, scPlain = K.paint(CC), fillR = K.fill(CC, scPlain, { after: false });
  const rawFr = PNTn.frame(MQ.flat(scPlain)), nodeFr = PNTn.frame(MQ.flat(fillR.scene)), nodeSha = shaOf(nodeFr), origFr = PNTn.frame(MQ.flat(MQ.build(d, { conv: 'fondo' }))), origSha = shaOf(origFr), rawSha = shaOf(rawFr);
  let nDiff = 0; for (let i = 0; i < origFr.rgba.length; i += 4) if (origFr.rgba[i] !== nodeFr.rgba[i] || origFr.rgba[i + 1] !== nodeFr.rgba[i + 1] || origFr.rgba[i + 2] !== nodeFr.rgba[i + 2]) nDiff++;
  ok(`(3) the frame of the page = the frame of node WITH THE FILL (${pageSha.w} x ${pageSha.h}, ${pageSha.sha.slice(0, 12)})`, pageSha.sha === nodeSha && pageSha.w === nodeFr.w && pageSha.h === nodeFr.h, { page: pageSha.sha, node: nodeSha });   // CHANGED ON PURPOSE (phase B): the page shows the filled frame; before it was the frame of K.paint
  ok('(3) the layers lose nothing: the frame WITHOUT the fill = the frame of the example "Proto maqueta 5F" in the row fondo', rawSha === origSha, { node: rawSha, orig: origSha });
  ok('(3) the fill changes only the hole pixels: the page frame differs from the example "Proto maqueta 5F" in exactly 24 + 1399 pixels (filled from the 3D + drawn as pit), no more', nDiff === 24 + 1399 && fillR.filled.length === 24 && fillR.pit.length === 1399 && fillR.voided.length === 0, { nDiff, filled: fillR.filled.length, pit: fillR.pit.length, voided: fillR.voided.length });   // CHANGED ON PURPOSE (phase B2): 24 (phase B) -> 24 + 1399 (filled + pit); replaces the old (4) "same pixels"
  const cvLayers = await canvasSha();
  /* (4) the original example is untouched */
  await page.click('#examples button[data-id="proto_maqueta_5f"]'); await page.waitForFunction(() => window.__evo.st.s5Stats && window.__evo.st.s5Stats.maqueta && !window.__evo.st.s5Stats.capas, null, { timeout: 60000 }); await idle();
  const after = {}; for (const c of ['fondo', 'c']) { await setConv(c); after[c] = await canvasSha(); } await setConv('fondo');
  ok('(4) "Proto maqueta 5F" is untouched: the canvas of its rows fondo and c is the one of before visiting the new sample', before.fondo === after.fondo && before.c === after.c, { before, after });
  /* CHANGED ON PURPOSE (phase B): the canvas of the layers sample was the canvas of Proto maqueta 5F in fondo; with the 24 filled pixels it may or may not be (the canvas is the frame scaled to the panel), so it is reported and the full-resolution frame is what is asserted in (3) */
  console.log('  canvas hashes:', JSON.stringify({ proto_maqueta_5f_fondo: after.fondo.slice(0, 16), proto_maqueta_5f_c: after.c.slice(0, 16), capas: cvLayers.slice(0, 16) }));
  await page.click('#examples button[data-id="proto_maqueta_5f_capas"]'); await page.waitForFunction(() => window.__evo.st.s5Stats && window.__evo.st.s5Stats.capas, null, { timeout: 60000 }); await idle();
  const box = await ev(() => { const r = document.querySelector('#stage figure:not([hidden]) canvas').getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });
  await page.mouse.click(box.x + box.w / 2, box.y + box.h / 2); await idle();
  const clk = await ev(() => ({ hero: window.__evo.st.hero || null, stake: window.__evo.inc ? window.__evo.inc.stake : null, geo: window.__evo.st.s5geo || null, info: document.querySelector('#info').innerText }));
  ok('(4) a click on the scene places no hero, stake or objective', !clk.hero && !clk.stake && !clk.geo && /capas/.test(clk.info), clk);
  const frameSha = () => ev(async () => { const E = window.EVO, cs = window.__evo.st.maqCS, fr = E.s5.paint.frame(E.s5.maqueta.flat(cs.sc)), h = await crypto.subtle.digest('SHA-256', fr.rgba); return { fill: cs.n.fill, pit: cs.n.pit, voidPx: cs.n.voidPx, sha: [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, '0')).join('') }; });
  const f0 = await frameSha(), sc0 = await ev(() => { window.__sc0 = window.__evo.st.maqCS.sc; return true; });
  const z0 = await ev(() => window.__evo.st.s5v.zoom); await page.mouse.move(box.x + box.w / 2, box.y + box.h / 2); await page.mouse.wheel(0, -300); await idle(); const z1 = await ev(() => window.__evo.st.s5v.zoom);
  await page.mouse.move(box.x + 100, box.y + 100); await page.mouse.down(); await page.mouse.move(box.x + 160, box.y + 130, { steps: 4 }); await page.mouse.up(); await idle(); const pan = await ev(() => [window.__evo.st.s5v.panX, window.__evo.st.s5v.panY]);
  ok('(4) the wheel zooms and a drag pans the scene', z1 > z0 && (pan[0] !== 0 || pan[1] !== 0), { z0, z1, pan });
  { const f1 = await frameSha(), same = await ev(() => window.__evo.st.maqCS.sc === window.__sc0); ok('(6) R6: the fill is of the frame, not of the view: after the wheel zoom and the pan it is the same scene object, the same 24 px filled and 1399 pit, the same frame (sha256)', same && f1.fill === 24 && f1.pit === 1399 && f1.voidPx === 0 && f1.sha === f0.sha && f0.fill === 24, { f0, f1, same }); }   // NEW (phase B)
  const eff = await ev(() => { const sc = window.__evo.st.maqCS.sc; return { talud: !!sc.talud, plates: !!sc.plates, relief: !!sc.relief, rails: !!sc.rails, roomTint: !!sc.roomTint, under: !!sc.paint.under, rail: !!sc.paint.rail }; });
  ok('(4) the scene carries none of the effects of the DAC scene', Object.values(eff).every((v) => !v), eff);
  ok('(1) the info line says what the fill did: 24 px filled from the 3D, 1399 px drawn as a structural pit (the 3D has no surface there), 0 left', /24 px filled from the 3D, 1399 px drawn as a structural pit .*, 0 px left/.test(S0.info), S0.info.slice(0, 400));   // NEW (phase B)
  ok('(1) no page error', a.errs.length === 0, a.errs);
  await page.click('#examples button[data-id="chain_27_20_17_6_5"]'); await page.waitForFunction(() => window.__evo.st.s5Stats && !window.__evo.st.s5Stats.maqueta && window.__evo.st.s5Stats.room, null, { timeout: 120000 }); await idle(); lap('chain example again');
  const back = await ev(() => ({ cap: document.querySelector('#stage figcaption').innerText, cams: [...document.querySelectorAll('#presets button')].filter((b) => b.offsetWidth).length })), visBack = await visible();
  ok('(5) the chain example is the DAC3 scene again, with all its controls and cameras', /2\.5D scene/.test(back.cap) && !/Proto maqueta/.test(back.cap) && back.cams >= 5 && JSON.stringify(visBack) === JSON.stringify(chainVis), { n: [visBack.length, chainVis.length] });
  ok('(5) no page error after the round trip', a.errs.length === 0, a.errs);
  await a.browser.close();
  console.log(`\n${pass} passed, ${fail} failed (${((Date.now() - t0) / 1000).toFixed(1)} s)`); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
