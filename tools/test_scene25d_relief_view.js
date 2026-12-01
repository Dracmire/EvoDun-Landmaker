/* STAGE 5 (mode 7), V6 "RELIEF": the poses of the depth pass (src/s5/depthview.js, no browser). The user's complaint (2026-12-01 01:51): the live depth pass is limited, "si te alejas del area el plano simplemente queda en el limite de
   mobilidad": the pointer picks one of SIX poses by thirds of the panel (left / middle / right, up / base), so the plane jumps between 3 positions and stays at the limit.
   With the relief option (all of it opt-in, the legacy `poseOf(nx, ny)` and `request(...)` are unchanged, tools/test_scene25d_depthview.js):
     (1) `poseOf(nx, ny, true)` is a CONTINUOUS map quantised to STEP 0.5 over a wider range (x +-1.5, y -1 up .. +0.5 down), a small dead zone around the centre gives the base pose;
     (2) `request(.., { nearest: true })` serves the nearest READY pose while the asked one is computed (the page never falls back to the flat scene once one frame exists), `pending()` stays true until the asked pose is ready;
     (3) the six poses of the base grid are never evicted by the finer ones, and the frame of a fine pose has the bytes of the monolithic E.s5.depth.fx.
     node tools/test_scene25d_relief_view.js */
const crypto = require('crypto');
const fx = require('./s5_fixture.js');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const hash = (b) => crypto.createHash('sha1').update(Buffer.from(b.buffer, b.byteOffset, b.byteLength)).digest('hex');

(async () => {
  const { E, S, terH, route, ok, done } = await fx.setup(['s5/paint', 's5/depth', 's5/depthview']);
  const DV = E.s5.depthview, D = E.s5.depth, PNT = E.s5.paint, p = (nx, ny) => DV.poseOf(nx, ny, true);
  // (1) the continuous pose
  const xs = new Set(), ys = new Set(); for (let i = -100; i <= 100; i++) { xs.add(p(i / 100, 0)[0]); ys.add(p(0, i / 100)[1]); }
  ok('the pose is quantised to 0.5: x takes 7 values from -1.5 to 1.5', JSON.stringify([...xs].sort((a, b) => a - b)) === JSON.stringify([-1.5, -1, -0.5, 0, 0.5, 1, 1.5]), [...xs]);
  ok('y takes -1 (up) .. +0.5 (down) in steps of 0.5', JSON.stringify([...ys].sort((a, b) => a - b)) === JSON.stringify([-1, -0.5, 0, 0.5]), [...ys]);
  ok('the panel edge reaches the end of the range', p(1, 0)[0] === 1.5 && p(-1, 0)[0] === -1.5 && p(0, -1)[1] === -1 && p(0, 1)[1] === 0.5);
  ok('a small dead zone around the centre is the base pose', p(0.1, 0.05).join() === '0,0' && p(-0.1, -0.1).join() === '0,0');
  ok('the pose never goes backwards when the pointer goes on (monotone)', (() => { let a = -9; for (let i = -100; i <= 100; i++) { const v = p(i / 100, 0)[0]; if (v < a) return false; a = v; } return true; })());
  ok('past the panel the pose stays at the limit (clamped, not extrapolated)', p(3, 0)[0] === 1.5 && p(0, -3)[1] === -1 && p(0, 3)[1] === 0.5);
  ok('the legacy map (no third argument) is untouched: thirds, six poses', JSON.stringify([DV.poseOf(0.9, 0.9), DV.poseOf(-0.9, -0.9), DV.poseOf(0, 0)]) === JSON.stringify([[1, 0], [-1, -1], [0, 0]]));

  const sc = E.s5.scene.build(S, 5, { terH, ps: 2, route, relief: true }), fl = PNT.flat(sc), L = 0.4;
  let frames = 0; const c = DV.create({ onFrame: () => { frames++; } });
  // (2) nearest ready
  ok('without the option the first request answers null, as before', c.request(sc, fl, 0, 0, L) === null);
  let base = null; for (let i = 0; i < 400 && !base; i++) { await sleep(20); base = c.request(sc, fl, 0, 0, L); }
  ok('the base pose arrives', !!base);
  for (let i = 0; i < 600 && c.status().frames < 6; i++) await sleep(25);
  const g1 = c.request(sc, fl, 1, 0, L);                                           // (asked first: a request moves what the page wants)
  const near = c.request(sc, fl, 1.5, 0, L, null, { nearest: true });
  ok('a pose that is not ready is answered at once with the nearest ready one (the grid pose at 1)', !!near && near === g1, { has: !!near });
  ok('and the asked pose is still pending, with the status saying the frame on the panel is not it', c.pending() === true && c.status().exact === false);
  ok('without the option the same request still answers null (legacy)', c.request(sc, fl, 1.5, 0, L) === null);
  let fine = null; for (let i = 0; i < 400 && !fine; i++) { await sleep(20); fine = c.request(sc, fl, 1.5, 0, L); }
  ok('the asked pose arrives and is another frame', !!fine && fine !== near && c.pending() === false);
  c.request(sc, fl, 1.5, 0, L, null, { nearest: true });
  ok('the status says it is exact once it is', c.status().exact === true);
  const ref = D.fx(D.prepare(D.input(sc, fl)), 1.5, 0, { ...DV.HYP.KW, light: L });
  ok('the frame of a fine pose has the bytes of the monolithic E.s5.depth.fx', !!fine && fine.w === ref.w && fine.h === ref.h && hash(fine.rgba) === hash(ref.rgba));
  // (3) the base grid survives the finer poses
  const keep = DV.GRID.map(([tx, ty]) => c.request(sc, fl, tx, ty, L));
  ok('the six poses of the grid are ready before the eviction test', keep.every(Boolean));
  const extra = [[-1.5, 0], [-0.5, 0], [0.5, 0], [1.5, -1], [-1.5, -1], [0.5, -0.5], [-0.5, 0.5], [1.5, 0.5], [-1.5, 0.5], [0.5, 0.5], [-0.5, -0.5], [1, 0.5], [-1, 0.5]];
  for (const [tx, ty] of extra) { let f = null; for (let i = 0; i < 400 && !f; i++) { await sleep(10); f = c.request(sc, fl, tx, ty, L); } }
  const now = DV.GRID.map(([tx, ty]) => c.request(sc, fl, tx, ty, L));
  ok('after many fine poses the grid frames are the same objects (never evicted)', now.every((f, i) => f === keep[i]), now.map((f, i) => f === keep[i]));
  ok('the store is bounded (frames kept <= FRAMES_MAX * 2)', c.status().frames <= DV.HYP.FRAMES_MAX * 2, c.status().frames);
  c.dispose();
  done();
})().catch((e) => { console.error(e.stack); process.exit(1); });
