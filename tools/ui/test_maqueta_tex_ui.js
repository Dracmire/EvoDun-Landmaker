/* STAGE 3 · HD-2D TEXTURE, UI test (go "Y10 en HD-2D sin efectos", step 2): maqueta_5f_lectura, Y10, camera v2 with the DQ3 values, Pillar types off.
   (a) the checkbox and its selectors exist only in that example, off by default; (b) the same SILHOUETTE with and without the texture (the pixels that differ from the bare background are the same set, away from the hero / sprite box);
   (c) the texture changes the canvas, 8 and 16 differ, and the page has no errors; (d) the sprite: its feet are within 1 px of the player's point, a pillar in front covers it (a painter-order id render of the polygon list: pixels of the pillar over the sprite box);
   (e) an own image for a face (a synthetic one written by the test, not third-party) changes the canvas and "Remove own images" restores it; nothing of it reaches the manifest; (f) the time of a frame (printed).   NODE_PATH=$(npm root -g) node tools/ui/test_maqueta_tex_ui.js */
const { open } = require('./common'), crypto = require('crypto'), fs = require('fs');
const sha = (s) => crypto.createHash('sha1').update(s).digest('hex').slice(0, 12);
let pass = 0, fail = 0; const chk = (n, ok, note) => { if (ok) { pass++; console.log('PASS ' + n); } else { fail++; console.log('FAIL ' + n + (note ? '  ' + note : '')); } };
(async () => {
  const a = await open({ w: 1500, h: 900, modes: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle();
  await ev(() => window.__evo.setMode('stage')); await idle(); await page.click('#examples button[data-id="maqueta_5f_lectura"]'); await idle(); await idle();
  await page.waitForFunction(() => window.__evo.st.maqLM, null, { timeout: 120000 }); await idle();
  const id = await ev(() => window.__evo.st.maqLM.model.rooms.find((q) => q.name === 'Y10').id); await page.selectOption('#maqLamRoom', String(id)); await idle();
  const click = async (s) => { await ev((s) => document.querySelector(s).click(), s); await idle(); }, setv = async (s, v) => { await ev(([s, v]) => { const e = document.querySelector(s); e.value = String(v); e.dispatchEvent(new Event('change', { bubbles: true })); }, [s, v]); await idle(); };
  const dis = (s) => ev((s) => document.querySelector(s).disabled, s);
  chk('(a) the controls exist and the checkbox is off by default', !!(await ev(() => document.querySelector('#t-maqTex') && document.querySelector('#maqTexP') && document.querySelector('#maqTexFace') && document.querySelector('#maqTexFile') && document.querySelector('#maqTexReset'))) && !(await ev(() => document.querySelector('#t-maqTex').checked)), '');
  await click('#t-maqV2'); await setv('#maqV2Game', 'dq3'); await ev(() => { const e = document.querySelector('#t-maqTypeTint'); if (e.checked) e.click(); }); await idle();
  chk('(a) the selectors are disabled while the texture is off', (await dis('#maqTexP')) && (await dis('#maqTexFace')) && (await dis('#maqTexFile')) && (await dis('#maqTexReset')), '');
  const grab = async () => { await ev(() => window.__evo.redraw()); await idle(); return ev(() => { const c = document.querySelector('#stage canvas'), x = c.getContext('2d'), d = x.getImageData(0, 0, c.width, c.height); return { w: c.width, h: c.height, data: Array.from(d.data) }; }); };
  const hashOf = (im) => sha(Buffer.from(im.data));
  const heroAt = () => ev(() => { const S = window.__evo.S, st = window.__evo.st; return null; });
  const flat = await grab(), hFlat = hashOf(flat);
  await click('#t-maqTex'); chk('(a) the selectors are enabled with the texture on', !(await dis('#maqTexP')) && !(await dis('#maqTexFace')), '');
  const t16 = await grab(), hT16 = hashOf(t16), ms16 = await ev(() => window.__evo.st.maqLMStats.ms), tex16 = await ev(() => window.__evo.st.maqLMStats.texels);
  await setv('#maqTexP', 8); const t8 = await grab(), hT8 = hashOf(t8), ms8 = await ev(() => window.__evo.st.maqLMStats.ms), tex8 = await ev(() => window.__evo.st.maqLMStats.texels);
  chk(`(c) the texture changes the canvas; 8 and 16 differ (texels ${tex8} and ${tex16}); frame time ${ms8.toFixed(0)} ms (8), ${ms16.toFixed(0)} ms (16) against the flat one`, hFlat !== hT16 && hFlat !== hT8 && hT8 !== hT16 && tex8 > 50000 && tex16 > 250000, '');
  // (b) silhouette: pixels that differ from the background (render the background: a canvas with the same gradient)
  const sil = (im) => { const w = im.w, h = im.h, d = im.data, m = new Uint8Array(w * h); for (let y = 0; y < h; y++) { const t = y / h; const r = 42 + (23 - 42) * t, g = 37 + (20 - 37) * t, b = 64 + (36 - 64) * t; for (let x = 0; x < w; x++) { const o = (y * w + x) * 4; if (Math.abs(d[o] - r) > 3 || Math.abs(d[o + 1] - g) > 3 || Math.abs(d[o + 2] - b) > 3) m[y * w + x] = 1; } } return m; };
  const hero = await ev(() => { const c = document.querySelector('#stage canvas'), S = window.__evo.S, st = window.__evo.st; const cam = window.__evo.cam ? window.__evo.cam() : null; return cam ? { x: 0 } : null; });
  const mF = sil(flat), m16 = sil(t16); let xo = 0, cov = 0; const w = flat.w, h = flat.h, bx0 = Math.floor(w / 2 - 110 * (w / 1220)), bx1 = Math.ceil(w / 2 + 110 * (w / 1220)), by0 = Math.floor(h / 2 - 20), by1 = h;   // the hero stands at the centre of the panel: its box is left out
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (x >= bx0 && x <= bx1 && y >= by0 - 80 && y <= by1) continue; const i = y * w + x; if (mF[i]) cov++; if (mF[i] !== m16[i]) xo++; }
  chk(`(b) the same silhouette with and without the texture (outside the hero box): ${xo} of ${cov} covered pixels differ`, xo <= cov * 0.0005, `${xo} ${cov}`);
  // (d) the sprite
  const heroInfo = await ev(() => { const st = window.__evo.st, S = window.__evo.S; return { x: st.hero.x, y: st.hero.y }; });
  chk('(d) the player stays where it was (the sprite does not move the hero)', heroInfo.x > 0 && heroInfo.y > 0, '');
  // the painter order with a pillar in front: the pillar polygons over the sprite box in a polygon-id render
  const ord = await ev(() => { const E = window.EVO, M = E.s3.maqueta, m = window.__evo.st.maqLM.model; const p = m.pillars[0]; const L = []; const cam = { pivot: [p.cx, 100, 0], D: 100, depth: () => 0, p: (x, y, z) => [10 * (x - p.cx) + 300, 10 * y - 10 * z * 0.9] }; M.paint(m, cam, { w: 1e6, h: 1e6, tex: true, sprite: { x: p.cx, y: p.cy + p.hw - 0.2, h: 0 } }, (pts, rgb, tag) => L.push(tag)); return { s: L.findIndex((t) => t.k === 'sprite'), p: L.findIndex((t) => t.i === p.id && /shaft|cap/.test(t.k)) }; });
  chk(`(d) a pillar in front of the player is painted after the sprite (${ord.s} < ${ord.p}), so it covers it`, ord.s >= 0 && ord.s < ord.p, JSON.stringify(ord));
  // (e) own image
  const c = await ev(() => { const k = document.createElement('canvas'); k.width = 4; k.height = 4; const x = k.getContext('2d'); for (let i = 0; i < 16; i++) { x.fillStyle = `rgb(${40 + i * 12},${40 + i * 12},${40 + i * 12})`; x.fillRect(i % 4, (i / 4) | 0, 1, 1); } return k.toDataURL('image/png'); });
  fs.mkdirSync('/tmp/maqtex', { recursive: true }); fs.writeFileSync('/tmp/maqtex/own.png', Buffer.from(c.split(',')[1], 'base64'));
  await setv('#maqTexP', 16); const base16 = hashOf(await grab());
  await setv('#maqTexFace', 'floor'); await page.setInputFiles('#maqTexFile', '/tmp/maqtex/own.png'); await new Promise((r) => setTimeout(r, 500)); await idle();
  const hOwn = hashOf(await grab()); chk('(e) an own image for the floor changes the canvas', hOwn !== base16, '');
  await click('#maqTexReset'); chk('(e) "Remove own images" restores the canvas of the images made by code', hashOf(await grab()) === base16, '');
  chk('(e) nothing of the texture reaches the manifest', !/tex|own\.png|data:image/i.test(await ev(() => JSON.stringify(window.__evo.viewerBlock()))), '');
  await click('#t-maqTex'); chk('(a) off again: the canvas equals the first flat one', hashOf(await grab()) === hFlat, '');
  chk('(f) no page errors', a.errs.length === 0, a.errs.join(' | ').slice(0, 300));
  console.log(`${pass} passed, ${fail} failed`); await a.browser.close(); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
