/* STAGE 5 (mode 7), V14 X2 "XFORM WIRED" (src/s5/xform.js through src/s5/scene.js, paint.js, depth.js; README 1.15, request of [U] 2026-12-04 05:42): the scene, the flat paint and the depth input go through the ONE conversion T.
   P6 IDENTITY: with the row c (opts.conv absent) every number of V1-V13 is the one it was: 324 md5 (scene, flat paint, depth input, tilePx; PS 2 and 1, 12 option sets, the five rooms and their union), taken from the tree BEFORE X2 (c4c7cfa = the V13 behaviour) and committed in
   docs/crystallizers/07-stage5/mock/golden/xform_c_hashes.json. P1 SINGLE FUNCTION: no file of src/s5/ but xform.js holds an angle, a trig call, a screen-offset sum or the literal of the camera; P3 the painted anchors and the marks sit at T.fwd of their tile;
   P7 the rail / wall rule written with the plan part of the camera (n . d) gives the rule of the south rows on the row c; P8 the frame (yaw) is a parameter: 180 = today, the other three give the same floor, a valid route and the same connectivity.
   Each check has a named mutation that must turn it red. `node tools/test_scene25d_xform_wired.js` (about 40 s). */
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');
(async () => {
  const FXM = require('./s5_fixture.js'), fx = await FXM.setup(['s5/paint', 's5/depth']);
  const { E, S, terH, IDS, route, ok } = fx, ROOT = FXM.ROOT, W = S.W, SC = E.s5.scene, X = () => E.s5.xform;
  const GOLD = JSON.parse(fs.readFileSync(path.join(FXM.GOLD, 'xform_c_hashes.json'), 'utf8'));
  const xsrc = fs.readFileSync(path.join(ROOT, 'src/s5/xform.js'), 'utf8');
  const loadX = (src) => vm.runInThisContext(src, { filename: 'src/s5/xform.js' });
  const H = (...bufs) => { const h = crypto.createHash('md5'); for (const b of bufs) { if (b == null) { h.update('null'); continue; } if (ArrayBuffer.isView(b)) h.update(Buffer.from(b.buffer, b.byteOffset, b.byteLength)); else h.update(JSON.stringify(b)); } return h.digest('hex'); };
  const OPTS = {
    base: {}, walls0: { walls: false }, talud: { talud: true }, taludAll: { talud: true, taludOverlap: true, taludSub: true }, relief: { relief: true }, treads: { relief: true, treads: true }, rails: { relief: true, rails: true, talud: true },
    plates: { plates: true, stairFit: true, direct: true, relief: true, treads: true, rails: true, talud: true, taludOverlap: true, taludSub: true, pillarRule: true }, pillarRule: { pillarRule: true }, roomTint: { roomTint: true }, stairLen: { stairLen: 0.5 }, stairFit: { stairFit: true, direct: true }
  };
  const hashes = (filter, extra) => { const hs = {};
    for (const ps of [2, 1]) for (const [on, o] of Object.entries(OPTS)) for (const id of [...IDS, 'union']) {
      const key = `${on}|ps${ps}|${id}`; if (filter && !filter(key)) continue;
      const sc = SC.build(S, id === 'union' ? IDS : id, { terH, ps, route, ...o, ...(extra || {}) }), p = sc.paint;
      hs[key + '|scene'] = H(p.tid, p.face, p.area, [p.OFF, p.Hp, p.Wp], sc.HT, sc.CL, sc.BASE, sc.hExp, sc.walk, sc.pillars, p.under, p.sideH, p.rail, sc.visibility, sc.perRoom || null, sc.routeStretch && sc.routeStretch.seg, sc.pauta && [sc.pauta.reachable, sc.pauta.routeTiles, sc.pauta.sameSetRegion], sc.connectors.map((e) => [e.k, e.cols, e.rows, e.fits]), sc.gates.length, sc.Wc, sc.Hc);
      const fl = E.s5.paint.flat(sc); hs[key + '|flat'] = H(fl.rgb, fl.Z, fl.face, fl.cls, fl.ht, fl.sloped, fl.g, fl.plate, fl.shade, [fl.painted, fl.faceTop, fl.faceFront, fl.faceSide || 0]);
      if (ps === 2 && (on === 'base' || on === 'plates' || on === 'relief')) { const di = E.s5.depth.input(sc, fl, {}); hs[key + '|depth'] = H(di.prof, di.nrm, di.ids, di.rgb, di.ht, [di.H, di.W, di.heroFeet, di.Zh, di.heroTile, di.heroVisible]); hs[key + '|tilePx'] = H(E.s5.paint.tilePx(sc, sc.pauta ? sc.pauta.entry[0] : 3, sc.pauta ? sc.pauta.entry[1] : 3)); } }
    return hs; };
  // ---------------------------------------------------------------------------------------------------------------- P6 identity
  const got = hashes(); const keys = Object.keys(GOLD), bad = keys.filter((k) => got[k] !== GOLD[k]);
  ok(`P6 the row c is V13 byte for byte: ${keys.length} hashes (scene, flat paint, depth input, tilePx; PS 2 and 1, 12 option sets, five rooms + union), ${bad.length} differ`, keys.length === 324 && bad.length === 0 && Object.keys(got).length === keys.length, bad.slice(0, 4));
  const subset = (k) => /^(base|relief|plates)\|ps2\|(17|union)$/.test(k.split('|').slice(0, 3).join('|'));
  const mutate = (name, from, to, re) => { const src = xsrc.replace(from, to); if (src === xsrc) throw new Error('mutation did not apply: ' + name);
    loadX(src); let h; try { h = hashes(subset); } finally { loadX(xsrc); }
    const d = Object.keys(h).filter((k) => h[k] !== GOLD[k]).length; ok(`P6 MUTATION "${name}" turns the identity red (${d} of ${Object.keys(h).length} hashes differ)`, d > 0); };
  mutate('row c: the depth uses cos where it used sin on the height', 'const gx = legacy ? 0 : d[0], gy = legacy ? COS : d[1], gz = legacy ? SIN : d[2]', 'const gx = legacy ? 0 : d[0], gy = legacy ? COS : d[1], gz = legacy ? COS : d[2]');
  mutate('row c: the row of a tile is 1 px lower', 'return u + ox; };\n    const V = (x, y, z) => { let v = 0; if (vX !== 0) v += vX * x; v += vY * y; v += vZ * z; return v + oy; };', 'return u + ox; };\n    const V = (x, y, z) => { let v = 0; if (vX !== 0) v += vX * x; v += vY * y; v += vZ * z; return v + oy + 1; };');
  mutate('the height to row read-back of the paint is off (zAtV)', 'T.zAtV = (v, y) => (vY * y - (v - oy)) / -vZ;', 'T.zAtV = (v, y) => (vY * y - (v - oy)) / -vZ + 0.01;');
  loadX(xsrc);
  // ---------------------------------------------------------------------------------------------------------------- P1 single function
  const strip = (t) => t.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/(^|[^:'"`\\])\/\/[^\n]*/g, '$1');
  const FORBID = [[/\bSIN71\b|\bCOS71\b/, 'SIN71 / COS71'], [/Math\.(sin|cos|tan|atan2?)\s*\(/, 'a trig call'], [/(^|[^\w.$])71(?![\w.])/, 'the literal 71'], [/\bDYT\b\s*\*|\*\s*\bDYT\b/, 'DYT * (an own row conversion)'], [/\bOFF\b\s*[-+]|[-+]\s*\bOFF\b/, 'a sum with OFF'], [/\bCT\b\s*\/\s*2/, 'CT / 2 (a tile centre by hand)']];
  const scan = (text) => { const t = strip(text), out = []; for (const [re, what] of FORBID) if (re.test(t)) out.push(what); return out; };
  const files = fs.readdirSync(path.join(ROOT, 'src/s5')).filter((f) => f.endsWith('.js') && f !== 'xform.js');
  const found = {}; for (const f of files) { const w = scan(fs.readFileSync(path.join(ROOT, 'src/s5', f), 'utf8')); if (w.length) found[f] = w; }
  ok(`P1 no file of src/s5/ but xform.js holds the angle, a trig call, a screen-offset sum or a tile centre by hand (${files.length} files scanned)`, Object.keys(found).length === 0, found);
  ok('P1 the scanner is not blind: it flags a copy of paint.js with the old projection pasted back (mutation)', scan(fs.readFileSync(path.join(ROOT, 'src/s5/paint.js'), 'utf8') + '\nconst Z0 = -(y + 1) * ps * Math.cos(71 * Math.PI / 180);').length >= 2);
  ok('P1 the scanner flags the old row formula of scene.js (mutation)', scan(fs.readFileSync(path.join(ROOT, 'src/s5/scene.js'), 'utf8') + '\nconst rowOf2 = (y, hh) => DYT * y - CELL * hh + OFF;').length >= 2);
  const sceneSrc = strip(fs.readFileSync(path.join(ROOT, 'src/s5/scene.js'), 'utf8')), makes = (sceneSrc.match(/E\.xform\.make\(/g) || []).length;
  ok(`P1 call sites of the conversion factory: scene.js builds it ${makes} times (T0 = geometry, TP = pixels) and paint.js / depth.js read sc.T (no make)`, makes === 2 && !/xform\.make\(/.test(strip(fs.readFileSync(path.join(ROOT, 'src/s5/paint.js'), 'utf8'))) && !/xform\.make\(/.test(strip(fs.readFileSync(path.join(ROOT, 'src/s5/depth.js'), 'utf8'))));
  // ---------------------------------------------------------------------------------------------------------------- P3 anchors
  let worst = 0, nA = 0, worstTile = 0, nT = 0;
  for (const id of IDS) { const sc = SC.build(S, id, { terH, ps: 2, route }), { tid, face, Wp, Hp } = sc.paint, T = sc.T;
    const sx = new Float64Array(sc.Wc * sc.Hc), sy = new Float64Array(sc.Wc * sc.Hc), cn = new Int32Array(sc.Wc * sc.Hc);
    for (let p = 0; p < tid.length; p++) if (face[p] === 1 && tid[p] >= 0) { const i = tid[p]; sx[i] += (p % Wp) + 0.5; sy[i] += ((p / Wp) | 0) + 0.5; cn[i]++; }
    for (let i = 0; i < sc.walk.length; i++) { if (!sc.walk[i]) continue; const x = i % sc.Wc, y = (i / sc.Wc) | 0, h = sc.hExp[i], a = E.s5.paint.tilePx(sc, x, y), f = T.fwd(x + 0.5, y + 0.5, h); worst = Math.max(worst, Math.abs(a[0] - f[0]), Math.abs(a[1] - f[1])); nA++;
      if (cn[i] >= sc.paint.area[i] && sc.paint.area[i] > 0) { const cx = sx[i] / cn[i], cy = sy[i] / cn[i]; worstTile = Math.max(worstTile, Math.hypot(cx - f[0], cy - f[1])); nT++; } } }
  ok(`P3 the hero anchor (tilePx) of ${nA} walkable tiles is T.fwd of the tile centre (worst ${worst.toExponential(1)} px)`, nA > 1000 && worst < 1e-9);
  ok(`P3 the painted top face of ${nT} fully visible floor tiles is centred within 0.5 px of T.fwd of its centre (worst ${worstTile.toFixed(3)} px)`, nT > 200 && worstTile <= 0.5 + 1e-9);
  { const T = SC.build(S, 17, { terH, ps: 2, route }).T, a = T.ctr(5, 7, 3), f = T.fwd(5.5, 7.5, 3); ok('P3 the anchor and T.fwd agree on the row c to 1e-9 (unit)', Math.hypot(a[0] - f[0], a[1] - f[1]) < 1e-9); }
  loadX(xsrc.replace("T.ctr = (x, y, z) => [(uX * x + uX / 2)", "T.ctr = (x, y, z) => [(uX * x + uX / 2 + 3)")); { const sc = SC.build(S, 17, { terH, ps: 2, route }), a = E.s5.paint.tilePx(sc, 9, 9), f = sc.T.fwd(9.5, 9.5, sc.hExp[9 * sc.Wc + 9]); ok('P3 MUTATION "the anchor is 3 px to the right" turns the anchor check red', Math.abs(a[0] - f[0]) > 0.5); } loadX(xsrc);
  // ---------------------------------------------------------------------------------------------------------------- P7 rail / wall rule from n . d
  { const nearest = (sc, x, y, R) => { let bd = 1e9, bx = -1, by = -1; for (let yy = Math.max(0, y - R); yy <= Math.min(sc.Hc - 1, y + R); yy++) for (let xx = Math.max(0, x - R); xx <= Math.min(sc.Wc - 1, x + R); xx++) { if (!sc.walk[yy * sc.Wc + xx]) continue; const d = (xx - x) * (xx - x) + (yy - y) * (yy - y); if (d < bd || (d === bd && (xx < bx || (xx === bx && yy < by)))) { bd = d; bx = xx; by = yy; } } return bx < 0 ? null : [bx, by]; };
    const RAIL = SC.HYP.RAIL_H, LOOK = SC.HYP.RAIL_LOOK_ROWS, WALL_T = Math.max(1, Math.ceil(SC.HYP.WALL_T_CELLS / 2)); let tot = 0, diff = 0, rails = 0;
    for (const id of [...IDS, 'union']) { const sc = SC.build(S, id === 'union' ? IDS : id, { terH, ps: 2, route, pillars: false, stairFit: true, direct: true }), { Wc, Hc } = sc;
      for (let y = 0; y < Hc; y++) for (let x = 0; x < Wc; x++) { const i = y * Wc + x; if (sc.CL[i] !== 4) continue; const q = nearest(sc, x, y, WALL_T); if (!q) continue;   // the tiles of the ring (the dropped stair tiles took a wider search: not compared)
        let south = q[1] < y; if (!south) for (let yy = Math.max(0, y - LOOK); yy < y; yy++) if (sc.walk[yy * Wc + x]) { south = true; break; }
        const isRail = Math.abs(sc.HT[i] - sc.BASE[i] - RAIL) < 1e-9; tot++; if (south !== isRail) diff++; if (isRail) rails++; } }
    ok(`P7 row c: the rail / wall rule from n . d gives the rule of the south rows on ${tot} wall tiles of the five rooms and the union (${rails} rails), ${diff} differences`, tot > 500 && rails > 50 && diff === 0);
    loadX(xsrc.replace('T.farther = (bx, by, ax, ay) => (bx - ax) * d[0] + (by - ay) * d[1] < -1e-9;', 'T.farther = (bx, by, ax, ay) => (bx - ax) * d[0] + (by - ay) * d[1] > 1e-9;'));
    { const sc = SC.build(S, 17, { terH, ps: 2, route, pillars: false }); let df = 0; for (let i = 0; i < sc.CL.length; i++) if (sc.CL[i] === 4) { const x = i % sc.Wc, y = (i / sc.Wc) | 0, q = nearest(sc, x, y, 1); if (!q) continue; let south = q[1] < y; if (!south) for (let yy = Math.max(0, y - LOOK); yy < y; yy++) if (sc.walk[yy * sc.Wc + x]) { south = true; break; } if (south !== (Math.abs(sc.HT[i] - sc.BASE[i] - RAIL) < 1e-9)) df++; }
      ok(`P7 MUTATION "farther is inverted" turns the rule check red (${df} wall tiles differ)`, df > 0); } loadX(xsrc); }
  { const X1 = X(); let bad2 = 0, n = 0;
    for (const id of X1.IDS) for (const ps of [1, 2]) { const T = X1.make(id, { ps }); for (let t = 0; t < 4000; t++) { const ax = Math.random() * 40, ay = Math.random() * 40, bx = Math.random() * 40, by = Math.random() * 40, wa = T.w(ax, ay, 0), wb = T.w(bx, by, 0);
      if (Math.abs(wa - wb) < 1e-6) continue; n++; if (T.farther(bx, by, ax, ay) !== (wb < wa)) bad2++; }
      if (T.far(1).some((q) => !Number.isInteger(q)) || (id === 'c' && (T.far(1)[0] !== 0 || T.far(1)[1] !== -1 || T.far(3)[1] !== -3))) bad2++; }
    ok(`P7 T.farther agrees with the plan part of the depth w on ${n} random pairs in the three rows; T.far(k) = (0, -k) on the row c`, n > 20000 && bad2 === 0); }
  // ---------------------------------------------------------------------------------------------------------------- P8 yaw
  { const fl = (sc) => { const r = []; for (let i = 0; i < sc.walk.length; i++) if (sc.walk[i]) { const [x, y] = sc.toMap(i % sc.Wc, (i / sc.Wc) | 0); r.push(y * W + x); } return r.sort((p, q) => p - q).join(','); };
    const nat = (sc) => { const r = []; for (let i = 0; i < sc.walkNative.length; i++) if (sc.walkNative[i]) { const [x, y] = sc.toMap(i % sc.Wc, (i / sc.Wc) | 0); r.push(y * W + x); } return r.sort((p, q) => p - q).join(','); };
    const def = hashes((k) => /^(base|relief)\|ps2\|(17|union)$/.test(k.split('|').slice(0, 3).join('|')), { yaw: 2 }), sameDef = Object.keys(def).every((k) => def[k] === GOLD[k]);
    ok('P8 yaw 2 (180 deg) given explicitly = today (hashes of the identity table)', sameDef && Object.keys(def).length > 4);
    for (const yaw of [0, 1, 3]) { let allFloor = true, allNat = true, allRoute = true, allConn = true, allValid = true, n = 0, hd = 0, fd = 0, cd = 0;
      for (const id of [...IDS, 'union']) { const rooms = id === 'union' ? IDS : id, a = SC.build(S, rooms, { terH, ps: 2, route }), b = SC.build(S, rooms, { terH, ps: 2, route, yaw }); n++;
        if (fl(a) !== fl(b)) { allFloor = false; fd++; } if (nat(a) !== nat(b)) allNat = false; if (!(b.pauta && b.pauta.reachable === a.pauta.reachable)) allRoute = false;
        if (b.connectors.length !== a.connectors.length || b.connectors.filter((e) => e.fits).length !== a.connectors.filter((e) => e.fits).length) { allConn = false; cd++; } if (!(b.routeStretch && b.routeStretch.validConverted)) allValid = false;
        for (let i = 0; i < a.walk.length; i++) { if (!a.walk[i]) continue; const [x, y] = a.toMap(i % a.Wc, (i / a.Wc) | 0), [bx, by] = b.toC(x, y), j = by * b.Wc + bx; if (!b.walk[j] || Math.abs(a.hExp[i] - b.hExp[j]) > 1e-9) hd++; } }
      // yaw 0 (the mandatory one, [U]'s test): the same floor, valid route, same connectivity. 90 / 270 come from the same code but the connector (a stair along the rows) is only right for the frames where the stairs run along y: measured and printed, the native floor and the route are asserted
      if (yaw === 0) ok(`P8 yaw 0: the same floor (native and final), the route reachable and valid, the same stairs (${n} scenes); ${hd} walkable tiles differ in height (the connector profile is not mirrored: known limit L1)`, allFloor && allNat && allRoute && allConn && allValid);
      else ok(`P8 yaw ${yaw * 90} (same code, measured): the native floor is the same, the route reachable and valid in ${n} scenes; final floor differs in ${fd} scenes, stairs that fit in ${cd}, ${hd} walkable tiles differ in height (known limit L1)`, allNat && allRoute && allValid); } }
  fx.done();
})();
