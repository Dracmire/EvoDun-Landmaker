/* STAGE 5 (mode 7), V15 X4: how many steps of the floor show a FACE, per row and per direction (informative, nothing is asserted; no browser).
     node tools/s5_step_faces.js [--effects]
   For every pair of 4-neighbour floor tiles (class 1 / 2) whose heights differ, the HIGHER tile carries the face of the step on the side of the lower one. A step is a SUB-terrace step when both tiles are in the same terrace, a TERRACE step otherwise.
   Per row (c | fondo | piso) and per direction of the face (south, east = the faces the camera of the new rows sees; west, north = the faces that look away: the step is hidden behind the higher tile or edge-on):
     geometric = T.vis(n) (the face faces the camera)   drawn = tile H has pixels of that face in the final id buffer (south: face 2, east / west: face 3).
   Round 2 (V15 X4 close, T2a): with --effects a fifth number per direction, b = the steps that have a plate BAND beside them (the lip, flat.plate 3, on the edge of the higher tile on that side, or the rim, flat.plate 1, on the lower tile next to it; read back through T), and "with face or band" = the steps with a face in the buffer + the steps of the W / N sides that have a band, over all the steps.
   --only 17 | 6 | union restricts the count to that scene.
   With --effects the page's effects (plates, talud, treads, rails) are ON in the scene options; without it the same options as the sheets of X3 (effects off). Also prints the number of distinct floor tones per level (the D13 measure). */
