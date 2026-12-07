/* STAGE 5 (mode 7), V20b DIAGNOSTIC (no change of behaviour): the double edge of the depth pass (Parallax) in displaced poses. Counts "hairline" pixels: a pixel next to a Z jump whose luma is OUTSIDE the range of the two pixels
   2 px away on both sides of the jump (light: > max + T; dark: < min - T; T = 12 of 255), in the cropped frame of E.s5.depth.fx with the page's KW (halo 0.4, edges on). The dark ones include the outline the J / C edges draw ON PURPOSE:
   they are reported apart. Also how many of the light hairlines sit on a pixel the warp covered only partly (cov < 1) or that the crack fill touched (cov < 0.5 or its dilation), which is the hypothesis (a disocclusion gap the ring-by-ring fill does not close).
   Fix options are measured by patching the source text of depth.js in a vm (the page is not changed): the mask of the crack fill from `cov < THR` and dilated R times (default: THR 0.5, R 1).
     NODE_PATH=$(npm root -g) node tools/s5_v20_hairline.js [--rooms 27,17,6] [--json out.json] */
const fs = require('fs'), path = require('path'), vm = require('vm');
const fx = require('./s5_fixture.js'), H16 = require('./s5_v16_hashes.js');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
(async () => {
  const f = await fx.setup(['render', 'curves', 's5/paint', 's5/depth']), { E, S, P, terH, route } = f, SC = E.s5.scene, PNT = E.s5.paint, ROOMS = arg('rooms', '27,20,17,6,5').split(',').map(Number), T = 12;
  const PAGE = { terH, subH: P.subH, direct: true, stairFit: true, relief: true, treads: true, treadsN: 3, rails: true, railW: 3, talud: true, taludPillar: 0.7, taludWall: 1, taludOverlap: true, taludSub: true, taludSubK: 1, pillarRule: true, pillarGap: 6, stairLen: 0.75, conv: 'fondo', route };
  const POSES = [[0, 0], [-1, 0.5], [-1, -0.5], [1, 0.5], [1, -0.5], [-1, 0], [1, 0]], KW = { ...H16.KW, ...JSON.parse(arg('kw', '{}')) }, SRC = fs.readFileSync(path.join(__dirname, '../src/s5/depth.js'), 'utf8');
  const FILL = 'fillMasked(P, morph(vm, W, H, 1, true), W, H)'; if (!SRC.includes(FILL)) throw new Error('anchor missing');
  const ONLY = arg('only', ''), VARIANTS0 = [['default (cov < 0.5, dilate 1)', null], ['A: dilate 2', [0.5, 2]], ['B: cov < 0.9', [0.9, 1]], ['C: cov < 0.9, dilate 2', [0.9, 2]], ['D: cov < 0.99, dilate 1', [0.99, 1]]], VARIANTS = ONLY ? VARIANTS0.slice(0, 1) : VARIANTS0;
  const load = (v) => { vm.runInThisContext(v ? SRC.replace(FILL, `fillMasked(P, morph(Uint8Array.from(cov, (c) => c < ${v[0]} ? 1 : 0), W, H, ${v[1]}, true), W, H)`) : SRC, { filename: 'src/s5/depth.js' + (v ? ' (variant)' : '') }); return E.s5.depth; };
  const scenes = ROOMS.map((r) => { const sc = SC.build(S, r, PAGE); return { room: r, sc, fl: PNT.flat(sc) }; }), out = [];
  const luma = (a, i) => 0.299 * a[i * 4] + 0.587 * a[i * 4 + 1] + 0.114 * a[i * 4 + 2];
  console.log('variant | room | pose | light hairlines | dark | light on cov<1 | light on filled | holes % | (pose 0,0 count is the baseline of the geometry itself)');
  for (const [name, v] of VARIANTS) { const D = load(v);
    for (const s of scenes) { const rm = D.prepare(D.input(s.sc, s.fl, {}));
      for (const [tx, ty] of POSES) { const fr = D.fx(rm, tx, ty, { ...KW }), w = D.warp(rm, tx, ty), { w: w2, h: h2, rgba } = fr, Wf = rm.W, CR = (Wf - w2) / 2, zi = (x, y) => (y + CR) * Wf + x + CR, Z = (x, y) => w.u[zi(x, y)];
        let lt = 0, dk = 0, ltPart = 0, ltFill = 0;
        for (let y = 2; y < h2 - 2; y++) for (let x = 2; x < w2 - 2; x++) for (const [dx, dy] of [[1, 0], [0, 1]]) {
          const a = (y - 2 * dy) * w2 + x - 2 * dx, b = (y + 2 * dy) * w2 + x + 2 * dx, p = y * w2 + x, ua = Z(x - 2 * dx, y - 2 * dy), ub = Z(x + 2 * dx, y + 2 * dy), up = Z(x, y);
          if (!(Math.abs(ua - ub) / Math.max(ua, ub, 1e-6) > 0.1)) continue;   // a Z jump across the pixel (> 10 % of u)
          const Lp = luma(rgba, p), La = luma(rgba, a), Lb = luma(rgba, b), mx = Math.max(La, Lb), mn = Math.min(La, Lb);
          if (Lp > mx + T) { lt++; const c = w.cov[zi(x, y)]; if (c < 1) ltPart++; if (c < 0.5) ltFill++; } else if (Lp < mn - T) dk++; }
        const row = { variant: name, room: s.room, pose: [tx, ty], light: lt, dark: dk, lightPartial: ltPart, lightFilled: ltFill, holesPct: +fr.holesPct.toFixed(3) }; out.push(row);
        console.log(`${name} | ${s.room} | (${tx}, ${ty}) | ${lt} | ${dk} | ${ltPart} | ${ltFill} | ${row.holesPct}`); } } }
  load(null);
  const ji = process.argv.indexOf('--json'); if (ji > 0) fs.writeFileSync(process.argv[ji + 1], JSON.stringify(out));
})();
