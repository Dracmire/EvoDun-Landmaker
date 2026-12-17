/* COORDINATE TRANSFORM T (`E.xf`; go stage3_transformacion_T, [R] 2026-12-15, approved by [U]). A NEUTRAL, PURE module (no DOM, no state): the transformation that takes the data of a base A to a new set of coordinates P that includes perspective,
       A  ->  N_A (normalizer of the base)  ->  T(theta, p, n, lens)  ->  P (x', y', z', w), the depth w kept
   and the cameras that draw P (the N cameras of the viewer are unchanged: they get P through the projection factory of the view).
   THE MATHEMATICS (frame of the focus F = the pivot, the hero): a = lateral, u = ground distance TOWARD the camera, h = height above the focus; k = p * (0, cos theta, sin theta) (p = strength in 1 / length, theta = tilt of the convergence axis);
       T(X) = X / (1 - k.X)          T^-1(X') = X' / (1 + k.X')         a 3D HOMOGRAPHY (one 4x4 matrix): it keeps lines and planes, p = 0 is the identity, T(-k) is the inverse of T(k).
   Lines converge to a vanishing point iff k.e != 0 for their direction e: theta = 0 -> only the depth lines (1 vanishing point, the verticals stay vertical); theta > 0 -> the verticals converge too. Under a camera of pitch phi:  vanishing points = 1 + tan(theta) / tan(phi).
   T acts on the DATA (positions, heights, sizes arrive in P) and then any camera draws it: `E.xf.cam` is the projection factory of a view (`view.proj` = E.xf.cam, `view.xf` = the parameters): p(X) = innerCam.p(T(N_A(X))), with the exact inverse unp, depth, nrm (facing by the
   orientation of the projected face), panFor, ry, sc, fit, base, D, pivot of the inner camera. With p = 0 and no normalizer the composed camera is the inner one (the viewer only builds it when the checkbox is ON).
   THE SINGULAR PLANE k.X = 1 (the points that reach it are at infinity): the denominator is clamped to `margin` (0.05) so the camera stays finite and the points are COUNTED (`stats.sing`); the painter's own cull (CULL_Z of E.s3.maqueta, on `depth`) removes them.
   THE NORMALIZER of the base (N_A): `identity` (the data is 3D already: every DAC3 example) and `cavalier` (ONLY the maqueta: it is drawn with the planimetric / cavalier reading of Stage 5, row = sin 71 deg per cell, height 1:1 with the width; for a camera of pitch
   phi to keep those proportions at the pivot: u *= sin 71 / sin phi, h /= cos phi; phi = 25: floor x2.238, height x1.103); the data is not touched, it is applied on the fly to the vertices. `cavalierLocal` (look only, not the default) stretches the floor with the distance:
   u(j) = (D / cos phi) (1 - exp(-k cos phi j / D)), k = 2.238 (linear with slope k behind the pivot, j < 0).
   THE WORLD BEND B (go stage3_T_bend; `X.bend`, `xv.bend = { c, d0, H }`, OFF by default): an extra map of DATA (like N_A, not a lens, NOT part of the group of T and not subtracted by `X.sub`) applied right after N_A and before T, on the frame (a, u, h') of the focus:
       h'' = h' - (c / H) * max(0, d - d0 H)^2,   d = -u (the distance to the focus toward the background), H = tilesPerH (view units), c without units (the far ground drops c H when d - d0 H = 1 H; c < 0 = it rises), d0 in H;  a and u do not change.
   The hero (u = 0) and the whole near side (u >= 0) are fixed; the curve is C1 at d0 H. Exact inverse h' = h'' + (c / H) max(0, d - d0 H)^2. c = 0 or no bend = the pipeline of before, byte for byte (the map is not even called). Pipeline: A -> N_A -> B -> T -> P (the export toP includes it).
   unp with the bend: the ray in P against the surface h = hh of A is a QUADRATIC in the ray parameter (the linear one of before where d <= d0 H); ROOT RULE: of the roots that lie in their own branch (and in front of the singular plane) the one NEAREST to the unbent linear solution is returned; none valid -> the nearest real root, none -> the unbent solution.
   `lens` is reserved ('rect' only: the fisheye lens is the next go). Reference numbers: docs/crystallizers/03-stage/research/metodologia/fugas (coord_t*.py); `node tools/test_xf.js`. */
