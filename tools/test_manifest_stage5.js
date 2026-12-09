/* STAGE 5 (mode 7), V5: the optional `viewer.stage5` block of the manifest { depth, halo (V16: -1..1), terraceH, subFrac, exag (V16), guide, relief, talud, taludPillar } (src/fields.js). Run: node tools/test_manifest_stage5.js (no dependencies).
   Round trip, the known key, every field optional, absent = fine (a manifest saved before V5 loads), a clear error for each wrong value, the other viewer blocks untouched. */
const fs = require('fs'), path = require('path'), vm = require('vm');
global.window = global;
vm.runInThisContext(fs.readFileSync(path.join(__dirname, '../src/fields.js'), 'utf8'));
const E = window.EVO;
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { cond ? pass++ : (fail++, console.log('FAIL', name, extra === undefined ? '' : extra)); };
const rt = (viewer) => E.parseManifest(JSON.parse(JSON.stringify(E.buildManifest({ name: 'v', roles: {}, viewer }))));
const err = (viewer) => { try { E.parseManifest({ format: 'evodun-pack/0.3', roles: {}, viewer }); return ''; } catch (e) { return e.message; } };

ok('stage5 is a known viewer key', E.VIEWER_KEYS.includes('stage5'));
{ const v0 = { mode: 'stage5', camera: 's5', stage5: { depth: true, halo: 0.9, guide: false } }, r = rt(v0);
  ok('stage5 survives a round trip with the mode and the camera', r.viewer.mode === 'stage5' && r.viewer.camera === 's5' && JSON.stringify(r.viewer.stage5) === JSON.stringify(v0.stage5) && Object.keys(r.viewer).length === 3, JSON.stringify(r.viewer)); }
for (const g of [{ depth: true }, { halo: 0 }, { halo: 1 }, { halo: -1 }, { halo: -0.5 }, { terraceH: 3 }, { subFrac: 0.15 }, { exag: 1.5 }, { terraceH: 1, subFrac: 0.4, exag: 3 }, { halo: 0.25 }, { guide: false }, { guide: true }, { depth: false, halo: 0.4, guide: true }, {}])
  ok(`stage5 ${JSON.stringify(g)}: every field is optional and survives`, JSON.stringify(rt({ mode: 'stage5', stage5: g }).viewer.stage5) === JSON.stringify(g));
ok('a manifest of mode stage5 without the block loads (absent = off, 0.4, on)', E.parseManifest({ format: 'evodun-pack/0.3', roles: {}, viewer: { mode: 'stage5', camera: 's5' } }).viewer.stage5 === undefined);
ok('a viewer block without stage5 is unchanged by the key (the stage block of mode 3 beside it)', JSON.stringify(rt({ mode: 'stage', stage: { tilesPerH: 3 } }).viewer) === JSON.stringify({ mode: 'stage', stage: { tilesPerH: 3 } }));
ok('stage and stage5 can sit in one block (each its own object)', (() => { const v = { stage: { tilesPerH: 3 }, stage5: { depth: true } }, r = rt(v).viewer; return JSON.stringify(r.stage) === '{"tilesPerH":3}' && JSON.stringify(r.stage5) === '{"depth":true}'; })());
const cases = [[{ terraceH: 0.5 }, 'stage5.terraceH'], [{ terraceH: 5 }, 'stage5.terraceH'], [{ terraceH: '2' }, 'stage5.terraceH'], [{ subFrac: 0.01 }, 'stage5.subFrac'], [{ subFrac: 0.5 }, 'stage5.subFrac'], [{ exag: 0.9 }, 'stage5.exag'], [{ exag: 3.5 }, 'stage5.exag'], [{ exag: null }, 'stage5.exag'], [{ depth: 'yes' }, 'stage5.depth'], [{ depth: 1 }, 'stage5.depth'], [{ depth: null }, 'stage5.depth'], [{ halo: -1.1 }, 'stage5.halo'], [{ halo: 1.1 }, 'stage5.halo'], [{ halo: '0.4' }, 'stage5.halo'], [{ halo: null }, 'stage5.halo'],
  [{ guide: 'no' }, 'stage5.guide'], [{ guide: 0 }, 'stage5.guide'], [{ guide: null }, 'stage5.guide']];
