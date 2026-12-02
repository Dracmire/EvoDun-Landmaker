/* STAGE 5 (mode 7), D13: the two NEUTRAL maquetas of a room side by side, at the same camera (Cam 9: orthographic, pitch 71, yaw 180) and the same scale (16 px per DAC tile). Companion of tools/test_scene25d_parity.js (the numbers).
   LEFT  = the DAC3 3D maqueta, BARE: mode 3 (Stage) with the orientation, planes and props switches OFF (the footprint never changes with them; the closure does), drawn by the shared renderer (Box) with the Cam 9 preset
           (the same `s5` preset the 2.5D view uses; mode 3 does not offer the button, the preset is set on the page state).
   RIGHT = the Stage 5 2.5D scene with EVERY addition OFF: Relief, Talud, floor steps, wall under pillars, Stair treads, Stair rails, Pillar rule, Room tint, Flow marks, Guide, Common plane, Depth pass, Stair length 1. The script
           reads the scene back from the page and refuses to shoot if it carries any optional layer, so a new default can never leak into the "neutral" side.
   Writes room<id>_dac3.png, room<id>_s5.png (native pixels, no overlay), room<id>_dac3_outline.json (the outline of the room's footprint on the DAC3 crop, drawn by the sheet) and parity.json (scales, sizes) in --out; the sheet is
   `python3 tools/s5_parity_sheet.py <out>` (needs Pillow).
     NODE_PATH=$(npm root -g) node tools/ui/s5_parity_shots.js [--rooms 27,20,17,6,5] [--out docs/crystallizers/07-stage5/shots/d13] */
