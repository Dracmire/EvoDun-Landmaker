/* STAGE 5 (mode 7), V20b DIAGNOSTIC (no change of behaviour): the "floating plates" of the projected shadows ("Projected shadows", src/s5/project.js).
   For every cap of a wall / pillar (4-connected group of the cap pixels of E.s5.project.prepare) it takes the CONVEX HULL of the cap pixels at their DISPLACED place and counts the pixels inside it that the pass left as
   BACKGROUND (not painted by the sweep and not a structure pixel of the static layer): those are the holes through which the floor shows under a displaced cap. Strength K 0 / 0.5 / 1, mode Lean / Tail, three hero places per room (10 / 50 / 90 % of the walkable tiles).
   Fix options are measured on a COPY of the sweep that lives in this file (the page is not changed; the 'default' variant is checked against E.s5.project.layer byte by byte):
     W  wider sweep: every sample of the sweep also paints its 4 neighbours (cracks between diverging neighbours close; the body is thicker)
     G  gather: after the sweep, every untouched non-structure pixel inside a 3x3 window with >= 3 swept neighbours takes their mean colour (2 passes: closes cracks of one pixel, not a body)
     F  hull fill: the hull of (cap at its place + cap displaced) is filled with the mean colour of the cap where nothing was painted (the back face of the plate gets a body of the colour of the face)
   Also the extra pixels each option paints (spill outside the default sweep) and the ms of the layer.     NODE_PATH=$(npm root -g) node tools/s5_v20_plates.js [--rooms 27,20,17,6,5] [--json out.json] */
