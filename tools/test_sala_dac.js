/* STAGE 3 · THREE DAC3 ROOMS AS MAQUETAS (src/s3/sala_dac.js, tools/sala_dac_lib.js, data/stage3_sala_dac_<id>.json; go "tres salas DAC en HD-2D"), no browser.
   (a) the window and the orientation of the brief (27 Hub 180, 6 Z 90, 5 X 90; sizes 42 x 29, 56 x 53, 28 x 17 tiles); (b) the frozen files equal a rebuild byte for byte (`export_sala_dac.js --check`); (c) FIDELITY per room: every cell has the height of its DAC3 tile x 2 after the turn
   (an INDEPENDENT inverse of the turn written here), the walkable cells are 4 x the walkable tiles of the room (floor + stair tiles of the room), the turn is a rotation (the look vector goes to (0, -1), the orientation is kept) and the classes follow the rules; (d) WALKING: a drop between two terraces blocks,
   a stair lets the player pass (room 6, the only room of the three with stairs), the cells reachable by `paso` stay inside the DAC3 graph; (e) the files "do not touch" are identical to origin/main; (f) two MUTATIONS that must fail: a mirrored turn, heights not scaled.
     node tools/test_sala_dac.js */
const fs = require('fs'), cp = require('child_process'), L = require('./sala_dac_lib.js');
let pass = 0, fail = 0; const ok = (n, c, x) => { if (c) { pass++; console.log('PASS ' + n); } else { fail++; console.log('FAIL ' + n, x === undefined ? '' : JSON.stringify(x).slice(0, 400)); } };
const BRIEF = { 27: { dir: 'Hub', yaw: 180, size: [42, 29] }, 6: { dir: 'Z', yaw: 90, size: [56, 53] }, 5: { dir: 'X', yaw: 90, size: [28, 17] } };
(async () => {
  const { E, S, P, orient } = await L.setup(), D = E.s3.salaDac, nb = E.s3.walkGraph(S, P), SW = S.W;
  const walkTile = (i) => !S.block[i] && E.s3.tileWalkable(S, i);
  // the inverse of the turn, written independently: n quarter turns of (x, y) -> (h - 1 - y, x) on the crop; given a cell of the final grid, the crop tile it came from
  const origin = (conv, tx, ty) => { let x = tx, y = ty, w = conv.tileW, h = conv.tileH; for (let t = 0; t < conv.turns; t++) { /* undo one turn: the grid is now w x h and (x, y) = (h0 - 1 - y0, x0) with w = h0: so x0 = y and y0 = w - 1 - x */ const nx = y, ny = w - 1 - x, w0 = h, h0 = w; x = nx; y = ny; w = w0; h = h0; } return [x, y]; };
  // (a)
  for (const id of Object.keys(BRIEF)) { const r = orient.byId.get(+id), b = BRIEF[id]; ok(`(a) room ${id}: ${r.dir}, yaw ${r.yaw} as in the brief`, r.dir === b.dir && r.yaw === b.yaw, [r.dir, r.yaw]); }
  // (b)
  const chk = cp.spawnSync('node', [require('path').join(__dirname, 'export_sala_dac.js'), '--check'], { encoding: 'utf8' });
  ok('(b) `export_sala_dac.js --check`: the three frozen files equal a rebuild byte for byte', chk.status === 0 && (chk.stdout.match(/^SAME/gm) || []).length === 3, chk.stdout);
  const run = (id) => D.convert(S, P, orient, id);
  const fidelity = (id, tag) => {
    const c = run(id), a = c.a, bad = { h: 0, cls: 0, walk: 0, tile: 0 }; let nWalkTiles = 0, nStairTiles = 0;
    for (let i = 0; i < SW * S.H; i++) if (S.roomMap[i] === id && walkTile(i)) { nWalkTiles++; if (S.carved[i]) nStairTiles++; }
    for (let ty = 0; ty < c.tileH; ty++) for (let tx = 0; tx < c.tileW; tx++) {
      const [ox, oy] = origin(c, tx, ty), sx = c.crop.x0 + ox, sy = c.crop.y0 + oy, k = ty * c.tileW + tx, i = sx >= 0 && sy >= 0 && sx < SW && sy < S.H ? sy * SW + sx : -1;
      if ((c.srcTile[k] >= 0 ? c.srcTile[k] : -1) !== i) bad.tile++;
      for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) { const q = (ty * 2 + dy) * c.Wc + tx * 2 + dx, cl = a.clase[q];
        if (i < 0 || S.void[i]) { if (cl !== 0) bad.cls++; continue; }
        const exp = walkTile(i) ? (S.carved[i] ? 2 : 1) : 3; if (cl !== exp) bad.cls++;
        if (Math.abs(a.altura[q] - 2 * S.levelH[S.fine[i]]) > 1e-4) bad.h++;
        if ((a.caminable[q] === 1) !== (S.roomMap[i] === id && exp !== 3)) bad.walk++; } }
    const walkCells = a.caminable.reduce((s, v) => s + v, 0);
    return { c, bad, walkCells, nWalkTiles, nStairTiles };
  };
  for (const id of Object.keys(BRIEF)) {
    const f = fidelity(+id), c = f.c, b = BRIEF[id];
    ok(`(c) room ${id}: the room box is ${b.size[0]} x ${b.size[1]} tiles`, c.roomBox.w === b.size[0] && c.roomBox.h === b.size[1], [c.roomBox.w, c.roomBox.h]);
    ok(`(c) room ${id}: crop = box + 12 tiles each side, ${c.Wc} x ${c.Hc} cells (2 per tile)`, c.crop.w === b.size[0] + 24 && c.crop.h === b.size[1] + 24 && c.Wc * c.Hc === c.tileW * c.tileH * 4 && D.MARGIN === 12, [c.crop, c.Wc, c.Hc]);
    ok(`(c) room ${id}: every cell has the height of its DAC3 tile x 2 and the class of its rule (0 differences of ${c.Wc * c.Hc})`, f.bad.h === 0 && f.bad.cls === 0 && f.bad.tile === 0 && f.bad.walk === 0, f.bad);
    ok(`(c) room ${id}: walkable cells ${f.walkCells} = 4 x ${f.nWalkTiles} walkable tiles of the room (floor + ${f.nStairTiles} stair tiles)`, f.walkCells === 4 * f.nWalkTiles, [f.walkCells, f.nWalkTiles]);
    // a rotation: the look vector of the yaw goes to (0, -1) and the orientation is kept (two source tiles one step apart along look, and along the right-hand vector)
    const pos = (si) => { for (let k = 0; k < c.srcTile.length; k++) if (c.srcTile[k] === si) return [k % c.tileW, (k / c.tileW) | 0]; return null; };
    const cx = c.roomBox.x0 + (c.roomBox.w >> 1), cy = c.roomBox.y0 + (c.roomBox.h >> 1), look = E.orient.lookOf(c.yaw), right = [-look[1], look[0]];   // r = (-f.y, f.x), the screen's right of Stage (planes.js)
    const A = pos(cy * SW + cx), B = pos((cy + look[1]) * SW + cx + look[0]), R = pos((cy + right[1]) * SW + cx + right[0]);
    const vl = [B[0] - A[0], B[1] - A[1]], vr = [R[0] - A[0], R[1] - A[1]], det = vl[0] * vr[1] - vl[1] * vr[0], detSrc = look[0] * right[1] - look[1] * right[0];
    ok(`(c) room ${id}: the look vector (${look}) becomes (0, -1) and the turn keeps the orientation (determinant ${det} = the one before ${detSrc}: not a mirror)`, vl[0] === 0 && vl[1] === -1 && det === detSrc, { vl, vr, det, detSrc });
  }
  // (d) walking
  {
    const c = run(6), a = c.a, Wc = c.Wc, W = Wc, bits = D.BITS, srcOf = (cx, cy) => c.srcTile[Math.floor(cy / 2) * c.tileW + Math.floor(cx / 2)];
    let drops = 0, dropsBlocked = 0, stairs = 0, stairsOpen = 0, climbOver = 0;
    for (let cy = 0; cy < c.Hc; cy++) for (let cx = 0; cx < Wc - 1; cx++) { const q = cy * Wc + cx, q2 = q + 1; if (!a.caminable[q] || !a.caminable[q2] || Math.floor(cx / 2) === Math.floor((cx + 1) / 2)) continue;
      const i = srcOf(cx, cy), j = srcOf(cx + 1, cy), open = (a.paso[q] & bits.E) !== 0, graph = nb(i).indexOf(j) >= 0, dh = Math.abs(a.altura[q] - a.altura[q2]);
      if (open !== graph) climbOver++;
      if (a.clase[q] === 2 || a.clase[q2] === 2) { stairs++; if (open) stairsOpen++; }
      else if (dh > 1e-4 && S.ter[i] !== S.ter[j]) { drops++; if (!open) dropsBlocked++; } }
    ok(`(d) room 6: every drop between two terraces without a stair blocks (${dropsBlocked} of ${drops}), ${stairsOpen} of ${stairs} cell pairs on a stair are open, and every step equals the DAC3 walking graph (${climbOver} differences)`, drops > 0 && dropsBlocked === drops && stairs > 0 && climbOver === 0, { drops, dropsBlocked, stairs, stairsOpen, climbOver });
    // the walk: from the hero's cell, the reachable cells by `paso` cover the room's DAC3 component and never skip a level
    const seen = new Uint8Array(c.Wc * c.Hc), q0 = []; let start = -1; { let best = 1e18; for (let q = 0; q < a.caminable.length; q++) if (a.caminable[q]) { const d = (q % Wc - Wc / 2) ** 2 + (((q / Wc) | 0) - c.Hc / 2) ** 2; if (d < best) { best = d; start = q; } } }
    seen[start] = 1; q0.push(start); let maxStep = 0;
    while (q0.length) { const q = q0.pop(), x = q % Wc, y = (q / Wc) | 0; for (const [bit, dx, dy] of [[bits.N, 0, -1], [bits.S, 0, 1], [bits.E, 1, 0], [bits.W, -1, 0]]) { if (!(a.paso[q] & bit)) continue; const nq = (y + dy) * Wc + x + dx; if (!a.caminable[nq] || seen[nq]) continue; seen[nq] = 1; q0.push(nq); maxStep = Math.max(maxStep, Math.abs(a.altura[nq] - a.altura[q])); } }
    const reach = seen.reduce((s, v) => s + v, 0), levels = new Set(); for (let q = 0; q < seen.length; q++) if (seen[q]) levels.add(a.altura[q].toFixed(3));
    ok(`(d) room 6: from the middle the player reaches ${reach} cells on ${levels.size} heights, no single step is higher than ${maxStep.toFixed(2)} cells (a stair tread / sub-terrace, not a terrace of ${(2 * P.terH).toFixed(0)})`, reach > 0 && maxStep < 2 * P.terH && levels.size > 1, { reach, maxStep, levels: levels.size });
  }
  // (e)
  { const names = ['src/shape.js', 'src/rooms.js', 'src/roomtypes.js', 'src/pocket.js', 'src/s3/shape.js', 'src/s3/rooms.js', 'src/s3/roomtypes.js', 'src/s3/pocket.js', 'src/orient.js', 'data/proto_maqueta_5f.json', 'data/proto_maqueta_5f_etiquetas.json', 'data/camara_v2.json'];
    const r = cp.spawnSync('git', ['diff', '--stat', 'origin/main', '--', ...names], { cwd: L.ROOT, encoding: 'utf8' });
    ok('(e) the files of "do not touch" have no difference with origin/main' + (r.status ? ' (git unavailable: ' + r.stderr.trim() + ')' : ''), r.status === 0 && r.stdout.trim() === '', r.stdout); }
  // (f) mutations
  { const good = (id) => { const f = fidelity(id), c = f.c; return f.bad.h === 0 && f.bad.cls === 0 && f.bad.tile === 0 && f.bad.walk === 0 && f.walkCells === 4 * f.nWalkTiles; };
    D.hooks.mirror = true; const mirrored = [27, 6, 5].map((id) => { try { return good(id); } catch (e) { return false; } }); const look = (() => { const c = run(6); return c.turns; })(); D.hooks.mirror = false;
    ok('(f) MUTATION mirrored turn: the fidelity check FAILS in every room that is turned (6, 5) ', mirrored[1] === false && mirrored[2] === false, mirrored);
    // the mirror keeps the look vector in the wrong place: room 6 with the mirrored turn is a reflection (determinant -1)
    D.hooks.mirror = true; { const c = run(6), pos = (si) => { for (let k = 0; k < c.srcTile.length; k++) if (c.srcTile[k] === si) return [k % c.tileW, (k / c.tileW) | 0]; }; const cx = c.roomBox.x0 + 5, cy = c.roomBox.y0 + 5, A = pos(cy * SW + cx), B = pos(cy * SW + cx + 1), R = pos((cy + 1) * SW + cx), det = (B[0] - A[0]) * (R[1] - A[1]) - (B[1] - A[1]) * (R[0] - A[0]); ok('(f) MUTATION mirrored turn: the determinant is -1 (a reflection)', det === -1, det); } D.hooks.mirror = false;
    D.hooks.noScale = true; const flat = [27, 6, 5].map((id) => good(id)); D.hooks.noScale = false;
    ok('(f) MUTATION heights not scaled: the fidelity check FAILS in the three rooms', flat.every((v) => v === false), flat);
    ok('(f) without the hooks the three rooms pass again', [27, 6, 5].every((id) => good(id))); }
  console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})();
