/* STAGE 3 · VISTA DEL JUEZ, part E: the F0 dump of tools/sonda_hd2d/dump_f0.js for the example `y10_vista_remake` (room Y10, T OFF, bend off, the six numbers of data/vista_y10_remake.json), the viewport of the closed loop (1600x873 = a 1320x740 panel).
   The sonda chain (tools/sonda_hd2d/run.js, F1 layers, F2 depth K = 3, F3 P7 paint, focus, light and colour) then runs on this file UNCHANGED. The paint list and `noHero` are those of the maqueta painter (E.s3.maqueta); `live` is the canvas
   of the viewer (it carries the floor medallion of the vista example: the calibration texture is not a polygon of the paint list, so the HD-2D frames do not have it).
     NODE_PATH=$(npm root -g) node tools/vista/dump_f0_vista.js [room (Y10)] [outDir] */
const fs = require('fs'), path = require('path');
const { open } = require('../ui/common');
const ROOM = process.argv[2] || 'Y10', OUT = process.argv[3] || path.join(__dirname, '../ui/out/vista_juez_y10/sonda');
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const t0 = Date.now();
  const a = await open({ w: 1600, h: 873, modes: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle();
  await ev(() => window.__evo.setMode('stage')); await idle(); await page.click('#examples button[data-id="y10_vista_remake"]'); await idle(); await idle();
  await page.waitForFunction(() => window.__evo.st.maqLM, null, { timeout: 120000 }); await idle();
  await a.preset('stage'); await idle();                                                  // Cam 6
  // VISTA: T stays OFF (the example's own state); nothing is switched on here
  if (await ev(() => document.querySelector('#t-stageXf').checked)) throw new Error('T is on: the vista example must start with T off');
  if (process.env.SONDA_BASE) { await ev((b) => { window.__evo.st.stage.xfBase = b; }, process.env.SONDA_BASE); await idle(); }   // ROUND 3: the normalizer of the harness only (the example keeps its own)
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
      room: { id: room.id, name: room.name, cx: room.cx, cy: room.cy, z: room.z, lam: room.lam }, opt, state: { xfBase: st.xfBase || null, xf: st.xf, lam: st.lam, bend: st.bend, tint: st.maqTypeTint, rails: st.maqRails, low: st.maqLowWalls, lowW: st.maqLowWallW, lowH, tilesPerH: st.tilesPerH, xfNow: e.st.xfNow || null, camera: e.st.preset || null },
      wpts: b64(Float64Array.from(wp)), spts: b64(Float64Array.from(sp)), rgb: b64(Uint8Array.from(rgb)), kind: b64(Uint8Array.from(kd)), tagI: b64(Int32Array.from(ti)), live: b64(new Uint8Array(live)), noHero: b64(new Uint8Array(nh)), heroRgba: b64(new Uint8Array(heroA)) };
  }, ROOM);
  const measFn = require('../sonda_hd2d/measure_fn');
  dump.measOff = await ev(measFn); dump.liveOff = dump.measOff.live; delete dump.measOff.live; dump.measOn = dump.measOff;   // T is off in the whole file
  dump.ms = Date.now() - t0; dump.errs = a.errs;
  fs.writeFileSync(path.join(OUT, 'f0.json'), JSON.stringify(dump));
  console.log('F0 of', ROOM, dump.w + 'x' + dump.h, dump.n, 'polygons (paint', dump.msPaint.toFixed(0), 'ms), page errors', a.errs.length, a.errs.slice(0, 3), '->', path.join(OUT, 'f0.json'), ((Date.now() - t0) / 1000).toFixed(1) + ' s');
  await a.browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