for (const [g, key] of cases) { const m = err({ stage5: g }); ok(`stage5 ${JSON.stringify(g)} is rejected naming ${key}`, new RegExp('viewer\\.' + key.replace('.', '\\.')).test(m), m); }
// EDGE LINES (P5b): `depthEdge` 0-1, optional (the viewer writes it only when it is not 0)
for (const g of [{ depthEdge: 0 }, { depthEdge: 0.5 }, { depthEdge: 1 }, { depth: true, depthEdge: 0.25 }])
  ok(`stage5 ${JSON.stringify(g)}: depthEdge survives a round trip`, JSON.stringify(rt({ mode: 'stage5', stage5: g }).viewer.stage5) === JSON.stringify(g));
for (const g of [{ depthEdge: 2 }, { depthEdge: -0.1 }, { depthEdge: 'x' }, { depthEdge: null }]) { const m = err({ stage5: g }); ok(`stage5 ${JSON.stringify(g)} is rejected naming stage5.depthEdge`, /viewer\.stage5\.depthEdge/.test(m), m); }
// TALUD (V7): one more optional boolean (since [U] 2026-12-01 13:28 the talud is ON by default: the viewer writes talud: false only when it is off)
for (const g of [{ talud: true }, { talud: false }, { depth: true, talud: true }, { relief: false, talud: true }])
  ok(`stage5 ${JSON.stringify(g)}: talud is optional and survives a round trip`, JSON.stringify(rt({ mode: 'stage5', stage5: g }).viewer.stage5) === JSON.stringify(g));
for (const bad of ['yes', 1, 0, null, []]) { const m = err({ stage5: { talud: bad } }); ok(`stage5 talud = ${JSON.stringify(bad)} is rejected naming stage5.talud`, /viewer\.stage5\.talud/.test(m), m); }
// TALUD PILLAR BASE (V7, the slider): optional number 0.3 .. 1 (the shaft width over the cap width), written by the viewer only when it is not the default 0.70
for (const g of [{ taludPillar: 0.3 }, { taludPillar: 1 }, { taludPillar: 0.55 }, { talud: false, taludPillar: 0.9 }, { talud: true, taludPillar: 0.5, depth: true }])
  ok(`stage5 ${JSON.stringify(g)}: taludPillar is optional and survives a round trip`, JSON.stringify(rt({ mode: 'stage5', stage5: g }).viewer.stage5) === JSON.stringify(g));
for (const bad of [0.29, 0, -1, 1.01, 2, '0.7', null, true, [], NaN]) { const m = err({ stage5: { taludPillar: bad } }); ok(`stage5 taludPillar = ${JSON.stringify(bad)} is rejected naming stage5.taludPillar`, /viewer\.stage5\.taludPillar/.test(m), m); }
// V7.1 CONTINUOUS WALL (boolean, written only when off) and WALL LEAN (number 0 .. 2, written only when not 1)
for (const g of [{ taludOverlap: false }, { taludOverlap: true }, { talud: false, taludOverlap: false }, { taludWall: 0 }, { taludWall: 2 }, { taludWall: 0.5 }, { taludOverlap: false, taludWall: 1.5, taludPillar: 0.5 }])
  ok(`stage5 ${JSON.stringify(g)}: taludOverlap / taludWall are optional and survive a round trip`, JSON.stringify(rt({ mode: 'stage5', stage5: g }).viewer.stage5) === JSON.stringify(g));
