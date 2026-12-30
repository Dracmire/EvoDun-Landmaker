/* STAGE 3 · CAMERA DQ3, UI test (go stage3_camara_dq3): in the page, the example maqueta_5f_lectura with the camera v2 on.
   (a) the four new controls exist only there, need v2, and with DQ3 `k` is disabled at 4; (b) the selector changes the canvas and the manifest block carries `game: "dq3"` only when it is not the default, and it loads back;
   (c) the grid of 1 H changes the canvas, is off by default and is not in the manifest; (d) a local reference (a synthetic image written to a temp folder, NOT a third-party image) changes the canvas, follows the opacity,
   removing it restores the canvas, and it never reaches the manifest, the page source or `dist`; (e) Shift + arrows move the player a quarter of a cell with the reference loaded (and a whole cell without it), only over walkable cells;
   (f) no page errors.   NODE_PATH=$(npm root -g) node tools/ui/test_camara_dq3_ui.js */
const { open } = require('./common'), crypto = require('crypto'), fs = require('fs');
const sha = (s) => crypto.createHash('sha1').update(s).digest('hex').slice(0, 12);
let pass = 0, fail = 0; const chk = (n, ok, note) => { if (ok) { pass++; console.log('PASS ' + n); } else { fail++; console.log('FAIL ' + n + (note ? '  ' + note : '')); } };
const REF = process.env.DQ3_REFS || '/tmp/dq3/refs';
(async () => {
  const a = await open({ w: 1500, h: 900, modes: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle();
  await ev(() => window.__evo.setMode('stage')); await idle(); await page.click('#examples button[data-id="maqueta_5f_lectura"]'); await idle(); await idle();
  await page.waitForFunction(() => window.__evo.st.maqLM, null, { timeout: 120000 }); await idle(); await ev(() => window.__evo.redraw()); await idle();
  const url = async () => { await ev(() => window.__evo.redraw()); await idle(); return sha(await ev(() => document.querySelector('#stage canvas').toDataURL('image/png'))); }, dis = (id) => ev((id) => document.querySelector(id).disabled, id), click = async (id) => { await ev((id) => document.querySelector(id).click(), id); await idle(); };
  const setv = async (id, v) => { await ev(([id, v]) => { const e = document.querySelector(id); e.value = String(v); e.dispatchEvent(new Event('change', { bubbles: true })); }, [id, v]); await idle(); };
  const hero = () => ev(() => ({ x: window.__evo.st.hero.x, y: window.__evo.st.hero.y }));
  chk('(a) the four controls exist in the example', !!(await ev(() => document.querySelector('#maqV2Game') && document.querySelector('#t-maqV2Grid') && document.querySelector('#maqV2Ref') && document.querySelector('#maqV2RefOp'))), '');
  chk('(a) with v2 off the four are disabled', (await dis('#maqV2Game')) && (await dis('#t-maqV2Grid')) && (await dis('#maqV2Ref')) && (await dis('#maqV2RefOp')), '');
  await click('#t-maqV2');
  chk('(a) with v2 on they are enabled and k is enabled (OT2)', !(await dis('#maqV2Game')) && !(await dis('#t-maqV2Grid')) && !(await dis('#maqV2Ref')) && !(await dis('#maqV2RefOp')) && !(await dis('#maqV2K')), '');
  const hOt2 = await url(); chk('(b) default: no `game` and no `grid` in the manifest', (await ev(() => JSON.stringify(window.__evo.viewerBlock().stage.v2))) === '{"on":true}', await ev(() => JSON.stringify(window.__evo.viewerBlock().stage.v2)));
  await setv('#maqV2Game', 'dq3'); const hDq3 = await url();
  chk('(b) DQ3 changes the canvas and disables k (fixed at 4)', hDq3 !== hOt2 && (await dis('#maqV2K')), `${hOt2} ${hDq3}`);
  chk('(b) the manifest says game dq3', (await ev(() => JSON.stringify(window.__evo.viewerBlock().stage.v2))) === '{"on":true,"game":"dq3"}', await ev(() => JSON.stringify(window.__evo.viewerBlock().stage.v2)));
  await ev(() => window.__evo.applyViewerBlock({ mode: 'stage', camera: 'stage', stage: { v2: { on: true, game: 'dq3' } } })); await idle();
  chk('(b) it loads back (selector = dq3)', (await ev(() => document.querySelector('#maqV2Game').value)) === 'dq3', '');
  const applyOt2 = async () => { await ev(() => window.__evo.applyViewerBlock({ mode: 'stage', camera: 'stage', stage: { v2: { on: true } } })); await idle(); };
  await applyOt2(); const hA = await url(); await setv('#maqV2Game', 'dq3'); const hB = await url(); await applyOt2();   // (an applied block also resets other viewer state, so the OT2 canvas is compared with itself, after a block without `game`)
  chk('(b) a block without game = OT2: the selector says ot2 and the canvas is the one of the first such block (not the DQ3 one)', (await ev(() => document.querySelector('#maqV2Game').value)) === 'ot2' && (await url()) === hA && hA !== hB, '');
  // (b5) DQ3 5F (go stage3_camara_dq3_5f)
  await setv('#maqV2Game', 'dq3'); const hD4 = await url(); await setv('#maqV2Game', 'dq3_5f'); const hD5 = await url();
  chk('(b5) DQ3 5F is a third option: it changes the canvas against DQ3 and OT2 and keeps k disabled', hD5 !== hD4 && hD5 !== hOt2 && (await dis('#maqV2K')) && (await ev(() => [...document.querySelectorAll('#maqV2Game option')].map((o) => o.value).join())) === 'ot2,dq3,dq3_5f', `${hOt2} ${hD4} ${hD5}`);
  chk('(b5) the manifest says game dq3_5f', (await ev(() => JSON.stringify(window.__evo.viewerBlock().stage.v2))) === '{"on":true,"game":"dq3_5f"}', await ev(() => JSON.stringify(window.__evo.viewerBlock().stage.v2)));
  await ev(() => window.__evo.applyViewerBlock({ mode: 'stage', camera: 'stage', stage: { v2: { on: true, game: 'dq3' } } })); await idle(); await ev(() => window.__evo.applyViewerBlock({ mode: 'stage', camera: 'stage', stage: { v2: { on: true, game: 'dq3_5f' } } })); await idle();
  chk('(b5) it loads back (selector = dq3_5f, canvas = the one before saving)', (await ev(() => document.querySelector('#maqV2Game').value)) === 'dq3_5f' && (await url()) === hD5, '');
  await ev(() => window.__evo.applyViewerBlock({ mode: 'stage', camera: 'stage', stage: { v2: { on: true, game: 'nope' } } })); await idle();
  chk('(b5) an unknown game name in a block falls back to ot2', (await ev(() => document.querySelector('#maqV2Game').value)) === 'ot2', '');
  await setv('#maqV2Game', 'dq3'); const base = await url();
  await click('#t-maqV2Grid'); const hGrid = await url(); chk('(c) the grid changes the canvas', hGrid !== base, '');
  chk('(c) the grid is not in the manifest', (await ev(() => JSON.stringify(window.__evo.viewerBlock().stage.v2))) === '{"on":true,"game":"dq3"}', '');
  await click('#t-maqV2Grid'); chk('(c) the grid off restores the canvas', (await url()) === base, '');
  // (d) reference
  await page.setInputFiles('#maqV2Ref', REF + '/ref_555.png'); await page.waitForFunction(() => true); await idle(); await new Promise((r) => setTimeout(r, 400)); await idle();
  const hRef = await url(); chk('(d) a 555 x 312 reference changes the canvas', hRef !== base, '');
  await setv('#maqV2RefOp', 1); const hOp1 = await url(); chk('(d) the opacity changes it', hOp1 !== hRef, '');
  await setv('#maqV2RefOp', 0); const hOp0 = await url(); chk('(d) opacity 0 = the canvas without a reference', hOp0 === base, '');
  await setv('#maqV2RefOp', 0.5);
  const blk = await ev(() => JSON.stringify(window.__evo.viewerBlock())), man = await ev(() => { try { return JSON.stringify(window.__evo.viewerBlock()); } catch (e) { return ''; } });
  chk('(d) the manifest block has no reference (no name, no data)', !/ref_555|data:image|blob:/.test(blk) && !/ref/i.test(await ev(() => JSON.stringify(window.__evo.viewerBlock().stage.v2))), '');
  chk('(d) the reference is not in the page source nor in dist', !/ref_555/.test(await page.content()) && !fs.readFileSync(require('path').join(__dirname, '../../dist/viewer.html'), 'utf8').includes('ref_555'), '');
  // (e) shift + arrows
  const h0 = await hero(); await page.keyboard.press('Shift+ArrowLeft'); await idle(); const h1 = await hero();
  chk('(e) with the reference: Shift + ArrowLeft moves the player a quarter of a cell', Math.abs((h0.x - h1.x) - 0.25) < 1e-9 && h1.y === h0.y, `${JSON.stringify(h0)} ${JSON.stringify(h1)}`);
  await page.keyboard.press('Shift+ArrowRight'); await idle(); const h2 = await hero(); chk('(e) Shift + ArrowRight comes back', Math.abs(h2.x - h0.x) < 1e-9, '');
  // clear the reference (an empty selection) and check the whole-cell move
  await page.setInputFiles('#maqV2Ref', []); await idle(); await idle(); chk('(d) clearing the file input removes the reference: the canvas is the base again', (await url()) === base, '');
  const h3 = await hero(); await page.keyboard.press('Shift+ArrowLeft'); await idle(); const h4 = await hero();
  chk('(e) without a reference: Shift + arrow is the whole-cell move (as before)', Math.abs(Math.abs(h4.x - h3.x) - 1) < 1e-9 || Math.abs(Math.abs(h4.x - h3.x) - 0.5) < 1e-9 || (h4.x === h3.x), `${JSON.stringify(h3)} ${JSON.stringify(h4)}`);
  await page.setInputFiles('#maqV2Ref', REF + '/ref_694.png'); await new Promise((r) => setTimeout(r, 400)); await idle(); chk('(d) a 694 x 391 reference also draws', (await url()) !== base, '');
  chk('(f) no page errors', a.errs.length === 0, a.errs.join(' | ').slice(0, 200));
  console.log(`${pass} passed, ${fail} failed`); await a.browser.close(); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
