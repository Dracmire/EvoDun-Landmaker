/* Builds data/packs_modos.js: the technique variants (box / A / B / C) of four Stage 3 scenes, drawn by the shaded painter.
   Chain per scene and technique: shape -> s5 model.refine (k = 3 sub-tiles per tile) -> salaDac.convert (1 cell per sub-tile) -> (throne) extension by rows.
   Usage, from the repository root (Node 18+, no packages; run sala_larga.py first):
     node docs/crystallizers/03-stage/hd2d_sombreado/replicadores/gen_modos.js
   RIGID=stairs (default) pins stairs, void and the tiles under props; RIGID=walk pins every walkable tile (the techniques then barely change anything).
   The throne run first checks itself: box + extension must give the matrices of data/stage3_sala_trono_larga.json. */
const fs = require('fs'), path = require('path'), vm = require('vm'), zlib = require('zlib'), crypto = require('crypto');
const ROOT = process.env.SITE || path.resolve(__dirname, '../../../../..'), K = 3, RIGID = process.env.RIGID || 'stairs';
const LARGE = path.join(ROOT, 'data/stage3_sala_trono_larga.json');
/* the deep throne room as a row rule over the converted room (the same rule as sala_larga.py): 2 extra copies of rows 36..95, each raised one step H0 (cells) */
const H0 = 4.7368421, ROWS = (y) => (y < 36 ? [y, y < 24 ? 0 : 2] : y < 96 ? [y, 2] : y < 156 ? [y - 60, 1] : [y - 120, 0]);   // -> [source row, steps up]
const T = require(ROOT + '/tools/trono_lib.js'), SD = require(ROOT + '/tools/sala_dac_lib.js');
const load = (f) => vm.runInThisContext(fs.readFileSync(path.join(ROOT, `src/${f}.js`), 'utf8'), { filename: f });
const NP = { u1: '|u1', b1: '|b1', f4: '<f4', f8: '<f8', i8: '<i8' };
const pk = (arr, dtype, shape) => { const raw = Buffer.from(arr.buffer, arr.byteOffset, arr.byteLength); return { dtype, shape, md5: crypto.createHash('md5').update(raw).digest('hex'), zb64: zlib.deflateSync(raw, { level: 9 }).toString('base64') }; };
const unpk = (m) => zlib.inflateSync(Buffer.from(m.zb64, 'base64'));

/* the deep throne room: rows of the converted room -> rows of the long room, walls and floors raised one step per copy */
function lengthen(E, r) { const a = r.a, W = r.Wc, H = 252, N = W * H, out = {};
  for (const [k, v] of Object.entries(a)) { if (!v || v.length !== W * r.Hc) { out[k] = v; continue; } const o = new v.constructor(N); for (let y = 0; y < H; y++) { const [sy] = ROWS(y); o.set(v.subarray(sy * W, (sy + 1) * W), y * W); } out[k] = o; }
  for (let y = 0; y < H; y++) { const up = ROWS(y)[1] * H0; for (let x = 0; x < W; x++) { const i = y * W + x; if (out.clase[i]) out.altura[i] += up; if (out.clase[i] === 3) out.soporte[i] += up; } }
  for (const s of [96, 156]) for (let x = 0; x < W; x++) { const i = (s - 1) * W + x, j = s * W + x; if (out.caminable[i] && out.caminable[j]) { out.paso[i] |= E.s3.salaDac.BITS.S; out.paso[j] |= E.s3.salaDac.BITS.N; } }
  const lab = new BigInt64Array(N).fill(-1n); for (let i = 0; i < N; i++) if (out.caminable[i]) lab[i] = BigInt(r.room);
  return Object.assign({}, r, { a: out, labels: lab, Hc: H, hero: [r.hero[0], r.hero[1] + 120] }); }