(function (E0) {
  const X = E0.xf = {};
  X.D_REF = 19.2374;            // H: the distance of the approved view (heroFrac 0.097): sigma = p * D_REF, so the control is a multiple of "the strength of Cam 6 at the approved distance"
  X.MARGIN = 0.05;              // the denominator 1 - k.X is clamped here (the singular plane)
  X.CAV = { v: 71 * Math.PI / 180, K: 2.238 };
  X.bendInfo = { multi: 0, none: 0 };   // unp calls of the bend with two valid roots / with none (diagnostics, read by the tests)
  X.hooks = {};                 // test-only switches (the named mutations of tools/test_xf.js): signK, invPlus, noTilt, noSing, noHeight, afterCam, and of the bend: bendSignFwd, bendNoInv, bendAfterT, bendD0Ignored, bendH1, bendNear, bendEdge; absent = the shipped behaviour
  X.fugas = (theta, phi) => 1 + Math.tan(theta) / Math.tan(phi);                 // radians in, number of vanishing points out
  X.thetaFor = (fugas, phi) => Math.atan((fugas - 1) * Math.tan(phi));           // the inverse
  X.pFromSigma = (sigma, tilesPerH) => sigma / (X.D_REF * tilesPerH);            // p in 1 / (viewer unit), from sigma (a multiple of 1 / D_REF in H)
  /* THE GROUP PROPERTY (go stage3_ajuste_T_por_sala; tools/test_xf.js (j), tools/fugas/coord_tk.py): T_k2 o T_k1 = T_(k1 + k2) and T_(-k) is the inverse of T_k (a homography of the family T(X) = X / (1 - k.X) is a one-parameter group in the VECTOR k).
     Cam 6 (the pinhole of the view) = ortho(pitch) o T_k6 with k6 = (cos pitch, sin pitch) / D (sigma 1, theta = the pitch at the approved distance); an orthographic camera is k = 0. So a viewer T of vector k under Cam 6 reads EFFECTIVELY as k6 + k (a vector sum, not a sum of sigma and theta).
     What is measured against a judge shot is that effective k (sigma_eff, theta_eff); the view then declares `xf.eff` and the camera subtracts its own k: k = k_eff - k_cam (`X.sub`). */
  X.camK = (inner, pitchDeg) => { if (!inner || !inner.persp) return [0, 0]; const ph = pitchDeg * Math.PI / 180; return [Math.cos(ph) / inner.D, Math.sin(ph) / inner.D]; };    // [k_u, k_h] of the camera's own pinhole (viewer units: D is in tiles)
  X.sub = (eff, inner, pitchDeg) => {    // the k the view applies so that camera + T read as eff = { p, theta (radians) }: returns { p, theta }
    const hk = X.hooks, kc = X.camK(inner, pitchDeg), s = hk.effAddCam ? -1 : 1;
    if (hk.effSeparate) { const pc = Math.hypot(kc[0], kc[1]), tc = Math.atan2(kc[1], kc[0]); return { p: eff.p - pc, theta: eff.theta - tc }; }   // MUTATION: sigma and theta subtracted separately
    const ku = eff.p * Math.cos(eff.theta) - s * kc[0], kh = eff.p * Math.sin(eff.theta) - s * kc[1];
    return { p: Math.hypot(ku, kh), theta: Math.atan2(kh, ku) };
  };

  /* T from { p, theta (radians) }: fwd / inv take [a, u, h] and return a new array; scaleAt = the local size factor 1 / (1 - k.X) (billboards); jac = d T / d X (3 x 3, row major); the counters in `stats` */
  X.make = function (o) {
    const hk = X.hooks, p = o.p, th = hk.noTilt ? 0 : o.theta, margin = X.MARGIN, kx = 0, ky = p * Math.cos(th) * (hk.signK ? -1 : 1), kz = p * Math.sin(th) * (hk.signK ? -1 : 1), stats = { sing: 0, calls: 0 };
    const den = (a, u, h) => { const d = 1 - (kx * a + ky * u + kz * h); if (d < margin) { stats.sing++; return hk.noSing ? (Math.abs(d) < 1e-9 ? margin : d) : margin; } return d; };
    const T = {
      p, theta: th, k: [kx, ky, kz], stats, lens: o.lens || 'rect', identity: p === 0,
      fwd: (V) => { stats.calls++; const d = den(V[0], V[1], V[2]); return [V[0] / d, V[1] / d, V[2] / d]; },
      inv: (V) => { const s = hk.invPlus ? -1 : 1, d = 1 + s * (kx * V[0] + ky * V[1] + kz * V[2]); return [V[0] / d, V[1] / d, V[2] / d]; },
      scaleAt: (V) => 1 / den(V[0], V[1], V[2]),
      singular: (V) => 1 - (kx * V[0] + ky * V[1] + kz * V[2]) < margin,
      jac: (V) => { const d = 1 - (kx * V[0] + ky * V[1] + kz * V[2]), k = [kx, ky, kz], J = []; for (let i = 0; i < 3; i++) { J.push([]); for (let j = 0; j < 3; j++) J[i].push((i === j ? 1 / d : 0) + V[i] * k[j] / (d * d)); } return J; }
    };
    return T;
  };

  /* THE WORLD BEND (see the header): b = { c, d0, H } -> { c, d0, H, fwd, inv, drop } or null (c = 0 or absent: no map at all). fwd / inv take a frame point [a, u, h'] and return a new array. */
  X.bend = function (b) {
    if (!b || !b.c) return null;
    const hk = X.hooks, c = b.c, H = hk.bendH1 ? 1 : b.H, d0 = hk.bendD0Ignored ? 0 : b.d0 * H, cc = c / H;
    const dist = (u) => (hk.bendNear ? Math.abs(u) : hk.bendEdge ? -u + 8 * H : -u);       // the distance to the focus toward the background (MUTATIONS: both sides / measured from a screen edge 8 H in front of the hero)
    const drop = (u) => { const e = dist(u) - d0; return e > 0 ? cc * e * e : 0; };
    return { c, d0, H, cc, drop, dist, fwd: (V) => [V[0], V[1], V[2] - (hk.bendSignFwd ? -1 : 1) * drop(V[1])], inv: (V) => [V[0], V[1], V[2] + drop(V[1])] };
  };

  /* N_A: the normalizer of the base, in the frame of the focus. Returns { us, hs, fn }: u' = fn(u), h' = h * hs (fn is the identity for `identity`, linear for `cavalier`, the exponential for `cavalierLocal`). phiDeg = the pitch of the camera; D = the distance in view units. */
  X.norm = function (base, phiDeg, D) {
    const phi = phiDeg * Math.PI / 180, sp = Math.sin(phi), cp = Math.cos(phi);
    if (base === 'cavalier' || base === 'cavalierLocal') {
      const hs = X.hooks.noHeight ? 1 : 1 / cp;
      if (base === 'cavalier') { const us = Math.sin(X.CAV.v) / sp; return { base, us, hs, fn: (u) => u * us, inv: (u) => u / us }; }
      const k = X.CAV.K, A = D / cp, f = (j) => (j >= 0 ? A * (1 - Math.exp(-k * cp * j / D)) : k * j), g = (v) => (v >= 0 ? -D / (k * cp) * Math.log(1 - v / A) : v / k);
      return { base, us: k, hs, fn: f, inv: g };
    }
    return { base: 'identity', us: 1, hs: 1, fn: (u) => u, inv: (u) => u };
  };

  /* THE PIPELINE ALONE (no camera): A -> N_A -> T -> P for the view parameters `xv` = { p, theta, ref: [x, y, hF], base, D, lens, bend: { c, d0, H } | undefined } and the yaw / pitch of the camera (degrees; the yaw fixes the "toward the camera" axis, the pitch the cavalier proportions).
     Returns { T, N, B, toP, toFrame (with the bend), toFrame0 (N_A only), fromFrame }: toP(x, y, h) -> [x', y', z'] in world axes (the EXPORT: the data in P, any camera draws it). */
  X.pipeline = function (xv, yawDeg, pitchDeg, D) {
    const T = X.make({ p: xv.p, theta: xv.theta, lens: xv.lens }), yaw = (yawDeg || 0) * Math.PI / 180, cy = Math.cos(yaw), sy = Math.sin(yaw), [X0, Y0, hF] = xv.ref, N = X.norm(xv.base || 'identity', pitchDeg || 0, xv.D || D || 80), B = X.bend(xv.bend), after = B && X.hooks.bendAfterT;
    const toFrame0 = (x, y, hh) => { const Xr = x - X0, Yr = y - Y0; return [cy * Xr - sy * Yr, N.fn(sy * Xr + cy * Yr), (hh - hF) * N.hs]; };       // A -> N_A, in the frame of the focus
    const toFrame = B && !after ? (x, y, hh) => B.fwd(toFrame0(x, y, hh)) : toFrame0;                                                                   // ... -> B (the world bend), when there is one
    const fromFrame = (V) => [X0 + cy * V[0] + sy * V[1], Y0 - sy * V[0] + cy * V[1], hF + V[2]];                                                      // a frame point (normalized, bent, then T) back to world axes (heights as they are)
    return { T, N, B, toFrame, toFrame0, fromFrame, cy, sy, X0, Y0, hF, toP: after ? (x, y, hh) => fromFrame(B.fwd(T.fwd(toFrame0(x, y, hh)))) : (x, y, hh) => fromFrame(T.fwd(toFrame(x, y, hh))) };      // A -> P
  };

  /* THE COMPOSED CAMERA (projection factory): the view carries `proj: E.xf.cam` and `xf: { p, theta, ref, base, D, lens }`. The inner camera is makeCam of the SAME view without proj / xf (same pivot, scale, fit, pan, zScale, vScale). */
  X.cam = function (S, P, view, w, h) {
    let xv = view.xf;
    const base0 = Object.assign({}, view, { proj: undefined, xf: undefined }), inner = E0.makeCam(S, P, base0, w, h);
    if (xv.eff && !X.hooks.effIgnore) xv = Object.assign({}, xv, X.sub(xv.eff, inner, view.pitch));    // `eff` = the EFFECTIVE (sigma, theta) of the scene (p in viewer units, theta in radians): the camera's own k is subtracted
    const pl = X.pipeline(xv, view.yaw, view.pitch, inner.D), { T, N, B, toFrame, toFrame0, fromFrame, toP, cy, sy, X0, Y0, hF } = pl;
    const after = X.hooks.afterCam, ox = w / 2, oy = h / 2, sc = inner.sc;
    const proj = (x, y, hh) => {
      if (after) { const q = inner.p(...fromFrame(toFrame(x, y, hh))), V = T.fwd([(q[0] - ox) / sc, 0, -(q[1] - oy) / sc]); return [ox + V[0] * sc, oy - V[2] * sc]; }   // MUTATION: T after the camera
      const Q = toP(x, y, hh); return inner.p(Q[0], Q[1], Q[2]);
    };
    /* THE BEND ROOT: Q(s) = Q1 + s (Q2 - Q1) is the ray in P (frame of the focus); V = T^-1(Q) = Q / D, D = 1 + k.Q (linear in s). The surface of A is V_h = hn - cc max(0, d - d0 H)^2 with d = -V_u; multiplied by D^2 beyond d0 H it is
       Q_h D - hn D^2 + cc g^2 = 0,  g = -Q_u - d0 H D  (QUADRATIC in s, branch g > 0); where g <= 0 it is Q_h = hn D (the linear equation of before). Every root that lies in its own branch with D > 0 is a candidate.
       RULE: the one NEAREST (in the ray parameter) to s0, the unbent solution, wins; no valid root -> the nearest real root of the quadratic; none -> s0. Returns { all: [s...] (distinct, valid), pick }; `X.bendInfo` counts the calls with two valid roots / with none. */
    const bendRoot = (Q1, Q2, hn, s0) => {
      const k = T.k, ky = k[1], kz = k[2], dQ = [Q2[0] - Q1[0], Q2[1] - Q1[1], Q2[2] - Q1[2]], cc = B.cc, d0 = B.d0, a0 = Q1[2], a1 = dQ[2], b0 = 1 + ky * Q1[1] + kz * Q1[2], b1 = ky * dQ[1] + kz * dQ[2], g0 = -Q1[1] - d0 * b0, g1 = -dQ[1] - d0 * b1, eps = 1e-9;
      const cand = [], add = (s) => { if (!cand.some((t) => Math.abs(t - s) <= 1e-9 * (1 + Math.abs(s)))) cand.push(s); };
      const lin = [a1 - hn * b1, a0 - hn * b0];                                                  // (a1 - hn b1) s + (a0 - hn b0) = 0, branch g <= 0
      if (Math.abs(lin[0]) > 1e-14) { const s = -lin[1] / lin[0]; if (b0 + b1 * s > 0 && g0 + g1 * s <= eps) add(s); }
      const A = a1 * b1 - hn * b1 * b1 + cc * g1 * g1, Bq = a0 * b1 + a1 * b0 - 2 * hn * b0 * b1 + 2 * cc * g0 * g1, C = a0 * b0 - hn * b0 * b0 + cc * g0 * g0, roots = [];
      if (Math.abs(A) < 1e-14 * (Math.abs(Bq) + 1e-300)) { if (Math.abs(Bq) > 1e-300) roots.push(-C / Bq); }
      else { const disc = Bq * Bq - 4 * A * C; if (disc >= 0) { const q = -0.5 * (Bq + (Bq >= 0 ? 1 : -1) * Math.sqrt(disc)); roots.push(q / A); if (q !== 0) roots.push(C / q); } }
      for (const s of roots) if (b0 + b1 * s > 0 && g0 + g1 * s > -eps) add(s);
      const near = (L) => { let best = L[0], bd = Math.abs(L[0] - s0); for (const s of L) if (Math.abs(s - s0) < bd) { bd = Math.abs(s - s0); best = s; } return best; };
      if (cand.length > 1) X.bendInfo.multi++;
      if (cand.length) return { all: cand, pick: near(cand) };
      X.bendInfo.none++; return { all: [], pick: roots.length ? near(roots) : s0 };
    };
    // the solution(s) of the pixel against the surface h = hh of A: { s0, all (the valid roots with the bend), pick (the rule), pts: the ground points of `all`, pt: the one of `pick` }
    const solve = (px, py, hh) => {
      const g1 = inner.unp(px, py, hF), g2 = inner.unp(px, py, hF + 1), toF = (g, hq) => { const Xr = g[0] - X0, Yr = g[1] - Y0; return [cy * Xr - sy * Yr, sy * Xr + cy * Yr, hq - hF]; };
      const Q1 = toF(g1, hF), Q2 = toF(g2, hF + 1), hn = (hh - hF) * N.hs, p = T.p, ct = Math.cos(T.theta), st = Math.sin(T.theta), c1 = 1 - hn * p * st;
      const f = (Q) => Q[2] * c1 - hn * (1 + p * ct * Q[1]), f0 = f(Q1), f1 = f(Q2) - f0, s0 = Math.abs(f1) < 1e-14 ? 0 : -f0 / f1;      // the unbent solution (the plane h = hn maps to a plane)
      const ground = (s) => { const Qs = [Q1[0] + s * (Q2[0] - Q1[0]), Q1[1] + s * (Q2[1] - Q1[1]), Q1[2] + s * (Q2[2] - Q1[2])], V = T.inv(Qs), u = N.inv(V[1]); return [X0 + cy * V[0] + sy * u, Y0 - sy * V[0] + cy * u]; };
      if (!B) return { s0, all: [s0], pick: s0, pt: ground(s0) };
      if (X.hooks.bendNoInv) return { s0, all: [s0], pick: s0, pt: ground(s0) };
      const r = bendRoot(Q1, Q2, hn, s0); return { s0, all: r.all, pick: r.pick, pt: ground(r.pick), pts: r.all.map(ground) };
    };
    const cam = {
      sc, base: inner.base, fit: inner.fit, D: inner.D, persp: inner.persp, pivot: inner.pivot, vScale: inner.vScale, zScale: inner.zScale, xf: T, xfNorm: N, bend: B, inner,
      p: proj, toP,   // toP: A -> P (the export), exposed for the tests and the tools
      unp: (px, py, hh) => solve(px, py, hh).pt,   // exact: the ray of the pixel in P (two planes of the inner camera) against the surface h = hh of A, brought back by T^-1, the bend and N_A^-1 (the roots with the bend: see bendRoot)
      unpAll: solve,                               // the same with every root (tests and diagnostics)
      bendFar: (px, py) => { if (!B) return null; const g = solve(px, py, hF).pt, V = toFrame0(g[0], g[1], hF); return { d: -V[1] / B.H, drop: B.drop(V[1]) / B.H }; },   // the readout: the pixel's ground point at the focus height, its distance from the hero and its drop, both in H of the frame
      depth: (x, y, hh) => { if (inner.depth && T.singular(toFrame(x, y, hh))) return inner.D * 1e3; const Q = toP(x, y, hh); return inner.depth ? inner.depth(Q[0], Q[1], Q[2]) : 0; },   // a point on / past the singular plane is at infinity: "far behind the camera" (D - depth < 0), so the painter's near-plane cull drops it   // the depth of T(X) for the inner camera: D - depth = its camera-plane distance (the cull of M.paint follows the near plane of the inner camera on T(X))
      ry: inner.ry,
      panFor: (x, y, hh) => { const Q = toP(x, y, hh); return inner.panFor(Q[0], Q[1], Q[2]); }
    };
    X.last = cam;   // the last composed camera (the readout reads its counters)
    /* facing of a wall: the orientation of the projected face (tangent x up) against the one of a face that looks at the camera under the inner camera at the pivot; same value range as the cameras' [shading, facing] (sin of the angle) */
    const eps = 0.02, cross = (a, b) => a[0] * b[1] - a[1] * b[0], refN = [sy, cy];
    const orient = (pf, nx, ny, px, py) => { const t = [-ny, nx], q0 = pf(px, py, hF), q1 = pf(px + eps * t[0], py + eps * t[1], hF), q2 = pf(px, py, hF + eps), A = [q1[0] - q0[0], q1[1] - q0[1]], B = [q2[0] - q0[0], q2[1] - q0[1]], m = Math.hypot(A[0], A[1]) * Math.hypot(B[0], B[1]); return m > 0 ? cross(A, B) / m : 0; };
    const sig0 = Math.sign(orient(inner.p, refN[0], refN[1], X0, Y0)) || 1;
    cam.nrm = (nx, ny, px, py) => {
      const r = inner.nrm(nx, ny);
      if (px === undefined || E0.camConstFacing) return r;
      return [r[0], sig0 * orient(proj, nx, ny, px, py)];
    };
    return cam;
  };
})(window.EVO = window.EVO || {});
