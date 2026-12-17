/* STAGE 3 · SONDA HD-2D (go stage3_sonda_hd2d, [R] v1 2026-12-17, approved by [U]): THE ONLY PART THAT NEEDS THE PAGE.
   F0 = the frame of the room h24 of the example `maqueta_5f_lectura` as the viewer draws it (Cam 6, T on with the declared per-room table, low interior walls, rails and pillar types at their defaults, the hero of E.stage.drawHero).
   Nothing is built here and nothing of src/ is touched: the page is opened, the state is set through the real controls and the paint list of the maqueta painter (E.s3.maqueta.paint, the same call as the viewer's) is READ together with the camera
   (screen points, camera-plane distance z of every vertex), the canvas pixels of the panel (with and without the hero) and the hero alone on a transparent canvas. Everything goes to tools/ui/out/sonda_hd2d/f0.json (git-ignored);
   the rest of the probe (F1-F4) runs in Node on that file.
     NODE_PATH=$(npm root -g) node tools/sonda_hd2d/dump_f0.js [room (h24)] [outDir] */
const fs = require('fs'), path = require('path');
const { open } = require('../ui/common');
const ROOM = process.argv[2] || 'h24', OUT = process.argv[3] || path.join(__dirname, '../ui/out/sonda_hd2d');
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const t0 = Date.now();
  const a = await open({ w: 1500, h: 900, modes: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle();
  await ev(() => window.__evo.setMode('stage')); await idle(); await page.click('#examples button[data-id="maqueta_5f_lectura"]'); await idle(); await idle();
  await page.waitForFunction(() => window.__evo.st.maqLM, null, { timeout: 120000 }); await idle();
  await a.preset('stage'); await idle();                                                  // Cam 6
  const xfNow = await ev(() => document.querySelector('#t-stageXf').checked); if (!xfNow) { await ev(() => document.querySelector('#t-stageXf').click()); await idle(); }   // T on: the declared table of the room, the T controls untouched
  const all = await ev(() => window.__evo.st.maqLM.model.rooms.map((r) => ({ id: r.id, name: r.name }))), r = all.find((q) => q.name === ROOM); if (!r) throw new Error('no room ' + ROOM);
  await page.selectOption('#maqLamRoom', String(r.id)); await idle(); await ev(() => window.__evo.redraw()); await idle(); await page.mouse.move(2, 2); await idle();
  const dump = await ev((roomName) => {
    const e = window.__evo, E = window.EVO, S = e.S(), cv = document.querySelector('#stage canvas'), w = cv.clientWidth, h = cv.clientHeight, v = e.view(), cam = E.makeCam(S, e.P, v, w, h), st = e.st.stage, M = E.s3.maqueta, model = e.st.maqLM.model;
    const b64 = (ta) => { const u8 = new Uint8Array(ta.buffer, ta.byteOffset, ta.byteLength); let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
    const lowH = typeof st.maqLowWallH === 'number' ? st.maqLowWallH : model.railH / model.d.H;
    const opt = { w, h, tint: st.maqTypeTint !== 'off', rails: st.maqRails !== 'off', low: st.maqLowWalls !== 'off' ? { h: lowH, w: st.maqLowWallW } : null };
    const live = cv.getContext('2d').getImageData(0, 0, w, h).data;                       // F0 as the viewer shows it (hero included)
    // the paint list of the painter: world points, screen points, z (camera-plane distance), colour, tag
    const wp = [], sp = [], rgb = [], kinds = [], kindOf = new Map(), kd = [], ti = [], t1 = performance.now();
    const stats = M.paint(model, cam, opt, (pts, col, tag) => { for (const q of pts) wp.push(q[0], q[1], q[2]); for (const q of pts) { const s = cam.p(q[0], q[1], q[2]); sp.push(s[0], s[1], cam.D - cam.depth(q[0], q[1], q[2])); }
      rgb.push(col[0], col[1], col[2]); if (!kindOf.has(tag.k)) { kindOf.set(tag.k, kinds.length); kinds.push(tag.k); } kd.push(kindOf.get(tag.k)); ti.push(tag.i); });
    const msPaint = performance.now() - t1;
    // F0 without the hero: the very render of the viewer (E.s3.maqueta.render) with no hero; the live canvas is repainted afterwards
    M.render(cv, model, S, e.P, v, {}, { tint: opt.tint, rails: opt.rails, low: opt.low });
    const nh = cv.getContext('2d').getImageData(0, 0, w, h).data.slice();
    const heroO = e.O.hero, hc = document.createElement('canvas'); hc.width = w; hc.height = h; const hx = hc.getContext('2d'); E.stage.drawHero(hx, cam, heroO);
    const heroA = hx.getImageData(0, 0, w, h).data;
    e.redraw();
    const room = model.byId.get(model.rooms.find((q) => q.name === roomName).id), feet = heroO.feet;
    return { w, h, n: kd.length, kinds, stats, msPaint, D: cam.D, sc: cam.sc, pivot: cam.pivot, persp: !!cam.persp, hero: { x: heroO.x, y: heroO.y, feet, hTiles: heroO.hTiles, wTiles: heroO.wTiles, base: cam.p(heroO.x, heroO.y, feet), z: cam.D - cam.depth(heroO.x, heroO.y, feet) },
      room: { id: room.id, name: room.name, cx: room.cx, cy: room.cy, z: room.z, lam: room.lam }, opt, state: { xf: st.xf, lam: st.lam, bend: st.bend, tint: st.maqTypeTint, rails: st.maqRails, low: st.maqLowWalls, lowW: st.maqLowWallW, lowH, tilesPerH: st.tilesPerH, xfNow: e.st.xfNow || null, camera: e.st.preset || null },
      wpts: b64(Float64Array.from(wp)), spts: b64(Float64Array.from(sp)), rgb: b64(Uint8Array.from(rgb)), kind: b64(Uint8Array.from(kd)), tagI: b64(Int32Array.from(ti)), live: b64(new Uint8Array(live)), noHero: b64(new Uint8Array(nh)), heroRgba: b64(new Uint8Array(heroA)) };
  }, ROOM);
  // ROUND 2: the perspective readings of the frame (hero / panel height, feet from the top, depth / width of the floor tile under the feet) with T ON (the dump above) and with T OFF (the same room, Cam 6, T switched off with the real control)
  const measFn = () => { const e = window.__evo, E = window.EVO, S = e.S(), cv = document.querySelector('#stage canvas'), w = cv.clientWidth, h = cv.clientHeight, cam = E.makeCam(S, e.P, e.view(), w, h), ho = e.O.hero;
    const hc = document.createElement('canvas'); hc.width = w; hc.height = h; const hx = hc.getContext('2d'); E.stage.drawHero(hx, cam, ho); const d = hx.getImageData(0, 0, w, h).data; let y0 = h, y1 = -1, x0 = w, x1 = -1; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] >= 128) { if (y < y0) y0 = y; if (y > y1) y1 = y; if (x < x0) x0 = x; if (x > x1) x1 = x; }
    const cx = Math.floor(ho.x), cy = Math.floor(ho.y), z = ho.feet, P = (a, b) => cam.p(a, b, z), A = P(cx, cy), B = P(cx + 1, cy), C = P(cx, cy + 1), Dd = P(cx + 1, cy + 1), len = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);
    const wTile = (len(A, B) + len(C, Dd)) / 2, dTile = (len(A, C) + len(B, Dd)) / 2, base = cam.p(ho.x, ho.y, z), live = cv.getContext('2d').getImageData(0, 0, w, h).data, u8 = new Uint8Array(live.buffer, live.byteOffset, live.byteLength); let s2 = ''; for (let i = 0; i < u8.length; i += 0x8000) s2 += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
    return { w, h, xf: e.st.stage.xf, hero: { bbox: [x0, y0, x1, y1], heightPx: y1 - y0 + 1, heightFrac: (y1 - y0 + 1) / h, feetPx: base[1], feetFrac: base[1] / h, basePx: base }, tile: { cell: [cx, cy], widthPx: wTile, depthPx: dTile, depthOverWidth: dTile / wTile, corners: [A, B, C, Dd] }, live: btoa(s2) }; };
  dump.measOn = await ev(measFn); dump.liveOn = undefined;
  await ev(() => document.querySelector('#t-stageXf').click()); await idle(); await ev(() => window.__evo.redraw()); await idle(); await page.mouse.move(2, 2); await idle();
  dump.measOff = await ev(measFn); if (dump.measOff.xf === dump.measOn.xf) throw new Error('T did not switch off');
  dump.liveOff = dump.measOff.live; delete dump.measOff.live; delete dump.measOn.live;
  dump.ms = Date.now() - t0; dump.errs = a.errs;
  fs.writeFileSync(path.join(OUT, 'f0.json'), JSON.stringify(dump));
  console.log('F0 of', ROOM, dump.w + 'x' + dump.h, dump.n, 'polygons (paint', dump.msPaint.toFixed(0), 'ms), page errors', a.errs.length, a.errs.slice(0, 3), '->', path.join(OUT, 'f0.json'), ((Date.now() - t0) / 1000).toFixed(1) + ' s');
  await a.browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
