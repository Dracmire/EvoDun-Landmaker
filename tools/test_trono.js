/* STAGE 3 · THE THRONE OF ALIAHAN AS A MAQUETA (src/s3/sala_dac.js with cells 3 + the zones, tools/trono_lib.js, data/stage3_sala_trono.json; go "sala nueva en HD-2D, copia de la sala del trono de Aliahan"), no browser.
   (a) the frozen file equals a rebuild byte for byte and the three DAC rooms still do (`export_sala_dac.js --check`); (b) the room: zone NAVE, Hub yaw 0 (no turn), floor 30 x 20 tiles = 90 x 60 cells; (c) FIDELITY (independent of the converter): every cell has the height of its tile x 3,
   the walkable cells are 9 x the walkable tiles of the zone NAVE, every wall cell is a blocked tile, the cell classes follow the tile; (d) the player starts on the door tile (17, 23), and a walk by `paso` from the door reaches the throne tile and every walkable cell (the DAC3 graph);
   (e) the example `throne_aliahan_hd2d` is a DEEP COPY of `throne_aliahan` (no shared object or array) and changing the copy does not change the original; (f) the files "do not touch" have no diff against origin/main; (g) two MUTATIONS that must fail: heights unscaled and a mirrored turn.
     node tools/test_trono.js */
