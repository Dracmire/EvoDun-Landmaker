/* STAGE 3 · CAMERA v2 THAT FOLLOWS THE PLAYER (`E.s3.camaraV2`, go stage3_camara_v2, [R] 2026-12-27, words of [U] in the go): a PERSPECTIVE camera that only TRANSLATES with the player (side, depth and height) and never rotates
   the world; it divides by the depth like every camera. It is NOT T (no `X / (1 - k X)`, nothing applied to an image already drawn) and it does not use src/xf.js, src/s3/lamcam.js or src/s3/vista.js.
   A projection factory for `E.makeCam` (the hook `view.proj`, src/render.js untouched, the same one T_lambda uses); the view carries `v2 = { cfg, k, xp, yp, hp, eyeH }`:
     cfg  = one key of data/camara_v2.json (`ot2`): frame [779, 438], CX, CY, f (px), P (the lens centre row), betaDeg (the tilt), H (height over the player's floor, tiles), D (depth distance to the player, tiles), Hfijo
     k    = cells of the maqueta per tile (control, default 2.35)
     (xp, yp, hp) = the player: cell x, y (y grows toward the camera) and the height of the floor under the feet; eyeH = the camera height in cells (the viewer gives hp + H k, or a fixed one: v1)
   Forward, in cells:   rx = x - xp,  ry = h - eyeH,  rz = (yp - y) + D k,  w = -ry sin(beta) + rz cos(beta)   (the depth)
                        px = CX + f rx / w,  py = P - f (ry cos(beta) + rz sin(beta)) / w
   Inverse on a floor of height h:   a = (px - CX) / f, b = (P - py) / f, dy = b cos(beta) - sin(beta), dz = b sin(beta) + cos(beta), t = (h - eyeH) / dy, x = xp + t a, y = yp + D k - t dz
   To the panel (width x height): s = min(width / 779, height / 438); X = width / 2 + panX + zoom s (px - CX), Y = height / 2 + panY + zoom s (py - CY): the zoom and the pan of the viewer act on this final image, equal for everything.
   The camera object has the interface of makePersp that the painter of src/s3/maqueta.js and the hero use: p, unp, depth (D - w), D (= the depth of the player's feet), sc (= f s zoom / D, so the hero's size is proportional to f / w), pivot = [xp, yp, hp],
   nrm, panFor, persp, plus `cull(pts)` (a polygon with a vertex at w < 0.05 D is not drawn) and `eyeX / eyeY`. Every number is a measurement or a hypothesis of the go; nothing here judges how it looks. `node tools/test_camara_v2.js`. */
