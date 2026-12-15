/* STAGE 3 · HD-2D PROTOTYPE CONVERSION T_lambda (`E.s3.lamCam`; go stage3_vista_hd2d_lambda_por_sala, [U] 2026-12-13 23:30 "esta aprobado esta conversion por habitacion").
   A projection factory for the perspective camera of makeCam (src/render.js): the view carries `proj: E.s3.lamCam` and `lam` (the lambda of the hero's room); `makeCam` calls it instead of `makePersp`. It is the Cam 6 of the SAME view (same pivot = view.focus, same
   dolly D = f / sc, same fit, same pan, same zScale / vScale: they come from `E.makeCam` of the view without `proj`) with ONE change: the projection of the point. T_lambda is a single projective conversion of (ground, height) to the screen with a constant lambda that splits how
   much vertical convergence there is: the pivot lands on the centre of the panel with scale sc and the horizon stays at oy - f0 t for every lambda; lambda 1 IS Cam 6 (2 vanishing points), lambda 0 is one vanishing point (verticals stay vertical).
   Per point, in the units of `relTo` of makePersp (a lateral, u ground distance TOWARD the camera, hp height above the pivot; zScale and vScale applied before, as Cam 6):
       t = tan(pitch), f0 = sc D6 = (persH / 2) / tan(FOV / 2)
       alpha = atan(lam t), f = f0 (1 + lam t^2) / (1 + lam^2 t^2), pp = -f0 t + f lam t, z0 = f / sc, yz = pp / f
       b = z0 (cos alpha + yz sin alpha), c = z0 (sin alpha - yz cos alpha)          (the camera: b toward the viewer from the pivot, c above it)
       q = b - u, r = hp - c, yup = q sin alpha + r cos alpha, z = q cos alpha - r sin alpha
       screen = (ox + f a / z, oy + pp - f yup / z)
   Reference numbers: docs/crystallizers/03-stage/research/metodologia/fugas (branch docs/fugas-topologia, commit 3ec6abef): golden_tlam.json, coord_t1.py (class TL); `node tools/test_lamcam.js`.
   The returned camera has the interface of makePersp (p, unp, ry, nrm, panFor, sc, fit, base, pivot, vScale, zScale) plus persp: true, D = f / sc (the depth of the pivot) and depth(x, y, hh) with D - depth = z, so `E.stage.depthScale` and `ratios` (the hero and prop sizes) are exact without
   touching src/stage.js. KNOWN, ACCEPTED ([U] 2026-12-14): `E.stage.clamp` (near side) and `screenPan` (heroScreen) keep the Cam 6 formulas; with lambda 0.75 the near side stops 0.154 tiles early (conservative); the checkbox is disabled in the examples that declare `heroScreen`. */
