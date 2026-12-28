/* STAGE 3 · CAMERA v2, UI test (go stage3_camara_v2): in the page, the example maqueta_5f_lectura. (a) the controls exist only there and T_lambda / T / the camera limit are disabled while v2 is on; (b) the player is the hero, the feet fall at the row h/2 + s (257.0 - 219) and the centre column (no follow zoom: the picture depends only on the position);
   (c) the arrow keys walk one cell over `caminable` cells and are refused into a wall; (d) the height rule: with "rises" ON the feet stay on row 257 on every floor, OFF they move; (e) manifest `viewer.stage.v2` written only with what is not the default and applied back; (f) off again: Cam 6 caption, the T switches enabled (the pixels of v2 off against main are in tools/ui/maqueta_tipos_hashes.js).
     NODE_PATH=$(npm root -g) node tools/ui/test_camara_v2_ui.js */
const { open } = require('./common'), crypto = require('crypto');
const sha = (s) => crypto.createHash('sha1').update(s).digest('hex').slice(0, 12);
let pass = 0, fail = 0; const chk = (n, ok, note) => { if (ok) { pass++; console.log('PASS ' + n); } else { fail++; console.log('FAIL ' + n + (note ? '  ' + note : '')); } };
(async () => {
  const a = await open({ w: 1500, h: 900, modes: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle();
  await ev(() => window.__evo.setMode('stage')); await idle(); await page.click('#examples button[data-id="maqueta_5f_lectura"]'); await idle(); await idle();
  await page.waitForFunction(() => window.__evo.st.maqLM, null, { timeout: 120000 }); await idle(); await ev(() => window.__evo.redraw()); await idle();
  const url = () => ev(() => document.querySelector('#stage canvas').toDataURL('image/png')), dis = (id) => ev((id) => document.querySelector(id).disabled, id), click = async (id) => { await ev((id) => document.querySelector(id).click(), id); await idle(); await ev(() => window.__evo.redraw()); await idle(); };
  const h0 = sha(await url()); chk('(a) the three controls exist in the example and the T switches are enabled with v2 off', !!(await ev(() => document.querySelector('#t-maqV2 ') && document.querySelector('#t-maqV2Rise') && document.querySelector('#maqV2K'))) && !(await dis('#t-stageXf')) && !(await dis('#t-stageLam')) && !(await dis('#t-maqLamClamp')), '');
  const blk0 = await ev(() => JSON.stringify(window.__evo.viewerBlock().stage.v2 || null)); chk('(e) default: no v2 key in the manifest', blk0 === 'null', blk0);
  await click('#t-maqV2');
  chk('(a) with v2 on: T-lambda, T and the camera limit are disabled', (await dis('#t-stageXf')) && (await dis('#t-stageLam')) && (await dis('#t-maqLamClamp')), '');
  const m = () => ev(() => { const st = window.__evo.st, mm = st.maqLM.model, h = st.hero, i = Math.floor(h.y) * mm.W + Math.floor(h.x), cv = document.querySelector('#stage canvas'); return { x: h.x, y: h.y, feet: mm.HT[i], w: cv.clientWidth, h: cv.clientHeight, cw: cv.width, ch: cv.height }; });
  const feetRow = async () => { const p = await m(), s = Math.min(p.w / 779, p.h / 438); return { p, s, expect: p.h / 2 + s * (257.0 - 219) }; };
  const fr = await feetRow(); // read the hero's feet on the canvas: the hero is drawn at cam.p(feet); find the lowest pink pixel row of the hero
  const probe = () => ev(() => { const cv = document.querySelector('#stage canvas'), c = cv.getContext('2d'), W = cv.width, H = cv.height, d = c.getImageData(0, 0, W, H).data; let lo = -1, cx = 0, n = 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; if (d[i] === 255 && d[i + 1] === 79 && d[i + 2] === 163) { lo = Math.max(lo, y); cx += x; n++; } } return { lo, cx: n ? cx / n : -1, dpr: W / cv.clientWidth }; });
  let pr = await probe(); chk('(b) the player body is at the centre column and ends within ~2 px of the feet row 257.0 (h/2 + s (257 - 219))', Math.abs(pr.cx / pr.dpr - fr.p.w / 2) < 2 && Math.abs(pr.lo / pr.dpr - fr.expect) < 3, `col ${pr.cx / pr.dpr} (${fr.p.w / 2}) row ${pr.lo / pr.dpr} (${fr.expect})`);
  const s0 = await m(); await page.keyboard.press('ArrowUp'); await idle(); const s1 = await m(); chk('(c) ArrowUp moves the player one cell (y - 1) over a walkable cell, or stays if it is a wall', (s1.y === s0.y - 1 && s1.x === s0.x) || (s1.y === s0.y && s1.x === s0.x), `${s0.x},${s0.y} -> ${s1.x},${s1.y}`);
  let walked = 0; for (let i = 0; i < 12; i++) { const b = await m(); await page.keyboard.press(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'][i % 4]); await idle(); const c = await m(); if (c.x !== b.x || c.y !== b.y) { walked++; chk('(c) every step is one cell, centre to centre', Math.abs(c.x - b.x) + Math.abs(c.y - b.y) === 1 && c.x % 1 === 0.5 && c.y % 1 === 0.5, `${b.x},${b.y}->${c.x},${c.y}`); } } chk('(c) at least 3 of 12 key presses moved the player (the rest are walls)', walked >= 3, `walked ${walked}`);
  // (d) height rule: put the player on the low and the high cell of a stair
  const st = await ev(() => { const m = window.__evo.st.maqLM.model, W = m.W, H = m.H, c = m.d.a.caminable; for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (!(c[i] > 0) || Number.isNaN(m.HT[i])) continue; const j = i + 1; if (c[j] > 0 && !Number.isNaN(m.HT[j]) && m.HT[j] - m.HT[i] >= 0.75 && m.HT[j] - m.HT[i] <= 6) return { lo: [x + 0.5, y + 0.5], hi: [x + 1.5, y + 0.5], dh: m.HT[j] - m.HT[i] }; } return null; });
  const setHero = async (p) => { await ev((p) => { window.__evo.st.hero = { x: p[0], y: p[1] }; window.__evo.redraw(); }, p); await idle(); };
  await click('#t-maqV2'); await setHero(st.lo); await click('#t-maqV2');   // v2 turned on with the player at the low cell
  const rowAt = async (p) => { await setHero(p); const q = await probe(); return q.lo / q.dpr; };
  const lowOn = await rowAt(st.lo), highOn = await rowAt(st.hi); chk('(d) rises ON: the feet stay on the same row on the low and on the high floor (<= 1 px)', Math.abs(lowOn - highOn) <= 1, `${lowOn} ${highOn} (stair dh ${st.dh})`);
  await click('#t-maqV2Rise'); const lowOff = await rowAt(st.lo), highOff = await rowAt(st.hi); chk('(d) rises OFF (v1, fixed height): the feet move on the screen when the floor rises (> 1 px)', Math.abs(lowOff - highOff) > 1, `${lowOff} ${highOff}`); await click('#t-maqV2Rise');
  // (e) manifest
  await ev(() => { const e = document.querySelector('#maqV2K'); e.value = '3'; e.dispatchEvent(new Event('change', { bubbles: true })); }); await idle(); await click('#t-maqV2Rise');
  const blk = await ev(() => JSON.stringify(window.__evo.viewerBlock().stage.v2)); chk('(e) manifest written only with what is not the default', blk === '{"on":true,"rise":false,"k":3}', blk);
  await ev(() => window.__evo.applyViewerBlock({ mode: 'stage', camera: 'stage', stage: { v2: { on: true, k: 1.5 } } })); await idle();
  const back = await ev(() => [window.__evo.st.stage.v2, window.__evo.st.stage.v2Rise, window.__evo.st.stage.v2K]); chk('(e) applied back (rise absent = on)', back[0] === 'on' && back[1] === 'on' && back[2] === 1.5, JSON.stringify(back));
  // (f) off again: the caption and the controls are Cam 6's
  await ev(() => window.__evo.applyViewerBlock({ mode: 'stage', camera: 'stage', stage: { v2: { on: false } } })); await idle(); await ev(() => window.__evo.redraw()); await idle();
  chk('(f) a block without v2.on turns v2 off: the caption says Cam 6 and the T switches are enabled again', /Cam 6/.test(await ev(() => document.querySelector('#stage figcaption').innerText)) && !(await dis('#t-stageXf')), '');
  chk('(f) no page errors', a.errs.length === 0, a.errs.join(' | ').slice(0, 200));
  console.log(`${pass} passed, ${fail} failed`); await a.browser.close(); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
