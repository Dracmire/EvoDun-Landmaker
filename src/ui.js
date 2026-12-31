/* UI wiring */
(function (E) {
  const $ = (s) => document.querySelector(s);
  const P = { ascCut: 0.15, ascGate: 0, ascRouteFaces: null, ascRouteKey: '', chainExtra: 3, cakeCut: 'off', dioChain: 'off', dioPlan: null, anchors: false, anchorH: 0.5, terraces: 5, subs: 3, terH: 1.0, spread: 1, spreadCentre: 'largest', curves: 'ordered', wallPass: 't3', wallExtrude: 0.25, wallStrata: 3, wallColumn: 1.2, t2Spacing: 0.9, t2Rows: 6, t2Group: 1.0, t2Jitter: 0.4, subH: 0.22, minPlateau: 5, minSub: 3, pre: 1, smooth: 2, radius: 0.9, passGap: 8, climb: 2, tread: 2, stairW: 3, stairStyle: 1, rampDepth: 2, gateThr: 0.05, gateMin: 3, margin: 24, rooms: false, ascWalls: false, ascHeight: 1.5, pocket: false, pocketFraming: 'auto', pocketHeight: 2.5, backdrop: false, backdropGap: 0, backdropHeight: 2, roomsMinCore: 20, roomsCross: 10, roomsIsoLimit: 100, rRadius: 9, cake: false, cakeLayers: 3, cakeStep: 0.3, cakePer: 1, cakeSeam: 5 };
  const O0 = {}; // the fresh defaults of the Display toggles that mode 2 changes (set below, right after O)
  const O = { gateMarks: true, outlines: true, gradient: true, features: true, regions: false, veil: true, border: true, markers: true, rampLines: true, passes: false, roomBorders: true, dioOutline: false, roomTint: false, typeTint: false, contract: false, dress: false, sliced: true, nowalk: true, edgeWarn: true, zones: false, edges: false, masks: false };
  const DISPLAY_KEYS = ['roomBorders', 'nowalk', 'gateMarks', 'rampLines', 'veil', 'border', 'markers', 'edgeWarn', 'typeTint', 'dioOutline']; // the Display toggles that an example (the 2D-HD window) may set, S1b + S2a
  for (const k of DISPLAY_KEYS) O0[k] = O[k];
  /* CAMERA BANK (a fixed, discrete set: nothing custom; every crystallizer uses it). The ids are the old preset ids (tests and the manifest use them); `cam` is the number shown. kind: ortho (yaw / pitch),
     persp (Cam 6 Stage, FOV 30, true division by depth; Cam 8 Stage compressed = Cam 6 with the optional `zScale` of the preset) or oblique (Cam 7 Classic 3/4: ground scale 1, height scale 1, no pitch). */
  const PRESETS = [
    { id: 'isoE', cam: 1, label: 'Cam 1', title: 'Cam 1 · Iso 45° (orthographic, yaw 45, pitch 35)', yaw: 45, pitch: 35, kind: 'ortho' },
    { id: 'isoW', cam: 2, label: 'Cam 2', title: 'Cam 2 · Iso −45° (orthographic, yaw −45, pitch 35)', yaw: -45, pitch: 35, kind: 'ortho' },
    { id: 'oblique', cam: 3, label: 'Cam 3', title: 'Cam 3 · Oblique 50° (orthographic, yaw 0)', yaw: 0, pitch: 50, kind: 'ortho' },
    { id: 'low', cam: 4, label: 'Cam 4', title: 'Cam 4 · Low 28° (orthographic, yaw 0)', yaw: 0, pitch: 28, kind: 'ortho' },
    { id: 'top', cam: 5, label: 'Cam 5', title: 'Cam 5 · Top 80° (orthographic, yaw 0)', yaw: 0, pitch: 80, kind: 'ortho' },
    { id: 'stage', cam: 6, label: 'Cam 6', title: 'Cam 6 · Stage (perspective, FOV 30, pitch 25, yaw 0)', yaw: 0, pitch: 25, kind: 'persp' },
    { id: 'classic', cam: 7, label: 'Cam 7', title: 'Cam 7 · Classic 3/4 (oblique projection, ground scale 1, height scale 1)', yaw: 0, pitch: 0, kind: 'oblique' },
    { id: 'stagez', cam: 8, label: 'Cam 8', title: 'Cam 8 · Stage compressed (Cam 6 with the ground depth x ' + E.CAM8_ZSCALE + ': perspective, FOV 30, pitch 25, yaw 0)', yaw: 0, pitch: 25, kind: 'persp', zScale: E.CAM8_ZSCALE },
    /* Cam 9 (STAGE 5, mode 7 only: no other mode offers it; docs/crystallizers/07-stage5/README.md V2): the 2.5D camera, orthographic about 71 degrees, yaw 180, 16 px per DAC tile. In Stage 5 it draws the 2.5D SCENE of the hero's room (src/s5/paint.js,
       native pixels); for every other piece of code it is an ordinary orthographic preset (kind 'ortho'), so nothing of Cam 1-8 changes */
    { id: 's5', cam: 9, label: 'Cam 9', title: 'Cam 9 · 2.5D (Stage 5: orthographic 71°, yaw 180, 16 px per tile; draws the sprite scene of the hero\'s room)', yaw: 180, pitch: 71, kind: 'ortho' }
  ];
  const MACRO_NAMES = { exterior: 'Exterior', quad: 'Quadrant removed', interior: 'Interior only', cut: 'Horizontal cut' };
  const SLIDERS = [
    ['Shaping', [['terraces', 'Terraces', 2, 24, 1], ['subs', 'Sub-terraces / terrace', 1, 6, 1], ['terH', 'Terrace height', 0.4, 10, 0.05], ['spread', 'Height spread (1 = uniform)', 1, 3, 0.05], ['subH', 'Sub-terrace height', 0.05, 0.5, 0.01], ['minPlateau', 'Min plateau (tiles)', 1, 300, 1], ['minSub', 'Min sub-terrace patch', 1, 12, 1], ['pre', 'Pre-smooth', 0, 3, 1]]],
    ['Wall pass (technique C)', [['wallExtrude', 'Wall extrusion', 0.10, 0.40, 0.01], ['wallStrata', 'T3 · Strata per terrace', 2, 4, 1], ['wallColumn', 'T3 · Column spacing (tiles)', 0.8, 2.0, 0.1], ['t2Spacing', 'T2 · Lateral spacing (tiles)', 0.6, 1.5, 0.05], ['t2Rows', 'T2 · Height passes', 5, 10, 1], ['t2Group', 'T2 · Group width (tiles)', 0.6, 2.0, 0.1], ['t2Jitter', 'T2 · Jitter', 0, 0.6, 0.05]]],
    ['Technique A / B', [['smooth', 'A · Chaikin passes', 0, 4, 1], ['radius', 'B · Field blur (tiles)', 0, 2.5, 0.1]]],
    ['Passes', [['climb', 'Climb limit, sub-terraces (provisional)', 1, 5, 1], ['gateThr', 'Gate slope threshold', 0, 0.3, 0.005], ['gateMin', 'Min gate size, tiles', 1, 20, 1], ['passGap', 'Stair spacing (long gates)', 3, 20, 1], ['stairStyle', 'Style: 0 steps · 1 ramp', 0, 1, 1], ['rampDepth', 'Ramp depth, tiles (fixed)', 1, 4, 1], ['tread', 'Tread rise, sub-terraces (steps only)', 1, 5, 1], ['stairW', 'Stair / ramp width, tiles (0 = none; steps use up to 3)', 0, 5, 1]]],
    ['Rooms', [['roomsMinCore', 'Min core size, tiles', 5, 250, 1], ['rRadius', 'Room radius, tiles', 3, 30, 1], ['anchorH', 'Anchor height, terraces (non-walkable raised)', 0.25, 2, 0.05], ['chainExtra', 'Chain: extra rooms per leg (N)', 0, 8, 1], ['roomsCross', 'Gate crossing cost, tiles', 0, 40, 1], ['roomsIsoLimit', 'Isolated limit, tiles', 20, 1000, 1], ['cakeLayers', 'Cake · rings (layers)', 1, 10, 1], ['cakeStep', 'Cake · ring step (x terrace height)', 0.1, 0.6, 0.05], ['cakePer', 'Cake · tiles per ring', 1, 3, 1], ['cakeSeam', 'Cake · seam window (bowl), tiles', 2, 12, 1], ['pocketHeight', 'Pocket height (decoration relief x)', 1, 4, 0.1], ['ascHeight', 'Ascension wall height (absolute)', 0.5, 3, 0.1], ['ascCut', 'Wall cut height (camera-facing walls)', 0.15, 3, 0.05], ['ascGate', 'Gate width, tiles (0 = every transition open)', 0, 5, 1]]],
    ['Slice', [['margin', 'Scenery margin (tiles)', 0, 128, 1]]]
  ];
  const TOGGLES = [['outlines', 'Outlines'], ['gradient', 'Cliff gradient'], ['features', 'Water / snake / cave'], ['markers', 'Landmarks'], ['rampLines', 'Ramp cross lines'], ['regions', 'Walk regions'], ['passes', 'Stair marks'], ['roomBorders', 'Room borders (rooms on)'], ['dioOutline', 'Diorama footprint outline (rooms on)'], ['gateMarks', 'Gate markers (chain view)'], ['typeTint', 'Room type tint (Cake orange / Diorama green / Ascension blue)'], ['roomTint', 'Room tint (rooms on)'], ['nowalk', 'Not walkable tone (rooms on)'], ['edgeWarn', 'Edge-problem outline (rooms on)'], ['veil', 'Veil outside the slice'], ['border', 'Slice border line'], ['zones', 'Zones (from roles)'], ['edges', 'Edge map (from roles)'], ['masks', 'Path / vegetation / POI'], ['contract', 'Art contract (Stage placeholders: body, wrapper, footprint, props)'], ['sliced', 'Time-sliced frame (the page never blocks: the exact frame is drawn in the background while you move)'], ['dress', 'Wall dressing (strata, lip, foot, base rocks; Box, A, B, C)']];
  const WALL_KEYS = new Set(['wallExtrude', 'wallStrata', 'wallColumn', 't2Spacing', 't2Rows', 't2Group', 't2Jitter']);
  const TECH = [['box', 'Box'], ['A', 'A · Contour'], ['B', 'B · Distance'], ['C', 'C · Curves']], ALL_TECH = TECH.map((t) => t[0]);

  const packs = {};
  const inc = { stake: null, objectives: [], mode: null }; // marks in tiles of the WHOLE map
  const NO_MODES = !!window.EVO_NO_MODES; // test-only flag (tools/ui/common.js): the whole panel as before the modes layer
  const st = { dioProto: 'off', dioFocus: null, dacAuto: true, dacShow: 'all', dacView: 'chain', roomRule: 'v164', modeId: null, exampleId: null, floors: 'single', layer: 0, macro: 'off', macroFloor: 1, pack: 'snake_surface', mode: 'compare', fitSc: 0, tech: 'A', preset: 'oblique', zoom: 1, yawOff: 0, pitchOff: 0, panX: 0, panY: 0, s5d: { on: false, light: 0.4, base: 1, edge: 0, still: true, projK: 1, projMode: 'lean', projReach: 12, pose: [0, 0] }, s5g: { on: true }, s5r: { on: true, treads: true, rails: true, railW: 3, treadsN: 3, stairLen: 0.75 }, s5t: { on: true, pillar: 0.7, overlap: true, wall: 1, sub: true, subK: 1 }, s5u: { on: true }, s5f: { on: true }, s5p: { on: true, gap: 6 }, s5pl: { on: true, rim: 5, tone: 0.08, shadow: 0.4 }, s5sf: { on: true }, s5dh: { on: true }, s5c: { on: true, k: 0.4 }, s5x: { conv: s5Cv0() }, s5m: { room: 20, K: 3, g: 1 } };
  const isStageMode = () => !!st.modeId && E.modes.isStage(st.modeId); // mode 3 (Stage) and mode 7 (Stage 5, its copy) run the Stage machinery below (window session, DAC3, orientation, planes, props...)
  /* STAGE (mode 3, PR S1; src/stage.js): the hero lives in MAP coordinates; stage = the unit H and the zoom; follow = Cam 6 tracks the hero; focus = the last camera target [x, y, h] in map coordinates (frozen while the tracking is suspended) */
  Object.assign(st, { stage: { tilesPerH: 2, heroFrac: 0.14, vScale: 1, exag: 1, border: 'off', objects: 'off', objectList: [], volumes: 'off', volumeList: [], ribbonList: [], heroScreen: null, orient: 'off', frame: 'hero', planes: 'off', props: 'off', camSpace: 'off', camProfile: 'auto', vert: 'off', cam7Depth: 1, onlyFront: 'off', platDebug: 'off', dolly: 'off', dollyGain: 0.3, lam: 'off', lamOffset: 0, maqClamp: 'off', maqTypeTint: 'on', maqRails: 'on', maqLowWalls: 'on', maqLowWallH: null, maqLowWallW: 0.5, v2: 'off', v2Rise: 'on', v2K: 2.35, v2Base: null, v2Game: 'ot2', v2Grid: 'off', v2RefOp: 0.5, bend: 'off', bendC: 0.02, bendD0: 0, xf: 'off', xfP: 1, xfTiltAuto: 'on', xfTilt: 25, xfByRoom: undefined, xfBase: 'identity', frameNb: 'off', htSel: 'auto', cakeLego: 'rest', edge: 'square', htEx: 'mid' }, follow: true, hero: null, stageRooms: [], stageIdx: 0, focus: null, stageClamp: null, win: null, stageUnits: false });
  st.s5k = { terH: 2, subF: 0.22, exag: 1 };   // STAGE 5 (V16): the 2D-HD controls of Cam 9 that Measures in H had no handle for: the height of a terrace in H (terH = this x tilesPerH), the height of a sub-terrace as a share of the terrace, the vertical exaggeration of the scene (defaults = the units of before)
  let S = null, raf = 0, drawToken = 0;

  function setPack(id, label, pack) {
    packs[id] = { label, pack };
    let o = [...$('#src').options].find((x) => x.value === id);
    if (!o) { o = document.createElement('option'); o.value = id; $('#src').appendChild(o); }
    o.textContent = label;
  }
  /* the REAL MAP built in: the PNG of data/samples/ (embedded as base64 in data/packs.js) goes through the SAME path as a loaded file: E.decodePng -> E.imageChannels -> E.packFromRoles (elevation = channel V, no maxnode),
     so the numbers equal tools/real_pack.js (tools/test_realmap_pack.js). Decoded once, on the first selection. */
  async function realMapPack() {
    const b = atob(window.EVO_REAL_PNG), u = new Uint8Array(b.length); for (let k = 0; k < b.length; k++) u[k] = b.charCodeAt(k);
    return E.packFromPng(u.buffer, 'skeleton_heightmap_256.png');
  }
  /* FOREST (M3a): the old map of the game with the zones of v53, built in as the PNGs of docs/crystallizers/03-stage/refs/dq3/forest_plains/annotated/ (base64 in data/packs.js, `EVO_FOREST_PNG`), through the SAME path as loaded files (decodePng -> imageChannels -> packFromRoles with the roles of the manifest.json there); variant A or B = which height image. Decoded once, on the first selection. */
  async function forestPack(variant) {
    const names = ['height_' + variant, 'zones', 'path', 'poi'], ims = [];
    for (const n of names) { const b = atob(window.EVO_FOREST_PNG[n]), u = new Uint8Array(b.length); for (let k = 0; k < b.length; k++) u[k] = b.charCodeAt(k); const dec = await E.decodePng(u.buffer); ims.push(Object.assign({ name: n + '.png', dec }, E.imageChannels(dec, false))); }
    return E.packFromRoles(ims, { elevation: { image: 0, channel: 'V' }, zone: { image: 1, channel: 'H' }, path: { image: 2, channel: 'V' }, poi: { image: 3, channel: 'V' } }, { name: 'Forest (old map, v53 zones) · heights ' + variant, maxnode: 6, markers: [] });
  }
  /* AURHEA'S FOUNTAIN (M3b): the old map with water, built in as the PNGs of docs/crystallizers/03-stage/refs/dq3/aurheas_fountain/derived/ (base64 in data/packs.js, `EVO_AUREA_PNG`), through the SAME path as loaded files (decodePng -> imageChannels -> packFromRoles with the roles of the manifest.json there); the water is DATA of the pack: `pack.masks.water` from water.png (packFromRoles is not generalized: the role "Your images" does not carry water). Decoded once, on the first selection. */
  async function aurheaPack() {
    const names = ['height', 'zones', 'path', 'poi', 'water'], ims = [];
    for (const n of names) { const b = atob(window.EVO_AUREA_PNG[n]), u = new Uint8Array(b.length); for (let k = 0; k < b.length; k++) u[k] = b.charCodeAt(k); const dec = await E.decodePng(u.buffer); ims.push(Object.assign({ name: n + '.png', dec }, E.imageChannels(dec, false))); }
    const pk = E.packFromRoles(ims.slice(0, 4), { elevation: { image: 0, channel: 'V' }, zone: { image: 1, channel: 'H' }, path: { image: 2, channel: 'V' }, poi: { image: 3, channel: 'V' } }, { name: "Aurhea's Fountain (old map)", maxnode: 5, markers: [] });
    pk.masks.water = Array.from(ims[4].ch.V, (v) => (v > 0.5 ? 1 : 0)); return pk;
  }
  /* THRONE ROOM OF ALIAHAN (the throne world, commit 1): the room of the paired shot refs/dq3/pairs/p_20261029_192049_throne_room_orig_remake.png read by hand ("MAPA 1", docs/crystallizers/03-stage/refs/dq3/throne_aliahan/: map1.txt + derive_roles.py), built in as the PNGs of that folder (base64 in data/packs.js, `EVO_THRONE_PNG`), through the SAME path as loaded files (decodePng -> imageChannels -> packFromRoles with the roles of the manifest.json there). Decoded once, on the first selection. */
  async function thronePack() {
    const names = ['height', 'zones', 'path', 'poi'], ims = [];
    for (const n of names) { const b = atob(window.EVO_THRONE_PNG[n]), u = new Uint8Array(b.length); for (let k = 0; k < b.length; k++) u[k] = b.charCodeAt(k); const dec = await E.decodePng(u.buffer); ims.push(Object.assign({ name: n + '.png', dec }, E.imageChannels(dec, false))); }
    return E.packFromRoles(ims, { elevation: { image: 0, channel: 'V' }, zone: { image: 1, channel: 'H' }, path: { image: 2, channel: 'V' }, poi: { image: 3, channel: 'V' } }, { name: 'Throne room of Aliahan (MAPA 1)', maxnode: 4, markers: [] });
  }
  /* choose a source: the built-in real map is decoded on its first selection; a built-in pack may declare its viewer block (floors: terraces 5 and minPlateau 5); a crop belongs to one map */
  async function selectSource(id) {
    if (id === 'real_map' && !packs.real_map.pack) { message('Decoding the real map…'); try { packs.real_map.pack = await realMapPack(); message(''); } catch (err) { message(err.message); $('#src').value = st.pack; return false; } }
    if ((id === 'forest_a' || id === 'forest_b') && !packs[id].pack) { message('Decoding Forest…'); try { packs[id].pack = await forestPack(id === 'forest_a' ? 'A' : 'B'); message(''); } catch (err) { message(err.message); $('#src').value = st.pack; return false; } }
    if (id === 'aurhea' && !packs.aurhea.pack) { message("Decoding Aurhea's Fountain…"); try { packs.aurhea.pack = await aurheaPack(); message(''); } catch (err) { message(err.message); $('#src').value = st.pack; return false; } }
    if (id === 'throne' && !packs.throne.pack) { message('Decoding the throne room…'); try { packs.throne.pack = await thronePack(); message(''); } catch (err) { message(err.message); $('#src').value = st.pack; return false; } }
    $('#src').value = id; st.pack = id;
    const vk = packs[st.pack] && packs[st.pack].pack && packs[st.pack].pack.viewer; if (vk) applyViewerBlock(vk);
    for (const c of cropIds) $('#' + c).value = '';
    onPackChanged(); refreshMessage(); invalidate(true); return true;
  }
  /* SCENARIOS (user's decision): one click that only SETS existing parameters (like ROOMS_PRESETS): source, preset, switches, room chip, technique, camera. No logic of its own. */
  const SCENARIOS = [
    { id: 'real_default', label: 'Real map · Default', src: 'real_map', rooms: true, preset: 'default' },
    { id: 'real_balanced', label: 'Real map · Balanced types', src: 'real_map', rooms: true, preset: 'balanced' },
    { id: 'pocket31', label: 'Pocket · Diorama 31', src: 'real_map', rooms: true, preset: 'balanced', pocket: true, room: 31, cam: 'isoE' },
    { id: 'x4_stage', label: 'Shrine-Pier x4 · Stage', src: 'shrine_pier_x4', stage: true, contract: true },
    { id: 'snake_curves', label: 'Snake surface · Curves C', src: 'snake_surface', tech: 'C', cam: 'oblique' },
    { id: 'snake_floors', label: 'Snake · Floors', src: 'snake_floors', cam: 'isoE' },
    { id: 'snake_macro', label: 'Snake · Macroform', src: 'snake_macroform', cam: 'isoE', tech: 'box', macro: 'exterior' }
  ];
  /* FRAMING BY ROOM TYPE (mode 2, docs/ui-modes.md U10): one framing per room type, never mixed. It only SETS the three existing switches (P.cake, P.ascWalls, P.pocket) from the type of the chosen rooms; no renderer, shape or P default changes.
     One room: only its type's framing; several rooms: the union; none (Whole map): all three, each acting only on the rooms of its own type. Types come from the cached whole-map classification (S.types);
     `declared` = the type an example names, used on the first application when the new source / preset has no classification yet (draw() re-runs the rule once with the real types). Returns true when a switch changed. */
  const dacOn = () => !NO_MODES && st.modeId === 'rooms' && !!st.dacAuto;
  function applyDacRule(declared) {
    if (!dacOn()) return false;
    const RT = DAC().roomTypes, nameOf = (t) => (t === RT.CAKE ? 'cake' : t === RT.ASCENSION ? 'ascension' : t === RT.DIORAMA ? 'diorama' : null), want = new Set();
    const whole = !sliceSel.rooms.size, show = whole ? st.dacShow : 'all'; // "Show framing" (U11): only the whole-map branch; with rooms chosen the room types decide
    if (whole) { if (show === 'all' || show === 'cake') want.add('cake'); if (show === 'all' || show === 'ascension') want.add('ascension'); if (show === 'all' || show === 'diorama') want.add('diorama'); }
    else for (const id of sliceSel.rooms) { const o = S && S.types && S.types.rooms.get(id), n = declared && sliceSel.rooms.size === 1 ? declared : o ? nameOf(o.type) : null; if (n) want.add(n); }
    const next = { cake: want.has('cake'), ascWalls: want.has('ascension'), pocket: want.has('diorama') }, ids = { cake: 't-cake', ascWalls: 't-ascWalls', pocket: 't-pocket' };
    let changed = false;
    for (const k of Object.keys(next)) { if (!!P[k] !== next[k]) changed = true; P[k] = next[k]; const el = $('#' + ids[k]); if (el) el.checked = next[k]; }
    return changed;
  }
  /* "Show framing" ISOLATES the view (U11), in the selector's own handler only (the other callers of the rule never touch the Display toggles, and nothing re-forces them on a later redraw: the user can toggle any of them back by hand):
     a single type -> the type tint, the room borders and the footprint outline all off, except diorama, which turns the outline ON (a Pocket is drawn only for a chosen room, so without it that view shows nothing); All -> the look of the default example (tint and outline on, room borders as they are). FULL isolation: with the outline on in every view, Cake and Diorama were almost indistinguishable at whole-map scale and the outline state depended on history. */
  function dacIsolate(show) {
    const set = (k, id, v) => { O[k] = v; const el = $('#' + id); if (el) el.checked = v; };
    if (show === 'all') { set('typeTint', 't-typeTint', true); set('dioOutline', 't-dioOutline', true); return; }
    set('typeTint', 't-typeTint', false); set('roomBorders', 't-roomBorders', false); set('dioOutline', 't-dioOutline', show === 'diorama');
  }
  /* DIORAMA PROTOTYPES (D32, src/modes.js PROTOS). `st.dioProto` = the id or 'off'; `P.dioForce` = { room, type } where the prototype forces a type that is not the natural one of its host (the planner reads it); `st.dioFocus` = the room to frame once the plan exists. */
  function setProto(id) { st.dioProto = id; const pr = E.modes.PROTOS.find((x) => x.id === id); P.dioForce = pr && pr.force ? { room: pr.room, type: pr.type } : null; const el = $('#dioProto'); if (el) el.value = id; }
  function clearProto() { st.dioFocus = null; setProto('off'); }
  async function applyProto(id) { // one click: the host scene, the marks, Cam 1, terH 1, the Corridor option, the host framed
    const pr = E.modes.PROTOS.find((x) => x.id === id); if (!pr || NO_MODES) return;
    if (st.modeId !== 'rooms') { st.modeId = 'rooms'; $('#modeSel').value = 'rooms'; E.modes.resetFolds(document); buildExamples(); }
    const m = curMode(), ex = m.examples.find((x) => x.id === pr.example); st.exampleId = ex.id; await applyScenario(ex, m); enforceMode();
    if (pr.k === 0 && inc.objectives.length > 1) inc.objectives = inc.objectives.slice(-1); // K = 0: no sub-objective, only the final goal
    setParam('terH', 1); st.preset = 'isoE'; st.zoom = 1; st.panX = st.panY = 0; P.dioChain = 'corr'; const dcc = $('#dioChain'); if (dcc) dcc.value = 'corr';
    setProto(id); st.dioFocus = pr.room; refreshMessage(); invalidate(true);
  }
  function focusDio(room) { // frames the moved footprint with its bridges and landings (the host of a prototype); true = handled (or impossible), false = the plan is not ready yet
    const dp = P.dioPlan; if (!dp || !S || !S.dioRole) return false; const it = dp.items.find((q) => q.room === room && q.eligible); if (!it) return true;
    const W = S.W, core = [...it.dst, ...it.landing, ...it.bridges.flatMap((b) => [...b.inner, ...b.lat, b.from, b.to])]; let x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1; for (const t of core) { const x = t % W, y = (t / W) | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const f0 = $('#stage').children[0], cv = f0 && f0.querySelector('canvas'), cw = (cv && cv.clientWidth) || f0.clientWidth, ch = (cv && cv.clientHeight) || f0.clientHeight; if (!(cw > 0 && ch > 0 && st.fitSc > 0)) return false;
    const tl = Math.max(40, Math.ceil(Math.max(x1 - x0, y1 - y0) * 1.2 + 14)), z = (cw / tl) / st.fitSc, v = view(); v.zoom = z; v.panX = 0; v.panY = 0;
    const p0 = E.makeCam(S, P, v, cw, ch).p((x0 + x1) / 2 + 0.5, (y0 + y1) / 2 + 0.5, S.levelH[S.fine[it.landing[0]]]); st.zoom = z; st.panX = cw / 2 - p0[0]; st.panY = ch / 2 - p0[1]; return true;
  }
  /* the visibility of the parts of a moved Diorama as COUNTS [visible, in view, total] (the Box pick render with the Ascension walls as occluders; only the tiles inside the view count) */
  function dioVis(it, extra) { // `extra` (optional) = { name: [tiles] }: more tile sets counted the same way, returned in `.extra`
    const f0 = $('#stage').children[0], cv = f0 && f0.querySelector('canvas'); if (!cv || !S || !S.dioRole) return null;
    const w = cv.clientWidth, h = cv.clientHeight, v = view();
    if (O.sliced && !extra) { // PR F1': the Box pick render of this line is computed in slices AFTER the frame (the line is left out until it is ready; the info is composed again then)
      const key = [S._sid || (S._sid = ++slSid), JSON.stringify(v), w, h, it.room].join('|');
      if (st.dioVisCache && st.dioVisCache.key === key) return st.dioVisCache.val;
      if (!st.dioVisJob || st.dioVisJob.key !== key) { if (st.dioVisJob) st.dioVisJob.h.cancel(); const job = { key, h: null }; st.dioVisJob = job; job.h = E.pickBufferSliced(S, P, v, w, h, { pickWalls: true }, (buf) => { if (st.dioVisJob !== job) return; st.dioVisJob = null; st.dioVisCache = { key, val: dioVisFrom(buf.data, it, extra, w, h, v) }; refreshMessage(); const sv = {}; if (st.tech !== 'box') sv[st.tech] = E.stairSurvival(S, P, st.tech); info(sv, shownTechs()); }); }
      return null;
    }
    return dioVisFrom(E.pickBuffer(S, P, v, w, h, { pickWalls: true }).data, it, extra, w, h, v);
  }
  function dioVisFrom(D, it, extra, w, h, v) {
    const W = S.W, n = S.n, cam = E.makeCam(S, P, v, w, h), seen = new Uint8Array(n);
    for (let q = 0; q < w * h; q++) { const code = (D[4 * q] << 16) | (D[4 * q + 1] << 8) | D[4 * q + 2], k = code >> 20, t = code & 0xfffff; if (D[4 * q + 3] === 255 && k >= 2 && k <= 4 && t < n) seen[t] = 1; }
    const cnt = (tl) => { let iv = 0, sv = 0; for (const t of tl) { const q = cam.p((t % W) + 0.5, ((t / W) | 0) + 0.5, S.levelH[S.fine[t]]); if (q[0] >= 0 && q[1] >= 0 && q[0] < w && q[1] < h) { iv++; if (seen[t]) sv++; } } return [sv, iv, tl.length]; };
    const hi = it.prof && it.prof.hito, ex = {}; for (const [k, tl] of Object.entries(extra || {})) ex[k] = cnt(tl); return { extra: ex, footprint: cnt(it.dst), landing: cnt(it.landing), bridges: it.bridges.map((b) => cnt([...b.inner, ...b.lat, b.from, b.to])), pocket: cnt(it.pocket), hito: hi ? cnt(hi.tiles) : null };
  }
  /* THE WINDOW SESSION (S2a): the example `dac_stage` (mode 3, sc.stageHero) sets the clean view (the 10 Display keys of DISPLAY_KEYS) and the units in H (P.terH, P.subH); the OTHER modes and examples must not feel it. Entering it from any other state saves the 10 keys (with their
     checkboxes) and P.terH / P.subH (with their sliders); EVERY exit restores them FIRST, before the destination is applied (and before the reset of S1b). The exits: applyScenario (every example, enterMode / the mode selector, the prototypes of mode 2, the legacy examples of mode 3, the scenario buttons),
     and the load of images + manifest (loadFiles, which replaces the state; setModeSoft only runs after it). Pressing `dac_stage` again from inside does NOT save again. */
  function winEnter() { st.win = { O: Object.fromEntries(DISPLAY_KEYS.map((k) => [k, O[k]])), terH: P.terH, subH: P.subH, stairStyle: P.stairStyle, tread: P.tread, preferFill: P.rampPreferFill, terraces: P.terraces, subs: P.subs, pre: P.pre, cake: P.cake, ascWalls: P.ascWalls }; } // M3a: + the terraces and sub-terraces an example of the window may set (Forest) // S3: + the transition style of the window (steps, tread 1, fill preferred for the lateral ones)
  function winExit() {
    const w = st.win; if (!w) return; st.win = null;
    if (!(E.modesTest && E.modesTest.skipDisplayRestore)) for (const k of DISPLAY_KEYS) { O[k] = w.O[k]; const el = $('#t-' + k); if (el) el.checked = w.O[k]; } // (MUTATION skipDisplayRestore)
    if (!(E.modesTest && E.modesTest.skipUnitsRestore)) { setParam('terH', w.terH); setParam('subH', w.subH); } // (MUTATION skipUnitsRestore)
    if (!(E.modesTest && E.modesTest.skipShapeRestore)) { setParam('terraces', w.terraces); setParam('subs', w.subs); setParam('pre', w.pre); } // M3a (MUTATION skipShapeRestore): the terraces and sub-terraces of the window example end with the session on EVERY exit
    P.cake = !!w.cake; P.ascWalls = !!w.ascWalls; { const tc = $('#t-cake'), ta = $('#t-ascWalls'); if (tc) tc.checked = P.cake; if (ta) ta.checked = P.ascWalls; } // PR profiles-mockup: the Cake / Ascension framing of a mockup ends with the window session on EVERY exit
    if (!(E.modesTest && E.modesTest.skipStairsRestore)) { setParam('stairStyle', w.stairStyle); setParam('tread', w.tread); P.rampPreferFill = w.preferFill; } // (MUTATION skipStairsRestore)
    if (!(E.modesTest && (E.modesTest.skipYawRestore || E.modesTest.skipYawEnd))) st.stage.yaw = undefined; // S3: the example's yaw (st.stage.yaw) ends with the session on EVERY exit, also the ones that do not go through applyScenario (the load of images, with or without a manifest); applyScenario resets st.stage too and the viewer block of a manifest sets yaw undefined. (MUTATIONS skipYawRestore, skipYawEnd)
    if (!(E.modesTest && (E.modesTest.skipBorderRestore || E.modesTest.skipBorderEnd))) { st.stage.border = 'off'; const sb = $('#stageBorder'); if (sb) sb.value = 'off'; } // S2: the border belongs to the window session too: it ends on EVERY exit (MUTATIONS skipBorderRestore, skipBorderEnd)
    if (!(E.modesTest && E.modesTest.skipObjectsEnd)) { st.stage.objects = 'off'; st.stage.objectList = []; const so = $('#t-stageObjects'); if (so) so.checked = false; } if (!(E.modesTest && E.modesTest.skipVolumesEnd)) { st.stage.volumes = 'off'; st.stage.volumeList = []; const sv = $('#t-stageVolumes'); if (sv) sv.checked = false; } st.stage.orient = 'off'; st.stage.frame = 'hero'; st.stage.planes = 'off'; st.stage.props = 'off'; st.stage.camSpace = 'off'; st.stage.camProfile = 'auto'; st.stage.vert = 'off'; st.stage.cam7Depth = 1; { const c7x = $('#stageCam7Depth'); if (c7x) c7x.value = '1'; } st.stage.onlyFront = 'off'; { const ofx = $('#t-stageOnlyFront'); if (ofx) ofx.checked = false; } st.stage.platDebug = 'off'; { const pdx = $('#t-stagePlatDebug'); if (pdx) pdx.checked = false; } if (!(E.modesTest && E.modesTest.skipDollyEnd)) { st.stage.dolly = 'off'; st.stage.dollyGain = 0.3; { const dlx = $('#t-stageDolly'), dgx = $('#stageDollyGain'); if (dlx) dlx.checked = false; if (dgx) dgx.value = '0.3'; } } st.stage.frameNb = 'off'; { const fbx = $('#t-stageFrameNb'); if (fbx) fbx.checked = false; } st.stage.htSel = 'auto'; st.stage.cakeLego = 'rest'; { const ckl = $('#stageCakeLego'); if (ckl) ckl.value = 'rest'; } st.stage.edge = 'square'; { const edg = $('#stageEdge'); if (edg) edg.value = 'square'; } st.stage.htEx = 'mid'; st.stage.legoFlip = null; { const hsl = $('#stageHeight'); if (hsl) hsl.value = 'auto'; } st.camSpaceNow = null; st.orientId = null; st.roomFit = null; { const scs = $('#t-stageCamSpace'); if (scs) scs.checked = false; const scp = $('#stageCamProfile'); if (scp) scp.value = 'auto'; const svt = $('#t-stageVert'); if (svt) svt.checked = false; const spp = $('#t-stageProps'); if (spp) spp.checked = false; const so3 = $('#t-stageOrient'); if (so3) so3.checked = false; const sp3 = $('#t-stagePlanes'); if (sp3) sp3.checked = false; const sf3 = $('#stageFrame'); if (sf3) sf3.value = 'hero'; } // C1: the orientation by room and the room framing end with the window session on EVERY exit // S4b: the volumes switch and list end with the window session on EVERY exit (MUTATION skipVolumesEnd) // S4a: the objects switch and the declared list end with the window session on EVERY exit (MUTATION skipObjectsEnd)
    st.stage.blockedList = []; st.stage.noTorches = false; // PR profiles-mockup: the declared blocked rectangles and the no-torches flag of a mockup end with the window session on EVERY exit
    st.stage.ribbonList = []; st.stage.heroScreen = null; st.stage.lam = 'off'; st.stage.lambdaByRoom = undefined; st.stage.lamFrac = undefined; st.stage.lamOffset = 0; st.stage.maqClamp = 'off'; st.stage.maqTypeTint = 'on'; st.stage.maqRails = 'on'; st.stage.maqLowWalls = 'on'; st.stage.maqLowWallH = null; st.stage.maqLowWallW = 0.5; v2Reset(); st.stage.bend = 'off'; st.stage.bendC = 0.02; st.stage.bendD0 = 0; xfReset(); { const sla = $('#t-stageLam'); if (sla) sla.checked = false; } { const slo = $('#stageLamOffset'); if (slo) { slo.value = '0'; const o = $('#o-stageLamOffset'); if (o) o.textContent = '0'; } } { const smc = $('#t-maqLamClamp'); if (smc) smc.checked = false; } // T_lambda: the HD-2D projection ends with the window session on EVERY exit; M4c-1 / M4c-1b: the ribbon and the hero's place on the screen end with the window session on EVERY exit (their own statement: no mutation of the volumes skips them)
    st.stage.vScale = 1; st.stage.exag = 1; for (const k of ['vScale', 'exag']) { const i = $('#s-' + k), o = $('#o-' + k); if (i) i.value = 1; if (o) o.textContent = 1; } // M4c-0: the height sliders end with the window session on EVERY exit
    st.stageUnits = false;
  }
  const STAIR_MAX_TREADS = 6;   // V17c: MAX_TREADS of carveStairs (src/s3/shape.js): a stair of the `steps` style climbs at most this many treads; tools/test_v17c_stairs.js sweeps the real carve so a drift of either number is caught
  function s5SubMin() {   // V17c: the share (of a terrace) below which the usual stair of the `steps` style no longer fits in STAIR_MAX_TREADS treads: the gap between two terraces g = gap - (subs - 1) subH must be <= STAIR_MAX_TREADS x tread x subH, so subH >= gap / (STAIR_MAX_TREADS x tread + subs - 1) (1 / 8 = 0.125 by default, 0.13 on the 0.01 grid; measured: below it a scene of the real map loses ALL its stairs). It is the share for the GENTLE stair; a scene with steeper sites (few terraces) may still drop one above it, and the info line says so. The ramp style has no tread limit
    if (P.stairStyle !== 0) return 0.05;
    const K = P.subs || 3, tread = Math.max(1, Math.min(P.climb === undefined ? 2 : P.climb, Math.round(P.tread === undefined ? (P.climb === undefined ? 2 : P.climb) : P.tread)));
    let g = 1; if (P.spread > 1 && S && S.center !== undefined && S.N) { g = 0; for (let j = 0; j + 1 < S.N; j++) g = Math.max(g, E.terGap(j, P, S.center) / P.terH); if (!(g > 0)) g = 1; }
    return Math.min(s5SubCap(), Math.max(0.05, Math.ceil(100 * g / (STAIR_MAX_TREADS * tread + K - 1) - 1e-9) / 100));
  }
  function s5Units() { const tp = st.stage.tilesPerH; if (st.modeId !== 'stage5') return E.stage.derive(tp); const terH = st.s5k.terH * tp; const mn = s5SubMin(); if (st.s5k.subF < mn) { st.s5k.subF = mn; s5SyncSlider('s5SubF', mn); } /* V17c: a value below the minimum (a saved pack, an older state) is raised: below it no stair of the steps style fits */ return { terH, subH: st.s5k.subF * terH }; }   // V16: in Stage 5 the terrace is `terH` H and a sub-terrace is `subF` of it (2 and 0.22 = E.stage.derive, byte for byte)
  function s5SubCap() { const c = 1 / ((P.subs || 3) + (P.climb === undefined ? 2 : P.climb) - 0.5); return Math.floor(c * 100) / 100; }   // V16: the DAC cap of the sub-terrace height as a share of a terrace, E.subHeight: subH <= terH / (subs + climb - 0.5)
  function s5HeroScale() { return st.stage.tilesPerH / 2; }   // V16: the hero is tilesPerH tiles tall; the sprite of 12 x 32 px is the hero of 2 tiles
  function s5ReqOpts() { const o = {}; o.edgeK = st.s5d.edge; /* P5b: the dark J / C lines of the depth pass, 0 by default (no outline on the silhouettes) */ if (st.s5r.on) o.nearest = true; if (st.s5d.base < 1) o.base = st.s5d.base; if (st.s5d.still) { o.still = true; o.proj = { k: st.s5d.projK, mode: st.s5d.projMode, reach: st.s5d.projReach }; } /* V17b: the relief projection (strength, Lean / Tail, reach) */ const hs = s5HeroScale(); if (hs !== 1) o.heroScale = hs; return Object.keys(o).length ? o : undefined; }
  function s5SetStill(on) { const was = st.s5d.still ? 0 : 0.4; st.s5d.still = !!on; if (st.s5d.light === was) { st.s5d.light = st.s5d.still ? 0 : 0.4; s5SyncSlider('s5Light', st.s5d.light); } /* the halo keeps a value the user chose; the default of each effect is 0.4 (the backlight over the holes) and 0 (the tone of the fill) */
    { const se = $('#s5Effect'); if (se) se.value = st.s5d.still ? 'shadows' : 'parallax'; const ck = $('#t-s5DepthStill'); if (ck) ck.checked = st.s5d.still; } if (st.s5ctl) st.s5ctl.cancel(); invalidate(false); }   // P5b: ONE state for the selector "Depth effect" (DAC examples) and the checkbox "Floor still" (the maqueta)
  function stageDerive() { const d = s5Units(); if (E.stageTest && E.stageTest.noDerive) return; setParam('terH', d.terH); setParam('subH', d.subH); } // MEASURES IN H: terH = 2 x tilesPerH, subH = 0.22 x terH (MUTATION noDerive: terH not derived)
  async function applyScenario(sc, mode) { // mode (optional, the modes layer): the example of a mode; without it this is the old scenario button, unchanged
    const toWindow = !!(mode && sc.stageHero);
    if (st.win && !toWindow) winExit(); // EVERY exit of the window session restores what it saved, before the destination is applied
    if (toWindow && (!st.win || (E.modesTest && E.modesTest.retakeSnapshot))) winEnter(); // (MUTATION retakeSnapshot: pressing dac_stage again saves again)
    if (!toWindow) st.stageUnits = false;
    if (sc.src && !(await selectSource(sc.src))) return;
    P.chainIds = null; P.chainSeqs = null; P.chainGoals = null; P.dioPlan = null; P.chainKey = ''; P.chainTypes = null; P.chainBlocked = null; P.chainFail = ''; P.chainInfo = null; // the chain view belongs to the state of mode 2 (D23): an example starts without one, draw() derives it from the routes
    clearProto(); // a prototype (D32) belongs to the click that loaded it: any other example starts without a forced type
    const tick = (id, v) => { const el = $('#' + id); if (el) el.checked = v; };
    // the base every scenario starts from (so the same click always gives the same state): the defaults of the parameters the scenarios touch
    setParam('terraces', 5); setParam('spread', 1); setParam('minPlateau', 5); P.spreadCentre = 'largest'; P.cake = false; P.ascWalls = false; O.contract = false; tick('t-cake', false); tick('t-ascWalls', false); tick('t-contract', false);
    st.tech = mode ? mode.tech : 'A'; st.mode = !mode || mode.compareDefault ? 'compare' : 'single'; st.preset = mode ? mode.camera : 'oblique'; st.s5v = null; st.s5x.conv = s5Cv0(); { const cvs = $('#s5Conv'); if (cvs) cvs.value = st.s5x.conv; } st.s5m = { room: 20, K: 3, g: 1 }; s5mSync(); st.s5d.on = false; st.s5d.base = 1; st.s5d.edge = 0; s5SyncSlider('s5DepthEdge', 0); if (st.s5d.still && st.s5d.light === 0) { st.s5d.light = 0.4; s5SyncSlider('s5Light', 0.4); } st.s5d.still = false; st.s5d.projK = 1; st.s5d.projMode = 'lean'; st.s5d.projReach = 12; { const se = $('#s5Effect'); if (se) se.value = 'parallax'; const ck = $('#t-s5DepthStill'); if (ck) ck.checked = false; } s5SyncSlider('s5ProjK', 1); s5SyncSlider('s5ProjReach', 12); { const pm = $('#s5ProjMode'); if (pm) pm.value = 'lean'; } s5SyncSlider('s5BaseFx', 1); st.s5k = { terH: 2, subF: 0.22, exag: 1 }; s5SyncSlider('s5TerH', 2); s5SyncSlider('s5SubF', 0.22); s5SyncSlider('s5Exag', 1); st.s5d.pose = [0, 0]; st.s5g.on = true; st.s5r.on = true; st.s5r.treads = true; st.s5r.rails = true; st.s5r.railW = 3; st.s5r.treadsN = 3; st.s5r.stairLen = s5Slen0(); s5SyncSlider('s5StairLen', s5Slen0()); st.s5t.subK = 1; s5SyncSlider('s5RailW', 3); s5SyncSlider('s5TreadsN', 3); s5SyncSlider('s5TaludSubK', 1); st.s5t.on = true; st.s5t.pillar = 0.7; st.s5t.overlap = true; st.s5t.wall = 1; st.s5t.sub = true; st.s5geo = null; st.s5u.on = !window.EVO_NO_UNION; st.s5f.on = !window.EVO_NO_FLOW; st.s5p.on = !window.EVO_NO_PILLARS; st.s5p.gap = 6; s5SyncSlider('s5PillarGap', 6); { const pr5 = $('#t-s5PillarRule'); if (pr5) pr5.checked = st.s5p.on; } st.s5pl.on = !window.EVO_NO_PLATES; st.s5pl.rim = 5; st.s5pl.tone = 0.08; st.s5pl.shadow = 0.4; s5SyncSlider('s5PlateRim', 5); s5SyncSlider('s5PlateTone', 0.08); s5SyncSlider('s5PlateShadow', 0.4); st.s5sf.on = !window.EVO_NO_PLATES; st.s5dh.on = true; { const a5 = $('#t-s5Plates'); if (a5) a5.checked = st.s5pl.on; const b5 = $('#t-s5StairFit'); if (b5) b5.checked = st.s5sf.on; const c5 = $('#t-s5Direct'); if (c5) c5.checked = st.s5dh.on; } /* V13: the layered floor, the fitted stairs and the direct height (test-only flag EVO_NO_PLATES: the Stage 5 tests written before them measure the V11 look) */ st.s5c.on = !window.EVO_NO_ROOMTINT; st.s5c.k = 0.4; s5SyncSlider('s5RoomTintK', 0.4); { const rt5 = $('#t-s5RoomTint'); if (rt5) rt5.checked = st.s5c.on; } /* V12: test-only flag, like EVO_NO_PILLARS: the Stage 5 tests written before the room tint measure the untinted floor */ /* V10: test-only flag, like EVO_NO_FLOW: the Stage 5 tests written before the pillar rule measure the pillars of the mock */ { const d5 = $('#t-s5Depth'); if (d5) d5.checked = false; const u5 = $('#t-s5Union'); { const f5 = $('#t-s5Flow'); if (f5) f5.checked = st.s5f.on; } if (u5) u5.checked = st.s5u.on; /* V8: test-only flag, like EVO_NO_MODES / EVO_NO_ORIENT: the Stage 5 tests written before the common plane measure the scene of ONE room */ const g5 = $('#t-s5Guide'); if (g5) g5.checked = true; const r5 = $('#t-s5Relief'); if (r5) r5.checked = true; const tr5 = $('#t-s5Treads'); if (tr5) tr5.checked = true; const rl5 = $('#t-s5Rails'); if (rl5) rl5.checked = true; const t5 = $('#t-s5Talud'); if (t5) t5.checked = true; const tp5 = $('#s-s5TaludPillar'), to5 = $('#o-s5TaludPillar'); if (tp5) tp5.value = st.s5t.pillar; if (to5) to5.textContent = st.s5t.pillar;  const ov5 = $('#t-s5TaludOverlap'); if (ov5) ov5.checked = true; const sb5 = $('#t-s5TaludSub'); if (sb5) sb5.checked = true; const tw5 = $('#s-s5TaludWall'), tw5o = $('#o-s5TaludWall'); if (tw5) tw5.value = 1; if (tw5o) tw5o.textContent = 1; } st.yawOff = st.pitchOff = st.panX = st.panY = 0; st.zoom = 1; st.floors = 'single'; st.layer = 0; st.macro = sc.macro || 'off'; st.macroFloor = 1;
    P.rooms = !!sc.rooms || !!(mode && mode.fixed.includes('t-rooms')); tick('t-rooms', P.rooms); P.pocket = !!sc.pocket; tick('t-pocket', P.pocket);
    if (sc.preset) applyRoomsPreset(sc.preset);
    sliceSel.rooms.clear(); if (sc.room) { sliceSel.whole = false; sliceSel.rooms.add(sc.room); } else sliceSel.whole = true;
    st.stageRooms = sc.roomSet ? sc.roomSet.slice() : []; st.stageIdx = 0; st.hero = null; st.focus = null; st.stageClamp = null; st.orientId = null; st.roomFit = null; st.follow = true; st.stage = { tilesPerH: sc.tilesPerH !== undefined ? sc.tilesPerH : E.stage.DEF.tilesPerH, heroFrac: sc.heroFrac !== undefined ? sc.heroFrac : E.stage.DEF.heroFrac, vScale: 1, exag: 1, yaw: sc.yaw !== undefined ? sc.yaw : (E.modesTest && E.modesTest.skipYawRestore && st.stage ? st.stage.yaw : undefined), border: sc.border || (E.modesTest && E.modesTest.skipBorderRestore && st.stage && st.stage.border ? st.stage.border : 'off'), objects: E.modesTest && E.modesTest.skipObjectsEnd && st.stage && st.stage.objects ? st.stage.objects : (sc.objectsOn === true ? 'on' : 'off') /* M4c-2: an example of hand-placed layers may start with the switch ON (`objectsOn: true`); absent = off */, volumes: E.modesTest && E.modesTest.skipVolumesEnd && st.stage && st.stage.volumes ? st.stage.volumes : (sc.volumesOn === true ? 'on' : 'off') /* throne world, commit 2: an example whose scenography is declared volumes (the pillars, the closing walls) may start with the switch ON (`volumesOn: true`, like `objectsOn`); absent = off */, orient: sc.orient && !window.EVO_NO_ORIENT ? 'on' : 'off', frame: 'hero', planes: sc.planes && !window.EVO_NO_ORIENT ? 'on' : 'off', planesAvoidPath: sc.planesAvoidPath === true /* throne world, commit 2: opt-in of `planes` (the columns that would shade the role `path` are omitted); absent = false */, props: sc.props && !window.EVO_NO_ORIENT ? 'on' : 'off', camSpace: 'off', camProfile: 'auto', vert: 'off', cam7Depth: toWindow ? 0.5 : 1 /* PR Q6 (D3 of [U]): Cam 7 in the window examples of mode 3 has a depth scale 0.5 [R] and follows the hero */, onlyFront: 'off', platDebug: 'off', dolly: toWindow || (E.modesTest && E.modesTest.skipDollyEnd && st.stage && st.stage.dolly === 'on') ? 'on' : 'off', dollyGain: toWindow ? 0.15 : 0.3 /* PR Q1 (D2 of [U]): the window examples start with the camera dolly ON, gain 0.15 [R]; every other state keeps it off; winExit sets it back */, lam: 'off', lamOffset: 0, maqClamp: 'off', maqTypeTint: 'on', maqRails: 'on', maqLowWalls: 'on', maqLowWallH: null, maqLowWallW: 0.5, v2: 'off', v2Rise: 'on', v2K: 2.35, v2Base: null, v2Game: 'ot2', v2Grid: 'off', v2RefOp: 0.5, bend: 'off', bendC: 0.02, bendD0: 0, xf: 'off', xfP: 1, xfTiltAuto: 'on', xfTilt: 25, xfByRoom: sc.xfByRoom, xfBase: sc.xfBase || 'identity', xfByRoom: sc.xfByRoom, lambdaByRoom: sc.lambdaByRoom, frameNb: 'off', htSel: 'auto', cakeLego: 'rest', edge: 'square', htEx: sc.heightTreatment === 'up' || sc.heightTreatment === 'down' ? sc.heightTreatment : 'mid', volumeList: sc.volumes ? sc.volumes.map((q) => Object.assign({}, q)) : [], blockedList: sc.blocked ? sc.blocked.map((q) => Object.assign({}, q)) : [], noTorches: sc.torches === false, ribbonList: sc.ribbon ? JSON.parse(JSON.stringify(sc.ribbon)) : [] /* M4c-1: the declared ribbon (G layer) of a golden shot */, heroScreen: Array.isArray(sc.heroScreen) ? sc.heroScreen.slice(0, 2) : null /* M4c-1b: where the hero's feet fall on the panel (fractions), a composition parameter of the example */, objectList: sc.objects ? sc.objects.map((q) => Object.assign({}, q)) : [] /* S4a: the declared billboards of the example; the switch is always off at the start (MUTATION skipObjectsEnd keeps the last one) */ } /* S3: the example's own base yaw of Cam 6 (absent = today's: the preset's / the pack's); (MUTATION skipYawRestore: the yaw of the last example survives) */; if (sc.vista) { st.stage.vista = Object.assign({}, sc.vista); if (sc.vista.heroFrac !== undefined) st.stage.heroFrac = sc.vista.heroFrac; if (Array.isArray(sc.vista.heroScreen)) st.stage.heroScreen = sc.vista.heroScreen.slice(0, 2); } /* VISTA (go stage3_vista_juez): an example may declare the six numbers of a view (pitch, persK, zScale, heroFrac, heroScreen); absent = the property does not exist = the camera of today */ if (sc.salaDac) { Object.assign(st.stage, { v2: 'on', v2Game: 'ot2', maqTex: 'on', maqTexP: 16, maqTypeTint: 'off', maqRails: 'off', maqLowWalls: 'off' }); { const a = $('#t-maqTex'), b = $('#maqTexP'); if (a) a.checked = true; if (b) b.value = '16'; } } /* STAGE 3 · A DAC3 ROOM AS A MAQUETA (example field `salaDac`, data/stage3_sala_dac_<id>.json by src/s3/sala_dac.js): opens with the camera v2 (OT2 values), the HD-2D texture (16) and the sprite; the tint of the pillar types, the rails and the low interior walls are the maqueta's own passes and are OFF (the geometry of DAC3 is drawn as it is) */
    syncStageUI(); // the 2D-HD window of mode 3 (an example without a roomSet has no hero)
    if (sc.roomSet) { sliceSel.whole = false; for (const id of sc.roomSet) sliceSel.rooms.add(id); }
    if (sc.stageZones) stageZonesInit(); // M2b: the zones of the images (mode 3, "Your images"): the default window
    if (sc.stageZones && sc.window) { /* M4c-1: an example may declare its window (RAW zone ids, in order) and where the hero starts (map coordinates): a golden shot */ const pk = packs[st.pack] && packs[st.pack].pack, tb = pk && stageZoneTable(pk), ks = tb ? sc.window.map((r) => tb.toK.get(r)).filter((k) => k > 0) : []; if (ks.length) { sliceSel.zones.clear(); sliceSel.whole = false; for (const k of ks) sliceSel.zones.add(tb.order[k - 1]); st.stageRooms = ks; st.stageIdx = 0; } if (sc.heroAt) st.hero = { x: sc.heroAt.x, y: sc.heroAt.y }; }
    if (sc.tronoHd2d) tronoSet(true); // the copy of the throne opens with the checkbox "HD-2D (DQ3 camera)" ON (src/ui.js, tronoSet)
    if (sc.stage || (E.stageTest && E.stageTest.presetLeak && sc.stageHero)) $('#stagePreset').click(); // (MUTATION presetLeak: the 2D-HD window applying the Stage preset) // the Stage preset sets Cam 6, B, single view, terraces 7, spread 1.5
    if (sc.terraces) setParam('terraces', sc.terraces); // after the Stage preset (an example may keep fewer terraces: the rooms change with them)
    if (sc.contract) { O.contract = true; tick('t-contract', true); }
    if (sc.cam) st.preset = sc.cam;
    if (sc.tech) { st.tech = sc.tech; st.mode = 'single'; }
    if (mode && sc.src !== 'image') { inc.stake = null; inc.objectives = []; setIncMode(null); } // marks belong to the example that placed them: they do not leak into the next example or mode (they would on the same source, onPackChanged does not run); loaded images keep the marks of their manifest
    if (mode && mode.id === 'stage5') { if (sc.stake) inc.stake = { x: sc.stake.x, y: sc.stake.y }; if (sc.objectives) inc.objectives = sc.objectives.map((o) => Object.assign({}, o)); } // STAGE 5, V4: the example declares the stake and the goal of its chain (map coordinates, like mode 2's), the route of the 2.5D scene runs between them
    if (mode && mode.id !== 'rooms' && !(E.modesTest && E.modesTest.skipDisplayReset)) { O.typeTint = O0.typeTint; O.dioOutline = O0.dioOutline; O.roomBorders = O0.roomBorders; tick('t-typeTint', O.typeTint); tick('t-dioOutline', O.dioOutline); tick('t-roomBorders', O.roomBorders); } // S1b (limitation 22): only the examples of mode 2 set these three Display toggles, so every example of another mode starts from their fresh defaults (it used to inherit the last mode-2 example's tint and outline); MUTATION E.modesTest.skipDisplayReset (tools/ui/test_modes_leak_ui.js)
    if (mode && mode.id === 'rooms') { // an example of mode 2 starts with the rule on (the declared type: the new source has no classification yet), the selector on All, and its own tint / outline / marks
      O.typeTint = !!sc.tint; O.dioOutline = !!sc.outline; O.roomBorders = true; tick('t-typeTint', O.typeTint); tick('t-dioOutline', O.dioOutline); tick('t-roomBorders', true); // the mode's base Display state (room borders are on by default in the code: O.roomBorders = true), so re-clicking an example always gives the same look
      if (sc.stake) inc.stake = { x: sc.stake.x, y: sc.stake.y }; if (sc.objectives) inc.objectives = sc.objectives.map((o) => Object.assign({}, o));
      st.dacShow = 'all'; const ds = $('#dacShow'); if (ds) ds.value = 'all';
      st.dacView = sc.view || 'chain'; const dv = $('#dacView'); if (dv) dv.value = st.dacView; st.roomRule = 'v164'; const rr = $('#roomRule'); if (rr) rr.value = 'v164'; setParam('ascCut', MODE2_DEF.ascCut); setParam('ascGate', MODE2_DEF.ascGate); setParam('chainExtra', 3); P.cakeCut = 'off'; const cc = $('#cakeCut'); if (cc) cc.value = 'off'; P.dioChain = MODE2_DEF.dioChain; const dcc = $('#dioChain'); if (dcc) dcc.value = P.dioChain; // the default of mode 2 is the Chain view (D23); D31: with the Diorama in chain view M2, the Ascension gate width 3 and the wall cut height 0.5 (mode 2 ONLY)
      st.dacAuto = true; const da = $('#dacAuto'); if (da) da.checked = true; applyDacRule(sc.type);
    }
    else if (mode && sc.stageHero) { // mode 3, the DAC window: the neutral look (no tint, no Diorama outline; the room borders on), none of mode 2's rules (the Stage preset is NOT used)
      for (const k of DISPLAY_KEYS) { const v = sc.display && k in sc.display ? sc.display[k] : O0[k]; O[k] = v; tick('t-' + k, v); } // the example declares its own Display state (the clean view); the keys it does not name start from the fresh defaults
      st.stageUnits = true; stageDerive(); // Measures in H on by default in a window example
      setParam('pre', sc.pre !== undefined ? sc.pre : (st.win ? st.win.pre : P.pre)); // the throne world: an example may set the pre-smoothing (0: a tall wall next to the floor would tear the footprint); the others keep the value the window was entered with (restored by winExit like `subs`)
      setParam('subs', sc.subs !== undefined ? sc.subs : (st.win ? st.win.subs : P.subs)); // M3a: an example may set the sub-terraces per terrace (Forest); the others keep the value the window was entered with (the terraces: sc.terraces above, after the base reset)
      if (sc.terHH !== undefined) { st.stageUnits = false; const cu = $('#t-stageUnits'); if (cu) cu.checked = false; setParam('terH', +(sc.terHH * st.stage.tilesPerH).toFixed(4)); setParam('subH', +(0.22 * sc.terHH * st.stage.tilesPerH).toFixed(4)); } // PR profiles-mockup: Base v2.4 "Measures in H" OFF, a terrace of `terHH` H (1.25), subH 0.22 terH (restored by winExit with terH / subH)
      if (sc.cake === true) { P.cake = true; tick('t-cake', true); } if (sc.ascWalls === true) { P.ascWalls = true; tick('t-ascWalls', true); } // the framing of the DAC type of a mockup room (Cake rings, Ascension walls); the Pocket is `sc.pocket` above; winExit resets them
      if (sc.stairs) { setParam('stairStyle', sc.stairs.style); setParam('tread', sc.stairs.tread); P.rampPreferFill = sc.stairs.preferFill === true; } // S3: the transitions of the window (restored by winExit)
      setParam('ascCut', LEGACY_DEF.ascCut); setParam('ascGate', LEGACY_DEF.ascGate); P.dioChain = LEGACY_DEF.dioChain; const dcs = $('#dioChain'); if (dcs) dcs.value = P.dioChain; syncStageUI();
    }
    else if (mode) { setParam('ascCut', LEGACY_DEF.ascCut); setParam('ascGate', LEGACY_DEF.ascGate); P.dioChain = LEGACY_DEF.dioChain; const dcl = $('#dioChain'); if (dcl) dcl.value = P.dioChain; } // the other modes keep today's values (and pixels)
    syncChips(); syncRoomChips(); refreshMessage(); invalidate(true);
  }
  function message(text) { const m = $('#msg'); m.textContent = text || ''; m.hidden = !text; }

  /* rooms presets (user's decision): they only SET existing parameters, no logic. Balanced types = the generator's parameters that even out Cake / Diorama / Ascension (real map: 29 / 30 / 29 of 88 rooms, 48 ramps) */
  const ROOMS_PRESETS = { default: { terraces: 5, roomsMinCore: 20, rRadius: 9, minPlateau: 5 }, balanced: { terraces: 3, roomsMinCore: 100, rRadius: 5, minPlateau: 120 } };
  function setParam(k, v) { P[k] = v; const i = $('#s-' + k), o = $('#o-' + k); if (i) i.value = v; if (o) o.textContent = v; if (k === 'terraces') { const t = $('#stageTerraces'), ot = $('#o-stageTerraces'); if (t) t.value = v; if (ot) ot.textContent = v; } }
  function syncRoomsPreset() {
    const sel = $('#roomsPreset'); if (!sel) return;
    sel.value = Object.keys(ROOMS_PRESETS).find((n) => Object.entries(ROOMS_PRESETS[n]).every(([k, v]) => P[k] === v)) || 'custom';
  }
  function applyRoomsPreset(name) { for (const [k, v] of Object.entries(ROOMS_PRESETS[name])) setParam(k, v); syncRoomsPreset(); }
  const MODE2_DEF = { dioChain: 'm2', ascGate: 3, ascCut: 0.5 }, LEGACY_DEF = { dioChain: 'off', ascGate: 0, ascCut: 0.15 }; // D31: the defaults of mode 2 (announced) and the values of every other mode / the legacy panel / a manifest that does not name them
  function viewerBlock() { const b = { preset: ($('#roomsPreset') || {}).value || 'custom', rooms: !!P.rooms, cake: !!P.cake, terraces: P.terraces, roomsMinCore: P.roomsMinCore, rRadius: P.rRadius, minPlateau: P.minPlateau }; if (st.preset !== 'oblique') b.camera = st.preset; if (!NO_MODES && st.modeId) b.mode = st.modeId; if (!NO_MODES && st.modeId === 'rooms') { b.dacAuto = !!st.dacAuto; if (st.dacShow !== 'all') b.dacShow = st.dacShow; b.dacView = st.dacView; if (P.chainExtra !== 3) b.chainExtra = P.chainExtra; if (st.roomRule !== 'v164') b.roomRule = st.roomRule; if (P.cakeCut !== 'off') b.cakeCut = P.cakeCut; b.dioChain = P.dioChain; if (st.dioProto !== 'off') b.dioProto = st.dioProto; b.ascCut = P.ascCut; b.ascGate = P.ascGate; /* D31: written ALWAYS in mode 2 (explicit values): an absent key in a loaded manifest means the OLD values (Off / 0.15 / 0), not the new mode-2 defaults */ if (P.anchors) b.anchors = true; if (P.anchorH !== 0.5) b.anchorH = P.anchorH; } if (!O.sliced) b.sliced = false; if (P.curves !== 'ordered') b.curves = P.curves; for (const k of ['wallPass', ...WALL_KEYS]) if (P[k] !== E.wallc.DEF[k]) b[k] = P[k]; if (!NO_MODES && isStageMode()) b.stage = { tilesPerH: st.stage.tilesPerH, heroFrac: st.stage.heroFrac, follow: st.follow, units: st.stageUnits }; if (!NO_MODES && isStageMode() && st.stage.lam === 'on') b.stage.lam = true; /* T_lambda: written only when ON (absent = off) */ if (!NO_MODES && isStageMode() && st.stage.lamOffset) b.stage.lamOffset = st.stage.lamOffset; /* lambda offset: only when not 0 */ if (!NO_MODES && isStageMode() && st.stage.maqClamp === 'on') b.stage.maqClamp = true; if (!NO_MODES && isStageMode() && st.stage.maqTypeTint === 'off') b.stage.maqTypeTint = false; /* maqueta pillar types: only when OFF (ON is the default) */ if (!NO_MODES && isStageMode() && st.stage.maqRails === 'off') b.stage.maqRails = false; /* maqueta rails: only when OFF */ if (!NO_MODES && isStageMode() && st.stage.maqLowWalls === 'off') b.stage.maqLowWalls = false; /* maqueta low interior walls: only when OFF */ if (!NO_MODES && isStageMode() && typeof st.stage.maqLowWallH === 'number' && Math.abs(st.stage.maqLowWallH - maqLowHDefault()) > 1e-9) b.stage.maqLowWallH = st.stage.maqLowWallH; /* only when not the default (baranda_alto / H) */ if (!NO_MODES && isStageMode() && st.stage.maqLowWallW !== 0.5) b.stage.maqLowWallW = st.stage.maqLowWallW; /* only when not 0.5 */ if (!NO_MODES && isStageMode()) { const vb = v2Block(); if (vb) b.stage.v2 = vb; } /* camera v2: only what is not the default */ if (!NO_MODES && isStageMode() && st.stage.bend === 'on') b.stage.bend = true; /* world bend (T): only when ON */ if (!NO_MODES && isStageMode() && st.stage.bendC !== 0.02) b.stage.bendC = st.stage.bendC; /* only when not 0.02 */ if (!NO_MODES && isStageMode() && st.stage.bendD0 !== 0) b.stage.bendD0 = st.stage.bendD0; /* only when not 0 */ /* maqueta camera limit: only when ON */ if (!NO_MODES && isStageMode() && st.stage.xf === 'on') { b.stage.xf = true; if (st.stage.xfP !== 1) b.stage.xfSigma = st.stage.xfP; if (st.stage.xfTiltAuto !== 'on') b.stage.xfTilt = st.stage.xfTilt; } /* coordinate transform T: written only when ON, the values only when not the defaults */ if (!NO_MODES && isStageMode() && st.stage.xfBase && st.stage.xfBase !== 'identity') b.stage.xfBase = st.stage.xfBase; /* the normalizer of the base: only when not the identity */ if (!NO_MODES && isStageMode() && st.stage.vScale !== 1) b.stage.vScale = st.stage.vScale; if (!NO_MODES && isStageMode() && st.stage.exag !== 1) b.stage.exag = st.stage.exag; if (!NO_MODES && isStageMode() && st.stage.border && st.stage.border !== 'off') b.stage.border = st.stage.border; if (!NO_MODES && isStageMode() && st.stage.objects === 'on') b.stage.objects = 'on'; if (!NO_MODES && isStageMode() && st.stage.volumes === 'on') b.stage.volumes = 'on'; if (!NO_MODES && isStageMode() && st.stage.orient === 'on') b.stage.orient = 'on'; if (!NO_MODES && isStageMode() && st.stage.frame === 'room') b.stage.frame = 'room'; if (!NO_MODES && isStageMode() && st.stage.planes === 'on') b.stage.planes = 'on'; if (!NO_MODES && isStageMode() && st.stage.props === 'on') b.stage.props = 'on'; if (!NO_MODES && st.modeId === 'stage5') { /* STAGE 5 (V5): only what is not the default, so a saved Stage 5 pack stays small; no other mode writes it */ const g5 = {}; if (st.s5d.on) g5.depth = true; if (st.s5d.light !== (st.s5d.still ? 0 : 0.4)) g5.halo = st.s5d.light; if (st.s5d.base !== 1) g5.baseFx = st.s5d.base; if (st.s5d.edge !== 0) g5.depthEdge = st.s5d.edge; if (st.s5d.still) g5.effect = 'shadows'; if (st.s5d.projK !== 1) g5.projK = st.s5d.projK; if (st.s5d.projMode !== 'lean') g5.projMode = st.s5d.projMode; if (st.s5d.projReach !== 12) g5.projReach = st.s5d.projReach; if (st.s5k.terH !== 2) g5.terraceH = st.s5k.terH; if (st.s5k.subF !== 0.22) g5.subFrac = st.s5k.subF; if (st.s5k.exag !== 1) g5.exag = st.s5k.exag; if (!st.s5g.on) g5.guide = false; if (!st.s5r.on) g5.relief = false; if (!st.s5r.treads) g5.treads = false; if (!st.s5r.rails) g5.rails = false; if (st.s5r.railW !== 3) g5.railW = st.s5r.railW; if (st.s5r.treadsN !== 3) g5.treadsN = st.s5r.treadsN; if (st.s5r.stairLen !== s5Slen0()) g5.stairLen = st.s5r.stairLen; if (st.s5t.subK !== 1) g5.taludSubK = st.s5t.subK; if (!st.s5t.on) g5.talud = false; if (st.s5t.pillar !== 0.7) g5.taludPillar = st.s5t.pillar; if (!st.s5t.overlap) g5.taludOverlap = false; if (st.s5t.wall !== 1) g5.taludWall = st.s5t.wall; if (!st.s5t.sub) g5.taludSub = false; if (!st.s5u.on) g5.union = false; if (st.s5x.conv !== s5Cv0() && st.s5x.conv !== 'c') g5.conv = st.s5x.conv; if (!st.s5f.on) g5.flow = false; if (!st.s5p.on) g5.pillarRule = false; if (st.s5p.gap !== 6) g5.pillarGap = st.s5p.gap; if (st.s5pl.on !== s5Pl0()) g5.plates = st.s5pl.on; if (st.s5pl.rim !== 5) g5.plateRim = st.s5pl.rim; if (st.s5pl.tone !== 0.08) g5.plateTone = st.s5pl.tone; if (st.s5pl.shadow !== 0.4) g5.plateShadow = st.s5pl.shadow; if (st.s5sf.on !== s5Pl0()) g5.stairFit = st.s5sf.on; if (!st.s5dh.on) g5.direct = false; if (!st.s5c.on) g5.roomTint = false; if (st.s5c.k !== 0.4) g5.roomTintK = st.s5c.k; if (st.tech === 'A' || st.tech === 'B' || st.tech === 'C') g5.tech = st.tech; if (Object.keys(g5).length) b.stage5 = g5; } return b; } // only the values that are not the default, so a pack saved before the wall pass is unchanged // camera: written only when it is not the default (Cam 3), so a pack saved before the bank is unchanged
  function applyViewerBlock(v) { // manifest -> viewer (absent fields keep the defaults, so a pack without the block loads as before)
    const d = { rooms: false, cake: false, terraces: 5, roomsMinCore: 20, rRadius: 9, minPlateau: 5 }, w = Object.assign({}, d, v || {});
    P.rooms = !!w.rooms; P.cake = !!w.cake; const tr = $('#t-rooms'), tc = $('#t-cake'); if (tr) tr.checked = P.rooms; if (tc) tc.checked = P.cake;
    for (const k of ['terraces', 'roomsMinCore', 'rRadius', 'minPlateau']) setParam(k, w[k]);
    setParam('chainExtra', w.chainExtra !== undefined ? w.chainExtra : 3); setParam('ascCut', w.ascCut !== undefined ? w.ascCut : 0.15); setParam('ascGate', w.ascGate !== undefined ? w.ascGate : 0); st.roomRule = w.roomRule === 'route' ? 'route' : 'v164'; const rru = $('#roomRule'); if (rru) rru.value = st.roomRule; P.cakeCut = ['quadrant', 'half'].includes(w.cakeCut) ? w.cakeCut : 'off'; const ccu = $('#cakeCut'); if (ccu) ccu.value = P.cakeCut; P.dioChain = ['m1', 'm2', 'corr'].includes(w.dioChain) ? w.dioChain : 'off'; const dcu = $('#dioChain'); if (dcu) dcu.value = P.dioChain; setProto(P.dioChain === 'corr' && E.modes.PROTOS.some((x) => x.id === w.dioProto) ? w.dioProto : 'off'); // the prototype of a manifest only sets the forced type and the selector: the scene is the manifest's own // absent = 3, V16.4, Off
    P.anchors = w.anchors === true; const tan = $('#t-anchors'); if (tan) tan.checked = P.anchors; setParam('anchorH', w.anchorH !== undefined ? w.anchorH : 0.5); // absent = off, 0.5
    st.dacView = w.dacView === 'chain' ? 'chain' : 'whole'; const dvw = $('#dacView'); if (dvw) dvw.value = st.dacView; // absent = the whole map (a manifest saved before the Chain view)
    st.dacShow = ['cake', 'ascension', 'diorama'].includes(w.dacShow) ? w.dacShow : 'all'; const dsh = $('#dacShow'); if (dsh) dsh.value = st.dacShow; // absent = All
    st.dacAuto = w.dacAuto === true; const dac = $('#dacAuto'); if (dac) dac.checked = st.dacAuto; // absent = off (a manifest saved before the rule keeps the switches it stored)
    if (!NO_MODES && (w.mode || st.modeId) === 'rooms' && st.dacAuto && st.dacShow !== 'all') dacIsolate(st.dacShow); // the Display toggles are not in the manifest: a saved single-type view must load isolated (a Diorama view needs its outline); only while the rule is on (with it off the selector has no effect); absent or All touches nothing
    syncRoomsPreset();
    st.preset = PRESETS.some((x) => x.id === w.camera) ? w.camera : 'oblique'; st.yawOff = st.pitchOff = 0; // absent = the default camera
    { const g = w.stage || {}; st.stage = { tilesPerH: g.tilesPerH !== undefined ? g.tilesPerH : E.stage.DEF.tilesPerH, heroFrac: g.heroFrac !== undefined ? g.heroFrac : E.stage.DEF.heroFrac, vScale: g.vScale !== undefined ? g.vScale : 1, exag: g.exag !== undefined ? g.exag : 1, yaw: E.modesTest && E.modesTest.skipYawEnd ? st.stage.yaw : undefined, border: E.modesTest && E.modesTest.skipBorderEnd ? st.stage.border : (['island', 'quebrada'].includes(g.border) ? g.border : 'off'), objects: E.modesTest && E.modesTest.skipObjectsEnd ? st.stage.objects : (g.objects === 'on' ? 'on' : 'off'), volumes: E.modesTest && E.modesTest.skipVolumesEnd ? st.stage.volumes : (g.volumes === 'on' ? 'on' : 'off'), orient: g.orient === 'on' ? 'on' : 'off', frame: g.frame === 'room' ? 'room' : 'hero', planes: g.planes === 'on' ? 'on' : 'off', props: g.props === 'on' ? 'on' : 'off', camSpace: 'off', camProfile: 'auto', vert: 'off', cam7Depth: 1, onlyFront: 'off', platDebug: 'off', dolly: 'off', dollyGain: 0.3, lam: g.lam === true ? 'on' : 'off', lamOffset: typeof g.lamOffset === 'number' ? g.lamOffset : 0, maqClamp: g.maqClamp === true ? 'on' : 'off', maqTypeTint: g.maqTypeTint === false ? 'off' : 'on', maqRails: g.maqRails === false ? 'off' : 'on', maqLowWalls: g.maqLowWalls === false ? 'off' : 'on', maqLowWallH: typeof g.maqLowWallH === 'number' ? g.maqLowWallH : null, maqLowWallW: typeof g.maqLowWallW === 'number' ? g.maqLowWallW : 0.5, ...v2FromBlock(g.v2), bend: g.bend === true ? 'on' : 'off', bendC: typeof g.bendC === 'number' ? g.bendC : 0.02, bendD0: typeof g.bendD0 === 'number' ? g.bendD0 : 0, xf: g.xf === true ? 'on' : 'off', xfP: typeof g.xfSigma === 'number' ? g.xfSigma : 1, xfTiltAuto: typeof g.xfTilt === 'number' ? 'off' : 'on', xfTilt: typeof g.xfTilt === 'number' ? g.xfTilt : 25, xfByRoom: undefined, xfBase: typeof g.xfBase === 'string' ? g.xfBase : 'identity', frameNb: 'off', htSel: 'auto', cakeLego: 'rest', edge: 'square', htEx: 'mid', volumeList: [], ribbonList: [], heroScreen: null, objectList: [] /* S4a: a value saved in the manifest, inert at load (the window session is over); the list belongs to the example */ }; const sbo = $('#stageBorder'); if (sbo) sbo.value = st.stage.border; /* S3: the example's yaw ends with the example: a loaded manifest (and the window session it closes) never keeps it (MUTATION skipYawEnd) */ st.follow = g.follow !== false; if (stageOn()) { /* S2a: a manifest without `units` keeps the switch as it is; with it on, the shape units follow the loaded tilesPerH */ if (g.units !== undefined) st.stageUnits = g.units; if (st.stageUnits) stageDerive(); } syncStageUI(); } // mode 3 (PR S1): absent = the defaults (the window list belongs to the example, not to the manifest)
    O.sliced = w.sliced !== false; const tsl = $('#t-sliced'); if (tsl) tsl.checked = O.sliced; // absent = on (PR G); viewer.panCache of older manifests is accepted and ignored (E2 removed)
    P.curves = E.curves.PRESETS[w.curves] ? w.curves : 'ordered'; const cs = $('#curvesPreset'); if (cs) cs.value = P.curves; // absent = Ordered
    P.wallPass = ['t3', 't2', 'off'].includes(w.wallPass) ? w.wallPass : E.wallc.DEF.wallPass; const wsel = $('#wallPass'); if (wsel) wsel.value = P.wallPass; for (const k of WALL_KEYS) setParam(k, w[k] !== undefined ? w[k] : E.wallc.DEF[k]); // absent = the defaults
    { const g5 = w.stage5 || {}; if (w.mode === 'stage5') st.tech = g5.tech === 'A' || g5.tech === 'B' || g5.tech === 'C' ? g5.tech : 'box'; /* V21: the technique of Cam 9, absent = Box */ st.s5d.on = g5.depth === true; st.s5d.light = g5.halo !== undefined ? g5.halo : (g5.effect === 'shadows' ? 0 : 0.4); st.s5d.base = g5.baseFx !== undefined ? g5.baseFx : 1; st.s5d.edge = g5.depthEdge !== undefined ? g5.depthEdge : 0; s5SyncSlider('s5DepthEdge', st.s5d.edge); st.s5d.still = g5.effect === 'shadows'; st.s5d.projK = g5.projK !== undefined ? g5.projK : 1; st.s5d.projMode = g5.projMode === 'tail' ? 'tail' : 'lean'; st.s5d.projReach = g5.projReach !== undefined ? g5.projReach : 12; { const se = $('#s5Effect'); if (se) se.value = st.s5d.still ? 'shadows' : 'parallax'; const ck = $('#t-s5DepthStill'); if (ck) ck.checked = st.s5d.still; } s5SyncSlider('s5ProjK', st.s5d.projK); s5SyncSlider('s5ProjReach', st.s5d.projReach); { const pm = $('#s5ProjMode'); if (pm) pm.value = st.s5d.projMode; } s5SyncSlider('s5BaseFx', st.s5d.base); st.s5k = { terH: g5.terraceH !== undefined ? g5.terraceH : 2, subF: g5.subFrac !== undefined ? g5.subFrac : 0.22, exag: g5.exag !== undefined ? g5.exag : 1 }; s5SyncSlider('s5TerH', st.s5k.terH); s5SyncSlider('s5SubF', st.s5k.subF); s5SyncSlider('s5Exag', st.s5k.exag); if (st.stageUnits && st.modeId === 'stage5') stageDerive(); st.s5d.pose = [0, 0]; st.s5g.on = g5.guide !== false; st.s5r.on = g5.relief !== false; st.s5r.treads = g5.treads !== false; st.s5r.rails = g5.rails !== false; st.s5r.railW = g5.railW !== undefined ? g5.railW : 3; st.s5r.treadsN = g5.treadsN !== undefined ? g5.treadsN : 3; st.s5r.stairLen = g5.stairLen !== undefined ? g5.stairLen : s5Slen0(); s5SyncSlider('s5StairLen', st.s5r.stairLen); st.s5t.subK = g5.taludSubK !== undefined ? g5.taludSubK : 1; s5SyncSlider('s5RailW', st.s5r.railW); s5SyncSlider('s5TreadsN', st.s5r.treadsN); s5SyncSlider('s5TaludSubK', st.s5t.subK); st.s5t.on = g5.talud !== false; st.s5t.pillar = g5.taludPillar !== undefined ? g5.taludPillar : 0.7; st.s5t.overlap = g5.taludOverlap !== false; st.s5t.wall = g5.taludWall !== undefined ? g5.taludWall : 1; st.s5t.sub = g5.taludSub !== false; st.s5u.on = g5.union !== false; st.s5x.conv = g5.conv === 'fondo' || g5.conv === 'piso' ? g5.conv : s5Cv0(); { const cvs = $('#s5Conv'); if (cvs) cvs.value = st.s5x.conv; } st.s5f.on = g5.flow !== false; st.s5p.on = g5.pillarRule !== false; st.s5p.gap = g5.pillarGap !== undefined ? g5.pillarGap : 6; s5SyncSlider('s5PillarGap', st.s5p.gap); { const prc = $('#t-s5PillarRule'); if (prc) prc.checked = st.s5p.on; } st.s5pl.on = g5.plates !== undefined ? g5.plates : s5Pl0(); st.s5pl.rim = g5.plateRim !== undefined ? g5.plateRim : 5; st.s5pl.tone = g5.plateTone !== undefined ? g5.plateTone : 0.08; st.s5pl.shadow = g5.plateShadow !== undefined ? g5.plateShadow : 0.4; st.s5sf.on = g5.stairFit !== undefined ? g5.stairFit : s5Pl0(); st.s5dh.on = g5.direct !== false; s5SyncSlider('s5PlateRim', st.s5pl.rim); s5SyncSlider('s5PlateTone', st.s5pl.tone); s5SyncSlider('s5PlateShadow', st.s5pl.shadow); { const a5 = $('#t-s5Plates'); if (a5) a5.checked = st.s5pl.on; const b5 = $('#t-s5StairFit'); if (b5) b5.checked = st.s5sf.on; const c5 = $('#t-s5Direct'); if (c5) c5.checked = st.s5dh.on; } st.s5c.on = g5.roomTint !== false; st.s5c.k = g5.roomTintK !== undefined ? g5.roomTintK : 0.4; s5SyncSlider('s5RoomTintK', st.s5c.k); { const rtc = $('#t-s5RoomTint'); if (rtc) rtc.checked = st.s5c.on; } st.s5v = null; st.s5geo = null; if (!st.s5d.on && st.s5ctl) st.s5ctl.cancel(); const d5 = $('#t-s5Depth'), g5c = $('#t-s5Guide'), r5c = $('#t-s5Relief'), trc = $('#t-s5Treads'), rlc = $('#t-s5Rails'), t5c = $('#t-s5Talud'), tp5c = $('#s-s5TaludPillar'), to5c = $('#o-s5TaludPillar'), h5 = $('#s-s5Light'), o5 = $('#o-s5Light'); if (d5) d5.checked = st.s5d.on; { const u5c = $('#t-s5Union'); if (u5c) u5c.checked = st.s5u.on; const f5c = $('#t-s5Flow'); if (f5c) f5c.checked = st.s5f.on; } if (g5c) g5c.checked = st.s5g.on; if (r5c) r5c.checked = st.s5r.on; if (trc) trc.checked = st.s5r.treads; if (rlc) rlc.checked = st.s5r.rails; if (t5c) t5c.checked = st.s5t.on; if (tp5c) tp5c.value = st.s5t.pillar; if (to5c) to5c.textContent = st.s5t.pillar; { const ovc = $('#t-s5TaludOverlap'), twc = $('#s-s5TaludWall'), twoc = $('#o-s5TaludWall'); if (ovc) ovc.checked = st.s5t.overlap; if (twc) twc.value = st.s5t.wall; if (twoc) twoc.textContent = st.s5t.wall; const tsc = $('#t-s5TaludSub'); if (tsc) tsc.checked = st.s5t.sub; } if (h5) h5.value = st.s5d.light; if (o5) o5.textContent = st.s5d.light; } // STAGE 5 (V5): absent = depth off, halo 0.4, guide on (a manifest saved before V5 loads as it always did)
  }

  function build() {
    const sl = $('#sliders');
    for (const [title, list] of SLIDERS) {
      const h = document.createElement('h3'); h.textContent = title; sl.appendChild(h);
      if (title === 'Rooms') { // the switch: off, the viewer is the one without rooms (gates by terrace)
        const l = document.createElement('label'); l.className = 'tg'; l.innerHTML = '<input type="checkbox" id="t-rooms"><span>Rooms (watershed rooms, cores, tree)</span>';
        const i = l.querySelector('input'); i.checked = P.rooms; i.addEventListener('change', () => { P.rooms = i.checked; refreshMessage(); invalidate(true); }); sl.appendChild(l);
        const ld = document.createElement('label'); ld.className = 'tg'; ld.innerHTML = '<input type="checkbox" id="dacAuto"><span>Framing by room type</span>';
        const id_ = ld.querySelector('input'); id_.checked = st.dacAuto; if (NO_MODES) ld.hidden = true; // the panel without modes has no such switch
        id_.addEventListener('change', () => { st.dacAuto = id_.checked; if (st.dacAuto) applyDacRule(); refreshMessage(); invalidate(st.dacAuto); }); sl.appendChild(ld);
        const lsh = document.createElement('label'); lsh.className = 'sl'; lsh.innerHTML = '<span>Show framing (whole map)</span><select id="dacShow"><option value="all">All</option><option value="cake">Cake</option><option value="ascension">Ascension</option><option value="diorama">Diorama</option></select>';
        if (NO_MODES) lsh.hidden = true; // the panel without modes has no such selector
        lsh.querySelector('select').addEventListener('change', (e) => { st.dacShow = e.target.value; dacIsolate(st.dacShow); applyDacRule(); refreshMessage(); invalidate(true); }); sl.appendChild(lsh);
        const lvw = document.createElement('label'); lvw.className = 'sl'; lvw.innerHTML = '<span>DAC view</span><select id="dacView"><option value="chain">Chain</option><option value="whole">Whole map</option></select>';
        if (NO_MODES) lvw.hidden = true; // the panel without modes has no such selector
        lvw.querySelector('select').value = st.dacView; lvw.querySelector('select').addEventListener('change', (e) => { st.dacView = e.target.value; refreshMessage(); invalidate(true); }); sl.appendChild(lvw);
        const lrr = document.createElement('label'); lrr.className = 'sl'; lrr.innerHTML = '<span>Room type rule (chain)</span><select id="roomRule"><option value="v164">V16.4</option><option value="route">Along the route</option></select>';
        if (NO_MODES) lrr.hidden = true; lrr.querySelector('select').value = st.roomRule; lrr.querySelector('select').addEventListener('change', (e) => { st.roomRule = e.target.value; refreshMessage(); invalidate(true); }); sl.appendChild(lrr);
        const lcc = document.createElement('label'); lcc.className = 'sl'; lcc.innerHTML = '<span>Cake camera cut</span><select id="cakeCut"><option value="off">Off</option><option value="quadrant">Quadrant</option><option value="half">Half</option></select>';
        if (NO_MODES) lcc.hidden = true; lcc.querySelector('select').value = P.cakeCut; lcc.querySelector('select').addEventListener('change', (e) => { P.cakeCut = e.target.value; refreshMessage(); invalidate(true); }); sl.appendChild(lcc);
        const ldc = document.createElement('label'); ldc.className = 'sl'; ldc.innerHTML = '<span>Diorama in chain view</span><select id="dioChain"><option value="off">Off</option><option value="m2">M2 (the footprint moves)</option><option value="m1">M1 (region)</option><option value="corr">Corridor (DAC)</option></select>';
        if (NO_MODES) ldc.hidden = true; ldc.querySelector('select').value = P.dioChain; ldc.querySelector('select').addEventListener('change', (e) => { P.dioChain = e.target.value; if (P.dioChain !== 'corr') clearProto(); refreshMessage(); invalidate(true); }); sl.appendChild(ldc);
        const lpr = document.createElement('label'); lpr.className = 'sl'; lpr.innerHTML = '<span>Diorama prototype</span><select id="dioProto"><option value="off">Off</option>' + E.modes.PROTOS.map((x) => `<option value="${x.id}">${x.label}</option>`).join('') + '</select>';
        if (NO_MODES) lpr.hidden = true; lpr.querySelector('select').value = st.dioProto; lpr.querySelector('select').addEventListener('change', (e) => { if (e.target.value === 'off') { clearProto(); refreshMessage(); invalidate(true); } else applyProto(e.target.value); }); sl.appendChild(lpr);
        const lan = document.createElement('label'); lan.className = 'tg'; lan.innerHTML = '<input type="checkbox" id="t-anchors"><span>Non-walkable as anchors (raised, grey; needs Rooms)</span>';
        if (NO_MODES) lan.hidden = true; // mode 2 only (the panel without modes has no such checkbox)
        const ian = lan.querySelector('input'); ian.checked = !!P.anchors; ian.addEventListener('change', () => { P.anchors = ian.checked; refreshMessage(); invalidate(true); }); sl.appendChild(lan);
        const lc = document.createElement('label'); lc.className = 'tg'; lc.innerHTML = '<input type="checkbox" id="t-cake"><span>Cake rings (room type Cake; needs Rooms)</span>';
        const ic = lc.querySelector('input'); ic.checked = P.cake; ic.addEventListener('change', () => { P.cake = ic.checked; refreshMessage(); invalidate(true); }); sl.appendChild(lc);
        const lw = document.createElement('label'); lw.className = 'tg'; lw.innerHTML = '<input type="checkbox" id="t-ascWalls"><span>Ascension walls (thin walls on the blocking faces of Ascension rooms; needs Rooms)</span>';
        const iw = lw.querySelector('input'); iw.checked = !!P.ascWalls; iw.addEventListener('change', () => { P.ascWalls = iw.checked; refreshMessage(); invalidate(true); }); sl.appendChild(lw);
        const lk = document.createElement('label'); lk.className = 'tg'; lk.innerHTML = '<input type="checkbox" id="t-pocket"><span>Pocket view (a chosen Diorama room is drawn as its pocket; needs Rooms)</span>';
        const ik = lk.querySelector('input'); ik.checked = !!P.pocket; ik.addEventListener('change', () => { P.pocket = ik.checked; refreshMessage(); invalidate(true); }); sl.appendChild(lk);
        const lf = document.createElement('label'); lf.className = 'sl'; lf.innerHTML = '<span>Pocket framing</span><select id="pocketFraming"><option value="auto">Auto</option><option value="hill">Cerro</option><option value="lake">Lago</option><option value="falls">Cascada</option><option value="island">Isla</option><option value="drop">Caída</option></select>';
        lf.querySelector('select').value = P.pocketFraming; lf.querySelector('select').addEventListener('change', (e) => { P.pocketFraming = e.target.value; refreshMessage(); invalidate(true); }); sl.appendChild(lf);
        const lp = document.createElement('label'); lp.className = 'sl'; lp.innerHTML = '<span>Rooms preset</span><select id="roomsPreset"><option value="default">Default</option><option value="balanced">Balanced types</option><option value="custom">Custom</option></select>';
        lp.querySelector('select').addEventListener('change', (e) => { if (e.target.value === 'custom') return; applyRoomsPreset(e.target.value); invalidate(true); }); sl.appendChild(lp);
        const lg = document.createElement('div'); lg.className = 'row'; lg.innerHTML = '<button id="stagePreset" title="Stage preset: Cam 6 (perspective), technique B, terraces 7, height spread 1.5 around the middle terrace. It only sets existing parameters and the camera.">Stage preset</button>';
        lg.querySelector('button').addEventListener('click', () => { st.preset = 'stage'; st.yawOff = st.pitchOff = st.panX = st.panY = 0; st.zoom = 1; st.tech = 'B'; st.mode = 'single'; setParam('terraces', 7); setParam('spread', 1.5); setParam('spreadCentre', 'middle'); syncRoomsPreset(); invalidate(true); }); sl.appendChild(lg);
      }
      if (title === 'Wall pass (technique C)') { // T3 (default, the Unexplored 2 look) / T2 (alternative, no fusion) / Off (the C of phase 1); compare shows the band only in C: Off gives the like-for-like view
        const lw = document.createElement('label'); lw.className = 'tg'; lw.innerHTML = '<span>Wall pass</span><select id="wallPass"><option value="t3">T3 · Strata blocks</option><option value="t2">T2 · Voronoi blocks</option><option value="off">Off</option></select>';
        lw.querySelector('select').value = P.wallPass; lw.querySelector('select').addEventListener('change', (e) => { P.wallPass = e.target.value; invalidate(false); }); sl.appendChild(lw);
      }
      if (title === 'Shaping') { // technique C: the preset of the displacement rules (Ordered E / Balanced D / Natural F)
        const lc = document.createElement('label'); lc.className = 'tg'; lc.innerHTML = '<span>Curves preset (technique C)</span><select id="curvesPreset"><option value="ordered">Ordered</option><option value="balanced">Balanced</option><option value="natural">Natural</option></select>';
        lc.querySelector('select').value = P.curves; lc.querySelector('select').addEventListener('change', (e) => { P.curves = e.target.value; invalidate(false); }); sl.appendChild(lc);
      }
      for (const [k, label, mn, mx, step] of list) {
        const row = document.createElement('label'); row.className = 'sl';
        row.innerHTML = `<span>${label}</span><output id="o-${k}"></output><input type="range" id="s-${k}" min="${mn}" max="${mx}" step="${step}">`;
        if (NO_MODES && (k === 'anchorH' || k === 'chainExtra' || k === 'ascCut' || k === 'ascGate')) row.hidden = true; // mode 2 only
        sl.appendChild(row);
        const inp = row.querySelector('input'), out = row.querySelector('output');
        inp.value = P[k]; out.textContent = P[k];
        inp.addEventListener('input', () => { out.textContent = inp.value; }); // label only while dragging
        inp.addEventListener('change', () => { P[k] = +inp.value; out.textContent = P[k]; syncRoomsPreset(); refreshMessage(); invalidate(!WALL_KEYS.has(k)); }); // recompute on release (the wall pass only redraws: its parameters are in the cache key)
      }
    }
    buildStageControls(sl);
    const tg = $('#toggles');
    for (const [k, label] of TOGGLES) {
      const l = document.createElement('label'); l.className = 'tg';
      l.innerHTML = `<input type="checkbox" id="t-${k}"><span>${label}</span>`;
      const i = l.querySelector('input'); i.checked = O[k];
      i.addEventListener('change', () => { O[k] = i.checked; invalidate(false); });
      tg.appendChild(l);
    }
    const sb = $('#scenarios .scn'); for (const sc of SCENARIOS) { const b = document.createElement('button'); b.textContent = sc.label; b.dataset.id = sc.id; b.addEventListener('click', () => applyScenario(sc)); sb.appendChild(b); }
    const pb = $('#presets');
    for (const p of PRESETS) {
      const b = document.createElement('button'); b.textContent = p.label; b.title = p.title; b.dataset.id = p.id;
      b.addEventListener('click', () => { const wasCam1 = st.preset === 'isoE'; st.preset = p.id; st.s5v = null; st.yawOff = 0; st.pitchOff = 0; st.panX = st.panY = 0; st.zoom = 1; invalidate(!!P.backdrop && wasCam1 !== (p.id === 'isoE')); syncStageUI(); }); // T_lambda: the hero share slider follows the camera (0.097 only with Cam 6 and the checkbox); the floor backdrop is part of the shape and is composed for Cam 1 only: crossing into or out of Cam 1 rebuilds it
      pb.appendChild(b);
    }
    const tb = $('#techs');
    for (const [id, label] of TECH) {
      const b = document.createElement('button'); b.textContent = label; b.dataset.id = id;
      b.addEventListener('click', () => { st.tech = id; st.mode = 'single'; invalidate(false); });
      tb.appendChild(b);
    }
    $('#mode').addEventListener('click', () => { st.mode = st.mode === 'single' ? 'compare' : 'single'; invalidate(false); });
    $('#src').addEventListener('change', (e) => selectSource(e.target.value)); // a crop belongs to one map
    buildRoles();
    $('#wholeRooms').addEventListener('click', () => { sliceSel.rooms.clear(); sliceSel.whole = true; sliceSel.zones.clear(); applyDacRule(); syncChips(); syncRoomChips(); refreshMessage(); invalidate(true); });
    $('#wholeMap').addEventListener('click', () => { sliceSel.whole = true; sliceSel.zones.clear(); syncChips(); refreshMessage(); invalidate(true); });
    for (const id of cropIds) $('#' + id).addEventListener('change', () => { refreshMessage(); invalidate(true); });
    $('#file').addEventListener('change', (e) => loadFiles(e.target.files));
    for (const [id, k] of [['m-stake', 'stake'], ['m-obj', 'obj'], ['m-rm', 'rm']]) document.getElementById(id).addEventListener('click', () => setIncMode(inc.mode === k ? null : k));
    document.getElementById('m-clear').addEventListener('click', () => { inc.stake = null; inc.objectives = []; setIncMode(null); invalidate(false); });
    window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && inc.mode) setIncMode(null); });
    window.addEventListener('keydown', stageKey); // mode 3: the arrow keys move the hero
    $('#reset').addEventListener('click', () => { st.s5v = null; st.yawOff = st.pitchOff = st.panX = st.panY = 0; st.zoom = 1; if (stageOn()) { st.follow = true; syncStageUI(); } invalidate(false); }); // (mode 3: back to tracking)
    for (const k of ['backdropGap', 'backdropHeight']) { const inp = $('#s-' + k), out = $('#o-' + k); inp.value = P[k]; out.textContent = P[k]; inp.addEventListener('input', () => { out.textContent = inp.value; }); inp.addEventListener('change', () => { P[k] = +inp.value; out.textContent = P[k]; invalidate(true); }); } // the backdrop is part of the shape of the floor: recompute on release
    $('#t-backdrop').addEventListener('change', (e) => { P.backdrop = e.target.checked; invalidate(true); }); // the backdrop is part of the shape of the floor
    $('#macroView').addEventListener('change', (e) => { st.macro = e.target.value; buildMacroChips(); invalidate(false); }); // the volume view of crystallizer 6: only the draw changes (the shape of the exterior stays)
    $('#floorsView').addEventListener('change', (e) => { st.floors = e.target.value; invalidate(true); }); // single floor / exploded stack / cutaway (the shape of the primary layer changes)
    window.addEventListener('resize', () => invalidate(false));
    $('#stage').addEventListener('wheel', (e) => {
      e.preventDefault(); const f = e.deltaY < 0 ? 1.1 : 0.9;
      if (s5ViewOn()) { const w5 = s5v(); w5.zoom = Math.max(0.25, Math.min(8, w5.zoom * f)); } // Cam 9 of Stage 5: its own zoom and pan (the hero tracking of Cam 6 is not touched)
      else if (stageOn()) { stageSuspend(); st.zoom = Math.max(0.5, Math.min(Math.max(4, 2 * (st.trackZoom || 0)), st.zoom * f)); } // mode 3: the step starts from the CURRENT zoom (the tracking zoom may be above 4: it is not snapped back), one wheel factor around the frozen focus; the cap is max(4, 2 x the last tracking zoom), so the wheel can always get back to the tracking zoom
      else st.zoom = Math.max(0.5, Math.min(4, st.zoom * f));
      invalidate(false);
    }, { passive: false });
    let drag = null;
    $('#stage').addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, yo: st.yawOff, po: st.pitchOff, px: s5ViewOn() ? s5v().panX : st.panX, py: s5ViewOn() ? s5v().panY : st.panY, shift: e.shiftKey || e.button === 2 }; st.dragging = !drag.shift; e.currentTarget.setPointerCapture(e.pointerId); });
    $('#stage').addEventListener('pointermove', (e) => {
      if (!drag) { if (s5DepthOn()) { const r = e.currentTarget.getBoundingClientRect(), pose = E.s5.depthview.poseOf(2 * (e.clientX - r.left) / r.width - 1, 2 * (e.clientY - r.top) / r.height - 1, st.s5r.on); if (pose[0] !== st.s5d.pose[0] || pose[1] !== st.s5d.pose[1]) { st.s5d.pose = pose; invalidate(false); } } return; } // Cam 9 with the depth pass: the pointer picks the pose of the parallax (a grid of 6)
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (s5ViewOn()) { const w5 = s5v(); w5.panX = drag.px + dx; w5.panY = drag.py + dy; w5.moved = true; invalidate(false); return; } // Cam 9 of Stage 5: one fixed camera, a drag pans the scene (no orbit, the hero tracking is not suspended)
      if (stageOn() && st.follow && Math.hypot(dx, dy) >= 4) stageSuspend(); // a manual pan / orbit suspends the tracking (the camera does not move)
      if (drag.shift) { st.panX = drag.px + dx; st.panY = drag.py + dy; }
      else { st.yawOff = Math.max(-20, Math.min(20, drag.yo + dx * 0.15)); st.pitchOff = Math.max(-15, Math.min(15, drag.po - dy * 0.15)); }
      invalidate(false);
    });
    $('#stage').addEventListener('pointerup', (e) => {
      const moved = drag ? Math.hypot(e.clientX - drag.x, e.clientY - drag.y) : 99, was = drag; drag = null;
      if (st.dragging) { st.dragging = false; if (E.hasFloors(packs[st.pack].pack) && st.floors === 'cut') invalidate(false); } // the cutaway plane follows the yaw: recomputed on release, not on every move
      if (s5ViewOn()) { if (was && !was.shift && e.button === 0 && moved < 4 && !maqOn()) clickS5(e); return; } // Cam 9 draws the scene, not the terrain: the click is resolved on the scene (V4: the id buffer of the painter), not by the terrain pickers
      if (inc.mode && was && !was.shift && e.button === 0 && moved < 4) clickMap(e);
      else if (!inc.mode && stageOn() && was && !was.shift && e.button === 0 && moved < 4) clickHero(e);
      else if (!inc.mode && P.pocket && P.rooms && was && !was.shift && e.button === 0 && moved < 4) clickRoom(e);
    });
    $('#stage').addEventListener('dblclick', () => $('#reset').click());
    { const ch = $('#s5chain'); if (ch) ch.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('button[data-k]'); if (b) s5Go(+b.dataset.k); }); } // V4: the chain strip (delegated: the chips are rebuilt)
    $('#stage').addEventListener('contextmenu', (e) => e.preventDefault());
  }

  /* ---- incursion: stake, objectives, routes ---- */
  const incIdx = (m) => { // a mark (tile of the whole map) as a tile of the built window, or -1 when it is outside the window or the slice
    const x = m.x - S.ox, y = m.y - S.oy; if (x < 0 || y < 0 || x >= S.W || y >= S.H) return -1;
    let i = y * S.W + x; if (S.dioMove && S.dioMove.has(i)) i = S.dioMove.get(i); return !Number.isInteger(i) || S.block[i] ? -1 : i; // D30: a mark inside a Diorama that moved goes with its footprint // a mark from a manifest with a non-integer / NaN coordinate is outside, never a tile index
  };
  // a tile that belongs to a walkable region: isolated terrain and the forbidden margins of the rooms layer have region -1 (a mark can arrive on one from a manifest or after a parameter change; placeMark refuses a click there)
  const inRegion = (i) => !!S.region && Number.isInteger(S.region[i]) && S.region[i] >= 0;
  const noRegionWhy = (i) => (S.isolated && S.isolated[i] ? `isolated terrain (a walkable region under ${S.walkInfo ? S.walkInfo.limit : 'the limit of'} tiles)` : 'a tile that is not part of any walkable region (a margin of a wall, a cliff or a steep slope)');
  const regionName = (r) => `R${r + 1}`;
  /* a floors package (crystallizer 5): a mark belongs to the LAYER it was placed on (0 = the exterior, k = floor k); other packs keep marks without a layer (same pixels, same manifest) */
  const incFloors = () => !!(packs[st.pack] && E.hasFloors(packs[st.pack].pack)), curLayer = () => (st.floors === 'single' ? st.layer : 0);
  const onLayer = (m) => !incFloors() || (m.layer || 0) === curLayer();
  const layerName = (k) => (k ? `Floor ${k}` : 'the Exterior');
  /* The route as a SEQUENCE OF ROOMS (mode 2 only, appended after the usual incursion text; docs/ui-modes.md U11): walk the route stake first (E.route gives objective -> stake), skip the tiles with no room (roomMap 0), THEN collapse
     consecutive equal ids (a room visited twice, not consecutively, is listed twice). Every room is listed; only above ROUTE_CAP rooms the MIDDLE is elided, so the first (the stake's) and the last (the objective's) stay visible. */
  /* CHAIN VIEW (D23): on in mode 2 with the selector on Chain, the whole map (no room chosen) and the rooms layer on */
  const dacChainOn = () => !NO_MODES && st.modeId === 'rooms' && st.dacView === 'chain' && !!P.rooms && !sliceSel.rooms.size;
  const rlIds = new WeakMap(); let rlSeq = 0;
  function chainGoals() { // the stake tile, the SUB-OBJECTIVE tiles (the objectives before the last, in placement order; -1 = outside the window) and the FINAL goal tile (the last objective placed) as window indices (D29; D27's "the other objectives are not intermediate goals" is SUPERSEDED); null without the stake and the final goal on room terrain
    if (!S || !S.roomMap || !inc.stake || !inc.objectives.length) return null; const at = (m) => { const x = m.x - S.ox, y = m.y - S.oy; return x < 0 || y < 0 || x >= S.W || y >= S.H ? -1 : y * S.W + x; };
    const a = at(inc.stake), g = at(inc.objectives[inc.objectives.length - 1]); return a < 0 || g < 0 || !(S.roomMap[a] > 0) || !(S.roomMap[g] > 0) ? null : { stake: a, goal: g, subs: inc.objectives.slice(0, -1).map(at) };
  }
  function chainSig() { // what the chain depends on: the stake and the final goal, N, the type rule, the rooms layer and the ramp parameters (the graph is read from the WHOLE shape: a rebuilt chain shape is flattened and cannot be read again)
    const gs = chainGoals(); if (!gs || !S.rooms) return '';
    return [gs.stake, gs.subs.join('.'), gs.goal, st.roomRule, st.pack, DAC().roomTypes.chainParamKey(P)].join('|') // PR E0: every parameter that changes the shape, the chain or the plan (src/roomtypes.js T.CHAIN_KEY);
  }
  const ROUTE_CAP = 30, ROUTE_KEEP = 10;
  const roomsView = () => !NO_MODES && st.modeId === 'rooms' && !!(S && S.roomMap && S.types);
  function routeRoomIds(route) { const seq = []; for (let k = route.length - 1; k >= 0; k--) { const id = S.roomMap[route[k]]; if (!id) continue; if (seq.length && seq[seq.length - 1] === id) continue; seq.push(id); } return seq; }
  function fmtRoomSeq(ids) {
    const T = DAC().roomTypes, lab = (id) => { const o = S.types.rooms.get(id); return (o ? (o.type === T.CAKE ? 'Cake' : o.type === T.DIORAMA ? 'Dio' : 'Asc') : 'Room') + ' ' + id; };
    return (ids.length > ROUTE_CAP ? [...ids.slice(0, ROUTE_KEEP).map(lab), `... (+${ids.length - 2 * ROUTE_KEEP})`, ...ids.slice(-ROUTE_KEEP).map(lab)] : ids.map(lab)).join(' > ');
  }
  const routeRoomsLine = (n, route) => { const ids = routeRoomIds(route); return `Route ${n} (${route.length} tiles, ${ids.length} room${ids.length === 1 ? '' : 's'}), stake first: ${fmtRoomSeq(ids)}`; };
  function chainRouteOf(i, stake) { // the chain route up to the goal at tile i (null: not the chain view, no chain route, or this objective is not a goal of the chain: the shortest route is drawn)
    if (!S || !S.chain || !P.chainSeqs || !P.chainGoals) return null; const cr = DAC().roomTypes.chainRoute(S, P); if (!cr || cr.fail) return null;
    const j = cr.goals.indexOf(i); if (j < 1 || cr.goals[0] !== stake || cr.goalIdx[j] < 0) return null; return cr.path.slice(0, cr.goalIdx[j] + 1).reverse();
  }
  function computeIncursion() {
    const out = { stake: null, objectives: [], lines: [], roomLines: [] }, fl = incFloors();
    if (!S) return out;
    const gone = (name, m) => (fl ? `${name}: on ${layerName(m.layer || 0)}, not shown here.` : null);
    const stakeHere = inc.stake && onLayer(inc.stake), stake = stakeHere ? incIdx(inc.stake) : -1;
    if (inc.stake && !stakeHere) out.lines.push(gone('Stake', inc.stake));
    if (stakeHere && stake >= 0 && !inRegion(stake)) out.lines.push(`Stake: on ${noRegionWhy(stake)} now: no route can reach it.`);
    if (stakeHere) { if (stake >= 0) out.stake = stake; else out.lines.push(fl ? 'Stake: on a tile that is not walkable in this layer (kept in the pack, not shown).' : 'Stake: outside the slice (kept in the pack, not shown).'); }
    inc.objectives.forEach((o, k) => {
      const name = o.label || `Objective ${k + 1}`;
      if (!onLayer(o)) { out.lines.push(gone(name, o)); return; }
      const i = incIdx(o);
      if (i < 0) { out.lines.push(fl ? `${name}: on a tile that is not walkable in this layer (kept in the pack, not shown).` : `${name}: outside the slice (kept in the pack, not shown).`); return; }
      const ob = { i, route: null }; out.objectives.push(ob);
      if (!inRegion(i)) { out.lines.push(`${name}: on ${noRegionWhy(i)} now: no route.`); return; }
      if (stake < 0) { out.lines.push(`${name} at (${o.x}, ${o.y}): no stake ${fl && inc.stake ? 'on this layer' : 'yet'}.`); return; }
      if (!inRegion(stake)) { out.lines.push(`${name}: no route (the stake is not on a walkable region, see above).`); return; }
      ob.route = chainRouteOf(i, stake) || DAC().route(S, P, i, stake); // D31: in the chain view the route IS the chain (the prefix up to this goal, reversed: objective first)
      if (ob.route) { out.lines.push(`${name}: route of ${ob.route.length} tiles to the stake.`); if (roomsView()) out.roomLines.push(routeRoomsLine(k + 1, ob.route)); return; }
      const g = DAC().regionGap(S, i, stake), xy = (t) => `(${S.ox + (t % S.W)}, ${S.oy + ((t / S.W) | 0)})`;
      out.lines.push(`${name}: <b>no route</b>. Region ${regionName(g.ra)} (${g.sizeA} tiles) is not connected to the stake region ${regionName(g.rb)} (${g.sizeB} tiles)` + (g.dist >= 0 ? `; closest approach ${g.dist} tile${g.dist === 1 ? '' : 's'} between ${xy(g.from)} and ${xy(g.to)}` : '') + (g.droppedGates ? `; ${g.droppedGates} gate${g.droppedGates === 1 ? '' : 's'} touch${g.droppedGates === 1 ? 'es' : ''} both without a ramp.` : '; no gate touches both.'));
    });
    return out;
  }
  function setIncMode(m) {
    inc.mode = m;
    for (const [id, k] of [['m-stake', 'stake'], ['m-obj', 'obj'], ['m-rm', 'rm']]) { const b = document.getElementById(id); if (b) b.classList.toggle('on', m === k); }
    const stage = document.getElementById('stage'); if (stage) stage.classList.toggle('picking', !!m);
  }
  const VOL_MSG = 'Stake and objectives are placed in the heightmap view (Macroform: Off).'; // the volume view has its own camera: a click cannot be resolved against the heightmap shape
  function clickMap(e) {
    if (volActive()) { message(VOL_MSG); return; }
    if (E.hasFloors(packs[st.pack].pack) && st.floors !== 'single') { message('Stake and objectives are placed in the single-floor views.'); return; }
    const figs = [...$('#stage').children].filter((f) => !f.hidden), techs = st.mode === 'compare' ? ALL_TECH : [st.tech];
    for (let k = 0; k < figs.length; k++) {
      const cv = figs[k].querySelector('canvas'), r = cv.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) continue;
      if (O.sliced) { message('Picking…'); st.pickJob = E.pickTileSliced(S, P, techs[k], view(), cv.clientWidth, cv.clientHeight, e.clientX - r.left, e.clientY - r.top, (hit) => { message(''); placeMark(hit.tile); }); return; } // PR F1': the pick render in slices, the page stays alive
      const hit = E.pickTile(S, P, techs[k], view(), cv.clientWidth, cv.clientHeight, e.clientX - r.left, e.clientY - r.top);
      return placeMark(hit.tile);
    }
  }
  /* Pocket view: a click in the world on a Diorama chooses that room (the same as its chip); in the pocket itself a click does nothing (another chip or Whole map goes back) */
  function clickRoom(e) {
    if (volActive()) { message(VOL_MSG); return; }
    if (!S || !S.roomMap || S.pocket) return;
    const figs = [...$('#stage').children].filter((f) => !f.hidden), techs = st.mode === 'compare' ? ALL_TECH : [st.tech];
    for (let k = 0; k < figs.length; k++) {
      const cv = figs[k].querySelector('canvas'), r = cv.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) continue;
      const act = (hit) => { const id = hit.tile >= 0 ? S.roomMap[hit.tile] : 0, o = id > 0 && S.types ? S.types.rooms.get(id) : null;
        if (o && o.type === DAC().roomTypes.DIORAMA) { sliceSel.whole = false; sliceSel.rooms.clear(); sliceSel.rooms.add(id); applyDacRule(); syncRoomChips(); refreshMessage(); invalidate(true); } };
      if (O.sliced) { st.pickJob = E.pickTileSliced(S, P, techs[k], view(), cv.clientWidth, cv.clientHeight, e.clientX - r.left, e.clientY - r.top, act); return; } // PR F1': in slices
      act(E.pickTile(S, P, techs[k], view(), cv.clientWidth, cv.clientHeight, e.clientX - r.left, e.clientY - r.top));
      return;
    }
  }
  function placeMark(tile) {
    const note = (t) => { $('#incInfo').innerHTML = t; };
    if (tile < 0) return note('Nothing under the cursor.');
    if (!Number.isInteger(tile) || tile >= S.n) return note('That is not a tile of the map: no stake or objective stored.'); // undefined / NaN / a fraction (a script or the console): nothing is stored, never a mark with NaN coordinates
    const x = S.ox + (tile % S.W), y = S.oy + ((tile / S.W) | 0);
    if (inc.mode === 'rm') {
      const near = (m) => Math.hypot(m.x - x, m.y - y) <= 1.5;
      if (inc.stake && onLayer(inc.stake) && near(inc.stake)) inc.stake = null; else { const k = inc.objectives.findIndex((m) => onLayer(m) && near(m)); if (k >= 0) inc.objectives.splice(k, 1); else return note('No mark there.'); }
    } else {
      if (S.backdrop && S.backdrop.role[tile] === 2) return note(`(${x}, ${y}) is decoration (floor backdrop): not walkable, no stake or objective there.`);
      if (S.slice && !S.slice[tile]) return note(`(${x}, ${y}) is outside the slice: movement is limited to the slice.`);
      if (S.block[tile]) return note(`(${x}, ${y}) is not walkable (water or void).`);
      if (S.isolated && S.isolated[tile]) return note(`(${x}, ${y}) is isolated terrain (a walkable region under ${S.walkInfo.limit} tiles): decorative, no stake or objective there.`);
      if (!DAC().tileWalkable(S, tile)) return note(`(${x}, ${y}) is in the margin of a wall, a cliff or a steep slope: not walkable with rooms on. Pick a tile a little further in.`);
      const mk = incFloors() ? { x, y, layer: curLayer() } : { x, y }; // floors packs: the mark remembers its layer
      if (inc.mode === 'stake') inc.stake = mk; else inc.objectives.push(mk);
    }
    invalidate(false);
  }

  /* ---- slice ---- */
  const sliceSel = { zones: new Set(), whole: false, rooms: new Set() };
  const cropIds = ['cx0', 'cy0', 'cx1', 'cy1'];
  function sliceSpec() {
    const pack = packs[st.pack].pack, spec = { margin: P.margin };
    if (P.rooms && sliceSel.rooms.size) spec.rooms = [...sliceSel.rooms].sort((a, b) => a - b); // rooms choose the slice when they are on and one is picked
    else if (pack.fields && pack.fields.zone && sliceSel.zones.size && !sliceSel.whole) spec.zones = [...sliceSel.zones].sort((a, b) => a - b);
    const v = cropIds.map((id) => $('#' + id).value.trim());
    if (v.some((x) => x !== '')) {
      const d = [0, 0, pack.width, pack.height];
      spec.rect = v.map((x, k) => (x === '' ? d[k] : Math.max(0, Math.round(+x) || 0)));
    }
    return spec.zones || spec.rooms || spec.rect ? spec : null;
  }
  const hueOf = (c) => (c.hue !== undefined ? c.hue * 360 : (c.id * 137.5) % 360);
  function buildChips(pack) {
    const box = $('#zoneChips'), z = pack.fields && pack.fields.zone;
    box.innerHTML = ''; $('#zoneHint').hidden = !z; syncWholeButtons(pack);
    if (!z) { sliceSel.zones.clear(); return; }
    const ids = z.info.classes.map((c) => c.id);
    for (const id of [...sliceSel.zones]) if (!ids.includes(id)) sliceSel.zones.delete(id);
    if (!sliceSel.zones.size && !sliceSel.whole && ids.length) sliceSel.zones.add(Math.min(...ids)); // default: one zone, the lowest id
    for (const c of z.info.classes) {
      const b = document.createElement('button'); b.className = 'chip'; b.dataset.id = c.id;
      b.innerHTML = `<i style="background:hsl(${hueOf(c).toFixed(0)},80%,55%)"></i>${c.id} <small>${c.count}</small>`;
      b.addEventListener('click', (e) => {
        sliceSel.whole = false;
        if (e.ctrlKey || e.shiftKey || e.metaKey) { sliceSel.zones.has(c.id) ? sliceSel.zones.delete(c.id) : sliceSel.zones.add(c.id); } else { sliceSel.zones.clear(); sliceSel.zones.add(c.id); }
        syncChips(); refreshMessage(); invalidate(true);
      });
      box.appendChild(b);
    }
    syncChips();
  }
  /* NEVER TWO "Whole map" buttons: with Rooms on (the rooms layer found rooms) the rooms button is the one ("Whole map" of the rooms also clears the zones: a superset of the zone one); with Rooms off, the zone button (only when the pack has a zone role) */
  function syncWholeButtons(pack) {
    const p = pack || (packs[st.pack] && packs[st.pack].pack), z = !!(p && p.fields && p.fields.zone);
    $('#zoneBtns').hidden = !z || !!(S && S.rooms);
  }
  function buildRoomChips() {
    const box = $('#roomChips'), on = !!(S && S.rooms);
    $('#roomHint').hidden = $('#roomBtns').hidden = !on; syncWholeButtons();
    if (!on) { box.innerHTML = ''; st.roomChipsKey = null; return; }
    if (st.roomChipsKey === S.rooms.room) { syncRoomChips(); return; }
    st.roomChipsKey = S.rooms.room; box.innerHTML = '';
    const ids = new Set(S.rooms.rooms.map((r) => r.id)), had = sliceSel.rooms.size; for (const id of [...sliceSel.rooms]) if (!ids.has(id)) sliceSel.rooms.delete(id);
    st.roomsGone = had > 0 && !sliceSel.rooms.size && !NO_MODES && st.modeId === 'rooms'; // mode 2: every chosen room is gone in the new map (preset / parameters changed): back to Whole map, rebuilt once by draw() (the slice built from the old ids was empty)
    if (st.roomsGone) sliceSel.whole = true;
    for (const r of S.rooms.rooms) {
      const b = document.createElement('button'); b.className = 'chip'; b.dataset.id = r.id;
      b.innerHTML = `<i style="background:hsl(${DAC().rooms.hue(r.id).toFixed(0)},55%,50%)"></i>${r.id} <small>${S.rooms.roomSizes[r.id]}</small>`;
      b.addEventListener('click', (e) => {
        sliceSel.whole = false;
        if (e.ctrlKey || e.shiftKey || e.metaKey) { sliceSel.rooms.has(r.id) ? sliceSel.rooms.delete(r.id) : sliceSel.rooms.add(r.id); } else { sliceSel.rooms.clear(); sliceSel.rooms.add(r.id); }
        applyDacRule(); syncRoomChips(); refreshMessage(); invalidate(true);
      });
      box.appendChild(b);
    }
    syncRoomChips();
  }
  function syncRoomChips() {
    document.querySelectorAll('#roomChips .chip').forEach((b) => b.classList.toggle('on', sliceSel.rooms.has(+b.dataset.id)));
    $('#wholeRooms').classList.toggle('on', !sliceSel.rooms.size);
  }
  function syncChips() {
    document.querySelectorAll('#zoneChips .chip').forEach((b) => b.classList.toggle('on', !sliceSel.whole && sliceSel.zones.has(+b.dataset.id)));
    $('#wholeMap').classList.toggle('on', sliceSel.whole);
  }
  function refreshMessage() { const p = packs[st.pack] && packs[st.pack].pack; message(p && p.warnings ? p.warnings.join(' ') : ''); }
  function onPackChanged() {
    st.floors = 'single'; st.layer = 0; st.macro = 'off'; st.macroFloor = 1; buildFloorChips(); buildMacroChips();
    buildChips(packs[st.pack].pack);
    inc.stake = null; inc.objectives = []; setIncMode(null);
    if (st.pack === 'image' && manifest) { inc.stake = manifest.stake ? Object.assign({}, manifest.stake) : null; inc.objectives = manifest.objectives.map((o) => Object.assign({}, o)); }
  }

  /* ---- images and channel roles ---- */
  const imgs = [];      // { name, dec, width, height, max, ch } (ch = R,G,B,A,H,S,V planes)
  const roleSel = {};
  let manifest = null;
  const KEYS = { elevation: [/height|elev|alt|dem/i, 'V'], zone: [/zone|biome|node|region|countr/i, 'H'], edge: [/edge|border/i, 'H'], path: [/path|road/i, 'V'], vegetation: [/veg|tree|forest/i, 'V'], poi: [/poi/i, 'V'] };

  function buildRoles() {
    const box = $('#roles');
    for (const [role] of E.ROLES) {
      const row = document.createElement('label'); row.className = 'role';
      row.innerHTML = `<span>${role}</span><select id="r-${role}"></select>`;
      box.appendChild(row);
      roleSel[role] = row.querySelector('select');
      roleSel[role].addEventListener('change', rebuildPack);
      if (role === 'zone') {
        const mn = document.createElement('label'); mn.className = 'role';
        mn.innerHTML = '<span>maxnode</span><input type="number" id="maxnode" min="1" step="1" placeholder="blank = deduce hue centres">';
        box.appendChild(mn);
        mn.querySelector('input').addEventListener('change', rebuildPack);
      }
    }
    $('#flipy').addEventListener('change', () => {
      for (const im of imgs) Object.assign(im, E.imageChannels(im.dec, $('#flipy').checked));
      rebuildPack();
    });
    $('#saveManifest').addEventListener('click', saveManifest);
  }

  function fillRoleOptions(values) {
    for (const [role] of E.ROLES) {
      const sel = roleSel[role];
      sel.innerHTML = '<option value="">— none —</option>' + imgs.map((im, k) =>
        `<optgroup label="${im.name.replace(/[<&"]/g, '')}">` + E.CHANNELS.map((c) => `<option value="${k}:${c}">${im.name.replace(/[<&"]/g, '')} · ${c}</option>`).join('') + '</optgroup>').join('');
      sel.value = values[role] || '';
    }
  }
  function defaultRoles(list) {
    const r = {};
    for (const [role, [re, ch]] of Object.entries(KEYS)) { const k = list.findIndex((im) => re.test(im.name)); if (k >= 0) r[role] = `${k}:${ch}`; }
    if (!r.elevation && list.length === 1) r.elevation = '0:V';
    return r;
  }
  const maxnode = () => { const v = parseInt($('#maxnode').value, 10); return v > 0 ? v : 0; };
  function currentRoles() {
    const roles = {};
    for (const [role] of E.ROLES) { const v = roleSel[role].value; if (v) { const [i, c] = v.split(':'); roles[role] = { image: +i, channel: c }; } }
    return roles;
  }

  async function loadFiles(list) {
    const files = [...list]; if (!files.length) return;
    message('');
    try {
      const png = files.filter((f) => /\.png$/i.test(f.name)), js = files.filter((f) => /\.json$/i.test(f.name));
      if (!png.length) throw new Error('Select at least one PNG file.');
      const flip = $('#flipy').checked, next = [];
      let man = null;
      if (js.length) { try { man = E.parseManifest(JSON.parse(await js[0].text())); } catch (e) { throw new Error(`${js[0].name}: ${e.message}`); } }
      const useFlip = man ? man.flipY : flip;
      for (const f of png) {
        let dec;
        try { dec = await E.decodePng(await f.arrayBuffer()); } catch (e) { throw new Error(`${f.name}: ${e.message}`); }
        next.push(Object.assign({ name: f.name, dec }, E.imageChannels(dec, useFlip)));
      }
      let values = {};
      if (man) {
        for (const [role, r] of Object.entries(man.roles)) {
          const k = next.findIndex((im) => im.name.toLowerCase() === r.image.toLowerCase());
          if (k < 0) throw new Error(`Manifest role "${role}" uses ${r.image}, which is not among the selected files.`);
          values[role] = `${k}:${r.channel}`;
        }
      } else values = defaultRoles(next);
      if (st.win) winExit(); // the window session ends here (the images replace the example)
      if (!(E.modesTest && E.modesTest.skipStageStateEnd)) { st.stageRooms = []; st.stageIdx = 0; st.hero = null; st.focus = null; st.stageClamp = null; if (!(E.modesTest && E.modesTest.skipObjectsEnd)) { st.stage.objects = 'off'; st.stage.objectList = []; } if (!(E.modesTest && E.modesTest.skipVolumesEnd)) { st.stage.volumes = 'off'; st.stage.volumeList = []; } st.stage.ribbonList = []; st.stage.heroScreen = null; st.stage.lam = 'off'; st.stage.lambdaByRoom = undefined; st.stage.lamFrac = undefined; xfReset(); st.stage.orient = 'off'; st.stage.frame = 'hero'; st.stage.planes = 'off'; st.stage.props = 'off'; st.stage.camSpace = 'off'; st.stage.camProfile = 'auto'; st.stage.vert = 'off'; st.stage.cam7Depth = 1; { const c7x = $('#stageCam7Depth'); if (c7x) c7x.value = '1'; } st.stage.onlyFront = 'off'; { const ofx = $('#t-stageOnlyFront'); if (ofx) ofx.checked = false; } st.stage.platDebug = 'off'; { const pdx = $('#t-stagePlatDebug'); if (pdx) pdx.checked = false; } if (!(E.modesTest && E.modesTest.skipDollyEnd)) { st.stage.dolly = 'off'; st.stage.dollyGain = 0.3; { const dlx = $('#t-stageDolly'), dgx = $('#stageDollyGain'); if (dlx) dlx.checked = false; if (dgx) dgx.value = '0.3'; } } st.stage.frameNb = 'off'; { const fbx = $('#t-stageFrameNb'); if (fbx) fbx.checked = false; } st.stage.htSel = 'auto'; st.stage.cakeLego = 'rest'; { const ckl = $('#stageCakeLego'); if (ckl) ckl.value = 'rest'; } st.stage.edge = 'square'; { const edg = $('#stageEdge'); if (edg) edg.value = 'square'; } st.stage.htEx = 'mid'; st.stage.legoFlip = null; { const hsl = $('#stageHeight'); if (hsl) hsl.value = 'auto'; } st.camSpaceNow = null; st.orientId = null; st.roomFit = null; } // polish-1 (bug b); S4a: the objects end here too: the window STATE ends with the load too: the new shape has no window rooms, and a stale stageRooms kept stageOn() true with no roomMap (MUTATION skipStageStateEnd)
      imgs.splice(0, imgs.length, ...next); // everything decoded and consistent: replace the previous state
      manifest = man;
      sliceSel.zones.clear(); sliceSel.whole = false; for (const id of cropIds) $('#' + id).value = '';
      if (man && man.slice) {
        for (const z of man.slice.zones) sliceSel.zones.add(z);
        if (man.slice.rect) cropIds.forEach((id, k) => { $('#' + id).value = man.slice.rect[k]; });
        if (man.slice.margin !== undefined) { P.margin = man.slice.margin; $('#s-margin').value = P.margin; $('#o-margin').textContent = P.margin; }
      }
      if (man) applyViewerBlock(man.viewer); // a manifest without the block means the defaults
      if (man && man.viewer && man.viewer.mode) setModeSoft(man.viewer.mode); // the saved mode (optional): the images stay, the mode's view rules apply
      $('#flipy').checked = useFlip;
      $('#maxnode').value = man && man.maxnode ? man.maxnode : '';
      $('#roles').hidden = false; $('#rolesBtns').hidden = false;
      fillRoleOptions(values);
      rebuildPack(man && man.notes.length ? man.notes.join(' ') : '');
    } catch (e) { message(e.message); }
  }

  function describe(pack) {
    let mn = Infinity, mx = -Infinity;
    for (const v of pack.elevation) { if (v < mn) mn = v; if (v > mx) mx = v; }
    const out = [`${pack.width}×${pack.height} tiles, native size · elevation ${mn.toFixed(0)}–${mx.toFixed(0)} (channel × ${E.ELEVATION_SCALE})`];
    for (const role of ['zone', 'edge']) {
      const f = pack.fields[role]; if (!f) continue;
      const i = f.info, a = i.ambiguous.total;
      out.push(`<b>${role}</b>: ${i.classes.length} ids (${i.mode === 'maxnode' ? 'id = round(H·' + (i.maxnode + 1) + ')' : i.mode === 'deduced' ? 'hue centres deduced' : 'raw values'}) · ${i.outside} px outside · ${a} ambiguous`);
      out.push(i.classes.map((c) => `${c.label || c.id}:${c.count}`).join(' · '));
    }
    for (const role of ['path', 'vegetation', 'poi']) {
      const f = pack.fields[role]; if (!f) continue;
      let n = 0; for (const v of f.values) if (v > 0) n++;
      out.push(`<b>${role}</b>: ${n} tiles > 0`);
    }
    return out.join('<br>');
  }

  function rebuildPack(note) {
    const roles = currentRoles();
    try {
      const pack = E.packFromRoles(imgs, roles, { name: imgs.map((i) => i.name).join(' + '), maxnode: maxnode(), markers: manifest ? manifest.markers : [] });
      setPack('image', 'Images: ' + pack.name, pack);
      message([typeof note === 'string' ? note : '', ...pack.warnings].filter(Boolean).join(' '));
      $('#rolesInfo').innerHTML = describe(pack); $('#rolesInfo').hidden = false;
      $('#src').value = 'image'; st.pack = 'image'; if (!NO_MODES && st.modeId && E.modes.byId(st.modeId).examples.some((x) => x.images)) st.exampleId = 'images'; enforceMode(); onPackChanged(); invalidate(true);
      if (!NO_MODES && isStageMode() && st.exampleId === 'images') applyExample(E.modes.byId(st.modeId).examples.find((x) => x.images), E.modes.byId(st.modeId)); // M2b: the window of the Stage is entered again after the load (loadFiles ended the session; only mode 3, the other modes load as before)
    } catch (e) { message(e.message); $('#rolesInfo').hidden = true; }
  }

  function manifestSlice() {
    const spec = sliceSpec(); if (!spec) return null;
    return { zones: spec.zones || [], rect: spec.rect || null, margin: P.margin };
  }
  function saveManifest() {
    const roles = {};
    for (const [role, r] of Object.entries(currentRoles())) roles[role] = { image: imgs[r.image].name, channel: r.channel };
    const json = E.buildManifest({ name: imgs.map((i) => i.name).join(' + '), flipY: $('#flipy').checked, maxnode: maxnode(), roles, markers: manifest ? manifest.markers : [], slice: manifestSlice(), viewer: viewerBlock(), stake: inc.stake, objectives: inc.objectives });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(json, null, 2) + '\n'], { type: 'application/json' }));
    a.download = 'pack.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  /* TIME-SLICED EXACT FRAME (PR F1', `O.sliced`, off by default; E.sliceStart / E.slPlaceholder in src/render.js; docs/crystallizers/02-room-types/README.md D35). The exact frame (the same canvas operations as the monolithic one, byte-identical: tools/ui/test_sliced_ui.js) is drawn into a private canvas a few milliseconds at a time
     (MessageChannel between slices) and swapped into the panel when complete. While it is pending the panel shows the LAST COMPLETE terrain moved by the camera delta (translation; scale on a wheel step) with the overlays drawn live; any input cancels the pending frame and, after SL_DELAY ms without input, starts a new one (so ten quick wheel
     notches cost one render). The first frame of a state (no placeholder yet) blits its partial progress about once a second. Shape and contour caches are kept (a cancel loses only the pixels). One panel, orthographic / oblique cameras, no art contract: everything else (Compare, Floors, Macroform, Cam 6, B / C while their contours are cold) keeps the monolithic frame. */
  const SL_DELAY = 120, SL_BUDGET = 10; let slChan = null, slSid = 0;
  function slKey(t, cv) { const sc = (o) => { const a = []; for (const k of Object.keys(o)) { const x = o[k]; if (typeof x === 'number' || typeof x === 'string' || typeof x === 'boolean') a.push(k + '=' + x); } return a.join(','); }, inc = O.incursion ? JSON.stringify([O.incursion.stake, O.incursion.objectives, (O.incursion.routes || []).map((r) => r && r.length)]) : ''; return [S._sid || (S._sid = ++slSid), t, st.preset, cv.clientWidth, cv.clientHeight, window.devicePixelRatio || 1, E.sliceTest && E.sliceTest.keyIgnoreO ? '' : sc(O), inc, sc(P)].join('|'); } // (E.sliceTest.keyIgnoreO: the MUTATION 'a render input is missing from the key' of tools/ui/test_sliced_ui.js) // every render input except the camera position (zoom, pan, orbit): what the placeholder is valid for
  function slCancel() { if (st.sl) { st.sl.task.cancel(); st.sl = null; } clearTimeout(st.slTimer); st.slTimer = 0; st.slPending = false; const pd = document.querySelector('#stage .pending'); if (pd) pd.remove(); }
  function slRun() {
    const s = st.sl; if (!s || s.task.cancelled) return;
    const done = s.task.step(SL_BUDGET), now = performance.now();
    if (!done) {
      const pd = s.fig.querySelector('.pending'); if (pd && now - s.lastText > 250) { pd.textContent = 'calculating… ' + Math.round(100 * (s.task.st.progress || 0)) + ' %'; s.lastText = now; }
      if (!s.hasPlaceholder && now - s.lastPartial > 1000) { s.task.partial(); s.lastPartial = now; } // a first frame: its progress, about once a second
      slChan.port2.postMessage(0); return;
    }
    s.task.finish(); const pd = s.fig.querySelector('.pending'); if (pd) pd.remove(); st.sl = null; st.slPending = false; st.slDone = (st.slDone || 0) + 1;
    const r = s.task.st; st.slLastStats = { slices: s.task.slices, jsMs: s.task.jsMs, flushMs: s.task.flushMs, maxStep: s.task.maxStep, ms: r.ms };
    s.fig.querySelector('figcaption').innerHTML = `<b>${TECH.find((x) => x[0] === s.t)[1]}</b><span>${r.polys} polys · ${r.walls} walls · ${r.verts} verts · ${r.ms.toFixed(0)} ms (sliced)</span>`;
    const surv = {}; if (s.t !== 'box') surv[s.t] = E.stairSurvival(S, P, s.t);
    st.timing = { cold: !!st.cold, first: performance.now() - s.t0, all: performance.now() - s.t0, techs: s.techs.slice() }; info(surv, s.techs); $('#busy').hidden = true;
  }
  function slicedFrame(t, v, techs, token, t0) {
    const f = $('#stage').children[0], cv = f.querySelector('canvas'), key = slKey(t, cv), valid = !!(st.slSnap && st.slLast && st.slLast.key === key);
    if (E.sliceTest && E.sliceTest.keepStale && st.sl) return; // MUTATION (tools/ui/test_sliced_ui.js): a pending frame is not cancelled by a change of the state
    slCancel(); st.slPending = true; $('#busy').hidden = true;
    if (valid) E.slPlaceholder(cv, st.slSnap, st.slLast.view, S, P, t, v, O); else E.slPlaceholder(cv, null, null, S, P, t, v, O); // the last complete terrain moved by the camera delta, or the background
    if (!f.querySelector('.pending')) { const d = document.createElement('div'); d.className = 'pending'; d.textContent = 'calculating…'; f.appendChild(d); }
    const start = () => {
      st.slTimer = 0; if (token !== drawToken || !S) return;
      const off = st.slOff || (st.slOff = document.createElement('canvas')), snap = st.slSnap || (st.slSnap = document.createElement('canvas')), view = Object.assign({}, v);
      const task = E.sliceStart(cv, S, P, t, v, Object.assign({}, O), { off, noFlush: !!E.sliceNoFlush, onTerrain: (c2) => { snap.width = c2.canvas.width; snap.height = c2.canvas.height; const sc = snap.getContext('2d'); sc.setTransform(1, 0, 0, 1, 0, 0); sc.drawImage(c2.canvas, 0, 0); st.slLast = { key, view }; } });
      st.sl = { task, t, fig: f, techs, t0, hasPlaceholder: valid, lastPartial: performance.now(), lastText: 0 }; st.slStarted = (st.slStarted || 0) + 1;
      if (!slChan) { slChan = new MessageChannel(); slChan.port1.onmessage = slRun; }
      slChan.port2.postMessage(0);
    };
    if (valid && !E.sliceNoDelay) st.slTimer = setTimeout(start, SL_DELAY); else start(); // no placeholder: nothing to wait for
  }

  function invalidate(reshape) {
    if (reshape) { slCancel(); if (st.pickJob) st.pickJob.cancel(); S = null; $('#busy').hidden = false; } // painted before the (possibly slow) recompute starts
    st.t0 = performance.now(); st.cold = !!reshape; drawToken++; // a pending panel (B computing) of an older state is dropped
    if (!raf) raf = requestAnimationFrame(() => setTimeout(draw, 0));
  }

  /* the BASE yaw of the camera (degrees): the preset's own, without the drag variation. The pocket is composed along this axis (E.pocket, P.pocketYaw): Cam 1 45, Cam 2 -45, Cam 3-5 and 7 0, Cam 6 0 or the pack's stageYaw */
  function baseYaw() {
    const p = PRESETS.find((x) => x.id === st.preset); if (p.kind === 'oblique') { if (orientOn()) { const r = orientRoom(); if (r) return legoYaw(r); } return 0; } // D-L4 (PR lego): Cam 7 takes the yaw of the room in mode 3 (orientOn is mode 3 with a window only); every other mode / example stays at 0 byte for byte
    if (p.kind === 'persp' && orientOn()) { const r = orientRoom(); if (r) return legoYaw(r); } // C1: the yaw of the room the hero stands in
    if (p.kind === 'persp' && st.stage && st.stage.yaw !== undefined) return st.stage.yaw; // S3: the example's own yaw (dac_stage 180: its ramps then rise AWAY from the camera); absent = the pack's stageYaw or the preset's, as before
    const pk = packs[st.pack] && packs[st.pack].pack; return p.kind === 'persp' && pk && pk.stageYaw ? pk.stageYaw : p.yaw;
  }
  /* T_lambda (src/s3/lamcam.js): ON only in mode 3 with a window, Cam 6 (preset 'stage'), in an example that does NOT declare heroScreen (its pan is hand-copied Cam 6 math); Cam 8 is another preset. The hero share is then 0.097 (st.stage.lamFrac) WITHOUT touching st.stage.heroFrac: the previous value comes back by itself when the checkbox, Cam 6 or the window end. */
  /* CAMERA v2 THAT FOLLOWS THE PLAYER (src/s3/camara_v2.js, go stage3_camara_v2): a perspective camera that only translates with the player; ON only in the example `maqueta_5f_lectura` at Cam 6 (preset 'stage', no heroScreen); off = the pixels of before.
     State in st.stage: v2 ('off' / 'on'), v2Rise ('on' = the camera height is the floor under the player + H k; 'off' = v1: a FIXED height of Hfijo tiles over the floor where the player stood when v2 was turned on = v2Base), v2K (cells per tile).
     While it is on, T_lambda, vista, T and the Cam 6 camera limit / follow zoom are not used, and the arrow keys walk the player over the walkable cells of the maqueta (`caminable`). */
  const V2D = { k: 2.35 };
  /* camera DQ3 (go stage3_camara_dq3): the selector `v2Game` (ot2 default / dq3: its values come from data/camara_v2.json key dq3, PROVISIONAL, k fixed at 4), the grid of 1 H (`v2Grid`) and the LOCAL REFERENCE (`v2Ref`, an image chosen from the disk: session state only, never in the manifest, in `dist` or in the repo; `v2RefOp` = its opacity) */
  let v2Ref = null;
  /* HD-2D TEXTURE (src/s3/maqueta_tex.js; state `st.stage.maqTex` 'on' / absent = off, `st.stage.maqTexP` 8 / 16, session only, no manifest key): the images made by code, or a user gray image per face type (`maqTexCustom[face] = { rgba, w, h }`, never saved) */
  const maqTexCustom = {}; let maqTexCache = null;
  const maqTexOn = () => st.stage.maqTex === 'on' && !!E.s3.maquetaTex, maqTexP = () => (st.stage.maqTexP === 8 ? 8 : 16);
  const maqTexSet = () => { const P = maqTexP(), key = P + ':' + Object.keys(maqTexCustom).sort().map((f) => f + maqTexCustom[f].n).join(); if (!maqTexCache || maqTexCache.key !== key) maqTexCache = { key, set: E.s3.maquetaTex.set(P, maqTexCustom) }; return maqTexCache.set; };
  /* STAGE 3 · THE THRONE OF ALIAHAN AS A MAQUETA (example `throne_aliahan_hd2d`, field `tronoHd2d`; data/stage3_sala_trono.json by tools/export_trono.js): a COPY of throne_aliahan with the checkbox "HD-2D (DQ3 camera)" (st.stage.hd2d 'on' / 'off'). OFF = the example as throne_aliahan draws it; ON = the room converted to a maqueta, drawn by the camera v2 (dq3 values), the HD-2D texture and the sprite like the sala_dac_* examples; the camera v2 rules over the example's heroScreen. */
  const tronoEx = () => { const c = curEx(); return !!(c && c.tronoHd2d); }, tronoOn = () => tronoEx() && st.stage.hd2d === 'on';
  function tronoSet(on) { // the checkbox "HD-2D (DQ3 camera)" of the copy: ON = camera v2 with the dq3 values, texture 16, sprite, the player at the door of the converted room; OFF = the example as throne_aliahan draws it (the hero where the example declares it)
    const ex = curEx(); st.stage.hd2d = on ? 'on' : 'off';
    if (on) Object.assign(st.stage, { v2: 'on', v2Game: 'dq3', v2Base: null, maqTex: 'on', maqTexP: 16, maqTypeTint: 'off', maqRails: 'off', maqLowWalls: 'off' }); else Object.assign(st.stage, { v2: 'off', maqTex: 'off' });
    st.hero = on || !ex || !ex.heroAt ? null : { x: ex.heroAt.x, y: ex.heroAt.y }; st.focus = null; st.zoom = 1; st.panX = st.panY = 0; st.yawOff = st.pitchOff = 0; st.follow = true; S = null;   // the zoom of one drawing is not the other's
    { const h = $('#t-hd2dTrono'), a = $('#t-maqTex'), b = $('#maqTexP'); if (h) h.checked = on; if (a) a.checked = on; if (b) b.value = '16'; } syncStageUI();
    if (on && st.preset !== 'stage') { st.preset = 'stage'; st.s5v = null; syncStageUI(); }   // the maqueta painter needs Cam 6 (the only camera offered while ON): a camera chosen with the checkbox OFF does not carry over
  }
  const salaOn = () => { const c = curEx(); return !!c && (!!c.salaDac || tronoOn()); };
  const v2Ex = () => !NO_MODES && st.modeId === 'stage' && !!(curEx() && (curEx().id === 'maqueta_5f_lectura' || salaOn())) && !!E.s3 && !!E.s3.camaraV2 && !!window.EVO_CAMARA_V2;
  const v2On = () => v2Ex() && st.stage.v2 === 'on' && st.preset === 'stage' && (!st.stage.heroScreen || tronoEx());   // throne_aliahan declares heroScreen and v2 excludes it; in the copy with the checkbox ON the camera v2 rules
  function v2Reset() { Object.assign(st.stage, { v2: 'off', v2Rise: 'on', v2K: V2D.k, v2Base: null, v2Game: 'ot2', v2Grid: 'off', v2RefOp: 0.5 }); v2Ref = null; v2Sync(); }
  function v2Sync() { { const g = $('#maqV2Game'), gr = $('#t-maqV2Grid'), ro = $('#maqV2RefOp'), oo = $('#o-maqV2RefOp'), rf = $('#maqV2Ref'); if (g) g.value = st.stage.v2Game; if (gr) gr.checked = st.stage.v2Grid === 'on'; if (ro) ro.value = String(st.stage.v2RefOp); if (oo) oo.textContent = String(st.stage.v2RefOp); if (rf && !v2Ref) rf.value = ''; } const a = $('#t-maqV2'), b = $('#t-maqV2Rise'), c = $('#maqV2K'), o = $('#o-maqV2K'); if (a) a.checked = st.stage.v2 === 'on'; if (b) b.checked = st.stage.v2Rise === 'on'; if (c) c.value = String(st.stage.v2K); if (o) o.textContent = String(st.stage.v2K); }
  function v2Block() { const b = {}, g = st.stage; if (g.v2 === 'on') b.on = true; if (g.v2Rise === 'off') b.rise = false; if (g.v2K !== V2D.k) b.k = g.v2K; if (g.v2Game === 'dq3' || g.v2Game === 'dq3_5f') b.game = g.v2Game; return Object.keys(b).length ? b : null; }
  const v2FromBlock = (q) => { q = q || {}; return { v2: q.on === true ? 'on' : 'off', v2Rise: q.rise === false ? 'off' : 'on', v2K: typeof q.k === 'number' ? q.k : V2D.k, v2Base: null, v2Game: q.game === 'dq3' || q.game === 'dq3_5f' ? q.game : 'ot2', v2Grid: 'off', v2RefOp: 0.5 }; };
  function v2View(v) { const gm = (st.stage.v2Game === 'dq3' || st.stage.v2Game === 'dq3_5f') && window.EVO_CAMARA_V2[st.stage.v2Game] ? st.stage.v2Game : 'ot2', cfg = window.EVO_CAMARA_V2[gm], k = gm === 'ot2' ? st.stage.v2K : cfg.k, hw = heroWin(), hp = heroFeet(); if (st.stage.v2Base === null || st.stage.v2Base === undefined) st.stage.v2Base = hp;
    v.proj = E.s3.camaraV2; v.v2 = { cfg, k, xp: hw.x, yp: hw.y, hp, eyeH: st.stage.v2Rise === 'on' ? hp + cfg.H * k : st.stage.v2Base + cfg.Hfijo * k }; }
  function v2KeyFine(dir) { // Shift + arrows (only with a local reference loaded): a quarter of a cell, inside the walkable cells; the position of the hero is the only thing that changes between one shot and the next
    const m = st.maqLM; if (!m || !st.hero) return; const M = m.model, a = M.d.a.caminable, W = M.W, H = M.H, nx = st.hero.x + (dir === 'left' ? -0.25 : dir === 'right' ? 0.25 : 0), ny = st.hero.y + (dir === 'up' ? -0.25 : dir === 'down' ? 0.25 : 0), ix = Math.floor(nx), iy = Math.floor(ny);
    if (ix < 0 || iy < 0 || ix >= W || iy >= H) return; const j = iy * W + ix; if (!(a[j] > 0) || Number.isNaN(M.HT[j])) return; { const cx = Math.floor(st.hero.x), cy = Math.floor(st.hero.y); if (E.s3.salaDac && (cx !== ix || cy !== iy) && !E.s3.salaDac.stepOk(M.d.a, W, cx, cy, ix, iy)) return; } setHero(nx, ny);
  }
  function v2Key(dir) { // the arrow keys while v2 is on: one cell at a time over the walkable cells (`caminable`), the height of each cell, no smoothing (the picture depends only on the position)
    const m = st.maqLM; if (!m || !st.hero) return; const M = m.model, a = M.d.a.caminable, W = M.W, H = M.H, ix = Math.floor(st.hero.x), iy = Math.floor(st.hero.y), nx = ix + (dir === 'left' ? -1 : dir === 'right' ? 1 : 0), ny = iy + (dir === 'up' ? -1 : dir === 'down' ? 1 : 0);
    if (nx < 0 || ny < 0 || nx >= W || ny >= H) return; const j = ny * W + nx; if (!(a[j] > 0) || Number.isNaN(M.HT[j])) return; if (E.s3.salaDac && !E.s3.salaDac.stepOk(M.d.a, W, ix, iy, nx, ny)) return; setHero(nx + 0.5, ny + 0.5);
  }
  const lamOn = () => stageOn() && !v2On() && st.stage.lam === 'on' && st.preset === 'stage' && !st.stage.heroScreen && !!E.s3 && !!E.s3.lamCam;
  const lamOfRoom = (r) => E.s3.lamCam.lambdaFor(r && r.id, r && r.dir, st.stage.lambdaByRoom, st.stage.lamOffset); // THE lambda of a room (base + the common offset, saturated): view(), the room-fit view of the hero tracking / pick and maqLamInfo() all call this one
  /* COORDINATE TRANSFORM T (checkbox "Coordinate transform (T)", mode 3 with a window, off by default = identical pixels): E.xf, src/xf.js. The view carries `proj: E.xf.cam` (the same hook as T_lambda: they exclude each other) and `xf` = the parameters;
     the focus F = the pivot of Cam 6 (the hero centre), p = sigma / (D_REF * tilesPerH), theta = the camera pitch (auto) or the slider; xfByRoom {id: {sigma, theta (deg)}} overrides per room (an example may declare it). */
  const xfOn = () => stageOn() && st.stage.xf === 'on' && !lamOn() && !v2On() && !!E.xf;
  const xfRoom = () => { return (maqLamOn() ? maqLamRoom() : orientRoom()) || null; };
  const xfParams = (v, ref) => { const ov = st.stage.xfByRoom && xfRoom() ? st.stage.xfByRoom[xfRoom().id] : undefined, sigma = ov && ov.sigma !== undefined ? ov.sigma : st.stage.xfP, pitch = v.kind === 'oblique' ? 25 : v.pitch, theta = ov && ov.theta !== undefined ? ov.theta : (st.stage.xfTiltAuto === 'on' ? pitch : st.stage.xfTilt);
    if (ov && ov.eff && ov.eff.sigma !== undefined && ov.eff.theta !== undefined && !st.stage.xfManual) { // go stage3_ajuste_T_por_sala: the room declares the EFFECTIVE (sigma, theta) of its scene (the camera's own k is subtracted by E.xf.cam)
      const es = ov.eff.sigma, et = ov.eff.theta; return { sigma: es, theta: et, pitch, auto: false, eff: true, origen: ov.origen, toma: ov.toma, p: E.xf.pFromSigma(es, st.stage.tilesPerH), thetaRad: et * Math.PI / 180, ref }; }
    return { sigma, theta, pitch, auto: !(ov && ov.theta !== undefined) && st.stage.xfTiltAuto === 'on', p: E.xf.pFromSigma(sigma, st.stage.tilesPerH), thetaRad: theta * Math.PI / 180, ref }; };
  const xfApply = (v, ref) => { const q = xfParams(v, ref); v.proj = E.xf.cam; v.xf = { p: q.p, theta: q.thetaRad, ref, base: st.stage.xfBase || 'identity', D: E.xf.D_REF * st.stage.tilesPerH, lens: 'rect' }; if (st.stage.bend === 'on' && st.stage.bendC) v.xf.bend = { c: st.stage.bendC, d0: st.stage.bendD0, H: st.stage.tilesPerH }; if (q.eff) v.xf.eff = { p: q.p, theta: q.thetaRad }; st.xfNow = q; };
  /* VISTA (go stage3_vista_juez, an optional field of ANY Stage 3 example, `vista`: { pitch (deg), persK (x the pinhole's persH: > 1 = weaker convergence, the camera farther), zScale (the ground's depth stretch along the view axis, Cam 8's), heroFrac, heroScreen [fx, fy] }): fixes the camera of Cam 6 from numbers (tools/vista/estimar.py estimates them from a shot).
     pitch / persK / zScale are applied to the view here; heroFrac / heroScreen are copied to st.stage by the example. Absent = nothing of this runs = the camera of today, byte for byte. */
  const vistaOn = () => stageOn() && !v2On() && !!st.stage.vista && st.preset === 'stage' && !(E.vistaTest && E.vistaTest.ignore); /* E.vistaTest.ignore = test-only mutation: the viewer ignores the `vista` field (tools/vista/test_vista.py) */
  const vistaPersK = () => (vistaOn() && st.stage.vista.persK > 0 ? st.stage.vista.persK : 1);
  function vistaApply(v) { if (!vistaOn()) return v; const q = st.stage.vista; if (q.pitch !== undefined) v.pitch = Math.max(15, Math.min(89, q.pitch + st.pitchOff)); if (q.persK > 0 && v.persH) v.persH = v.persH * q.persK; if (q.zScale !== undefined) v.zScale = q.zScale; return v; }
  const heroFracEff = () => (lamOn() ? (st.stage.lamFrac !== undefined ? st.stage.lamFrac : E.s3.lamCam.HERO_FRAC) : st.stage.heroFrac);
  function view() {
    const p = PRESETS.find((x) => x.id === st.preset);
    if (p.kind === 'oblique') {
      const v7 = { kind: 'oblique', yaw: baseYaw(), pitch: 0, zoom: st.zoom, panX: st.panX, panY: st.panY, fitSc: st.fitSc }; // Cam 7 has no angle: the drag variation does not apply
      if (stageOn() && st.win && st.stage.cam7Depth !== 1 && st.stage.cam7Depth > 0) { // PR Q6: mode 3, Cam 7 with a depth scale and the hero tracking
        v7.depthScale = st.stage.cam7Depth;
        if (S && st.hero && st.follow) { const [w7, h7] = stageDims(); if (w7 > 0 && h7 > 0) { const box = S.sliceBox || { x0: 0, y0: 0, x1: S.W, y1: S.H }, hw = heroWin(), fx = Math.max(box.x0, Math.min(box.x1, hw.x)), fy = Math.max(box.y0, Math.min(box.y1, hw.y)), c0 = E.makeCam(S, P, Object.assign({}, v7, { panX: 0, panY: 0 }), w7, h7), pf = c0.panFor(fx, fy, heroFeet() + 0.5 * st.stage.tilesPerH); v7.panX = pf[0]; v7.panY = pf[1]; } } } // the focus = the hero centre (feet + 0.5 H) clamped to the box of the window; the pan comes from the camera itself (panFor)
      if (xfOn() && S && st.hero) { const hw7 = heroWin(); xfApply(v7, [hw7.x, hw7.y, heroFeet() + 0.5 * st.stage.tilesPerH]); }
      return v7;
    }
    const sy0 = baseYaw(); // the camera's own yaw (a pack may declare stageYaw: the yaw of Cam 6, no UI)
    const v = { kind: p.kind, yaw: sy0 + st.yawOff, pitch: Math.max(15, Math.min(89, p.pitch + st.pitchOff)), zoom: st.zoom, panX: st.panX, panY: st.panY, fitSc: st.fitSc, persH: st.persH };
    if (p.kind === 'persp' && p.zScale !== undefined) v.zScale = p.zScale; // Cam 8: the depth scale of the preset (absent in every other camera)
    if (p.kind === 'persp') vistaApply(v); // VISTA: the example's own pitch / convergence / depth stretch (absent = nothing)
    if (p.kind === 'persp' && stageOn() && S && st.hero) v.focus = stageFocus(v); // Cam 6 hero tracking (mode 3 with a window only); absent = the camera of today
    if (p.kind !== 'persp' && xfOn() && S && st.hero) { const hwx = heroWin(); xfApply(v, [hwx.x, hwx.y, heroFeet() + 0.5 * st.stage.tilesPerH]); } // T in the orthographic cameras (Cam 1-5): the focus = the hero centre (no pivot of its own there)
    if (v.focus && xfOn()) xfApply(v, v.focus); // T (checkbox): the neutral coordinate transform, the focus = the pivot of Cam 6
    if (v.focus && lamOn()) { const r = orientRoom() || maqLamRoom(); v.proj = E.s3.lamCam; v.lam = lamOfRoom(r); } // T_lambda (checkbox, Cam 6 only, no heroScreen): the projection factory the view carries (makeCam: view.proj); the lambda of the hero's room; off = the camera of today
    if (v.focus && v2On()) v2View(v); // camera v2 (checkbox, Cam 6 only): the projection factory the view carries; the player = the hero; off = the camera of today
    if (p.kind === 'persp' && stageOn() && st.stage.vScale !== 1) v.vScale = st.stage.vScale; // M4c-0: the vertical scale of the world (optional; absent / 1 = the camera of today)
    if (v.focus && st.follow && st.stage.heroScreen && !frameRoom() && !v2On()) { const hs = heroScreenPan(v); if (hs) { v.panX = hs[0]; v.panY = hs[1]; } } // M4c-1b: the example says where the hero's feet fall on the panel; computed every frame (a resize keeps the framing); a manual pan / drag / follow off = as before
    return v;
  }
  /* ---- STAGE (mode 3, PR S1): the hero, the tracking, the readout ---- */
  const borderOn = () => !NO_MODES && !!st.win && st.stageRooms.length > 0 && isStageMode() && !!st.stage.border && st.stage.border !== 'off'; // S2: only in mode 3 with a window session
  const volumesOn = () => !NO_MODES && !!st.win && st.stageRooms.length > 0 && isStageMode() && st.stage.volumes === 'on' && st.stage.volumeList.length > 0; // S4b: only in mode 3 with a window session
  const objectsOn = () => !NO_MODES && !!st.win && st.stageRooms.length > 0 && isStageMode() && st.stage.objects === 'on'; // S4a: only in mode 3 with a window session
  const stageOn = () => !NO_MODES && isStageMode() && st.stageRooms.length > 0;
  /* THE DAC CHAIN OF THE CURRENT MODE (stage_s3_sello_go.md, rule of [U] 2026-11-19): in mode 3 every call of the room chain (rooms, room types, pocket, route, walking helpers) goes to DAC3 (`E.s3`, src/s3/), NEVER to the original, which stays for modes 1, 2 and 4. */
  function DAC() { return stageShape() ? E.s3 : E; }
  const S5_TREADS_FIX = 3;   // V21: the canonical number of treads of a stair of Stage 5 (src/s3/shape.js `P.stairTreadsFix`): the stairs no longer depend on the sub-terrace height; mode 7 only, on a COPY of P (the user's P and every other mode are untouched); `E.stairFixTest = { off: true }` (tests only) builds the carve of before V21
  const shapeP = () => (!NO_MODES && st.modeId === 'stage5' && !(E.stairFixTest && E.stairFixTest.off) ? { ...P, stairTreadsFix: S5_TREADS_FIX } : P);
  const stageShape = () => !NO_MODES && isStageMode(); // the constructor of mode 3 (E.s3.shape): every example of mode 3, the window ones and the legacy ones (a floors package never: mode 5)
  /* C1, ORIENTATION BY ROOM (src/orient.js): the table of the window's rooms is computed lazily from S (it is dropped with S); the camera yaw is the one of the room the hero stands in (a cut on crossing: the smooth transition is for polish) */
  const orientOn = () => !NO_MODES && !!st.win && st.stageRooms.length > 0 && isStageMode() && st.stage.orient === 'on';
  const frameRoom = () => !NO_MODES && !!st.win && st.stageRooms.length > 0 && isStageMode() && st.stage.frame === 'room' && !(E.orientTest && E.orientTest.noRoomFrame); // (MUTATION noRoomFrame: the framing falls back to the hero's)
  /* CAMERA SPACE BY ROOM (PR softlock; E.stage.CAM_PROFILES): the margins of the camera space along the view axis, by the role of the hero's room (E.orient) or forced by the selector; ends with the window session */
  const legoMode = () => (!NO_MODES && !!st.win && st.stageRooms.length > 0 && isStageMode() ? (st.stage.htSel && st.stage.htSel !== 'auto' ? st.stage.htSel : st.stage.htEx) || 'mid' : 'mid'); // PR lego (L2', src/s3/lego.js): the height treatment of the hero's room: down / mid / up; mid = today, never calls lego.js
  const hybridOn = () => !NO_MODES && !!st.win && st.stageRooms.length > 0 && isStageMode() && st.stage.edge === 'hybrid'; // PR t79 (A547): Edge style Hybrid (src/s3/hybrid.js): the contour of the levels with the camera-facing edges square and the rest smoothed; Square (default) = Box, byte for byte
  const legoOn = () => legoMode() === 'up' || legoMode() === 'down';
  const legoYaw = (r) => (st.stage.legoFlip === r.id && legoOn() ? (r.yaw + 180) % 360 : r.yaw); // L6: the opposite yaw of the room when lego.js found that only it orders the walkable terraces away from the camera (decided once per room, kept until the treatment or the window changes)
  /* PR pend P8 (F5): CAMERA DOLLY BY PROGRESS (mode 3, Cam 6 / Cam 8, off by default = byte for byte): the scale of the pivot (heroFrac) grows with the progress of the hero along the path of the room, from the entrance (0) to the goal (1): heroFrac * (1 + gain * progress). Only the zoom of the tracking changes: render.js, the FOV and Cam 1, 3, 5 and 6 as cameras are untouched. */
  function dollyFactor() {
    if (st.stage.dolly !== 'on' || !S || !S.propsC || !S.propsC.data || !st.hero) return 1; const pth = S.propsC.data.path; if (!pth || pth.length < 2) return 1;
    const hx = st.hero.x - S.ox, hy = st.hero.y - S.oy; let bi = 0, bd = 1e18; for (let i = 0; i < pth.length; i++) { const t = pth[i], d = (t % S.W + 0.5 - hx) ** 2 + (((t / S.W) | 0) + 0.5 - hy) ** 2; if (d < bd) { bd = d; bi = i; } }
    return 1 + (+st.stage.dollyGain || 0) * (bi / (pth.length - 1));
  }
  const frameNbOn = () => !NO_MODES && !!st.win && st.stageRooms.length > 0 && isStageMode() && st.stage.frameNb === 'on'; // PR pend P4: Neighbours as frame (src/s3/frame.js), off by default
  const platDebugOn = () => !NO_MODES && !!st.win && st.stageRooms.length > 0 && isStageMode() && st.stage.platDebug === 'on'; // PR Q3: Platforms (debug), src/s3/platforms.js, off by default
  const onlyFrontOn = () => !NO_MODES && !!st.win && st.stageRooms.length > 0 && isStageMode() && st.stage.onlyFront === 'on'; // PR Q4: Only rooms in front (src/s3/frame.js hideFront), off by default
  const vertOn = () => !NO_MODES && !!st.win && st.stageRooms.length > 0 && isStageMode() && st.stage.vert === 'on'; // PR verticality: Compositional verticality (src/s3/vert.js, family A), off by default
  const camSpaceOn = () => !NO_MODES && !!st.win && st.stageRooms.length > 0 && isStageMode() && st.stage.camSpace === 'on';
  function camProfile() { const f = st.stage.camProfile; if (f && f !== 'auto' && E.stage.CAM_PROFILES[f]) return f; const r = orientRoom(); return (r && E.stage.CAM_PROFILE_OF[r.dir]) || 'wide'; }
  function camMargins() { const n = camProfile(), m = E.stage.CAM_PROFILES[n], tp = st.stage.tilesPerH; return { name: n, near: m.mN * tp, far: m.mF === null ? null : m.mF * tp }; } // H -> tiles
  function orientTable() { if (!S || !stageOn() || !st.win || S.maqueta) return null; /* the stub S of a maqueta (the Maqueta 5F, the DAC rooms, the throne copy with HD-2D on) has no stairs / rooms: E.orient.compute walks the DAC3 graph and throws */ if (!S.orient || S.orient.tp !== st.stage.tilesPerH) { S.orient = E.orient.compute(S, P, st.stageRooms, st.stage.tilesPerH); S.orient.tp = st.stage.tilesPerH; } return S.orient; }
  /* C2, PLANES BY ROOM (src/planes.js): the shape S carries the planes of ONE room (the hero's) and its yaw; crossing to another room (or a yaw / unit change) rebuilds S (a cut) */
  const planesOn = () => !NO_MODES && !!st.win && st.stageRooms.length > 0 && isStageMode() && st.stage.planes === 'on';
  /* C3, PROPS BY ROOM (src/props.js): torches along the path, door pillars and the goal of the hero's room, as billboards (the shape is never rebuilt); cached per room / yaw / unit on S */
  const propsOn = () => !NO_MODES && !!st.win && st.stageRooms.length > 0 && isStageMode() && st.stage.props === 'on';
  function propsList() { if (!propsOn() || !S) return []; const r = orientRoom(); if (!r) return []; const key = `${r.id}|${baseYaw()}|${st.stage.tilesPerH}|${JSON.stringify(E.propsTest || null)}${st.stage.noTorches ? '|noTorches' : ''}`; if (!S.propsC || S.propsC.key !== key) { const k = st.stageRooms.indexOf(r.id), res = E.props.list(S, P, r, { tilesPerH: st.stage.tilesPerH, last: k === st.stageRooms.length - 1, next: k >= 0 && k < st.stageRooms.length - 1 ? st.stageRooms[k + 1] : 0, test: E.propsTest, noTorches: !!st.stage.noTorches }); S.propsC = { key, list: res.list, data: res.data }; } return S.propsC.list; }
  const stageZoneTable = (pack) => E.stage.zoneTable(pack);
  /* M3a: the zone windows belong to the examples that declare `stageZones` ("Your images" and the Forest ones): the pack is the one of the source the example names (`src`; "Your images": `image`) and must have the role `zone` */
  const zoneEx = () => { const m = st.modeId && E.modes.byId(st.modeId), ex = m && m.examples.find((x) => x.id === st.exampleId); return ex && ex.stageZones ? ex : null; };
  const zonePack = () => { const ex = zoneEx(); return ex && st.pack === (ex.src || 'image') && packs[st.pack] && packs[st.pack].pack && packs[st.pack].pack.fields && packs[st.pack].pack.fields.zone ? packs[st.pack].pack : null; };
  const stageZonesOn = () => !NO_MODES && isStageMode() && !!zonePack() && st.stageRooms.length > 0 && !P.rooms;
  function stageZonesInit() { // the default window of "Your images": the lowest zone, alone (the selector comes in M2c)
    const pack = packs[st.pack] && packs[st.pack].pack, tb = pack && stageZoneTable(pack); sliceSel.zones.clear();
    if (!tb || !tb.order.length) { message('The Stage windows are zones: assign the zone role to a channel first.'); st.stageRooms = []; return; }
    sliceSel.whole = false; sliceSel.zones.add(tb.order[0]); st.stageRooms = [1]; st.stageIdx = 0;
  }
  function stageSetWindow(ks) { // the window = these zones of the images (by their place in the order, 1..N), in this order; the hero starts in the first (the selector of M2c will call this; tests call it today)
    if (!stageZonesOn() && !(isStageMode() && zoneEx() && st.pack === (zoneEx().src || 'image') && packs[st.pack] && packs[st.pack].pack)) return false; const tb = stageZoneTable(packs[st.pack].pack); if (!tb) return false;
    const list = ks.filter((k, q) => k >= 1 && k <= tb.order.length && ks.indexOf(k) === q); if (!list.length) return false;
    sliceSel.zones.clear(); sliceSel.whole = false; for (const k of list) sliceSel.zones.add(tb.order[k - 1]); st.stageRooms = list; st.stageIdx = 0; st.hero = null; st.focus = null; st.stageClamp = null; st.orientId = null; st.roomFit = null; st.follow = true; invalidate(true); return true;
  }
  function buildStageZones(S) { E.stage.buildZones(S, P, packs[st.pack].pack, st.stageRooms); }
  /* M2c, THE WINDOW LIST: one row per zone (k, raw id, tiles, mean elevation, the badge = the place in the window); a click marks / unmarks (the order of the marks is the order of the window, the first is where the hero starts; at least one stays); the model is E.stage.zoneList / windowCheck. The warning of non-neighbours goes in its own help line, never in #info. */
  /* the rooms of DAC (`dac_stage` and the examples with a `roomSet`): the rows come from S.rooms (id, size); the window is `sliceSel.rooms` + `st.stageRooms` like the declared roomSet; "Default window" = the roomSet of the example. No adjacency check for rooms (the list says nothing of neighbours). */
  const winKind = () => (NO_MODES || !stageOn() ? null : zonePack() ? 'zones' : P.rooms && S && S.rooms ? 'rooms' : null);
  const curEx = () => { const m = st.modeId && E.modes.byId(st.modeId); return m && m.examples.find((x) => x.id === st.exampleId); };
  function winRows(kind) { return kind === 'zones' ? E.stage.zoneList(zonePack()) : S.rooms.rooms.map((r) => ({ k: r.id, raw: r.id, tiles: S.rooms.roomSizes[r.id], elev: NaN, adj: [] })); }
  function stageSetRooms(ids) { // the window = these rooms of the map, in this order; the hero starts in the first (the list of M2c calls this; tests too)
    if (!stageOn() || !S || !S.rooms) return false; const have = new Set(S.rooms.rooms.map((r) => r.id)), list = ids.filter((id, q) => have.has(id) && ids.indexOf(id) === q); if (!list.length) return false;
    sliceSel.rooms.clear(); sliceSel.whole = false; for (const id of list) sliceSel.rooms.add(id); st.stageRooms = list; st.stageIdx = 0; st.hero = null; st.focus = null; st.stageClamp = null; st.orientId = null; st.roomFit = null; st.follow = true; invalidate(true); return true;
  }
  function winSet(ks) { return winKind() === 'rooms' ? stageSetRooms(ks) : stageSetWindow(ks); }
  function winDefault() { const ex = curEx(); return winKind() === 'rooms' && ex && ex.roomSet ? ex.roomSet.slice() : [1]; }
  function stageWinDefault() { winSet(winDefault()); }
  function winToggle(k) {
    const cur = st.stageRooms.slice(), at = cur.indexOf(k), help = $('#stageWinHelp');
    if (at >= 0) { if (cur.length === 1) return; cur.splice(at, 1); } else { if (cur.length >= E.stage.WIN_MAX) { if (help) help.textContent = `a window has at most ${E.stage.WIN_MAX} ${winKind() === 'rooms' ? 'rooms' : 'zones'}: unmark one first`; return; } cur.push(k); }
    winSet(cur);
  }
  function syncWindowList() {
    const row = $('#stageWinRow'); if (!row) return; const kind = winKind(), box = $('#stageWindow'), help = $('#stageWinHelp'); row.hidden = NO_MODES || !kind;
    const key = kind ? [kind, st.pack, st.stageRooms.join()].join('|') : ''; if (box.dataset.key === key) return; box.dataset.key = key; if (!kind && E.modesTest && E.modesTest.skipWinListClear) return; /* (MUTATION skipWinListClear: the list outlives the window) */ box.textContent = ''; help.textContent = ''; if (!kind) return;
    const rows = winRows(kind);
    for (const r of rows) { const at = st.stageRooms.indexOf(r.k), d = document.createElement('div'); d.className = 'wrow' + (at >= 0 ? ' on' : ''); d.dataset.k = r.k; d.innerHTML = `<b>${at >= 0 ? at + 1 : ''}</b><span>${kind === 'rooms' ? `room ${r.raw} · ${r.tiles} tiles` : `k ${r.k} · id ${r.raw} · ${r.tiles} tiles · elev ${isFinite(r.elev) ? r.elev.toFixed(1) : '-'}`}</span>`; d.addEventListener('click', () => winToggle(r.k)); box.appendChild(d); }
    const bad = kind === 'zones' ? E.stage.windowCheck(st.stageRooms, rows) : [];
    help.textContent = bad.length ? bad.map(([a, b]) => `zones ${a} and ${b} are not neighbours: no walking path between them; Next room jumps`).join('; ') : st.stageRooms.length >= E.stage.WIN_MAX ? `limit of ${E.stage.WIN_MAX} ${kind === 'rooms' ? 'rooms' : 'zones'} reached` : '';
  }
  function planeKey() { if (!planesOn() && !vertOn() && !legoOn() && !frameNbOn() && !platDebugOn() && !onlyFrontOn()) return ''; const r = orientRoom(); return r ? `${planesOn() ? 'p' : 'n'}|${r.id}|${baseYaw()}|${st.stage.tilesPerH}|${st.stage.exag}${st.stage.planesAvoidPath ? '|avoidPath' : ''}${vertOn() ? '|vert' : ''}${frameNbOn() ? '|frameNb' : ''}${platDebugOn() ? '|plat' : ''}${onlyFrontOn() ? '|front' : ''}${legoOn() ? '|lego:' + legoMode() + ':' + (st.stage.cakeLego || 'rest') : ''}` : ''; } // PR verticality: the key also carries the verticality switch (a room cut rebuilds S); planes only: the key text changed by the 'p|' prefix, which only matters for the comparison between two builds of the same session
  function orientRoom() { const T = orientTable(); if (!T) return null; let id = 0; if (st.hero) { const i = E.stage.cellOf(S, st.hero.x - S.ox, st.hero.y - S.oy); id = i >= 0 ? E.stage.zoneMap(S)[i] : 0; } if (id && T.byId.has(id)) st.orientId = id; else if (!st.orientId || !T.byId.has(st.orientId)) st.orientId = st.stageRooms[st.stageIdx]; return T.byId.get(st.orientId) || T.rooms[0] || null; }
  /* the ROOM FRAMING: the Cam 6 pitch and FOV, the camera centred on the room's box at its mean height, the zoom (px per tile) the largest at which the 8 corners of the room's box (at its lowest and highest tile) fit the panel with a margin; cached per room / yaw / panel */
  const FRAME_MARGIN = 0.94;
  function roomFit(r) {
    const [w, h] = stageDims(); if (!r || !(w > 0 && h > 0 && st.fitSc > 0)) return null;
    const key = [r.id, baseYaw(), st.yawOff, st.pitchOff, st.stage.tilesPerH, st.stage.vScale, w, h, st.fitSc.toFixed(4), st.preset, lamOn() ? (st.stage.lamOffset ? 'lam' + st.stage.lamOffset : 'lam') : ''].join('|'); if (st.roomFit && st.roomFit.key === key) return st.roomFit;
    const p = PRESETS.find((x) => x.id === st.preset), b = r.bbox, cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2, hm = (r.hMin + r.hMax) / 2, pts = [];
    for (const x of [b[0], b[2]]) for (const y of [b[1], b[3]]) for (const z of [r.hMin, r.hMax]) pts.push([x, y, z]);
    let sc = 0.5 * h / Math.max(8, Math.hypot(b[2] - b[0], b[3] - b[1]));
    for (let it = 0; it < 10; it++) {
      const v = { kind: p.kind, yaw: baseYaw() + st.yawOff, pitch: Math.max(15, Math.min(89, p.pitch + st.pitchOff)), zoom: sc / st.fitSc, panX: 0, panY: 0, fitSc: st.fitSc, persH: st.persH, focus: [cx, cy, hm], vScale: st.stage.vScale !== 1 ? st.stage.vScale : undefined, zScale: p.zScale, proj: lamOn() ? E.s3.lamCam : undefined, lam: lamOn() ? lamOfRoom(r) : undefined /* T_lambda: the same projection and lambda view() puts */ }, cam = E.makeCam(S, P, v, w, h); let mdx = 1e-6, mdy = 1e-6;
      for (const q of pts) { const c = cam.p(q[0], q[1], q[2]); mdx = Math.max(mdx, Math.abs(c[0] - w / 2)); mdy = Math.max(mdy, Math.abs(c[1] - h / 2)); }
      const f = Math.min((w / 2 * FRAME_MARGIN) / mdx, (h / 2 * FRAME_MARGIN) / mdy); sc *= f; if (Math.abs(f - 1) < 0.004) break;
    }
    return (st.roomFit = { key, sc, focus: [cx, cy, hm], room: r.id });
  }
  const stageDims = () => { const f = $('#stage').children[0], cv = f && f.querySelector('canvas'); return cv ? [cv.clientWidth, st.persH || cv.clientHeight] : [0, 0]; };
  function heroWin() { return { x: st.hero.x - S.ox, y: st.hero.y - S.oy }; } // the hero in window coordinates
  function heroFeet() { const w = heroWin(), i = E.stage.cellOf(S, w.x, w.y); return i < 0 ? S.levelH[0] : E.stage.feetH(S, i); }
  /* the camera target: the hero centre (feet + 0.5 H), clamped at the rooms box sideways and on the near side; frozen at the last target while the tracking is suspended. Stored in MAP coordinates. */
  function stageFocus(v) {
    const sg = E.stage, tp = st.stage.tilesPerH, hc = heroFeet() + (E.stageTest && E.stageTest.pivotGround ? 0 : 0.5 * tp); // (MUTATION pivotGround: the pivot on the ground instead of the hero centre)
    if (!st.follow && st.focus) return [st.focus[0] - S.ox, st.focus[1] - S.oy, st.focus[2]];
    if (frameRoom()) { const rf = roomFit(orientRoom()); if (rf) { st.stageClamp = null; st.focus = [rf.focus[0] + S.ox, rf.focus[1] + S.oy, rf.focus[2]]; return rf.focus; } } // C1: the room framing: the room's box centre, no hero clamp
    const [w, h] = stageDims(), hw = heroWin(), box = S.sliceBox || { x0: 0, y0: 0, x1: S.W, y1: S.H };
    const mg = camSpaceOn() ? camMargins() : undefined; st.camSpaceNow = mg ? mg.name : null;
    const c = w > 0 && h > 0 && !(maqLamOn() && st.stage.maqClamp !== 'on') /* the maqueta example: no camera limit unless its checkbox is ON, the pivot is the hero */ ? sg.clamp(hw.x, hw.y, box, v.yaw, v.pitch, sg.dist(heroFracEff(), tp), w, h, v.zScale, mg) : { x: hw.x, y: hw.y, clamped: false };
    st.stageClamp = c.clamped ? c : null; st.focus = [c.x + S.ox, c.y + S.oy, hc]; return [c.x, c.y, hc];
  }
  /* M4c-1b: the pan that puts the hero's feet at st.stage.heroScreen = [fx, fy] of the panel (E.stage.screenPan, closed form), from the camera target v.focus (which may be clamped: the pivot it needs is expressed from that target). null when the panel has no size yet. */
  function heroScreenPan(v) {
    const [w, h] = stageDims(), hs = st.stage.heroScreen, sc = st.fitSc * v.zoom; if (!(w > 0 && h > 0 && sc > 0) || !hs) return null;
    const D = ((st.persH || h) * vistaPersK() / 2) / E.stage.TAN / sc, hw = heroWin(), feet = heroFeet(), q = E.stage.screenPan((hs[0] - 0.5) * w, (hs[1] - 0.5) * h, { sc, D, pitch: v.pitch, feet, hF: v.focus[2], vScale: v.vScale });
    const zS = v.zScale === undefined ? 1 : v.zScale; // Cam 8: the hero's offset from the target along the view axis is scaled before it enters the view-space pan
    const ya = v.yaw * Math.PI / 180, cy = Math.cos(ya), sy = Math.sin(ya), sp = Math.sin(v.pitch * Math.PI / 180), dx = hw.x - v.focus[0], dy = hw.y - v.focus[1]; // the hero from the target, in (right, toward the camera)
    return [q[0] - (cy * dx - sy * dy) * sc, q[1] - (sy * dx + cy * dy) * zS * sc * sp];
  }
  function setHero(x, y) { st.hero = { x, y }; invalidate(false); }
  function s5Slen0() { return window.EVO_NO_PLATES ? 0.5 : 0.75; }   // STAGE 5 (V13): the default stair length: 0.75 with the stairs fitted to their levels (the test-only flag EVO_NO_PLATES keeps the V11 0.5)
  function s5Cv0() { return window.EVO_NO_CONV ? 'c' : 'fondo'; }   // STAGE 5 (V14 X3): the conversion the page opens with: `fondo` (cavalier 71, back plane true); the test-only flag EVO_NO_CONV starts the row `c` (Stage 5 of V1-V13), which is not reachable from the page
  function s5Pl0() { return !window.EVO_NO_PLATES; }   // STAGE 5 (V13): the default of the plates and the fitted stairs (ON; OFF under the test-only flag, which starts the page at the V11 look)
  function s5mSync() { const r = $('#s5DepthRoom'), k = $('#s5DepthK'); if (r && r.querySelector('option[value="' + st.s5m.room + '"]')) r.value = String(st.s5m.room); if (k) k.value = String(st.s5m.K); s5SyncSlider('s5DepthG', st.s5m.g); }   // P5: the depth window of the maqueta (room, K, height gain) follows the state (example entry)
  function s5SyncSlider(id, v) { const i = $('#s-' + id), o = $('#o-' + id); if (i) i.value = v; if (o) o.textContent = v; }   // STAGE 5 (V7.4): the control and its readout follow the state (mode entry, applyViewerBlock)
  function stageBeforeDraw() { // in draw(), after the fit: the hero exists, the tracking sets the zoom, O.hero is what the renderer draws
    O.hero = null; O.objects = null; O.frame = null; O.platDebug = false; if (!stageOn()) return;
    if (!st.hero) { const c = E.stage.roomCentre(S, st.stageRooms[st.stageIdx]); if (c) st.hero = { x: S.ox + c.x, y: S.oy + c.y }; }
    if (!st.hero) return;
    const sg = E.stage, tp = st.stage.tilesPerH, [, h] = stageDims();
    if (st.follow && st.fitSc > 0 && h > 0 && !v2On()) { const rf = frameRoom() ? roomFit(orientRoom()) : null; if (rf) st.zoom = st.trackZoom = rf.sc / st.fitSc; else st.zoom = st.trackZoom = sg.scale(h, E.stageTest && E.stageTest.noHeroFrac ? sg.DEF.heroFrac : heroFracEff() * dollyFactor() /* MUTATION noHeroFrac: the distance not coupled to heroFrac; P8: x the dolly by progress (1 when off) */, tp) / st.fitSc; st.panX = st.panY = 0; } // the tracking owns the zoom and the pan (a manual one suspends it)
    const w = heroWin(); O.hero = { x: w.x, y: w.y, feet: heroFeet(), hTiles: tp, wTiles: sg.HERO_W * tp };
    if (objectsOn() && st.stage.ribbonList && st.stage.ribbonList.length) O.frame = { list: st.stage.ribbonList, tilesPerH: tp }; if (platDebugOn() && S && S.platDebug) { O.platDebug = true; if (!O.frame) O.frame = { list: [], tilesPerH: tp }; } // M4c-1: the declared ribbon (src/frame.js), with the objects switch
    { const pl = propsList(); if (objectsOn() || pl.length) O.objects = { list: (objectsOn() ? st.stage.objectList : []).concat(pl), tilesPerH: tp, yaw: baseYaw(), exag: st.stage.exag }; } // S4a: the declared billboards (map coordinates); drawn in ONE depth order with the hero
  }
  function stageSuspend() { if (!st.follow) return; if (!st.focus && S && st.hero) stageFocus(view()); if (st.stage.heroScreen && S && st.hero) { const v0 = view(); st.panX = v0.panX; st.panY = v0.panY; } /* M4c-1b: the manual camera starts from the framing on screen (no jump back to the centred hero) */ st.follow = false; syncStageUI(); } // the camera stays where it is: the frozen focus plus the manual deltas
  function xfReset() { // the coordinate transform T ends with the window session on EVERY exit (state of the stage, not of P)
    st.stage.xf = 'off'; st.stage.xfP = 1; st.stage.xfTiltAuto = 'on'; st.stage.xfTilt = 25; st.stage.xfByRoom = undefined; st.stage.xfManual = false; st.stage.xfBase = 'identity';
    const x1 = $('#t-stageXf'), x2 = $('#stageXfP'), x3 = $('#t-stageXfTiltAuto'), x4 = $('#stageXfTilt'); if (x1) x1.checked = false; if (x2) { x2.value = '1'; const o = $('#o-stageXfP'); if (o) o.textContent = '1'; } if (x3) x3.checked = true; if (x4) { x4.value = '25'; const o = $('#o-stageXfTilt'); if (o) o.textContent = '25'; }
  }
  function syncStageUI() { v2Sync(); { const c7y = $('#stageCam7Depth'); if (c7y) c7y.value = String(st.stage.cam7Depth); } { const dlx = $('#t-stageDolly'), dgx = $('#stageDollyGain'); if (dlx) dlx.checked = st.stage.dolly === 'on'; if (dgx) dgx.value = String(st.stage.dollyGain); } const sb = $('#stageBorder'); if (sb && !(E.modesTest && E.modesTest.skipBorderSelectSync)) sb.value = st.stage.border || 'off'; /* S2 follow-up: dac_stage pressed again from inside the window goes through applyScenario (no winExit) and resets st.stage.border: the select must follow (MUTATION skipBorderSelectSync) */ const so = $('#t-stageObjects'); if (so) so.checked = st.stage.objects === 'on'; /* S4a */ const sor = $('#t-stageOrient'); if (sor) sor.checked = st.stage.orient === 'on'; const spl = $('#t-stagePlanes'); if (spl) spl.checked = st.stage.planes === 'on'; const spr = $('#t-stageProps'); if (spr) spr.checked = st.stage.props === 'on'; const sfr = $('#stageFrame'); if (sfr) sfr.value = st.stage.frame || 'hero'; /* C1 */ const sv = $('#t-stageVolumes'); if (sv) sv.checked = st.stage.volumes === 'on'; /* S4b */ const t = $('#t-stageFollow'); if (t) t.checked = st.follow; const tu = $('#t-stageUnits'); if (tu) tu.checked = st.stageUnits; for (const k of ['tilesPerH', 'heroFrac', 'vScale', 'exag']) { const i = $('#s-' + k), o = $('#o-' + k); const vk = k === 'heroFrac' ? heroFracEff() : st.stage[k]; if (i) i.value = vk; if (o) o.textContent = vk; } { const sla = $('#t-stageLam'); if (sla) sla.checked = st.stage.lam === 'on'; } { const slo = $('#stageLamOffset'); if (slo) { slo.value = String(st.stage.lamOffset || 0); const o = $('#o-stageLamOffset'); if (o) o.textContent = String(st.stage.lamOffset || 0); } } { const smc = $('#t-maqLamClamp'); if (smc) smc.checked = st.stage.maqClamp === 'on'; } { const smt = $('#t-maqTypeTint'); if (smt) smt.checked = st.stage.maqTypeTint !== 'off'; } { const smr = $('#t-maqRails'); if (smr) smr.checked = st.stage.maqRails !== 'off'; } { const slw = $('#t-maqLowWalls'); if (slw) slw.checked = st.stage.maqLowWalls !== 'off'; } { const slh = $('#maqLowWallH'); if (slh) { slh.value = String(maqLowH()); const o = $('#o-maqLowWallH'); if (o) o.textContent = String(maqLowH()); } } { const slx = $('#maqLowWallW'); if (slx) { slx.value = String(st.stage.maqLowWallW); const o = $('#o-maqLowWallW'); if (o) o.textContent = String(st.stage.maqLowWallW); } } { const bx = $('#t-stageBend'); if (bx) bx.checked = st.stage.bend === 'on'; } { const bc = $('#stageBendC'); if (bc) { bc.value = String(st.stage.bendC); const o = $('#o-stageBendC'); if (o) o.textContent = String(st.stage.bendC); } } { const b0 = $('#stageBendD0'); if (b0) { b0.value = String(st.stage.bendD0); const o = $('#o-stageBendD0'); if (o) o.textContent = String(st.stage.bendD0); } } { const q1 = $('#t-stageXf'), q2 = $('#stageXfP'), q3 = $('#t-stageXfTiltAuto'), q4 = $('#stageXfTilt'); if (q1) q1.checked = st.stage.xf === 'on'; if (q2) { q2.value = String(st.stage.xfP); const o = $('#o-stageXfP'); if (o) o.textContent = String(st.stage.xfP); } if (q3) q3.checked = st.stage.xfTiltAuto === 'on'; if (q4) { q4.value = String(st.stage.xfTilt); const o = $('#o-stageXfTilt'); if (o) o.textContent = String(st.stage.xfTilt); } } }
  function stageJump(d) { // the previous / next room of the window list: the hero goes to its centre and the camera follows again
    if (!S || !stageOn()) return; const n = st.stageRooms.length; st.stageIdx = (st.stageIdx + d + n) % n;
    const c = E.stage.roomCentre(S, st.stageRooms[st.stageIdx]); if (!c) return; st.follow = true; st.panX = st.panY = st.yawOff = st.pitchOff = 0; syncStageUI(); setHero(S.ox + c.x, S.oy + c.y);
  }
  function clickHero(e) { // a click on a walkable cap places the hero (the visible tile, the same pick render as the stake)
    if (!S || !stageOn()) return; const f = $('#stage').children[0], cv = f.querySelector('canvas'), r = cv.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return;
    const put = (hit) => { if (hit && hit.tile >= 0 && E.stage.walkable(S, hit.tile)) setHero(S.ox + (hit.tile % S.W) + 0.5, S.oy + ((hit.tile / S.W) | 0) + 0.5); };
    if (O.sliced) { st.pickJob = E.pickTileSliced(S, P, st.tech, view(), cv.clientWidth, cv.clientHeight, e.clientX - r.left, e.clientY - r.top, put); return; }
    put(E.pickTile(S, P, st.tech, view(), cv.clientWidth, cv.clientHeight, e.clientX - r.left, e.clientY - r.top));
  }
  function stageKey(e) {
    if (!stageOn() || !S || !st.hero || e.ctrlKey || e.metaKey || e.altKey) return; const t = e.target && e.target.tagName; if (/^(INPUT|SELECT|TEXTAREA)$/.test(t) && !(t === 'INPUT' && e.target.type === 'checkbox')) return;
    const dir = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' }[e.key]; if (!dir) return; e.preventDefault();
    if (v2On()) { if (e.shiftKey && v2Ref) v2KeyFine(dir); else v2Key(dir); return; }
    const n = E.stage.move(S, heroWin(), dir, view().yaw, st.stage.tilesPerH); if (n) setHero(S.ox + n.x, S.oy + n.y);
  }
  const scene25Cache = new WeakMap(); // STAGE 5 (mode 7), V1: the 2.5D scene of a room is built once per shape (src/s5/scene.js reads the shape and writes nothing into it)
  /* V21 (Stage 5, V19 PR 2): the technique buttons choose the MODEL of Cam 9. Box = the scene of before (k 1, byte for byte); A / B / C = the shape refined k = 2 by E.s5.model.refine (rigid 'walk'), the route refined with it, `opts.k` 2 and `opts.ringTech` (README 1.22 / 1.23; the same build as tools/s5_v19b_measure.js). The refined shape is cached per (shape, technique, route, the parameters of the contour). */
  const s5Tech = () => (st.modeId === 'stage5' && (st.tech === 'A' || st.tech === 'B' || st.tech === 'C') && !!E.s5 && !!E.s5.model ? st.tech : (st.modeId === 'stage5' && E.s5TechTest && E.s5TechTest.boxK2 && !!E.s5 && !!E.s5.model ? 'box2' : 'box'));   // 'box2' (tests only, `E.s5TechTest = { boxK2: true }`): Box on the refined k 2 shape, the reference the technique deltas of README 1.23 are measured against
  const s5Refined = new WeakMap();
  function s5RefineGet(tech, rt) {
    let m = s5Refined.get(S); if (!m) s5Refined.set(S, m = new Map());
    const key = tech + ':' + (rt ? rt.length + ':' + rt[0] + ':' + rt[rt.length - 1] : '') + ':' + P.smooth + ':' + P.radius + ':' + P.anchor + ':' + E.curves.key(P);
    if (!m.has(key)) m.set(key, E.s5.model.refine(S, P, tech === 'box2' ? 'box' : tech, 2, { rigid: 'walk', route: rt || undefined }));
    return m.get(key);
  }
  function scene25Key(room, rt) { return (Array.isArray(room) ? 'u' + room.join('_') : room) + ':' + P.terH + ':' + (rt ? rt.length + ':' + rt[0] + ':' + rt[rt.length - 1] : '') + (st.s5r.on ? ':relief' + (st.s5r.treads ? ':tr' + st.s5r.treadsN : '') + (st.s5r.rails ? ':rl' + st.s5r.railW : '') : '') + (st.s5t.on ? ':talud' + st.s5t.pillar + (st.s5t.overlap ? ':ov' : '') + ':w' + st.s5t.wall + (st.s5t.sub ? ':sub' + st.s5t.subK : '') : '') + ':sl' + st.s5r.stairLen + (st.s5p.on ? ':pr' + st.s5p.gap : '') + (st.s5c.on ? ':rt' + st.s5c.k : '') + (st.s5pl.on ? ':pl' + st.s5pl.rim + '_' + st.s5pl.tone + '_' + st.s5pl.shadow : '') + (st.s5sf.on ? ':sf' : '') + (st.s5dh.on ? ':dh' + P.subH + (st.s5k.exag !== 1 ? ':ex' + st.s5k.exag : '') : '') + (st.s5x.conv !== 'c' ? ':cv' + st.s5x.conv : '') + (O.dress && st.s5x.conv !== 'c' ? ':dress' : '') + (s5Tech() !== 'box' ? ':tech' + s5Tech() + ':' + P.smooth + ':' + P.radius + ':' + P.anchor + ':' + E.curves.key(P) : ''); }
  function s5SceneWait(room) { // V21: a technique other than Box refines the shape first (0.4-1 s the first time): the panel says so, then the build runs on the next frame
    if (!S || !room || s5Tech() === 'box') return false; const m = scene25Cache.get(S), key = scene25Key(room, s5RouteTiles()); if (m && m.has(key)) return false;
    if (st.s5Wait === key) return false; st.s5Wait = key; setTimeout(() => { if (st.s5Wait === key) invalidate(false); }, 30); return true;
  }
  function scene25Get(room) { // the 2.5D scene of a room of this shape (built once per shape, room, terH, route and technique; { error } when it cannot be built)
    if (!S || !room || !E.s5 || !E.s5.scene) return null; let m = scene25Cache.get(S); if (!m) scene25Cache.set(S, m = new Map());
    const rt = s5RouteTiles(), key = scene25Key(room, rt);   // (a Box key is the key of before V21 byte for byte)
    if (!m.has(key)) { let r; try { { const bo = rt ? { terH: P.terH, route: rt } : { terH: P.terH }; bo.stairLen = st.s5r.stairLen; if (st.s5x.conv !== 'c') bo.conv = st.s5x.conv; if (O.dress && st.s5x.conv !== 'c') bo.dress = true; /* V16 C: the wall dressing (strata, lip, foot, base rocks) of the shared switch, in the rows fondo / piso */ /* V14 X3: the coordinate conversion (src/s5/xform.js); c = the scene of today */ if (st.s5p.on) { bo.pillarRule = true; bo.pillarGap = st.s5p.gap; } if (st.s5pl.on) bo.plates = { RIM: st.s5pl.rim, TONE: st.s5pl.tone, SHADOW_K: st.s5pl.shadow }; if (st.s5sf.on) bo.stairFit = true; if (st.s5dh.on) { bo.direct = true; bo.subH = P.subH; if (st.s5k.exag !== 1) bo.exag = st.s5k.exag; }   /* V13: layers, fitted stairs, direct height */ if (st.s5c.on) { bo.roomTint = true; bo.roomTintK = st.s5c.k; } if (st.s5r.on) { bo.relief = true; if (st.s5r.treads) { bo.treads = true; bo.treadsN = st.s5r.treadsN; } if (st.s5r.rails) { bo.rails = true; bo.railW = st.s5r.railW; } } if (st.s5t.on) { bo.talud = true; bo.taludPillar = st.s5t.pillar; bo.taludWall = st.s5t.wall; if (st.s5t.overlap) bo.taludOverlap = true; if (st.s5t.sub && !st.s5pl.on) { bo.taludSub = true; bo.taludSubK = st.s5t.subK; }   /* V13: the plates REPLACE the lean of the floor steps */ } if (s5Tech() !== 'box') { const tech = s5Tech(), SS = s5RefineGet(tech, rt); bo.k = 2; bo.ringTech = true; if (rt) bo.route = E.s5.model.refineRoute(rt, S.W, 2); r = E.s5.scene.build(SS, room, bo); } else r = E.s5.scene.build(S, room, bo); } /* V6: relief = one slope per stair, a tone step and a Z gain per terrace (opt-in of the module, ON in the page) */ } catch (err) { r = { error: err.message }; } m.set(key, r); }
    return m.get(key);
  }
  function s5RouteTiles() { // V4: the route of the incursion in the order the scene wants (the stake first, the last objective = the goal), tile indices of the shape; null without stake, objective or route
    const oi = O.incursion, ob = oi && oi.objectives && oi.objectives.length ? oi.objectives[oi.objectives.length - 1] : null;
    return ob && ob.route && ob.route.length ? ob.route.slice().reverse() : null;
  }
  const s5FlowCache = new WeakMap(); // V9: the flow analysis of the route is built once per shape and route (src/s5/flow.js reads the shape, writes nothing into it)
  function s5FlowGet() { // roles, entrances, convergence and doors of the incursion's route; null without a route or a rooms layer. It does not depend on the switch (the switch only decides what is shown)
    if (!S || !S.rooms || !E.s5 || !E.s5.flow || st.modeId !== 'stage5') return null; const rt = s5RouteTiles(); if (!rt) return null;
    let m = s5FlowCache.get(S); if (!m) s5FlowCache.set(S, m = new Map()); const key = rt.join(',');
    if (!m.has(key)) { let r = null; try { r = E.s5.flow.analyse(S, rt, { nb: E.s3.walkGraph(S, P) }); } catch (err) { r = null; } m.set(key, r); }
    return m.get(key);
  }
  const s5FlowOn = () => !NO_MODES && st.modeId === 'stage5' && st.s5f.on && !!S && !!E.s5 && !!E.s5.flow;
  function s5DoorLegend(n) { // the colours of the door marks, in the caption of Cam 9 (the colours live in E.s5.paint.DOORS)
    if (!n) return ''; const C = E.s5.paint.DOORS.COL, dot = (k, ch, txt) => `<i style="color:rgb(${C[k].join(',')});font-style:normal">${ch}</i> ${txt}`;
    return ' · doors: ' + [dot('ahead', '●', 'detour ahead'), dot('behind', '●', 'behind'), dot('dead', '●', 'dead end'), dot('alt', '○', 'another door')].join(' ');
  }
  function s5HeroCell(sc) { // V4: the hero's tile as a cell of the scene (turned 180 deg), or null when it is not on a walkable cell of it
    if (!st.hero || !S) return null; const x = Math.floor(st.hero.x) - S.ox, y = Math.floor(st.hero.y) - S.oy; if (x < 0 || y < 0 || x >= S.W || y >= S.H) return null;
    const [cx, cy] = sc.toC(x, y); return cx >= 0 && cy >= 0 && cx < sc.Wc && cy < sc.Hc && sc.walk[cy * sc.Wc + cx] ? [cx, cy] : null;
  }
  function s5Go(k) { // V4: the chain strip: the hero goes to room k of the window (the first tile of the route in it, else its centre) and the camera follows again
    if (!S || st.modeId !== 'stage5' || !(k >= 0 && k < st.stageRooms.length)) return; st.stageIdx = k; const id = st.stageRooms[k], un = s5UnionOn(), sc = un ? null : scene25Get(id); let at = null;
    if (un) { const rt = s5RouteTiles(), t = rt ? rt.find((q) => S.roomMap[q] === id) : undefined; if (t !== undefined) at = { x: S.ox + (t % S.W) + 0.5, y: S.oy + ((t / S.W) | 0) + 0.5 }; } // V8: in the union the route is one stretch: the first tile of the room is read from the route
    if (sc && !sc.error && sc.routeStretch && sc.routeStretch.seg.length) { const m = sc.toMap(sc.routeStretch.seg[0][0], sc.routeStretch.seg[0][1]); at = { x: S.ox + m[0] + 0.5, y: S.oy + m[1] + 0.5 }; }
    if (!at) { const c = E.stage.roomCentre(S, id); if (c) at = { x: S.ox + c.x, y: S.oy + c.y }; }
    if (!at) return; st.follow = true; st.panX = st.panY = st.yawOff = st.pitchOff = 0; if (st.s5v) st.s5v.moved = false; /* V8: the chip is like Previous / Next: the view follows the hero again after a drag */ syncStageUI(); setHero(at.x, at.y);
  }
  function clickS5(e) { // V4: a click in Cam 9 is resolved on the SCENE: the tile that owns the pixel in the painter's id buffer (the depth pass moves the pixels, so the parallax of the pose is undone first); a mark mode places the mark there, else the hero goes there
    const g = st.s5geo, f = $('#stage').children[0]; if (!g || !S || !f) return; const r = f.querySelector('canvas').getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
    if (px < 0 || py < 0 || px > r.width || py > r.height) return;
    const qx = g.org[0] + (px - g.x) / g.s, qy = g.org[1] + (py - g.y) / g.s; let bx = qx, by = qy; if (g.shift) for (let k = 0; k < 3; k++) { const d = g.shift(bx, by); bx = qx - d[0]; by = qy - d[1]; }
    const hit = E.s5.paint.tileAt(g.sc, bx, by); if (!hit) { if (inc.mode) $('#incInfo').innerHTML = 'Nothing under the cursor.'; return; }
    const m = g.sc.toMap(hit[0], hit[1]), x = m[0], y = m[1]; if (x < 0 || y < 0 || x >= S.W || y >= S.H) return; const tile = y * S.W + x;
    if (inc.mode) { placeMark(tile); return; }
    if (g.sc.walk[hit[1] * g.sc.Wc + hit[0]] && E.stage.walkable(S, tile)) setHero(S.ox + x + 0.5, S.oy + y + 0.5);
  }
  function s5ChainRefresh() { // V4 (mode 7, every camera): the chain strip, one chip per room of the window with the numbers of its 2.5D scene; the hero's room is lit; a click sends the hero there
    const el = $('#s5chain'); if (!el) return; const on = !NO_MODES && st.modeId === 'stage5' && !!S && !!E.s5 && !!E.s5.scene && st.stageRooms.length > 0; el.hidden = !on;
    const fit = () => { const h = el.hidden ? 0 : el.offsetHeight; if (h !== (st.s5chainH || 0)) { st.s5chainH = h; invalidate(false); } }; // the strip is shown / hidden by the info pass, AFTER the draw: the panels change size, so they are painted again at their new size (else the bitmap stays at the old size and the browser squeezes it)
    if (!on) { if (el.dataset.key) { el.innerHTML = ''; el.dataset.key = ''; } fit(); return; }
    const here = s5Room(), at = (m) => { const i = m ? incIdx(m) : -1; return i >= 0 && S.roomMap ? S.roomMap[i] : 0; }, sr = at(inc.stake), gr = inc.objectives.length ? at(inc.objectives[inc.objectives.length - 1]) : 0;
    const U = s5UnionOn() ? scene25Get(st.stageRooms.slice()) : null, FA = s5FlowOn() ? s5FlowGet() : null; // V8: with the common plane the numbers of every chip come from the ONE scene (`perRoom`); V9: the flow of the route tags every chip
    const html = st.stageRooms.map((id, k) => { const sc = U || scene25Get(id), pr = U && !U.error && U.perRoom ? U.perRoom[id] : null, v = sc && !sc.error ? sc.visibility : null, rs = sc && !sc.error ? sc.routeStretch : null;
      const fr = FA && FA.rooms[id], t0 = (id === sr ? '<em>stake</em>' : '') + (id === gr ? '<em>goal</em>' : ''), tag = fr ? '<div class="ft">' + t0 + '<em>' + fr.role + '</em>' + (fr.step ? '<em>step ' + fr.step + '</em>' : '') + '</div>' : t0, nums = pr ? `${pr.pillars} pillars · ${(100 * pr.fullyHidden / Math.max(1, pr.tiles)).toFixed(0)} % hidden` + (pr.route ? ` · route ${pr.route}` : '') : !sc ? '' : sc.error ? sc.error : `${sc.pillars.length} pillars · ${(100 * v.fullyHidden / Math.max(1, v.tiles)).toFixed(0)} % hidden` + (rs ? ` · route ${rs.tiles}` : '');
      const fl = fr && fr.falseCount ? ` · ${fr.falseCount} false` : '', ttl = fr ? E.s5.flow.roomText(FA, id).replace(/"/g, '&quot;') + '\nClick: send the hero to room ' + id : 'Send the hero to room ' + id;
      return `<button data-k="${k}" data-room="${id}"${id === here ? ' class="on"' : ''} title="${ttl}"><b>${k + 1}</b> room ${id}${tag}<span>${nums}${fl}</span></button>`; }).join('');
    if (el.dataset.key !== html) { el.innerHTML = html; el.dataset.key = html; }
    fit();
  }
  const s5v = () => st.s5v || (st.s5v = { zoom: 1, panX: 0, panY: 0 }); // the view of Cam 9 (zoom and pan on screen, reset by a camera click and by a new example)
  const s5ViewOn = () => !NO_MODES && st.modeId === 'stage5' && st.preset === 's5' && !!S && !!E.s5 && !!E.s5.paint; // Cam 9 in mode 7: the panel shows the 2.5D scene (V2), not the terrain
  /* PROTO MAQUETA 5F (example `proto_maqueta_5f` of mode 7, src/s5/maqueta.js): the maqueta's data decoded once (async, zlib), one scene per conversion row; it is not a room of the DAC3 window */
  const maqOn = () => s5ViewOn() && !!(curEx() && curEx().maqueta) && !!E.s5.maqueta && !!window.EVO_MAQUETA_5F;
  /* `maqPack` (optional field of an example, mode 3 maqueta examples): the NAME of the window global that holds the maqueta pack; absent = EVO_MAQUETA_5F. The caches that hang from the pack are dropped when the name changes (key = the name). */
  const maqKey = () => (curEx() && curEx().maqPack) || 'EVO_MAQUETA_5F';
  const maqData = () => { const key = maqKey(); if (st.maqKey !== undefined && st.maqKey !== key) { for (const k of ['maqD', 'maqP', 'maqL', 'maqLP', 'maqLM', 'maqS', 'maqCS', 'maqDX']) st[k] = undefined; } st.maqKey = key; if (st.maqD) return st.maqD;
    if (!st.maqP) st.maqP = E.s5.maqueta.load(window[key]).then((d) => { if (st.maqKey === key) { st.maqD = d; invalidate(false); } }, (e) => { if (st.maqKey === key) { st.maqErr = String(e && e.message || e); invalidate(false); } }); return null; };
  const maqScene = (d, conv) => { st.maqS = st.maqS || {}; return st.maqS[conv] || (st.maqS[conv] = E.s5.maqueta.build(d, { conv })); };
  /* PROTO MAQUETA 5F, CONVERSION BY LAYERS (example `proto_maqueta_5f_capas`, src/s5/maqueta_capas.js): the maqueta split in five layers, each converted to the row fondo on its own and painted from the converted layers; the labels travel as a layer (data/proto_maqueta_5f_etiquetas.json) */
  const capasEx = () => !!(curEx() && curEx().capas) && !!E.s5.maqueta.capas && !!window.EVO_MAQUETA_5F_ETIQ;
  const maqLab = () => { if (st.maqL) return st.maqL; const d = maqData(); if (d && !st.maqLP) st.maqLP = E.s5.maqueta.capas.loadLabels((window[maqKey()] && window[maqKey()].etiquetas) || window.EVO_MAQUETA_5F_ETIQ, d).then((l) => { st.maqL = l; invalidate(false); }, (e) => { st.maqErr = String(e && e.message || e); invalidate(false); }); return null; };
  /* STAGE 3 · MAQUETA 5F (READING) (example `maqueta_5f_lectura` of mode 3, src/s3/maqueta.js; go stage3_maqueta_lam): the frozen data of the maqueta (decoded by the loaders above, only read) drawn through the camera of mode 3: Cam 6, or T_lambda with the checkbox "HD-2D projection" (the lambda of the room by the initial of its name).
     It is not a DAC3 room: no E.s3.shape. `S` holds the stand-in of E.s3.maqueta.stub (the shared hero / tracking / Previous-Next code reads it); the hero never walks (one walkable cell per room); the frame is drawn here and returns before the DAC3 pipeline of draw(). */
  const maqLamEx = () => !NO_MODES && st.modeId === 'stage' && !!(curEx() && (curEx().maqLam || tronoOn()));
  const maqLamOn = () => maqLamEx() && !!E.s3.maqueta && !!window[maqKey()] && !!window.EVO_MAQUETA_5F_ETIQ;
  const maqLamModel = () => { const d = maqData(), et = maqLab(); if (!d || !et) return null; if (!st.maqLM || st.maqLM.d !== d) { const model = E.s3.maqueta.prepare(d, et); st.maqLM = { d, model, S: E.s3.maqueta.stub(model) }; } return st.maqLM; };
  const maqLamRoom = () => { if (!maqLamOn() || !S || !S.maqueta || !st.hero) return null; const i = E.stage.cellOf(S, st.hero.x - S.ox, st.hero.y - S.oy), id = i >= 0 ? S.heroRoom.get(i) : undefined; return id !== undefined ? { id } : null; };
  const maqLamGo = (id) => { const k = st.stageRooms.indexOf(id); if (k >= 0) stageJump(k - st.stageIdx); };
  const vistaText = () => { if (!vistaOn()) return ''; const q = st.stage.vista, f = (x, d) => (x === undefined ? '-' : +(+x).toFixed(d)); return ` · vista (the six numbers of a shot${q.origen ? ': ' + q.origen : ''}): pitch ${f(q.pitch, 2)}\u00b0, convergence persK ${f(q.persK, 3)}, depth stretch ${f(q.zScale, 3)}, hero ${f(q.heroFrac, 4)} of the panel height, feet at (${q.heroScreen ? q.heroScreen.map((x) => f(x, 3)).join(', ') : '-'})${q.lean !== undefined ? ', vertical lean ' + f(q.lean, 2) + '\u00b0 at the edge (derived)' : ''}`; };
  function maqLamInfo() {
    const m = st.maqLM, rm = maqLamRoom(), r = rm && m ? m.model.byId.get(rm.id) : null, s = st.maqLMStats, lam = r ? (st.stage.lambdaByRoom && st.stage.lambdaByRoom[r.id] !== undefined ? st.stage.lambdaByRoom[r.id] : r.lam) : null, off = lamOn() ? st.stage.lamOffset : 0, lamTxt = r ? (off ? `${lam} + offset ${off.toFixed(2)} = ${+lamOfRoom(r).toFixed(4)}` : `${lam}`) : '';
    const pk = window[maqKey()], file = 'data/' + (pk && pk.id || 'proto_maqueta_5f') + '.json';
    if (salaOn()) { const q = window[maqKey()], dc = q && q.dac; return `<b>${curEx().label}</b> · a room built by ${tronoOn() ? 'Stage from throne_aliahan (zones, volumes, planes)' : 'DAC3'} (E.s3.shape, the window of dac_stage, no composition rule) and converted to a maqueta by src/s3/sala_dac.js: ${m ? m.model.W + ' x ' + m.model.H + ' cells' : 'decoding…'}, 1 tile = ${dc ? dc.cellsPerTile : 2} x ${dc ? dc.cellsPerTile : 2} cells, heights x ${dc ? dc.cellsPerTile : 2}, turned ${dc ? dc.turns * 90 : 0}\u00b0 (yaw ${dc ? dc.yaw : 0}, ${dc ? dc.dir : ''}) so the camera looks toward decreasing rows · only this room walks, the neighbours are drawn · projection: ${v2On() ? 'camera v2 (' + st.stage.v2Game + ')' : 'Cam 6'}${maqTexOn() ? ' · HD-2D texture ' + maqTexP() : ''}` + (s ? ` · ${s.cells} cells, ${s.polys} polygons${s.texels ? ', ' + s.texels + ' texels' : ''}, ${s.ms.toFixed(0)} ms` : ''); }
    return `<b>Maqueta 5F (reading)</b> · the ${maqKey() === 'EVO_MAQUETA_5F' ? 'frozen' : 'derived'} data of ${file} (${m ? m.model.W + ' x ' + m.model.H + ' cells, ' + m.model.pillars.length + ' pillars, ' + m.model.rooms.length + ' rooms' : 'decoding…'}) drawn through the camera of the Stage, nothing added` +
      (r ? ` · room <b>${r.name}</b> (${r.n} walkable cells, floor ${r.z}), the hero stands at its centre (${r.hero.x}, ${r.hero.y}); λ ${lamTxt} by the initial “${r.initial}”` : '') + ` · projection: ${v2On() ? 'camera v2 (follows the player' + (st.stage.v2Rise === 'on' ? ', rises with it' : ', fixed height') + ', k ' + st.stage.v2K + ')' : lamOn() ? 'HD-2D (Tλ)' : 'Cam 6'}` + xfText() + vistaText() + maqTypesText(m) + (s ? ` · ${s.cells} cells, ${s.pillars} pillars${s.rails !== undefined ? ', ' + s.rails + ' rails' : ''}${s.low ? ', ' + s.low.cells + ' low-wall cells' : ''}, ${s.polys} polygons, ${s.ms.toFixed(0)} ms` : '');
  }
  /* the pillar types and the colour legend of the maqueta (go stage3_maqueta_tipos_barandas): the counts come from the data (all the pillars), the chips are the table E.s3.maqueta.TYPE_TINT (simple = the palette's); empty with the switch OFF */
  /* LOW INTERIOR WALLS (go stage3_maqueta_muros_bajos): the height default is READ from the data (baranda_alto / unidad_H_celdas = 0.75 H), the state keeps null until the slider is moved */
  const maqLowHDefault = () => { const m = st.maqLM; return m && m.model ? m.model.railH / m.model.d.H : 0.75; };
  const maqLowH = () => (typeof st.stage.maqLowWallH === 'number' ? st.stage.maqLowWallH : maqLowHDefault());
  const maqLowOpt = () => (st.stage.maqLowWalls !== 'off' ? { h: maqLowH(), w: st.stage.maqLowWallW } : null);
  function maqTypesText(m) { if (!m) return ''; const lw = st.stage.maqLowWalls !== 'off' ? (() => { const L = E.s3.maqueta.lowWalls(m.model); return ` · low interior walls: ${L.total} cells (${L.stats.between} between rooms + ${L.stats.extra} of the H25 north wall), ${+maqLowH().toFixed(2)} H high, ${st.stage.maqLowWallW} of the width`; })() : ''; const rl = lw + (st.stage.maqRails !== 'off' ? ` · rails: ${m.model.rails.length} of the data, ${m.model.railH} cells (${+(m.model.railH / m.model.d.H).toFixed(2)} H)` : ''); if (st.stage.maqTypeTint === 'off') return rl; const Mq = E.s3.maqueta, n = { simple: 0, medio: 0, doble: 0 }; for (const q of m.model.pillars) if (n[q.tipo] !== undefined) n[q.tipo]++; const PA = E.s5.paint.PAL[5], chip = (t) => { const c = Mq.TYPE_TINT[t] ? Mq.TYPE_TINT[t].shaft : PA[1]; return `<span style="color:rgb(${c[0]},${c[1]},${c[2]})">\u25a0</span>`; }; return ` · pillars: ${Mq.TYPE_ORDER.map((t) => chip(t) + ' ' + n[t] + ' ' + t).join(' / ')}` + rl; }
  function drawMaqLam() {
    const stage = $('#stage'); stage.dataset.n = 1; if (!stage.children.length) { const f0 = document.createElement('figure'); f0.innerHTML = '<canvas></canvas><figcaption></figcaption>'; stage.appendChild(f0); }
    [...stage.children].forEach((f, i) => { f.hidden = i >= 1; });
    const f = stage.children[0], cv = f.querySelector('canvas'), cap = f.querySelector('figcaption'), pend = f.querySelector('.pending'); if (pend) pend.remove();
    const m = maqLamModel();
    if (!m) { S = null; E.s5.paint.empty(cv); cap.innerHTML = `<b>Maqueta 5F (reading)</b><span>${st.maqErr || 'decoding the data…'}</span>`; st.maqLMStats = null; info(); return; }
    { const slh = $('#maqLowWallH'); if (slh && typeof st.stage.maqLowWallH !== 'number' && slh.value !== String(maqLowHDefault())) { slh.value = String(maqLowHDefault()); const o = $('#o-maqLowWallH'); if (o) o.textContent = String(maqLowHDefault()); } }   // the default height is read from the data (baranda_alto / H)
    S = m.S; st.yawOff = 0; // the painter order is the one of the plan of the maqueta (exact at yaw 0): the orbit of the drag is not used
    const sel = $('#maqLamRoom'); if (sel && sel.dataset.key !== String(m.model.rooms.length)) { sel.dataset.key = String(m.model.rooms.length); sel.innerHTML = m.model.rooms.map((r) => `<option value="${r.id}">${r.name}</option>`).join(''); }
    st.persH = f.clientHeight; st.fitSc = E.fitScale(S, P, view(), f.clientWidth, f.clientHeight);
    stageBeforeDraw(); // the hero (the centre of the first room of the window), the tracking zoom, O.hero
    const v = view(), mx = { tint: st.stage.maqTypeTint !== 'off', rails: st.stage.maqRails !== 'off', low: maqLowOpt(), tex: maqTexOn() && !vistaOn() ? maqTexSet() : null }, tx = vistaOn() && st.stage.vista.tex && O.hero && E.s3.vista ? { cx: O.hero.x + st.stage.vista.tex.dx, cy: O.hero.y + st.stage.vista.tex.dy, r: st.stage.vista.tex.r } : null /* VISTA: the floor medallion (src/s3/vista.js), only when the example's vista carries `tex` */, r = tx ? E.s3.vista.render(cv, m.model, S, P, v, O, mx, tx) : E.s3.maqueta.render(cv, m.model, S, P, v, O, mx), rr = maqLamRoom(); if (sel && rr) sel.value = String(rr.id);
    if (v2On() && (st.stage.v2Grid === 'on' || v2Ref)) { const w2 = cv.clientWidth, h2 = cv.clientHeight, dpr2 = window.devicePixelRatio || 1, cx = cv.getContext('2d'); cx.setTransform(dpr2, 0, 0, dpr2, 0, 0); E.s3.camaraV2.drawOverlay(cx, E.makeCam(S, P, v, w2, h2), { ref: v2Ref ? { img: v2Ref.img, w: v2Ref.w, h: v2Ref.h, opacity: st.stage.v2RefOp } : null, grid: st.stage.v2Grid === 'on' }); }   // the local reference and the 1 H grid (camera v2 only), over the scene with the same camera
    st.maqLMStats = r; st.timing = { cold: !!st.cold, first: r.ms, all: r.ms, techs: ['box'] };
    cap.innerHTML = salaOn() ? `<b>${curEx().label} · ${v2On() ? 'Camera v2' : 'Cam 6'}</b><span>built by ${tronoOn() ? 'Stage from throne_aliahan' : 'DAC3 (E.s3.shape)'} · ${r.cells} cells · ${r.polys} polygons${r.texels ? ' · ' + r.texels + ' texels' : ''} · ${r.ms.toFixed(0)} ms</span>` : `<b>Maqueta 5F (reading) · ${v2On() ? 'Camera v2' : lamOn() ? 'HD-2D projection' : 'Cam 6'}</b><span>${r.cells} cells · ${r.pillars} pillars · ${r.polys} polygons${r.texels ? ' · ' + r.texels + ' texels' : ''} · ${r.ms.toFixed(0)} ms</span>`;
    info(); $('#busy').hidden = true;
  }
  const capasScene = (d, et) => { if (!st.maqCS) { const K = E.s5.maqueta.capas, S5 = K.split(d, et), C = K.convert(S5, 'fondo'); const scU = K.paint(C), F = K.fill(C, scU, { after: false }); st.maqCS = { sc: F.scene, C, scU, F, n: { fill: F.filled.length, pit: F.pit.length, voidPx: F.voided.length, piso: C.piso.length, etiquetas: C.etiquetas.length, muros: C.muros.length, rails: C.rails.length, escaleras: C.escaleras.length, pilares: C.pilares.length } }; } return st.maqCS; };
  /* P7 (the 5F maqueta, example `proto_maqueta_5f_pintura`): the painted stack and its depth layers as a layer panel (src/s5/maqueta_pintura*.js); the state lives in `st.pt` (session only, no manifest key) */
  const pinEx = () => !!(curEx() && curEx().pintura) && !!E.s5.maqueta.pintura && !!E.s5.maqueta.pintura.view;
  const ptV = () => E.s5.maqueta.pintura.view;
  const ptState = (cs) => { if (!st.pt) { st.pt = ptV().create(cs.C, cs.scU, cs.F); st.pt.listeners.push((pv) => { ptRefresh(); if (!pv.job) invalidate(false); }); } return st.pt; };
  function ptRefresh() { const pv = st.pt, V = pinEx() ? ptV() : null; const pre = $('#ptPresets'), dep = $('#ptDepth'), lay = $('#ptLayers'); if (!pre || !dep || !lay) return;
    for (const b of pre.querySelectorAll('button')) b.classList.toggle('on', !!pv && pv.preset === b.dataset.pre);
    for (const r of dep.querySelectorAll('input')) r.checked = !!pv && pv.combo === r.value; const pg = $('#ptProgress'); if (pg) pg.textContent = pv ? (pv.error ? 'error: ' + pv.error : pv.progress) : '';
    if (!pv || !V || !pv.ready) { if (lay.dataset.sig) { lay.innerHTML = ''; lay.dataset.sig = ''; } return; }
    const list = V.order(pv), sig = list.length + '|' + (pv.plano ? 'plano' : '') + '|' + (V.wanted(pv) || '') + '|' + (list[list.length - 1] || {}).id; if (lay.dataset.sig === sig) return; lay.dataset.sig = sig;
    const row = (L) => { const o = pv.opts[L.id] || { visible: true, opacidad: 100 }; return `<div class="ptr" data-id="${L.id}"><input type="checkbox" data-eye="${L.id}"${o.visible ? ' checked' : ''} title="visible"><span class="n" title="${L.nombre}">${L.nombre}</span><i title="blend mode (read only)">${L.modo}</i><input type="range" min="0" max="100" step="1" value="${o.opacidad}" data-op="${L.id}" title="opacity 0-100"><output>${o.opacidad}</output><button data-solo="${L.id}" title="show only this layer">solo</button></div>`; };
    const folders = {}, order = []; for (const L of list) { const g = L.grupo; if (!folders[g]) { folders[g] = []; order.push(g); } folders[g].push(L); }
    st.ptOpen = st.ptOpen || {}; lay.innerHTML = order.reverse().map((g) => `<details data-g="${g}"${st.ptOpen[g] ? ' open' : ''}><summary><input type="checkbox" data-grp="${g}" checked title="eye of the folder"> ${g} (${folders[g].length})</summary>${folders[g].slice().reverse().map(row).join('')}</details>`).join(''); }
  const ptWire = () => { const pre = $('#ptPresets'), dep = $('#ptDepth'), lay = $('#ptLayers'); if (!pre || pre.dataset.wired) return; pre.dataset.wired = '1'; const V = () => ptV();
    pre.addEventListener('click', (ev) => { const b = ev.target.closest('button'); if (b && st.pt) V().setPreset(st.pt, b.dataset.pre); else if (b) { st.ptWant = b.dataset.pre; invalidate(false); } });
    dep.addEventListener('change', (ev) => { const r = ev.target.closest('input'); if (r && st.pt) V().setCombo(st.pt, r.value); });
    lay.addEventListener('input', (ev) => { const t = ev.target, pv = st.pt; if (!pv) return; const o = (id) => pv.opts[id] || (pv.opts[id] = { visible: true, opacidad: 100 });
      if (t.dataset.eye) { o(t.dataset.eye).visible = t.checked; invalidate(false); } else if (t.dataset.op) { o(t.dataset.op).opacidad = +t.value; t.nextElementSibling.textContent = t.value; invalidate(false); }
      else if (t.dataset.grp) { const d = t.closest('details'); for (const c of d.querySelectorAll('[data-eye]')) { c.checked = t.checked; o(c.dataset.eye).visible = t.checked; } invalidate(false); } });
    lay.addEventListener('click', (ev) => { const b = ev.target.closest('button[data-solo]'); if (b && st.pt) { ptV().setSolo(st.pt, b.dataset.solo); } });
    lay.addEventListener('toggle', (ev) => { const d = ev.target; if (d.dataset && d.dataset.g) { st.ptOpen = st.ptOpen || {}; st.ptOpen[d.dataset.g] = d.open; } }, true); };
  /* P5 (the 5F maqueta, example "capas"): the depth pass A1 over the WINDOW of a room of the frame (src/s5/maqueta_depth.js builds the A1 input, E.s5.depthview runs it in time slices). The pose is the pointer's; until it is ready the flat window is shown (the same pixels, no effect).
     Returns true when it painted the panel. K, the room and the height gain are session state (st.s5m), no manifest key; Off (the Depth pass switch) never gets here: the frame of today, pixel for pixel. */
  const maqDepthPaint = (cv, cap, d, et) => {
    const MDp = E.s5.maqueta.depthin, cs = capasScene(d, et); if (!st.maqDX) st.maqDX = MDp.create(d, et, cs.C, cs.scU, cs.sc); const dx = st.maqDX, sel = $('#s5DepthRoom');
    if (sel && !sel.options.length) { for (const b of dx.rooms) { const o = document.createElement('option'); o.value = String(b.room); o.textContent = b.room + ' \u00b7 ' + (et.name[b.room] || 'room ' + b.room); sel.appendChild(o); } }
    if (!dx.byRoom.has(st.s5m.room)) st.s5m.room = dx.rooms[0].room; s5mSync();
    const m = st.s5m, room = m.room, [tx, ty] = st.s5d.pose, ctl = s5ctl(), key = room + '|' + m.K + '|' + m.g;
    const still = !!st.s5d.still, fr = ctl.request(null, null, tx, ty, st.s5d.light, null, { nearest: st.s5r.on, edgeK: st.s5d.edge, ...(still ? { still: true, proj: { k: st.s5d.projK, mode: st.s5d.projMode, reach: st.s5d.projReach } } : null), maq: { key, K: m.K, input: () => MDp.input(dx, room, { gain: m.g }), sc: dx.scF, flat: dx.flatF, prep: (sf, rm) => MDp.projSrc(dx, room, rm.inp, sf) } }), sts = ctl.status(), rm = ctl.room(), img = fr || (rm._flatCrop || (rm._flatCrop = MDp.flatCrop(rm.inp)));
    const r = MDp.render(cv, img, s5v(), O); st.s5Stats = { maqueta: true, capas: true, depth: !!fr, depthRoom: room, K: m.K, gain: m.g, edge: st.s5d.edge, still, touchedPct: fr && still ? fr.touchedPct : null, pose: [tx, ty], shown: fr ? fr.pose : null, exact: sts.exact, ms: fr ? fr.ms : null, w: r.w, h: r.h, scale: r.scale, busy: sts.busy, Zh: rm.Zh, Kc: rm.Kc, keys: rm.keys.slice() };
    cap.innerHTML = `<b>Proto maqueta 5F \u00b7 capas (fondo) + depth pass \u00b7 room ${room}</b><span>K ${m.K} \u00b7 height gain ${m.g} \u00b7 edge lines ${st.s5d.edge}${still ? ' \u00b7 floor still (halo tints the fill' + (fr && fr.touchedPct !== undefined ? ', ' + fr.touchedPct.toFixed(1) + ' % of the window leaned' : '') + ')' : ' \u00b7 pose (' + tx + ', ' + ty + ')'}${fr ? (still ? '' : sts.exact ? '' : ' \u00b7 nearest ready (' + fr.pose.join(', ') + ')') : ' \u00b7 computing the pass\u2026'} \u00b7 window ${r.w} x ${r.h} px \u00b7 x${+r.scale.toFixed(2)}${fr ? ' \u00b7 pass ' + fr.ms.toFixed(0) + ' ms' : ''}${sts.busy ? (still ? ' \u00b7 preparing the static layer' : ' \u00b7 preparing the other poses (' + sts.ready + ' of 6)') : ''}</span>`;
    return true; };
  const s5UnionOn = () => !NO_MODES && st.modeId === 'stage5' && st.s5u.on && !!S && !!E.s5 && !!E.s5.scene && st.stageRooms.length > 1; // V8 (plano comun): the window as ONE scene (the list of its rooms), not the room of the hero
  const s5SceneOf = (rm) => s5UnionOn() ? scene25Get(st.stageRooms.slice()) : scene25Get(rm);
  const s5DepthOn = () => s5ViewOn() && st.s5d.on && !!E.s5.depth && !!E.s5.depthview; // the depth pass (V3) over the 2.5D scene: off by default, Cam 9 only
  const s5ctl = () => st.s5ctl || (st.s5ctl = E.s5.depthview.create({ onFrame: () => invalidate(false) })); // one scheduler for the page (frames per scene, the pass in time slices)
  function s5Room() { // the room of the hero (the zone map of the shape under the hero's tile), else the room of the window the Previous / Next buttons point at
    if (!S || !st.hero) return st.stageRooms && st.stageRooms.length ? st.stageRooms[st.stageIdx || 0] : 0;
    const i = E.stage.cellOf(S, st.hero.x - S.ox, st.hero.y - S.oy), zm = E.stage.zoneMap(S), id = i >= 0 && zm && i < zm.length ? zm[i] : 0;
    return id || (st.stageRooms && st.stageRooms.length ? st.stageRooms[st.stageIdx || 0] : 0);
  }
  function scene25Text(room) { // mode 7 only (the caller checks the mode): the numbers of the 2.5D scene of the hero's room in the readout
    const un = s5UnionOn(), r = un ? scene25Get(st.stageRooms.slice()) : scene25Get(room), lab = un ? 'rooms ' + st.stageRooms.join(', ') : 'room ' + room; if (!r) return ''; if (r.error) return ` · 2.5D scene, ${lab}: ${r.error}`; const v = r.visibility;
    const FA = s5FlowOn() ? s5FlowGet() : null, ft = FA ? ' · ' + E.s5.flow.summary(FA) + (E.s5.flow.roomText(FA, room) ? ' · ' + E.s5.flow.roomText(FA, room) : '') : ''; // V9: the flow of the route (roles, convergence) and the text of the hero's room
    return ` · 2.5D scene, ${lab}: ${r.pillars.length} pillars, ${r.wallTiles} wall tiles, ${r.connectors.length} connector${r.connectors.length === 1 ? '' : 's'}, ${v.fullyHidden} of ${v.tiles} floor tiles hidden (${(100 * v.fullyHidden / Math.max(1, v.tiles)).toFixed(1)} %)` + (r.dressInfo ? `, wall dressing: ${r.dressInfo.walls} cliff faces (${r.dressInfo.strata} strata, ${r.dressInfo.lips} lips, ${r.dressInfo.foot} foot, ${r.dressInfo.rocks} base rocks)` : '') + ft;
  }
  function bendText(last) { // the world bend in the readout (only while it is ON and c != 0): c, d0 and how far the top edge of the view drops
    if (st.stage.bend !== 'on' || !st.stage.bendC || !last || !last.bendFar) return ''; let far = ''; try { const [w, h] = stageDims(), f = w > 0 && h > 0 ? last.bendFar(w / 2, 0) : null; if (f && Number.isFinite(f.d)) far = ` (the top edge of the view is ${f.d.toFixed(1)} H from the hero and ${st.stage.bendC > 0 ? 'drops' : 'rises'} ${Math.abs(f.drop).toFixed(1)} H)`; } catch (e) { /* no ground at the top edge */ }
    return ` · bend c ${st.stage.bendC}, d0 ${st.stage.bendD0} H${far}`;
  }
  function xfText() { // the coordinate transform T in the readout (only while it is ON): strength, effective distance, tilt, the vanishing points it reads as under the camera pitch, what it discarded
    if (!xfOn() || !st.xfNow) return ''; const q = st.xfNow, ph = q.pitch * Math.PI / 180, fg = q.thetaRad === undefined ? 0 : E.xf.fugas(q.thetaRad, ph), cell = st.maqLMStats && maqLamOn() ? st.maqLMStats : null, last = E.xf.last,
      disc = cell ? `${cell.culled} cells culled (near plane and viewport)` : `${last && last.xf ? last.xf.stats.sing : 0} points on the singular plane`, bendTxt = bendText(last);
    if (q.eff) { const T = last && last.xf, sg = T ? T.p * E.xf.D_REF * st.stage.tilesPerH : NaN, org = q.origen === 'toma' ? 'fitted to the shot' + (q.toma ? ' ' + q.toma : '') : q.origen === 'rol' ? 'role median, ASSUMED' : 'declared';
      return ` · T (effective): σ_eff ${q.sigma.toFixed(2)} (D_eff ${(E.xf.D_REF / Math.abs(q.sigma)).toFixed(1)} H), θ_eff ${+q.theta.toFixed(1)}° ≈ ${fg.toFixed(2)} vanishing points at the cell pitch ${+q.pitch.toFixed(1)}° · ${org} · applied after the camera's own k: σ ${sg.toFixed(2)}, θ ${T ? (T.theta * 180 / Math.PI).toFixed(1) : '-'}°${st.stage.xfBase && st.stage.xfBase !== 'identity' ? ', normalizer ' + st.stage.xfBase : ''}, ${disc}${bendTxt}`; }
    return ` · T: σ ${q.sigma.toFixed(2)} (D ${q.sigma ? (E.xf.D_REF / Math.abs(q.sigma)).toFixed(1) + ' H' + (q.sigma < 0 ? ', inverted' : '') : 'infinite'}), θ ${+q.theta.toFixed(1)}° ≈ ${fg.toFixed(2)} vanishing points under pitch ${+q.pitch.toFixed(1)}°${st.preset === 'classic' ? ' (Cam 7: pitch 25° assumed)' : ''}${q.auto ? ' (tilt = camera pitch)' : ''}${st.stage.xfBase && st.stage.xfBase !== 'identity' ? ', normalizer ' + st.stage.xfBase : ''}${st.stage.xfByRoom && st.stage.xfManual ? ', manual sliders (the declared per-room table is bypassed)' : ''}, ${disc}${bendTxt}`;
  }
  function lamOffsetText() { // the lambda of the hero's room with the common offset (only while the checkbox is ON and the offset is not 0: offset 0 reads as before)
    if (!lamOn() || !st.stage.lamOffset) return ''; const r = orientRoom(), base = E.s3.lamCam.lambdaFor(r && r.id, r && r.dir, st.stage.lambdaByRoom);
    return ` · λ ${+base.toFixed(4)} + offset ${st.stage.lamOffset.toFixed(2)} = ${+lamOfRoom(r).toFixed(4)}`;
  }
  function stageText() { // the readout of mode 3 (a window example only)
    if (!stageOn() || !S || !st.hero) return '';
    const sg = E.stage, tp = st.stage.tilesPerH, ts = sg.terraceSteps(S, P, tp), hw = heroWin(), i = sg.cellOf(S, hw.x, hw.y), [w, h] = stageDims(), hs = O.hero && O.hero.stats;
    let rt = null; try { const cam = E.makeCam(S, P, view(), w, h); rt = sg.ratios(cam, w, h, heroFeet()); } catch (err) { rt = null; }
    const c = st.stageClamp, flags = c ? [c.side === 'C' ? 'narrow window' : c.side === 'L' ? 'left' : c.side === 'R' ? 'right' : '', c.near ? 'near' : '', c.far ? 'far' : ''].filter(Boolean).join(' + ') : '';
    return `${st.modeId === 'stage5' ? '<b>Stage 5</b> (2.5D)' : '<b>Stage</b> (2D-HD S1)'}: 1 H = ${tp} tiles · terrace step ${ts ? (ts.min === ts.max || ts.max - ts.min < 1e-9 ? ts.min.toFixed(2) : ts.min.toFixed(2) + '-' + ts.max.toFixed(2)) : '-'} H · hero ${hs && h ? (100 * hs.hpx / h).toFixed(1) + ' % of the panel' : '-'} · near/hero ${rt ? rt.near.toFixed(2) : '-'} · far/hero ${rt ? rt.far.toFixed(2) : '-'} · cell (${Math.floor(st.hero.x)}, ${Math.floor(st.hero.y)}) · room ${i >= 0 && E.stage.zoneMap(S) && i < E.stage.zoneMap(S).length ? E.stage.zoneMap(S)[i] : 0} · ${!st.follow ? 'follow off' : c ? '<b>CLAMP</b> (' + flags + ')' : 'following'}${st.stage.orient === 'on' && S.orient && S.orient.byId.get(st.orientId) ? ` · room ${st.orientId}: ${S.orient.byId.get(st.orientId).dir} yaw ${S.orient.byId.get(st.orientId).yaw}` : ''}${st.stage.frame === 'room' ? ' · room framing' : ''}${lamOffsetText()}${xfText()}${camSpaceOn() && st.camSpaceNow ? ' · camera space: ' + st.camSpaceNow : ''}${S.stageZonesInfo ? ` · PNG zones: ${S.stageZonesInfo.zones}, window zone ${S.stageZonesInfo.raw.join(', ')} · ${S.stageZonesInfo.total} walkable tiles dropped (pieces apart from the largest)` : ''}${S.propsC && propsOn() ? ` · props: ${S.propsC.data.torches.length} torches, ${S.propsC.data.pillars.length} pillars${S.propsC.data.goal ? ', goal' : ''}${S.propsC.data.noPath ? ' (NO PATH)' : ''}` : ''}${S.stagePlanes ? ` · planes: wall ${S.stagePlanes.wall}, columns ${S.stagePlanes.cols}, front ${S.stagePlanes.front}${S.stagePlanes.skipped && S.stagePlanes.skipped.path !== undefined ? `, columns omitted over the path ${S.stagePlanes.skipped.path}` : ''}` : ''}${S.stageVolumes ? ` · volumes: ${S.stageVolumes.tiles} tiles, +${S.stageVolumes.levelsAdded} levels, ${S.stageVolumes.skipped.length} omitted` : ''}${S.stageBorder ? ` · border ${S.stageBorder.label}: ${S.stageBorder.tiles} tiles, +${S.stageBorder.levelsAdded} levels, TH ${S.stageBorder.TH} H` : ''}${st.modeId === 'stage5' ? scene25Text(i >= 0 && E.stage.zoneMap(S) && i < E.stage.zoneMap(S).length ? E.stage.zoneMap(S)[i] : 0) : ''}<br>`; // first in the line: the fixed-height info box scrolls, the readout of mode 3 must be the first thing seen
  }
  function buildStageControls(sl) { // the controls of mode 3 (the panel without modes hides them)
    for (const [k, label, [mn, mx, step]] of [['tilesPerH', 'Stage unit: tiles per H (hero height)', E.stage.RANGE.tilesPerH], ['heroFrac', 'Hero share of the panel height (Cam 6 zoom)', E.stage.RANGE.heroFrac], ['vScale', 'Vertical scale of the world (Cam 6)', E.stage.RANGE.vScale], ['exag', 'Height exaggeration of walls, volumes and objects', E.stage.RANGE.exag]]) {
      const row = document.createElement('label'); row.className = 'sl'; row.innerHTML = `<span>${label}</span><output id="o-${k}"></output><input type="range" id="s-${k}" min="${mn}" max="${mx}" step="${step}">`;
      if (NO_MODES) row.hidden = true; sl.appendChild(row);
      const inp = row.querySelector('input'), out = row.querySelector('output'); inp.value = st.stage[k]; out.textContent = st.stage[k];
      inp.addEventListener('input', () => { out.textContent = inp.value; });
      inp.addEventListener('change', () => { if (k === 'heroFrac' && lamOn()) st.stage.lamFrac = +inp.value; else st.stage[k] = +inp.value; out.textContent = +inp.value; if (k === 'tilesPerH' && (st.stageUnits || borderOn() || volumesOn())) { if (st.stageUnits) stageDerive(); invalidate(true); } else if (k === 'exag' && (planesOn() || volumesOn())) invalidate(true); else invalidate(false); }); // Measures in H on: the shape units follow tilesPerH (a rebuild, about a second headless: on release, with the usual busy message)
    }
    const lu = document.createElement('label'); lu.className = 'tg'; lu.innerHTML = '<input type="checkbox" id="t-stageUnits"><span>Measures in H (a terrace is 2 H; hides terH / subH)</span>'; if (NO_MODES) lu.hidden = true;
    const ui_ = lu.querySelector('input'); ui_.checked = st.stageUnits; ui_.addEventListener('change', () => { st.stageUnits = ui_.checked; if (st.stageUnits) { stageDerive(); invalidate(true); } else invalidate(false); modeRefresh(); }); sl.appendChild(lu);
    const lb = document.createElement('label'); lb.className = 'sl'; lb.innerHTML = '<span>Stage border (outside the footprint)</span><select id="stageBorder"><option value="off">Off</option><option value="island">Island</option><option value="quebrada">Quebrada</option></select>'; if (NO_MODES) lb.hidden = true;
    const bs = lb.querySelector('select'); bs.value = st.stage.border || 'off'; bs.addEventListener('change', () => { st.stage.border = bs.value; invalidate(true); }); sl.appendChild(lb);
    const lo = document.createElement('label'); lo.className = 'tg'; lo.innerHTML = '<input type="checkbox" id="t-stageObjects"><span>Stage objects (declared billboards, in H)</span>'; if (NO_MODES) lo.hidden = true;
    const oi = lo.querySelector('input'); oi.checked = st.stage.objects === 'on'; oi.addEventListener('change', () => { st.stage.objects = oi.checked ? 'on' : 'off'; invalidate(false); }); sl.appendChild(lo); // S4a: a redraw only, the shape S is not rebuilt
    const lv = document.createElement('label'); lv.className = 'tg'; lv.innerHTML = '<input type="checkbox" id="t-stageVolumes"><span>Stage volumes (declared, real geometry, in H)</span>'; if (NO_MODES) lv.hidden = true;
    const vi = lv.querySelector('input'); vi.checked = st.stage.volumes === 'on'; vi.addEventListener('change', () => { st.stage.volumes = vi.checked ? 'on' : 'off'; invalidate(true); }); sl.appendChild(lv); // S4b: UNLIKE the objects, the shape S is rebuilt (the volumes are terrain)
    const lor = document.createElement('label'); lor.className = 'tg'; lor.innerHTML = '<input type="checkbox" id="t-stageOrient"><span>Orientation by room (the camera yaw follows the room)</span>'; if (NO_MODES) lor.hidden = true;
    const ori = lor.querySelector('input'); ori.checked = st.stage.orient === 'on'; ori.addEventListener('change', () => { st.stage.orient = ori.checked ? 'on' : 'off'; st.roomFit = null; invalidate(false); }); sl.appendChild(lor); // C1: a redraw (the yaw changes; the border / pocket guards rebuild S when they depend on it)
    const lpl = document.createElement('label'); lpl.className = 'tg'; lpl.innerHTML = '<input type="checkbox" id="t-stagePlanes"><span>Planes by room (back wall, side columns, lowered front)</span>'; if (NO_MODES) lpl.hidden = true;
    const pli = lpl.querySelector('input'); pli.checked = st.stage.planes === 'on'; pli.addEventListener('change', () => { st.stage.planes = pli.checked ? 'on' : 'off'; invalidate(true); }); sl.appendChild(lpl); // C2: toggling REBUILDS the shape (the planes are terrain)
    const lpr = document.createElement('label'); lpr.className = 'tg'; lpr.innerHTML = '<input type="checkbox" id="t-stageProps"><span>Props by room (torches along the axis, door pillars, goal)</span>'; if (NO_MODES) lpr.hidden = true;
    const pri = lpr.querySelector('input'); pri.checked = st.stage.props === 'on'; pri.addEventListener('change', () => { st.stage.props = pri.checked ? 'on' : 'off'; invalidate(false); }); sl.appendChild(lpr); // C3: billboards only, the shape is not rebuilt
    const lfr = document.createElement('label'); lfr.className = 'sl'; lfr.innerHTML = '<span>Framing</span><select id="stageFrame"><option value="hero">Hero (follow)</option><option value="room">Room (the whole room)</option></select>'; if (NO_MODES) lfr.hidden = true;
    const fsel = lfr.querySelector('select'); fsel.value = st.stage.frame || 'hero'; fsel.addEventListener('change', () => { st.stage.frame = fsel.value; st.roomFit = null; st.follow = true; invalidate(false); }); sl.appendChild(lfr);
    const lcs = document.createElement('label'); lcs.className = 'tg'; lcs.innerHTML = '<input type="checkbox" id="t-stageCamSpace"><span>Camera space by room (the camera stops at the edge of its space)</span>'; if (NO_MODES) lcs.hidden = true;
    const csi = lcs.querySelector('input'); csi.checked = st.stage.camSpace === 'on'; csi.addEventListener('change', () => { st.stage.camSpace = csi.checked ? 'on' : 'off'; invalidate(false); }); sl.appendChild(lcs); // PR softlock: a redraw only (the target of Cam 6 changes; the shape S is not rebuilt)
    const lcp = document.createElement('label'); lcp.className = 'sl'; lcp.innerHTML = '<span>Camera space profile</span><select id="stageCamProfile"><option value="auto">Auto (by the role of the room)</option><option value="narrow">Narrow</option><option value="long">Long</option><option value="wide">Wide</option></select>'; if (NO_MODES) lcp.hidden = true;
    const cps = lcp.querySelector('select'); cps.value = st.stage.camProfile || 'auto'; cps.addEventListener('change', () => { st.stage.camProfile = cps.value; invalidate(false); }); sl.appendChild(lcp);
    const lvt = document.createElement('label'); lvt.className = 'tg'; lvt.innerHTML = '<input type="checkbox" id="t-stageVert"><span>Compositional verticality (the walkable levels of the room rise away from the camera; DAC3 only)</span>'; if (NO_MODES) lvt.hidden = true;
    const vti = lvt.querySelector('input'); vti.checked = st.stage.vert === 'on'; vti.addEventListener('change', () => { st.stage.vert = vti.checked ? 'on' : 'off'; invalidate(true); }); sl.appendChild(lvt); { const lla = document.createElement('label'); lla.className = 'tg'; lla.innerHTML = '<input type="checkbox" id="t-stageLam"><span>HD-2D projection (T-lambda, one lambda per room; Cam 6)</span>'; if (NO_MODES) lla.hidden = true; const lai = lla.querySelector('input'); lai.checked = st.stage.lam === 'on'; lai.addEventListener('change', () => { st.stage.lam = lai.checked ? 'on' : 'off'; st.stage.lamFrac = undefined; syncStageUI(); invalidate(false); }); sl.appendChild(lla); } { const lo = document.createElement('label'); lo.className = 'sl'; lo.innerHTML = '<span>HD-2D projection: λ offset (all rooms)</span><output id="o-stageLamOffset"></output><input type="range" id="stageLamOffset" min="-1" max="1" step="0.05">'; if (NO_MODES) lo.hidden = true; sl.appendChild(lo); const li = lo.querySelector('input'), lout = lo.querySelector('output'); li.value = String(st.stage.lamOffset); lout.textContent = String(st.stage.lamOffset); li.addEventListener('input', () => { lout.textContent = li.value; }); li.addEventListener('change', () => { st.stage.lamOffset = Math.round(+li.value * 100) / 100; lout.textContent = String(st.stage.lamOffset); invalidate(false); }); } { const lm = document.createElement('label'); lm.className = 'tg'; lm.innerHTML = '<input type="checkbox" id="t-maqLamClamp"><span>Camera limit at the maqueta edge</span>'; if (NO_MODES) lm.hidden = true; const mi = lm.querySelector('input'); mi.checked = st.stage.maqClamp === 'on'; mi.addEventListener('change', () => { st.stage.maqClamp = mi.checked ? 'on' : 'off'; invalidate(false); }); sl.appendChild(lm); } { const lt = document.createElement('label'); lt.className = 'tg'; lt.innerHTML = '<input type="checkbox" id="t-maqTypeTint"><span>Pillar types (a tone per type: simple / medio / doble)</span>'; if (NO_MODES) lt.hidden = true; const ti = lt.querySelector('input'); ti.checked = st.stage.maqTypeTint !== 'off'; ti.addEventListener('change', () => { st.stage.maqTypeTint = ti.checked ? 'on' : 'off'; invalidate(false); }); sl.appendChild(lt); } { const lr = document.createElement('label'); lr.className = 'tg'; lr.innerHTML = '<input type="checkbox" id="t-maqRails"><span>Rails (the short walls of the data, 0.75 H)</span>'; if (NO_MODES) lr.hidden = true; const ri = lr.querySelector('input'); ri.checked = st.stage.maqRails !== 'off'; ri.addEventListener('change', () => { st.stage.maqRails = ri.checked ? 'on' : 'off'; invalidate(false); }); sl.appendChild(lr); } { const lw = document.createElement('label'); lw.className = 'tg'; lw.innerHTML = '<input type="checkbox" id="t-maqLowWalls"><span>Low interior walls (the walls between rooms and the H25 north wall: low and thin; the floor does not change)</span>'; if (NO_MODES) lw.hidden = true; const wi = lw.querySelector('input'); wi.checked = st.stage.maqLowWalls !== 'off'; wi.addEventListener('change', () => { st.stage.maqLowWalls = wi.checked ? 'on' : 'off'; invalidate(false); }); sl.appendChild(lw); }
    for (const [id, text, mn, mx, stp, get, set] of [['maqLowWallH', 'Low wall height (H; the hero is 1 H)', 0.25, 1.45, 0.05, () => maqLowH(), (v) => { st.stage.maqLowWallH = v; }], ['maqLowWallW', 'Low wall width (factor of the width of today)', 0.25, 1, 0.25, () => st.stage.maqLowWallW, (v) => { st.stage.maqLowWallW = v; }]]) { const lo = document.createElement('label'); lo.className = 'sl'; lo.innerHTML = `<span>${text}</span><output id="o-${id}"></output><input type="range" id="${id}" min="${mn}" max="${mx}" step="${stp}">`; if (NO_MODES) lo.hidden = true; sl.appendChild(lo); const li = lo.querySelector('input'), lout = lo.querySelector('output'); li.value = String(get()); lout.textContent = String(get()); li.addEventListener('input', () => { lout.textContent = li.value; }); li.addEventListener('change', () => { set(Math.round(+li.value * 100) / 100); lout.textContent = String(get()); invalidate(false); }); } { const l1 = document.createElement('label'); l1.className = 'tg'; l1.innerHTML = '<input type="checkbox" id="t-maqV2"><span>Camera v2 (follows the player)</span>'; if (NO_MODES) l1.hidden = true; const i1 = l1.querySelector('input'); i1.checked = st.stage.v2 === 'on';
      i1.addEventListener('change', () => { st.stage.v2 = i1.checked ? 'on' : 'off'; if (i1.checked) { st.stage.v2Base = S && st.hero ? heroFeet() : null; st.zoom = 1; st.panX = st.panY = 0; } else { st.follow = true; } v2Sync(); syncStageUI(); invalidate(false); }); sl.appendChild(l1);
      const l2 = document.createElement('label'); l2.className = 'tg'; l2.innerHTML = '<input type="checkbox" id="t-maqV2Rise"><span>The camera rises with the player</span>'; if (NO_MODES) l2.hidden = true; const i2 = l2.querySelector('input'); i2.checked = st.stage.v2Rise === 'on';
      i2.addEventListener('change', () => { st.stage.v2Rise = i2.checked ? 'on' : 'off'; invalidate(false); }); sl.appendChild(l2);
      const l3 = document.createElement('label'); l3.className = 'sl'; l3.innerHTML = '<span>Camera v2: cells per tile (k)</span><output id="o-maqV2K"></output><input type="range" id="maqV2K" min="1" max="4" step="0.05">'; if (NO_MODES) l3.hidden = true; sl.appendChild(l3); const i3 = l3.querySelector('input'), o3 = l3.querySelector('output'); i3.value = String(st.stage.v2K); o3.textContent = String(st.stage.v2K);
      i3.addEventListener('input', () => { o3.textContent = i3.value; }); i3.addEventListener('change', () => { st.stage.v2K = Math.round(+i3.value * 100) / 100; o3.textContent = String(st.stage.v2K); invalidate(false); });
      { const lh = document.createElement('label'); lh.className = 'tg'; lh.innerHTML = '<input type="checkbox" id="t-hd2dTrono"><span>HD-2D (DQ3 camera)</span>'; if (NO_MODES) lh.hidden = true; sl.appendChild(lh); const hi = lh.querySelector('input'); hi.checked = st.stage.hd2d === 'on'; hi.addEventListener('change', () => { tronoSet(hi.checked); invalidate(true); }); }
      { const lt = document.createElement('label'); lt.className = 'tg'; lt.innerHTML = '<input type="checkbox" id="t-maqTex"><span>HD-2D texture (and sprite)</span>'; if (NO_MODES) lt.hidden = true; sl.appendChild(lt); const ti = lt.querySelector('input'); ti.checked = st.stage.maqTex === 'on'; ti.addEventListener('change', () => { st.stage.maqTex = ti.checked ? 'on' : 'off'; invalidate(false); });
        const lp = document.createElement('label'); lp.className = 'sl'; lp.innerHTML = '<span>HD-2D texture: pixels per tile</span><select id="maqTexP"><option value="16">16</option><option value="8">8</option></select>'; if (NO_MODES) lp.hidden = true; sl.appendChild(lp); const pi = lp.querySelector('select'); pi.value = String(maqTexP()); pi.addEventListener('change', () => { st.stage.maqTexP = +pi.value; invalidate(false); });
        const lf = document.createElement('label'); lf.className = 'sl'; lf.innerHTML = '<span>HD-2D texture: face to replace</span><select id="maqTexFace">' + E.s3.maquetaTex.FACES.map((f) => `<option value="${f}">${f}</option>`).join('') + '</select>'; if (NO_MODES) lf.hidden = true; sl.appendChild(lf);
        const lg = document.createElement('label'); lg.className = 'sl'; lg.innerHTML = '<span>HD-2D texture: own image (gray, repeated every tile; not saved)</span><input type="file" id="maqTexFile" accept="image/*">'; if (NO_MODES) lg.hidden = true; sl.appendChild(lg); const fi = lg.querySelector('input');
        fi.addEventListener('change', () => { const f0 = fi.files && fi.files[0], face = $('#maqTexFace').value; if (!f0) { delete maqTexCustom[face]; invalidate(false); return; } const url = URL.createObjectURL(f0), im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const cx = c.getContext('2d'); cx.drawImage(im, 0, 0); maqTexCustom[face] = { rgba: cx.getImageData(0, 0, c.width, c.height).data, w: c.width, h: c.height, n: (maqTexCustom[face] ? maqTexCustom[face].n : 0) + 1 }; URL.revokeObjectURL(url); invalidate(false); }; im.src = url; });
        const lb = document.createElement('label'); lb.className = 'sl'; lb.innerHTML = '<span>HD-2D texture: own images</span><button type="button" id="maqTexReset">Remove own images</button>'; if (NO_MODES) lb.hidden = true; sl.appendChild(lb); lb.querySelector('button').addEventListener('click', () => { for (const f of Object.keys(maqTexCustom)) delete maqTexCustom[f]; fi.value = ''; invalidate(false); }); }
      { const lg = document.createElement('label'); lg.className = 'sl'; lg.innerHTML = '<span>Camera v2: camera values</span><select id="maqV2Game"><option value="ot2">OT2</option><option value="dq3">DQ3 (provisional values)</option><option value="dq3_5f">DQ3 5F (provisional values)</option></select>'; if (NO_MODES) lg.hidden = true; sl.appendChild(lg); const gi = lg.querySelector('select'); gi.value = st.stage.v2Game; gi.addEventListener('change', () => { st.stage.v2Game = gi.value; invalidate(false); }); }
      { const lg = document.createElement('label'); lg.className = 'tg'; lg.innerHTML = '<input type="checkbox" id="t-maqV2Grid"><span>Camera v2: grid of 1 H (floor lines every 4 cells)</span>'; if (NO_MODES) lg.hidden = true; sl.appendChild(lg); const gi = lg.querySelector('input'); gi.checked = st.stage.v2Grid === 'on'; gi.addEventListener('change', () => { st.stage.v2Grid = gi.checked ? 'on' : 'off'; invalidate(false); }); }
      { const lr = document.createElement('label'); lr.className = 'sl'; lr.innerHTML = '<span>Camera v2: local reference (an image from your disk; not saved)</span><input type="file" id="maqV2Ref" accept="image/*">'; if (NO_MODES) lr.hidden = true; sl.appendChild(lr); const fi = lr.querySelector('input');
        fi.addEventListener('change', () => { const f0 = fi.files && fi.files[0]; if (!f0) { v2Ref = null; invalidate(false); return; } const url = URL.createObjectURL(f0), im = new Image(); im.onload = () => { v2Ref = { img: im, w: im.naturalWidth, h: im.naturalHeight, name: f0.name }; invalidate(false); }; im.onerror = () => { v2Ref = null; }; im.src = url; });
        const lo = document.createElement('label'); lo.className = 'sl'; lo.innerHTML = '<span>Camera v2: reference opacity</span><output id="o-maqV2RefOp"></output><input type="range" id="maqV2RefOp" min="0" max="1" step="0.05">'; if (NO_MODES) lo.hidden = true; sl.appendChild(lo); const oi = lo.querySelector('input'), oo = lo.querySelector('output'); oi.value = String(st.stage.v2RefOp); oo.textContent = String(st.stage.v2RefOp);
        oi.addEventListener('input', () => { oo.textContent = oi.value; }); oi.addEventListener('change', () => { st.stage.v2RefOp = +oi.value; oo.textContent = oi.value; invalidate(false); }); } }
    { const lx = document.createElement('label'); lx.className = 'tg'; lx.innerHTML = '<input type="checkbox" id="t-stageXf"><span>Coordinate transform (T: A → T → P, perspective on the data; mode 3, any camera)</span>'; if (NO_MODES) lx.hidden = true; const xi = lx.querySelector('input'); xi.checked = st.stage.xf === 'on'; xi.addEventListener('change', () => { st.stage.xf = xi.checked ? 'on' : 'off'; if (!xi.checked) st.stage.xfManual = false; syncStageUI(); invalidate(false); }); sl.appendChild(lx); }
    { const lxp = document.createElement('label'); lxp.className = 'sl'; lxp.innerHTML = '<span>T: perspective strength σ (1 = the strength of Cam 6 at the approved distance, 0 = none, negative = removes it)</span><output id="o-stageXfP"></output><input type="range" id="stageXfP" min="-2" max="3" step="0.05">'; if (NO_MODES) lxp.hidden = true; sl.appendChild(lxp); const pi = lxp.querySelector('input'), po = lxp.querySelector('output'); pi.value = String(st.stage.xfP); po.textContent = String(st.stage.xfP); pi.addEventListener('input', () => { po.textContent = pi.value; }); pi.addEventListener('change', () => { st.stage.xfManual = true; st.stage.xfP = Math.round(+pi.value * 100) / 100; po.textContent = String(st.stage.xfP); invalidate(false); }); }
    { const lxa = document.createElement('label'); lxa.className = 'tg'; lxa.innerHTML = '<input type="checkbox" id="t-stageXfTiltAuto"><span>T: tilt = camera pitch (the verticals converge like a real camera; off = the tilt slider)</span>'; if (NO_MODES) lxa.hidden = true; const ai = lxa.querySelector('input'); ai.checked = st.stage.xfTiltAuto === 'on'; ai.addEventListener('change', () => { st.stage.xfManual = true; st.stage.xfTiltAuto = ai.checked ? 'on' : 'off'; syncStageUI(); invalidate(false); }); sl.appendChild(lxa); }
    { const lxt = document.createElement('label'); lxt.className = 'sl'; lxt.innerHTML = '<span>T: tilt θ (0° = the verticals stay vertical, 1 vanishing point)</span><output id="o-stageXfTilt"></output><input type="range" id="stageXfTilt" min="0" max="90" step="1">'; if (NO_MODES) lxt.hidden = true; sl.appendChild(lxt); const ti = lxt.querySelector('input'), to = lxt.querySelector('output'); ti.value = String(st.stage.xfTilt); to.textContent = String(st.stage.xfTilt); ti.addEventListener('input', () => { to.textContent = ti.value; }); ti.addEventListener('change', () => { st.stage.xfManual = true; st.stage.xfTilt = +ti.value; to.textContent = String(st.stage.xfTilt); invalidate(false); }); }
    { const lbt = document.createElement('label'); lbt.className = 'tg'; lbt.innerHTML = '<input type="checkbox" id="t-stageBend"><span>World bend (the far ground drops or rises; mode 3, needs T)</span>'; if (NO_MODES) lbt.hidden = true; const bti = lbt.querySelector('input'); bti.checked = st.stage.bend === 'on'; bti.addEventListener('change', () => { st.stage.bend = bti.checked ? 'on' : 'off'; invalidate(false); }); sl.appendChild(lbt); }   // does NOT set xfManual: the declared per-room table is still read
    for (const [id, text, mn, mx, stp, key, dig] of [['stageBendC', 'Bend c (H per H² beyond the start; + the far ground drops, − it rises)', -0.04, 0.04, 0.005, 'bendC', 1000], ['stageBendD0', 'Bend start (H from the hero)', 0, 20, 0.5, 'bendD0', 100]]) { const lo = document.createElement('label'); lo.className = 'sl'; lo.innerHTML = `<span>${text}</span><output id="o-${id}"></output><input type="range" id="${id}" min="${mn}" max="${mx}" step="${stp}">`; if (NO_MODES) lo.hidden = true; sl.appendChild(lo); const li = lo.querySelector('input'), lout = lo.querySelector('output'); li.value = String(st.stage[key]); lout.textContent = String(st.stage[key]); li.addEventListener('input', () => { lout.textContent = li.value; }); li.addEventListener('change', () => { st.stage[key] = Math.round(+li.value * dig) / dig; lout.textContent = String(st.stage[key]); invalidate(false); }); }
    { const lc7 = document.createElement('label'); lc7.className = 'sl'; lc7.innerHTML = '<span>Cam 7 depth scale (mode 3)</span> <select id="stageCam7Depth"><option value="1">1 (Cam 7 of before)</option><option value="0.6">0.6</option><option value="0.5">0.5</option><option value="0.4">0.4</option></select>'; if (NO_MODES) lc7.hidden = true; const c7s = lc7.querySelector('select'); c7s.value = String(st.stage.cam7Depth); c7s.addEventListener('change', () => { st.stage.cam7Depth = +c7s.value; invalidate(false); }); sl.appendChild(lc7); } { const lof = document.createElement('label'); lof.className = 'tg'; lof.innerHTML = '<input type="checkbox" id="t-stageOnlyFront"><span>Only rooms in front (the window rooms between the camera and the hero\'s room are not drawn; visual only)</span>'; if (NO_MODES) lof.hidden = true; const ofi = lof.querySelector('input'); ofi.checked = st.stage.onlyFront === 'on'; ofi.addEventListener('change', () => { st.stage.onlyFront = ofi.checked ? 'on' : 'off'; invalidate(true); }); sl.appendChild(lof); } { const lpd = document.createElement('label'); lpd.className = 'tg'; lpd.innerHTML = '<input type="checkbox" id="t-stagePlatDebug"><span>Platforms (debug): the platforms of the window rooms by flow type (DAC3, Numeric World transcription)</span>'; if (NO_MODES) lpd.hidden = true; const pdi = lpd.querySelector('input'); pdi.checked = st.stage.platDebug === 'on'; pdi.addEventListener('change', () => { st.stage.platDebug = pdi.checked ? 'on' : 'off'; invalidate(true); }); sl.appendChild(lpd); } { const ldl = document.createElement('label'); ldl.className = 'tg'; ldl.innerHTML = '<input type="checkbox" id="t-stageDolly"><span>Camera dolly by progress (the scale of the pivot grows from the entrance to the goal; Cam 6 / Cam 8)</span> <select id="stageDollyGain"><option value="0">gain 0</option><option value="0.15">gain 0.15</option><option value="0.3" selected>gain 0.30</option><option value="0.45">gain 0.45</option></select>'; if (NO_MODES) ldl.hidden = true; const dli = ldl.querySelector('input'), dls = ldl.querySelector('select'); dli.checked = st.stage.dolly === 'on'; dls.value = String(st.stage.dollyGain); dli.addEventListener('change', () => { st.stage.dolly = dli.checked ? 'on' : 'off'; invalidate(false); }); dls.addEventListener('change', () => { st.stage.dollyGain = +dls.value; invalidate(false); }); sl.appendChild(ldl); } { const lfb = document.createElement('label'); lfb.className = 'tg'; lfb.innerHTML = '<input type="checkbox" id="t-stageFrameNb"><span>Neighbours as frame (the rooms next to the window stand as real ground, with their own lego, instead of the planes walls; DAC3 only)</span>'; if (NO_MODES) lfb.hidden = true; const fbi = lfb.querySelector('input'); fbi.checked = st.stage.frameNb === 'on'; fbi.addEventListener('change', () => { st.stage.frameNb = fbi.checked ? 'on' : 'off'; invalidate(true); }); sl.appendChild(lfb); } { const lht = document.createElement('label'); lht.className = 'sl'; lht.innerHTML = '<span>Height treatment</span><select id="stageHeight"><option value="auto">Auto (as the example declares)</option><option value="down">Down</option><option value="mid">Mid (today)</option><option value="up">Up</option></select>'; if (NO_MODES) lht.hidden = true; const hs = lht.querySelector('select'); hs.value = st.stage.htSel || 'auto'; hs.addEventListener('change', () => { st.stage.htSel = hs.value; st.stage.legoFlip = null; invalidate(true); }); sl.appendChild(lht); const lck = document.createElement('label'); lck.className = 'sl'; lck.innerHTML = '<span>Cake under lego</span><select id="stageCakeLego"><option value="rest">Rest (rings as before, a rest, then the stair)</option><option value="scale">Scale (rings x m up to the high terrace)</option></select>'; if (NO_MODES) lck.hidden = true; const cks = lck.querySelector('select'); cks.value = st.stage.cakeLego || 'rest'; cks.addEventListener('change', () => { st.stage.cakeLego = cks.value; invalidate(true); }); sl.appendChild(lck); const led = document.createElement('label'); led.className = 'sl'; led.innerHTML = '<span>Edge style</span><select id="stageEdge"><option value="square">Square (as Box)</option><option value="hybrid">Hybrid (camera-facing edges square, the rest smoothed)</option></select>'; if (NO_MODES) led.hidden = true; const eds = led.querySelector('select'); eds.value = st.stage.edge || 'square'; eds.addEventListener('change', () => { st.stage.edge = eds.value; invalidate(false); }); sl.appendChild(led); } { const lte = document.createElement('label'); lte.className = 'sl'; lte.innerHTML = '<span>Terraces <b id="o-stageTerraces"></b></span><input type="range" id="stageTerraces" min="2" max="12" step="1">'; if (NO_MODES) lte.hidden = true; const tin = lte.querySelector('input'); tin.value = P.terraces; lte.querySelector('b').textContent = P.terraces; tin.addEventListener('input', () => { lte.querySelector('b').textContent = tin.value; }); tin.addEventListener('change', () => { const real = $('#s-terraces'); setParam('terraces', +tin.value); if (real) { real.value = tin.value; real.dispatchEvent(new Event('change')); } else invalidate(true); }); sl.insertBefore(lte, sl.firstChild); } // PR lego (L2'): REBUILDS the shape; // PR verticality: toggling REBUILDS the shape (the heights are re-assigned in DAC3)
    const rr = document.createElement('div'); rr.className = 'row'; rr.innerHTML = '<button id="stageReset">Reset</button>'; if (NO_MODES) rr.hidden = true; rr.querySelector('button').addEventListener('click', () => { st.stage = { tilesPerH: E.stage.DEF.tilesPerH, heroFrac: E.stage.DEF.heroFrac, vScale: 1, exag: 1, yaw: st.stage.yaw, border: st.stage.border, objects: st.stage.objects, objectList: st.stage.objectList, volumes: st.stage.volumes, volumeList: st.stage.volumeList, ribbonList: st.stage.ribbonList, heroScreen: st.stage.heroScreen, orient: st.stage.orient, frame: st.stage.frame, planes: st.stage.planes, planesAvoidPath: st.stage.planesAvoidPath, props: st.stage.props, camSpace: st.stage.camSpace, camProfile: st.stage.camProfile, vert: st.stage.vert, blockedList: st.stage.blockedList, noTorches: st.stage.noTorches }; st.stageUnits = true; stageDerive(); syncStageUI(); invalidate(true); modeRefresh(); }); sl.appendChild(rr);
    { const ld = document.createElement('label'); ld.className = 'tg'; ld.innerHTML = '<input type="checkbox" id="t-s5Depth"><span>Depth pass (Cam 9: parallax by the pointer, fog, AO, edges, backlight)</span>'; if (NO_MODES) ld.hidden = true;
      const di = ld.querySelector('input'); di.checked = st.s5d.on; di.addEventListener('change', () => { st.s5d.on = di.checked; if (!di.checked && st.s5ctl) st.s5ctl.cancel(); invalidate(false); }); sl.appendChild(ld); // V3: a redraw only; Off = the flat scene of V2, pixel for pixel
      const lh = document.createElement('label'); lh.className = 'sl'; lh.innerHTML = '<span>Halo (+ light / − shadow) of the void holes</span><output id="o-s5Light"></output><input type="range" id="s-s5Light" min="-1" max="1" step="0.05">'; if (NO_MODES) lh.hidden = true;
      const hi = lh.querySelector('input'), ho = lh.querySelector('output'); hi.value = st.s5d.light; ho.textContent = st.s5d.light; hi.addEventListener('input', () => { ho.textContent = hi.value; }); hi.addEventListener('change', () => { st.s5d.light = +hi.value; ho.textContent = st.s5d.light; invalidate(false); }); sl.appendChild(lh);
      const le = document.createElement('label'); le.className = 'sl'; le.innerHTML = '<span>Edge lines (the dark line around the silhouettes: 0 = none, 1 = the line of the original pass)</span><output id="o-s5DepthEdge"></output><input type="range" id="s-s5DepthEdge" min="0" max="1" step="0.05">'; if (NO_MODES) le.hidden = true;
      const ei = le.querySelector('input'), eo = le.querySelector('output'); ei.value = st.s5d.edge; eo.textContent = st.s5d.edge; ei.addEventListener('input', () => { eo.textContent = ei.value; }); ei.addEventListener('change', () => { st.s5d.edge = +ei.value; eo.textContent = st.s5d.edge; invalidate(false); }); sl.appendChild(le); } // D7: the halo is a slider (0.4 = the mock); P5b: the edge lines are one too (0 = the silhouette is part of the scene)
    { const lr = document.createElement('label'); lr.className = 'sl'; lr.innerHTML = '<span>Depth window (room)</span> <select id="s5DepthRoom"></select>'; if (NO_MODES) lr.hidden = true;
      const rs = lr.querySelector('select'); rs.addEventListener('change', () => { st.s5m.room = +rs.value; invalidate(false); }); sl.appendChild(lr);   // P5: a room of the 5F maqueta (the options are filled when the frame is ready); session state, not in the manifest
      const lk = document.createElement('label'); lk.className = 'sl'; lk.innerHTML = '<span>Depth keys (K)</span> <select id="s5DepthK"><option value="2">2</option><option value="3">3 (the pass of before)</option><option value="4">4</option></select>'; if (NO_MODES) lk.hidden = true;
      const ks = lk.querySelector('select'); ks.value = String(st.s5m.K); ks.addEventListener('change', () => { st.s5m.K = +ks.value; invalidate(false); }); sl.appendChild(lk);
      const lg = document.createElement('label'); lg.className = 'sl'; lg.innerHTML = '<span>Height gain (depth)</span><output id="o-s5DepthG"></output><input type="range" id="s-s5DepthG" min="1" max="4.3" step="0.05">'; if (NO_MODES) lg.hidden = true;
      const gi = lg.querySelector('input'), go = lg.querySelector('output'); gi.value = st.s5m.g; go.textContent = st.s5m.g; gi.addEventListener('input', () => { go.textContent = gi.value; }); gi.addEventListener('change', () => { st.s5m.g = +gi.value; go.textContent = st.s5m.g; invalidate(false); }); sl.appendChild(lg);
      const lsk = document.createElement('label'); lsk.className = 'tg'; lsk.innerHTML = '<input type="checkbox" id="t-s5DepthStill"><span>Floor still (the floor, walls and pillars do not move with the pointer; the structures lean from the hero by their height, the halo only tints the fill)</span>'; if (NO_MODES) lsk.hidden = true;
      const ski = lsk.querySelector('input'); ski.checked = st.s5d.still; ski.addEventListener('change', () => { s5SetStill(ski.checked); }); sl.appendChild(lsk); }   // P5b: the Projected shadows model (V17b) on the maqueta
    { /* P7: the layer panel of the example `proto_maqueta_5f_pintura` (presets, depth radio, the layer list); filled by ptRefresh() */
      const pre = document.createElement('div'); pre.id = 'ptPresets'; pre.className = 'row'; if (NO_MODES) pre.hidden = true; pre.innerHTML = E.s5.maqueta.pintura && E.s5.maqueta.pintura.view ? ptV().PRESETS.map((p) => `<button data-pre="${p.id}" title="${p.tip}">${p.label}</button>`).join('') : ''; sl.appendChild(pre);
      const dep = document.createElement('div'); dep.id = 'ptDepth'; dep.className = 'row'; if (NO_MODES) dep.hidden = true; dep.innerHTML = '<span>Profundidad:</span>' + (E.s5.maqueta.pintura && E.s5.maqueta.pintura.view ? ptV().COMBOS.map((c) => `<label><input type="radio" name="ptDepth" value="${c.id}"${c.id === 'none' ? ' checked' : ''}> ${c.label}</label>`).join('') : '') + '<span id="ptProgress"></span>'; sl.appendChild(dep);
      const lay = document.createElement('div'); lay.id = 'ptLayers'; lay.className = 'row'; if (NO_MODES) lay.hidden = true; sl.appendChild(lay); }
    { const lef = document.createElement('label'); lef.className = 'sl'; lef.innerHTML = '<span>Depth effect (Parallax: the scene moves with the pointer, V3-V16 \u00b7 Projected shadows: the scene is still and the structures are projected by height from the hero, V17b)</span> <select id="s5Effect"><option value="parallax">Parallax (V3-V16)</option><option value="shadows">Projected shadows (V17b)</option></select>'; if (NO_MODES) lef.hidden = true; const efs = lef.querySelector('select'); efs.value = st.s5d.still ? 'shadows' : 'parallax';
      efs.addEventListener('change', () => { s5SetStill(efs.value === 'shadows'); }); sl.appendChild(lef); } // V17c: Parallax by default; Projected shadows = the still scene of V17 / V17b (the projection by height), an asset of the 2D-HD look
    { const lpk = document.createElement('label'); lpk.className = 'sl'; lpk.innerHTML = '<span>Projection strength (V17b: the relief displacement by height; 0 = none)</span><output id="o-s5ProjK"></output><input type="range" id="s-s5ProjK" min="0" max="1" step="0.05">'; if (NO_MODES) lpk.hidden = true;
      const pki = lpk.querySelector('input'), pko = lpk.querySelector('output'); pki.value = st.s5d.projK; pko.textContent = st.s5d.projK; pki.addEventListener('input', () => { pko.textContent = pki.value; }); pki.addEventListener('change', () => { st.s5d.projK = +pki.value; pko.textContent = st.s5d.projK; invalidate(false); }); sl.appendChild(lpk); }
    { const lpr = document.createElement('label'); lpr.className = 'sl'; lpr.innerHTML = '<span>Projection reach (tiles from the hero where the projection saturates)</span><output id="o-s5ProjReach"></output><input type="range" id="s-s5ProjReach" min="4" max="40" step="1">'; if (NO_MODES) lpr.hidden = true;
      const pri = lpr.querySelector('input'), pro = lpr.querySelector('output'); pri.value = st.s5d.projReach; pro.textContent = st.s5d.projReach; pri.addEventListener('input', () => { pro.textContent = pri.value; }); pri.addEventListener('change', () => { st.s5d.projReach = +pri.value; pro.textContent = st.s5d.projReach; invalidate(false); }); sl.appendChild(lpr); }
    { const lpm = document.createElement('label'); lpm.className = 'sl'; lpm.innerHTML = '<span>Projection (Lean: the displaced tip on top; Tail: the structure on top)</span> <select id="s5ProjMode"><option value="lean">Lean</option><option value="tail">Tail</option></select>'; if (NO_MODES) lpm.hidden = true;
      const pms = lpm.querySelector('select'); pms.value = st.s5d.projMode; pms.addEventListener('change', () => { st.s5d.projMode = pms.value; invalidate(false); }); sl.appendChild(lpm); }
    { const lb = document.createElement('label'); lb.className = 'sl'; lb.innerHTML = '<span>Depth effect at the base (1 = even over the whole face; lower = weaker at the foot of walls and pillars, full at the tip)</span><output id="o-s5BaseFx"></output><input type="range" id="s-s5BaseFx" min="0" max="1" step="0.05">'; if (NO_MODES) lb.hidden = true;
      const bi = lb.querySelector('input'), bo = lb.querySelector('output'); bi.value = st.s5d.base; bo.textContent = st.s5d.base; bi.addEventListener('input', () => { bo.textContent = bi.value; }); bi.addEventListener('change', () => { st.s5d.base = +bi.value; bo.textContent = st.s5d.base; invalidate(false); }); sl.appendChild(lb); } // V11: the strength of the depth pass at the foot of a wall / pillar face (1 = V3-V10 byte for byte); a redraw only, the frames are keyed by it
    { /* V16: the three 2D-HD controls of the shape of Cam 9 (the hero is `tilesPerH` above). Terrace and sub-terrace rebuild the shape (Measures in H derives terH / subH from them); the exaggeration is a scene-level redraw. */
      const mk = (id, label, mn, mx, step, key, hard) => { const lb = document.createElement('label'); lb.className = 'sl'; lb.innerHTML = `<span>${label}</span><output id="o-${id}"></output><input type="range" id="s-${id}" min="${mn}" max="${mx}" step="${step}">`; if (NO_MODES) lb.hidden = true;
        const i = lb.querySelector('input'), o = lb.querySelector('output'); i.value = st.s5k[key]; o.textContent = st.s5k[key]; i.addEventListener('input', () => { o.textContent = i.value; });
        i.addEventListener('change', () => { let v = +i.value; if (key === 'subF') { const cap = s5SubCap(), mn = s5SubMin(); if (v > cap) { v = cap; i.value = v; } if (v < mn) { v = mn; i.value = v; } } st.s5k[key] = v; o.textContent = v; if (hard) { if (st.stageUnits) stageDerive(); invalidate(true); } else invalidate(false); }); sl.appendChild(lb); return i; };
      mk('s5TerH', 'Terrace height (H; terH = this x tiles per H)', 1, 4, 0.25, 'terH', true); const si = mk('s5SubF', 'Sub-terrace height (share of a terrace; the DAC cap is terH / (subs + climb - 0.5); the minimum is where the stairs still fit)', 0.05, 0.4, 0.01, 'subF', true); si.max = s5SubCap(); si.min = s5SubMin(); mk('s5Exag', 'Vertical exaggeration (1 = the scene as it is; the hero is not stretched)', 1, 3, 0.05, 'exag', false); }
    { const lg = document.createElement('label'); lg.className = 'tg'; lg.innerHTML = '<input type="checkbox" id="t-s5Guide"><span>Guide (Cam 9: the route of the incursion, entry and exit of the room, the hero)</span>'; if (NO_MODES) lg.hidden = true;
      const gi = lg.querySelector('input'); gi.checked = st.s5g.on; gi.addEventListener('change', () => { st.s5g.on = gi.checked; invalidate(false); }); sl.appendChild(lg); } // V4: a redraw only; Off = the scene of V2 / V3 without the route, the marks or the flat hero
    const mkS5 = (id, text, min, max, step, get, set) => { const l = document.createElement('label'); l.className = 'sl'; l.innerHTML = '<span>' + text + '</span><output id="o-' + id + '"></output><input type="range" id="s-' + id + '" min="' + min + '" max="' + max + '" step="' + step + '">'; if (NO_MODES) l.hidden = true;
        const i = l.querySelector('input'), o = l.querySelector('output'); i.value = get(); o.textContent = get(); i.addEventListener('input', () => { o.textContent = i.value; }); i.addEventListener('change', () => { set(+i.value); o.textContent = get(); st.s5d.pose = [0, 0]; if (st.s5ctl) st.s5ctl.cancel(); invalidate(false); }); sl.appendChild(l); };   // V7.4: the slider of a group of the 2.5D scene (another scene: the cache key carries the value)
    { const lv = document.createElement('label'); lv.className = 'sl'; lv.innerHTML = '<span>Viewer (Cam 9: the same terrain through the ONE coordinate conversion of the 2.5D pass, E.s5.xform; cavalier 71 degrees)</span> <select id="s5Conv">' + (window.EVO_NO_CONV ? '<option value="c">Stage 5 today (test control)</option>' : '') + '<option value="fondo">Cavalier 71 \u00b7 back plane true</option><option value="piso">Cavalier 71 \u00b7 floor plane true</option></select>'; if (NO_MODES) lv.hidden = true;
      const cvi = lv.querySelector('select'); cvi.value = st.s5x.conv; cvi.addEventListener('change', () => { if (cvi.value !== 'fondo' && cvi.value !== 'piso' && !(window.EVO_NO_CONV && cvi.value === 'c')) { cvi.value = st.s5x.conv; return; } st.s5x.conv = cvi.value; st.s5v = null; st.s5geo = null; st.s5d.pose = [0, 0]; if (st.s5ctl) st.s5ctl.cancel(); invalidate(false); }); sl.appendChild(lv); } // V14 X3: another scene (the cache key carries the row), so another set of frames; the new rows turn off the effects written for the row c (the controls say so)
    { const lu = document.createElement('label'); lu.className = 'tg'; lu.innerHTML = '<input type="checkbox" id="t-s5Union"><span>Common plane (the rooms of the window in ONE scene: their borders are floor, no doorways; the chain strip keeps the numbers per room)</span>'; if (NO_MODES) lu.hidden = true;
      const ui5 = lu.querySelector('input'); ui5.checked = st.s5u.on; ui5.addEventListener('change', () => { st.s5u.on = ui5.checked; st.s5v = null; st.s5d.pose = [0, 0]; if (st.s5ctl) st.s5ctl.cancel(); invalidate(false); }); sl.appendChild(lu); } // V8: another scene (the cache key carries the list of rooms), so another set of frames; Off = the scene of the room of the hero
    { const lf = document.createElement('label'); lf.className = 'tg'; lf.innerHTML = '<input type="checkbox" id="t-s5Flow"><span>Flow marks (the role of each room from the route, the progress points and the false entrances: Cam 9 doors, chain strip, info line)</span>'; if (NO_MODES) lf.hidden = true;
      const fi5 = lf.querySelector('input'); fi5.checked = st.s5f.on; fi5.addEventListener('change', () => { st.s5f.on = fi5.checked; invalidate(false); }); sl.appendChild(lf); } // V9: a redraw only (the analysis is cached per shape and route); Off = the strip, the info line and Cam 9 of V8
    { const lp5 = document.createElement('label'); lp5.className = 'tg'; lp5.innerHTML = '<input type="checkbox" id="t-s5PillarRule"><span>Pillar rule (Cam 9: the pillars of the mock thinned by priority: gate jambs, corners, the rest; a wall stays where a pillar is dropped)</span>'; if (NO_MODES) lp5.hidden = true;
      const pi5 = lp5.querySelector('input'); pi5.checked = st.s5p.on; pi5.addEventListener('change', () => { st.s5p.on = pi5.checked; st.s5d.pose = [0, 0]; if (st.s5ctl) st.s5ctl.cancel(); invalidate(false); }); sl.appendChild(lp5);
      mkS5('s5PillarGap', 'Pillar spacing (cells between pillar edges, 0-16)', 0, 16, 2, () => st.s5p.gap, (v) => { st.s5p.gap = v; }); }
    { /* V13 (README 1.14): the layered floor, the stairs fitted to their levels, the direct height. Stage 5 only: these controls exist in the panel of mode 7 and nowhere else */
      const mkT = (id, html) => { const l = document.createElement('label'); l.className = 'tg'; l.innerHTML = '<input type="checkbox" id="' + id + '"><span>' + html + '</span>'; if (NO_MODES) l.hidden = true; sl.appendChild(l); return l.querySelector('input'); };
      const pli = mkT('t-s5Plates', 'Plates (Cam 9: the floor as stacked layers: a tone per sub-level, a visible side on every higher plate, a shadow at its foot and in its corners; replaces the lean of the floor steps)'); pli.checked = st.s5pl.on; pli.addEventListener('change', () => { st.s5pl.on = pli.checked; st.s5d.pose = [0, 0]; if (st.s5ctl) st.s5ctl.cancel(); invalidate(false); });
      mkS5('s5PlateRim', 'Plates: side width (px, 0-8)', 0, 8, 1, () => st.s5pl.rim, (v) => { st.s5pl.rim = v; });
      mkS5('s5PlateTone', 'Plates: tone per sub-level (0-0.15)', 0, 0.15, 0.01, () => st.s5pl.tone, (v) => { st.s5pl.tone = v; });
      mkS5('s5PlateShadow', 'Plates: shadow strength (0-0.5)', 0, 0.5, 0.05, () => st.s5pl.shadow, (v) => { st.s5pl.shadow = v; });
      const sfi = mkT('t-s5StairFit', 'Stairs fitted to their levels (Cam 9: the length from the real jump between the two levels, the width from the columns that have a landing; a column against a wall becomes wall)'); sfi.checked = st.s5sf.on; sfi.addEventListener('change', () => { st.s5sf.on = sfi.checked; st.s5d.pose = [0, 0]; if (st.s5ctl) st.s5ctl.cancel(); invalidate(false); });
      const dhi = mkT('t-s5Direct', 'Direct height (Cam 9: the terrace height and the sub-terrace height of the shape act on the scene as they do in the DAC view; off = every terrace is 5.81 cells)'); dhi.checked = st.s5dh.on; dhi.addEventListener('change', () => { st.s5dh.on = dhi.checked; st.s5d.pose = [0, 0]; if (st.s5ctl) st.s5ctl.cancel(); invalidate(false); }); } // V10: another scene (the cache key carries the gap), so another set of frames; Off = the pillars of the mock
    { const lc = document.createElement('label'); lc.className = 'tg'; lc.innerHTML = '<input type="checkbox" id="t-s5RoomTint"><span>Room tint (Cam 9: the floor of every room takes the hue of its room, so the rooms of the common plane are told apart; walls, pillars and stairs keep their colour)</span>'; if (NO_MODES) lc.hidden = true;
      const ci5 = lc.querySelector('input'); ci5.checked = st.s5c.on; ci5.addEventListener('change', () => { st.s5c.on = ci5.checked; st.s5d.pose = [0, 0]; if (st.s5ctl) st.s5ctl.cancel(); invalidate(false); }); sl.appendChild(lc);
      mkS5('s5RoomTintK', 'Room tint strength (0-1)', 0, 1, 0.1, () => st.s5c.k, (v) => { st.s5c.k = v; }); } // V12: another scene (the cache key carries the strength), so another set of frames; Off = the untinted floor
    { const lr = document.createElement('label'); lr.className = 'tg'; lr.innerHTML = '<input type="checkbox" id="t-s5Relief"><span>Relief (Cam 9: one slope per stair, one tone step and more depth per terrace, a wider parallax)</span>'; if (NO_MODES) lr.hidden = true;
      const ri = lr.querySelector('input'); ri.checked = st.s5r.on; ri.addEventListener('change', () => { st.s5r.on = ri.checked; st.s5d.pose = [0, 0]; if (st.s5ctl) st.s5ctl.cancel(); invalidate(false); }); sl.appendChild(lr);
      const lk = document.createElement('label'); lk.className = 'tg'; lk.innerHTML = '<input type="checkbox" id="t-s5Treads"><span>Stair treads (Cam 9: a flight of steps, lip and riser, on every stair slope)</span>'; if (NO_MODES) lk.hidden = true;
      const ki = lk.querySelector('input'); ki.checked = st.s5r.treads; ki.addEventListener('change', () => { st.s5r.treads = ki.checked; st.s5d.pose = [0, 0]; if (st.s5ctl) st.s5ctl.cancel(); invalidate(false); }); sl.appendChild(lk); mkS5('s5TreadsN', 'Stair treads per tile (1-5)', 1, 5, 1, () => st.s5r.treadsN, (v) => { st.s5r.treadsN = v; });
      const lq = document.createElement('label'); lq.className = 'tg'; lq.innerHTML = '<input type="checkbox" id="t-s5Rails"><span>Stair rails (Cam 9: a low rail, 3 cells, on both flanks of every stair)</span>'; if (NO_MODES) lq.hidden = true;
      const qi = lq.querySelector('input'); qi.checked = st.s5r.rails; qi.addEventListener('change', () => { st.s5r.rails = qi.checked; st.s5d.pose = [0, 0]; if (st.s5ctl) st.s5ctl.cancel(); invalidate(false); }); sl.appendChild(lq); mkS5('s5RailW', 'Stair rails: width (px, 2-5)', 2, 5, 1, () => st.s5r.railW, (v) => { st.s5r.railW = v; }); mkS5('s5StairLen', 'Stair length (x the DAC stair; 4 tile rows = 1)', 0.25, 1, 0.25, () => st.s5r.stairLen, (v) => { st.s5r.stairLen = v; }); } // V6: another scene (the cache key carries it), so another set of frames; Off = the V2-V5 scene of the mock; V7.3: the treads are a tone of that slope
    { const lt = document.createElement('label'); lt.className = 'tg'; lt.innerHTML = '<input type="checkbox" id="t-s5Talud"><span>Talud (Cam 9: the walls lean and the pillars are wide at the top and thin at the base)</span>'; if (NO_MODES) lt.hidden = true;
      const ti = lt.querySelector('input'); ti.checked = st.s5t.on; ti.addEventListener('change', () => { st.s5t.on = ti.checked; st.s5d.pose = [0, 0]; if (st.s5ctl) st.s5ctl.cancel(); invalidate(false); }); sl.appendChild(lt);
      const lp = document.createElement('label'); lp.className = 'sl'; lp.innerHTML = '<span>Talud: pillar base (shaft width / cap width)</span><output id="o-s5TaludPillar"></output><input type="range" id="s-s5TaludPillar" min="0.3" max="1" step="0.05">'; if (NO_MODES) lp.hidden = true;
      const pi = lp.querySelector('input'), po = lp.querySelector('output'); pi.value = st.s5t.pillar; po.textContent = st.s5t.pillar; pi.addEventListener('input', () => { po.textContent = pi.value; }); pi.addEventListener('change', () => { st.s5t.pillar = +pi.value; po.textContent = st.s5t.pillar; st.s5d.pose = [0, 0]; if (st.s5ctl) st.s5ctl.cancel(); invalidate(false); }); sl.appendChild(lp);
      const lo = document.createElement('label'); lo.className = 'tg'; lo.innerHTML = '<input type="checkbox" id="t-s5TaludOverlap"><span>Continuous wall under the pillars (the pillar stands on its wall: no notch beside the shaft)</span>'; if (NO_MODES) lo.hidden = true;
      const oi = lo.querySelector('input'); oi.checked = st.s5t.overlap; oi.addEventListener('change', () => { st.s5t.overlap = oi.checked; st.s5d.pose = [0, 0]; if (st.s5ctl) st.s5ctl.cancel(); invalidate(false); }); sl.appendChild(lo);
      const lw = document.createElement('label'); lw.className = 'sl'; lw.innerHTML = '<span>Talud: walls (lean of the wall tiles, 1 = 2 px a side)</span><output id="o-s5TaludWall"></output><input type="range" id="s-s5TaludWall" min="0" max="2" step="0.5">'; if (NO_MODES) lw.hidden = true;
      const wi = lw.querySelector('input'), wo = lw.querySelector('output'); wi.value = st.s5t.wall; wo.textContent = st.s5t.wall; wi.addEventListener('input', () => { wo.textContent = wi.value; }); wi.addEventListener('change', () => { st.s5t.wall = +wi.value; wo.textContent = st.s5t.wall; st.s5d.pose = [0, 0]; if (st.s5ctl) st.s5ctl.cancel(); invalidate(false); }); sl.appendChild(lw);
      const ls = document.createElement('label'); ls.className = 'tg'; ls.innerHTML = '<input type="checkbox" id="t-s5TaludSub"><span>Talud on the floor steps (sub-terrace and terrace sides lean)</span>'; if (NO_MODES) ls.hidden = true;
      const si = ls.querySelector('input'); si.checked = st.s5t.sub; si.addEventListener('change', () => { st.s5t.sub = si.checked; st.s5d.pose = [0, 0]; if (st.s5ctl) st.s5ctl.cancel(); invalidate(false); }); sl.appendChild(ls); mkS5('s5TaludSubK', 'Talud: floor steps (lean, 1 = 2 px a side)', 0, 2, 0.5, () => st.s5t.subK, (v) => { st.s5t.subK = v; }); } // V7: another scene (the cache key carries it), so another set of frames; Off = the V6 scene, pixel for pixel; the slider is the first of the talud groups (README 1.8)
    const lf = document.createElement('label'); lf.className = 'tg'; lf.innerHTML = '<input type="checkbox" id="t-stageFollow"><span>Follow the hero (Cam 6)</span>'; if (NO_MODES) lf.hidden = true;
    const fi = lf.querySelector('input'); fi.checked = st.follow; fi.addEventListener('change', () => { st.follow = fi.checked; if (st.follow) st.panX = st.panY = st.yawOff = st.pitchOff = 0; invalidate(false); }); sl.appendChild(lf);
    for (const [id, label, d] of [['stagePrev', '‹ Previous room', -1], ['stageNext', 'Next room ›', 1]]) {
      const r = document.createElement('div'); r.className = 'row'; r.innerHTML = `<button id="${id}">${label}</button>`; if (NO_MODES) r.hidden = true; r.querySelector('button').addEventListener('click', () => stageJump(d)); sl.appendChild(r);
    }
    { const lm = document.createElement('label'); lm.className = 'sl'; lm.innerHTML = '<span>Maqueta room</span> <select id="maqLamRoom"></select>'; if (NO_MODES) lm.hidden = true; lm.querySelector('select').addEventListener('change', (e) => maqLamGo(+e.target.value)); sl.appendChild(lm); } // STAGE 3 · MAQUETA 5F (reading): the 20 rooms (filled when the data is decoded)
    { // M2c: the WINDOW list (own elements, hidden outside a window of mode 3): a row per zone, the order of the marks is the order of the window
      const r = document.createElement('div'); r.className = 'row'; r.id = 'stageWinRow'; r.hidden = true; r.innerHTML = '<span>Window (click to add / remove; the order is the route, the first is where the hero starts)</span><div id="stageWindow"></div><button id="stageWinDefault">Default window</button><div id="stageWinHelp"></div>';
      r.querySelector('#stageWinDefault').addEventListener('click', () => stageWinDefault()); sl.appendChild(r);
    }
  }

  function draw() {
    raf = 0; st.draws = (st.draws || 0) + 1; // (a counter for the tests: the frame at rest of a pan is drawn asynchronously)
    if (S && S.maqueta && !maqLamOn()) S = null; // the stand-in of the maqueta example is not a shape of the other examples
    if (maqLamOn()) { drawMaqLam(); return; } // STAGE 3 · MAQUETA 5F (reading): its own frame, nothing of the DAC3 pipeline
    if (S && S.pocket && S.pocketYaw !== baseYaw()) S = null; // a pocket is composed for ONE camera axis: any way of changing the camera (preset, scenario, mode, manifest, Stage preset) that changes the base yaw rebuilds it (a world shape does not depend on the yaw)
    if (S && S.stageBorder && (S.stageBorder.yaw !== baseYaw() || S.stageBorder.tilesPerH !== st.stage.tilesPerH)) S = null; // the border depends on the camera axis (the camera side) and on the unit: a preset change or a new unit rebuilds it
    if (S && E.objectsTest && E.objectsTest.rebuildOnMove) S = null; // (MUTATION rebuildOnMove, tests only: the shape rebuilt on every frame, which the hero's move must never do)
    if (S && (S.planeKey || '') !== planeKey()) S = null; // C2: the planes belong to the room of the hero, its yaw and the unit
    if (S && S.stageVolumes && (S.stageVolumes.tilesPerH !== st.stage.tilesPerH || (S.stageVolumes.exag || 1) !== st.stage.exag)) S = null; // the roofs are measured in H: a new unit rebuilds them
    P.pocketYaw = baseYaw();
    const raw = packs[st.pack].pack, fl = E.hasFloors(raw); // a floors package (crystallizer 5): the shape is the one of the selected layer (the exterior in the stack and cutaway views)
    if (!S) {
      const pack = fl ? E.floorPack(raw, st.floors === 'single' ? st.layer : 0) : raw;
      try {
        S = (stageShape() ? E.s3.shape : E.shape)(pack, shapeP(), fl ? null : sliceSpec()); // STAGE CONSTRUCTOR (fork of DAC, stage_s3_fork_go.md): mode 3 builds its shape with the clone E.s3.shape; modes 1, 2, 4 (and 5, 6) keep E.shape
        if (!fl && stageShape()) { // PR Q5 (P7): the stairs of the hero's LEGO room get risers 1 / m (longer, never taller); the carve needs m before it runs, so the shape is rebuilt ONCE when it changes (the same pattern as the yaw flip)
          const sr = legoOn() && !(E.legoTest && E.legoTest.noStairStretch) ? orientRoom() : null, tt = sr ? E.s3.lego.terraces(S, P, sr, baseYaw()) : [], mm = tt.length >= 2 ? E.s3.lego.mOf(tt, P.terraces) : 1, want = mm >= 2 ? { room: sr.id, m: mm } : undefined, have = P.stairStretch;
          if (!((!want && !have) || (want && have && want.room === have.room && want.m === have.m))) { P.stairStretch = want; S = null; invalidate(true); return; } }
        if (!fl && stageZonesOn()) buildStageZones(S); // M2b: the zone map of the PNG, before anything of mode 3 reads the zones
        if (!fl && stageOn() && st.win && st.stage.blockedList && st.stage.blockedList.length) S.stageBlocked = E.stage.applyBlocked(S, st.stage.blockedList); // PR profiles-mockup: the declared blocked rectangles of a mockup, before anything reads the walkable tiles
        if (!fl && borderOn()) E.border.apply(S, { type: st.stage.border, tilesPerH: st.stage.tilesPerH, yaw: baseYaw(), test: E.borderTest }); // S2: right after the shape, before anything reads the levels
        if (!fl && volumesOn()) E.volumes.apply(S, { list: st.stage.volumeList, tilesPerH: st.stage.tilesPerH, exag: st.stage.exag, test: E.volumesTest }); // S4b: after the border (a volume on the border's water is skipped), before anything reads the levels
        if (!fl && legoOn()) { S.legoMidH = Float32Array.from(S.fine, (l) => S.levelH[l]); /* PR Q2: the ground before the lego, for the planes (the lego stretches the base only) */ const lr = orientRoom(); if (lr) S.legoInfo = E.s3.lego.apply(S, P, { room: lr, yaw: baseYaw(), treatment: legoMode(), tilesPerH: st.stage.tilesPerH, cakeLego: st.stage.cakeLego || 'rest' }); if (lr && S.legoInfo && S.legoInfo.yawFlip && st.stage.legoFlip !== lr.id) { st.stage.legoFlip = lr.id; S = null; invalidate(true); return; } } // PR lego (L2'): the heights of the walkable levels of the hero's room by terrace (DAC3 only), BEFORE the planes so the scenery reads the new heights; Mid never gets here
        if (!fl && frameNbOn()) { const fr = orientRoom(); if (fr) E.s3.frame.apply(S, P, { room: fr, yaw: baseYaw(), treatment: legoMode(), tilesPerH: st.stage.tilesPerH }); } // PR pend P4: the neighbouring rooms as real ground (their own lego), before the planes, which then skip their tiles
        if (!fl && planesOn()) { const pr = orientRoom(); if (pr) ((frameNbOn() && S.frameNb) || (legoOn() && S.legoMidH) ? E.s3.planes : E.planes).apply(S, { room: pr, yaw: baseYaw(), tilesPerH: st.stage.tilesPerH, exag: st.stage.exag, avoidPath: !!st.stage.planesAvoidPath, skip: frameNbOn() && S.frameNb ? S.frameNb.skip : undefined, midH: legoOn() && S.legoMidH && !(E.legoTest && E.legoTest.planesOnLego) ? S.legoMidH : undefined, test: E.planesTest }); } // C2: the planes of the hero's room, after the border and the volumes
        if (!fl && onlyFrontOn()) { const ofr = orientRoom(); if (ofr) E.s3.frame.hideFront(S, ofr, baseYaw(), st.stageRooms); } // PR Q4: the window rooms between the camera and the hero's room are not drawn (void: visual only)
        if (!fl && platDebugOn() && S.rooms) { const ptb = orientTable(), pr = E.s3.platforms.compute(S.rooms, { only: st.stageRooms, yawOf: (r) => (ptb && ptb.byId.get(r) ? ptb.byId.get(r).yaw : 0) }); S.platDebug = { platforms: pr.platforms, flow: pr.flow || null, rooms: pr.rooms, mapW: pr.W, counts: pr.counts }; S.platDebug.flow = new Map(); for (const [rid, v] of pr.rooms) for (const t of Object.keys(v.flow)) S.platDebug.flow.set(rid + '|' + t, v.flow[t]); } // PR Q3: the platforms of the window's rooms (DAC3 transcription of the user's SequenceA), debug overlay only
        if (!fl && legoOn() && S.legoInfo) E.s3.lego.scenery(S, P, {}); // PR lego (L4, DOWN): the far wall falls with the room
        if (!fl && vertOn()) { const vr = orientRoom(); if (vr) S.vertInfo = E.s3.vert.apply(S, P, { room: vr, yaw: baseYaw(), tilesPerH: st.stage.tilesPerH }); } // PR verticality (D-V1): re-height of the walkable levels of the hero's room, only in DAC3, after the planes (which read the heights of the room: the multiset does not change)
        if (!fl) S.planeKey = planeKey();
        if (fl) E.floors.prepare(S, raw, P, st.floors === 'single' ? st.layer : 0);
        if (fl && P.backdrop && E.backdrop && st.floors === 'single' && st.layer > 0 && st.preset === 'isoE') E.backdrop.apply(S, P, raw, st.layer); // Floor backdrop (crystallizer 5, Option 2, phase 1): a band of the mountain behind the floor
        if (S.sliceInfo && S.sliceInfo.warnings.length) message([...(pack.warnings || []), ...S.sliceInfo.warnings].join(' '));
      } catch (e) { message(e.message); S = (stageShape() ? E.s3.shape : E.shape)(pack, shapeP(), null); }
      buildRoomChips(); buildFloorChips(); buildMacroChips();
      if (st.roomsGone) { st.roomsGone = false; applyDacRule(); refreshMessage(); invalidate(true); return; }
      if (S.types && applyDacRule()) { invalidate(true); return; } // the classification of a new source / preset / parameters is known only now: if the rule gives other switches than the ones set before it, one more build (the usual case: nothing changes)
      st.rooms = S.rooms ? { ms: S.rooms.ms, total: Object.values(S.rooms.ms).reduce((x, y) => x + y, 0) } : null;
    }
    const incursion = computeIncursion(); O.incursion = incursion;
    if (!NO_MODES) { // CHAIN VIEW (D23): the rooms the routes cross, derived from the routes of the shape just built; a change rebuilds the shape ONCE (the routes of the rebuilt shape are the same: the walking graph is built before the flattening)
      const sig = st.modeId === 'rooms' && dacChainOn() ? chainSig() : '';
      if (sig !== (P.chainKey || '')) {
        if (P.chainIds || S.chain) { P.chainIds = null; P.chainSeqs = null; P.chainGoals = null; P.dioPlan = null; P.chainTypes = null; P.chainBlocked = null; P.chainInfo = null; P.chainKey = ''; P.chainFail = ''; invalidate(true); return; } // the shape in hand is flattened: back to the whole one first
        P.chainKey = sig; P.chainFail = '';
        if (sig) {
          const gl = chainGoals(), res = DAC().roomTypes.roomChain(S, P, gl.stake, gl.goal, P.chainNodes === 'room' ? 'room' : undefined, gl.subs);
          if (res.fail) P.chainFail = res.fail;
          else {
            const tp = DAC().roomTypes.chainTypes(S, P, res, st.roomRule, gl.stake, gl.goal), wk = DAC().roomTypes.chainWalk(S, P, res, gl.stake, gl.goal);
            P.chainIds = [...new Set(res.rooms)].sort((a, b) => a - b); P.chainSeqs = [res.pieces]; P.chainGoals = res.goalTiles && res.goalTiles.length ? res.goalTiles.slice() : [gl.stake, gl.goal]; P.chainBlocked = res.blocked; P.chainTypes = tp.map; P.chainInfo = { rooms: res.rooms, pieces: res.pieces.length, blocked: res.blocked.length, bridges: res.bridges, cut: res.cut, unblocked: res.unblocked, shortest: res.shortest, counts: tp.counts, v164: tp.v164, route: tp.route, relabeled: tp.relabeled, rule: st.roomRule, walkOk: wk.ok, walkLen: wk.length, repeated: res.repeated, terraces: tp.terraces, k: res.k || 0, steps: res.steps !== undefined ? res.steps : res.pieces.length - 1, maxSteps: res.maxSteps, baseSteps: res.baseSteps, visits: res.visits || res.pieces.length, maxUses: res.maxUses, skipped: res.skipped || [] };
            P.dioPlan = null; P.dioSummary = null;
            if (P.dioChain && P.dioChain !== 'off') { // DIORAMA IN THE CHAIN VIEW (D30): the plan is made on the whole shape; a Diorama that does not qualify is drawn as Ascension (labels only)
              const TT = DAC().roomTypes, ty0 = S.types, typeOf = (r) => (tp.map.has(r) ? tp.map.get(r).type : (ty0.rooms.get(r) || {}).type), goals = res.goalTiles && res.goalTiles.length ? res.goalTiles : [gl.stake, gl.goal];
              const dp = TT.dioPlan(S, P, { chainIds: P.chainIds, pieces: res.pieces, goals, typeOf }); P.dioPlan = dp;
              for (const r of dp.demoted) { const v = res.rooms.filter((x) => x === r).length; tp.map.set(r, { type: TT.ASCENSION, up: false }); if (P.chainInfo.counts.Dio >= v) { P.chainInfo.counts.Dio -= v; P.chainInfo.counts.Asc += v; } }
              P.dioSummary = { mode: dp.mode, cap: dp.cap, total: dp.items.length, eligible: dp.eligible.length, why: dp.why, items: dp.items.map((q) => ({ room: q.room, eligible: q.eligible, perim: q.perim, shift: q.shift, bridge: q.bridgeLen, why: q.why, type: q.type, natural: q.natural, step: q.step, structure: q.structure, ring: q.ring, bridgeLens: q.bridgeLens, asc: q.ascEntry, flat: q.prof && q.prof.flat ? q.prof.flat.tiles : 0, kept: q.prof && q.prof.flat ? q.prof.flat.kept : 0, hito: q.prof && q.prof.hito ? q.prof.hito.tiles.length : 0 })) };
            }
            invalidate(true); return;
          }
        }
      }
    }
    { // ASCENSION GATE (D28): the faces crossed by a drawn route (objective -> stake) are gate faces that stay open when `ascGate` > 0; the routes exist only once the shape is built, so a change of them rebuilds the shape ONCE (the routes of the rebuilt shape are the same)
      const want = !!(P.ascWalls && P.ascGate > 0 && S && S.roomMap && S.ascWalls); let set = null, key = '';
      if (want) { set = new Set(); const fw = S.mapW, W = S.W, mi = (t) => (((t / W) | 0) + S.oy) * fw + (t % W) + S.ox;
        for (const ob of incursion.objectives) if (ob.route) for (let k = 0; k + 1 < ob.route.length; k++) { const q = ob.route[k], r = ob.route[k + 1]; if (Math.abs((q % W) - (r % W)) + Math.abs(((q / W) | 0) - ((r / W) | 0)) !== 1) continue; if (!(S.roomMap[q] > 0) || !(S.roomMap[r] > 0) || S.roomMap[q] === S.roomMap[r]) continue; const m1 = mi(q), m2 = mi(r); set.add(Math.min(m1, m2) + '_' + Math.max(m1, m2)); }
        key = [...set].sort().join(','); }
      if (key !== P.ascRouteKey) { P.ascRouteKey = key; P.ascRouteFaces = want ? set : null; if (want) { invalidate(true); return; } }
    }
    $('#incInfo').innerHTML = (incursion.lines.join('<br>') || (inc.mode ? '' : 'No stake or objectives.')) + (incursion.roomLines.length ? (incursion.lines.length ? '<br>' : '') + incursion.roomLines.join('<br>') : '');
    const volOn = !!(E.volume && E.volume.has(raw) && st.macro !== 'off'), volView = volOn && view().kind === 'ortho', mvk = { kind: st.macro, floor: st.macroFloor }; // crystallizer 6: the volume view is ONE panel, orthographic cameras only (Cam 6 / 7 show the heightmap)
    if (volView) O.incursion = null; // no stake, objectives or route in the volume view
    const s5View = !volView && s5ViewOn(), techs = volView || s5View ? ['box'] : st.mode === 'compare' ? ALL_TECH : [st.tech]; // Stage 5, Cam 9: ONE panel, the 2.5D scene
    if (hybridOn() && !volView) { E.s3.edge.yaw = baseYaw(); for (let ti = 0; ti < techs.length; ti++) if (techs[ti] === 'box') techs[ti] = 'Ah'; } // the technique id of the hybrid edge (DAC3)
    const stage = $('#stage'); stage.dataset.n = techs.length;
    while (stage.children.length < techs.length) {
      const f = document.createElement('figure'); f.innerHTML = '<canvas></canvas><figcaption></figcaption>'; stage.appendChild(f);
    }
    [...stage.children].forEach((f, i) => { f.hidden = i >= techs.length; });
    // one camera for every panel: the same scale (px per tile, fitted to the first panel) around the same point of the map
    const multi = fl && st.floors !== 'single' && view().kind !== 'persp'; // the stack and the cutaway are orthographic only: Cam 6 shows the selected floor
    const FLS = multi ? E.floors.layers(S, raw, P, view(), st.floors, !!st.dragging) : null; O.incursion = FLS ? null : O.incursion; st.floorsLayers = FLS;
    const f0 = stage.children[0]; st.persH = f0.clientHeight; st.fitSc = volView ? E.volume.fitScale(raw, view(), f0.clientWidth, f0.clientHeight) : E.fitScale(S, P, view(), f0.clientWidth, f0.clientHeight); // persH: the first panel's height, so Cam 6 has one camera for every panel
    stageBeforeDraw(); // mode 3 with a window: the hero, the tracking zoom and O.hero (O.hero = null everywhere else)
    if (st.dioFocus && !volView && focusDio(st.dioFocus)) st.dioFocus = null; // a prototype frames its host once the plan exists (before the view is read below)
    const token = ++drawToken, v = view(), t0 = st.t0 || performance.now();
    const lateKey = (t) => (t === 'B' ? 'Bready:' + P.radius + ':' + P.anchor : 'Cready:' + E.curves.key(P)), late = techs.filter((t) => (t === 'B' || t === 'C') && (!S.cache[lateKey(t)] || (FLS && FLS.dirty))), needB = late.length > 0; // B and C: the first draw is the slow one, painted after the other panels
    const paint = (t, i) => {
      const f = stage.children[i], cv = f.querySelector('canvas'), pend = f.querySelector('.pending');
      if (pend) pend.remove();
      if (volView) { const r = E.volume.render(cv, raw, mvk, v, O); st.volStats = r.stats; f.querySelector('figcaption').innerHTML = `<b>Macroform · ${MACRO_NAMES[st.macro] || st.macro}${st.macro === 'cut' ? ' ' + st.macroFloor : ''}</b><span>${r.faces} faces (${r.stats.top} tops, ${r.stats.side} sides, ${r.stats.cutFaces} section) · ${r.ms.toFixed(0)} ms</span>`; return; }
      if (s5View && maqOn()) { const d = maqData(), cap = f.querySelector('figcaption'); st.s5geo = null; // PROTO MAQUETA 5F: the maqueta's own data through the flat painter (src/s5/maqueta.js); no scene of the DAC3 window, no hero, route or guide
        if (!d) { E.s5.paint.empty(cv); cap.innerHTML = `<b>Proto maqueta 5F</b><span>${st.maqErr || 'decoding the data…'}</span>`; st.s5Stats = null; return; }
        if (capasEx()) { const et = maqLab(); if (!et) { E.s5.paint.empty(cv); cap.innerHTML = `<b>Proto maqueta 5F · capas (fondo)</b><span>${st.maqErr || 'decoding the data…'}</span>`; st.s5Stats = null; return; }
          if (pinEx()) { const cs = capasScene(d, et), pv = ptState(cs), V = ptV(); ptWire(); if (st.ptWant) { pv.preset = st.ptWant; pv.plano = pv.preset === 'modelo1'; st.ptWant = null; if (pv.preset === 'pintura') pv.combo = 'none'; else if (pv.preset === 'profundidad' && pv.combo === 'none') pv.combo = 'c2_base'; } pv.wantCombo = V.wanted(pv); V.ensure(pv, pv.wantCombo); ptRefresh();   // P7: the layer panel (the live depth pass of P5 is not used here)
            if (!pv.ready) { E.s5.paint.empty(cv); cap.innerHTML = `<b>Proto maqueta 5F \u00b7 pintura (capas)</b><span>${pv.error ? 'error: ' + pv.error : (pv.progress || 'preparing the layers\u2026')}</span>`; st.s5Stats = null; return; }
            const r = V.render(cv, pv, s5v()), slot = pv.combos[V.wanted(pv)], nl = V.order(pv).length; st.s5Stats = { maqueta: true, capas: true, pintura: true, preset: pv.preset, combo: pv.combo, layers: nl, w: r.w, h: r.h, scale: r.scale, ms: r.ms, comboReady: !!(slot && slot.status === 'ready') };
            cap.innerHTML = `<b>Proto maqueta 5F \u00b7 pintura (capas)</b><span>${V.PRESETS.find((p) => p.id === pv.preset).label} \u00b7 ${pv.layers.length} painted layers${slot && slot.status === 'ready' ? ' + ' + slot.layers.length + ' depth layers (' + pv.combo + ')' : ''}${pv.progress ? ' \u00b7 ' + pv.progress : ''} \u00b7 ${r.w} x ${r.h} px \u00b7 x${+r.scale.toFixed(2)} \u00b7 composite ${r.ms.toFixed(0)} ms</span>`; return; }
          if (s5DepthOn() && E.s5.maqueta.depthin && maqDepthPaint(cv, cap, d, et)) return;   // P5: the depth pass on the window of a room (Off = the frame below, as before)
          const cs = capasScene(d, et), sc = cs.sc, r = E.s5.maqueta.render(cv, sc, s5v(), O); st.s5Stats = { maqueta: true, capas: true, conv: sc.conv, w: r.w, h: r.h, scale: r.scale, painted: r.painted, cached: r.cached, cells: [d.Wc, d.Hc], pillars: sc.pillars.length };
          cap.innerHTML = `<b>Proto maqueta 5F · capas (fondo)</b><span>5 layers converted one by one to Cavalier 71 (back plane): floor ${cs.n.piso} · labels ${cs.n.etiquetas} · walls ${cs.n.muros} (+ ${cs.n.rails} rails) · stairs ${cs.n.escaleras} · pillars ${cs.n.pilares} · ${r.w} x ${r.h} px · x${+r.scale.toFixed(2)} · ${r.painted} painted px · ${r.cached ? 'cached' : r.ms.toFixed(0) + ' ms'}</span>`; return; }
        const sc = maqScene(d, st.s5x.conv), r = E.s5.maqueta.render(cv, sc, s5v(), O), fp = sc.paint; st.s5Stats = { maqueta: true, conv: sc.conv, w: r.w, h: r.h, scale: r.scale, painted: r.painted, cached: r.cached, cells: [d.Wc, d.Hc], pillars: sc.pillars.length };
        cap.innerHTML = `<b>Proto maqueta 5F</b><span>${d.Hc} x ${d.Wc} cells (1 cell = 1 tile = 8 px) · ${sc.pillars.length} pillars · ${r.w} x ${r.h} px · x${+r.scale.toFixed(2)} · ${r.painted} painted px · ${r.cached ? 'cached' : r.ms.toFixed(0) + ' ms'}</span>`; return; }
      if (s5View) { const rm = s5Room(), un = s5UnionOn(); if (s5SceneWait(un ? st.stageRooms.slice() : rm)) { f.querySelector('figcaption').innerHTML = `<b>Stage 5 · 2.5D scene</b><span>computing the model of technique ${s5Tech()}…</span>`; return; } const sc = s5SceneOf(rm), cap = f.querySelector('figcaption'), tag = un ? 'rooms ' + st.stageRooms.join(' · ') : 'room ' + rm;
        if (!sc || sc.error) { st.s5geo = null; E.s5.paint.empty(cv); cap.innerHTML = `<b>Stage 5 · 2.5D scene</b><span>${sc ? sc.error : 'no room under the hero'}</span>`; return; }
        const hc = st.s5g.on ? s5HeroCell(sc) : null, rt = st.s5g.on ? s5RouteTiles() : null, rs = sc.routeStretch, here = (t) => !!rt && (un ? st.stageRooms.includes(S.roomMap[t]) : S.roomMap[t] === rm), guide = (r, fr) => { st.s5geo = { sc, x: r.x, y: r.y, s: r.scale, org: r.org, shift: fr ? fr.shift : null }; const FA = s5FlowOn() ? s5FlowGet() : null, dm = FA ? E.s5.paint.doorMarks(sc, FA.doors, [S.ox, S.oy]) : []; if (st.s5g.on || dm.length) E.s5.paint.overlay(cv, sc, st.s5geo, { route: st.s5g.on && !!rs, entry: rt && here(rt[0]) ? 'stake' : 'in', exit: rt && here(rt[rt.length - 1]) ? 'goal' : 'out', hero: fr ? null : hc, heroScale: s5HeroScale(), doors: dm }); return dm.length; }; // V4: the guide over the scene (route, entry and exit, the hero in the flat frame); the click resolves on the same geometry
        if (un) { const hf = s5HeroCell(sc), v5 = s5v(); if (hf && !v5.moved && v5.zoom > 1) { const fp = E.s5.paint.followPan(sc, hf, cv.clientWidth, cv.clientHeight, v5.zoom); v5.panX = fp.panX; v5.panY = fp.panY; } } // V8: the window is wider than the panel: zoomed in, the view follows the hero until the user drags it
        if (s5DepthOn()) { // V3: the pass for the pose the pointer is on; until it is ready the flat scene stays on the panel (the pass runs in time slices, the page does not block)
          const [tx, ty] = st.s5d.pose, fr = s5ctl().request(sc, E.s5.paint.flatOf(sc), tx, ty, st.s5d.light, hc, s5ReqOpts()), sts = s5ctl().status();
          if (fr) { const r = E.s5.paint.renderFrame(cv, sc, fr, s5v(), O); const nd = guide(r, fr); st.s5Stats = { doors: nd, room: rm, union: un, w: r.w, h: r.h, scale: r.scale, painted: r.painted, cached: true, depth: true, pose: [tx, ty], shown: fr.pose, exact: sts.exact, ms: fr.ms, frames: sts.frames, busy: sts.busy };
            cap.innerHTML = `<b>Stage 5 · 2.5D scene + depth pass · ${tag}</b><span>pose (${tx}, ${ty})${sts.exact ? '' : ' · nearest ready (' + fr.pose.join(', ') + ')'} · ${r.w} x ${r.h} px · x${+r.scale.toFixed(2)} · pass ${fr.ms.toFixed(0)} ms${sts.busy ? ' · preparing the other poses (' + sts.ready + ' of 6)' : ''}${s5DoorLegend(nd)}</span>`; return; }
          const r = E.s5.paint.render(cv, sc, s5v(), O); const nd = guide(r, null); st.s5Stats = { doors: nd, room: rm, union: un, w: r.w, h: r.h, scale: r.scale, painted: r.painted, cached: r.cached, depth: false, pose: [tx, ty], busy: true };
          cap.innerHTML = `<b>Stage 5 · 2.5D scene · ${tag}</b><span>depth pass: computing pose (${tx}, ${ty})…${s5DoorLegend(nd)}</span>`; return; }
        const r = E.s5.paint.render(cv, sc, s5v(), O); const nd = guide(r, null); st.s5Stats = { doors: nd, room: rm, union: un, w: r.w, h: r.h, scale: r.scale, painted: r.painted, cached: r.cached };
        cap.innerHTML = `<b>Stage 5 · 2.5D scene · ${tag}</b><span>${r.w} x ${r.h} px · x${+r.scale.toFixed(2)} · ${r.painted} painted px · ${r.cached ? 'cached' : r.ms.toFixed(0) + ' ms'}${s5DoorLegend(nd)}</span>`; return; }
      const r = FLS ? E.renderLayers(cv, FLS.list, P, t, v, O) : E.render(cv, S, P, t, v, O);
      f.querySelector('figcaption').innerHTML = `<b>${(TECH.find((x) => x[0] === t) || [t, 'Hybrid edge'])[1]}</b><span>${r.polys} polys · ${r.walls} walls · ${r.verts} verts · ${r.ms.toFixed(0)} ms</span>`;
      if (t === 'B' || t === 'C') S.cache[lateKey(t)] = true;
    };
    if (O.sliced && !FLS && !volView && !s5View && techs.length === 1 && !O.contract && !O.hero && v.kind !== 'persp' && !late.includes(techs[0])) { slicedFrame(techs[0], v, techs, token, t0); return; } // PR F1': the exact frame in slices (the others: the monolithic frame below)
    slCancel(); // (a frame of the sliced option that was pending belongs to a state that is gone)
    const surv = {}, survOf = (t, now) => { if (t !== 'box' && techs.includes(t) && (now || !late.includes(t))) surv[t] = E.stairSurvival(S, P, t); };
    techs.forEach((t, i) => {
      if (late.includes(t)) { // painted after the other panels: the first draw of B and C is the slow one
        const f = stage.children[i], cv = f.querySelector('canvas'), ctx = cv.getContext('2d'), dpr = window.devicePixelRatio || 1;
        cv.width = f.clientWidth * dpr | 0; cv.height = f.clientHeight * dpr | 0; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#171424'; ctx.fillRect(0, 0, cv.width, cv.height);
        if (!f.querySelector('.pending')) { const d = document.createElement('div'); d.className = 'pending'; d.textContent = 'computing…'; f.appendChild(d); }
        f.querySelector('figcaption').innerHTML = `<b>${(TECH.find((x) => x[0] === t) || [t, 'Hybrid edge'])[1]}</b><span>computing…</span>`;
      } else paint(t, i);
    });
    for (const t of techs) survOf(t);
    const firstMs = performance.now() - t0;
    st.timing = { cold: !!st.cold, first: firstMs, all: needB ? null : firstMs, techs: techs.slice() };
    const finish = () => {
      if (token !== drawToken || !S) return;
      if (needB) { techs.forEach((t, i) => { if (late.includes(t)) paint(t, i); }); for (const t of late) survOf(t, true); st.timing.all = performance.now() - t0; }
      info(surv, techs); $('#busy').hidden = true;
    };
    if (needB) { info(surv, techs); requestAnimationFrame(() => setTimeout(finish, 0)); } else finish();
  }
  function roomsSliceText() {
    const g = S.roomGates; if (!g) return '';
    const sl = g.slice, ramps = `${g.sites} ramps` + (g.patchSites ? ` (${g.patchSites} patch, blue)` : '');
    return sl ? ` · slice connections: ${sl.kept} from the global tree + ${sl.patch} patch (components ${sl.componentsBefore} -> ${sl.componentsAfter} among ${sl.nodes} cores) · ${ramps}` : ` · ${ramps}`;
  }
  function walkText() {
    const w = S.walkInfo; if (!w) return '';
    const land = S.landTiles, pr = w.problems;
    let t = `<br><b>Walkable</b> ${w.walkable} tiles (${(w.walkable / land * 100).toFixed(0)}% of the ${S.slice ? 'slice' : 'land'}) · isolated: ${w.isolatedRegions} region${w.isolatedRegions === 1 ? '' : 's'}, ${w.isolatedTiles} tiles (under ${w.limit}, decorative) · edge problems: ${pr.length} region${pr.length === 1 ? '' : 's'}${pr.length ? ' (' + pr.map((p) => p.size).join(', ') + ')' : ''}`;
    if (S.isoRampsDropped) t += ` · ${S.isoRampsDropped} ramps not built (they would end in isolated terrain)`;
    for (const p of pr.slice(0, 5)) t += `<br>&nbsp;&nbsp;edge problem: ${p.size} tiles around (${p.at}), x ${p.box[0]}..${p.box[2]}, y ${p.box[1]}..${p.box[3]}, separated by ${p.causes.slice(0, 3).map(([c, k]) => `${c} (${k})`).join(', ') || p.cause}`;
    return t;
  }
  function connText() {
    const c = S.connInfo; if (!c) return '';
    let t = ` · tree connections walkable: ${c.ok + c.recomputed} of ${c.total}` + (c.recomputed ? ` (${c.recomputed} recomputed over the carved graph, same crossing cost)` : '') + (c.unresolved ? `, <b>${c.unresolved} NOT walkable</b>` : '');
    if (c.unresolved) t += ': ' + c.list.slice(0, 4).map((x) => `(${x.from}) -> (${x.to}) stops at (${x.at[0]}) -> (${x.at[1]}): ${x.reason}`).join('; ');
    const v = S.stairInfo.variants; if (v && v.length > 1) t += ` · ramp variants: ${v.map((k, i) => (i ? S.stairInfo.variantLabels[i] : 'as planned') + ' ' + k).join(', ')}` + (S.unmerged ? ` · ${S.unmerged} pairs not merged (own ramp)` : '');
    return t;
  }
  function contractText() { // counts of the pieces drawn per kind (switch "Art contract")
    const ci = S.contractInfo; if (!O.contract || !ci) return '';
    return shownTechs().filter((t) => ci[t]).map((t) => { const c = ci[t];
      return ` · <b>Art contract</b> (${t === 'box' ? 'Box' : t}): body low ${c.body.low} · mid ${c.body.mid} · high ${c.body.high} · masonry ${c.body.masonry} · edge ${c.body.edge}; wrapper drop ${c.wrapper.drop} · border ${c.wrapper.border} · shore ${c.wrapper.shore}; footprint ${c.footprint}; props trees ${c.trees} · landmarks ${c.landmarks}${c.faded ? ` (${c.faded} faded)` : ''}`; }).join('');
  }
  /* crystallizer 5: the Floors chips (Exterior / Floor 1 / Floor 2: single-floor view only) and the info line of a floors package */
  /* crystallizer 6: the Macroform selector and its floor chips (the horizontal cut at floor 1 / 2 / 3) */
  function buildMacroChips() {
    const raw = packs[st.pack] && packs[st.pack].pack, on = !!(E.volume && E.volume.has(raw)), box = $('#macro'); box.hidden = !on; if (!on) return;
    $('#macroView').value = st.macro;
    const chips = $('#macroChips'); chips.hidden = st.macro !== 'cut'; chips.innerHTML = '';
    raw.macro.floors.forEach((f) => {
      const b = document.createElement('button'); b.className = 'chip' + (st.macroFloor === f.id ? ' on' : ''); b.textContent = 'Floor ' + f.id; b.dataset.id = f.id; b.dataset.macroFloor = f.id;
      b.addEventListener('click', () => { st.macroFloor = f.id; buildMacroChips(); invalidate(false); }); chips.appendChild(b);
    });
  }
  function buildFloorChips() {
    const raw = packs[st.pack] && packs[st.pack].pack, on = E.hasFloors(raw), box = $('#floors'); box.hidden = !on; if (!on) return;
    $('#floorsView').value = st.floors;
    const chips = $('#floorChips'); chips.hidden = st.floors !== 'single'; chips.innerHTML = '';
    [['Exterior', 0], ...raw.floors.map((f) => [f.name, f.id])].forEach(([label, k]) => {
      const b = document.createElement('button'); b.className = 'chip' + (st.layer === k ? ' on' : ''); b.textContent = label; b.dataset.id = k; b.dataset.floor = k;
      b.addEventListener('click', () => { st.layer = k; st.floors = 'single'; invalidate(true); }); chips.appendChild(b);
    });
  }
  function floorsText() {
    const raw = packs[st.pack] && packs[st.pack].pack; if (!E.hasFloors(raw)) return '';
    const multi = st.floors !== 'single' && view().kind !== 'persp', ids = raw.floors.map((f) => f.id), S1 = E.floors.shapeOf(S, raw, P, ids[0]);
    const view1 = multi ? (st.floors === 'stack' ? 'exploded stack (floors raised, the exterior ghosted on top)' : 'cutaway (plane through the shaft axis, perpendicular to the view)') : `single floor: ${st.layer === 0 ? 'exterior' : (raw.floors.find((f) => f.id === st.layer) || {}).name}`;
    const rec = S1.stairs.find((r) => r.site && r.site.declared), warn = E.floorWarnings(raw, S1);
    let t = `<br><b>Floors</b>: ${view1}` + (st.floors !== 'single' && !multi ? ' · Cam 6 (perspective) is not supported in this view: showing the selected floor' : '') + (rec ? ` · link: declared ramp ${rec.cols.length} x ${rec.ramp.len} carved (${rec.mode})` : '');
    if (warn.length) t += ` · <b>${warn.join('; ')}</b>`;
    const bd = S.backdrop && S.backdrop.info;
    if (bd && bd.mode === 'wall') t += ` · <b>Backdrop (the cavity wall attached to the floor, phase 2a / 2b)</b>: ${bd.apron ? bd.apron + ' apron + ' : 'no apron (gap 0) + '}${bd.wall} wall tiles${bd.bay ? ' + ' + bd.bay + ' bay tiles' : ''}; the wall is a STEPPED PROFILE (${bd.steps} treads over ${bd.depth} tiles, risers ${bd.minRise} then ${bd.riser} terrace, taper ${bd.taper} tiles per step${bd.noise ? ', boundary noise' : ''}), which is STYLIZATION: ${bd.profileTiles} of the ${bd.wall} wall tiles come from the profile only and ${bd.mirrorTiles} from the REAL exterior heights over the floor (placed behind the back edge by a MIRROR) used as a lower bound; the Backdrop height (x${bd.mult}) multiplies the whole rise above the floor edge; ${bd.enclosed} enclosed void tiles untouched; ${bd.levelsAdded} levels added`;
    else if (bd) t += ` · <b>Backdrop</b>: ${bd.plain} plain + ${bd.band} band tiles (gap ${bd.gap}, band depth reached ${bd.maxDepth.toFixed(1)} of ${bd.depth} tiles, ${bd.dropped} lower than the plain left empty), ${bd.levelsAdded} levels added`;
    return t;
  }
  /* the techniques the panels show (none of them in the volume view: its one panel is drawn by src/volume.js, so the per-technique counts of the heightmap are not reported) */
  function volActive() { const raw = packs[st.pack] && packs[st.pack].pack; return !!(E.volume && E.volume.has(raw) && st.macro !== 'off' && view().kind === 'ortho'); }
  function shownTechs() { return volActive() ? [] : (st.mode === 'compare' ? ALL_TECH : [st.tech]); }
  function macroText() { // crystallizer 6: what the Macroform view draws and the vertical scale of the volume
    const raw = packs[st.pack] && packs[st.pack].pack; if (!E.volume || !E.volume.has(raw) || st.macro === 'off') return '';
    const V = raw.volume.vScale, ok = view().kind === 'ortho';
    if (!ok) return ' · <b>Macroform</b>: Cam 6 and Cam 7 are not supported in the volume view: showing the heightmap exterior';
    const q = st.volStats || { top: 0, side: 0, cutFaces: 0 };
    return ` · <b>Macroform</b>: ${MACRO_NAMES[st.macro]}${st.macro === 'cut' ? ' at floor ' + st.macroFloor + ' (everything above floor + 2 tiles removed)' : ''} · ${q.top + q.side} faces (${q.cutFaces} section) · VERTICAL SCALE: the volume uses z = elevation x ${V} (1 tile of height = 1 tile of width, PROVISIONAL), the heightmap view (Off) uses ${P.terraces} terraces of ${P.terH} tile: the two are not the same height`;
  }
  function wallText() { // the wall pass of C: mode, band, islands, faces and cost
    const t = S && shownTechs().includes('C') && P.wallPass !== 'off' ? S.cache[E.wallc.ckey(P)] : null; if (!t || t.skipped) return t && t.skipped ? ` · Wall pass of C skipped: cliffs too tall (work ${Math.round(t.work)} > budget ${Math.round(t.budget)} terrace-units of wall; lower Terraces or Height spread, or set Wall pass to Off)` : '';
    const q = t.stats; return ` · <b>Wall pass</b> (C ${q.mode.toUpperCase()}, extrusion ${P.wallExtrude}): ${q.edges} wall edges` + (q.mode === 't3' ? ` · ${q.band} band atoms · ${q.after.islands} islands (${q.before.islands} before the fusion, ${q.after.slivers} slivers, ${q.after.spans} over ${E.wallc.LMAX} tiles)` : ` · ${q.chains} chains · ${q.blocks} blocks`) + ` · ${q.faces} faces · ${q.ms} ms`;
  }
  function curvesText() { // technique C: preset, passes, seeds, contour edges and exempt cells of the last build
    const t = S && shownTechs().includes('C') ? S.cache['Cs:' + E.curves.key(P)] : null; if (!t) return '';
    return ` · <b>Curves C</b> (${P.curves}): ${t.info.passes} pass${t.info.passes > 1 ? 'es' : ''} · ${t.info.cells} seeds · ${t.info.edges} contour edges · ${t.info.exemptCells} exempt (ramps, walls, rings) · ${t.info.ms} ms`;
  }
  function dressText() { // counts of the wall dressing pieces drawn per technique (switch "Wall dressing")
    const di = S && S.dressInfo; if (!O.dress || !di) return '';
    return shownTechs().filter((t) => di[t]).map((t) => { const c = di[t]; return ` · <b>Wall dressing</b> (${t === 'box' ? 'Box' : t}): ${c.walls} walls · strata ${c.strata} · lips ${c.lips} · foot ${c.foot} · rocks ${c.rocks}`; }).join('');
  }
  function ascText() { const a = S.ascWalls; return a && !a.rails ? ` · <b>Ascension walls</b>: ${a.info.faces} faces in ${a.info.runs} chains (${a.info.candidates} candidate faces, ${a.info.dropped} dropped: chains of fewer than 3)` : ''; }
  function pocketText() {
    const pi = S.pocketInfo; if (!pi) return P.pocket && sliceSel.rooms.size === 1 && S.types ? ` · Pocket view: room ${[...sliceSel.rooms][0]} is not a Diorama (normal slice)` : '';
    return ` · <b>POCKET</b> of Diorama room ${pi.ids.join('+')}: fragment ${pi.fragTiles} tiles, pocket ${pi.pocketTiles} tiles (disc radius ${pi.R.toFixed(1)}${S.ox < 0 || S.oy < 0 || S.ox + S.W > S.mapW || S.oy + S.H > S.mapH ? ', window extends past the map edge (void)' : ''}), ${pi.exitRuns} exit${pi.exitRuns === 1 ? '' : 's'} (${pi.exitFaces} faces, ${pi.exitsReached} reached${pi.exitsBent ? `, ${pi.exitsBent} bent` : ''}), framing <b>${pi.archetypeName}</b> (${pi.auto ? 'auto: ' : ''}${pi.reason}), Pocket height ${pi.ph}, water ${pi.waterTiles} tiles${pi.archetype === 'hill' ? ` (pond limit ${pi.pondMax})` : ''}${pi.voidTiles ? `, void ${pi.voidTiles} tiles` : ''}${pi.channelTiles ? `, channel ${pi.channelTiles} tiles` : ''}, backdrop band ${pi.backDepth.toFixed(1)} tiles deep / ${pi.backTiles} tiles, ${pi.seeds} seeds, floors ${pi.floors.length ? pi.floors.join(' + ') : 'none'} (${pi.double ? `double${pi.cliffFacesCamera ? ', cliff facing the camera' : ''}` : 'single'})`;
  }
  function roomsText() {
    const n0 = S.roomsNone; if (n0) return `<br><b>Rooms</b>: no rooms found (map too small for these parameters: ${n0.W} x ${n0.H}, room radius ${n0.R}) - rooms layer not applied`;
    const r = S.rooms; if (!r) return '';
    const rb = S.roomBorderInfo, rbt = rb ? ` · room borders: ${rb.closed} blocking faces (orange) · ${rb.open} open transitions (gap) · ${rb.used} on a tree path (green)` : '';
    const u = r.usage, tr = r.treeReach, ms = st.rooms ? st.rooms.total.toFixed(0) : '?';
    return `<br><b>Rooms</b>: ${r.stats.rooms} rooms · ${r.alive.length} cores (min ${r.prm.minCore} tiles) · tree ${tr.largest} of ${r.reach.length} reachable cores in ${tr.trees} tree${tr.trees === 1 ? '' : 's'} · gates ${u.usedGateGroups} used of ${r.gateStats.groups} candidates · room transitions ${r.expand.transitionPairs} pairs (${u.usedRoomGroups} of ${u.roomGroups} groups on a tree path) · ${(u.bigCoreTiles / r.stats.land * 100).toFixed(0)}% of the land in the largest tree (graph) · largest walkable region ${(Math.max(...S.regionSizes, 0) / S.landTiles * 100).toFixed(0)}% of the ${S.slice ? 'slice' : 'land'}${roomsSliceText()}${connText()}${rbt} · ${ms} ms${st.cold ? ' (cold)' : ''}` + walkText();
  }
  function typesText() {
    const t = S.types; if (!t || !(P.cake || O.typeTint)) return ''; // shown with the Cake switch or the type tint on (the canvas size must not change otherwise)
    const c = t.counts, k = S.cake;
    let x = `<br><b>Room types</b> (V16.4 rule, neighbours instead of lobby platforms): ${c.cake} Cake (${c.bowl} bowls, ${c.pyramid} pyramids) · ${c.diorama} Diorama · ${c.ascension} Ascension of ${t.rooms.size} rooms` + (c.dioDemoted ? ` (rule "Diorama never touches Diorama": ${c.dioDemoted} Dioramas of ${c.diorama + c.dioDemoted} became Ascension, ${c.dioDemotedTiles} tiles)` : '');
    if (P.cake && k) x += ` · Cake rings ON: ${k.down} bowl + ${k.up} pyramid links built, ${k.flat} links without rings, ${k.tiles} ring tiles, ${k.levelsAdded} levels added` + (k.conflicts ? `, ${k.conflicts} tiles claimed twice` : '');
    if (!NO_MODES && st.modeId === 'rooms') x += ` · <b>Framing by room type</b>: ` + (st.dacAuto ? `on (${[P.cake && 'Cake rings', P.ascWalls && 'Ascension walls', P.pocket && 'Pocket'].filter(Boolean).join(', ') || 'none'}; ${sliceSel.rooms.size ? sliceSel.rooms.size + ' room' + (sliceSel.rooms.size > 1 ? 's' : '') + ' chosen' : 'whole map: each framing acts on the rooms of its own type'})` : 'off (the three switches are set by hand)');
    if (!NO_MODES && st.modeId === 'rooms') x += ' · <b>DAC view</b>: ' + (st.dacView !== 'chain' ? 'Whole map' : sliceSel.rooms.size ? 'Chain (a room is chosen: the Chain view applies to the whole map, showing the room)' : S.chain && P.chainInfo ? chainText() : P.chainFail ? 'Chain (' + P.chainFail + ': showing the whole map)' : 'Chain (needs a stake and an objective in rooms: showing the whole map)');
    return x;
  }
  function routeText() { // D31: the drawn route is the chain
    const cr = P.chainGoals && S.chain ? DAC().roomTypes.chainRoute(S, P) : null; if (!cr) return '';
    return cr.fail ? `; no route through the chain (${cr.why}): the shortest route is drawn` : `; the drawn route follows the chain: ${cr.path.length} tiles through ${cr.pieces} of ${cr.chainPieces} pieces, door to door`;
  }
  /* the SHORT line of the host of the chosen prototype (D32), first line of the info: type (and the natural type where it is forced), structure (bridges BUILT), ring, shift, bridge lengths, ascent, flattened tiles, landmark, visible / in view / total tile counts */
  function dioHostLine() {
    const pr = st.dioProto !== 'off' ? E.modes.PROTOS.find((x) => x.id === st.dioProto) : null, d = P.dioSummary; if (!pr || !d || d.mode !== 'corr' || !S) return '';
    const TYPE = { cima: 'Cima', island: 'Isla', arena: 'Arena', quebrada: 'Quebrada', mirador: 'Mirador' }, SH = { 1: 'leaf', 2: 'corridor' }, q = d.items.find((x) => x.room === pr.room && x.eligible), cnt = (c) => (c ? c.join('/') : '-');
    if (!q) return `<b>Prototype ${pr.label}</b>: the host room ${pr.room} was NOT moved in this scene (see the list of rooms that stay Ascension below)<br>`;
    const forced = P.dioForce && P.dioForce.room === q.room, it = P.dioPlan && P.dioPlan.items.find((x) => x.room === q.room && x.eligible), vs = it && dioVis(it);
    return `<b>Prototype ${pr.label}</b> · room ${q.room}: <b>${TYPE[q.type] || q.type}</b>${forced ? ` (FORCED, natural: ${TYPE[q.natural] || q.natural}${q.type === 'island' ? '; Isla has no natural host in the four fixed scenes' : ''})` : ' (natural)'} · ${SH[q.structure] || 'crossing'}, ${q.structure} bridge${q.structure === 1 ? '' : 's'} built (${q.step}) · ring ${q.ring} · shift ${q.shift} · bridges ${q.bridgeLens.join(' / ')} · ascent ${q.asc} % · flattened ${q.flat} (summit kept ${q.kept})` + (q.hito ? ` · landmark ${q.hito} tiles` : '') + (vs ? `<br>tiles visible / in view / total: footprint ${cnt(vs.footprint)} · landing ${cnt(vs.landing)} · bridges ${vs.bridges.map(cnt).join(' ')} · pocket ${cnt(vs.pocket)}` + (vs.hito ? ` · landmark ${cnt(vs.hito)}` : '') : '') + '<br>';
  }
  function dioText() { // D30: what the Diorama option did (the plan is made on the whole shape, the apply on the rebuilt one)
    const d = P.dioSummary, a = S.dioInfo; if (!d) return '';
    const el = d.items.filter((q) => q.eligible), no = d.items.filter((q) => !q.eligible);
    if (d.mode === 'corr') { // D32: the corridor Dioramas. The host of a chosen prototype has its own SHORT line at the START of the info (`dioHostLine`); here: how many moved, the others in a few words, the rooms that stay Ascension
      const TYPE = { cima: 'Cima', island: 'Isla', arena: 'Arena', quebrada: 'Quebrada', mirador: 'Mirador' }, SHORT = { 1: 'leaf', 2: 'corridor' }, pr = st.dioProto !== 'off' ? E.modes.PROTOS.find((x) => x.id === st.dioProto) : null;
      const others = el.filter((q) => !(pr && pr.room === q.room)).map((q) => `${q.room} ${TYPE[q.type] || q.type} ${SHORT[q.structure] || 'crossing'}`);
      return `; Diorama in chain view CORRIDOR: ${el.length} of ${d.total} Dioramas moved (cap ${d.cap} tiles)` + (others.length ? `; ${pr ? 'other ' : ''}moved (room, type, structure): ${others.join(', ')}` : '') + (no.length ? `; no structure fits, drawn as Ascension (the reason of each is in window.__evo.P.dioPlan.why): rooms ${no.map((q) => q.room).join(', ')}` : '') + (a && el.length ? `; ${a.footprint} footprint / ${a.pocket} pocket / ${a.bridge} bridge / ${a.landing} landing tiles, ${a.levelsAdded} levels added` : '') + (pr && !el.some((q) => q.room === pr.room) ? `; the host room ${pr.room} of the prototype was NOT moved in this scene` : '');
    }
    return `; Diorama in chain view ${d.mode.toUpperCase()}: ${el.length} of ${d.total} Dioramas moved (cap ${d.cap} tiles)` + (el.length ? ' (' + el.map((q) => `room ${q.room}: shift ${q.shift}, bridge ${q.bridge}`).join('; ') + ')' : '') + (no.length ? `; shown as Ascension: ${no.map((q) => `room ${q.room} (${q.why})`).join('; ')}` : '') + (a && el.length ? `; ${a.footprint} footprint / ${a.pocket} pocket / ${a.bridge} bridge / ${a.landing} landing tiles, ${a.levelsAdded} levels added` : '');
  }
  function chainText() {
    const c = S.chain, ci = P.chainInfo, f = (o) => `${o.Cake} Cake / ${o.Asc} Asc / ${o.Dio} Dio`, land = c.kept + c.tiles, T = DAC().roomTypes;
    const head = ci.k > 0 ? `Chain of ${new Set(ci.rooms).size} rooms through ${ci.k} sub-objective${ci.k > 1 ? 's' : ''}: ${ci.steps} steps (maximum (${ci.k} + 1) x ${ci.baseSteps} = ${ci.maxSteps}); ${ci.visits} visits, ${ci.repeated.length} room${ci.repeated.length === 1 ? '' : 's'} used more than once (max uses ${ci.maxUses} <= ${ci.k + 1})` : `Chain of ${ci.rooms.length} rooms`;
    const tail = ci.k > 0 ? `, N ${P.chainExtra}${ci.cut ? ', the search bound cut it' : ''}` : `, stake to the final goal only (shortest ${ci.shortest} pieces, chain ${ci.pieces} pieces), N ${P.chainExtra}${ci.cut ? ', the search bound cut it' : ''}${ci.repeated && ci.repeated.length ? '; no chain without repeating a room: ' + ci.repeated.map((r) => `room ${r} appears twice, two pieces (one type: the one of its first visit)`).join(', ') : ''}`, skip = (ci.skipped || []).map((q) => `; sub-objective ${q.index} skipped (${q.why})`).join('');
    return `${head} (${f(ci.counts)}; rule ${ci.rule === 'route' ? 'Along the route' : 'V16.4'}: V16.4 gives ${f(ci.v164)}, Along the route ${f(ci.route)}${ci.relabeled ? `; ${ci.relabeled} second Diorama shown as Ascension` : ''})${tail}${skip}${ci.rule === 'route' && ci.route.Cake === 0 ? (ci.terraces.length === 1 ? `; the route stayed on terrace ${ci.terraces[0]} the whole way: no Cake by route` : '; the route changes terrace only on the ramps between rooms, never inside a room: no Cake by route') : ''}, ${ci.blocked} edges blocked (${ci.bridges} bridges skipped${ci.unblocked ? ', unblocked: no path without them' : ''}; chain walkable with its own tiles and no blocked edge: ${ci.walkOk ? 'yes, ' + ci.walkLen + ' tiles' : 'NO'}; the tile route of the info may still cross a blocked edge), ${(100 * c.kept / land).toFixed(1)} % of the land kept, ${c.tiles} tiles flattened, ${c.gateFaces} gate faces, ${c.blockedFaces || 0} blocked faces` + (c.chainRingTiles ? `, ${c.chainRingTiles} ring tiles of the chain Cakes (${c.ringOutside} outside the chain rooms, kept)` : '') + (c.stairsDropped ? `, ${c.stairsDropped} ramps outside the chain not drawn` : '') + dioText() + routeText();
  }
  /* the live state the control requirements are evaluated from (src/controls.js): after every recompute / redraw */
  function controlsCtx() {
    const raw = packs[st.pack] && packs[st.pack].pack, T = S && S.types ? S.types.counts : null, F = (S && S.fields) || {}, any = (a) => !!(a && a.some((v) => v));
    return { stageWin: stageOn(), lamOk: stageOn() && st.preset === 'stage' && !st.stage.heroScreen, lamOn: lamOn(), v2Ex: v2Ex(), v2On: v2On(), tronoOn: tronoOn(), maqTexOn: maqLamOn() && maqTexOn(), v2Dq3: st.stage.v2Game === 'dq3' || st.stage.v2Game === 'dq3_5f', v2Ref: !!v2Ref, xfOn: xfOn(), xfFree: stageOn() && st.stage.xf === 'on', xfTiltFree: stageOn() && st.stage.xf === 'on' && st.stage.xfTiltAuto !== 'on', lamOff: st.stage.lam !== 'on', maqLam: maqLamOn(), maqLowOn: maqLamOn() && st.stage.maqLowWalls !== 'off', bendOn: xfOn() && st.stage.bend === 'on', s5Cam9: s5ViewOn(), stageUnitsOn: s5ViewOn() && !!st.stageUnits, s5DirectOn: s5ViewOn() && !!st.s5dh.on, s5ConvC: s5ViewOn() && st.s5x.conv === 'c', s5DepthOn: s5ViewOn() && !!st.s5d.on, s5MaqCapas: maqOn() && capasEx(), s5MaqPintura: maqOn() && pinEx(), s5StillOn: s5ViewOn() && !!st.s5d.on && !!st.s5d.still, s5TaludOn: s5ViewOn() && !!st.s5t.on, s5ReliefOn: s5ViewOn() && !!st.s5r.on, s5TreadsOn: s5ViewOn() && !!st.s5r.on && !!st.s5r.treads, s5PillarOn: s5ViewOn() && !!st.s5p.on, s5PlatesOn: s5ViewOn() && !!st.s5pl.on, s5RoomTintOn: s5ViewOn() && !!st.s5c.on, s5RailsOn: s5ViewOn() && !!st.s5r.on && !!st.s5r.rails, s5TaludSubOn: s5ViewOn() && !!st.s5t.on && !!st.s5t.sub, rooms: !!P.rooms, roomsFound: !!(S && S.rooms && !S.roomsNone), cakeRooms: T ? T.cake : 0, ascRooms: T ? T.ascension : 0, dioRooms: T ? T.diorama : 0, cake: !!P.cake, ascWalls: !!P.ascWalls, pocket: !!P.pocket, dacAuto: dacOn(), dacWhole: dacOn() && !sliceSel.rooms.size, dacView: st.dacView, chainOn: !!(S && S.chain), chainView: dacChainOn(), anchors: !!P.anchors,
      techs: st.mode === 'compare' ? ALL_TECH : [st.tech], wallPass: P.wallPass, stairW: P.stairW, stairStyle: P.stairStyle, subs: P.subs, climb: P.climb, terraces: P.terraces, slice: !!(S && S.slice), passes: S && S.passes ? S.passes.length : 0,
      packMasks: !!S && (any(S.water) || any(S.waterfall) || any(S.cave)), markers: !!S && ((S.markers && S.markers.length > 0) || !!S.landmarks), zoneRole: !!F.zone, edgeRole: !!F.edge, maskRole: !!(F.path || F.vegetation || F.poi), images: imgs.length > 0,
      floors: E.hasFloors(raw), backdrop: !!P.backdrop, floorsView: st.floors, camKind: view().kind, preset: st.preset, macro: !!(E.volume && E.volume.has(raw)), macroView: st.macro, volOn: volActive() };
  }
  function info(surv, techs) {
    document.querySelectorAll('#presets button').forEach((b) => b.classList.toggle('on', b.dataset.id === st.preset));
    document.querySelectorAll('#techs button').forEach((b) => b.classList.toggle('on', st.mode === 'single' && b.dataset.id === st.tech));
    $('#mode').textContent = st.mode === 'compare' ? 'Compare: on' : 'Compare: off';
    $('#mode').classList.toggle('on', st.mode === 'compare');
    if (maqLamOn()) { $('#info').innerHTML = maqLamInfo(); s5ChainRefresh(); syncWindowList(); E.controls.refresh(document, controlsCtx()); modeRefresh(); return; } // STAGE 3 · MAQUETA 5F (reading): its own line (no DAC3 shape behind it), then the same end as below
    const eff = DAC().subHeight(P), note = $('#subHnote');
    note.hidden = eff >= P.subH - 1e-9;
    note.textContent = `Sub-terrace height limited to ${eff.toFixed(3)} (set ${P.subH}) so the gap to the next terrace stays above the climb limit.`;
    const sv = (t) => (!surv[t] && techs.includes(t) ? '…' : surv[t] ? `${(surv[t].coverage * 100).toFixed(1)}%` + (surv[t].lost ? `, ${surv[t].lost}/${surv[t].n} lost` : '') + (surv[t].degraded ? `, ${surv[t].degraded} degraded` : '') : '–');
    const sinf = S.stairInfo, stairText = `${sinf.gates} gates · ${sinf.placed} stairs of ${sinf.sites} sites` + (sinf.dropped ? `, ${sinf.dropped} not carved` + (st.modeId === 'stage5' && P.stairStyle === 0 ? ` (a stair of the steps style climbs at most ${STAIR_MAX_TREADS} treads of one sub-terrace: a low Sub-terrace height, now ${st.s5k.subF}, leaves the longest ones out; its minimum is ${s5SubMin()})` : '') : '') + (sinf.narrowed ? `, ${sinf.narrowed} narrowed` : '') + (sinf.fills ? `, ${sinf.fills} built up` : '') + ` · stair coverage A ${sv('A')} · B ${sv('B')}` + (techs.includes('C') ? ` · C ${sv('C')}` : '');
    const bi = S.borderInfo, borderText = bi ? ` · slice border faces: ${bi.barrier} barrier (red) · ${bi.pass} pass (cyan) · ${bi.none} unmarked (yellow) · ${bi.mapEdge} map edge (white)` : '';
    const rs = S.regionSizes, tot = rs.reduce((a, b) => a + b, 0), big = Math.max(...rs, 0);
    const zn = S.fields.zone ? ` · ${S.fields.zone.info.classes.length} zones` : '';
    const si = S.sliceInfo, sinfo = si ? `slice ${si.tiles} tiles · window ${si.window.w}×${si.window.h} at (${si.window.x0}, ${si.window.y0}) of ${S.mapW}×${S.mapH}` : 'whole map';
    $('#sliceInfo').textContent = sinfo;
    $('#info').innerHTML = (NO_MODES ? '' : dioHostLine()) + stageText() + `<b>${S.name}</b> · ${S.mapW}×${S.mapH}${zn} · ${S.levelCount.terraces} terraces, ${S.levelCount.levels} levels in the ${si ? 'slice' : 'map'} · ${stairText}${borderText} · ${rs.length} regions in the ${si ? 'slice' : 'map'} (${Math.max(0, rs.length - 1)} not connected to the largest), largest ${(big / tot * 100).toFixed(0)}%` + roomsText() + typesText() + ascText() + pocketText() + contractText() + dressText() + curvesText() + wallText() + floorsText() + macroText();
    if (maqOn() && pinEx()) { const pv = st.pt; // PROTO MAQUETA 5F, PAINTING BY LAYERS (P7)
      $('#info').innerHTML = `<b>Proto maqueta 5F \u00b7 pintura (capas)</b> \u00b7 in construction: the capas example painted as a stack of layers (the painter's order of the maqueta, split where two classes interleave) with three combinations of the depth pass (Sutil K 2, Base K 3, Marcado K 4) as layers above their painted layers; session state only` + (pv && pv.ready ? ` \u00b7 ${pv.layers.length} painted layers, base ${((pv.ms.elements || 0) + (pv.ms.groups || 0) + (pv.ms.paint || 0) + (pv.ms.canvases || 0)).toFixed(0)} ms` : ' \u00b7 computing the layers\u2026'); }
    else if (maqOn() && capasEx()) { const d = st.maqD, cs = st.maqCS; // PROTO MAQUETA 5F, CONVERSION BY LAYERS: the line says what is on the panel
      $('#info').innerHTML = `<b>Proto maqueta 5F · capas (fondo)</b> · a converted COPY of the maqueta (the maqueta and the example Proto maqueta 5F are untouched): five layers (floor, room labels, walls with their rails, stairs, the 44 pillars v4.6), each one converted on its own from normal coordinates to the row fondo (Cavalier 71, back plane true) and painted from the converted layers` + (cs ? ` · ${cs.n.piso} floor, ${cs.n.etiquetas} labels, ${cs.n.muros} walls + ${cs.n.rails} rails, ${cs.n.escaleras} stair cells, ${cs.n.pilares} pillars · holes of the image: ${cs.n.fill} px filled from the 3D, ${cs.n.pit} px drawn as a structural pit (the 3D has no surface there: a flat floor plane of another colour under the maqueta), ${cs.n.voidPx} px left` : ' · converting...') + ` · the checks (the layers fit, the three guides) are in tools/test_maqueta5f_capas.js, the fill in tools/test_maqueta5f_relleno.js · no hero, route` + (st.s5Stats && st.s5Stats.depthRoom !== undefined && st.s5d.on ? ` or chain · DEPTH PASS on room ${st.s5Stats.depthRoom} (the A1 pass of Stage 5 on the frame, window = the room + 40 px, nothing added to the frame): K ${st.s5Stats.K} opacity keys, height gain ${st.s5Stats.gain} (1 = the exact w of the frame), pivot Z ${st.s5Stats.Zh.toFixed(1)}, Kc ${st.s5Stats.Kc.toFixed(0)} px` : ', chain or effects'); }
    else if (maqOn()) { const d = st.maqD, c = [0, 0, 0, 0, 0]; if (d) for (const v of d.a.clase) c[v]++; const pb = { simple: 0, medio: 0, doble: 0 }; if (d) for (const q of d.pilares) pb[q.tipo]++; // PROTO MAQUETA 5F: the line says what is on the panel (the source behind the example is not)
      $('#info').innerHTML = `<b>Proto maqueta 5F</b> · the data of vessel_prueba_B_5F.npz copied as it is (sha256 f977a8b8...)` + (d ? ` · ${d.Hc} rows x ${d.Wc} columns, 1 cell = 1 tile = 8 px · cells: void ${c[0]}, floor ${c[1]}, stair ${c[2]}, wall ${c[3]}, face (cara) ${c[4]} · ${d.pilares.length} pillars v4.6 (${pb.simple} simple, ${pb.medio} medio, ${pb.doble} doble) · the face is drawn as wall` : ' · decoding the data...') + ` · not a room of the DAC3 window: no hero, route, chain or effects`; }
    s5ChainRefresh(); // V4: the chain strip of mode 7
    syncWindowList(); // M2c: the window list follows the state (rebuilt only when its key changes)
    { const si = $('#s-s5SubF'); if (si) { const mn = s5SubMin(); if (+si.min !== mn) si.min = mn; } } // V17c: the minimum follows the spread / the number of sub-terraces
    E.controls.refresh(document, controlsCtx()); // requirements of every control, from the live state
    modeRefresh(); // the modes layer: what the current mode shows (after the requirements, so the greyed tooltips are already set)
  }

  /* ---- the MODES layer (src/modes.js, docs/ui-modes.md): one mode per crystallizer. It only shows / hides existing controls and sets existing parameters (the examples are the old scenarios). ---- */
  const curMode = () => (NO_MODES || !st.modeId ? null : E.modes.byId(st.modeId));
  function buildModeUi() {
    const sel = $('#modeSel'), M = E.modes.MODES, opt = (m) => { const o = document.createElement('option'); o.value = m.id; o.textContent = `${m.number} ${m.name}`; return o; };
    for (const m of M.filter((x) => x.group === 'main')) sel.appendChild(opt(m));
    const og = document.createElement('optgroup'); og.label = 'Archived'; for (const m of M.filter((x) => x.group === 'archived')) og.appendChild(opt(m)); sel.appendChild(og);
    sel.addEventListener('change', () => enterMode(sel.value));
    $('#modeBox').hidden = false;
    document.querySelector('aside').classList.add('modes'); // only with the modes layer: the long chips lists get a bounded box (the panel with EVO_NO_MODES stays as it was)
    st.modeId = 'terrain'; st.exampleId = 'snake_surface'; sel.value = 'terrain'; buildExamples(); // the state at load is the default one (mode 1, Snake Mountain surface, Compare, Cam 3): nothing is re-applied
    $('#macroView').dataset.offLabel = $('#macroView option[value="off"]').textContent;
  }
  function buildExamples() {
    const m = curMode(), box = $('#examples'); box.innerHTML = ''; if (!m) return;
    for (const ex of m.examples) { const b = document.createElement('button'); b.textContent = ex.label; b.dataset.id = ex.id; b.addEventListener('click', () => applyExample(ex)); box.appendChild(b); }
    $('#modePurpose').textContent = m.purpose; const bn = $('#modeBanner'); bn.hidden = !m.banner; bn.textContent = m.banner || '';
  }
  /* the rules of the mode that the state must obey whatever loaded it (an example, a manifest, an images load) */
  function enforceMode() {
    const m = curMode(); if (!m) return;
    if (m.fixed.includes('t-rooms') && !P.rooms) { P.rooms = true; const t = $('#t-rooms'); if (t) t.checked = true; }
    if (!m.compare && st.mode !== 'single') st.mode = 'single';
    if (!m.techs.includes(st.tech)) st.tech = m.tech;
    if (!m.cameras.includes(st.preset)) st.preset = m.camera;
  }
  async function applyExample(ex, m) {
    m = m || curMode(); if (!m) return;
    st.exampleId = ex.id;
    if (ex.images && !imgs.length) { if (st.win) winExit(); if (E.modes.isStage(m.id)) { st.stageRooms = []; st.stageIdx = 0; st.hero = null; st.focus = null; st.stageClamp = null; st.orientId = null; st.roomFit = null; } enforceMode(); invalidate(false); return; } // (mode 3: the Stage state of the window example ends too; the window of the images is entered when the files are loaded) // "Your images" before any file: the loader appears; the state stays as it is
    if (ex.images) { await applyScenario(ex.stageHero ? Object.assign({}, ex, { src: 'image', rooms: false }) : { src: 'image', rooms: ex.rooms, tech: ex.tech }, m); enforceMode(); return; } // the Stage example of the images is a window example (M2b); the others are as before
    await applyScenario(ex, m); enforceMode();
  }
  async function enterMode(id) {
    const m = E.modes.byId(id); if (!m || NO_MODES) return;
    st.modeId = id; $('#modeSel').value = id; E.modes.resetFolds(document); buildExamples();
    await applyExample(m.examples[0], m);
  }
  function setModeSoft(id) { // a manifest names its mode: the view rules apply, the loaded images and the camera of the manifest stay
    const m = E.modes.byId(id); if (!m || NO_MODES) return;
    st.modeId = id; $('#modeSel').value = id; E.modes.resetFolds(document); buildExamples(); st.exampleId = m.examples.some((x) => x.images) ? 'images' : m.examples[0].id; enforceMode();
  }
  function modeRefresh() {
    const m = curMode(); if (!m) return;
    E.modes.refresh(document, { modeId: m.id, exampleId: st.exampleId, floorsView: st.floors, stageWin: stageOn(), stageUnits: st.stageUnits, tronoOn: tronoOn() }, modeRefresh);
    document.querySelectorAll('#examples button').forEach((b) => b.classList.toggle('on', b.dataset.id === st.exampleId));
    const off = $('#macroView option[value="off"]'); if (off) off.textContent = m.id === 'macroform' ? 'Heightmap (for comparison)' : $('#macroView').dataset.offLabel;
    const raw = packs[st.pack] && packs[st.pack].pack, bb = $('#bakedBox'), pr = raw && raw.macro && raw.macro.params;
    bb.hidden = !(m.id === 'macroform' && pr); if (!bb.hidden) $('#bakedParams').textContent = Object.entries(pr).map(([k, v]) => `${k} ${v}`).join(' · ') + (pr.provisional ? '\n(all provisional)' : '');
  }

  function init() {
    setPack('snake_surface', 'Snake Mountain surface (macroform, outer surface only)', window.EVO_PACKS.snake_mountain_surface);
    setPack('snake', 'Snake Mountain (macroform, caves subtracted)', window.EVO_PACKS.snake_mountain);
    setPack('shrine_pier', 'Shrine-Pier (semantic landmarks)', window.EVO_PACKS.shrine_pier);
    setPack('shrine_pier_x4', 'Shrine-Pier x4 (decompressed, derived)', window.EVO_PACKS.shrine_pier_x4);
    setPack('snake_floors', 'Snake Mountain floors (shaft + 2 floors, derived)', window.EVO_PACKS.snake_mountain_floors);
    setPack('snake_macroform', 'Snake Mountain macroform (volume: shell, serpent, shaft, floors, derived)', window.EVO_PACKS.snake_mountain_macroform);
    setPack('noise', 'Value noise 48×48 (base stand-in)', E.noisePack(48, 48, 7));
    setPack('real_map', 'Real map 256 (height only)', null); // decoded on the first selection (realMapPack)
    setPack('forest_a', 'Forest (old map, v53 zones) · heights A', null); setPack('forest_b', 'Forest (old map, v53 zones) · heights B', null); // M3a: decoded on the first selection (forestPack)
    setPack('aurhea', "Aurhea's Fountain (old map, water)", null); setPack('throne', 'Throne room of Aliahan (MAPA 1)', null); // M3b: decoded on the first selection (aurheaPack); the throne world: decoded on the first selection (thronePack)
    build(); E.controls.layout(document); E.controls.badges(document);
    if (!NO_MODES) buildModeUi(); else $('#modeBox').remove(); // without modes the panel is exactly the old one (the mode box is not even in the DOM)
    invalidate(true);
    window.__evo = { s5Go, s5UnionOn, s5Flow: s5FlowGet, s5Scene: () => s5SceneOf(s5Room()), s5Geo: () => st.s5geo, s5RouteTiles, scene25Get, s5Room, stageSetWindow, stageSetRooms, stageOn, slStats: () => ({ pending: !!st.slPending || !!raf || !!(st.pickJob && st.pickJob.live) || !!(st.s5d.on && st.s5ctl && st.s5ctl.pending()), pick: !!(st.pickJob && st.pickJob.live), started: st.slStarted || 0, done: st.slDone || 0, last: st.slLastStats || null }), redraw: () => invalidate(false), fmtRoomSeq, routeRoomIds, enterMode, setMode: (id) => enterMode(id), controlsCtx, scenario: (id) => applyScenario(SCENARIOS.find((x) => x.id === id)), viewerBlock, applyViewerBlock, dioVis, clickRoom, timing: () => st.timing, roomsTiming: () => st.rooms, inc, setIncMode, clickMap, placeMark, P, O, st, packs, sliceSel, S: () => S, sliceSpec, view, draw: () => invalidate(true), set: (o) => Object.assign(st, o) };
  }
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', init) : init();
})(window.EVO = window.EVO || {});
