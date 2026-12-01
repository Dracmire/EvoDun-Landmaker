/* The modes table (src/modes.js): consistency with the controls table (src/controls.js), with the sources and the manifest, and docs/modes.md in sync.
   The DOM side (the default example of each mode, what is visible, cameras and techniques) is tools/ui/test_modes_ui.js.   node tools/test_modes.js */
const fs = require('fs'), path = require('path'), vm = require('vm');
const { generate } = require('./gen_modes_doc.js');
const { modes: M, controls: C } = generate();
let fail = 0; const ok = (n, c, x) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (x !== undefined && x !== '' ? '  ' + x : '')); if (!c) fail++; };
const tableIds = C.TABLE.map((e) => e.id), mentioned = new Set();
const ids = (m) => [...m.main, ...m.advanced, ...m.slice, ...m.fixed, ...m.common.shared, ...(m.drop || [])];
for (const m of M.MODES) ids(m).forEach((x) => mentioned.add(x));
M.TERRAIN_MAIN.forEach((x) => mentioned.add(x)); M.OVERLAYS.concat(M.DIAGNOSTICS).forEach((x) => mentioned.add(x)); mentioned.add('incursion');
for (const k of Object.values(M.COMMON)) k.forEach((x) => mentioned.add(x));
ok('mode ids are unique and numbered 1..7 in order', new Set(M.IDS).size === M.IDS.length && M.MODES.every((m, i) => m.number === i + 1));
ok('every control id named by a mode (main, advanced, slice, fixed, shared, overlays, diagnostics, common) exists in the controls table', [...mentioned].every((x) => tableIds.includes(x)), [...mentioned].filter((x) => !tableIds.includes(x)).join(','));
ok('every control of the table belongs to at least one mode or to the common area', tableIds.every((x) => mentioned.has(x)), tableIds.filter((x) => !mentioned.has(x)).join(','));
ok('no control is both main and advanced in a mode', M.MODES.every((m) => !m.main.some((x) => m.advanced.includes(x))));
ok('every example names an existing source (or is "Your images")', M.MODES.every((m) => m.examples.every((e) => (e.images && !e.src) || M.SOURCES.includes(e.src))), '');
ok('the first example of a mode has a source (it is loaded on entering)', M.MODES.every((m) => !!m.examples[0].src));
ok('example ids are unique inside a mode and every example has a label', M.MODES.every((m) => new Set(m.examples.map((e) => e.id)).size === m.examples.length && m.examples.every((e) => e.label)));
ok('the default camera is offered, the default technique is offered, and Compare modes are 1 and 4 only', M.MODES.every((m) => m.cameras.includes(m.camera) && m.techs.includes(m.tech)) && M.MODES.filter((m) => m.compare).map((m) => m.id).join() === 'terrain,curves');
ok('cameras are ids of the camera bank (V2 of Stage 5: Cam 9 `s5` is the one extra id, offered by mode 7 only)', M.MODES.every((m) => m.cameras.every((c) => M.CAMS.includes(c) || (c === 's5' && m.id === 'stage5'))) && M.MODES.filter((m) => m.cameras.includes('s5')).map((m) => m.id).join() === 'stage5');
ok('the examples that set rooms exist only in modes that can show them (2, 3, 4, 7: Stage 5 runs the Stage window)', M.MODES.every((m) => !m.examples.some((e) => e.rooms) || ['rooms', 'stage', 'curves', 'stage5'].includes(m.id)));
ok('mode 2 fixes Rooms on (t-rooms hidden) and only offers examples with rooms', M.byId('rooms').fixed.includes('t-rooms') && M.byId('rooms').examples.every((e) => e.rooms));
ok('Floors is the Archived mode; Macroform shows outlines only among the shared passes and no incursion', M.byId('floors').group === 'archived' && M.MODES.filter((m) => m.group === 'archived').length === 1 && M.byId('macroform').common.shared.join() === 'outlines' && M.byId('macroform').common.incursion === false);
ok('banners: Stage, Floors, Macroform and Stage 5 have one, the others do not', ['stage', 'floors', 'macroform', 'stage5'].every((id) => M.byId(id).banner) && ['terrain', 'rooms', 'curves'].every((id) => !M.byId(id).banner));
ok('a mode that folds the terrain controls lists none of them as its own', M.MODES.filter((m) => m.terrain === 'folded').every((m) => !M.TERRAIN_MAIN.some((x) => m.main.includes(x))));
// Stage 5 (PR 1: the shell): a copy of the Stage mode, the same machinery, its own trimmed control list
ok('Stage 5 is mode 7, runs the Stage machinery (isStage) and its first example is the chain of the 2.5D mock (rooms 27 > 20 > 17 > 6 > 5) as a window example', M.byId('stage5').number === 7 && M.isStage('stage5') && M.isStage('stage') && !M.isStage('rooms') && !M.isStage(null) && M.byId('stage5').examples[0].id === 'chain_27_20_17_6_5' && M.byId('stage5').examples[0].stageHero === true && M.byId('stage5').examples[0].roomSet.join() === '27,20,17,6,5');
ok('Stage 5 keeps the terrain (folded), the dress and the vertical scale of the camera (vScale) of the Stage, and leaves out the Cam 6 experiments', M.byId('stage5').terrain === 'folded' && ['vScale', 'stageWindow'].every((x) => M.byId('stage5').main.includes(x)) && M.byId('stage5').common.shared.includes('dress') && ['stageCamSpace', 'stageDolly', 'stagePlatDebug', 'stageVert', 'stageOnlyFront', 'stageFrameNb', 'stageCam7Depth', 'stageCakeLego', 'contract', 'stageObjects', 'stageVolumes'].every((x) => !M.byId('stage5').main.includes(x)));
// PR 1b (user, 2026-11-30: there is no HD2D yet, only what can be applied stays in the UI)
{ const s5 = M.byId('stage5'), pl = M.plan(s5, { exampleId: 'chain_27_20_17_6_5', stageWin: true, stageUnits: true });
  const hd2d = ['stageOrient', 'stagePlanes', 'stageProps', 'stageFrame', 'stageHeight', 'stageBorder', 'stageEdge'], techAC = ['smooth', 'curvesPreset', 'wallPass', 'wallExtrude'], noData = ['features', 'markers', 'zones', 'edges', 'masks'], partition = ['roomsPreset', 'roomsMinCore', 'rRadius', 'minPlateau'];
  ok('Stage 5 does not offer the HD2D composition rules (orientation, planes, props, framing, height treatment, border, edge style): they are not in the plan', hd2d.every((x) => !(x in pl)));
  ok('Stage 5 does not offer the controls of the techniques A and C, nor the overlays without data (the `drop` list removes them from the shared blocks, the terrain fold included)', [...techAC, ...noData].every((x) => !(x in pl)) && [...techAC, ...noData].every((x) => s5.drop.includes(x)));
  ok('Stage 5 does not offer the rooms partition (preset, min core, radius, min plateau: the chain 27 > 20 > 17 > 6 > 5 depends on the room ids)', partition.every((x) => !(x in pl)));
  ok('Stage 5 still offers what applies: the terrain, the window of rooms, the hero scale, the vertical scale of the camera, the dress, the veil, the border, the rooms display aids (folded)', ['terraces', 'subs', 'spread', 'stairW', 'stageTerraces', 'stageWindow', 'stagePrev', 'stageNext', 'tilesPerH', 'heroFrac', 'vScale', 'dress', 'veil', 'border', 'incursion', 'regions'].every((x) => x in pl) && ['roomBorders', 'roomTint', 'nowalk'].every((x) => pl[x] === 'adv'));
  ok('Stage 5 does not offer `exag`: it only acts on the planes walls, the volumes and the objects, and this mode has none of them (measured: the canvas is the same at 1 and 2)', !('exag' in pl) && !M.byId('stage5').main.includes('exag'));
  ok('Stage 5 example starts with the HD2D switches (orientation, planes, props) OFF, because their controls are gone', s5.examples[0].orient === false && s5.examples[0].planes === false && s5.examples[0].props === false);
  ok('a `drop` list changes only its own mode: no other mode has one, and docs/modes.md names it only for Stage 5', M.MODES.filter((m) => m.drop).map((m) => m.id).join() === 'stage5'); }
