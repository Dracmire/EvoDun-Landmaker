/* STAGE 3 · THE THRONE ROOM OF ALIAHAN AS A MAQUETA (go "sala nueva en HD-2D, copia de la sala del trono de Aliahan"): the node side. Builds the shape of the example `throne_aliahan` the way Stage builds it (E.s3.shape on the window [NAVE], the zones of the PNG, the declared volumes,
   the planes of the room by the orientation, no lego / border), converts the NAVE zone with src/s3/sala_dac.js at 3 x 3 cells per tile and serialises it like tools/sala_dac_lib.js (`evodun-maqueta/0.1` + `paso` + `hero` + own labels). Used by tools/export_trono.js and tools/test_trono.js. READ-ONLY over the example. */
const fs = require('fs'), path = require('path'), vm = require('vm'), zlib = require('zlib'), crypto = require('crypto');
const ROOT = path.join(__dirname, '..'), REF = path.join(ROOT, 'docs/crystallizers/03-stage/refs/dq3/throne_aliahan');
exports.ROOT = ROOT; exports.CELLS = 3; exports.HERO = { x: 17, y: 23 };   // the door: the south end of the carpet, map coordinates of `heroAt`
exports.FILE = path.join(ROOT, 'data/stage3_sala_trono.json');
exports.setup = async function () {
  global.window = global;
  const load = (f) => vm.runInThisContext(fs.readFileSync(path.join(ROOT, `src/${f}.js`), 'utf8'), { filename: `src/${f}.js` });
  for (const f of ['png', 'fields', 'shape', 'tech', 'rooms', 'roomtypes', 's3/ns', 's3/shape', 's3/rooms', 's3/roomtypes', 's3/pocket', 'stage', 'border', 'volumes', 'orient', 'planes', 's3/sala_dac']) load(f);
  const E = window.EVO, man = JSON.parse(fs.readFileSync(path.join(REF, 'manifest.json'), 'utf8')), cache = {};
  const ld = async (n) => cache[n] || (cache[n] = Object.assign({ name: n }, await (async () => { const dec = await E.decodePng(fs.readFileSync(path.join(REF, n))); return Object.assign({ dec }, E.imageChannels(dec, !!man.flipY)); })()));
  const names = [...new Set(Object.values(man.roles).map((r) => r.image))], imgs = [], roles = {}; for (const n of names) imgs.push(await ld(n)); for (const [r, v] of Object.entries(man.roles)) roles[r] = { image: names.indexOf(v.image), channel: v.channel };
  const pack = E.packFromRoles(imgs, roles, { name: man.name, maxnode: man.maxnode, markers: [] });   // the same path as thronePack() of src/ui.js
  const M = require('./gen_modes_doc.js').generate().modes, ex = M.MODES.find((m) => m.id === 'stage').examples.find((e) => e.id === 'throne_aliahan');
  const tph = ex.tilesPerH, terH = 2 * tph, RT = require('./room_types_table.js');
  const P = Object.assign({}, RT.BASE, { rooms: false, terraces: ex.terraces, subs: ex.subs, pre: ex.pre, minPlateau: 5, spread: 1, terH, subH: +(0.22 * terH).toFixed(4), stairStyle: 0, tread: 1, rampPreferFill: true });
  const tb = E.stage.zoneTable(pack), ks = ex.window.map((r) => tb.toK.get(r)).filter((k) => k > 0);   // raw zone ids -> the k of the window, as applyScenario does
  const S = E.s3.shape(pack, P, { zones: ks.map((k) => tb.order[k - 1]).sort((a, b) => a - b), margin: P.margin }); E.stage.buildZones(S, P, pack, ks);
  E.volumes.apply(S, { list: ex.volumes.map((q) => Object.assign({}, q)), tilesPerH: tph, exag: 1 });
  const orient = E.orient.compute(S, P, ks, tph); S.orient = orient; orient.tp = tph;
  const rec = orient.rooms[0];
  const pl = E.planes.apply(S, { room: rec, yaw: rec.yaw, tilesPerH: tph, exag: 1, avoidPath: !!ex.planesAvoidPath });
  return { E, S, P, orient, rec, ex, pack, tph, planes: pl, zone: E.stage.zoneMap(S)[0] !== undefined ? ex.window[0] : 1 };
};
const NP = { u1: '|u1', b1: '|b1', f4: '<f4', f8: '<f8', i8: '<i8' };
const pk = (arr, dtype, shape) => { const raw = Buffer.from(arr.buffer, arr.byteOffset, arr.byteLength); return { dtype, shape, md5: crypto.createHash('md5').update(raw).digest('hex'), zb64: zlib.deflateSync(raw, { level: 9 }).toString('base64') }; };
exports.convert = (ctx, o) => ctx.E.s3.salaDac.convert(ctx.S, ctx.P, ctx.orient, ctx.rec.id, Object.assign({ cells: exports.CELLS, roomMap: ctx.E.stage.zoneMap(ctx.S), id: 'stage3_sala_trono', hero: { x: exports.HERO.x - ctx.S.ox, y: exports.HERO.y - ctx.S.oy } }, o || {}));
exports.serialise = function (ctx) {
  const { E, S, P, rec, tph } = ctx, D = E.s3.salaDac, r = exports.convert(ctx), a = r.a, sh = [r.Hc, r.Wc], N = r.Wc * r.Hc, label = 'Trono de Aliahan (copia HD-2D)';
  const doc = { format: 'evodun-maqueta/0.1', id: r.id, label, source: { dac3: 'E.s3.shape of the example throne_aliahan (window [NAVE], volumes, planes), converted by src/s3/sala_dac.js with cells 3', example: 'throne_aliahan' },
    shape: sh, origen_xy: [r.crop.x0, r.crop.y0], celda_px: 8, unidad_H_celdas: D.H_CELLS, baranda_alto: 3.0, muro_alto: 0, hero: r.hero,
    nota: 'derived from the shape of throne_aliahan as Stage builds it (zones, volumes, planes); no objects, ribbons or props; the rows are turned by the yaw of the room',
    dac: { zone: ctx.rec.id, dir: r.dir, yaw: r.yaw, turns: r.turns, look: r.look, lookAfter: r.lookAfter, margin: r.margin, cropTiles: r.crop, roomBoxTiles: r.roomBox, cellsPerTile: r.cells, tiles: r.tiles, unit: 'S.levelH is in viewer tile units (terH 3 = 2 H x tilesPerH 1.5); altura = levelH x 3 cells; 1 H = 1.5 tiles = 4.5 cells; the player is 4 cells', terH: P.terH, subH: P.subH, tilesPerH: tph, heroTile: [exports.HERO.x, exports.HERO.y] },
    matrices: { clase: pk(a.clase, NP.u1, sh), altura: pk(a.altura, NP.f4, sh), soporte: pk(a.soporte, NP.f4, sh), caminable: pk(new Uint8Array(a.caminable), NP.b1, sh), nivel: pk(a.nivel, NP.f8, sh), own: pk(a.own, NP.i8, sh), face: pk(a.face, NP.i8, sh), rails: pk(a.rails, NP.i8, [0, 3]), paso: pk(a.paso, NP.u1, sh) },
    pilares: [],
    etiquetas: { format: 'evodun-maqueta-etiquetas/0.1', id: r.id, label: label + ': room labels', source: { dac3: 'the zone id (NAVE) on its walkable cells' }, shape: sh, pa_v2: pk(r.labels, NP.i8, sh),
      lab: { rule: 'where(pa_v2 >= 0, pa_v2, own); own = -1 everywhere', dtype: '<i8', cells: N, walkable_cells: r.tiles.cells, walkable_without_label: 0, walkable_label_from_own: 0 }, groups: [{ id: ctx.rec.id, name: 'D' + ctx.rec.id, kind: 'room', cells: r.tiles.cells }] } };
  return { doc, conv: r };
};
exports.json = (doc) => JSON.stringify(doc) + '\n';
