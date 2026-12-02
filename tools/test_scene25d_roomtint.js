/* STAGE 5 (mode 7), V12 "ROOM TINT" (src/s5/scene.js + src/s5/paint.js, no browser; README 1.13): a tint on the FLOOR of every room, from the room's own hue, so that the rooms of the common plane are not one seamless mass
   (user, 2026-12-02 02:31, on the D12 look: "activa de una vez esta opcion para poner tinte al piso basado en la sala, asi puedo verlo, si no son seamless"). The terrain renderer's `roomTint` (src/render.js) does not reach Cam 9: the
   2.5D painter never read it. This is a Stage-5-only COLOUR pass: `opts.roomTint` of `E.s5.scene.build` hands the painter the room of every cell (`sc.roomC`, the cropped S.roomMap, read-only copy) and `PNT.flat` multiplies the
   TOP face of the floor tiles (classes 1 and 2) by a colour that keeps the luminance: hue = the DAC room hue (id * 137.508 mod 360, the same colour the room chips and the terrain tint use), strength `opts.roomTintK` (0-1, default
   `PNT.ROOMTINT.K`). Walls, pillars, stairs, doorways, the fronts of the steps, the ids, the faces, the Z and `ht` never change: it is a tone, so the depth pass (which reads the flat colour) and the walking do not change.
   OPT-IN at module level: absent / false = the V11 build and paint byte for byte (the goldens of the paint and depth tests stay green).
   (1) the option: absent and false give the same scene and no `roomC` / `roomTint` key; with it the scene carries `roomC` (Int32Array Wc * Hc) with only the window's rooms on its walkable cells; geometry hashes are identical;
   (2) the paint: off = the very same bytes as before; on = ids, faces, classes, Z, `ht` identical, colour changed on floor top pixels (class 1 / 2, face 1) only;
   (3) it keeps the luminance (mean luma of the floor within 3 %) and makes the rooms different: for each pair of chain neighbours (27-20, 20-17, 17-6, 6-5) the distance between the mean floor colours of the two rooms grows
       from the untinted value to at least 12 RGB units; k = 0 is the untinted paint; the distance grows with k;
   (4) the depth input carries the tinted colour.
   Mutations (run once by hand, listed in the PR): ignore the flag in `flat`; tint every class; drop the luminance normalisation; roomC from the wrong cell: each turns a check red.
     node tools/test_scene25d_roomtint.js */
const crypto = require('crypto');
const fx = require('./s5_fixture.js');
const hashB = (b) => crypto.createHash('sha1').update(Buffer.from(b.buffer, b.byteOffset, b.byteLength)).digest('hex');

