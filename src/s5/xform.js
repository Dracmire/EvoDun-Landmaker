/* STAGE 5 (mode 7), X1 "XFORM": THE ONE COORDINATE CONVERSION of the 2.5D pass (docs/crystallizers/07-stage5/README.md 1.15; request of [U] 2026-12-04 05:42: "insertarlo en el proceso de creacion de 2.5d").
   [U]'s rule (2026-12-03): "2.5d real proviene de crear una espina alrededor de un nuevo set de coordenadas y generar despues todos los elementos en funcion de esa transformacion de coordenadas".
   ONE function T: world (x, y in DAC tiles of the view frame, z in cells of 8 px) -> (u, v, w) in px / depth, and ONE inverse. `w` grows TOWARDS the camera. Everything that places, paints or reads back a point of the scene goes through `E.s5.xform.make(id, opts)`.
   THE ONLY PLACE with the angle and with the images of the axes is the table ROWS below (and the angle: ANGLE). Three rows, all at 71 degrees (the decision of [U], no sweeps):
     c       Stage 5 as it is today (the control, the default): x -> (8, 0), y -> (0, 8 sin A), z -> (0, -8) per cell: an oblique view with a 90 degree vanishing angle; the side face has area 0 (it is simulated with insets in px elsewhere).
     fondo   cavalier 71, the BACK plane is the true one (XZ): z stays vertical, the ground shears: y -> (-8 cos A, 8 sin A). A side face (east) appears, 0.3256 of the front.
     piso    cavalier 71, the FLOOR is the true one (XY): the tile grid is exact, z leans 19 degrees: z -> (-8 cos A, -8 sin A).
   `w` of the rows fondo / piso is the unit kernel of the 2 x 3 matrix (one camera); the row c keeps the depth of today (w_c = y ps cos A + h sin A ZH, `Z` of paint.js / depth.js is -w_c): PROV, it is the patch H4 of the inventory, only in that row.
   opts: { ps (cells per tile, default 2), ox, oy (screen offset in px: the OFF of the scene), zGain (the ZH of the row c, default 1), mirror (test hook, no UI: flips the lateral sign of fondo / piso), wGrad ('core' default | 'c': the gradient of the row c on fondo / piso, a diagnostic for the depth pass) }.
   The float expressions of the row c reproduce, operation for operation, the ones scene.js / paint.js / depth.js wrote by hand (the build is byte for byte: tools/test_scene25d_xform.js P5, and the golden hashes of X2). */