for (const bad of ['yes', 1, 0, null, []]) { const m = err({ stage5: { taludOverlap: bad } }); ok(`stage5 taludOverlap = ${JSON.stringify(bad)} is rejected naming stage5.taludOverlap`, /viewer\.stage5\.taludOverlap/.test(m), m); }
for (const bad of [-0.1, 2.1, 3, '1', null, true, [], NaN]) { const m = err({ stage5: { taludWall: bad } }); ok(`stage5 taludWall = ${JSON.stringify(bad)} is rejected naming stage5.taludWall`, /viewer\.stage5\.taludWall/.test(m), m); }
// V7.2 FLOOR STEPS (boolean, written only when off)
for (const g of [{ taludSub: false }, { taludSub: true }, { talud: false, taludSub: false }, { taludSub: false, taludOverlap: false, taludWall: 0.5, taludPillar: 0.5 }])
  ok(`stage5 ${JSON.stringify(g)}: taludSub is optional and survives a round trip`, JSON.stringify(rt({ mode: 'stage5', stage5: g }).viewer.stage5) === JSON.stringify(g));
for (const bad of ['yes', 1, 0, null, []]) { const m = err({ stage5: { taludSub: bad } }); ok(`stage5 taludSub = ${JSON.stringify(bad)} is rejected naming stage5.taludSub`, /viewer\.stage5\.taludSub/.test(m), m); }
// V7.3 STAIR TREADS (boolean, written only when off)
for (const g of [{ treads: false }, { treads: true }, { relief: false, treads: false }, { treads: false, taludSub: false, depth: true }])
  ok(`stage5 ${JSON.stringify(g)}: treads is optional and survives a round trip`, JSON.stringify(rt({ mode: 'stage5', stage5: g }).viewer.stage5) === JSON.stringify(g));
for (const bad of ['yes', 1, 0, null, []]) { const m = err({ stage5: { treads: bad } }); ok(`stage5 treads = ${JSON.stringify(bad)} is rejected naming stage5.treads`, /viewer\.stage5\.treads/.test(m), m); }
// V7.3b STAIR RAILS (boolean, written only when off)
for (const g of [{ rails: false }, { rails: true }, { relief: false, rails: false }, { rails: false, treads: false, depth: true }])
  ok(`stage5 ${JSON.stringify(g)}: rails is optional and survives a round trip`, JSON.stringify(rt({ mode: 'stage5', stage5: g }).viewer.stage5) === JSON.stringify(g));
for (const bad of ['yes', 1, 0, null, []]) { const m = err({ stage5: { rails: bad } }); ok(`stage5 rails = ${JSON.stringify(bad)} is rejected naming stage5.rails`, /viewer\.stage5\.rails/.test(m), m); }
// V7.4 SLIDERS PER GROUP: railW (whole 2..5, default 3), treadsN (whole 1..5, default 3), taludSubK (number 0..2, default 1); the viewer writes each only when it is not the default
for (const g of [{ railW: 2 }, { railW: 5 }, { treadsN: 1 }, { treadsN: 5 }, { taludSubK: 0 }, { taludSubK: 2 }, { taludSubK: 0.5 }, { railW: 4, treadsN: 2, taludSubK: 1.5, rails: false }])
  ok(`stage5 ${JSON.stringify(g)}: the V7.4 sliders are optional and survive a round trip`, JSON.stringify(rt({ mode: 'stage5', stage5: g }).viewer.stage5) === JSON.stringify(g));
for (const [k, list] of [['railW', [1, 6, 2.5, '3', null, true, NaN, []]], ['treadsN', [0, 6, 1.5, '3', null, false, NaN, []]], ['taludSubK', [-0.1, 2.1, '1', null, true, NaN, []]]])
  for (const bad of list) { const m = err({ stage5: { [k]: bad } }); ok(`stage5 ${k} = ${JSON.stringify(bad)} is rejected naming stage5.${k}`, new RegExp('viewer\\.stage5\\.' + k).test(m), m); }
// V7.6 STAIR LENGTH (number 0.25 .. 1, default 0.5; the viewer writes it only when it is not 0.5)
for (const g of [{ stairLen: 0.25 }, { stairLen: 1 }, { stairLen: 0.75 }, { stairLen: 0.6 }, { stairLen: 1, rails: false, railW: 4 }])
  ok(`stage5 ${JSON.stringify(g)}: stairLen is optional and survives a round trip`, JSON.stringify(rt({ mode: 'stage5', stage5: g }).viewer.stage5) === JSON.stringify(g));
