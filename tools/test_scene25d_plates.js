/* STAGE 5 (mode 7), V13 PLATES (D13 follow-up, [U] 2026-12-02 14:57 "capas"): the sub-terraces of the floor as stacked plates. OPT-IN at module level (opts.plates of E.s5.scene.build; absent / false = the V11 frame byte for byte).
   The pass (src/s5/paint.js, after the tile painter) works on the id buffer and the per-pixel arrays, so the grid, the heights, the walking, the route and the visibility never change; it only recolours FLOOR TOP pixels:
     L3 tone   : each sub-level of a terrace gets its own tone (DAC3's lift, +-TONE per level around the middle one)
     L2 rim    : the band RIM px to the LEFT of a higher floor plate, in the plate's own tone x RIM_K (the second visible side of every plate, also where the geometry shows none)
     L2 lip    : the plate's own left-most pixel column, x (1 + LIP)
     L1 shadow : a soft darkening SHADOW px beyond the rim (left) and below the front face (south), SHADOW_K at the contact
   MIN_DROP (cells) is the smallest step that gets a rim. The hashes below were taken on the V11 tree BEFORE the pass existed.
     node tools/test_scene25d_plates.js */
const crypto = require('crypto');
const fx = require('./s5_fixture.js');
const BASE = {   // md5 of (rgb, Z, cls) of the flat paint on the V11 tree, page options and neutral options, room 27 / 20 / 17 / 6 / 5 / the five as one scene
  'neutral:27': '229db29586e5e7f6d94f688f5fd5cfb3', 'neutral:20': '5ebc3361c3600b0d3a786df70834d434', 'neutral:17': 'a3cd9eb975c14c3da103f1390cba1196', 'neutral:6': '6812f7fdddf84ca820a3956d33763d6a', 'neutral:5': 'e7f559bd16f3f6e4c383e0db99f20e0f', 'neutral:union': '5503ee84a4df8ced37595968962a12f2',
  'page:27': '83259d733004dfdeac2d2c4f9c63af60', 'page:20': '477b6df1e2fbcd5ed986f95bc5ac47c8', 'page:17': '8daf6755e7d9e5f5654305304bb7ab45', 'page:6': '8818bcc94437115dbc17b9f376474edd', 'page:5': '900892d6b026947fa99068a840d8df19', 'page:union': 'ff3d8f6de9dd5d6fedc4879e228af975' };