(function (E0) {
  const E = E0.s5; if (!E) throw new Error('src/s5/xform.js must be loaded after src/s5/ns.js');
  const X = E.xform = {};
  const CELL = 8;                                     // px per cell (SNES); E.s5.scene.HYP.CELL is the same number (checked in the test)
  const ANGLE = 71;                                   // deg: the ONLY place the angle is written
  const A = ANGLE * Math.PI / 180, SIN = Math.sin(A), COS = Math.cos(A);
  X.ANGLE = ANGLE; X.CELL = CELL; X.SIN = SIN; X.COS = COS;
  /* the table: the image of each world axis in px per CELL (x, y: per cell of the plan; z: per cell of height), v down. `lat` = the lateral component that `mirror` flips. */
  const ROWS = {
    c: { id: 'c', name: 'Stage 5 today (control)', X: [1, 0], Y: [0, SIN], Z: [0, -1] },
    fondo: { id: 'fondo', name: 'Cavalier 71, back plane true', X: [1, 0], Y: [-COS, SIN], Z: [0, -1], lat: 'Y' },
    piso: { id: 'piso', name: 'Cavalier 71, floor plane true', X: [1, 0], Y: [0, 1], Z: [-COS, -SIN], lat: 'Z' }
  };
  X.IDS = ['c', 'fondo', 'piso']; X.ROWS = ROWS;
  const sgn = (v) => (v > 1e-12 ? 1 : v < -1e-12 ? -1 : 0);

  X.make = function (id, opts) {
    const R = ROWS[id]; if (!R) throw new Error(`E.s5.xform.make: unknown conversion "${id}" (c | fondo | piso)`);
    opts = opts || {};
    const ps = opts.ps == null ? 2 : opts.ps, ox = opts.ox || 0, oy = opts.oy || 0, zGain = typeof opts.zGain === 'number' && Number.isFinite(opts.zGain) ? opts.zGain : 1;
    const IX = R.X.slice(), IY = R.Y.slice(), IZ = R.Z.slice();
    if (opts.mirror === true && R.lat) { const m = R.lat === 'Y' ? IY : IZ; m[0] = -m[0]; }
    // px per TILE of x / y, px per CELL of z: the expressions are the ones of scene.js (CT = CELL * ps; DYT = CELL * SIN * ps; rowOf = DYT * y - CELL * h + OFF)
    const uX = CELL * IX[0] * ps, vX = CELL * IX[1] * ps, uY = CELL * IY[0] * ps, vY = CELL * IY[1] * ps, uZ = CELL * IZ[0], vZ = CELL * IZ[1];
    // the camera: d = the kernel of the 2 x 3 matrix (in cells), signed so that z (then y, then x) points to the camera
    const m = [[IX[0], IY[0], IZ[0]], [IX[1], IY[1], IZ[1]]];
    let d = [m[0][1] * m[1][2] - m[0][2] * m[1][1], m[0][2] * m[1][0] - m[0][0] * m[1][2], m[0][0] * m[1][1] - m[0][1] * m[1][0]];
    for (const k of [2, 1, 0]) if (Math.abs(d[k]) > 1e-12) { if (d[k] < 0) d = d.map((q) => -q); break; }
    const dn = Math.hypot(d[0], d[1], d[2]); d = d.map((q) => q / dn);
    // w: the gradient per cell (x, y as cells of the plan). The row c, and the diagnostic wGrad 'c', use the depth of today (sin / cos of the angle, ZH on the height); otherwise the unit kernel d
    const legacy = id === 'c' || opts.wGrad === 'c';
    const gx = legacy ? 0 : d[0], gy = legacy ? COS : d[1], gz = legacy ? SIN : d[2], zk = legacy ? zGain : 1;
    // w(x, y, z) in the same float order as paint.js: (y * ps) * cos + (z * sin) * zg   (the x term only when it exists)
    const W = (x, y, z) => { let w = 0; if (gx !== 0) w += (x * ps) * gx; if (gy !== 0) w += (y * ps) * gy; w += (z * gz) * zk; return w; };
    const U = (x, y, z) => { let u = uX * x; if (uY !== 0) u += uY * y; if (uZ !== 0) u += uZ * z; return u + ox; };
    const V = (x, y, z) => { let v = 0; if (vX !== 0) v += vX * x; v += vY * y; v += vZ * z; return v + oy; };
    // the 3 x 3 matrix (u, v, w over x, y, z) and its inverse
    const M = [[uX, uY, uZ], [vX, vY, vZ], [gx * ps, gy * ps, gz * zk]];
    const det = M[0][0] * (M[1][1] * M[2][2] - M[1][2] * M[2][1]) - M[0][1] * (M[1][0] * M[2][2] - M[1][2] * M[2][0]) + M[0][2] * (M[1][0] * M[2][1] - M[1][1] * M[2][0]);
    if (!(Math.abs(det) > 1e-9)) throw new Error('E.s5.xform.make: the matrix (u, v, w) is not invertible');
    const Mi = [[(M[1][1] * M[2][2] - M[1][2] * M[2][1]) / det, (M[0][2] * M[2][1] - M[0][1] * M[2][2]) / det, (M[0][1] * M[1][2] - M[0][2] * M[1][1]) / det],
      [(M[1][2] * M[2][0] - M[1][0] * M[2][2]) / det, (M[0][0] * M[2][2] - M[0][2] * M[2][0]) / det, (M[0][2] * M[1][0] - M[0][0] * M[1][2]) / det],
      [(M[1][0] * M[2][1] - M[1][1] * M[2][0]) / det, (M[0][1] * M[2][0] - M[0][0] * M[2][1]) / det, (M[0][0] * M[1][1] - M[0][1] * M[1][0]) / det]];
    const T = { id, row: R, ps, ox, oy, zGain, d, legacyW: legacy, mirror: opts.mirror === true, det, M, uX, uY, uZ, vX, vY, vZ };
    T.u = U; T.v = V; T.w = W;
    T.fwd = (x, y, z) => [U(x, y, z), V(x, y, z), W(x, y, z)];
    T.inv = (u, v, w) => { const a = u - ox, b = v - oy; return [Mi[0][0] * a + Mi[0][1] * b + Mi[0][2] * w, Mi[1][0] * a + Mi[1][1] * b + Mi[1][2] * w, Mi[2][0] * a + Mi[2][1] * b + Mi[2][2] * w]; };
    // a pixel and a known height -> (x, y) of the world (the 2 x 2 system of u, v)
    const d2 = uX * vY - uY * vX;
    T.invAtZ = (u, v, z) => { const a = u - ox - uZ * z, b = v - oy - vZ * z; return [(vY * a - uY * b) / d2, (uX * b - vX * a) / d2]; };
    // a pixel and a plane z = z0 + k (y - y0) (a sloped surface along y: the ramps): -> [x, y, z]
    T.invAtPlane = (u, v, z0, k, y0) => { const c0 = z0 - k * y0, uy = uY + uZ * k, vy = vY + vZ * k, a = u - ox - uZ * c0, b = v - oy - vZ * c0, dd = uX * vy - uy * vX, x = (vy * a - uy * b) / dd, y = (uX * b - vX * a) / dd; return [x, y, c0 + k * y]; };
    T.d = d;
    T.vis = (nx, ny) => nx * d[0] + ny * d[1] > 1e-9;               // a vertical face whose outward normal is (nx, ny) (horizontal, in the plan) is seen from the camera
    T.visTop = d[2] > 1e-9;
    const ex = [uX, vX], ey = [uY, vY], ez = [uZ * ps, vZ * ps], CT = CELL * ps, cross = (a, b) => Math.abs(a[0] * b[1] - a[1] * b[0]) / (CT * CT);
    T.faceMul = { tapa: cross(ex, ey), frente: cross(ex, ez), lado: cross(ey, ez) };       // the area of the top / south (+y) / east (+x) face of a unit column over the area of a tile
    T.order = { x: sgn(d[0]) || 1, y: sgn(d[1]) || 1 };                                      // painter order: along every axis, from the far side towards the camera; d.x = 0 keeps today's x ascending
    T.yaw = (k) => X.yaw(k);
    return T;
  };

  /* YAW of the view frame: a turn of k * 90 deg of the map. `box` = { x0, x1, y0, y1 } (inclusive, the crop of the scene in map tiles). k = 2 is today's frame (x = x1 - cx, y = y1 - cy). Returns the size of the cropped frame and both maps. Pure. */
  X.yaw = function (k, box) {
    k = (((k | 0) % 4) + 4) % 4; if (!box) return { k };
    const { x0, x1, y0, y1 } = box, w = x1 - x0 + 1, h = y1 - y0 + 1;
    if (k === 0) return { k, Wc: w, Hc: h, toMap: (cx, cy) => [x0 + cx, y0 + cy], toC: (x, y) => [x - x0, y - y0] };
    if (k === 2) return { k, Wc: w, Hc: h, toMap: (cx, cy) => [x1 - cx, y1 - cy], toC: (x, y) => [x1 - x, y1 - y] };
    if (k === 1) return { k, Wc: h, Hc: w, toMap: (cx, cy) => [x0 + cy, y1 - cx], toC: (x, y) => [y1 - y, x - x0] };
    return { k, Wc: h, Hc: w, toMap: (cx, cy) => [x1 - cy, y0 + cx], toC: (x, y) => [y - y0, x1 - x] };
  };
})(window.EVO);
