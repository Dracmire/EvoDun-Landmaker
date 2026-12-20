/* STAGE 3 · VISTA DEL JUEZ (go stage3_vista_juez, part C): the ONLY texture of the greybox, a floor MEDALLION: two rings on the flat floor around a centre, so that the estimator of tools/vista/estimar.py has a floor CIRCLE to measure the depth
   stretch with (the shot of the judge has one: the decal of the hexagram). Declared:
     - what: a DISC (radius `r`, one single edge: a thin ring has two edges that merge in the vertical, where the ellipse is squeezed), painted ON the floor cells of the maqueta, clipped to each cell's top polygon right after the cell (so the pillars, walls and the hero in front of it cover it: the painter's own order);
     - colour: NO NEW COLOUR. Each disc pixel is the colour of the floor cell under it x 0.62 (a darker shade of the same tone, like the shade the painter itself makes for faces);
     - no geometry, no height: the maqueta data and every cell are the painter's (E.s3.maqueta.paint, called as it is, read-only);
     - only when the example's `vista` field carries `tex`: { kind: 'medallion', dx, dy, r } = the centre relative to the hero in cells, and the radius in cells. Without `tex` this module is not called (ui.js) and the picture is the painter's, byte for byte.
   `V.render` = E.s3.maqueta.render + the disc overlay: the same canvas set-up, polygons and hero. */
(function (E0) {
  const V = {};
  const RINGS = [[0, 1.0]], DARK = 0.62, N = 120;
  V.RINGS = RINGS; V.DARK = DARK;
  /* the world points of a circle of radius r (cells) at (cx, cy, z) */
  V.circle = (cx, cy, r) => { const p = []; for (let k = 0; k < N; k++) { const a = 2 * Math.PI * k / N; p.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } return p; };
  V.render = function (cv, model, S, P, view, O, X, tex) {   // tex = { cx, cy, r } in cells (absolute): the medallion; same arguments as E.s3.maqueta.render + tex
    const M = E0.s3.maqueta, t0 = performance.now(), w = cv.clientWidth, h = cv.clientHeight, dpr = window.devicePixelRatio || 1;
    if (cv.width !== (w * dpr | 0) || cv.height !== (h * dpr | 0)) { cv.width = w * dpr; cv.height = h * dpr; }
    const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const bg = ctx.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#2a2540'); bg.addColorStop(1, '#171424'); ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    const cam = E0.makeCam(S, P, view, w, h); ctx.lineJoin = 'round'; ctx.lineWidth = 0.6;
    const bx0 = tex.cx - tex.r, bx1 = tex.cx + tex.r, by0 = tex.cy - tex.r, by1 = tex.cy + tex.r, W = model.W;
    let drawn = 0;
    const st = M.paint(model, cam, { w, h, tint: !!(X && X.tint), rails: !!(X && X.rails), low: X && X.low ? X.low : null }, (pts, rgb, tag) => {
      const c = `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`; ctx.fillStyle = ctx.strokeStyle = c; ctx.beginPath();
      for (let k = 0; k < 4; k++) { const s = cam.p(pts[k][0], pts[k][1], pts[k][2]); if (k) ctx.lineTo(s[0], s[1]); else ctx.moveTo(s[0], s[1]); } ctx.closePath(); ctx.fill(); ctx.stroke();
      if (tag.k !== 'top') return;                                   // the floor cells only (a flat cell top, z the same on its four corners)
      const x = tag.i % W, y = (tag.i - x) / W;
      if (x + 1 < bx0 || x > bx1 || y + 1 < by0 || y > by1) return;
      const z = pts[0][2];
      ctx.save(); ctx.clip();                                        // the polygon just filled
      ctx.fillStyle = `rgb(${Math.trunc(rgb[0] * DARK)},${Math.trunc(rgb[1] * DARK)},${Math.trunc(rgb[2] * DARK)})`; ctx.beginPath();
      for (const [a, b] of RINGS) for (const rr of (a > 0 ? [b, a] : [b])) { const ring = V.circle(tex.cx, tex.cy, tex.r * rr); ring.forEach((q, k) => { const s = cam.p(q[0], q[1], z); if (k) ctx.lineTo(s[0], s[1]); else ctx.moveTo(s[0], s[1]); }); ctx.closePath(); }
      ctx.fill('evenodd'); ctx.restore(); drawn++;
    });
    if (O && O.hero && E0.stage) E0.stage.drawHero(ctx, cam, O.hero);
    return Object.assign(st, { w, h, ms: performance.now() - t0, cam, medallionCells: drawn });
  };
  E0.s3 = E0.s3 || {}; E0.s3.vista = V;
})(window.EVO = window.EVO || {});