(async () => {
  const withFx = process.argv.includes('--effects');
  const fx = await require('./s5_fixture.js').setup(['s5/paint']), { E, S, terH, route, IDS } = fx, SC = E.s5.scene, PNT = E.s5.paint;
  const FLAT = { relief: true, talud: false, taludOverlap: false, taludSub: false, plates: false, rails: false, treads: false, stairFit: true, direct: true, pillarRule: true, roomTint: true, roomTintK: 0.4 };
  const FX = { ...FLAT, talud: true, taludOverlap: true, plates: true, rails: true, treads: true };
  const ROWS = ['c', 'fondo', 'piso'], DIRS = [['S', 0, 1], ['E', 1, 0], ['W', -1, 0], ['N', 0, -1]];
  const tot = {}, MIN = 0.5, WPX = 1 / 16;
  const oi = process.argv.indexOf('--only'), only = oi > 0 ? process.argv[oi + 1] : null;   // --only 17 | 6 | union: one scene instead of the five rooms + union summed
  for (const id of only ? [only === 'union' ? 'union' : +only] : [...IDS, 'union']) for (const row of ROWS) {
    const sc = SC.build(S, id === 'union' ? IDS : id, { terH, ps: 2, route, ...(withFx ? FX : FLAT), ...(row !== 'c' ? { conv: row } : {}) }), fl = PNT.flat(sc), { Wc, Hc } = sc, T = E.s5.xform.make(row, { ps: 2 });
    const has = new Map(); for (let p = 0; p < fl.face.length; p++) if (fl.face[p] >= 2 && fl.tid[p] >= 0) { const k = fl.tid[p] * 4 + fl.face[p]; has.set(k, true); }
    const band = new Set(); if (withFx && row !== 'c' && fl.plate) { const sT = sc.T, flo = (j) => !Number.isNaN(sc.HT[j]) && (sc.CL[j] === 1 || sc.CL[j] === 2);
      for (let p = 0; p < fl.plate.length; p++) { const m = fl.plate[p]; if ((m !== 1 && m !== 3) || fl.tid[p] < 0) continue; const t = fl.tid[p], x = t % Wc, y = (t / Wc) | 0, h = sc.HT[t], q = sT.invAtZ((p % fl.Wp) + 0.5, ((p / fl.Wp) | 0) + 0.5, h), fx0 = q[0] - x, fy0 = q[1] - y;
        let bk = -1, bd = Infinity; for (let k = 0; k < 4; k++) { const dx = DIRS[k][1], dy = DIRS[k][2], xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= Wc || yy >= Hc) continue; const j = yy * Wc + xx; if (!flo(j)) continue; const dd = Math.max(0, dx > 0 ? 1 - fx0 : dx < 0 ? fx0 : dy > 0 ? 1 - fy0 : fy0);
          if (m === 3 && sc.HT[j] <= h - MIN + 1e-9 && dd <= WPX && dd < bd) { bd = dd; bk = k; } if (m === 1 && sc.HT[j] >= h + MIN - 1e-9 && dd < bd) { bd = dd; bk = k; } }
        if (bk < 0) continue; const dx = DIRS[bk][1], dy = DIRS[bk][2]; if (m === 3) band.add(t * 4 + bk); else { const j = (y + dy) * Wc + x + dx, k2 = DIRS.findIndex((d) => d[1] === -dx && d[2] === -dy); band.add(j * 4 + k2); } } }
    const key = (s, d) => `${row}|${s}|${d}`;
    for (let i = 0; i < Wc * Hc; i++) { if (!sc.walk[i] || (sc.CL[i] !== 1 && sc.CL[i] !== 2)) continue; const x = i % Wc, y = (i / Wc) | 0;
      for (const [d, dx, dy] of DIRS) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= Wc || yy >= Hc) continue; const j = yy * Wc + xx; if (!sc.walk[j] || (sc.CL[j] !== 1 && sc.CL[j] !== 2)) continue;
        if (!(sc.HT[i] - sc.HT[j] > 1e-6)) continue;   // i is the higher tile; the face is on its side d
        const kind = sc.ter[i] === sc.ter[j] ? 'sub' : 'terrace', geo = row === 'c' ? d === 'S' : T.vis(dx, dy), drawn = row === 'c' ? d === 'S' && has.has(i * 4 + 2) : (d === 'S' ? has.has(i * 4 + 2) : (d === 'E' || d === 'W') && has.has(i * 4 + 3) && ((d === 'W') === (sc.sideDir === -1)));
        for (const k of [key(kind, d), key(kind, 'all'), key('both', d), key('both', 'all')]) { const o = tot[k] || (tot[k] = { n: 0, geo: 0, drawn: 0, band: 0, either: 0 }); o.n++; if (geo) o.geo++; if (drawn) o.drawn++; const bd2 = band.has(i * 4 + DIRS.findIndex((q) => q[0] === d)); if (bd2) o.band++; if (drawn || ((d === 'W' || d === 'N') && bd2)) o.either++; } } }
  }
  console.log(`STEP FACES (${withFx ? 'effects ON' : 'effects off'}), five rooms + union summed (a union step is counted again: use the rows as ratios). kind | direction: steps / facing the camera (geometric) / face pixels in the buffer${withFx ? ' / b = steps with a plate band (rim or lip) beside them' : ''}`);
  for (const row of ROWS) for (const kind of ['sub', 'terrace', 'both']) { const parts = ['S', 'E', 'W', 'N', 'all'].map((d) => { const o = tot[`${row}|${kind}|${d}`] || { n: 0, geo: 0, drawn: 0, band: 0 }; return `${d} ${o.n}/${o.geo}/${o.drawn}` + (withFx && row !== 'c' ? `/b${o.band}` : ''); }); const a = tot[`${row}|${kind}|all`] || { n: 0, geo: 0, drawn: 0, either: 0 }; console.log(`  ${row.padEnd(5)} ${kind.padEnd(7)} ${parts.join('  ')}   visible ${a.n ? (100 * a.drawn / a.n).toFixed(0) : 0} %` + (withFx && row !== 'c' ? `   with face or band ${a.n ? (100 * a.either / a.n).toFixed(0) : 0} %` : '')); }
  // tones per level (D13): distinct floor-top colours per level of each room, five rooms summed
  for (const row of ROWS) { let lv = 0, tones = 0; for (const id of IDS) { const sc = SC.build(S, id, { terH, ps: 2, route, ...(withFx ? FX : FLAT), ...(row !== 'c' ? { conv: row } : {}) }), fl = PNT.flat(sc), by = new Map();
      for (let p = 0; p < fl.face.length; p++) if (fl.face[p] === 1) { const k = fl.tid[p]; if (sc.CL[k] !== 1 && sc.CL[k] !== 2) continue; const h = sc.HT[k].toFixed(6); const s = by.get(h) || new Set(); s.add([0, 1, 2].map((q) => Math.round(fl.rgb[p * 3 + q])).join('/')); by.set(h, s); }
      const sig = new Set(); for (const [h, s] of by) sig.add(sc.ter[[...Array(sc.Wc * sc.Hc).keys()].find((k) => sc.walk[k] && sc.HT[k].toFixed(6) === h)] + '|' + [...s].sort().join(';')); lv += by.size; tones += sig.size; }
    console.log(`  tones ${row.padEnd(5)}: ${lv} floor levels (heights) -> ${tones} distinct (terrace | colour set) in the five rooms`); }
  process.exit(0);
})();
