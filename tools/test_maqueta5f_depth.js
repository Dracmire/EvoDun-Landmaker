/* STAGE 5 (mode 7), "PROTO MAQUETA 5F", P5 "visible depth" (request of [U] 2026-12-09): the tests of the A1 INPUT of the maqueta (src/s5/maqueta_depth.js) and of its cross with P4 (the depth pack). No browser.
   G1  the maqueta is untouched: data/proto_maqueta_5f*.json, the npz, src/s5/maqueta.js, src/s5/maqueta_capas.js and every file of capas_pack/ and profundidad_pack/ are byte for byte the ones of the base commit (git show), h19 and h20 stay unconnected (the labels file is the same)
   I1  the 29 windows = P4's (bbox of the room's pixels + 40); I2 the hero plane (Zh) of every room = P4's primary heroPlane (the cell, the w; Zh within the 16-bit step of the pack); I3 Z finite where the frame is painted, NaN outside, Z = w - w_min + 84, min 84; I4 ids and unit normals, a 12 x 32 billboard; I5 the pixels of every room = P4's silhouette
   P1  the pose: a pixel nearer than the pivot moves against the pose, a farther one with it, the hero billboard does not move
   X0  cross with P4: at pose (0, 0) NO pixel of the room is uncovered (ENFORCED, 29 rooms); at the other poses the uncovered pixels of A1 are printed next to P4's holePx (MEASURED, NOT ENFORCED: A1 splats the background plane and the hero too, P4 counts the geometry alone)
   `node tools/test_maqueta5f_depth.js`; the mutations that turn it red are in tools/test_maqueta5f_depth_mut.js. */
const fs = require('fs'), path = require('path'), crypto = require('crypto'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'), Y = require('./maqueta_depth_checks.js'), BASE = '1d64431', DIR = 'docs/crystallizers/07-stage5/proto_maqueta_5f';
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
(async () => {
  let pass = 0, fail = 0; const ok = (name, cond, extra) => { if (cond) { pass++; console.log('PASS ' + name); } else { fail++; console.log('FAIL ' + name, extra === undefined ? '' : JSON.stringify(extra).slice(0, 1500)); } };
  const t0 = Date.now(), lap = (s) => console.log(`  [${((Date.now() - t0) / 1000).toFixed(1)} s] ${s}`);
  { const git = (a) => { try { return cp.execFileSync('git', a, { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 28 }); } catch (e) { return null; } };
    const listed = git(['ls-tree', '-r', '--name-only', BASE, '--', DIR + '/capas_pack', DIR + '/profundidad_pack']);
    if (listed === null) console.log(`  (git cannot say: the base ${BASE} is not in this clone; the sha256 check is skipped)`);
    else { const files = [...listed.toString().split('\n').filter(Boolean), 'data/proto_maqueta_5f.json', 'data/proto_maqueta_5f_etiquetas.json', DIR + '/vessel_prueba_B_5F.npz', 'src/s5/maqueta.js', 'src/s5/maqueta_capas.js'], bad = [];
      for (const f of files) { const old = git(['show', BASE + ':' + f]), now = fs.existsSync(path.join(ROOT, f)) ? fs.readFileSync(path.join(ROOT, f)) : null; if (!old || !now || sha(old) !== sha(now)) bad.push(f); }
      ok(`G1 the maqueta, its labels, the npz, maqueta.js, maqueta_capas.js and the ${files.length - 5} files of capas_pack / profundidad_pack are byte for byte the ones of ${BASE}`, bad.length === 0, bad); } }
  const ctx = await Y.setup(); lap('setup');
  const all = ctx.cx.rooms.map((b) => b.room), R = Y.checks(ctx, { cross: all, poses: [] }); lap('checks');
  const txt = { I1: 'I1 the 29 windows = P4\'s (bbox of the room + 40, inclusive, clipped)', I2: 'I2 the hero plane (Zh) of the 29 rooms = P4\'s primary heroPlane (cell, w; Zh within the 16-bit step of the pack)', I3: 'I3 Z finite where painted, NaN outside, Z = w - w_min + 84, min 84 (rooms 11, 19, 20, 24, 0, 17)',
    I4: 'I4 ids and unit normals, the hero billboard on the frame', I5: 'I5 the pixels of every room = P4\'s silhouette (29 rooms)', P1: 'P1 the pose: near moves against it, far with it, the hero does not move', X0: 'X0 pose (0, 0): no pixel of the 29 rooms is uncovered' };
  for (const k of Object.keys(txt)) { ok(txt[k], R[k].ok, R[k]); }
  console.log('  I2 max |Zh - P4 Zh| = ' + R.I2.maxZhDiff.toFixed(5) + ' (P4 stores w in 16 bits); fallback rooms ' + R.I2.fallbackRooms);
  console.log('  I3: ' + JSON.stringify(R.I3.rows)); console.log('  P1: ' + JSON.stringify(R.P1));
  console.log('  X0 pose 0 (uncovered by cov == 0 / geometry only, the billboard hides ~380 px of geometry): ' + R.X0.pose0.map((r) => `${r.room}: ${r.uncovered} / ${r.geometryOnly}`).join(' | '));
  // the cross at the other poses: MEASURED, not enforced
  const six = [11, 19, 20, 24, 0, 17], poses = [...Y.HOLE_POSES, ...Y.GRID6.filter((p) => p[0] || p[1])], tab = Y.cross(ctx, six, poses); lap('cross at ' + poses.length + ' poses x 6 rooms');
  console.log('  CROSS with P4 (room, pose: A1 uncovered (cov == 0) | no geometry reaches | P4 holePx), MEASURED, not enforced:'); for (const r of tab) console.log(`    room ${String(r.room).padStart(2)} pose (${r.pose}): ${String(r.A1).padStart(6)} | ${String(r.geo).padStart(6)} | ${r.P4}`);
  const rel = tab.filter((r) => r.P4 > 0).map((r) => (r.A1 - r.P4) / r.P4); console.log('  A1 cov == 0 vs P4 holePx: relative difference min ' + Math.min(...rel).toFixed(2) + ' median ' + rel.sort((a, b) => a - b)[rel.length >> 1].toFixed(2) + ' max ' + Math.max(...rel).toFixed(2));
  // timings (Node, one frame of the pass: the splat of a pose + the effect, K = 3, g = 1)
  { const rows = []; for (const room of six) { const t1 = Date.now(), inp = ctx.MD.input(ctx.cx, room, {}), t2 = Date.now(), rm = ctx.DEP.prepare(inp, { K: 3 }), t3 = Date.now(); ctx.DEP.fx(rm, 1.5, 0, { light: 0.4, core: 0.55, ao: 0.8, edges: true, fog: 0.5, fast: true }); rows.push(`${room}: input ${t2 - t1} + prepare ${t3 - t2} + frame ${Date.now() - t3} ms`); } console.log('  timings (Node): ' + rows.join(' | ')); }
  lap('done'); console.log(`\n${pass} pass, ${fail} fail`); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