(function (E0) {
  const E = E0.s3 || (E0.s3 = Object.create(E0));
  const C = E.camaraV2 = function (S, P, view, w, h) {
    const v2 = view.v2, g = v2.cfg, k = v2.k, beta = g.betaDeg * Math.PI / 180, sB = Math.sin(beta), cB = Math.cos(beta), { xp, yp, hp, eyeH } = v2;
    const zoom = view.zoom === undefined ? 1 : view.zoom, panX = view.panX || 0, panY = view.panY || 0, s = Math.min(w / g.frame[0], h / g.frame[1]), Dk = g.D * k;
    const wOf = (x, y, hh) => { const ry = hh - eyeH, rz = (yp - y) + Dk; return -ry * sB + rz * cB; };
    const fr = (x, y, hh) => { const rx = x - xp, ry = hh - eyeH, rz = (yp - y) + Dk, ww = Math.max(-ry * sB + rz * cB, 1e-6); return [g.CX + g.f * rx / ww, g.P - g.f * (ry * cB + rz * sB) / ww, ww]; };   // the frame of 779 x 438
    const D = wOf(xp, yp, hp), sc1 = g.f * s / D, ox = w / 2 + panX, oy = h / 2 + panY;
    const cam = {
      sc: sc1 * zoom, base: 0, fit: sc1, D, persp: true, pivot: [xp, yp, hp], vScale: 1, zScale: 1, v2, eyeX: xp, eyeY: yp + Dk,
      p: (x, y, hh) => { const q = fr(x, y, hh); return [ox + zoom * s * (q[0] - g.CX), oy + zoom * s * (q[1] - g.CY)]; },
      unp: (X, Y, hh) => { const px = g.CX + (X - ox) / (zoom * s), py = g.CY + (Y - oy) / (zoom * s), a = (px - g.CX) / g.f, b = (g.P - py) / g.f, dy = b * cB - sB, dz = b * sB + cB, t = (hh - eyeH) / dy; return [xp + t * a, yp + Dk - t * dz]; },
      depth: (x, y, hh) => D - wOf(x, y, hh),
      ry: 0,
      nrm: (nx, ny, px, py) => { if (px === undefined || E0.camConstFacing) return [nx, ny]; const dx = cam.eyeX - px, dy = cam.eyeY - py, len = Math.hypot(dx, dy) || 1; return [nx, (nx * dx + ny * dy) / len]; },
      panFor: (x, y, hh) => { const q = cam.p(x, y, hh); return [w / 2 - (q[0] - panX), h / 2 - (q[1] - panY)]; },
      cull: (pts) => { const lim = C.NEAR * D; for (const q of pts) if (wOf(q[0], q[1], q[2]) < lim) return true; return false; },   // behind the camera or too close to it: not drawn
      frame: fr,
      toPanel: (px, py) => [ox + zoom * s * (px - g.CX), oy + zoom * s * (py - g.CY)],   // a point of the 779 x 438 frame -> the panel (the zoom and pan of the viewer act on the final image)
      cfg: g, k, floorH: hp,
    };
    return cam;
  };
  /* THE LOCAL REFERENCE (go stage3_camara_dq3): where an image from the disk goes in the 779 x 438 frame. The 555 px shots are a crop of the 694 x 391 frame: take off the 15 top rows, paste the rest at the top left of a black 694 x 391 canvas, then scale that canvas to 779 aligned at the bottom.
     ONLY the width 555 is cropped; any other width (694 and 640 included) is scaled by 779 / width, aligned at the bottom, with no crop. Returns { crop: source rect, pad: the black canvas in frame px (null if none), dest: where the cropped image goes, in frame px }. */
  C.REF_CROP_ROWS = 15; C.REF_CROP_W = 555; C.REF_FULL = [694, 391];
  C.refPlace = (w0, h0, frame) => {
    frame = frame || [779, 438]; const FW = frame[0], FH = frame[1];
    if (w0 === C.REF_CROP_W) { const r = FW / C.REF_FULL[0], cy = C.REF_CROP_ROWS, ph = C.REF_FULL[1] * r, y0 = FH - ph; return { crop: { x: 0, y: cy, w: w0, h: h0 - cy }, pad: { x: 0, y: y0, w: C.REF_FULL[0] * r, h: ph }, dest: { x: 0, y: y0, w: w0 * r, h: (h0 - cy) * r } }; }
    const r = FW / w0; return { crop: { x: 0, y: 0, w: w0, h: h0 }, pad: null, dest: { x: 0, y: FH - h0 * r, w: FW, h: h0 * r } };
  };
  /* THE 1 H GRID: floor lines every 4 cells on the cell borders (x = 4 i, y = 4 j), at the height of the floor under the player, projected with the SAME camera (a straight line stays straight); the part of a line with w < 0.05 D is cut off. Returns segments [[X, Y], [X, Y]] in panel px. */
  C.GRID_CELLS = 4; C.GRID_RANGE = { x: 60, yFar: 110, yNear: 30 };
  C.gridSegments = (cam) => {
    const v2 = cam.v2, g = cam.cfg, k = cam.k, beta = g.betaDeg * Math.PI / 180, sB = Math.sin(beta), cB = Math.cos(beta), { xp, yp, hp, eyeH } = v2, Dk = g.D * k, lim = C.NEAR * cam.D, n = C.GRID_CELLS, R = C.GRID_RANGE, out = [];
    const wAt = (y) => -(hp - eyeH) * sB + ((yp - y) + Dk) * cB, proj = (x, y) => { const q = cam.frame(x, y, hp); return cam.toPanel(q[0], q[1]); };
    const seg = (a, b, fixed, alongY) => {   // clip the line to w >= lim (w only depends on y)
      let lo = a, hi = b; if (alongY) { const wa = wAt(a), wb = wAt(b); if (wa < lim && wb < lim) return; const t = (lim - wa) / (wb - wa); if (wa < lim) lo = a + (b - a) * t; else if (wb < lim) hi = a + (b - a) * t; }
      else if (wAt(fixed) < lim) return;
      out.push(alongY ? [proj(fixed, lo), proj(fixed, hi)] : [proj(lo, fixed), proj(hi, fixed)]);
    };
    const x0 = Math.ceil((xp - R.x) / n) * n, x1 = Math.floor((xp + R.x) / n) * n, y0 = Math.ceil((yp - R.yFar) / n) * n, y1 = Math.floor((yp + R.yNear) / n) * n;
    for (let x = x0; x <= x1; x += n) seg(yp - R.yFar, yp + R.yNear, x, true);
    for (let y = y0; y <= y1; y += n) seg(xp - R.x, xp + R.x, y, false);
    return out;
  };
  /* draws the local reference (under the grid) and the grid on `ctx` (already in CSS px); o = { ref: { img, w, h, opacity } | null, grid: bool } */
  C.drawOverlay = (ctx, cam, o) => {
    if (o.ref) { const pl = C.refPlace(o.ref.w, o.ref.h, cam.cfg.frame), tp = (x, y) => cam.toPanel(x, y), z = cam.toPanel(1, 0)[0] - cam.toPanel(0, 0)[0]; ctx.save(); ctx.globalAlpha = o.ref.opacity;
      if (pl.pad) { const a = tp(pl.pad.x, pl.pad.y); ctx.fillStyle = '#000'; ctx.fillRect(a[0], a[1], pl.pad.w * z, pl.pad.h * z); }
      const d = tp(pl.dest.x, pl.dest.y); ctx.drawImage(o.ref.img, pl.crop.x, pl.crop.y, pl.crop.w, pl.crop.h, d[0], d[1], pl.dest.w * z, pl.dest.h * z); ctx.restore(); }
    if (o.grid) { ctx.save(); ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,230,80,0.85)'; ctx.beginPath(); for (const [a, b] of C.gridSegments(cam)) { ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); } ctx.stroke(); ctx.restore(); }
  };
  C.NEAR = 0.05;   // PROV (the go): no polygon with a vertex at w < 0.05 D
  C.DEFAULT_K = 2.35;
  C.HFIJO_OK = true;
})(window.EVO = window.EVO || {});
