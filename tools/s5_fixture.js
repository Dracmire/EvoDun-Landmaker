/* STAGE 5 (mode 7): the SHARED SETUP of the node tests of the 2.5D pass (V2 on): loads the sources the way tools/test_scene25d.js does, builds the live DAC3 shape of the window [27, 20, 17, 6, 5]
   (real map, Balanced types, 5 terraces, terH 4 = 2 H x 2 tiles, the mock's setup of dump2.js) and the DAC3 chain route (dump3.js), and gives back the helpers every test of the folder uses.
     const fx = await require('./s5_fixture.js').setup(['s5/paint']);   // extra modules of src/ loaded after src/s5/scene.js
   (tools/test_scene25d.js keeps its own copy of this setup: it is the V1 gate and is not touched.) */
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const IDS = [27, 20, 17, 6, 5];

exports.IDS = IDS;
exports.GOLD = path.join(ROOT, 'docs/crystallizers/07-stage5/mock/golden');
exports.ROOT = ROOT;
exports.setup = async function (extra, popts) {   // popts (optional, V13): { terH, subH } of the shape; absent = the mock's terH 4 and subH 0.22 terH, byte for byte what every earlier test builds
  global.window = global;
  const load = (f) => vm.runInThisContext(fs.readFileSync(path.join(ROOT, `src/${f}.js`), 'utf8'), { filename: `src/${f}.js` });
  for (const f of ['png', 'fields', 'shape', 'tech', 'rooms', 'roomtypes', 's3/ns', 's3/shape', 's3/rooms', 's3/roomtypes', 's3/pocket', 'stage', 'orient', 's5/ns', 's5/xform', 's5/scene', ...(extra || [])]) load(f);
  const E = window.EVO; let pass = 0, fail = 0;
  const ok = (name, cond, extra2) => { if (cond) { pass++; console.log('PASS ' + name); } else { fail++; console.log('FAIL ' + name, extra2 === undefined ? '' : JSON.stringify(extra2).slice(0, 600)); } };
  const { mk } = await require('./real_pack.js').load(E), RT = require('./room_types_table.js');
  const TPH = 2, terH = (popts && popts.terH) || 2 * TPH;
  const P = { ...RT.BASE, terraces: 5, roomsMinCore: 100, rRadius: 5, minPlateau: 120, terH, subH: (popts && popts.subH) || +(0.22 * terH).toFixed(4), stairStyle: 0, tread: 1, rampPreferFill: true };
  const S = E.s3.shape(mk(), P, { rooms: IDS, margin: P.margin });
  const T = E.orient.compute(S, P, IDS, TPH), w = S.W, h = S.H;
  const tiles = new Map(IDS.map((i) => [i, []]));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const id = S.roomMap[y * w + x]; if (tiles.has(id) && !(S.nowalk && S.nowalk[y * w + x])) tiles.get(id).push([x, y]); }
  const far = (id, from) => { let b = null, bd = -1; for (const t of tiles.get(id)) { const d = Math.hypot(t[0] - from[0], t[1] - from[1]); if (d > bd) { bd = d; b = t; } } return b; };
  const stake = far(IDS[0], T.byId.get(IDS[0]).exit), goal = far(IDS[IDS.length - 1], T.byId.get(IDS[IDS.length - 1]).entry);
  const R = E.s3.route(S, P, stake[1] * w + stake[0], goal[1] * w + goal[0]);
  const route = Array.from(R.path || R.tiles || R);
  return { E, S, P, terH, route, IDS, ok, counts: () => ({ pass, fail }), done: () => { console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0); } };
};
