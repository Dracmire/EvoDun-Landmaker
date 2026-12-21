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
   (j) THE GROUP PROPERTY (go stage3_ajuste_T_por_sala): T_k2(T_k1(X)) = T_(k1 + k2)(X) and T_-k o T_k = identity (<= 1e-12, 5000 points, k a vector); adding sigma and theta separately is not the sum;
   (k) `xf.eff` (the EFFECTIVE sigma, theta of a room): the composed camera over Cam 6 subtracts the camera's own k (E.xf.camK / E.xf.sub) and reads as ortho(pitch) o T_k_eff (<= 1e-9 px, the 7 declared rooms + 5 known cases); over an orthographic camera (k = 0) too;
   (l) the table the two maqueta examples declare (src/modes.js, xfByRoom; the selector is `e.maqLam && e.xfByRoom` and the two ids are asserted by name; (l2) the maqLam examples without it declare neither xfByRoom nor lambdaByRoom) = docs/.../fugas/resultados/ajuste_T_por_sala.json (20 rooms: 7 'toma', 13 'rol' = the per-component median of the role).
   MUTATIONS of the eff path (must turn (k) red): the camera k added with the opposite sign; sigma and theta subtracted separately instead of as vectors; eff ignored (a plain T over Cam 6). The fourth named mutation (the judge pitch instead of the cell pitch in the fugas reading) lives in tools/fugas/test_ajuste_T.py.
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

  // (j) THE GROUP PROPERTY (go stage3_ajuste_T_por_sala): T_k2(T_k1(X)) = T_(k1 + k2)(X) and T_-k = T_k^-1, k a VECTOR (k_u, k_h); the sum of the strengths and the tilts separately is NOT this
  { let w = 0, wi = 0, n = 0, wsep = 0; const D = X.D_REF;
    for (let i = 0; i < 5000; i++) { const s1 = (rnd() - 0.5) * 1.6, s2 = (rnd() - 0.5) * 1.6, t1 = rnd() * 90 * RAD, t2 = rnd() * 90 * RAD, V = [(rnd() - 0.5) * 40, (rnd() - 0.5) * 40, (rnd() - 0.5) * 20];
      const k1 = [s1 / D * Math.cos(t1), s1 / D * Math.sin(t1)], k2 = [s2 / D * Math.cos(t2), s2 / D * Math.sin(t2)], ks = [k1[0] + k2[0], k1[1] + k2[1]];
      const mk = (k) => X.make({ p: Math.hypot(k[0], k[1]), theta: Math.atan2(k[1], k[0]) }), T1 = mk(k1), T2 = mk(k2), Ts = mk(ks);
      const d1 = 1 - (k1[0] * V[1] + k1[1] * V[2]); if (d1 < 0.25) continue; const Y = T1.fwd(V), d2 = 1 - (k2[0] * Y[1] + k2[1] * Y[2]), ds = 1 - (ks[0] * V[1] + ks[1] * V[2]); if (d2 < 0.25 || ds < 0.25) continue;
      const A = T2.fwd(Y), B = Ts.fwd(V), sc = 1 + Math.hypot(...V); w = Math.max(w, Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]) / sc);
      const Ti = mk([-k2[0], -k2[1]]), C = Ti.fwd(A); wi = Math.max(wi, Math.hypot(C[0] - Y[0], C[1] - Y[1], C[2] - Y[2]) / sc);                                        // T_-k2 o T_k2 = identity
      const ps = X.make({ p: Math.hypot(k1[0], k1[1]) + Math.hypot(k2[0], k2[1]), theta: t1 + t2 }), Q = ps.fwd(V); wsep = Math.max(wsep, Math.hypot(Q[0] - B[0], Q[1] - B[1], Q[2] - B[2]) / sc); n++; }
    ok(`(j) group property T_k2(T_k1(X)) = T_(k1 + k2)(X): worst ${w.toExponential(2)} over ${n} points (k a vector); T_-k o T_k = identity: ${wi.toExponential(2)}; adding sigma and theta separately differs by up to ${wsep.toExponential(1)} (it is NOT the sum)`, w <= 1e-12 && wi <= 1e-12 && wsep > 1e-3 && n > 3500, [w, wi, wsep, n]); }

  // (k) xf.eff: the viewer subtracts the camera's own k. With `eff` = (sigma_eff, theta_eff) the composed camera over Cam 6 (the pinhole) must read as ortho(pitch) o T_k_eff (<= 1e-9 px), and over an orthographic camera of the same pitch (k_cam = 0) too
  { const cases = (extra && extra.effCases) || [[1, 25], [0.8, 12], [1.3, 25], [1, 0], [0.5, 40], [1.5, 60], [2, 30]]; let wP = 0, wO = 0, wI = 0, n = 0;
    for (const [sg, th] of cases) { const e = { p: sg / DT, theta: th * RAD }, ref = comp(orthoV(0), e), ov = persp(0), v6 = Object.assign({}, ov, { proj: X.cam, xf: { ref: PIV, base: 'identity', D: DT, p: e.p, theta: e.theta, eff: e } }), c6e = E.makeCam(S, P, v6, PW, PH),
        vo = Object.assign(orthoV(0), { proj: X.cam, xf: { ref: PIV, base: 'identity', D: DT, p: e.p, theta: e.theta, eff: e } }), coe = E.makeCam(S, P, vo, PW, PH);
      for (const [x, y, h] of randPts(300, 30)) { const a = ref.p(x, y, h); if (Math.abs(1 - (e.p * (Math.cos(e.theta) * (PIV[1] - y) + Math.sin(e.theta) * (h - PIV[2])))) < 0.25) continue; wP = Math.max(wP, pmax(a, c6e.p(x, y, h))); wO = Math.max(wO, pmax(a, coe.p(x, y, h))); n++; }
      wI = Math.max(wI, Math.abs(c6e.xf.p - Math.hypot(e.p * Math.cos(e.theta) - Math.cos(PHI * RAD) / c6e.inner.D, e.p * Math.sin(e.theta) - Math.sin(PHI * RAD) / c6e.inner.D))); }
    ok(`(k) xf.eff over Cam 6 (the camera's k6 subtracted) = ortho(${PHI}) o T_k_eff: ${n} points x ${cases.length} cases worst ${wP.toExponential(2)} px; over an orthographic camera of pitch ${PHI} (k_cam = 0): ${wO.toExponential(2)} px; the applied |k| = |k_eff - k6|: ${wI.toExponential(1)}`, wP <= 1e-9 && wO <= 1e-9 && wI <= 1e-12 && n > 1500, [wP, wO, wI, n]);
    const k6 = X.camK(c6, PHI), o6 = X.camK(E.makeCam(S, P, orthoV(0), PW, PH), PHI); ok(`(k) k of the cameras: Cam 6 = (cos ${PHI}, sin ${PHI}) / D (${k6[0].toExponential(4)}, ${k6[1].toExponential(4)}; sigma ${(Math.hypot(...k6) * DT).toFixed(6)} of D_REF x tilesPerH), an orthographic camera = 0`, Math.abs(Math.hypot(...k6) * DT - 1) < 1e-6 && o6[0] === 0 && o6[1] === 0, [k6, o6]); }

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
  const JSONP = path.join(ROOT, 'docs/crystallizers/03-stage/research/metodologia/fugas/resultados/ajuste_T_por_sala.json'), EFFJ = JSON.parse(fs.readFileSync(JSONP, 'utf8')).rooms;
  const extra = { maq: { M, model }, effCases: ['0', '3', '5', '10', '11', '16', '24'].map((k) => [EFFJ[k].sigma, EFFJ[k].theta]).concat([[1, 25], [0.8, 12], [1.3, 25], [1, 0], [0.5, 40]]) };
  const base = runChecks(E, extra);
  // the data of the maqueta is untouched
  { const bad = []; for (const [f, h] of Object.entries(PINNED)) { const p = path.join(ROOT, f); if (!fs.existsSync(p)) continue; if (sha(fs.readFileSync(p)) !== h) bad.push(f); }
    let git = 'n/a'; try { const o = cp.execSync('git diff --name-only origin/main -- data/proto_maqueta_5f.json data/proto_maqueta_5f_etiquetas.json src/s5 src/s3/maqueta.js', { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); git = o ? o : 'none'; } catch (e) { /* no origin/main */ }
    base.push({ name: `(h) the data of the maqueta and the Stage 5 modules = the pinned sha256 (${Object.keys(PINNED).length} files, ${bad.length} differ); git diff against origin/main: ${git}`, ok: bad.length === 0 && (git === 'n/a' || git === 'none' || git === 'src/s3/maqueta.js' || git.split('\n').every((l) => l === 'src/s3/maqueta.js')) }); }
  // (l) the table the two maqueta examples declare (src/modes.js xfByRoom) = the JSON of the fit (tools/fugas/declare_eff.py): 20 rooms, the 7 with a DQ3 shot 'toma', the other 13 the per-component median of their role 'rol'
  // SELECTOR (expectation change announced in PR #197): (l) walks only the examples that DECLARE xfByRoom (the two maqueta 5F ones); the number expected (20 rooms, 7 'toma') is unchanged. The set is asserted by name, so an example that loses xfByRoom does not just drop out of the loop: (l) turns red.
  const L_WITH = ['maqueta_5f_lectura', 'nivel_5f_alturas'], L_WITHOUT = ['y10_vista_remake', 'replica_ot2_12', 'replica_y10'];
  const lChecks = (mutate) => { const out = [], lm = fs.readFileSync(path.join(ROOT, 'src/modes.js'), 'utf8'), ctx = { console }; ctx.window = ctx; vm.createContext(ctx); vm.runInContext(lm, ctx); const all = ctx.EVO.modes.byId('stage').examples; if (mutate) mutate(all);
    const med = (a) => { const b = a.slice().sort((x, y) => x - y), n = b.length; return n % 2 ? b[(n - 1) / 2] : (b[n / 2 - 1] + b[n / 2]) / 2; };
    const names = { 0: 'X', 3: 'X', 4: 'X', 5: 'X', 6: 'X', 9: 'X', 10: 'Y', 11: 'Y', 12: 'Y', 13: 'Y', 14: 'Y', 15: 'Y', 16: 'Y', 17: 'h', 18: 'h', 19: 'h', 20: 'h', 23: 'h', 24: 'h', 25: 'h' };
    const exs = all.filter((e) => e.maqLam && e.xfByRoom), got = exs.map((e) => e.id);
    out.push({ name: `(l) the examples that declare xfByRoom are exactly ${L_WITH.join(' and ')} (got: ${got.join(', ') || 'none'})`, ok: got.length === L_WITH.length && L_WITH.every((id) => got.includes(id)) });
    for (const ex of exs) { const t = ex.xfByRoom || {}, ids = Object.keys(names); let same = ids.every((k) => t[k] && t[k].eff && Math.abs(t[k].eff.sigma - EFFJ[k].sigma) <= 1e-9 && Math.abs(t[k].eff.theta - EFFJ[k].theta) <= 1e-9 && t[k].origen === EFFJ[k].origen);
      const toma = ids.filter((k) => EFFJ[k].origen === 'toma'), rolOk = ids.filter((k) => EFFJ[k].origen === 'rol').every((k) => { const f = toma.filter((q) => names[q] === names[k]); return f.length && Math.abs(med(f.map((q) => EFFJ[q].sigma)) - EFFJ[k].sigma) < 1e-2 && Math.abs(med(f.map((q) => EFFJ[q].theta)) - EFFJ[k].theta) < 1e-2; });
      out.push({ name: `(l) ${ex.id}: xfByRoom declares the ${ids.length} rooms exactly as ajuste_T_por_sala.json (${toma.length} 'toma', ${ids.length - toma.length} 'rol' = the per-component median of the role among the fitted); T stays OFF by default (the table is read only with the checkbox ON)`, ok: same && rolOk && toma.length === 7 && Object.keys(t).length === 20 && ex.xfBase === 'cavalier' }); }
    // (l2) the maqLam examples WITHOUT xfByRoom declare neither xfByRoom nor lambdaByRoom, not even half of it
    const without = all.filter((e) => e.maqLam && !e.xfByRoom), wid = without.map((e) => e.id);
    out.push({ name: `(l2) the maqLam examples without xfByRoom are exactly ${L_WITHOUT.join(', ')} (got: ${wid.join(', ') || 'none'})`, ok: wid.length === L_WITHOUT.length && L_WITHOUT.every((id) => wid.includes(id)) });
    for (const ex of without) out.push({ name: `(l2) ${ex.id}: no xfByRoom and no lambdaByRoom (neither whole nor half)`, ok: !('xfByRoom' in ex) && !('lambdaByRoom' in ex) });
    return out; };
  for (const r of lChecks(null)) base.push(r);
  let fail = 0; for (const r of base) { console.log((r.ok ? 'PASS ' : 'FAIL ') + r.name + (r.ok ? '' : ' ' + JSON.stringify(r.extra))); if (!r.ok) fail++; }
  const MUT = [['the sign of k inverted', 'signK'], ['T applied AFTER the camera', 'afterCam'], ['the inverse with +k', 'invPlus'], ['the height without 1 / cos(phi) in the normalizer', 'noHeight'], ['the tilt ignored (theta always 0)', 'noTilt'], ['the singular plane without discard', 'noSing'], ['eff: the camera k subtracted with the opposite sign', 'effAddCam'], ['eff: sigma and theta subtracted separately instead of as vectors', 'effSeparate'], ['eff ignored (taken as a plain T over Cam 6)', 'effIgnore']];
  let mutFail = 0;
  for (const [name, hook] of MUT) { E.xf.hooks[hook] = true; let res; try { res = runChecks(E, extra); } catch (e) { res = [{ name: 'throws ' + e.message, ok: false }]; } delete E.xf.hooks[hook];
    const red = res.filter((r) => !r.ok); if (red.length) console.log(`PASS mutation "${name}": ${red.length} check(s) red (${red[0].name.slice(0, 70)}...)`); else { console.log(`FAIL mutation "${name}": nothing turned red`); mutFail++; } }
  // named mutation of (l): maqueta_5f_lectura loses its xfByRoom -> (l) must turn red
  { const name = 'maqueta_5f_lectura loses xfByRoom', res = lChecks((all) => { delete all.find((e) => e.id === 'maqueta_5f_lectura').xfByRoom; }), red = res.filter((r) => !r.ok && r.name.startsWith('(l)')), M2 = [name]; MUT.push(M2);
    if (red.length) console.log(`PASS mutation "${name}": ${red.length} check(s) red (${red[0].name.slice(0, 70)}...)`); else { console.log(`FAIL mutation "${name}": nothing turned red`); mutFail++; } }
  console.log(`\n${base.filter((r) => r.ok).length} checks passed, ${fail} failed; mutations: ${MUT.length - mutFail} of ${MUT.length} caught`);
  process.exit(fail || mutFail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