/* one scene + one technique -> converted room on sub-tiles */
function build(E, sc, tech, route) {
  const { S, P, orient, roomId, roomMap, hero } = sc, W = S.W;
  const R0 = E.s5.model.refine(S, P, tech, K, { rigid: RIGID, route });
  const rep = (a) => { if (!a) return a; const o = new a.constructor(R0.W * R0.H); for (let y = 0; y < R0.H; y++) for (let x = 0; x < R0.W; x++) o[y * R0.W + x] = a[((y / K) | 0) * W + ((x / K) | 0)]; return o; };
  const terOf = new Map(), subOf = new Map();
  for (let i = 0; i < W * S.H; i++) { const lv = S.fine[i]; if (!terOf.has(lv)) { terOf.set(lv, S.ter[i]); subOf.set(lv, S.sub[i]); } }
  const R = Object.assign({}, R0, { carved: rep(S.carved) || new Uint8Array(R0.W * R0.H), isolated: rep(S.isolated), rooms: false, levelH: Array.from(S.levelH, (v) => v * K), _walk: () => [] });
  const r = E.s3.salaDac.convert(R, P, orient, roomId, { cells: 1, margin: sc.margin * K, roomMap: rep(roomMap), id: 'x', hero: { x: hero.x * K + 1, y: hero.y * K + 1 } });
  // the foot of a wall as the converter does it at tile level (a tile = K x K cells): the lowest floor / stair of the tiles around it
  { const a0 = r.a, w = r.Wc, h = r.Hc, tw = w / K, th = h / K, low = new Float64Array(tw * th).fill(Infinity);
    for (let i = 0; i < w * h; i++) if (a0.clase[i] === 1 || a0.clase[i] === 2) { const t = (((i / w) | 0) / K | 0) * tw + (((i % w) / K) | 0); if (a0.altura[i] < low[t]) low[t] = a0.altura[i]; }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (a0.clase[i] !== 3) continue; const tx = (x / K) | 0, ty = (y / K) | 0; let m = Infinity;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const xx = tx + dx, yy = ty + dy; if (xx >= 0 && yy >= 0 && xx < tw && yy < th && low[yy * tw + xx] < m) m = low[yy * tw + xx]; }
      a0.soporte[i] = Math.min(Number.isFinite(m) ? m : r.stats.lowFloor, a0.altura[i]); } }
  // the walking matrix: the original graph of DAC3, read on sub-tiles
  const nb0 = E.s3.walkGraph(S, P), parent = (s) => (((s / R0.W) | 0) / K | 0) * W + (((s % R0.W) / K) | 0);
  const allowed = (s, s2) => { const A = parent(s), B = parent(s2), la = R.fine[s], lb = R.fine[s2], cv = S.carved && (S.carved[A] || S.carved[B]);
    const edge = A !== B && la === S.fine[A] && lb === S.fine[B] && nb0(A).includes(B);
    if (cv) return (A === B && la === lb) || edge;               // stairs: only along the graph of DAC3
    if (la === lb) return true;                                   // a flat step
    return edge || (!S.rooms && terOf.get(la) === terOf.get(lb) && Math.abs(subOf.get(la) - subOf.get(lb)) <= P.climb); };
  const a = r.a, Wc = r.Wc, DIR = [[0, -1, E.s3.salaDac.BITS.N], [0, 1, E.s3.salaDac.BITS.S], [1, 0, E.s3.salaDac.BITS.E], [-1, 0, E.s3.salaDac.BITS.W]];
  a.paso.fill(0);
  for (let y = 0; y < r.Hc; y++) for (let x = 0; x < Wc; x++) { const q = y * Wc + x; if (!a.caminable[q]) continue;
    for (const [dx, dy, bit] of DIR) { const ex = x + dx, ey = y + dy; if (ex < 0 || ey < 0 || ex >= Wc || ey >= r.Hc) continue; const e = ey * Wc + ex; if (a.caminable[e] && allowed(r.srcTile[q], r.srcTile[e])) a.paso[q] |= bit; } }
  let walk = 0; for (const v of a.caminable) walk += v;
  r.walkable = walk; r.changed = R0.model.changed; r.subTiles = S.W * S.H * K * K;
  return r;
}
/* connected regions of a walking matrix: sizes, largest first, and the cells of the largest */
function comps(a, Wc) { const N = a.paso.length, seen = new Uint8Array(N), out = []; let big = [];
  for (let s = 0; s < N; s++) if (a.caminable[s] && !seen[s]) { const q = [s]; seen[s] = 1; for (let h = 0; h < q.length; h++) { const i = q[h]; for (const [bit, d] of [[1, -Wc], [2, Wc], [4, 1], [8, -1]]) if (a.paso[i] & bit) { const j = i + d; if (j >= 0 && j < N && a.caminable[j] && !seen[j]) { seen[j] = 1; q.push(j); } } } out.push(q.length); if (q.length > big.length) big = q; }
  return { n: out.length, big, sizes: out.sort((x, y) => y - x) }; }
/* the hero: where Box puts it, moved to the nearest cell of the largest region if the technique cut that cell off */
function place(r) { const c = comps(r.a, r.Wc); let hx = r.hero[0], hy = r.hero[1];
  const inBig = new Set(c.big), at = Math.floor(hy) * r.Wc + Math.floor(hx);
  if (!inBig.has(at)) { let best = at, bd = 1e9; for (const i of c.big) { const d = Math.hypot(i % r.Wc - hx, ((i / r.Wc) | 0) - hy); if (d < bd) { bd = d; best = i; } } r.hero = [best % r.Wc + 0.5, ((best / r.Wc) | 0) + 0.5]; r.heroMoved = bd; }
  let walk = 0; for (const v of r.a.caminable) walk += v; r.walkable = walk; r.main = c.big.length; r.nComps = c.n; }
