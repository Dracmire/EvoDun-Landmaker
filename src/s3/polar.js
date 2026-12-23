/* STAGE 3 · POLAR COORDINATE CHANGE (`E.s3.polar`; go docs/crystallizers/03-stage/conversion_polar/GO.md, [R] 2026-12-23, [U]: "desbloqueemos esferica polar ... solo cambio de coordenadas", "procede con polares").
   A projection factory for makeCam (src/render.js): the view carries `proj: E.s3.polar` and `polar = { fW, tau, psi, mode, k: { floor, walls, pillars, rails } }`; `makeCam` calls it instead of `makePersp`, exactly as T_lambda does
   (src/s3/lamcam.js). It is the Cam 6 of the view (same fit, same pan, same hero pivot and the same px per cell at the hero) with ONE change: the point goes through POLAR coordinates seen from an eye, not through a perspective divide.
   IT IS NOT T. There is no x / z, h / z or 1 / (1 - k X) anywhere: the forward map below has only atan2, square roots, sines and cosines (test: tools/test_polar.js scans `forward` for any division).
   Per point, relative to the hero (the pivot) and in cells: a = lateral, z = depth (positive = far), h = height. f = px per radian (f = fW x the panel width), tau = the tilt down, sc = px per cell at the hero, r = f / sc = the distance of the eye to the hero,
   (ox, oy) = the hero on screen (the centre of the panel):
       (a, z) turned by psi:  a' = a cos psi - z sin psi,  z' = a sin psi + z cos psi
       up = h - r sin tau,  ahead = z' + r cos tau,  yc = -up cos tau - ahead sin tau,  zc = ahead cos tau - up sin tau
       theta = atan2(a', zc),  phi = atan2(yc, sqrt(a'^2 + zc^2)),  X = ox + f theta,  Y = oy + f phi   (Y down)
   Back, on a plane of known height h: theta = (X - ox) / f, phi = (Y - oy) / f, x = cos phi sin theta, y = sin phi, w = cos phi cos theta, up = -y cos tau - w sin tau, ahead = -y sin tau + w cos tau, t = (h - r sin tau) / up, a' = t x, z' = t ahead - r cos tau, then un-turn.
   The eye sits at a = 0, z = -r cos tau, h = r sin tau (before psi): that gives the faces that face it and the paint order (`cam.eyeX`, read by src/s3/maqueta.js).
   TWO WAYS TO APPLY IT (`polar.mode`): 'points' = every vertex goes through the map; 'pieces' (the "reposicion" of [U]) = every piece (a cell with its top and faces, a pillar, a rail) takes ONE anchor through the map and is drawn straight: each vertex is displaced from the anchor on screen by
   (f / d) (da, -(dh cos tau + dz sin tau)), d = sqrt(a'^2 + yc^2 + zc^2) of the anchor.
   LAYER FACTORS (`polar.k`): they multiply f of that layer's vertices (floor, walls, pillars, rails); the eye does not move (r keeps the f of the panel), so a factor != 1 changes the scale of that layer at the hero too.
   Every number here is a PROVISIONAL hypothesis of the brief (f / W 2.05, tau 10 degrees from the OT2 0052 -> 0069 fit); [U] judges by looking. Nothing goes to Unity. `node tools/test_polar.js`. */