const fs = require('fs');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
(async () => {
  const fx = await require('./s5_fixture.js').setup(['s5/paint', 's5/depth', 's5/still', 's5/project']), { E, S, terH, route, P } = fx, H = require('./s5_v16_hashes.js'), SC = E.s5.scene, PNT = E.s5.paint, D = E.s5.depth, PR = E.s5.project;
  const ROOMS = arg('rooms', '27,20,17,6,5').split(',').map(Number), out = [];
  const PAGE = { terH, subH: P.subH, direct: true, stairFit: true, relief: true, treads: true, treadsN: 3, rails: true, railW: 3, talud: true, taludPillar: 0.7, taludWall: 1, taludOverlap: true, taludSub: true, route, ...H.BASE, ...H.FXO, conv: 'fondo' };
  /* the copy of PR.layer with the three options; opt = 'default' | 'W' | 'G' | 'F' */
  const layerV = (sc, fl, base, rm, src, o, opt) => {
    const K = o.k, mode = o.mode, hero = o.hero, { w, h: fh, org } = base, inp = rm.inp, CROP = D.HYP.CROP, Wp = fl.Wp, Z = fl.Z, prot = src.prot, z0 = base.rgba, rgba = new Uint8ClampedArray(z0), F = PR.field(sc, src, hero, { k: K }), str = src.str, step = PR.HYP.STEP, touched = new Uint8Array(w * fh);
    const put = (di, R, G, B) => { const o4 = di * 4; rgba[o4] = R; rgba[o4 + 1] = G; rgba[o4 + 2] = B; touched[di] = 1; };
    const ok = (x, y, zs) => { if (x < 0 || y < 0 || x >= w || y >= fh) return false; const di = y * w + x; if (inp.ids[(y + CROP) * inp.W + x + CROP] === 7) return false; if (prot[di]) return false; if (str[di]) { if (mode === 'tail') return false; if (Z[(y + org[1]) * Wp + x + org[0]] < zs - 1e-9) return false; } return true; };
    for (let a = 0; a < src.n; a++) { const j = src.ord[a], du = F.du[j], dv = F.dv[j], len = Math.max(Math.abs(du), Math.abs(dv)); if (len < 0.5) continue;
      const sx = src.fx[j], sy = src.fy[j], si = sy * w + sx, zs = Z[(sy + org[1]) * Wp + sx + org[0]], n = Math.ceil(len / step), R = z0[si * 4], G = z0[si * 4 + 1], B = z0[si * 4 + 2]; let last = -1;
      for (let k = 1; k <= n; k++) { const t = k / n, x = Math.round(sx + t * du), y = Math.round(sy + t * dv); if (x < 0 || y < 0 || x >= w || y >= fh) continue; const di = y * w + x; if (di === last || di === si) continue; last = di;
        if (ok(x, y, zs)) put(di, R, G, B);
        if (opt === 'W') for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const xx = x + ox, yy = y + oy; if ((yy * w + xx) !== si && ok(xx, yy, zs)) put(yy * w + xx, R, G, B); } } }
    if (opt === 'G') for (let pass = 0; pass < 2; pass++) { const add = []; for (let y = 1; y < fh - 1; y++) for (let x = 1; x < w - 1; x++) { const di = y * w + x; if (touched[di] || str[di] || prot[di] || inp.ids[(y + CROP) * inp.W + x + CROP] === 7) continue;
        let c = 0, r = 0, g = 0, b = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const q = (y + dy) * w + x + dx; if (touched[q]) { c++; r += rgba[q * 4]; g += rgba[q * 4 + 1]; b += rgba[q * 4 + 2]; } }
        if (c >= 3) add.push(di, r / c, g / c, b / c); } for (let i = 0; i < add.length; i += 4) put(add[i], add[i + 1], add[i + 2], add[i + 3]); }
    return { rgba, touched, F };
  };
  /* convex hull (monotone chain) of [x, y] points; returns the polygon */
  const hull = (pts) => { pts = pts.slice().sort((p, q) => p[0] - q[0] || p[1] - q[1]); if (pts.length < 3) return pts; const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
    for (const p of pts) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); } for (let i = pts.length - 1; i >= 0; i--) { const p = pts[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); } lo.pop(); up.pop(); return lo.concat(up); };
  const inside = (poly, x, y) => { if (poly.length < 3) return false; let s = 0; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length]; if ((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]) < -1e-9) return false; s++; } return true; };
  const hullPixels = (poly, w, fh, fn) => { if (poly.length < 3) return; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of poly) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(fh - 1, Math.ceil(y1)); y++) for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(w - 1, Math.ceil(x1)); x++) if (inside(poly, x, y)) fn(x, y); };
  console.log('room | K | mode | option | caps (>= 12 px) | hull px | background in hull | % | caps with > 10 % background | extra px vs default | swept in hull | static structure kept in hull | hull px darker than the cap mean by > 40 | ms');
  for (const r of ROOMS) { const sc = SC.build(S, r, PAGE), fl = PNT.flat(sc), rm = D.prepare(D.input(sc, fl, {})), base = D.fx(rm, 0, 0, { ...H.KW, light: 0 }), src = PR.prepare(sc, fl, base, rm), { w, h: fh } = base;
    // the caps: 4-connected groups of the pixels with kind 1
    const kindAt = new Int16Array(w * fh).fill(-1); for (let j = 0; j < src.n; j++) if (src.kind[j] === 1) kindAt[src.fy[j] * w + src.fx[j]] = j;
    const comp = new Int32Array(w * fh).fill(-1), comps = []; for (let j = 0; j < src.n; j++) { if (src.kind[j] !== 1) continue; const p0 = src.fy[j] * w + src.fx[j]; if (comp[p0] >= 0) continue; const id = comps.length, list = [], st = [p0]; comp[p0] = id;
      while (st.length) { const p = st.pop(); list.push(kindAt[p]); const x = p % w, y = (p / w) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= w || yy >= fh) continue; const q = yy * w + xx; if (kindAt[q] >= 0 && comp[q] < 0) { comp[q] = id; st.push(q); } } } if (list.length >= 12) comps.push(list); }
    const walk = []; for (let i = 0; i < sc.walk.length; i++) if (sc.walk[i]) walk.push(i); const heroes = [0.1, 0.5, 0.9].map((q) => { const i = walk[Math.floor(q * (walk.length - 1))]; return [i % sc.Wc + 0.5, ((i / sc.Wc) | 0) + 0.5]; });
    for (const K of [0, 0.5, 1]) for (const mode of ['lean', 'tail']) { let ref = null;
      for (const opt of ['default', 'W', 'G', 'F']) { let hullPx = 0, bg = 0, bad = 0, extra = 0, ms = 0, ncap = 0, swept = 0, strU = 0, dark = 0;
        for (const hero of heroes) { const t0 = Date.now(), L = layerV(sc, fl, base, rm, src, { k: K, mode, hero }, opt); let { rgba, touched, F } = L;
          if (opt === 'default') { const P0 = PR.layer(sc, fl, base, rm, src, 0, { k: K, mode, hero }); if (K > 0) { let d = 0; for (let i = 0; i < rgba.length; i++) if (rgba[i] !== P0.rgba[i]) d++; if (d) throw new Error('copy of the sweep differs from PR.layer: ' + d + ' bytes'); } }
          if (opt === 'F') for (const list of comps) { if (K <= 0) break; const pts = []; let R = 0, G = 0, B = 0; for (const j of list) { const x = src.fx[j], y = src.fy[j]; pts.push([x, y], [x + F.du[j], y + F.dv[j]]); R += base.rgba[(y * w + x) * 4]; G += base.rgba[(y * w + x) * 4 + 1]; B += base.rgba[(y * w + x) * 4 + 2]; }
            R /= list.length; G /= list.length; B /= list.length; hullPixels(hull(pts), w, fh, (x, y) => { const di = y * w + x; if (!touched[di] && !src.str[di] && !src.prot[di] && rm.inp.ids[(y + D.HYP.CROP) * rm.inp.W + x + D.HYP.CROP] !== 7) { const o4 = di * 4; rgba[o4] = R; rgba[o4 + 1] = G; rgba[o4 + 2] = B; touched[di] = 1; } }); }
          ms += Date.now() - t0;
          if (opt === 'default') { L.def = touched; } 
          const defT = opt === 'default' ? touched : (ref ? ref[heroes.indexOf(hero)] : null); if (opt === 'default') { ref = ref || []; ref[heroes.indexOf(hero)] = touched; }
          if (defT && opt !== 'default') for (let i = 0; i < touched.length; i++) if (touched[i] && !defT[i]) extra++;
          // the metric uses the DEFAULT sweep's place of the caps and counts what the option left as background
          for (const list of comps) { if (K <= 0) continue; const pts = list.map((j) => [src.fx[j] + F.du[j], src.fy[j] + F.dv[j]]), poly = hull(pts); let hp = 0, b = 0, cl = 0; for (const j of list) { const o4 = (src.fy[j] * w + src.fx[j]) * 4; cl += 0.299 * base.rgba[o4] + 0.587 * base.rgba[o4 + 1] + 0.114 * base.rgba[o4 + 2]; } cl /= list.length; hullPixels(poly, w, fh, (x, y) => { hp++; const di = y * w + x, o4 = di * 4, L = 0.299 * rgba[o4] + 0.587 * rgba[o4 + 1] + 0.114 * rgba[o4 + 2]; if (touched[di]) swept++; else if (src.str[di]) strU++; else b++; if (L < cl - 40) dark++; }); if (hp) { hullPx += hp; bg += b; ncap++; if (b / hp > 0.1) bad++; } } }
        const row = { room: r, k: K, mode, opt, caps: ncap, hullPx, bg, pct: hullPx ? +(100 * bg / hullPx).toFixed(2) : 0, bad, extra, swept, strU, dark, ms: Math.round(ms / heroes.length) }; out.push(row);
        console.log(`${r} | ${K} | ${mode} | ${opt} | ${ncap} | ${hullPx} | ${bg} | ${row.pct} | ${bad} | ${opt === 'default' ? '-' : extra} | ${swept} | ${strU} | ${dark} | ${row.ms}`); } } }
  const ji = process.argv.indexOf('--json'); if (ji > 0) fs.writeFileSync(process.argv[ji + 1], JSON.stringify(out));
  process.exit(0);
})();