(async () => {
  const { E, S, terH, route, IDS, ok, done } = await fx.setup(['s5/paint', 's5/depth']);
  const SC = E.s5.scene, PNT = E.s5.paint, D = E.s5.depth;
  const PAGE = { terH, ps: 2, route, relief: true, talud: true, taludOverlap: true, taludSub: true, treads: true, rails: true, stairLen: 0.5, pillarRule: true };   // the options the page runs with
  const geo = (sc) => hashB(sc.CL) + hashB(sc.ter) + hashB(sc.walk) + hashB(sc.paint.tid) + hashB(sc.paint.face) + hashB(Float64Array.from(sc.HT, (v) => (Number.isNaN(v) ? -999 : v)));

  ok('the paint exposes the tint constants: strength, saturation, lightness of the hue colour', !!PNT.ROOMTINT && PNT.ROOMTINT.K > 0 && PNT.ROOMTINT.K <= 1 && PNT.ROOMTINT.SAT > 0 && PNT.ROOMTINT.LIG > 0, PNT.ROOMTINT);
  if (!PNT.ROOMTINT) return done();

  // ------------------------------------------------------------------ (1) the option
  const base = SC.build(S, IDS, PAGE), off = SC.build(S, IDS, { ...PAGE, roomTint: false }), on = SC.build(S, IDS, { ...PAGE, roomTint: true });
  ok('absent and false are the same scene (byte for byte) and have no `roomC` / `roomTint` key', geo(base) === geo(off) && !('roomC' in base) && !('roomTint' in base) && !('roomC' in off) && !('roomTint' in off));
  ok('with the option the geometry is identical (the tint is a colour, not a shape)', geo(on) === geo(base));
  ok('with the option the scene carries `roomTint` true and `roomC`, one Int32 per cell', on.roomTint === true && on.roomC instanceof Int32Array && on.roomC.length === on.Wc * on.Hc, on.roomC && on.roomC.length);
  if (!(on.roomC instanceof Int32Array)) return done();
  const inWin = new Set(IDS); let walkN = 0, walkIn = 0; for (let i = 0; i < on.walk.length; i++) if (on.walk[i]) { walkN++; if (inWin.has(on.roomC[i])) walkIn++; }
  ok('every walkable cell of the union belongs to one of the five rooms of the window', walkN > 1000 && walkIn === walkN, { walkN, walkIn });
  const seen = new Set(); for (let i = 0; i < on.walk.length; i++) if (on.walk[i]) seen.add(on.roomC[i]);
  ok('all five rooms are present on the walkable cells', IDS.every((r) => seen.has(r)), [...seen]);
  // roomC is the cropped S.roomMap at the cell's map tile (the scene is turned 180 degrees: toMap)
  let mism = 0, chk = 0; for (let i = 0; i < on.roomC.length; i += 7) { const [mx, my] = on.toMap(i % on.Wc, (i / on.Wc) | 0); const v = mx >= 0 && my >= 0 && mx < S.W && my < S.H ? S.roomMap[my * S.W + mx] : 0; chk++; if (v !== on.roomC[i]) mism++; }
  ok('roomC is S.roomMap read through toMap at every cell', mism === 0 && chk > 500, { mism, chk });
  const k5 = SC.build(S, IDS, { ...PAGE, roomTint: true, roomTintK: 0.8 });
  ok('the strength is carried by the scene: `roomTintK` only when asked for', k5.roomTintK === 0.8 && !('roomTintK' in on), [k5.roomTintK, on.roomTintK]);

  // ------------------------------------------------------------------ (2) the paint
  const f0 = PNT.flat(base), f1 = PNT.flat(on), fK0 = PNT.flat(SC.build(S, IDS, { ...PAGE, roomTint: true, roomTintK: 0 })), fOff = PNT.flat(off);
  const n = f0.Wp * f0.Hp;
  ok('tint off (absent or false) = the very same colour bytes as before', hashB(fOff.rgb) === hashB(f0.rgb) && hashB(fOff.Z) === hashB(f0.Z));
  ok('ids, faces, classes, tiles, Z and ht are identical with the tint on', hashB(f1.face) === hashB(f0.face) && hashB(f1.cls) === hashB(f0.cls) && hashB(f1.tid) === hashB(f0.tid) && hashB(f1.Z) === hashB(f0.Z) && hashB(f1.ht) === hashB(f0.ht));
  ok('strength 0 is the untinted paint (byte for byte)', hashB(fK0.rgb) === hashB(f0.rgb));
  let changedFloorTop = 0, changedOther = 0, floorTop = 0;
  for (let p = 0; p < n; p++) { const isFloorTop = f0.face[p] === 1 && (f0.cls[p] === 1 || f0.cls[p] === 2); if (isFloorTop) floorTop++;
    const d = f0.rgb[p * 3] !== f1.rgb[p * 3] || f0.rgb[p * 3 + 1] !== f1.rgb[p * 3 + 1] || f0.rgb[p * 3 + 2] !== f1.rgb[p * 3 + 2]; if (d) { if (isFloorTop) changedFloorTop++; else changedOther++; } }
  ok('only the top of the floor tiles (class 1 / 2, face 1) changes colour: nothing else (walls, pillars, stairs, fronts, doorways)', changedOther === 0 && changedFloorTop > 0.5 * floorTop, { changedFloorTop, changedOther, floorTop });

  // ------------------------------------------------------------------ (3) luminance and difference between rooms
  const luma = (r, g, b) => 0.299 * r + 0.587 * g + 0.114 * b;
  const roomMeans = (fl, sc) => { const acc = new Map(IDS.map((r) => [r, [0, 0, 0, 0]])); for (let p = 0; p < n; p++) { if (!(fl.face[p] === 1 && (fl.cls[p] === 1 || fl.cls[p] === 2))) continue; const i = fl.tid[p], r = sc.roomC ? sc.roomC[i] : sc.tmpRoom[i], a = acc.get(r); if (!a) continue; a[0] += fl.rgb[p * 3]; a[1] += fl.rgb[p * 3 + 1]; a[2] += fl.rgb[p * 3 + 2]; a[3]++; } const o = {}; for (const [r, a] of acc) o[r] = a[3] ? [a[0] / a[3], a[1] / a[3], a[2] / a[3], a[3]] : null; return o; };
  base.tmpRoom = on.roomC;   // the untinted scene has no roomC: measure it with the same cell -> room map
  const m0 = roomMeans(f0, base), m1 = roomMeans(f1, on);
  ok('every room has floor pixels to measure', IDS.every((r) => m0[r] && m0[r][3] > 200 && m1[r] && m1[r][3] > 200), IDS.map((r) => m0[r] && m0[r][3]));
  let l0 = 0, l1 = 0, c0 = 0; for (const r of IDS) { l0 += luma(...m0[r]) * m0[r][3]; l1 += luma(...m1[r]) * m1[r][3]; c0 += m0[r][3]; }
  ok(`it keeps the luminance: the mean luma of the floor changes by less than 3 % (${(l0 / c0).toFixed(1)} -> ${(l1 / c0).toFixed(1)})`, Math.abs(l1 - l0) / l0 < 0.03, { l0: l0 / c0, l1: l1 / c0 });
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const PAIRS = [[27, 20], [20, 17], [17, 6], [6, 5]];
  const d0 = PAIRS.map(([a, b]) => dist(m0[a], m0[b])), d1 = PAIRS.map(([a, b]) => dist(m1[a], m1[b]));
  console.log('MEASURED mean floor colour distance of the chain neighbours (27-20, 20-17, 17-6, 6-5), untinted: ' + d0.map((v) => v.toFixed(1)).join(', ') + ' | tinted: ' + d1.map((v) => v.toFixed(1)).join(', '));
  ok('the rooms of every chain neighbour pair are at least 12 RGB units apart with the tint, and further apart than without it', d1.every((v, i) => v >= 12 && v > d0[i]), { d0, d1 });
  const fHi = PNT.flat(k5), mHi = roomMeans(fHi, k5), dHi = PAIRS.map(([a, b]) => dist(mHi[a], mHi[b]));
  ok('the distance grows with the strength (0.8 is further apart than the default for every pair)', dHi.every((v, i) => v > d1[i]), { d1, dHi });
  // two floor pixels of ONE room and the same terrace and checker parity have the same colour (no noise): the tint is a function of the room
  const same = (() => { const seen = new Map(); let bad = 0; for (let p = 0; p < n; p++) { if (!(f1.face[p] === 1 && f1.cls[p] === 1)) continue; const i = f1.tid[p], k = on.roomC[i] + ':' + on.ter[i] + ':' + (((i % on.Wc) + ((i / on.Wc) | 0)) % 2) + ':' + (on.CL[i]); const v = f1.rgb[p * 3] + ',' + f1.rgb[p * 3 + 1] + ',' + f1.rgb[p * 3 + 2]; if (seen.has(k)) { if (seen.get(k) !== v) bad++; } else seen.set(k, v); } return { bad, groups: seen.size }; })();
  ok('inside one room, one terrace and one checker parity the tint is the same colour (it is a function of the room, no noise)', same.bad === 0 && same.groups > 5, same);

  // ------------------------------------------------------------------ (4) the depth pass reads the tinted colour
  const i0 = D.input(base, f0), i1 = D.input(on, f1);
  const planes = Object.keys(i1).filter((k) => ArrayBuffer.isView(i1[k]) && i1[k].length >= i1.W * i1.H * 3);
  ok('the A1 input has a colour plane and it differs between the untinted and the tinted scene', planes.length >= 1 && planes.some((k) => hashB(i0[k]) !== hashB(i1[k])), planes);
  done();
})();
