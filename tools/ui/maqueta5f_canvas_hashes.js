/* STAGE 5, "PROTO MAQUETA 5F": the sha256 of the page canvas of the example `proto_maqueta_5f` (rows fondo and c) and, where it exists, of `proto_maqueta_5f_capas`: G1 of the layers request compares this output on origin/main (EVO_ROOT=<worktree>) and on the branch.
     NODE_PATH=$(npm root -g) [EVO_ROOT=<dir>] node tools/ui/maqueta5f_canvas_hashes.js */
const { open } = require('./common');
(async () => {
  const a = await open({ w: 1500, h: 900, modes: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), out = {};
  await ev(() => window.__evo.setMode('stage5')); await a.idle();
  const sha = () => ev(async () => { const cv = document.querySelector('#stage figure:not([hidden]) canvas'), c2 = document.createElement('canvas'); c2.width = cv.width; c2.height = cv.height; c2.getContext('2d').drawImage(cv, 0, 0); const i = c2.getContext('2d').getImageData(0, 0, c2.width, c2.height), h = await crypto.subtle.digest('SHA-256', i.data); return c2.width + 'x' + c2.height + ':' + [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, '0')).join(''); });
  await page.click('#examples button[data-id="proto_maqueta_5f"]'); await page.waitForFunction(() => window.__evo.st.s5Stats && window.__evo.st.s5Stats.maqueta, null, { timeout: 60000 }); await a.idle();
  for (const conv of ['fondo', 'c', 'piso']) { await ev((c) => { const s = document.querySelector('#s5Conv'); s.value = c; s.dispatchEvent(new Event('change')); }, conv); await a.idle(); out['proto_maqueta_5f:' + conv] = await sha(); }
  if (await ev(() => !!document.querySelector('#examples button[data-id="proto_maqueta_5f_capas"]'))) { await page.click('#examples button[data-id="proto_maqueta_5f_capas"]'); await page.waitForFunction(() => window.__evo.st.s5Stats && window.__evo.st.s5Stats.capas, null, { timeout: 60000 }); await a.idle(); out['proto_maqueta_5f_capas'] = await sha(); }
  out.errors = a.errs.length; console.log(JSON.stringify(out, null, 1)); await a.browser.close();
})().catch((e) => { console.error(e); process.exit(2); });
