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
    };
    return cam;
  };
  C.NEAR = 0.05;   // PROV (the go): no polygon with a vertex at w < 0.05 D
  C.DEFAULT_K = 2.35;
  C.HFIJO_OK = true;
})(window.EVO = window.EVO || {});
