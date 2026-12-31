/* STAGE 3 · THE THRONE COPY ON THE REAL PAGE (fix: orientTable ran on the stub S of a maqueta and threw "S.stairs is not iterable", so the copy stayed on "decoding the data…"): the page WITHOUT test flags (tools/ui/common.js sets EVO_NO_ORIENT and the like by default, which hid it:
   here modes, orient, union, flow, pillars, plates, conv and roomTint are all true) on index.html AND dist/viewer.html: the copy `throne_aliahan_hd2d` draws (maqueta stats, no error, a caption), the player walks, the checkbox OFF draws exactly like `throne_aliahan`, 0 page errors.
   CAMERAS (this file, second part): ON offers only Cam 6, OFF the cameras of throne_aliahan, OFF -> Cam 1 -> ON draws as at the first open.
   Fails without the fix in src/ui.js (orientTable returns null when S.maqueta) and without the camera fix (src/modes.js camOnly, tronoSet).   NODE_PATH=$(npm root -g) node tools/ui/test_trono_page_ui.js */
const crypto = require('crypto'), { open } = require('./common');
const sha = (b) => crypto.createHash('sha1').update(b).digest('hex').slice(0, 12);
let pass = 0, fail = 0; const ok = (n, c, x) => { if (c) { pass++; console.log('PASS ' + n); } else { fail++; console.log('FAIL ' + n, x === undefined ? '' : JSON.stringify(x).slice(0, 400)); } };
(async () => {
  for (const file of ['index.html', 'dist/viewer.html']) {
    const a = await open({ w: 1500, h: 900, modes: true, orient: true, union: true, flow: true, pillars: true, plates: true, conv: true, roomTint: true, page: file }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle(), T = file + ': ';
    const flags = await ev(() => Object.keys(window).filter((k) => /^EVO_NO_/.test(k))); ok(T + 'no test flag is set on the page', flags.length === 0, flags);
    const hash = async () => { await ev(() => window.__evo.redraw()); await idle(); return sha(Buffer.from((await ev(() => document.querySelector('#stage canvas').toDataURL('image/png'))).split(',')[1], 'base64')); };
    await ev(() => window.__evo.setMode('stage')); await idle();
    const cams = () => ev(() => [...document.querySelectorAll('#presets button')].filter((b) => b.offsetParent !== null && !b.classList.contains('mh')).map((b) => b.dataset.id));
    await page.click('#examples button[data-id="throne_aliahan"]'); await idle(); await idle(); const hOrig = await hash();
    const camsOrig = await cams();
    await page.click('#examples button[data-id="throne_aliahan_hd2d"]');
    const drawn = await page.waitForFunction(() => window.__evo.st.maqLM && window.__evo.st.maqLMStats, null, { timeout: 30000 }).then(() => true, () => false);   // no idle() before the check: without the fix the page never goes idle
    if (!drawn) { ok(T + 'the copy is drawn (not "decoding the data…")', false, { errors: a.errs.slice(0, 2), caption: await ev(() => document.querySelector('#stage figcaption').textContent) }); ok(T + 'no page errors', a.errs.length === 0, a.errs.slice(0, 2)); await a.browser.close(); continue; }
    await idle(); const hOn0 = await hash(), camsOn = await cams();
    ok(T + 'ON: only Cam 6 is offered (' + camsOn + ')', camsOn.length === 1 && camsOn[0] === 'stage', camsOn);
    const m = await ev(() => ({ cap: document.querySelector('#stage figcaption').textContent, cells: window.__evo.st.maqLMStats && window.__evo.st.maqLMStats.cells, polys: window.__evo.st.maqLMStats && window.__evo.st.maqLMStats.polys, hero: window.__evo.st.hero }));
    ok(T + 'the copy is drawn (not "decoding the data…"): ' + (m.polys || 0) + ' polygons', drawn && m.polys > 1000 && !/decoding/.test(m.cap), m);
    const p0 = m.hero; for (let i = 0; i < 6; i++) { await page.keyboard.press('ArrowUp'); await idle(); } const p1 = await ev(() => ({ ...window.__evo.st.hero }));
    ok(T + 'ArrowUp walks (6 presses: y ' + p0.y + ' -> ' + p1.y + ')', p1.y === p0.y - 6 && p1.x === p0.x, [p0, p1]);
    await ev(() => document.querySelector('#t-hd2dTrono').click()); await idle(); await idle(); const hOff = await hash();
    const camsOff = await cams(); ok(T + 'OFF: the same cameras as throne_aliahan (' + camsOff + ')', camsOff.length > 1 && JSON.stringify(camsOff) === JSON.stringify(camsOrig), [camsOff, camsOrig]);
    await page.click('#presets button[data-id="isoE"]'); await idle(); await idle(); const eBefore = a.errs.length;
    ok(T + 'checkbox OFF draws exactly like throne_aliahan', hOff === hOrig, [hOff, hOrig]);
    // the last ON runs with bounded waits: without the camera fix it throws and the page never goes idle (idle() would wait 180 s)
    await ev(() => document.querySelector('#t-hd2dTrono').click()); await page.waitForTimeout(2500); await page.waitForFunction(() => document.querySelector('#busy').hidden, null, { timeout: 20000 }).catch(() => {});
    ok(T + 'ON again: drawn', await ev(() => !!window.__evo.st.maqLMStats && window.__evo.st.maqLMStats.polys > 1000));
    ok(T + 'OFF, Cam 1, ON: back on Cam 6, only Cam 6 offered, drawn as at the first open, no new error', await ev(() => window.__evo.st.preset) === 'stage' && JSON.stringify(await cams()) === '["stage"]' && (await hash()) === hOn0 && a.errs.length === eBefore, [await ev(() => window.__evo.st.preset), await cams(), a.errs.slice(0, 2)]);
    ok(T + 'no page errors', a.errs.length === 0, a.errs); await a.browser.close();
  }
  console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