for (const bad of [0.24, 0, -1, 1.01, 2, '0.5', null, true, [], NaN]) { const m = err({ stage5: { stairLen: bad } }); ok(`stage5 stairLen = ${JSON.stringify(bad)} is rejected naming stage5.stairLen`, /viewer\.stage5\.stairLen/.test(m), m); }
// V8 COMMON PLANE (boolean, written only when off)
for (const g of [{ union: false }, { union: true }, { union: false, depth: true }, { union: false, relief: false, stairLen: 1 }])
  ok(`stage5 ${JSON.stringify(g)}: union is optional and survives a round trip`, JSON.stringify(rt({ mode: 'stage5', stage5: g }).viewer.stage5) === JSON.stringify(g));
for (const bad of ['yes', 1, 0, null, []]) { const m = err({ stage5: { union: bad } }); ok(`stage5 union = ${JSON.stringify(bad)} is rejected naming stage5.union`, /viewer\.stage5\.union/.test(m), m); }
// V9 FLOW MARKS (boolean, written only when off)
for (const g of [{ flow: false }, { flow: true }, { flow: false, depth: true }, { flow: false, union: false, relief: false }])
  ok(`stage5 ${JSON.stringify(g)}: flow is optional and survives a round trip`, JSON.stringify(rt({ mode: 'stage5', stage5: g }).viewer.stage5) === JSON.stringify(g));
for (const g of [{ pillarRule: false }, { pillarRule: true }, { pillarGap: 0 }, { pillarGap: 16 }, { pillarRule: false, pillarGap: 8 }, { pillarGap: 4, flow: false }])
  ok(`stage5 ${JSON.stringify(g)}: pillarRule / pillarGap are optional and survive a round trip`, JSON.stringify(rt({ mode: 'stage5', stage5: g }).viewer.stage5) === JSON.stringify(g));
for (const bad of ['yes', 1, 0, null, []]) { const m = err({ stage5: { pillarRule: bad } }); ok(`stage5 pillarRule = ${JSON.stringify(bad)} is rejected naming stage5.pillarRule`, /viewer\.stage5\.pillarRule/.test(m), m); }
for (const bad of [-2, 17, 3.5, '6', null, true]) { const m = err({ stage5: { pillarGap: bad } }); ok(`stage5 pillarGap = ${JSON.stringify(bad)} is rejected naming stage5.pillarGap`, /viewer\.stage5\.pillarGap/.test(m), m); }
for (const bad of ['yes', 1, 0, null, []]) { const m = err({ stage5: { flow: bad } }); ok(`stage5 flow = ${JSON.stringify(bad)} is rejected naming stage5.flow`, /viewer\.stage5\.flow/.test(m), m); }
// V11 BASE GRADIENT (number 0-1, written only when not 1)
for (const g of [{ baseFx: 0 }, { baseFx: 0.3 }, { baseFx: 1 }, { baseFx: 0.55, depth: true }, { baseFx: 0.5, halo: 0.9, depth: true }])
  ok(`stage5 ${JSON.stringify(g)}: baseFx is optional and survives a round trip`, JSON.stringify(rt({ mode: 'stage5', stage5: g }).viewer.stage5) === JSON.stringify(g));
for (const bad of [-0.1, 1.1, 2, '0.5', null, true, [], NaN]) { const m = err({ stage5: { baseFx: bad } }); ok(`stage5 baseFx = ${JSON.stringify(bad)} is rejected naming stage5.baseFx`, /viewer\.stage5\.baseFx/.test(m), m); }
// V12 ROOM TINT (boolean written only when off; strength 0-1 written only when not 0.4)
for (const g of [{ roomTint: false }, { roomTint: true }, { roomTintK: 0 }, { roomTintK: 0.4 }, { roomTintK: 1 }, { roomTint: false, roomTintK: 0.7 }, { roomTintK: 0.2, depth: true, baseFx: 0.5 }])
  ok(`stage5 ${JSON.stringify(g)}: roomTint / roomTintK are optional and survive a round trip`, JSON.stringify(rt({ mode: 'stage5', stage5: g }).viewer.stage5) === JSON.stringify(g));