const doc = (base, r, id, label) => { const a = r.a, sh = [r.Hc, r.Wc], N = r.Wc * r.Hc;
  return Object.assign({}, base, { id, label, shape: sh, hero: r.hero,
    matrices: { clase: pk(a.clase, NP.u1, sh), altura: pk(a.altura, NP.f4, sh), soporte: pk(a.soporte, NP.f4, sh), caminable: pk(new Uint8Array(a.caminable), NP.b1, sh), nivel: pk(a.nivel, NP.f8, sh), own: pk(a.own, NP.i8, sh), face: pk(a.face, NP.i8, sh), rails: pk(a.rails, NP.i8, [0, 3]), paso: pk(a.paso, NP.u1, sh) },
    etiquetas: Object.assign({}, base.etiquetas, { shape: sh, pa_v2: pk(r.labels, NP.i8, sh), groups: [{ id: r.room, name: 'D' + r.room, kind: 'room', cells: r.walkable }] }) }); };
const emptyAd = () => ({ carpet: { x0: 0, x1: 0, y0: 0, y1: 0, trim: 0, red: [0, 0, 0], gold: [0, 0, 0] }, boxes: [], sprites: [], round: [], flat: [], guard_pal: {} });

(async () => {
  const ctx = await T.setup();
  for (const f of ['curves', 's5/ns', 's5/xform', 's5/scene', 's5/model']) load(f);
  const E = window.EVO, RT = require(ROOT + '/tools/room_types_table.js');
  const scenes = [];
  // 1. the throne (the deep shaded room); the tiles under its props are pinned
  {
    const S = ctx.S, zm = E.stage.zoneMap(S), base = JSON.parse(fs.readFileSync(LARGE, 'utf8'));
    base.sombra = true;
    const sc = { key: 'trono', name: 'Trono', S, P: ctx.P, orient: ctx.orient, roomId: ctx.rec.id, roomMap: zm, hero: { x: T.HERO.x - S.ox, y: T.HERO.y - S.oy }, margin: 12, base };
    const ref = E.s3.salaDac.convert(S, ctx.P, ctx.orient, ctx.rec.id, { cells: K, roomMap: zm, hero: sc.hero });
    const AD = base.adorno, cells = [];
    const rect = (x0, x1, y0, y1) => { for (let y = Math.floor(y0); y < Math.ceil(y1); y++) for (let x = Math.floor(x0); x < Math.ceil(x1); x++) cells.push([x, y]); };
    for (const b of AD.boxes) rect(b.x0, b.x1, b.y0, b.y1);
    for (const r of AD.round) rect(r.cx - r.rb, r.cx + r.rb, r.cy - r.rb, r.cy + r.rb);
    for (const s of AD.sprites) rect(s.x - 1, s.x + 1, s.y - 1, s.y + 1);
    for (const f of AD.flat) rect(f[0], f[1], f[2], f[3]);
    const pin = new Set(); for (const [x, ly] of cells) { if (ly < 0 || ly >= 252) continue; const y = ROWS(ly)[0], k = ((y / K) | 0) * ref.tileW + ((x / K) | 0); if (x >= 0 && x < ref.Wc && ref.srcTile[k] >= 0) pin.add(ref.srcTile[k]); }
    sc.route = [...pin];
    // self-check: this adapter with box must give exactly the matrices of the deep room
    const box = lengthen(E, build(E, sc, 'box', sc.route)), d = doc(base, box, 'x', 'x');
    for (const m of ['clase', 'altura', 'soporte', 'caminable', 'paso', 'nivel']) { const F = m === 'altura' || m === 'soporte', rd = (x) => { const b = unpk(x); return F ? new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)) : b; }, p = rd(d.matrices[m]), q = rd(base.matrices[m]); let n = p.length === q.length ? 0 : -1; for (let i = 0; i < p.length; i++) if (Math.abs(p[i] - q[i]) > 1e-3) n++; console.log('self-check, box vs deep room:', m, n === 0 ? 'same' : 'DIFFERENT ' + n, d.shape.join('x')); }
    scenes.push(sc);
  }
  // 1b. a DAC room of the Stage: Sala DAC 6 (Z), no props, no torches
  {
    const d6 = await SD.setup();
    const ref = E.s3.salaDac.convert(d6.S, d6.P, d6.orient, 6, { cells: K });
    // its hero: a walkable tile of the room near its centre
    const inRoom = []; for (let i = 0; i < d6.S.W * d6.S.H; i++) if (d6.S.roomMap[i] === 6 && E.s3.tileWalkable(d6.S, i)) inRoom.push(i);
    const cx = inRoom.reduce((s, i) => s + i % d6.S.W, 0) / inRoom.length, cy = inRoom.reduce((s, i) => s + ((i / d6.S.W) | 0), 0) / inRoom.length;
    const hi = inRoom.sort((a, b) => Math.hypot(a % d6.S.W - cx, ((a / d6.S.W) | 0) - cy) - Math.hypot(b % d6.S.W - cx, ((b / d6.S.W) | 0) - cy))[0];
    const base = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/stage3_sala_dac_6.json'), 'utf8')); base.sombra = true; base.adorno = emptyAd();
    scenes.push({ key: 'dac6', name: 'Sala DAC 6 (Z)', S: d6.S, P: d6.P, orient: d6.orient, roomId: 6, roomMap: d6.S.roomMap, hero: { x: hi % d6.S.W, y: (hi / d6.S.W) | 0 }, margin: 12, base });
  }
  // 2. two terrains: no props, no torches, one room = the whole window
  const terrain = (key, name, file) => {
    const pack = JSON.parse(fs.readFileSync(path.join(ROOT, `data/${file}.json`), 'utf8')), vk = pack.viewer || {};
    const P = Object.assign({}, RT.BASE, { rooms: false }, vk.terraces ? { terraces: vk.terraces } : {}, vk.minPlateau ? { minPlateau: vk.minPlateau } : {});
    const S = E.shape(pack, P, {}), n = S.W * S.H, roomMap = new Int32Array(n).fill(1);
    for (let i = 0; i < n; i++) if (S.void && S.void[i]) roomMap[i] = -1;
    // hero: the walkable tile of the biggest connected region closest to its centre
    const nb = E.s3.walkGraph(S, P), comp = new Int32Array(n).fill(-1); let best = [];
    for (let i = 0; i < n; i++) if (comp[i] < 0 && !S.block[i] && !(S.void && S.void[i])) { const q = [i]; comp[i] = i; for (let h = 0; h < q.length; h++) for (const j of nb(q[h]).slice()) if (comp[j] < 0) { comp[j] = i; q.push(j); } if (q.length > best.length) best = q; }
    const cx = best.reduce((s, i) => s + i % S.W, 0) / best.length, cy = best.reduce((s, i) => s + ((i / S.W) | 0), 0) / best.length;
    const hi = best.slice().sort((a, b) => Math.hypot(a % S.W - cx, ((a / S.W) | 0) - cy) - Math.hypot(b % S.W - cx, ((b / S.W) | 0) - cy))[0];
    const base = { format: 'evodun-maqueta/0.1', unidad_H_celdas: 4, celda_px: 8, baranda_alto: 3.0, muro_alto: 0, pilares: [], origen_xy: [0, 0], source: { terrain: file }, sombra: true, adorno: emptyAd(), etiquetas: { format: 'evodun-maqueta-etiquetas/0.1' } };
    scenes.push({ key, name, S, P, orient: { byId: new Map([[1, { yaw: 0, dir: 'N' }]]) }, roomId: 1, roomMap, hero: { x: hi % S.W, y: (hi / S.W) | 0 }, margin: 1, base });
  };
  terrain('montana', 'Terreno Snake Mountain', 'snake_mountain_surface');
  terrain('muelle', 'Terreno Shrine Pier', 'shrine_pier');

  let out = ''; const list = [];
  for (const sc of scenes) for (const t of ['box', 'A', 'B', 'C']) {
    if (sc.key === 'trono' && t === 'box') continue;   // the approved room itself is the Box reference
    let r = build(E, sc, t, sc.route); if (sc.key === 'trono') r = lengthen(E, r); place(r);
    const glob = `EVO_M_${sc.key}_${t}`, id = `modo_${sc.key}_${t}`, label = `${sc.name} · ${{ box: 'Box', A: 'Contour', B: 'Distance', C: 'Curves' }[t]}`;
    out += `window.${glob}=${JSON.stringify(doc(sc.base, r, id, label))};\n`;
    list.push({ id, label, maqPack: glob });
    console.log(`${sc.key} ${t}: ${r.Wc}x${r.Hc} cells, changed ${r.changed} of ${r.subTiles} sub-tiles, walkable ${r.walkable}, largest region ${r.main} (${(100 * r.main / r.walkable).toFixed(1)} %), regions ${r.nComps}${r.heroMoved ? ', hero moved ' + r.heroMoved.toFixed(1) : ''}`);
  }
  out += `window.EVO_MODOS=${JSON.stringify(list)};\n`;
  fs.writeFileSync(path.join(ROOT, 'data/packs_modos.js'), out);
  console.log('packs_modos.js', (out.length / 1e6).toFixed(2), 'MB');
})().catch((e) => { console.error(e.stack.slice(0, 1500)); process.exit(1); });
