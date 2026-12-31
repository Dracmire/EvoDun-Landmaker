/* STAGE 3 · A DAC3 ROOM AS A MAQUETA: the node side of src/s3/sala_dac.js (go "tres salas DAC en HD-2D"): builds the shape of the window of the example `dac_stage` the way Stage does (E.s3.shape, no composition rule), converts one room and serialises it as a maqueta pack
   (`evodun-maqueta/0.1`, the matrices zlib + base64 like data/proto_maqueta_5f.json) with its own labels inside (`etiquetas`). Used by tools/export_sala_dac.js and tools/test_sala_dac.js. */
const fs = require('fs'), path = require('path'), vm = require('vm'), zlib = require('zlib'), crypto = require('crypto');
const ROOT = path.join(__dirname, '..');
exports.ROOT = ROOT;
exports.WINDOW = [17, 10, 20, 27, 6, 5];   // roomSet of the example dac_stage (src/modes.js)
exports.ROOMS = [{ id: 27, label: 'Sala DAC 27 (Hub)' }, { id: 6, label: 'Sala DAC 6 (Z)' }, { id: 5, label: 'Sala DAC 5 (X)' }];
exports.TPH = 2;   // tilesPerH of dac_stage
exports.setup = async function (extra) {
  global.window = global;
  const load = (f) => vm.runInThisContext(fs.readFileSync(path.join(ROOT, `src/${f}.js`), 'utf8'), { filename: `src/${f}.js` });
  for (const f of ['png', 'fields', 'shape', 'tech', 'rooms', 'roomtypes', 's3/ns', 's3/shape', 's3/rooms', 's3/roomtypes', 's3/pocket', 'stage', 'orient', 's3/sala_dac', ...(extra || [])]) load(f);
  const E = window.EVO, { mk } = await require('./real_pack.js').load(E), RT = require('./room_types_table.js'), terH = 2 * exports.TPH;
  // the P of dac_stage: Balanced types, terraces 5, terH = 2 H x tilesPerH, subH = 0.22 terH, the stairs of its example (steps, tread 1, fill variant)
  const P = { ...RT.BASE, terraces: 5, roomsMinCore: 100, rRadius: 5, minPlateau: 120, terH, subH: +(0.22 * terH).toFixed(4), stairStyle: 0, tread: 1, rampPreferFill: true };
  const S = E.s3.shape(mk(), P, { rooms: exports.WINDOW.slice().sort((a, b) => a - b), margin: P.margin });
  const orient = E.orient.compute(S, P, exports.WINDOW, exports.TPH);
  return { E, S, P, orient };
};
const NP = { u1: '|u1', b1: '|b1', f4: '<f4', f8: '<f8', i8: '<i8' };
const pack = (arr, dtype, shape) => { const raw = Buffer.from(arr.buffer, arr.byteOffset, arr.byteLength); return { dtype, shape, md5: crypto.createHash('md5').update(raw).digest('hex'), zb64: zlib.deflateSync(raw, { level: 9 }).toString('base64') }; };
exports.serialise = function (E, S, P, orient, id, label) {
  const D = E.s3.salaDac, r = D.convert(S, P, orient, id), a = r.a, sh = [r.Hc, r.Wc], N = r.Wc * r.Hc, cells = {};
  const asB1 = new Uint8Array(a.caminable);
  const room = orient.byId.get(id);
  const groups = [{ id, name: 'D' + id, kind: 'room', cells: r.tiles.cells }];
  const doc = {
    format: 'evodun-maqueta/0.1', id: r.id, label, source: { dac3: 'E.s3.shape of the window of the example dac_stage (src/modes.js), converted by src/s3/sala_dac.js', window: exports.WINDOW.slice(), room: id },
    shape: sh, origen_xy: [r.crop.x0, r.crop.y0], celda_px: 8, unidad_H_celdas: D.H_CELLS, baranda_alto: 3.0, muro_alto: 0,
    nota: 'derived from DAC3, no composition rule, no pillars, no rails; the rows are turned by the yaw of the room (see dac)',
    dac: { room: id, dir: r.dir, yaw: r.yaw, turns: r.turns, look: r.look, lookAfter: r.lookAfter, margin: r.margin, cropTiles: r.crop, roomBoxTiles: r.roomBox, cellsPerTile: D.CELLS, tiles: r.tiles, unit: 'S.levelH is in DAC tile units; altura = levelH x 2 cells', terH: P.terH, subH: P.subH, orientRatio: +room.ratio.toFixed(4) },
    matrices: {
      clase: pack(a.clase, NP.u1, sh), altura: pack(a.altura, NP.f4, sh), soporte: pack(a.soporte, NP.f4, sh), caminable: pack(asB1, NP.b1, sh), nivel: pack(a.nivel, NP.f8, sh),
      own: pack(a.own, NP.i8, sh), face: pack(a.face, NP.i8, sh), rails: pack(a.rails, NP.i8, [0, 3]), paso: pack(a.paso, NP.u1, sh) },
    pilares: [],
    etiquetas: { format: 'evodun-maqueta-etiquetas/0.1', id: r.id, label: label + ': room labels', source: { dac3: 'the room id of S.roomMap on the walkable cells of the room' }, shape: sh, pa_v2: pack(r.labels, NP.i8, sh),
      lab: { rule: 'where(pa_v2 >= 0, pa_v2, own); own = -1 everywhere', dtype: '<i8', cells: N, walkable_cells: r.tiles.cells, walkable_without_label: 0, walkable_label_from_own: 0 }, groups } };
  return { doc, conv: r };
};
exports.json = (doc) => JSON.stringify(doc) + '\n';
exports.file = (id) => path.join(ROOT, 'data', `stage3_sala_dac_${id}.json`);