(async () => {
  const f = await fx.setup(['render', 's5/paint']), { E, S, terH, IDS, route, ok } = f, PNT = E.s5.paint, SC = E.s5.scene;
  const PAGE = { terH, ps: 2, relief: true, treads: true, rails: true, talud: true, taludOverlap: true, taludSub: true, pillarRule: true, pillarGap: 6, stairLen: 0.5 };
  const md5 = (fl) => crypto.createHash('md5').update(Buffer.from(fl.rgb.buffer)).update(Buffer.from(fl.Z.buffer)).update(Buffer.from(fl.cls)).digest('hex');
  const build = (room, o) => SC.build(S, room === 'union' ? IDS : room, { ...o, route });
  const ROOMS = [27, 20, 17, 6, 5, 'union'];

  // ---------------------------------------------------------------- OFF = the V11 frame byte for byte
  for (const [name, o] of [['neutral', { terH, ps: 2 }], ['page', PAGE]]) for (const room of ROOMS) {
    const a = PNT.flat(build(room, o)), b = PNT.flat(build(room, { ...o, plates: false }));
    ok(`${name} ${room}: no plates option = the V11 frame (hash)`, md5(a) === BASE[name + ':' + room]);
    ok(`${name} ${room}: plates false = the same frame`, md5(b) === BASE[name + ':' + room]);
    ok(`${name} ${room}: a scene without plates carries none of its fields`, !build(room, o).plates && !build(room, o).subTone && !a.plate);
  }

  // ---------------------------------------------------------------- ON: what changes and what must not
  let totRim = 0, totShadow = 0, totLip = 0, totChanged = 0;
  for (const room of ROOMS) {
    const off = build(room, PAGE), on = build(room, { ...PAGE, plates: true }), a = PNT.flat(off), b = PNT.flat(on), tag = `page ${room}`;
    ok(`${tag}: the scene reports its plate parameters`, on.plates && on.plates.RIM === SC.PLATES.RIM && on.plates.TONE === SC.PLATES.TONE && on.subTone instanceof Float32Array && on.subTone.length === on.Wc * on.Hc, on.plates);
    let same = true; for (const k of ['walk', 'CL', 'ter', 'stairC']) if (Buffer.compare(Buffer.from(off[k].buffer || new Uint8Array(off[k]).buffer), Buffer.from(on[k].buffer || new Uint8Array(on[k]).buffer)) !== 0) same = false;
    ok(`${tag}: grid, classes, terraces and stairs are identical`, same);
    ok(`${tag}: heights are identical`, off.HT.every((v, i) => Object.is(v, on.HT[i])) && off.BASE.every((v, i) => Object.is(v, on.BASE[i])));
    ok(`${tag}: the id buffer and the faces are identical`, Buffer.compare(Buffer.from(off.paint.tid.buffer), Buffer.from(on.paint.tid.buffer)) === 0 && Buffer.compare(Buffer.from(off.paint.face), Buffer.from(on.paint.face)) === 0);
    ok(`${tag}: visibility and the route stretch are identical`, JSON.stringify(off.visibility) === JSON.stringify(on.visibility) && JSON.stringify(off.routeStretch) === JSON.stringify(on.routeStretch));
    ok(`${tag}: the painter returns the plate map`, b.plate instanceof Uint8Array && b.plate.length === b.Wp * b.Hp);
    // only FLOOR TOP pixels may change colour
    let bad = 0, changed = 0, rim = 0, shadow = 0, lip = 0;
    for (let p = 0; p < b.Wp * b.Hp; p++) {
      const d = a.rgb[p * 3] !== b.rgb[p * 3] || a.rgb[p * 3 + 1] !== b.rgb[p * 3 + 1] || a.rgb[p * 3 + 2] !== b.rgb[p * 3 + 2];
      if (b.plate[p] === 1) rim++; else if (b.plate[p] === 2) shadow++; else if (b.plate[p] === 3) lip++;
      if (d) { changed++; if (!(b.face[p] === 1 && (b.cls[p] === 1 || b.cls[p] === 2))) bad++; }
      if (a.face[p] !== b.face[p] || a.cls[p] !== b.cls[p]) bad++;
    }
    ok(`${tag}: only floor top pixels change (${changed} changed, ${rim} rim, ${shadow} shadow, ${lip} lip)`, bad === 0 && changed > 0, { bad });
    totRim += rim; totShadow += shadow; totLip += lip; totChanged += changed;
    // the corner rule (the page's setup: the plates REPLACE the lean of the floor steps): the two shadows add where both reach (never past SHADOW_CAP), so some shadow pixels are darker than a single shadow can be
    { const c2 = PNT.flat(build(room, { ...PAGE, taludSub: false, plates: true })); let corner = 0, over = 0, single = 0, sh2 = 0; for (let p = 0; p < c2.Wp * c2.Hp; p++) if (c2.plate[p] === 2) { sh2++; if (c2.shade[p] > SC.PLATES.SHADOW_K + 1e-6) corner++; if (c2.shade[p] > SC.PLATES.SHADOW_CAP + 1e-6) over++; if (c2.shade[p] <= SC.PLATES.SHADOW_K + 1e-6) single++; }
      ok(`${tag}: shadow strength never passes SHADOW_CAP, and corners are darker than a single shadow (${corner} corner pixels of ${sh2})`, over === 0 && single > 0 && corner > 0, { corner, over }); }
    // geometry of the rim / shadow: a higher floor plate lies within reach of every marked pixel
    const { Wp, Hp } = b, MIN = SC.PLATES.MIN_DROP, R = SC.PLATES.RIM, SH = SC.PLATES.SHADOW, HTt = on.HT;
    const higher = (p, q) => { const i = b.tid[p], j = b.tid[q]; if (j < 0 || b.face[q] === 0 || !(b.cls[q] === 1 || b.cls[q] === 2) || !(b.face[q] === 1 || b.face[q] === 2)) return false; return HTt[j] >= HTt[i] + MIN - 1e-9; };
    let badRim = 0, badSh = 0, badLip = 0;
    for (let r = 0; r < Hp; r++) for (let c = 0; c < Wp; c++) { const p = r * Wp + c, k = b.plate[p]; if (!k) continue;
      if (k === 1) { let hit = false; for (let d = 1; d <= R && c + d < Wp; d++) if (higher(p, p + d)) { hit = true; break; } if (!hit) badRim++; }
      else if (k === 2) { let hit = false; for (let d = 1; d <= R + SH && c + d < Wp; d++) if (higher(p, p + d)) { hit = true; break; } for (let d = 1; d <= SH && r - d >= 0 && !hit; d++) if (b.face[p - d * Wp] === 2 && higher(p, p - d * Wp)) hit = true; if (!hit) badSh++; }
      else if (k === 3) { const q = p - 1; const i = b.tid[p], j = c > 0 ? b.tid[q] : -1; if (!(j >= 0 && b.face[q] === 1 && (b.cls[q] === 1 || b.cls[q] === 2) && HTt[i] >= HTt[j] + MIN - 1e-9)) badLip++; } }
    ok(`${tag}: every rim pixel has a higher plate within ${R} px to its right`, badRim === 0, { badRim });
    ok(`${tag}: every shadow pixel is beside a rim (<= ${R + SH} px) or under a front face (<= ${SH} px)`, badSh === 0, { badSh });
    ok(`${tag}: every lip pixel is the left-most column of a higher plate`, badLip === 0, { badLip });
    // L3 on the pixels: a plain floor top pixel (no rim, lip or shadow) is the V11 colour x the tone of its sub-level
    let badTone = 0, toned = 0; for (let p = 0; p < b.Wp * b.Hp; p++) { if (b.face[p] !== 1 || !(b.cls[p] === 1 || b.cls[p] === 2) || b.plate[p]) continue; const m = on.subTone[b.tid[p]]; if (m !== 1) toned++;
      for (let j = 0; j < 3; j++) if (Math.abs(b.rgb[p * 3 + j] - Math.min(a.rgb[p * 3 + j] * m, 255)) > 1e-3) { badTone++; break; } }
    ok(`${tag}: a plain floor pixel is the V11 colour x the tone of its sub-level (${toned} toned)`, badTone === 0 && toned > 0, { badTone });
    // the tone: the sub-levels of one terrace get ordered, distinct tones (only tiles a stair did not re-profile: a connector moves heights off the levels)
    const byTer = new Map(); for (let i = 0; i < on.Wc * on.Hc; i++) if ((on.CL[i] === 1 || on.CL[i] === 2) && Math.abs(on.hExp[i] - on.hNative[i]) < 1e-9) { const key = on.ter[i]; if (!byTer.has(key)) byTer.set(key, new Map()); byTer.get(key).set(+on.HT[i].toFixed(4), on.subTone[i]); }
    let ordered = true, distinct = 0, flat = 0; for (const [, m] of byTer) { const hs = [...m.keys()].sort((x, y) => x - y); for (let k = 1; k < hs.length; k++) { if (!(m.get(hs[k]) > m.get(hs[k - 1]) - 1e-9)) ordered = false; if (m.get(hs[k]) > m.get(hs[k - 1]) + 1e-9) distinct++; else flat++; } }
    ok(`${tag}: within a terrace a higher sub-level never gets a darker tone (${distinct} steps with a lift)`, ordered && distinct > 0, { flat });
    ok(`${tag}: the tone stays inside the DAC3 lift (+-${SC.PLATES.TONE} per level, <= 3 levels either side)`, on.subTone.every((v) => Math.abs(v - 1) <= 3 * SC.PLATES.TONE + 1e-9));
  }
  ok('the five rooms together get rims, shadows and lips', totRim > 0 && totShadow > 0 && totLip > 0, { totRim, totShadow, totLip });

  // ---------------------------------------------------------------- the parameters are real switches
  { const on0 = (o) => PNT.flat(build(17, { ...PAGE, plates: o }));
    const none = on0({ RIM: 0, SHADOW: 0, TONE: 0, LIP: 0 }), full = on0(true), noRim = on0({ RIM: 0 }), noSh = on0({ SHADOW: 0 }), noTone = build(17, { ...PAGE, plates: { TONE: 0 } });
    const count = (fl, k) => { let n = 0; for (let p = 0; p < fl.plate.length; p++) if (fl.plate[p] === k) n++; return n; };
    ok('RIM 0: no rim pixel (the shadow beside it is not drawn either: nothing to measure from)', count(noRim, 1) === 0 && count(full, 1) > 0, { rim: count(full, 1) });
    ok('SHADOW 0: no shadow pixel, the rim stays', count(noSh, 2) === 0 && count(noSh, 1) === count(full, 1), { rim: count(noSh, 1), full: count(full, 1) });
    ok('TONE 0: every sub-tone is 1', noTone.subTone.every((v) => v === 1));
    ok('all four at 0: the frame is the V11 frame', md5(none) === BASE['page:17'], md5(none));
    const wide = PNT.flat(build(17, { ...PAGE, plates: { RIM: 6 } })); ok('RIM 6 paints more rim than RIM 3', count(wide, 1) > count(full, 1), { rim6: count(wide, 1), rim3: count(full, 1) });
    const hi = PNT.flat(build(17, { ...PAGE, plates: { MIN_DROP: 50 } })); ok('a MIN_DROP above every step: no rim, no lip, no shadow', count(hi, 1) + count(hi, 2) + count(hi, 3) === 0);
  }
  f.done();
})().catch((e) => { console.error(e); process.exit(1); });
