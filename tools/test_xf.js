/* COORDINATE TRANSFORM T (E.xf, src/xf.js; go stage3_transformacion_T): the part of the test that needs no page.
   (a) identity: p = 0 -> T.fwd is the identity (exact), and the composed camera with p = 0 and no normalizer is the inner camera (p, unp, depth, nrm);
   (b) T^-1(T(X)) <= 1e-9 on 10^4 random points, p in {+-0.5, +-1, 2} / D_ref, theta in {0, 12, 25, 60, 90} deg (the points that reach the singular plane are skipped);
   (c) T(sigma 1, theta = phi) + an ORTHO camera of pitch phi = Cam 6 (the pinhole of makePersp): <= 1e-6 px on the 100 points of golden_tlam.json (lambda 1) and on 2000 random points, at yaw 0 and at yaw 30;
   (d) cancellation: Cam 6 + T(-1 / D, theta = phi) = the ORTHO camera of the same pitch, scale and pivot (<= 1e-6 px; the reference is makeCam's own ortho branch);
   (e) vanishing points: fugas(0, phi) = 1, fugas(phi, phi) = 2, the inverse; the convergence of the verticals and of the depth lines read from the image (theta 0: verticals parallel; theta > 0: they converge by the predicted rate);
   (f) the singular plane k.X = 1: counted, never a sign flip; unp(p(X)) = X in an ortho camera and in Cam 6 with T on (the 8 cameras are in the UI test);
   (g) EXPORT: the vertices of the maqueta (rooms X3, Y10, h24, the polygons M.paint emits) through E.xf.pipeline ALONE, drawn by an independent pinhole written in this file, land where the composed camera puts them (<= 1e-6 px);
   (h) the maqueta normalizer: T off (p = 0) with base 'cavalier' in Cam 6: finite differences at the pivot give row / width = sin 71 = 0.9455 and height / width = 1.000 (<= 1e-3 relative); cavalierLocal is the cavalier at j = 0 and
       the data files of the maqueta are the ones of origin/main (sha256, pinned values).
   MUTATIONS (the checks above must turn red): the sign of k inverted; T applied AFTER the camera; the inverse with +k; the height without 1 / cos(phi) in the normalizer; the tilt ignored (theta always 0); the singular plane without discard.
     NODE_PATH=$(npm root -g) node tools/test_xf.js */
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto'), cp = require('child_process');
const ROOT = path.join(__dirname, '..');
const GOLDEN = JSON.parse(fs.readFileSync(path.join(__dirname, 'data/golden_tlam.json'), 'utf8'));
const PINNED = JSON.parse(fs.readFileSync(path.join(__dirname, 'data/maqueta_lam_pinned.json'), 'utf8'));
const MODS = ['png', 'fields', 'shape', 'tech', 'rooms', 'roomtypes', 's3/ns', 's3/shape', 's3/rooms', 's3/roomtypes', 's3/pocket', 'pocket', 'render', 'xf', 's3/camera', 's3/lamcam', 's3/maqueta', 's5/ns', 's5/xform', 's5/scene', 's5/paint', 's5/maqueta', 's5/maqueta_capas'];
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const RAD = Math.PI / 180;

const S = { W: 300, H: 300, baseH: -2, levelH: [-2, 0, 5], maxFine: 2, fitH: [-2, 8] }, P = { terH: 1 };
const [PW, PH] = GOLDEN.params.panel, K = GOLDEN.params.K, PIV = [100, 200, 5], PHI = GOLDEN.params.pitch, DT = GOLDEN.params.D_tiles;
const toWorld = (xr, gr, h) => [PIV[0] + xr, PIV[1] - gr, PIV[2] + h];
let seed = 11; const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);

