const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = '/home/claude/evodun-landmaker';
global.window = global;
for (const f of ['png', 'fields', 'shape', 'tech', 'rooms', 'roomtypes', 's3/ns', 's3/shape', 's3/rooms', 's3/roomtypes', 's3/pocket', 'stage', 'orient']) vm.runInThisContext(fs.readFileSync(path.join(ROOT, `src/${f}.js`), 'utf8'));
const E = window.EVO;
(async () => {
  const { mk } = await require(ROOT + '/tools/real_pack.js').load(E);
  const RT = require(ROOT + '/tools/room_types_table.js');
  const TPH = 2, terH = 2 * TPH;
  const P = { ...RT.BASE, terraces: 5, roomsMinCore: 100, rRadius: 5, minPlateau: 120, terH, subH: +(0.22 * terH).toFixed(4), stairStyle: 0, tread: 1, rampPreferFill: true };
  const ids = [27, 20, 17, 6, 5];
  const S = E.s3.shape(mk(), P, { rooms: ids, margin: P.margin });
  const T = E.orient.compute(S, P, ids, TPH);
  const W = S.W, H = S.H;
  const out = { W, H, ids, P: { terH, TPH }, levelH: S.levelH, fine: Array.from(S.fine), block: Array.from(S.block), void: Array.from(S.void), nowalk: Array.from(S.nowalk), roomMap: Array.from(S.roomMap), region: Array.from(S.region),
    stairs: S.stairs.map(s => ({ mode: s.mode, dir: s.dir, cols: s.cols, bottom: s.bottom, top: s.top, steps: (s.steps || []).map(t => ({ h: t.cand && t.cand.h, tiles: t.tiles })) , ramp: s.ramp ? true : false, keys: Object.keys(s) })),
    orient: ids.map(id => { const r = T.byId.get(id); return { id, dir: r.dir, yaw: r.yaw, centre: r.centre, entry: r.entry, exit: r.exit, bbox: r.bbox, tiles: r.tiles, why: r.why }; }) };
  fs.writeFileSync('dac.json', JSON.stringify(out));
  // per-room stats
  for (const id of ids) {
    let n = 0, wk = 0, x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1; const lv = new Map();
    for (let i = 0; i < W * H; i++) if (S.roomMap[i] === id) { n++; const x = i % W, y = (i / W) | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); if (!S.nowalk[i] && !S.block[i]) wk++; lv.set(S.fine[i], (lv.get(S.fine[i]) || 0) + 1); }
    const st = S.stairs.map((s, k) => [k, [...s.bottom, ...s.top].some(i => S.roomMap[i] === id)]).filter(a => a[1]).map(a => a[0]);
    console.log(id, 'tiles', n, 'walk', wk, 'bbox', x0, y0, x1, y1, `${x1 - x0 + 1}x${y1 - y0 + 1}`, 'levels', lv.size, JSON.stringify([...lv].sort((a, b) => a[0] - b[0])), 'stairs', JSON.stringify(st));
  }
  console.log('stair keys', Object.keys(S.stairs[0]).join(' '));
  S.stairs.forEach((s, k) => console.log(k, 'mode', s.mode, 'dir', JSON.stringify(s.dir), 'bottom', JSON.stringify(s.bottom.map(i => [i % W, (i / W) | 0])), 'top', JSON.stringify(s.top.map(i => [i % W, (i / W) | 0]))));
})().catch(e => { console.error(e); process.exit(1); });
