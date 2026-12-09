/* h20 PATCH of the maqueta 5F, JS port (an independent second implementation of tools/maqueta5f_h20_patch.py, written from the request, used by the tests).
   AUTHORISED by [U] 2026-12-09 ("ok, solo ponle una baranda o algo asi"): rows y 174-180, the 14 cells x 110-111 go from wall to floor of h24 (every matrix takes the value of the neighbour x 112 of the same row),
   7 railings [y, x, k] = [174..180, 109, 2] are appended to `rails`. The npz is NOT modified: `apply(npz)` returns the 8 pack matrices (dtype, shape, bytes) as the pack must carry them.
   npz = { name: { dtype, shape, bytes } } (as read by the test's readNpz). */
'use strict';
const Y = [174, 175, 176, 177, 178, 179, 180], X_WALL = [110, 111], X_SRC = 112, X_RAIL = 109, K_RAIL = 2;
const MATS = ['clase', 'altura', 'soporte', 'caminable', 'nivel', 'own', 'face', 'rails'];
const NEW_RAILS = Y.map((y) => [y, X_RAIL, K_RAIL]);
const CELLS = []; for (const y of Y) for (const x of X_WALL) CELLS.push([y, x]);
const SIZE = { '|u1': 1, '|b1': 1, '<f4': 4, '<f8': 8, '<i8': 8 };
const DTYPE = { clase: '|u1', altura: '<f4', soporte: '<f4', caminable: '|b1', nivel: '<f8', own: '<i8', face: '<i8', rails: '<i8' }, W = 182, H = 247;   // the dtypes and the shape of the npz (the test readers may return only `bytes`)
function apply(npz) {
  const out = {};
  for (const k of MATS) out[k] = { dtype: DTYPE[k], shape: k === 'rails' ? [npz[k].bytes.length / 24, 3] : [H, W], bytes: Buffer.from(npz[k].bytes) };
  for (const [y, x] of CELLS) for (const k of MATS.slice(0, 7)) { const s = SIZE[DTYPE[k]]; npz[k].bytes.copy(out[k].bytes, (y * W + x) * s, (y * W + X_SRC) * s, (y * W + X_SRC + 1) * s); }
  const add = Buffer.alloc(NEW_RAILS.length * 3 * 8); NEW_RAILS.forEach((r, i) => r.forEach((v, j) => add.writeBigInt64LE(BigInt(v), (i * 3 + j) * 8)));
  out.rails = { dtype: '<i8', shape: [npz.rails.bytes.length / 24 + NEW_RAILS.length, 3], bytes: Buffer.concat([npz.rails.bytes, add]) };
  return out;
}
/* GUARD of the originals ("byte for byte as in origin/main", tests of relleno, pauta, capas): the files that the h20 patch changes on purpose are PINNED by sha256 instead (any later change still fails);
   the rest (npz, csv, src/s5/maqueta.js, ...) keep being compared with origin/main. Returns true / false, or null when git cannot say. */
const PINNED = {   // sha256 of the files as the h20 patch leaves them
  'data/proto_maqueta_5f.json': '0e8799026e6fb9f922d3d14d14d90e46bfadaf13d31a1fe4153101d938b7242b',
  'data/proto_maqueta_5f_etiquetas.json': 'ecf28c48aa86e24b83e870472fc7334f21e88c0a393b419ea69104037fea58b7',
  'tools/derive_maqueta5f.py': 'e69a10ff63e39a6fe4868b80c1f44cfc1decc048b571f5c3e734058b2340981a' };
function guard(root, f) {
  const fs = require('fs'), path = require('path'), crypto = require('crypto'), cp = require('child_process');
  if (PINNED[f]) return crypto.createHash('sha256').update(fs.readFileSync(path.join(root, f))).digest('hex') === PINNED[f];
  try { const o = cp.execFileSync('git', ['show', 'origin/main:' + f], { cwd: root, stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 26 }); return Buffer.compare(o, fs.readFileSync(path.join(root, f))) === 0; } catch (e) { return null; }
}
module.exports = { PINNED, guard, apply, Y, X_WALL, X_SRC, X_RAIL, K_RAIL, NEW_RAILS, CELLS, MATS };