function runChecks(E, extra) {
  const out = []; const ok = (name, cond, ex) => out.push({ name, ok: !!cond, extra: ex });
  const X = E.xf, persp = (yaw) => ({ kind: 'persp', yaw: yaw || 0, pitch: PHI, zoom: 1, fitSc: K, persH: PH, focus: PIV, panX: 0, panY: 0 });
  const c6 = E.makeCam(S, P, persp(0), PW, PH);
  const orthoV = (yaw, pitch) => { const v = { kind: 'ortho', yaw: yaw || 0, pitch: pitch === undefined ? PHI : pitch, zoom: 1, fitSc: K, panX: 0, panY: 0 }, c0 = E.makeCam(S, P, v, PW, PH), pf = c0.panFor(PIV[0], PIV[1], PIV[2]); v.panX = pf[0]; v.panY = pf[1]; return v; };   // the pivot on the centre
  const comp = (view, xv) => E.makeCam(S, P, Object.assign({}, view, { proj: X.cam, xf: Object.assign({ ref: PIV, base: 'identity', D: DT }, xv) }), PW, PH);
  const pmax = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const randPts = (n, spread) => { const L = []; for (let i = 0; i < n; i++) L.push([PIV[0] + (rnd() - 0.5) * 2 * spread, PIV[1] + (rnd() - 0.5) * 2 * spread, PIV[2] + (rnd() - 0.5) * 16]); return L; };

  // (a) identity
  { const T = X.make({ p: 0, theta: 0.4 }); let w = 0; for (let i = 0; i < 1000; i++) { const V = [rnd() * 50 - 25, rnd() * 50 - 25, rnd() * 20 - 10], Q = T.fwd(V); w = Math.max(w, Math.abs(Q[0] - V[0]), Math.abs(Q[1] - V[1]), Math.abs(Q[2] - V[2])); }
    ok(`(a) p = 0: T.fwd is the identity (worst ${w.toExponential(1)}), identity flag ${T.identity}, scaleAt = 1`, w === 0 && T.identity && T.scaleAt([3, 4, 5]) === 1, w); }
  { const v = persp(0), a = E.makeCam(S, P, v, PW, PH), b = comp(v, { p: 0, theta: PHI * RAD }); let w = 0, wu = 0, wd = 0, wn = 0;
    for (const [x, y, h] of randPts(500, 40)) { w = Math.max(w, pmax(a.p(x, y, h), b.p(x, y, h))); wd = Math.max(wd, Math.abs(a.depth(x, y, h) - b.depth(x, y, h))); const q = a.p(x, y, h), g = b.unp(q[0], q[1], h), g0 = a.unp(q[0], q[1], h); wu = Math.max(wu, Math.hypot(g[0] - g0[0], g[1] - g0[1]));
      const na = a.nrm(0.6, -0.8, x, y), nb = b.nrm(0.6, -0.8, x, y); wn = Math.max(wn, Math.abs(na[0] - nb[0]), Math.abs(Math.sign(na[1]) - Math.sign(nb[1]))); }
    ok(`(a) the composed camera with p = 0 (Cam 6 inside) = Cam 6: p ${w.toExponential(1)} px, depth ${wd.toExponential(1)}, unp ${wu.toExponential(1)}, nrm ${wn.toExponential(1)}`, w < 1e-9 && wd < 1e-9 && wu < 1e-9 && wn < 1e-9, [w, wd, wu, wn]); }

  // (b) inverse
  { let worst = 0, n = 0, skipped = 0;
    for (const sg of [-0.5, 0.5, -1, 1, 2]) for (const thd of [0, 12, 25, 60, 90]) { const T = X.make({ p: sg / X.D_REF, theta: thd * RAD });
      for (let i = 0; i < 1000; i++) { const V = [(rnd() - 0.5) * 14, (rnd() - 0.5) * 14, (rnd() - 0.5) * 14]; if (T.singular(V) || 1 - (T.k[1] * V[1] + T.k[2] * V[2]) < 0.15) { skipped++; continue; }
        const B = T.inv(T.fwd(V)); worst = Math.max(worst, Math.hypot(B[0] - V[0], B[1] - V[1], B[2] - V[2]) / (1 + Math.hypot(...V))); n++; } }
    ok(`(b) T^-1(T(X)) = X: worst ${worst.toExponential(2)} over ${n} points (p in {+-0.5, +-1, 2} / D_ref, theta in {0, 12, 25, 60, 90}; ${skipped} near the singular plane skipped)`, worst <= 1e-9 && n > 9000, worst); }

  // (c) equivalence with Cam 6
  for (const yaw of [0, 30]) { const T6 = { p: 1 / DT, theta: PHI * RAD }, cc = comp(orthoV(yaw), T6), ref = E.makeCam(S, P, persp(yaw), PW, PH); let w = 0, wg = 0, n = 0;
    for (const [x, y, h] of randPts(2000, 45)) { w = Math.max(w, pmax(cc.p(x, y, h), ref.p(x, y, h))); n++; }
    if (yaw === 0) { const g = GOLDEN.lams['1']; for (let i = 0; i < GOLDEN.points.length; i++) { const [xr, gr, h] = GOLDEN.points[i], [x, y, hh] = toWorld(xr, gr, h), q = cc.p(x, y, hh), e = g.uvz[i]; wg = Math.max(wg, Math.hypot(q[0] - e[0], q[1] - e[1])); } }
    ok(`(c) T(sigma 1, theta = phi) + ortho pitch ${PHI} = Cam 6 pinhole at yaw ${yaw}: ${n} random points worst ${w.toExponential(2)} px` + (yaw === 0 ? `; the 100 points of golden_tlam.json (lambda 1) worst ${wg.toExponential(2)} px` : ''), w <= 1e-6 && wg <= 1e-6, [w, wg]); }

  // (d) cancellation
  for (const yaw of [0, 30]) { const cc = comp(persp(yaw), { p: -1 / DT, theta: PHI * RAD }), ref = E.makeCam(S, P, orthoV(yaw), PW, PH); let w = 0, n = 0;
    for (const [x, y, h] of randPts(2000, 45)) { w = Math.max(w, pmax(cc.p(x, y, h), ref.p(x, y, h))); n++; }
    ok(`(d) Cam 6 + T(-1 / D, theta = phi) = the ortho camera of pitch ${PHI}, same scale and pivot, yaw ${yaw}: worst ${w.toExponential(2)} px (${n} points; reference = makeCam's ortho branch)`, w <= 1e-6, w); }

  // (e) vanishing points
  { const okF = Math.abs(X.fugas(0, PHI * RAD) - 1) < 1e-12 && Math.abs(X.fugas(PHI * RAD, PHI * RAD) - 2) < 1e-12 && Math.abs(X.thetaFor(1.5, PHI * RAD) - Math.atan(0.5 * Math.tan(PHI * RAD))) < 1e-12 && Math.abs(X.fugas(X.thetaFor(1.7, PHI * RAD), PHI * RAD) - 1.7) < 1e-12;
    ok(`(e) fugas(0, phi) = 1, fugas(phi, phi) = 2, thetaFor is its inverse (theta for 1.5 fugas under pitch ${PHI}: ${(X.thetaFor(1.5, PHI * RAD) / RAD).toFixed(3)} deg)`, okF);
    const phi = PHI * RAD, tp = Math.tan(phi); let worst = 0; const rows = [];
    for (const thd of [0, 6, 12, 25, 40, 60]) { const cc = comp(orthoV(0), { p: 1 / DT, theta: thd * RAD }), sl = (a, b) => (b[0] - a[0]) / (b[1] - a[1]);
      const dep = sl(cc.p(PIV[0] + 1, PIV[1], PIV[2]), cc.p(PIV[0] + 1, PIV[1] - 40, PIV[2])), ver = sl(cc.p(PIV[0] + 1, PIV[1], PIV[2]), cc.p(PIV[0] + 1, PIV[1], PIV[2] + 3));   // dx / dy of a depth line and of a vertical at lateral 1
      const meas = 1 + Math.abs(ver / dep) / (tp * tp), want = X.fugas(thd * RAD, phi); rows.push([thd, +meas.toFixed(4), +want.toFixed(4)]); worst = Math.max(worst, Math.abs(meas - want) / want); }
    ok(`(e) the convergence of the verticals against the depth lines read from the image = 1 + tan(theta) / tan(phi) (theta, measured, formula): ${JSON.stringify(rows)}`, worst < 1e-6, worst);
    const flat = comp(orthoV(0), { p: 1 / DT, theta: 0 }); let wv = 0; for (const [x, y] of [[PIV[0] + 5, PIV[1] - 30], [PIV[0] - 20, PIV[1] + 10]]) wv = Math.max(wv, Math.abs(flat.p(x, y, PIV[2])[0] - flat.p(x, y, PIV[2] + 9)[0]));
    ok(`(e) theta = 0 keeps the verticals vertical (1 vanishing point): worst x shift ${wv.toExponential(1)} px`, wv < 1e-9, wv);
    const tilt = comp(orthoV(0), { p: 1 / DT, theta: phi }), a = tilt.p(PIV[0] + 20, PIV[1], PIV[2]), b = tilt.p(PIV[0] + 20, PIV[1], PIV[2] + 6);
    ok(`(e) theta = phi makes the verticals converge (x shift ${(b[0] - a[0]).toFixed(3)} px over 6 heights at lateral 20)`, Math.abs(b[0] - a[0]) > 0.1); }

  // (f) the singular plane and the inverse of the composed camera
  { const T = X.make({ p: 1, theta: 0 }), V = [2, 3, 1], before = T.stats.sing, Q = T.fwd(V);   // k.X = 3 > 1: beyond the plane
    ok(`(f) beyond the singular plane (k.X = 3): singular() true, the point is COUNTED (${T.stats.sing - before}) and keeps its side (u' ${Q[1].toFixed(2)} > 0), finite`, T.singular(V) && T.stats.sing === before + 1 && Q[1] > 0 && Number.isFinite(Q[0]) && Q[0] > 0); }
  { let w = 0, n = 0; const views = [[orthoV(0), PHI * RAD, 0.5], [orthoV(30), PHI * RAD, 1], [orthoV(0), 0, 1], [persp(0), PHI * RAD, 1], [persp(30), 30 * RAD, -1]];
    for (const [v, th, sg] of views) for (const base of ['identity', 'cavalier']) { const cc = comp(v, { p: sg / DT, theta: th, base });
      for (const hh of [PIV[2] - 3, PIV[2], PIV[2] + 6]) for (const [x, y] of [[PIV[0] + 10, PIV[1] - 12], [PIV[0] - 18, PIV[1] + 7], [PIV[0] + 1, PIV[1] - 25]]) { const q = cc.p(x, y, hh), g = cc.unp(q[0], q[1], hh); w = Math.max(w, Math.hypot(g[0] - x, g[1] - y)); n++; } }
    ok(`(f) unp(p(x, y, h)) = (x, y) with T on (ortho and Cam 6, yaw 0 / 30, identity and cavalier, sigma +-): worst ${w.toExponential(2)} tile (${n} points)`, w <= 0.01 && n === 90, w); }

  // (g) EXPORT of the maqueta vertices
  if (extra && extra.maq) { const { M, model } = extra.maq; let worst = 0, n = 0; const rooms = ['X3', 'Y10', 'h24'].map((nm) => model.rooms.find((r) => r.name === nm)); const info = [];
    for (const r of rooms) { const hero = r.hero, ref = [hero.x, hero.y, hero.feet], D = DT, xv = { p: 1 / D, theta: PHI * RAD, ref, base: 'cavalier', D };
      const view = { kind: 'persp', yaw: 0, pitch: PHI, zoom: 1, fitSc: K, persH: PH, focus: ref, panX: 0, panY: 0 }, stub = M.stub(model);
      const cc = E.makeCam(stub, P, Object.assign({}, view, { proj: X.cam, xf: xv }), PW, PH), inner = E.makeCam(stub, P, view, PW, PH), pl = X.pipeline(xv, 0, PHI, inner.D);
      // an independent pinhole of the inner camera, from the formulas of the header of makePersp (a, v, n around the pivot; D / (D - n))
      const sp = Math.sin(PHI * RAD), cpp = Math.cos(PHI * RAD), pin = (Q) => { const a = Q[0] - ref[0], u = Q[1] - ref[1], hp = Q[2] - ref[2], v = u * sp - hp * cpp, nn = u * cpp + hp * sp, k = inner.D / Math.max(inner.D - nn, 0.05 * inner.D); return [a * k * inner.sc + PW / 2, v * k * inner.sc + PH / 2]; };
      let cnt = 0; const st = M.paint(model, cc, { w: PW, h: PH }, (pts) => { for (const [x, y, z] of pts) { const A = pin(pl.toP(x, y, z)), B = cc.p(x, y, z); worst = Math.max(worst, pmax(A, B)); n++; } cnt++; });
      info.push(`${r.name}: ${cnt} polygons, ${st && st.culled !== undefined ? st.culled + ' culled' : ''}`); }
    ok(`(g) EXPORT: the vertices of the polygons M.paint emits in X3 / Y10 / h24 (cavalier normalizer, sigma 1, theta = phi) through E.xf.pipeline alone and an independent pinhole land where the composed camera puts them: worst ${worst.toExponential(2)} px over ${n} vertices (${info.join('; ')})`, worst <= 1e-6 && n > 1000, worst); }

  // (h) the maqueta normalizer
  { const cc = comp(persp(0), { p: 0, theta: PHI * RAD, base: 'cavalier' }), e = 1e-3, o = cc.p(PIV[0], PIV[1], PIV[2]), dx = cc.p(PIV[0] + e, PIV[1], PIV[2]), dy = cc.p(PIV[0], PIV[1] + e, PIV[2]), dh = cc.p(PIV[0], PIV[1], PIV[2] + e);
    const width = (dx[0] - o[0]) / e, row = Math.abs(dy[1] - o[1]) / e, hei = Math.abs(dh[1] - o[1]) / e, r1 = row / width, r2 = hei / width, s71 = Math.sin(71 * RAD);
    ok(`(h) cavalier normalizer, T off, Cam 6: row / width = ${r1.toFixed(4)} (sin 71 = ${s71.toFixed(4)}), height / width = ${r2.toFixed(4)}`, Math.abs(r1 / s71 - 1) <= 1e-3 && Math.abs(r2 - 1) <= 1e-3, [r1, r2]);
    const N = X.norm('cavalier', PHI, DT), NL = X.norm('cavalierLocal', PHI, DT);
    ok(`(h) cavalier at phi = ${PHI}: floor x${N.us.toFixed(3)}, height x${N.hs.toFixed(3)} (go: 2.238 and 1.103); cavalierLocal: slope ${NL.us} at j <= 0, fn(0) = 0, fn increasing and bounded by D / cos phi`, Math.abs(N.us - 2.238) < 2e-3 && Math.abs(N.hs - 1.103) < 1e-3 && NL.fn(0) === 0 && NL.fn(5) < NL.fn(50) && NL.fn(1e6) < DT / Math.cos(PHI * RAD) + 1e-6 && Math.abs(NL.fn(-3) + 3 * NL.us) < 1e-12 && Math.abs(NL.inv(NL.fn(17)) - 17) < 1e-9);
    const id = X.norm('identity', PHI, DT); ok('(h) the identity normalizer changes nothing', id.us === 1 && id.hs === 1 && id.fn(7.5) === 7.5); }
  return out;
}