(function (E0) {
  const E = E0.s3 || (E0.s3 = Object.create(E0));
  const PL = E.polar = function (S, P, view, w, h) {
    const base0 = Object.assign({}, view, { proj: undefined }), c6 = E0.makeCam(S, P, base0, w, h), po = view.polar || {};
    const yaw = view.yaw * Math.PI / 180, cy = Math.cos(yaw), sy = Math.sin(yaw), { sc, base, fit } = c6, [X0, Y0, hF] = c6.pivot, zS = c6.zScale, vS = c6.vScale;
    const q = PL.params(po, w, sc, w / 2, h / 2), K = Object.assign({}, PL.DEFAULTS.k, po.k);
    const rel = (x, y, hh) => { const X = x - X0, Y = y - Y0; return [cy * X - sy * Y, -(sy * X + cy * Y) * zS, (hh - hF) * vS]; };   // [a, z (positive = far), h] relative to the hero
    const factor = (layer) => (layer ? K[layer] : 1);
    const cam = {
      sc, base, fit, D: q.r, persp: true, pivot: c6.pivot, vScale: vS, zScale: zS, polar: q, polarK: K, polarMode: po.mode === 'pieces' ? 'pieces' : 'points',
      p: (x, y, hh) => { const [a, z, hp] = rel(x, y, hh), v = PL.forward(q, a, z, hp, 1); return [v[0], v[1]]; },
      unp: (px, py, hh) => { const [a, z] = PL.inverse(q, px, py, (hh - hF) * vS), um = -z / zS; return [cy * a + sy * um + X0, -sy * a + cy * um + Y0]; },
      depth: (x, y, hh) => { const [a, z, hp] = rel(x, y, hh); return q.r - Math.max(PL.forward(q, a, z, hp, 1)[2], 1e-3); },   // D - depth = zc, the distance along the view axis (like makePersp / lamCam)
      ry: c6.ry,
      nrm: (nx, ny, px, py) => { const rnx = cy * nx - sy * ny; if (px === undefined || E0.camConstFacing) return [rnx, sy * nx + cy * ny]; const dx = cam.eyeX - px, dy = cam.eyeY - py, len = Math.hypot(dx, dy) || 1; return [rnx, (nx * dx + ny * dy) / len]; },
      panFor: c6.panFor,
      /* one polygon of the maqueta painter (4 world points [x, y, z]) -> 4 screen points; `tag` = { k, i } says the layer and the anchor of its piece (see the header) */
      poly: (pts, tag, model) => {
        const layer = PL.layerOf(tag, model), g = factor(layer), f = q.f * g, rel4 = pts.map(([x, y, hh]) => rel(x, y, hh)), lim = PL.NEAR * q.r * g;
        for (let k = 0; k < 4; k++) if (PL.forward(q, rel4[k][0], rel4[k][1], rel4[k][2], g)[2] < lim) return null;   // behind or too close to the eye: not drawn
        if (cam.polarMode !== 'pieces') return rel4.map(([a, z, hp]) => { const v = PL.forward(q, a, z, hp, g); return [v[0], v[1]]; });
        const an = PL.anchorOf(tag, model); if (!an) return rel4.map(([a, z, hp]) => { const v = PL.forward(q, a, z, hp, g); return [v[0], v[1]]; });
        const [a0, z0, h0] = rel(an[0], an[1], an[2]), A = PL.anchor(q, a0, z0, h0, g);
        return rel4.map(([a, z, hp]) => { const da = (a - a0) * q.cp - (z - z0) * q.sp, dz = (a - a0) * q.sp + (z - z0) * q.cp, dh = hp - h0, k = f * A.id; return [A.X + k * da, A.Y - k * (dh * q.ct + dz * q.st)]; });
      },
    };
    // the eye in map coordinates (the inverse of the turn applied to (0, -r cos tau))
    const ea = -q.r * q.ct * q.sp, ez = -q.r * q.ct * q.cp, um = -ez / zS;
    cam.eyeX = cy * ea + sy * um + X0; cam.eyeY = -sy * ea + cy * um + Y0;
    return cam;
  };
  PL.NEAR = 0.05;   // PROV (the brief): a polygon with a vertex closer than NEAR * r (along the view axis) to the eye, or behind it, is not drawn
  PL.DEFAULTS = { fW: 2.05, tau: 25, psi: 0, mode: 'points', k: { floor: 1, walls: 1, pillars: 1, rails: 1 } };   // PROV (the OT2 fit of the brief)
  PL.LAYERS = ['floor', 'walls', 'pillars', 'rails'];
  /* the numbers of one polar camera: f (px per radian), the tilt, the turn, r = f / sc and the hero's screen point (the sines and cosines once) */
  PL.params = (po, w, sc, ox, oy) => {
    const fW = po.fW === undefined ? PL.DEFAULTS.fW : po.fW, tau = (po.tau === undefined ? PL.DEFAULTS.tau : po.tau) * Math.PI / 180, psi = (po.psi === undefined ? PL.DEFAULTS.psi : po.psi) * Math.PI / 180, f = fW * w;
    return { f, fW, tau, psi, sc, r: f / sc, ox, oy, ct: Math.cos(tau), st: Math.sin(tau), cp: Math.cos(psi), sp: Math.sin(psi) };
  };
  /* THE FORWARD MAP (no division anywhere in this function: tools/test_polar.js strips the comments and looks for a "/"). Returns [X, Y, zc]; `g` = the factor of the layer on f. */
  PL.forward = function forward(q, a0, z0, h, g) {
    const rg = q.r * g, a = a0 * q.cp - z0 * q.sp, z = a0 * q.sp + z0 * q.cp, up = h - rg * q.st, ahead = z + rg * q.ct, yc = -up * q.ct - ahead * q.st, zc = ahead * q.ct - up * q.st;
    const th = Math.atan2(a, Math.max(zc, 1e-6)), ph = Math.atan2(yc, Math.sqrt(a * a + Math.max(zc, 1e-6) * Math.max(zc, 1e-6)));
    return [q.ox + q.f * g * th, q.oy + q.f * g * ph, zc];
  };
  PL.forwardEnd = true;   // (marker for the test: the source of `forward` ends here)
  /* the anchor of a piece: its screen point and 1 / d (d = the distance eye - anchor, a constant of the piece) */
  PL.anchor = (q, a0, z0, h0, g) => {
    const rg = q.r * g, a = a0 * q.cp - z0 * q.sp, z = a0 * q.sp + z0 * q.cp, up = h0 - rg * q.st, ahead = z + rg * q.ct, yc = -up * q.ct - ahead * q.st, zc = ahead * q.ct - up * q.st, v = PL.forward(q, a0, z0, h0, g);
    return { X: v[0], Y: v[1], id: 1 / Math.max(Math.sqrt(a * a + yc * yc + zc * zc), 1e-6) };
  };
  /* THE INVERSE on a plane of height h (relative to the hero): [a, z] in the scene frame (turn undone) */
  PL.inverse = (q, X, Y, h) => {
    const th = (X - q.ox) / q.f, ph = (Y - q.oy) / q.f, x = Math.cos(ph) * Math.sin(th), y = Math.sin(ph), ww = Math.cos(ph) * Math.cos(th);
    const up = -y * q.ct - ww * q.st, ahead = -y * q.st + ww * q.ct, t = (h - q.r * q.st) / up, a = t * x, z = t * ahead - q.r * q.ct;
    return [a * q.cp + z * q.sp, -a * q.sp + z * q.cp];
  };
  /* the layer and the anchor of a polygon of the maqueta painter, from its tag ({ k, i } of src/s3/maqueta.js) */
  PL.layerOf = (tag, model) => {
    const k = tag && tag.k ? String(tag.k) : '';
    if (k.indexOf('rail') === 0) return 'rails';
    if (k === 'cap' || k.indexOf('shaft') === 0) return 'pillars';
    if (k.indexOf('strip') === 0) return 'floor';
    const c = model && tag && tag.i !== undefined && model.CL ? model.CL[tag.i] : 1;
    return c === 3 || c === 4 ? 'walls' : 'floor';
  };
  PL.anchorOf = (tag, model) => {
    if (!tag || !model) return null;
    const k = String(tag.k || '');
    if (k === 'cap' || k.indexOf('shaft') === 0) { if (!model.pillarById) { model.pillarById = new Map(); for (const p of model.pillars) model.pillarById.set(p.id, p); } const p = model.pillarById.get(tag.i); return p ? [p.cx, p.cy, p.z_base] : null; }   // a pillar stands on its foot
    if (tag.i === undefined) return null;
    const x = tag.i % model.W, y = (tag.i - x) / model.W; return [x + 0.5, y + 0.5, model.HT[tag.i]];   // a cell (and its rail): the centre of its top
  };
  PL.hooks = {};
})(window.EVO = window.EVO || {});