const fs = require('fs'), path = require('path');
const { open } = require('./common');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const CHAIN = [27, 20, 17, 6, 5], ROOMS = arg('rooms', CHAIN.join(',')).split(',').map(Number), OUT = path.resolve(arg('out', path.join(__dirname, '../../docs/crystallizers/07-stage5/shots/d13')));
const PXT = 16;   // px per tile of Cam 9 at PS 2
const OFF = ['#t-s5Depth', '#t-s5Guide', '#t-s5Flow', '#t-s5PillarRule', '#t-s5RoomTint', '#t-s5Rails', '#t-s5Treads', '#t-s5TaludSub', '#t-s5TaludOverlap', '#t-s5Talud', '#t-s5Relief', '#t-s5Union'];   // children before parents
fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const meta = { px_per_tile: PXT, rooms: {} };
  // ---------------------------------------------------------------- RIGHT: Stage 5 neutral
  { const a = await open({ w: 1500, h: 900, modes: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle();
    await ev(() => window.__evo.setMode('stage5')); await idle(); await idle(); await idle();
    for (const id of OFF) { await ev((id) => { const i = document.querySelector(id); if (i) { i.checked = false; i.dispatchEvent(new Event('change', { bubbles: true })); } }, id); await idle(); }
    await ev(() => { const i = document.querySelector('#s-s5StairLen'); i.value = 1; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); }); await idle(); await idle();
    for (const room of ROOMS) {
      await ev((k) => window.__evo.s5Go(k), CHAIN.indexOf(room)); await idle(); await idle(); await idle();
      const r = await ev(() => { const E = window.EVO, sc = window.__evo.s5Scene();
        const layers = ['relief', 'talud', 'rails', 'treads', 'pillarRule', 'roomTint', 'stairLen', 'WTOP', 'rooms', 'perRoom'].filter((k) => !!sc[k]).concat(['LEAN', 'LEAN_SUB', 'RAIL_W', 'OVERLAP', 'PILLAR_BASE'].filter((k) => sc.hyp[k] !== undefined).map((k) => 'hyp.' + k));
        const fl = E.s5.paint.flatOf(sc), fr = E.s5.paint.frame(fl), c = document.createElement('canvas'); c.width = fr.w; c.height = fr.h; c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(fr.rgba), fr.w, fr.h), 0, 0);
        return { room: sc.room, layers, w: fr.w, h: fr.h, walk: sc.walkableTiles, cell: E.s5.scene.HYP.CELL, terJump: E.s5.scene.HYP.TER_JUMP, png: c.toDataURL('image/png'), depth: document.querySelector('#t-s5Depth').checked, guide: document.querySelector('#t-s5Guide').checked }; });
      if (r.room !== room || r.layers.length || r.depth || r.guide) { console.error(`room ${room}: the Stage 5 page is not neutral`, JSON.stringify({ room: r.room, layers: r.layers, depth: r.depth, guide: r.guide })); process.exit(2); }
      fs.writeFileSync(path.join(OUT, `room${room}_s5.png`), Buffer.from(r.png.split(',')[1], 'base64'));
      meta.rooms[room] = { s5: { w: r.w, h: r.h, walkable: r.walk, terrace_jump_px: +(r.cell * r.terJump).toFixed(1) } };
      console.log(`Stage 5 neutral room ${room}: ${r.w} x ${r.h} px, ${r.walk} walkable tiles, no optional layer`);
    }
    console.log('Stage 5 page errors', a.errs.length, a.errs.slice(0, 2)); await a.browser.close(); }
  // ---------------------------------------------------------------- LEFT: DAC3 bare at Cam 9
  { const a = await open({ w: 2000, h: 1200, modes: true, orient: true }), page = a.page, ev = (f, x) => page.evaluate(f, x), idle = () => a.idle();
    await ev(() => { window.EVO.orientTest = Object.assign(window.EVO.orientTest || {}, { fixedYaw: 180 }); });   // the table is built with the yaw of the camera, then the three rules are switched off (the bare shape)
    await ev(() => window.__evo.setMode('stage')); await idle(); await idle(); await idle();
    await ev((ids) => window.__evo.stageSetRooms(ids), CHAIN); await idle(); await idle();
    const tog = async (id) => { await ev((id) => { const i = document.querySelector(id); i.checked = false; i.dispatchEvent(new Event('change', { bubbles: true })); }, id); await idle(); await idle(); };
    await tog('#t-stageProps'); await tog('#t-stagePlanes'); await tog('#t-stageOrient');
    const on = await ev(() => ['#t-stageProps', '#t-stagePlanes', '#t-stageOrient'].map((s) => document.querySelector(s).checked));
    if (on.some(Boolean)) { console.error('DAC3 page is not bare', on); process.exit(2); }
    for (const room of ROOMS) {
      const want = CHAIN.indexOf(room), have = await ev(() => window.__evo.st.stageIdx);
      for (let i = have; i < want; i++) { await page.click('#stageNext'); await idle(); await idle(); }
      for (let i = have; i > want; i--) { await page.click('#stagePrev'); await idle(); await idle(); }
      const set = await ev(([room, pxt]) => { const st = window.__evo.st, S = window.__evo.S(), E = window.EVO, P = window.__evo.P;
        st.preset = 's5'; st.yawOff = st.pitchOff = 0; st.follow = false; st.zoom = 1; st.panX = st.panY = 0; window.__evo.draw();
        const cv = document.querySelector('#stage figure:not([hidden]) canvas'), w = cv.clientWidth, h = cv.clientHeight; st.zoom = pxt / st.fitSc;
        const v0 = Object.assign({}, window.__evo.view(), { panX: 0, panY: 0 }), cam0 = E.makeCam(S, P, v0, w, h);
        let x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1, hs = 0, n = 0;
        for (let i = 0; i < S.W * S.H; i++) if (S.roomMap[i] === room && !S.block[i] && !S.void[i] && S.region[i] >= 0 && !(S.nowalk && S.nowalk[i])) { const x = i % S.W, y = Math.floor(i / S.W); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); hs += E.stage.feetH(S, i); n++; }
        const pf = cam0.panFor((x0 + x1 + 1) / 2, (y0 + y1 + 1) / 2, hs / n); st.panX = pf[0]; st.panY = pf[1]; window.__evo.draw();
        const cam = E.makeCam(S, P, window.__evo.view(), w, h), polys = [], edges = [], inRoom = (i) => i >= 0 && i < S.W * S.H && S.roomMap[i] === room && !S.block[i] && !S.void[i] && S.region[i] >= 0 && !(S.nowalk && S.nowalk[i]);
        for (let i = 0; i < S.W * S.H; i++) if (inRoom(i)) { const x = i % S.W, y = Math.floor(i / S.W), hh = E.stage.feetH(S, i); polys.push([cam.p(x, y, hh), cam.p(x + 1, y, hh), cam.p(x + 1, y + 1, hh), cam.p(x, y + 1, hh)]);
          // the outline of the footprint: the sides of the tile whose neighbour is not a tile of the room, at the height of the tile's own top
          if (x === 0 || !inRoom(i - 1)) edges.push([cam.p(x, y, hh), cam.p(x, y + 1, hh)]); if (x === S.W - 1 || !inRoom(i + 1)) edges.push([cam.p(x + 1, y, hh), cam.p(x + 1, y + 1, hh)]);
          if (y === 0 || !inRoom(i - S.W)) edges.push([cam.p(x, y, hh), cam.p(x + 1, y, hh)]); if (y === S.H - 1 || !inRoom(i + S.W)) edges.push([cam.p(x, y + 1, hh), cam.p(x + 1, y + 1, hh)]); }
        const p0 = cam.p(x0, y0, 0), p1 = cam.p(x0, y0, P.terH);
        return { w, h, sc: cam.sc, polys, edges, terrace_jump_px: Math.abs(p1[1] - p0[1]), tiles: n, orient: S.stageOrient ? 1 : 0, planes: S.stagePlanes ? 1 : 0 }; }, [room, PXT]);
      await idle(); await idle(); await page.mouse.move(5, 5);
      if (set.planes) { console.error('DAC3 shape carries planes', set); process.exit(2); }
      const xs = set.polys.flat().map((q) => q[0]), ys = set.polys.flat().map((q) => q[1]), M = 40, cx0 = Math.max(0, Math.floor(Math.min(...xs) - M)), cy0 = Math.max(0, Math.floor(Math.min(...ys) - M)), cx1 = Math.min(set.w, Math.ceil(Math.max(...xs) + M)), cy1 = Math.min(set.h, Math.ceil(Math.max(...ys) + M));
      const clip = { x: cx0, y: cy0, width: cx1 - cx0, height: cy1 - cy0 };
      const bb = await page.locator('#stage figure:not([hidden]) canvas').boundingBox();   // locator.screenshot takes no clip: the page screenshot with the canvas offset
      await page.screenshot({ path: path.join(OUT, `room${room}_dac3.png`), clip: { x: bb.x + clip.x, y: bb.y + clip.y, width: clip.width, height: clip.height } });
      fs.writeFileSync(path.join(OUT, `room${room}_dac3_outline.json`), JSON.stringify({ clip, edges: set.edges.map((e) => e.map(([x, y]) => [+(x - cx0).toFixed(1), +(y - cy0).toFixed(1)])) }));
      meta.rooms[room].dac3 = { w: clip.width, h: clip.height, walkable: set.tiles, px_per_tile: +set.sc.toFixed(2), terrace_jump_px: +set.terrace_jump_px.toFixed(1), clipped: cx0 === 0 || cy0 === 0 || cx1 === set.w || cy1 === set.h };
      console.log(`DAC3 bare room ${room}: ${clip.width} x ${clip.height} px, ${set.tiles} walkable tiles, ${set.sc.toFixed(2)} px per tile, one terrace = ${set.terrace_jump_px.toFixed(1)} px${meta.rooms[room].dac3.clipped ? ' (CROP TOUCHES THE PANEL EDGE)' : ''}`);
    }
    console.log('DAC3 page errors', a.errs.length, a.errs.slice(0, 2)); await a.browser.close(); }
  fs.writeFileSync(path.join(OUT, 'parity.json'), JSON.stringify(meta, null, 1));
  console.log('wrote', OUT);
})().catch((e) => { console.error(e); process.exit(1); });
