/* STAGE 5 (mode 7), V3: the SCHEDULER of the depth pass (src/s5/depthview.js, no browser).
   (1) the pointer -> pose map (left / middle / right thirds, top third = up) and the grid of six poses;
   (2) `request` answers null first, a job runs in slices (the page is not blocked) and the frame that arrives has EXACTLY the bytes of the monolithic E.s5.depth.fx with the same parameters;
   (3) `onFrame` fires for the pose that was asked for, not for the prefetched ones; the other poses of the grid are prefetched while idle (6 frames);
   (4) a request for another pose is served first (a prefetch in flight is dropped); a second request for a finished pose answers at once with the same frame object;
   (5) a change of the halo (light) gives other frames (other bytes) and the old ones are bounded; the warp cache of the room never holds more than HYP.WARP_CACHE poses;
   (6) the scene and the flat paint are never written; `dispose` stops the work; src/s5/depthview.js adds nothing to window.EVO but `E.s5.depthview`.
   Mutation checks of this test (run once by hand, listed in the PR): break the frame cache, serve the prefetch before the asked pose, let onFrame fire for the prefetched poses: each turns a check red.
     node tools/test_scene25d_depthview.js */
const crypto = require('crypto');
const fx = require('./s5_fixture.js');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const hash = (b) => crypto.createHash('sha1').update(Buffer.from(b.buffer, b.byteOffset, b.byteLength)).digest('hex');

(async () => {
  const { E, S, terH, route, ok, done } = await fx.setup(['s5/paint', 's5/depth', 's5/depthview']);
  const DV = E.s5.depthview, D = E.s5.depth, PNT = E.s5.paint;
  ok('E.s5.depthview exists with create / poseOf / GRID / HYP', !!DV && typeof DV.create === 'function' && typeof DV.poseOf === 'function' && Array.isArray(DV.GRID) && !!DV.HYP);
  if (!DV) return done();
  // (1) the pose map
  const p = DV.poseOf;
  ok('the pointer picks the pose: thirds of the panel, the top third is up', JSON.stringify([p(-0.9, -0.9), p(0, 0), p(0.9, 0.9), p(0, -0.5), p(0.2, 0.2), p(-0.34, 0.5), p(0.34, -0.34)]) === JSON.stringify([[-1, -1], [0, 0], [1, 0], [0, -1], [0, 0], [-1, 0], [1, -1]]));
  ok('the grid has six distinct poses, the base first', DV.GRID.length === 6 && new Set(DV.GRID.map((g) => g.join())).size === 6 && DV.GRID[0].join() === '0,0');

  const sc = E.s5.scene.build(S, 5, { terH, ps: 2, route }), fl = PNT.flat(sc);
  const snap = () => JSON.stringify([sc.hExp && sc.hExp.length, sc.pillars && sc.pillars.length, sc.paint && hash(sc.paint.tid)]) + hash(fl.rgb) + hash(fl.face);
  const before = snap(); let frames = 0;
  const c = DV.create({ onFrame: () => { frames++; } });
  const t0 = Date.now(); const first = c.request(sc, fl, 0, 0, 0.4);
  ok('the first request answers null (the pass runs in slices)', first === null && c.status().busy);
  // (2) the frame arrives and equals the monolithic call
  let got = null; for (let i = 0; i < 400 && !got; i++) { await sleep(20); got = c.request(sc, fl, 0, 0, 0.4); }
  ok('the frame arrives without a blocking call', !!got, Date.now() - t0);
  const ref = D.fx(D.prepare(D.input(sc, fl)), 0, 0, { ...DV.HYP.KW, light: 0.4 });
  ok('the frame of the scheduler has the bytes of the monolithic E.s5.depth.fx (same parameters)', !!got && got.w === ref.w && got.h === ref.h && hash(got.rgba) === hash(ref.rgba));
  ok('onFrame fired for the pose that was asked for', frames >= 1);
  // (3) prefetch: the six frames come, onFrame stays for the asked pose
  const f1 = frames; for (let i = 0; i < 600 && c.status().frames < 6; i++) await sleep(25);
  ok('the other five poses of the grid are prefetched while idle (6 frames, not busy)', c.status().frames === 6, c.status());
  await sleep(100); ok('the prefetched frames did not fire onFrame (the page is not redrawn for poses nobody is on)', frames === f1, [frames, f1]);
  ok('the warp cache of the room holds at most HYP.WARP_CACHE poses (a pose of the biggest room is 33 MB)', c.status().warps >= 1 && c.status().warps <= D.HYP.WARP_CACHE, c.status());
  // (4) a finished pose answers at once, the same object; another pose is served first
  const again = c.request(sc, fl, 0, 0, 0.4); ok('a finished pose answers at once with the same frame object', again === got);
  const izq = c.request(sc, fl, -1, 0, 0.4); ok('a prefetched pose answers at once', !!izq && izq !== got && izq.w > 0);
  ok('different poses are different pictures (the parallax moves the scene)', hash(izq.rgba) !== hash(got.rgba));
  // (5) the halo
  // (the base pose has no holes: the backlight only acts where the parallax uncovers the void, so the halo is judged on the pose to the left, 10 % wide holes in room 5)
  const lightL = c.request(sc, fl, -1, 0, 0.8); ok('a new halo has no frame yet (null)', lightL === null);
  let l2 = null; for (let i = 0; i < 400 && !l2; i++) { await sleep(20); l2 = c.request(sc, fl, -1, 0, 0.8); }
  ok('the frame of halo 0.8 arrives and differs from halo 0.4 (the backlight changed it)', !!l2 && hash(l2.rgba) !== hash(izq.rgba));
  for (let i = 0; i < 600 && c.status().frames < 12; i++) { await sleep(25); c.request(sc, fl, -1, 0, 0.8); }
  ok('the frames kept are bounded (two halos of the grid at most)', c.status().frames <= 12, c.status());
  ok('ready counts the poses of the CURRENT halo only (the page says N of 6, never 8 of 6)', c.status().ready === 6 && c.status().frames > 6, c.status());
  // a request for another pose drops a prefetch in flight and is served first
  const c2 = DV.create({ onFrame: () => {} }); c2.request(sc, fl, 0, 0, 0.4); let b2 = null; for (let i = 0; i < 400 && !b2; i++) { await sleep(20); b2 = c2.request(sc, fl, 0, 0, 0.4); }
  const t1 = Date.now(); c2.request(sc, fl, 1, -1, 0.4); let u2 = null; for (let i = 0; i < 400 && !u2; i++) { await sleep(10); u2 = c2.request(sc, fl, 1, -1, 0.4); }
  ok('the pose the pointer moved to is served first, before the rest of the grid', !!u2 && c2.status().frames <= 3, [c2.status().frames, Date.now() - t1]);
  // (6) purity, dispose, namespace
  ok('the scene and the flat paint are never written', snap() === before);
  c.dispose(); c2.dispose(); const fdone = frames; await sleep(150); ok('dispose stops the work: no frame after it', frames === fdone && !c.status().busy);
  const own = Object.keys(window.EVO).filter((k) => !['s3', 's5'].includes(k) && typeof window.EVO[k] === 'object' && window.EVO[k] && window.EVO[k].depthview);
  ok('src/s5/depthview.js adds nothing to window.EVO but `E.s5.depthview`', own.length === 0 && Object.keys(E.s5).includes('depthview'));
  done();
})();