(function (E0) {
  const E = E0.s3 || (E0.s3 = Object.create(E0));
  const L = E.lamCam = function (S, P, view, w, h) {
    const base0 = Object.assign({}, view, { proj: undefined }), c6 = E0.makeCam(S, P, base0, w, h), c0 = view.panX || view.panY ? E0.makeCam(S, P, Object.assign({}, base0, { panX: 0, panY: 0 }), w, h) : c6;
    const lam = view.lam === undefined ? L.DEFAULT : view.lam, yaw = view.yaw * Math.PI / 180, pit = view.pitch * Math.PI / 180, cy = Math.cos(yaw), sy = Math.sin(yaw), t = Math.tan(pit), sp = Math.sin(pit);
    const { sc, base, fit } = c6, [X0, Y0, hF] = c6.pivot, zS = c6.zScale, vS = c6.vScale, f0 = sc * c6.D, ox = w / 2, oy = h / 2;
    const al = Math.atan(lam * t), ca = Math.cos(al), sa = Math.sin(al), f = f0 * (1 + lam * t * t) / (1 + lam * lam * t * t), pp = -f0 * t + f * lam * t, z0 = f / sc, yz = pp / f, b = z0 * (ca + yz * sa), c = z0 * (sa - yz * ca), D = z0, zMin = 0.05 * D;
    const rel = (x, y, hh) => { const X = x - X0, Y = y - Y0, hp = (hh - hF) * vS; return [cy * X - sy * Y, (sy * X + cy * Y) * zS, hp]; };   // [a, u, hp]
    const zOf = (u, hp) => { const q = b - u, r = hp - c; return q * ca - r * sa; };
    const cam = {
      sc, base, fit, D, persp: true, pivot: c6.pivot, vScale: vS, zScale: zS, lam, f, pp, alpha: al, b, c,
      p: (x, y, hh) => { const [a, u, hp] = rel(x, y, hh), q = b - u, r = hp - c, yup = q * sa + r * ca, z = Math.max(q * ca - r * sa, zMin); return [ox + f * a / z, oy + pp - f * yup / z]; },
      unp: (px, py, hh) => { // exact: the ray of the pixel against the plane h = hh (a projective system, closed form)
        const hp = (hh - hF) * vS, r = hp - c, X = (px - ox) / f, Y = (py - oy - pp) / f, q = r * (Y * sa - ca) / (sa + Y * ca), z = q * ca - r * sa, a = X * z, um = (b - q) / zS;
        return [cy * a + sy * um + X0, -sy * a + cy * um + Y0];
      },
      depth: (x, y, hh) => { const [, u, hp] = rel(x, y, hh); return D - Math.max(zOf(u, hp), zMin); },   // D - depth = z (the camera-plane distance), like makePersp (D - n)
      ry: c6.ry,
      nrm: (nx, ny, px, py) => { // [shading component, facing]: the camera sits b (view units) toward the viewer from the pivot
        const rnx = cy * nx - sy * ny;
        if (px === undefined || E0.camConstFacing) return [rnx, sy * nx + cy * ny];
        const cu = b / zS, cx = X0 + sy * cu, cyy = Y0 + cy * cu, dx = cx - px, dy = cyy - py, len = Math.hypot(dx, dy) || 1;
        return [rnx, (nx * dx + ny * dy) / len];
      },
      // the pan (px) that brings (x, y, hh) to the screen centre: the point must be on the ray of the centre pixel (a' = 0, u' = uC(hp)) from the new pivot; the pan -> pivot map is the one of Cam 6 (makePersp)
      panFor: (x, y, hh) => { const [Xb, Yb] = c0.pivot, X = x - Xb, Y = y - Yb, aT = cy * X - sy * Y, uT = (sy * X + cy * Y) * zS, hp = (hh - hF) * vS, r = hp - c, Yc = -yz, qc = r * (Yc * sa - ca) / (sa + Yc * ca), u1 = b - qc; return [-aT * sc, -(uT - u1) * sc * sp]; }
    };
    return cam;
  };
  /* THE LAMBDA OF A ROOM (go 1.3): declared by the example (`lambdaByRoom {id: lambda}`) > the table by role of E.orient (HYPOTHESES of [R]: the median of the best lambda of the DQ3 3F shots of the role: Z 0.76, X 0.79, Hub 0.81) > 0.75 */
  L.LAMBDA = { Z: 0.76, X: 0.79, Hub: 0.81 };
  L.DEFAULT = 0.75;
  L.HERO_FRAC = 0.097;   // the scale of the approved view: D = 19.2374 H (E.stage.dist(0.097, tilesPerH) / tilesPerH)
  /* The COMMON OFFSET of the lambda of every room (go stage3_lam_offset): lambda_eff = clamp(lambda + offset, 0, 1); 1 is exactly Cam 6, 0 is one vanishing point. ONE named function, the only place that saturates. */
  L.lambdaEff = (lam, offset) => Math.min(1, Math.max(0, lam + (offset || 0)));
  L.lambdaFor = (roomId, role, byRoom, offset) => { const l = byRoom && byRoom[roomId] !== undefined ? byRoom[roomId] : (L.LAMBDA[role] !== undefined ? L.LAMBDA[role] : L.DEFAULT); return offset ? L.lambdaEff(l, offset) : l; }; // the 4th argument is OPTIONAL: absent / 0 = the lambda of the room, as before
})(window.EVO = window.EVO || {});
