/* STAGE 5 (mode 7), PARITY OF THE TWO NEUTRAL MAQUETAS (no browser): the DAC3 3D maqueta (the BARE shape of `E.s3.shape`: no orientation, no planes, no props) against the Stage 5 2.5D scene built with NO optional addition
   (`E.s5.scene.build(S, id, { terH, ps: 2 })`: no relief, talud, floor steps, wall under pillars, treads, rails, pillar rule, room tint, route, common plane, stair length 1), for the five rooms of the window 27, 20, 17, 6, 5.
   Why: D13 of the Stage 5 checklist asks whether the 3D model the 2.5D scenes are derived from is a good one, and the comparison is only fair when BOTH sides are neutral: the page defaults of Stage 5 carry talud, relief, treads, rails
   and the rest, which are not the maqueta (the neutral 2.5D loses the sub-terraces the additions bring back). The reference recipe is docs/crystallizers/07-stage5/MODELO_ACTUAL.md (v2.5).
   (A) INVARIANTS, asserted: the scene is really neutral; no walkable tile of the DAC3 room is lost; the only tiles the scene adds are connector tiles (the expanded stair); terraces and heights are the DAC3 ones tile by tile
       (scene hNative = levelH[fine] x TER_JUMP / terH, exactly); every sub-level of the room survives in the data, in order; the DAC3 renderer gives every sub-level its own tone (the premise of the visual comparison).
   (B) MEASURED, NOT ENFORCED (printed as INFO lines): how many sub-level steps the NEUTRAL painter shows. Under the orthographic Cam 9 (yaw 180) a step is visible only as the front face of a tile that drops toward the camera; a step across
       the screen (lateral) is edge-on, and a step up toward the camera is hidden by the higher tile. The neutral top colour carries no sub-level information (checker only), while DAC3 tints each sub-level.
   The scene is read-only over S (hash before / after). Constants come from E.s5.scene.HYP, nothing is chosen here.
     node tools/test_scene25d_parity.js */
