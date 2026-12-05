/* STAGE 5 (mode 7), V15 X4 round 2 (T2d / T3 ii): the ON-SCREEN size of three effects MEASURED ON THE PIXELS of the final picture (never read from a constant), in the row c, fondo and piso, so that "same size as the row c at ps 2" is a number.
   inset  = how many px the right edge of the top of a wall tile with a free east side moves left when the talud is on: per tile the mean over its pixel rows of (right-most top pixel of the build with the lean 0, the plain box) - (the same of the build with the lean on); median over tiles
            (intention: LEAN = WALLK * UNIT_CELLS * CELL = 2 px);
   rail   = width in px of the top strip of a rail: the mean over the tile rows of the run of rail pixels (paint.rail === 1, face 1) of a tile, median over tiles (intention: railW = 3 px);
   rim    = width in px of the rim band of a plate (flat.plate === 1) on the tiles whose higher neighbours are only on the x axis, the WIDEST run of the tile (a nearer higher plate hides part of the band row by row: the runs of one tile grow 1, 1, 2 ... 5 along its rows), median over tiles (intention: RIM = 5 px).
   Used by tools/test_scene25d_effects.js (E4: the medians within 0.5 px of the intention in fondo and piso) and printed by tools/s5_effects_measures.js. */
const med = (a) => { if (!a.length) return NaN; const s = a.slice().sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
exports.sizes = (fx, row, ids, FXO, BASE) => { const { E, S, terH, route, IDS } = fx, SC = E.s5.scene, PNT = E.s5.paint, out = { inset: [], rail: [], rim: [], rows: 0 };
  const opts = (o) => ({ terH, ps: 2, route, ...BASE, ...FXO, ...o, ...(row !== 'c' ? { conv: row } : {}) });
  for (const id of ids) { const sc = SC.build(S, id === 'union' ? IDS : id, opts({})), plain = SC.build(S, id === 'union' ? IDS : id, opts({ taludWall: 0 })), fl = PNT.flat(sc), W = sc.Wc, { tid, face, Wp, Hp } = sc.paint, p2 = plain.paint;
    if (p2.Wp !== Wp || p2.Hp !== Hp) throw new Error('the plain build has another frame: ' + id);
    const solid = (j) => sc.CL[j] === 4 || sc.CL[j] === 5, right = new Map(), rightP = new Map();   // per tile: [row] -> right-most top pixel
    for (let r = 0; r < Hp; r++) for (let c = 0; c < Wp; c++) { const p = r * Wp + c; if (face[p] === 1 && tid[p] >= 0 && sc.CL[tid[p]] === 4) { let m = right.get(tid[p]); if (!m) right.set(tid[p], m = new Map()); m.set(r, c); }
      if (p2.face[p] === 1 && p2.tid[p] >= 0 && plain.CL[p2.tid[p]] === 4) { let m = rightP.get(p2.tid[p]); if (!m) rightP.set(p2.tid[p], m = new Map()); m.set(r, c); } }
    for (const [i, m] of right) { const x = i % W; if (x + 1 >= W || solid(i + 1)) continue; const mp = rightP.get(i); if (!mp) continue; let s = 0, n = 0; for (const [r, c] of m) { if (mp.has(r)) { s += mp.get(r) - c; n++; } } if (n >= 6) out.inset.push(s / n); }
    // rail strips
    const rl = sc.paint.rail; if (rl) { const per = new Map(); for (let r = 0; r < Hp; r++) { let c = 0; while (c < Wp) { const p = r * Wp + c; if (rl[p] === 1 && face[p] === 1) { const t = tid[p]; let e = c; while (e + 1 < Wp && rl[r * Wp + e + 1] === 1 && face[r * Wp + e + 1] === 1 && tid[r * Wp + e + 1] === t) e++; let a = per.get(t); if (!a) per.set(t, a = []); a.push(e - c + 1); c = e + 1; } else c++; } }
      for (const [, a] of per) if (a.length >= 4) out.rail.push(a.reduce((x, y) => x + y, 0) / a.length); }
    // rim bands
    const pl = fl.plate; if (pl) { const MIN = sc.plates ? sc.plates.MIN_DROP : 0.5, fl2 = (j) => !Number.isNaN(sc.HT[j]) && (sc.CL[j] === 1 || sc.CL[j] === 2), per = new Map();
      for (let r = 0; r < Hp; r++) { let c = 0; while (c < Wp) { const p = r * Wp + c; if (pl[p] === 1) { const t = tid[p]; let e = c; while (e + 1 < Wp && pl[r * Wp + e + 1] === 1 && tid[r * Wp + e + 1] === t) e++; let a = per.get(t); if (!a) per.set(t, a = []); a.push(e - c + 1); c = e + 1; } else c++; } }
      for (const [i, a] of per) { if (a.length < 6) continue; const x = i % W, y = (i / W) | 0; let ox = 0, oy = 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const j = (y + dy) * W + x + dx; if (x + dx < 0 || y + dy < 0 || x + dx >= W || y + dy >= sc.Hc || !fl2(j)) continue; if (sc.HT[j] >= sc.HT[i] + MIN - 1e-9) { if (dx) ox++; else oy++; } } if (ox === 1 && oy === 0) out.rim.push(Math.max(...a)); } } }
  return { inset: { n: out.inset.length, median: med(out.inset) }, rail: { n: out.rail.length, median: med(out.rail) }, rim: { n: out.rim.length, median: med(out.rim), max: out.rim.length ? Math.max(...out.rim) : NaN } }; };
