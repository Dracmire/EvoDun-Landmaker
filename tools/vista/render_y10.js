/* STAGE 3 · VISTA DEL JUEZ (go stage3_vista_juez): the render server of the closed loop. It opens the page ONCE (example `y10_vista_remake` of mode 3, T off, bend off), and for every request line on stdin
   { "vista": {pitch, persK, zScale, heroFrac, heroScreen}, "out": "file.png" } it sets the example's `vista` field through the same state the example sets (st.stage.vista / heroFrac / heroScreen), redraws, writes the canvas of the panel
   to `out` and answers one JSON line { w, h, hero: {box:[x0,y0,x1,y1], feet:[x,y], hpx}, ms }. The hero box is what the renderer itself drew (E.stage.drawHero stats): data of the render, not an annotation.
   No request = the example as it opens (its own `vista` if data/packs.js declares one). `--viewport WxH` sets the browser window (the panel is about 0.88 of it).
     NODE_PATH=$(npm root -g) node tools/vista/render_y10.js [--viewport 1500x900] [--room Y10] [--example y10_vista_remake] [--tex on] < requests.jsonl */
const fs = require('fs'), path = require('path'), readline = require('readline');
const { open } = require('../ui/common');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const [VW, VH] = arg('viewport', '1500x900').split('x').map(Number), ROOM = arg('room', 'Y10'), EX = arg('example', 'y10_vista_remake');
(async () => {
  const a = await open({ w: VW, h: VH, modes: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle();
  if (arg('mut', '') === 'ignore_vista') await ev(() => { window.EVO.vistaTest = { ignore: true }; });   // test-only mutation: the viewer ignores the `vista` field
  await ev(() => window.__evo.setMode('stage')); await idle(); await page.click(`#examples button[data-id="${EX}"]`); await idle(); await idle();
  await page.waitForFunction(() => window.__evo.st.maqLM, null, { timeout: 120000 }); await idle();
  await a.preset('stage'); await idle();
  const all = await ev(() => window.__evo.st.maqLM.model.rooms.map((r) => ({ id: r.id, name: r.name }))), r = all.find((q) => q.name === ROOM); if (!r) throw new Error('no room ' + ROOM);
  await page.selectOption('#maqLamRoom', String(r.id)); await idle();
  const shoot = async (req) => {
    const t0 = Date.now();
    if (req.vista) await ev((v) => { const st = window.__evo.st; st.stage.vista = v; if (v.heroFrac !== undefined) st.stage.heroFrac = v.heroFrac; if (Array.isArray(v.heroScreen)) st.stage.heroScreen = v.heroScreen.slice(0, 2); }, req.vista);
    if (req.xf && arg('mut', '') !== 'ignore_xf') await ev((q) => { const st = window.__evo.st, id = q.roomId;   // (test-only mutation `ignore_xf`: the request is dropped)
      if (q.off) { st.stage.xf = 'off'; st.pitchOff = q.pitch !== undefined ? q.pitch - 25 : 0; return; }   // T off (the control of the identity test), same camera pitch   // go stage3_t_jueces: the T pipeline (E.xf, the example `y10_t_remake`): the EFFECTIVE (sigma, theta), the normalizer and the camera pitch through the viewer's own state (xfByRoom[id].eff, xfBase, pitchOff)
      st.stage.xf = 'on'; st.stage.xfManual = false; st.stage.xfByRoom = Object.assign({}, st.stage.xfByRoom); st.stage.xfByRoom[id] = { eff: { sigma: q.sigma, theta: q.theta }, origen: 'lazo' };
      if (q.base) st.stage.xfBase = q.base; if (q.pitch !== undefined) st.pitchOff = q.pitch - 25; if (q.heroFrac !== undefined) st.stage.heroFrac = q.heroFrac; if (Array.isArray(q.heroScreen)) st.stage.heroScreen = q.heroScreen.slice(0, 2); }, Object.assign({ roomId: r.id }, req.xf));
    if (req.tex !== undefined) await ev((t) => { window.__evo.st.stage.vistaTex = t; }, req.tex);
    await ev(() => window.__evo.redraw()); await idle(); await page.mouse.move(2, 2); await idle();
    const o = await ev(() => { const e = window.__evo, cv = document.querySelector('#stage canvas'), O = e.O.hero, h = O && O.stats;
      return { w: cv.clientWidth, h: cv.clientHeight, cw: cv.width, ch: cv.height, png: cv.toDataURL('image/png'), hero: h ? { box: [h.base[0] - h.wpx / 2, h.base[1] - h.hpx, h.base[0] + h.wpx / 2, h.base[1]], feet: h.base, hpx: h.hpx, wpx: h.wpx } : null, sprite: (() => { const E = window.EVO; if (!O) return null; const cam = E.makeCam(e.S(), e.P, e.view(), cv.clientWidth, cv.clientHeight), hc = document.createElement('canvas'); hc.width = cv.width; hc.height = cv.height; const hx = hc.getContext('2d'); const k = cv.width / cv.clientWidth; if (k !== 1) hx.scale(k, k); E.stage.drawHero(hx, cam, O); const d = hx.getImageData(0, 0, hc.width, hc.height).data; let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1; for (let y = 0; y < hc.height; y++) for (let x = 0; x < hc.width; x++) if (d[(y * hc.width + x) * 4 + 3] >= 128) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } return x1 < 0 ? null : { box: [x0 / k, y0 / k, (x1 + 1) / k, (y1 + 1) / k], rule: 'bbox of the pixels of the hero drawn alone, alpha >= 128 (body + outline; the contact shade at alpha 0.35 is excluded)' }; })(), medallion: (() => { const t = e.st.stage.vista && e.st.stage.vista.tex, E = window.EVO; if (!t || !O) return null; const cam = E.makeCam(e.S(), e.P, e.view(), cv.clientWidth, cv.clientHeight), out = [];   // TRUTH of the render (not an estimate): the projected extents of the circles of the rings, from the page's own camera
        for (const fr of [1.0]) { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (let k = 0; k < 360; k++) { const a = k * Math.PI / 180, q = cam.p(O.x + t.dx + t.r * fr * Math.cos(a), O.y + t.dy + t.r * fr * Math.sin(a), O.feet); x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); } out.push({ fr, a: (x1 - x0) / 2, b: (y1 - y0) / 2, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 }); } return out; })(), stage: JSON.parse(JSON.stringify(e.st.stage.vista || null)), pitchOff: e.st.pitchOff, zoom: e.st.zoom, persH: e.st.persH }; });
    fs.writeFileSync(req.out, Buffer.from(o.png.split(',')[1], 'base64')); delete o.png; o.ms = Date.now() - t0; o.errs = a.errs.length; return o;
  };
  console.log(JSON.stringify({ ready: true, room: r.name }));
  const rl = readline.createInterface({ input: process.stdin }); let chain = Promise.resolve();
  rl.on('line', (ln) => { if (!ln.trim()) return; chain = chain.then(async () => { try { const o = await shoot(JSON.parse(ln)); console.log(JSON.stringify(o)); } catch (e) { console.log(JSON.stringify({ error: String(e) })); } }); });
  rl.on('close', () => { chain.then(() => a.browser.close()).then(() => process.exit(0)); });
})().catch((e) => { console.error(e); process.exit(1); });