const fs = require('fs'), cp = require('child_process'), path = require('path'), L = require('./trono_lib.js');
let pass = 0, fail = 0; const ok = (n, c, x) => { if (c) { pass++; console.log('PASS ' + n); } else { fail++; console.log('FAIL ' + n, x === undefined ? '' : JSON.stringify(x).slice(0, 400)); } };
(async () => {
  const ctx = await L.setup(), { E, S, P } = ctx, D = E.s3.salaDac, zm = E.stage.zoneMap(S), nb = E.s3.walkGraph(S, P), SW = S.W, C = 3;
  const walkTile = (i) => !S.block[i] && E.s3.tileWalkable(S, i);
  // (a)
  const c1 = cp.spawnSync('node', [path.join(__dirname, 'export_trono.js'), '--check'], { encoding: 'utf8' }), c2 = cp.spawnSync('node', [path.join(__dirname, 'export_sala_dac.js'), '--check'], { encoding: 'utf8' });
  ok('(a) `export_trono.js --check`: data/stage3_sala_trono.json equals a rebuild byte for byte', c1.status === 0 && /^SAME/m.test(c1.stdout), c1.stdout);
  ok('(a) `export_sala_dac.js --check`: the three DAC files are byte-identical (the converter changes do not touch them)', c2.status === 0 && (c2.stdout.match(/^SAME/gm) || []).length === 3, c2.stdout);
  // (b)
  const run = (o) => L.convert(ctx, o), c = run(), a = c.a;
  ok(`(b) zone ${ctx.rec.id} = NAVE, ${ctx.rec.dir}, yaw ${c.yaw}, ${c.turns} turns (no turn)`, ctx.rec.dir === 'Hub' && c.yaw === 0 && c.turns === 0, [ctx.rec.dir, c.yaw]);
  ok(`(b) the floor is ${c.roomBox.w} x ${c.roomBox.h} tiles = ${c.roomBox.w * C} x ${c.roomBox.h * C} cells (expected 30 x 20 = 90 x 60)`, c.roomBox.w === 30 && c.roomBox.h === 20);
  // (c)
  const fid = (conv) => { const A = conv.a, bad = { h: 0, cls: 0, walk: 0, tile: 0 }; let nW = 0;
    for (let i = 0; i < SW * S.H; i++) if (zm[i] === ctx.rec.id && walkTile(i)) nW++;
    for (let ty = 0; ty < conv.tileH; ty++) for (let tx = 0; tx < conv.tileW; tx++) {
      const sx = conv.crop.x0 + tx, sy = conv.crop.y0 + ty, i = sx >= 0 && sy >= 0 && sx < SW && sy < S.H ? sy * SW + sx : -1;   // no turn: the cell grid is the crop
      for (let dy = 0; dy < C; dy++) for (let dx = 0; dx < C; dx++) { const q = (ty * C + dy) * conv.Wc + tx * C + dx, cl = A.clase[q];
        if (i < 0 || (S.void && S.void[i])) { if (cl !== 0) bad.cls++; continue; }
        const w = walkTile(i) && zm[i] === ctx.rec.id, exp = w ? (S.carved && S.carved[i] ? 2 : 1) : 3; if (cl !== exp) bad.cls++;
        if (Math.abs(A.altura[q] - C * S.levelH[S.fine[i]]) > 1e-4) bad.h++;
        if ((A.caminable[q] === 1) !== w) bad.walk++; } }
    let nc = 0; for (let q = 0; q < A.caminable.length; q++) if (A.caminable[q]) nc++; return { bad, nc, nW }; };
  const f = fid(c);
  ok(`(c) every cell has the height of its tile x 3 (${f.bad.h} differ), the class of its tile (${f.bad.cls}), the walkable flag (${f.bad.walk})`, f.bad.h === 0 && f.bad.cls === 0 && f.bad.walk === 0, f.bad);
  ok(`(c) walkable cells ${f.nc} = 9 x the walkable tiles of NAVE (${f.nW})`, f.nc === 9 * f.nW && f.nW === 576, [f.nc, f.nW]);
  let wallBlock = 0, wallN = 0; for (let ty = 0; ty < c.tileH; ty++) for (let tx = 0; tx < c.tileW; tx++) { const q = (ty * C) * c.Wc + tx * C; if (a.clase[q] === 3) { wallN++; const i = (c.crop.y0 + ty) * SW + c.crop.x0 + tx; if (!(i >= 0 && (S.block[i] || zm[i] !== ctx.rec.id || !E.s3.tileWalkable(S, i)))) wallBlock++; } }
  ok(`(c) every wall tile is blocked / outside the zone (${wallBlock} of ${wallN} are not)`, wallBlock === 0);
  { const lv = {}; for (let q = 0; q < a.caminable.length; q++) if (a.caminable[q]) lv[(a.altura[q] / C).toFixed(3)] = 1; ok(`(c) the unit of levelH: ${Object.keys(lv).length} walkable levels, ${Object.keys(lv).sort((x, y) => x - y).join(' ')} tile units = x ${(1 / ctx.tph).toFixed(3)} H (1 H = ${ctx.tph} tiles = ${ctx.tph * C} cells)`, Object.keys(lv).length >= 2); }
  // (d)
  const hero = c.hero, hx = Math.floor(hero[0] / C), hy = Math.floor(hero[1] / C), door = (L.HERO.y - S.oy - c.crop.y0) * c.tileW + (L.HERO.x - S.ox - c.crop.x0);
  ok(`(d) the player starts on the door tile (17, 23): cell (${hero}) -> tile (${hx}, ${hy}) of the crop`, hy * c.tileW + hx === door && c.srcTile[door] === L.HERO.y * SW + L.HERO.x, [hx, hy, door]);
  { const W = c.Wc, Hh = c.Hc, seen = new Uint8Array(W * Hh), st0 = (Math.floor(hero[1])) * W + Math.floor(hero[0]); seen[st0] = 1; const q = [st0]; const S0 = D.stepOk;
    for (let h = 0; h < q.length; h++) { const k = q[h], x = k % W, y = (k / W) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= Hh) continue; const j = ny * W + nx; if (!seen[j] && a.caminable[j] && S0(a, W, x, y, nx, ny)) { seen[j] = 1; q.push(j); } } }
    let reach = 0, total = 0; for (let k = 0; k < a.caminable.length; k++) if (a.caminable[k]) { total++; if (seen[k]) reach++; }
    ok(`(d) walking by paso from the door reaches ${reach} of ${total} walkable cells`, reach === total, [reach, total]);
    const tx = 17 - S.ox - c.crop.x0, ty = 8 - S.oy - c.crop.y0, kq = (ty * C + 1) * W + tx * C + 1; ok('(d) ... and the dais tile (17, 8)', !!seen[kq], [tx, ty]); }
  // (e)
  const M = require('./gen_modes_doc.js').generate().modes, st = M.MODES.find((m) => m.id === 'stage'), o = st.examples.find((e) => e.id === 'throne_aliahan'), k = st.examples.find((e) => e.id === 'throne_aliahan_hd2d');
  ok('(e) the copy exists next to the DAC rooms, with its own label', !!o && !!k && k.label === 'Trono de Aliahan (copia HD-2D)' && st.examples.findIndex((e) => e.id === 'sala_dac_5') < st.examples.indexOf(k));
  const shared = []; const walk = (x, y, p) => { if (x && typeof x === 'object' && y && typeof y === 'object') { if (x === y) { shared.push(p); return; } for (const key of Object.keys(x)) if (key in y) walk(x[key], y[key], p + '.' + key); } }; walk(o, k, 'ex');
  ok(`(e) no object or array is shared between the copy and the original (${shared.length} shared)`, shared.length === 0, shared);
  { const snap = JSON.stringify(o); k.volumes.push({ kind: 'pillar', x: 1, y: 1, w: 1, d: 1, hH: 1 }); k.objects.length = 0; k.ribbon[0].wH = 99; k.heroAt.x = 0; ok('(e) changing the copy\'s volumes, objects, ribbon and heroAt does not change the original', JSON.stringify(o) === snap); }
  ok('(e) the copy keeps the data of the original (same map, window, tilesPerH) and flags tronoHd2d', k.src === o.src && JSON.stringify(k.window) === JSON.stringify(o.window) && k.tilesPerH === o.tilesPerH && k.tronoHd2d === true && !o.tronoHd2d);
  // (f)
  const DONT = ['src/shape.js', 'src/rooms.js', 'src/roomtypes.js', 'src/pocket.js', 'src/s3/shape.js', 'src/s3/rooms.js', 'src/s3/roomtypes.js', 'src/s3/pocket.js', 'src/orient.js', 'src/planes.js', 'src/volumes.js', 'src/s3/camara_v2.js', 'data/camara_v2.json', 'data/proto_maqueta_5f.json', 'data/stage3_sala_dac_27.json', 'data/stage3_sala_dac_6.json', 'data/stage3_sala_dac_5.json', 'data/throne_aliahan.json'];
  cp.spawnSync('git', ['fetch', '-q', 'origin', 'main'], { cwd: L.ROOT }); const df = cp.spawnSync('git', ['diff', '--name-only', 'origin/main', '--', ...DONT, 'docs/crystallizers/03-stage/refs/dq3/throne_aliahan'], { cwd: L.ROOT, encoding: 'utf8' });
  ok('(f) the files "do not touch" (and the throne role images / map1.txt) have no diff against origin/main', df.status === 0 && df.stdout.trim() === '', df.stdout);
  // (g) mutations
  D.hooks.noScale = true; { const m = fid(run()); ok(`(g) MUTATION heights unscaled is caught (${m.bad.h} cells differ)`, m.bad.h > 0); } D.hooks.noScale = false;
  // the throne has yaw 0 (no turn), so the turn is exercised with a FORCED yaw of 90 on the same shape: the cells must come from the tiles by the independent inverse of (x, y) -> (h - 1 - y, x); a mirrored turn (x, y) -> (y, x) must fail it
  { const fake = { byId: new Map([[ctx.rec.id, Object.assign({}, ctx.rec, { yaw: 90, dir: 'X' })]]) };
    const turned = (hook) => { D.hooks.mirror = hook; const t = E.s3.salaDac.convert(S, P, fake, ctx.rec.id, { cells: C, roomMap: zm, id: 'x' }); D.hooks.mirror = false; let bad = 0;
      for (let ty = 0; ty < t.tileH; ty++) for (let tx = 0; tx < t.tileW; tx++) { const x0 = ty, y0 = t.tileW - 1 - tx, sx = t.crop.x0 + x0, sy = t.crop.y0 + y0, i = sx >= 0 && sy >= 0 && sx < SW && sy < S.H ? sy * SW + sx : -1; if (t.srcTile[ty * t.tileW + tx] !== i) bad++; } return { bad, t }; };
    const good = turned(false), mir = turned(true);
    ok(`(g) a forced yaw 90 turns the cells by the independent inverse (${good.bad} tiles differ, ${good.t.turns} turn)`, good.bad === 0 && good.t.turns === 1);
    ok(`(g) MUTATION mirrored turn is caught (${mir.bad} tiles differ)`, mir.bad > 0); }
  console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
