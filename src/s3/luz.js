/* STAGE 3 · SHADED ROOM ([U] 2027-01-02). Only a room whose pack says `sombra` is lit; every other room is untouched.
   Method and parameters: docs/crystallizers/03-stage/hd2d_sombreado/INFORME.md.
   LIGHTING ONLY: nothing here is a camera or T; no vertex moves.
     zone    A = SUM max(0, 1 - d / R)^2                       one value per texel of floor and wall, one per piece for objects and figures
     relief  r = AMB (g . k) + SUM max(0, 1 - d / R)^2 (g . u)  g = slope of the 2D normal map inside the drawing, u = direction to the flame in the plane of the drawing, k = fixed direction from the upper left
     colour  the tone of the step r (-1, 0, +1, +2) times a tint taken from A (cool far from the flames, warm near; ordered dither, so it has no visible bands)
   The 3D orientation of a face does not enter: every piece is read as a flat drawing with its own relief. The normal map is taken from the drawing itself:
   joints, cracks, ink contour and silhouette are grooves; a column is a drawing of a drum of bricks (rounding + bevel of every brick + chips).
   Keys: 5 = relief, 6 = tint (window.__somb, bits 1 and 2). */
(function (E) {
  const L = (E.s3 = E.s3 || {}).luz = {};
  L.HYP = {
    R: { torch: 28, brazier: 27 },                       // reach of a light, cells
    RISE: { torch: 0.6, brazier: 0.8 },                  // the light point above the foot of the flame, fraction of the flame height
    TINT: [[0, [0.84, 0.86, 1.0]], [0.35, [0.95, 0.95, 1.0]], [0.6, [1.03, 0.99, 0.93]], [1, [1.14, 1.04, 0.87]]],
    FULL: 0.8, LEVELS: 24, NEUTRAL: 0.5,                 // A that gives the warmest tint; levels of the tint; the coolest a figure may be
    AMB: 0.36, TH: 0.2, TH2: 0.85,                       // weight of the fixed direction; |r| that moves one step, r that moves two
    FOLD: 16,                                            // period of the folds of a banner, texels
    TEXEL: 0.25                                          // cells per texel (the same as the textured faces)
  };
  const bits = () => ((typeof window !== 'undefined' && window.__somb !== undefined) ? window.__somb : 3);
  L.bits = bits;
  const md = (v, n) => ((v % n) + n) % n;
  const KEY = { F: [-0.707, -0.707], S: [-0.707, 0.707], L: [0, 1] };   // face axes: F = (x, y), S = (x, h), L = (y, h)
  const cl = (v) => (v > 255 ? 255 : Math.round(v));
  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const bay = (x, y) => (BAYER[md(y, 4)][md(x, 4)] + 0.5) / 16;
  const hash = (a, b) => { let h = (Math.imul(a, 374761393) + Math.imul(b, 668265263)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return (h ^ (h >>> 16)) >>> 0; };
  const table = (H) => { const out = []; for (let l = 0; l < H.LEVELS; l++) { const t = l / (H.LEVELS - 1); let k = 0; while (k + 2 < H.TINT.length && t > H.TINT[k + 1][0]) k++; const [t0, a] = H.TINT[k], [t1, b] = H.TINT[k + 1], f = (t - t0) / (t1 - t0); out.push([0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * f)); } return out; };

  /* the slope of the normal map of one texel: it leans towards a groove at 1 texel (weight 1) or at 2 texels (weight `far`) */
  const lean = (groove, ia, ib, far) => {
    let ga = 0, gb = 0;
    for (const [da, db] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const w = groove(ia + da, ib + db) ? 1 : groove(ia + 2 * da, ib + 2 * db) ? far : 0;
      ga += da * w; gb += db * w;
    }
    return [ga, gb];
  };

  L.prepare = function (model) {
    const H = L.HYP, pack = model.d.pack, AD = pack && pack.adorno; if (!pack || !pack.sombra || !AD || !AD.round) return null;
    const lights = AD.round.filter((r) => r.flame).map((r) => ({ x: r.cx, y: r.cy + 0.3, z: r.z + r.flame.z + r.flame.h * (H.RISE[r.kind] || 0.6), R: H.R[r.kind] || 20 }));
    let memo = model.sombraMemo; if (!memo || memo.ad !== AD) memo = model.sombraMemo = { ad: AD, tex: new Map(), pt: new Map() };
    const TAB = table(H), neutral = Math.round(H.NEUTRAL * (H.LEVELS - 1));
    const zone = (p) => {
      let a = 0;
      for (const q of lights) { const dx = q.x - p[0]; if (dx > q.R || dx < -q.R) continue; const dy = q.y - p[1]; if (dy > q.R || dy < -q.R) continue; const d = Math.hypot(dx, dy, q.z - p[2]); if (d < q.R) a += (1 - d / q.R) ** 2; }
      return a;
    };
    const level = (a, dith) => (lights.length ? Math.min(H.LEVELS - 1, Math.floor(Math.sqrt(a / H.FULL) * (H.LEVELS - 1) + dith)) : neutral);   // no torch in the scene (terrain, bare DAC room): a neutral ambient
    /* r of a texel with slope g on a face of orientation o at p */
    const relief = (g, p, o) => {
      if (!g || (!g[0] && !g[1])) return 0;
      const k = KEY[o]; let r = H.AMB * (g[0] * k[0] + g[1] * k[1]);
      for (const q of lights) {
        const dx = q.x - p[0]; if (dx > q.R || dx < -q.R) continue; const dy = q.y - p[1]; if (dy > q.R || dy < -q.R) continue; const dz = q.z - p[2];
        const d = Math.hypot(dx, dy, dz); if (d >= q.R || d < 1e-6) continue;
        const a = o === 'L' ? dy : dx, b = o === 'F' ? dy : dz;
        r += (1 - d / q.R) ** 2 * (g[0] * a + g[1] * b) / d;
      }
      return r;
    };
    const step = (r) => (r > H.TH2 ? 2 : r > H.TH ? 1 : r < -H.TH ? -1 : 0);
    const mult = (rgb, lvl) => { if (!(bits() & 2)) return rgb; const m = TAB[lvl]; return [cl(rgb[0] * m[0]), cl(rgb[1] * m[1]), cl(rgb[2] * m[2])]; };
    const levelAt = (p) => { const key = `${p[0].toFixed(1)},${p[1].toFixed(1)},${p[2].toFixed(1)}`; let v = memo.pt.get(key); if (v === undefined) { v = level(zone(p), 0.5); memo.pt.set(key, v); } return v; };
    const centre = (pts) => [(pts[0][0] + pts[1][0] + pts[2][0] + pts[3][0]) / 4, (pts[0][1] + pts[1][1] + pts[2][1] + pts[3][1]) / 4, (pts[0][2] + pts[1][2] + pts[2][2] + pts[3][2]) / 4];
    const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    return {
      lights: lights.length,
      /* a flat polygon (objects, figures, base fill): one tint per piece (`tag.at`) or per polygon; a figure texel has its slope in tag.g */
      flat(pts, rgb, tag) {
        const p = (tag && tag.at) || centre(pts);
        let c = rgb, lvl = levelAt(p);
        if (tag && tag.fig && lvl < neutral) lvl = neutral;
        if (tag && tag.g && (bits() & 1)) { let s = Math.min(1, step(relief(tag.g, p, 'S'))); if (tag.ch === 's' && s < 0) s = 0; if (s) c = E.s3.maquetaTex.tone(rgb, s); }
        return mult(c, lvl);
      },
      /* one texel of a textured face. `groove(ia, ib)` says where the drawing has a joint, a crack, ink or nothing; `fold` = banner. Returns [step of the relief, level of the tint] */
      texel(o, ia, ib, p, groove, fold) {
        const third = Math.round((o === 'F' ? p[2] : o === 'S' ? p[1] : p[0]) * 4) + 2048;
        const key = (((ia + 2048) * 4096 + (ib + 2048)) * 4096 + third) * 3 + (o === 'F' ? 0 : o === 'S' ? 1 : 2);
        let code = memo.tex.get(key);
        if (code === undefined) {
          let s = 0;
          if (!groove(ia, ib)) { const g = lean(groove, ia, ib, o === 'F' ? 0.3 : 0.5); s = step(relief(g, p, o)); if (o === 'F' && s > 1) s = 1; if (fold) { const c = md(ia, H.FOLD); s = Math.max(-1, Math.min(1, s + (c === 3 ? 1 : c >= 8 && c <= 10 ? -1 : 0))); } }
          code = (s + 1) * 32 + level(zone(p), bay(ia, ib));
          memo.tex.set(key, code);
        }
        return [bits() & 1 ? Math.floor(code / 32) - 1 : 0, code % 32];
      },
      tint: mult,
      /* one side `f.q` [top left, top right, bottom right, bottom left] of a slice of a round piece, drawn as texels. `put(quad, st)` receives runs of equal tone (st in the painter's scale: 1 = base) */
      skin(rd, f, put) {
        const { q, k, za, zb, ra, rb, NS, rmax } = f, TX = H.TEXEL, on = bits() & 1;
        const nu = Math.max(2, Math.round(2 * rmax * Math.sin(Math.PI / NS) / TX)), nv = Math.max(1, Math.round((zb - za) / TX));
        const up = Math.max(-1, Math.min(1, (ra - rb) / Math.max(TX, zb - za))), rm = (ra + rb) / 2, thL = Math.PI / 2 + (k + 0.5) * 2 * Math.PI / NS;
        const at = (u, v) => mix(mix(q[0], q[1], u), mix(q[3], q[2], u), v);
        const open = new Map(), flush = (r) => put([at(r.i0 / nu, r.v0), at(r.i1 / nu, r.v0), at(r.i1 / nu, r.v1), at(r.i0 / nu, r.v1)], r.st);
        for (let iu = 0; iu < nu; iu++) {
          const u = (iu + 0.5) / nu, th = thL - u * 2 * Math.PI / NS, nx = Math.cos(th), s = k * nu + (nu - 1 - iu), side = Math.abs(nx), runs = [];
          let from = 0, prev = null;
          for (let iv = 0; iv <= nv; iv++) {
            let st = null;
            if (iv < nv) {
              const h = zb - (iv + 0.5) / nv * (zb - za), tz = Math.floor((rd.z + h) / TX);
              const a = side + (bay(s, tz) - 0.5) * 0.08;
              st = a < 0.5 ? 1 : a < 0.86 ? 0 : -1;                       // the drum drawn round: front, sides, edges
              let ga = 0, gb = 0, groove = false, chip = false;
              if (rd.brick && h >= rd.brick[0] && h <= rd.brick[1]) {     // courses of 8 texels, bricks of 3 sides, staggered
                const course = Math.floor(tz / 8), row = md(tz, 8), B = 3 * nu, bx = md(s + (md(course, 2) ? Math.floor(B / 2) : 0), B);
                if (row === 0 || bx === 0) groove = true;
                else { gb = row === 7 ? 1 : row === 1 ? -1 : 0; ga = bx === 1 ? 1 : bx === B - 1 ? -1 : 0; chip = hash(s >> 1, tz >> 1) % 71 === 0; }
              }
              else if (rd.kind === 'post' && Math.abs(ra - rb) < 0.05 && zb - za > 0.5) { const m = md(s, 6); if (m === 0) chip = true; else ga = m === 1 ? 1 : m === 5 ? -1 : 0; }   // flutes
              if (groove) st = -1;
              else {
                if (on) { const thp = [rd.cx + rm * nx, rd.cy + rm * Math.sin(th), rd.z + h]; st += step(relief([ga + 0.8 * nx, gb + 0.8 * up], thp, 'S')); }
                if (chip) st -= 1;
                st = Math.max(-1, Math.min(2, st));
              }
            }
            if (iv === 0) prev = st;
            else if (st !== prev) { runs.push([from, iv, prev]); from = iv; prev = st; }
          }
          // runs of equal tone and height in neighbouring strips become one quad (no seams, fewer polygons)
          const now = new Set();
          for (const [a, b, st] of runs) { const key = (a * 4096 + b) * 8 + st + 2, r = open.get(key); now.add(key); if (r && r.i1 === iu) r.i1 = iu + 1; else { if (r) flush(r); open.set(key, { i0: iu, i1: iu + 1, v0: a / nv, v1: b / nv, st }); } }
          for (const [key, r] of open) if (!now.has(key)) { flush(r); open.delete(key); }
        }
        for (const r of open.values()) flush(r);
      },
      /* the drum joints of a round piece keep one tone per side */
      facet(p, th) { return Math.abs(Math.cos(th)) > 0.85 ? 0 : 1; }
    };
  };

  if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('keydown', (e) => { if (e.key === '5' || e.key === '6') { window.__somb = bits() ^ (e.key === '5' ? 1 : 2); if (window.__evo && window.__evo.draw) window.__evo.draw(); } });
})(window.EVO = window.EVO || {});