for (const bad of ['yes', 1, 0, null, []]) { const m = err({ stage5: { roomTint: bad } }); ok(`stage5 roomTint = ${JSON.stringify(bad)} is rejected naming stage5.roomTint`, /viewer\.stage5\.roomTint/.test(m), m); }
for (const bad of [-0.1, 1.1, 2, '0.4', null, true, [], NaN]) { const m = err({ stage5: { roomTintK: bad } }); ok(`stage5 roomTintK = ${JSON.stringify(bad)} is rejected naming stage5.roomTintK`, /viewer\.stage5\.roomTintK/.test(m), m); }
// V13 PLATES / STAIR FIT / DIRECT HEIGHT (booleans written only when off; three sliders written only when not their default)
for (const g of [{ plates: false }, { plates: true }, { plateRim: 0 }, { plateRim: 8 }, { plateTone: 0.15 }, { plateShadow: 0.5 }, { plates: false, plateRim: 3, plateTone: 0.05, plateShadow: 0.2 }, { stairFit: false }, { direct: false }, { stairFit: false, direct: false, plates: false }])
  ok(`stage5 ${JSON.stringify(g)}: the V13 keys are optional and survive a round trip`, JSON.stringify(rt({ mode: 'stage5', stage5: g }).viewer.stage5) === JSON.stringify(g));
for (const [k, vals] of [['plates', ['yes', 1, 0, null, []]], ['stairFit', ['yes', 1, 0, null, []]], ['direct', ['yes', 1, 0, null, []]], ['plateRim', [-1, 9, 2.5, '5', null, true]], ['plateTone', [-0.01, 0.16, '0.08', null, true]], ['plateShadow', [-0.1, 0.51, '0.4', null, true]]])
  for (const bad of vals) { const m = err({ stage5: { [k]: bad } }); ok(`stage5 ${k} = ${JSON.stringify(bad)} is rejected naming stage5.${k}`, new RegExp('viewer\\.stage5\\.' + k).test(m), m); }
// V17b PROJECTION BY HEIGHT (strength 0-1, mode lean | tail, reach 4-40 tiles; each written only when not its default 1 / lean / 12)
for (const g of [{ projK: 0 }, { projK: 0.5 }, { projMode: 'tail' }, { projReach: 4 }, { projReach: 40 }, { projK: 0.25, projMode: 'tail', projReach: 20 }, { projReach: 8, depth: true, still: false }])
  ok(`stage5 ${JSON.stringify(g)}: the V17b keys are optional and survive a round trip`, JSON.stringify(rt({ mode: 'stage5', stage5: g }).viewer.stage5) === JSON.stringify(g));
for (const [k, vals] of [['projK', [-0.1, 1.1, '0.5', null, true, [], NaN]], ['projMode', ['sideways', 'LEAN', 1, null, true, []]], ['projReach', [3, 41, '12', null, true, [], NaN]]])
  for (const bad of vals) { const m = err({ stage5: { [k]: bad } }); ok(`stage5 ${k} = ${JSON.stringify(bad)} is rejected naming stage5.${k}`, new RegExp('viewer\\.stage5\\.' + k).test(m), m); }
// V17c DEPTH EFFECT ('shadows' written only for Projected shadows; 'parallax' is the default and may be read)
for (const g of [{ effect: 'shadows' }, { effect: 'parallax' }, { effect: 'shadows', depth: true, halo: 0.3, projK: 0.5 }])
  ok(`stage5 ${JSON.stringify(g)}: effect is optional and survives a round trip`, JSON.stringify(rt({ mode: 'stage5', stage5: g }).viewer.stage5) === JSON.stringify(g));
for (const bad of ['sideways', 'SHADOWS', true, 1, null, []]) { const m = err({ stage5: { effect: bad } }); ok(`stage5 effect = ${JSON.stringify(bad)} is rejected naming stage5.effect`, /viewer\.stage5\.effect/.test(m), m); }
for (const bad of [3, 'on', true, [], null]) { const m = err({ stage5: bad }); ok(`stage5 = ${JSON.stringify(bad)} is rejected (it must be an object)`, /viewer\.stage5/.test(m), m); }
console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
