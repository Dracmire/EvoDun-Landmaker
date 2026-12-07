/* STAGE 5 (mode 7), V20b DIAGNOSTIC (no change of behaviour): the DOUBLE EDGE of the depth pass in displaced poses, measured on the mechanism and not on the luma.
   Cause under test: the J flag of the jump edges is dilated by 1 px (`J3 = morph(J, ...)`) on BOTH sides of a depth jump; in a displaced pose the near side moves and the far side stays, the gap between them is filled by the crack fill (which carries no J),
   so the edge line splits in two. Measure: for every horizontal / vertical position across a Z jump of the WARPED frame (|du| / max u > 0.1 between neighbours), the number of separate runs of jmp > 0.3 in a window of 10 px around it: 0 / 1 / 2+ runs.
   Options (patched on the source text of depth.js in a vm; the page is not changed):  O1 J without the dilation (a line of 1 px, on the near side only);  O2 the dilation stays but is clipped to the near surface (a dilated pixel across the jump, |lz difference| > JUMP_LN of the J pixel, is dropped).
   Also: the same pose (0, 0) change in pixels of the finished frame with the page's KW (what the option costs at rest), and the luma hairline counts of tools/s5_v20_hairline.js.
     NODE_PATH=$(npm root -g) node tools/s5_v20_dedge.js [--rooms 27,20,17,6,5] [--json out.json] */
const fs = require('fs'), path = require('path'), vm = require('vm');
const fx = require('./s5_fixture.js'), H16 = require('./s5_v16_hashes.js');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
(async () => {
  const f = await fx.setup(['render', 'curves', 's5/paint', 's5/depth']), { E, S, P, terH, route } = f, SC = E.s5.scene, PNT = E.s5.paint, ROOMS = arg('rooms', '27,20,17,6,5').split(',').map(Number);
  const PAGE = { terH, subH: P.subH, direct: true, stairFit: true, relief: true, treads: true, treadsN: 3, rails: true, railW: 3, talud: true, taludPillar: 0.7, taludWall: 1, taludOverlap: true, taludSub: true, route, ...H16.BASE, ...H16.FXO, conv: 'fondo' };
  const POSES = [[-1, 0.5], [-1, -0.5], [1, 0.5], [1, -0.5], [-1, 0], [1, 0]], KW = { ...H16.KW }, SRC = fs.readFileSync(path.join(__dirname, '../src/s5/depth.js'), 'utf8');
  const J3 = 'const J3 = morph(J, W, H, 1, true)'; if (!SRC.includes(J3)) throw new Error('anchor missing');
  const O2 = 'const J3 = (() => { const D1 = morph(J, W, H, 1, true); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (!D1[i] || J[i]) continue; let bad = true; for (let dy = -1; dy <= 1 && bad; dy++) for (let dx = -1; dx <= 1; dx++) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue; const j = yy * W + xx; if (J[j] && Math.abs(lz[i] - lz[j]) <= HYP.JUMP_LN) { bad = false; break; } } if (bad) D1[i] = 0; } return D1; })()';
  const VARIANTS = [['default (J dilated 1 px, both sides)', null], ['O1: J without dilation', 'const J3 = J'], ['O2: dilation clipped to the near surface', O2]];
  const load = (v) => { vm.runInThisContext(v ? SRC.replace(J3, v) : SRC, { filename: 'src/s5/depth.js' + (v ? ' (variant)' : '') }); return E.s5.depth; };
  const scenes = ROOMS.map((r) => { const sc = SC.build(S, r, PAGE); return { room: r, sc, fl: PNT.flat(sc) }; }), out = [];
  const luma = (a, i) => 0.299 * a[i * 4] + 0.587 * a[i * 4 + 1] + 0.114 * a[i * 4 + 2];
  console.log('variant | room | pose | Z jumps | with 0 runs | 1 run | 2+ runs (double) | % double of the jumps that have an edge | jmp px (> 0.3) | dark hairlines (luma) | frame px changed at rest vs default');
  let rest = {};
  for (const [name, v] of VARIANTS) { const D = load(v);
    for (const s of scenes) { const rm = D.prepare(D.input(s.sc, s.fl, {})), r0 = D.fx(rm, 0, 0, { ...KW }); if (!v) rest[s.room] = r0.rgba.slice(); let chg = 0; if (v) for (let i = 0; i < r0.rgba.length; i += 4) if (r0.rgba[i] !== rest[s.room][i] || r0.rgba[i + 1] !== rest[s.room][i + 1] || r0.rgba[i + 2] !== rest[s.room][i + 2]) chg++;
      for (const [tx, ty] of POSES) { const fr = D.fx(rm, tx, ty, { ...KW }), w = D.warp(rm, tx, ty), Wf = rm.W, Hf = rm.H, { w: w2, h: h2, rgba } = fr, CR = (Wf - w2) / 2, zi = (x, y) => (y + CR) * Wf + x + CR;
        let jumps = 0, c0 = 0, c1 = 0, c2 = 0, jpx = 0, dk = 0;
        for (let y = 0; y < h2; y++) for (let x = 0; x < w2; x++) if (w.jmp[zi(x, y)] > 0.3) jpx++;
        for (let y = 6; y < h2 - 6; y++) for (let x = 6; x < w2 - 6; x++) for (const [dx, dy] of [[1, 0], [0, 1]]) { const ua = w.u[zi(x, y)], ub = w.u[zi(x + dx, y + dy)]; if (!(Math.abs(ua - ub) / Math.max(ua, ub, 1e-6) > 0.1)) continue; jumps++;
          let runs = 0, prev = false; for (let k = -4; k <= 5; k++) { const on = w.jmp[zi(x + k * dx, y + k * dy)] > 0.3; if (on && !prev) runs++; prev = on; } if (runs === 0) c0++; else if (runs === 1) c1++; else c2++; }
        for (let y = 2; y < h2 - 2; y++) for (let x = 2; x < w2 - 2; x++) for (const [dx, dy] of [[1, 0], [0, 1]]) { const a = (y - 2 * dy) * w2 + x - 2 * dx, b = (y + 2 * dy) * w2 + x + 2 * dx, p = y * w2 + x, ua = w.u[zi(x - 2 * dx, y - 2 * dy)], ub = w.u[zi(x + 2 * dx, y + 2 * dy)];
          if (!(Math.abs(ua - ub) / Math.max(ua, ub, 1e-6) > 0.1)) continue; if (luma(rgba, p) < Math.min(luma(rgba, a), luma(rgba, b)) - 12) dk++; }
        const row = { variant: name, room: s.room, pose: [tx, ty], jumps, c0, c1, c2, pctDouble: +(100 * c2 / Math.max(1, c1 + c2)).toFixed(1), jpx, dk, rest: chg }; out.push(row);
        console.log(`${name} | ${s.room} | (${tx}, ${ty}) | ${jumps} | ${c0} | ${c1} | ${c2} | ${row.pctDouble} | ${jpx} | ${dk} | ${chg}`); } } }
  load(null);
  const ji = process.argv.indexOf('--json'); if (ji > 0) fs.writeFileSync(process.argv[ji + 1], JSON.stringify(out));
  process.exit(0);
})();
