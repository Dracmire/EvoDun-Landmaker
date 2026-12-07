/* STAGE 5 (mode 7), V20b DIAGNOSTIC (no change of behaviour): the stairs against the sub-terrace height, per connector, on the five rooms. [U]'s page settings: tiles per H 1.5, terrace 3.25 (terH 4.875), pillar 2, exag 1 / 3.
   Per subF (0.13 / 0.18 / 0.22 and 0.30, the effective sub-terrace is min(subF terH, terH / (subs + climb - 0.5))), exag, room and connector: the DAC3 variant (cut into the high terrace / built up on the low one), columns (got of requested),
   rows got (of wanted), and the VISIBLE share in the flat frame: the pixels of the stair that the painter shows (class 3 on the tiles of its footprint) over the pixels it shows in the same scene WITHOUT walls and pillars
   (its projected area, only the terrain still hides it), and what covers the rest (class of the pixel that is on top: wall / rail, pillar, floor of a higher terrace).
     NODE_PATH=$(npm root -g) node tools/s5_v20_stairs_subf.js [--json out.json] [--rooms 27,20,17,6,5] [--subf 0.13,0.18,0.22,0.3] [--exag 1,3] */
const fx = require('./s5_fixture.js');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
(async () => {
  const ROOMS = arg('rooms', '27,20,17,6,5').split(',').map(Number), SUBF = arg('subf', '0.13,0.18,0.22,0.3').split(',').map(Number), EXAG = arg('exag', '1,3').split(',').map(Number), TERH = 3.25 * 1.5, out = [];
  const CLN = ['bg', 'floor', 'floor', 'stair', 'wall/rail', 'pillar', 'door'];
  console.log('subF (eff subH/terH) | exag | room | readout (narrowed / fills) | connector: variant, cols got/req, rows got/wanted | visible px / projected px (%) | covered by');
  for (const subF of SUBF) {
    const f = await fx.setup(['render', 'curves', 's5/paint', 's5/model'], { terH: TERH, subH: +(subF * TERH).toFixed(4) }), { E, S, P, route } = f, SC = E.s5.scene, PNT = E.s5.paint, eff = E.subHeight(P) / TERH;
    const PAGE = { terH: TERH, subH: P.subH, direct: true, stairFit: true, relief: true, treads: true, treadsN: 3, rails: true, railW: 3, talud: true, taludPillar: 0.7, taludWall: 1, taludOverlap: true, taludSub: true, taludSubK: 1, pillarRule: true, pillarGap: 6, stairLen: 0.75, conv: 'fondo', route };
    for (const exag of EXAG) for (const room of ROOMS) {
      const sc = SC.build(S, room, { ...PAGE, exag }), fl = PNT.flat(sc), s0 = SC.build(S, room, { ...PAGE, exag, walls: false }), f0 = PNT.flat(s0), Wc = sc.Wc, dr = sc.paint.OFF - s0.paint.OFF, Wp = sc.paint.Wp, Hp = sc.paint.Hp, W0 = s0.paint.Wp, H0 = s0.paint.Hp;
      const rows = [];
      for (const e of sc.connectors) { const rec = S.stairs[e.k] || {}, base = { k: e.k, variant: rec.mode === 'fill' ? 'built up (low terrace)' : rec.mode === 'cut' ? 'cut (high terrace)' : String(rec.mode), colsGot: rec.cols ? rec.cols.length : null, colsReq: rec.requested, narrowed: !!rec.narrowed };
        if (!e.fits) { rows.push({ ...base, fits: false }); continue; }
        const set = new Set(e.footprint.map(([x, y]) => y * Wc + x)), n = e.rows[1] - e.rows[0] + 1; let vis = 0, proj = 0; const cov = {};
        for (let p = 0; p < f0.cls.length; p++) { if (!f0.face[p] || f0.cls[p] !== 3 || !set.has(f0.tid[p])) continue; proj++; const r0 = (p / W0) | 0, c0 = p % W0, r1 = r0 + dr, p1 = r1 * Wp + c0;
          if (r1 < 0 || r1 >= Hp || c0 >= Wp) { cov.out = (cov.out || 0) + 1; continue; }
          if (fl.face[p1] && fl.cls[p1] === 3 && set.has(fl.tid[p1])) vis++; else { const k = fl.face[p1] ? CLN[fl.cls[p1]] : 'bg'; cov[k] = (cov[k] || 0) + 1; } }
        rows.push({ ...base, fits: true, rowsGot: n, rowsWanted: e.lenInfo ? e.lenInfo.wanted : n, widthCols: e.cols[1] - e.cols[0] + 1, vis, proj, visPct: proj ? +(100 * vis / proj).toFixed(1) : null, covered: cov }); }
      const si = S.stairInfo, o = { subF, effSubF: +eff.toFixed(3), exag, room, narrowed: si.narrowed, fills: si.fills, placed: si.placed, rows }; out.push(o);
      console.log(`${subF} (${o.effSubF}) | ${exag} | ${room} | ${si.narrowed} narrowed / ${si.fills} built up | ` + rows.map((r) => r.fits ? `#${r.k} ${r.variant}, ${r.colsGot}/${r.colsReq}${r.narrowed ? ' narrowed' : ''}, rows ${r.rowsGot}/${r.rowsWanted} | ${r.vis}/${r.proj} (${r.visPct}%) | ${JSON.stringify(r.covered)}` : `#${r.k} NOT PLACED`).join('  ;  '));
    }
  }
  const ji = process.argv.indexOf('--json'); if (ji > 0) require('fs').writeFileSync(process.argv[ji + 1], JSON.stringify(out));
})();