const fx = require('./s5_fixture.js');
(async () => {
  const { E, S, P, terH, IDS, ok, done } = await fx.setup(['render', 's5/paint']);
  const SC = E.s5.scene, PNT = E.s5.paint, W = S.W, H = S.H, KSC = SC.HYP.TER_JUMP / terH, EPS = 1e-9;
  const NEUTRAL = { terH, ps: 2 };   // the whole neutral option set: the module-level defaults of every opt-in (absent = the V1 mock byte for byte)
  const hash = () => { let h = 0; for (const a of [S.fine, S.ter, S.region, S.roomMap, S.void, S.block, S.nowalk]) if (a) for (let i = 0; i < a.length; i += 7) h = (h * 31 + (a[i] | 0)) | 0; return h; };
  const walkS = (id, i) => !S.void[i] && !(S.block && S.block[i]) && S.region[i] >= 0 && !(S.nowalk && S.nowalk[i]) && S.roomMap[i] === id;
  ok('the DAC3 side is the BARE shape (no Stage planes / props / orientation applied by the fixture)', !S.stagePlanes && !S.stageProps && !S.stageOrient && typeof E.levelColor === 'function' && !!S.levelMeta);
  const h0 = hash();
  const tot = { levels: 0, dacTones: 0, s5Tones: 0, steps: 0, drop: 0, dropVis: 0, lat: 0, rise: 0 };
  for (const id of IDS) {
    const tag = `room ${id}`, sc = SC.build(S, id, NEUTRAL), fl = PNT.flat(sc), Wc = sc.Wc, Hc = sc.Hc;
    // ---- (A) the scene is neutral
    const extras = ['relief', 'talud', 'rails', 'treads', 'pillarRule', 'roomTint', 'stairLen', 'WTOP', 'rooms', 'perRoom'].filter((k) => !!sc[k])   // `relief: false` is the neutral value the scene returns
      .concat(['LEAN', 'LEAN_SUB', 'RAIL_W', 'OVERLAP', 'PILLAR_BASE'].filter((k) => sc.hyp[k] !== undefined).map((k) => 'hyp.' + k));
    ok(`${tag}: the neutral scene carries no optional layer (${extras.length ? extras.join(', ') : 'none'})`, extras.length === 0 && !sc.paint.under && !sc.paint.sideH && !sc.paint.rail && sc.zGain === 1, extras);
    // ---- (A) the footprint
    const want = new Set(); for (let i = 0; i < W * H; i++) if (walkS(id, i)) want.add(i);
    const tiles = []; for (let k = 0; k < Wc * Hc; k++) if (sc.walk[k]) { const [x, y] = sc.toMap(k % Wc, (k / Wc) | 0); tiles.push([k, y * W + x]); }
    const got = new Set(tiles.map((t) => t[1])), lost = [...want].filter((i) => !got.has(i)).length, added = tiles.filter(([k, i]) => !want.has(i));
    ok(`${tag}: no walkable DAC3 tile is lost (${want.size} walkable, ${lost} lost)`, lost === 0, lost);
    ok(`${tag}: the scene adds ${added.length} tile(s), all of them connector tiles (the expanded stair)`, added.every(([k]) => sc.CL[k] === 3), added.map(([k]) => sc.CL[k]));
    // ---- (A) terraces and heights tile by tile
    const common = tiles.filter(([k, i]) => want.has(i)), notConn = common.filter(([k]) => sc.CL[k] !== 3), conn = common.length - notConn.length;
    const terBad = notConn.filter(([k, i]) => sc.ter[k] !== S.ter[i]).length, terConnBad = common.filter(([k, i]) => sc.CL[k] === 3 && sc.ter[k] !== S.ter[i]).length;
    ok(`${tag}: terraces equal the DAC3 ones on the ${notConn.length} floor tiles`, terBad === 0, terBad);
    console.log(`INFO ${tag}: ${terConnBad} of ${conn} connector tiles carry another terrace number (DAC3 numbers a bridge level by the upper terrace, the scene by floor(level / terH))`);
    let maxH = 0; for (const [k, i] of common) maxH = Math.max(maxH, Math.abs(S.levelH[S.fine[i]] * KSC - sc.hNative[k]));
    ok(`${tag}: native heights are levelH[fine] x ${KSC.toFixed(4)} on every tile (max error ${maxH.toExponential(1)})`, maxH < EPS, maxH);
    // ---- (A) the sub-levels survive, in order
    const byFine = new Map(); for (const [k, i] of common) byFine.set(S.fine[i], sc.hNative[k]);
    const fines = [...byFine.keys()].sort((a, b) => a - b), hs = fines.map((f) => byFine.get(f));
    ok(`${tag}: the ${fines.length} levels of the room are ${fines.length} distinct heights in the scene, in the same order`, new Set(hs.map((v) => +v.toFixed(9))).size === fines.length && hs.every((v, j) => j === 0 || v > hs[j - 1]), hs);
    // ---- (A) the DAC3 renderer tints every level on its own (the premise of the comparison)
    const dac = new Set(fines.map((L) => E.levelColor(S, L, P).map((v) => Math.round(v * 100)).join(',')));
    ok(`${tag}: DAC3 renders the ${fines.length} levels with ${dac.size} distinct tones`, dac.size === fines.length, [...dac]);
    // ---- (B) what the neutral painter shows
    const sig = new Map(); for (let p = 0; p < fl.face.length; p++) if (fl.face[p] === 1) { const k = fl.tid[p]; if (sc.CL[k] !== 1 && sc.CL[k] !== 2) continue; const f = hs.findIndex((v) => Math.abs(v - sc.hNative[k]) < EPS); if (f < 0) continue;
      const s = sig.get(f) || new Set(); s.add([0, 1, 2].map((q) => Math.round(fl.rgb[p * 3 + q])).join('/')); sig.set(f, s); }
    const s5Tones = new Set([...sig.entries()].map(([f, s]) => sc.ter[tiles.find(([k]) => Math.abs(sc.hNative[k] - hs[f]) < EPS)[0]] + '|' + [...s].sort().join(';'))).size;
    const front = new Set(); for (let p = 0; p < fl.face.length; p++) if (fl.face[p] === 2) front.add(fl.tid[p]);
    let lat = 0, drop = 0, dropVis = 0, rise = 0;
    for (const [k] of common) { if (sc.CL[k] === 3) continue;
      if (k % Wc + 1 < Wc && sc.walk[k + 1] && sc.CL[k + 1] !== 3 && sc.ter[k] === sc.ter[k + 1] && Math.abs(sc.hNative[k] - sc.hNative[k + 1]) > EPS) lat++;
      if (k + Wc < Wc * Hc && sc.walk[k + Wc] && sc.CL[k + Wc] !== 3 && sc.ter[k] === sc.ter[k + Wc] && Math.abs(sc.hNative[k] - sc.hNative[k + Wc]) > EPS) { if (sc.hNative[k] > sc.hNative[k + Wc]) { drop++; if (front.has(k)) dropVis++; } else rise++; } }
    const steps = lat + drop + rise;
    console.log(`INFO ${tag}: levels ${fines.length} | tones DAC3 ${dac.size}, neutral Stage 5 ${s5Tones} (per terrace: the checker only) | sub-steps inside a terrace ${steps}: lateral ${lat} (edge-on), drop toward the camera ${drop} (front face drawn ${dropVis}), rise toward the camera ${rise} (hidden) | steps with a visible face ${dropVis} of ${steps} = ${steps ? (100 * dropVis / steps).toFixed(0) : 0} %`);
    tot.levels += fines.length; tot.dacTones += dac.size; tot.s5Tones += s5Tones; tot.steps += steps; tot.drop += drop; tot.dropVis += dropVis; tot.lat += lat; tot.rise += rise;
  }
  console.log(`INFO five rooms: ${tot.levels} levels -> ${tot.dacTones} tones in DAC3, ${tot.s5Tones} in the neutral Stage 5 (the terraces); ${tot.steps} sub-steps, ${tot.dropVis} with a visible face (${(100 * tot.dropVis / tot.steps).toFixed(0)} %), ${tot.lat} lateral, ${tot.rise} hidden behind the higher tile in front`);
  ok('the scene never wrote into the DAC3 shape (hash of fine / ter / region / roomMap / void / block / nowalk before and after)', hash() === h0, [h0, hash()]);
  done();
})().catch((e) => { console.error(e); process.exit(1); });