ok('Stage 5 is a subset of the Stage in controls except the nine of its own (V3: the depth pass switch and the halo slider, `s5Depth` and `s5Light`; V4: the guide switch `s5Guide`; V6: the relief switch `s5Relief`; V7: the talud switch `s5Talud` and its pillar-base slider `s5TaludPillar`; V7.1: the continuous-wall switch `s5TaludOverlap` and the wall-lean slider `s5TaludWall`; V7.2: the floor-step switch `s5TaludSub`; no other mode offers them), has the cameras of mode 3 plus Cam 9 (`s5`, V2) as its default, and the same technique', M.byId('stage5').main.filter((x) => !['s5Depth', 's5Light', 's5Guide', 's5Relief', 's5Talud', 's5TaludPillar', 's5TaludOverlap', 's5TaludWall', 's5TaludSub'].includes(x)).every((x) => M.byId('stage').main.includes(x)) && ['s5Depth', 's5Light', 's5Guide', 's5Talud', 's5TaludPillar', 's5TaludOverlap', 's5TaludWall', 's5TaludSub'].every((x) => M.byId('stage5').main.includes(x) && M.MODES.filter((m) => m.main.includes(x)).length === 1) && M.byId('stage5').cameras.join() === M.byId('stage').cameras.concat(['s5']).join() && M.byId('stage5').camera === 's5' && M.byId('stage').camera !== 's5' && M.byId('stage5').tech === M.byId('stage').tech);
// the plan of a mode: what is shown
const p1 = M.plan(M.byId('terrain'), {}), p2 = M.plan(M.byId('rooms'), {}), p5s = M.plan(M.byId('floors'), { floorsView: 'single' }), p5c = M.plan(M.byId('floors'), { floorsView: 'cut' }), p6 = M.plan(M.byId('macroform'), {});
ok('plan: mode 1 shows the terrain controls; mode 2 folds them and hides t-rooms', p1.terraces === 'show' && p2.terraces === 'fold' && !p2['t-rooms'] && p2.roomsPreset === 'show' && p2.roomsMinCore === 'adv');
ok('plan: the incursion is hidden in mode 6 and in the Stack / Cutaway of mode 5', !p6.incursion && p5s.incursion === 'show' && !p5c.incursion);
ok('plan: the images controls only with the example "Your images" (modes 1, 2, 4 and, since M2b, mode 3; not with its other examples)', !p1.file && M.plan(M.byId('terrain'), { exampleId: 'images' }).file === 'show' && M.plan(M.byId('stage'), { exampleId: 'images' }).file === 'show' && !M.plan(M.byId('stage'), { exampleId: 'dac_stage' }).file);
// the manifest: viewer.mode takes the ids of the table
const ctx = { window: {} }; ctx.globalThis = ctx; vm.createContext(ctx);
for (const f of ['src/fields.js']) vm.runInContext(fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), ctx, { filename: f });
const F = ctx.window.EVO; ok('E.VIEWER_MODES in src/fields.js agrees with the ids of the modes table', F.VIEWER_MODES.join() === M.IDS.join());
const man = (v) => ({ format: 'evodun-pack/0.3', name: 'x', roles: {}, viewer: v });
let bad = null; try { F.parseManifest(man({ mode: 'nope' })); } catch (e) { bad = e.message; }
ok('a manifest with an unknown viewer.mode is rejected, a known one is kept and written back', /viewer\.mode/.test(bad || '') && F.parseManifest(man({ mode: 'curves' })).viewer.mode === 'curves');
ok('docs/modes.md is in sync with the table', fs.readFileSync(path.join(__dirname, '../docs/modes.md'), 'utf8') === M.docs());
console.log(fail ? `\n${fail} failed` : `\nall passed (${M.MODES.length} modes)`); process.exit(fail ? 1 : 0);
