// read-only: real DAC3 route stake-proxy -> goal-proxy over the window [27,20,17,6,5] (same setup and proxies as /tmp/probe/chain5g.js)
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
  const w = S.W, h = S.H, rm = S.roomMap, nw = S.nowalk;
  const tiles = new Map(ids.map(i => [i, []]));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const id = rm[y * w + x]; if (tiles.has(id) && !(nw && nw[y * w + x])) tiles.get(id).push([x, y]); }
  const far = (id, from) => { let b = null, bd = -1; for (const t of tiles.get(id)) { const d = Math.hypot(t[0] - from[0], t[1] - from[1]); if (d > bd) { bd = d; b = t; } } return b; };
  const first = T.byId.get(ids[0]), last = T.byId.get(ids[ids.length - 1]);
  const stake = far(ids[0], first.exit), goal = far(ids[ids.length - 1], last.entry);
  const idx = (t) => t[1] * w + t[0];
  const R = E.s3.route(S, P, idx(stake), idx(goal));
  const pth = R && (R.path || R.tiles || (Array.isArray(R) ? R : null));
  console.log('route keys', R ? Object.keys(R).join(' ') : 'none', 'len', pth ? pth.length : 'n/a', 'stake', stake, 'goal', goal);
  fs.writeFileSync('route.json', JSON.stringify({ W: w, stake, goal, path: Array.from(pth || []).map(i => [i % w, Math.floor(i / w)]) }));
})().catch(e => { console.error(e); process.exit(1); });