(async () => {
  global.window = global; const ctxLoad = () => { for (const f of MODS) vm.runInThisContext(fs.readFileSync(path.join(ROOT, `src/${f}.js`), 'utf8'), { filename: `src/${f}.js` }); };
  ctxLoad(); const E = window.EVO, MQ = E.s5.maqueta, M = E.s3.maqueta;
  const pack = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/proto_maqueta_5f.json'), 'utf8')), etq = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/proto_maqueta_5f_etiquetas.json'), 'utf8'));
  const d = await MQ.load(pack), et = await MQ.capas.loadLabels(etq, d), model = M.prepare(d, et);
  const extra = { maq: { M, model } };
  const base = runChecks(E, extra);
  // the data of the maqueta is untouched
  { const bad = []; for (const [f, h] of Object.entries(PINNED)) { const p = path.join(ROOT, f); if (!fs.existsSync(p)) continue; if (sha(fs.readFileSync(p)) !== h) bad.push(f); }
    let git = 'n/a'; try { const o = cp.execSync('git diff --name-only origin/main -- data/proto_maqueta_5f.json data/proto_maqueta_5f_etiquetas.json src/s5 src/s3/maqueta.js', { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); git = o ? o : 'none'; } catch (e) { /* no origin/main */ }
    base.push({ name: `(h) the data of the maqueta and the Stage 5 modules = the pinned sha256 (${Object.keys(PINNED).length} files, ${bad.length} differ); git diff against origin/main: ${git}`, ok: bad.length === 0 && (git === 'n/a' || git === 'none' || git === 'src/s3/maqueta.js' || git.split('\n').every((l) => l === 'src/s3/maqueta.js')) }); }
  let fail = 0; for (const r of base) { console.log((r.ok ? 'PASS ' : 'FAIL ') + r.name + (r.ok ? '' : ' ' + JSON.stringify(r.extra))); if (!r.ok) fail++; }
  const MUT = [['the sign of k inverted', 'signK'], ['T applied AFTER the camera', 'afterCam'], ['the inverse with +k', 'invPlus'], ['the height without 1 / cos(phi) in the normalizer', 'noHeight'], ['the tilt ignored (theta always 0)', 'noTilt'], ['the singular plane without discard', 'noSing']];
  let mutFail = 0;
  for (const [name, hook] of MUT) { E.xf.hooks[hook] = true; let res; try { res = runChecks(E, extra); } catch (e) { res = [{ name: 'throws ' + e.message, ok: false }]; } delete E.xf.hooks[hook];
    const red = res.filter((r) => !r.ok); if (red.length) console.log(`PASS mutation "${name}": ${red.length} check(s) red (${red[0].name.slice(0, 70)}...)`); else { console.log(`FAIL mutation "${name}": nothing turned red`); mutFail++; } }
  console.log(`\n${base.filter((r) => r.ok).length} checks passed, ${fail} failed; mutations: ${MUT.length - mutFail} of ${MUT.length} caught`);
  process.exit(fail || mutFail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
