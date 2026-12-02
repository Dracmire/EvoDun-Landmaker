/* EvoDun crystal viewer - CONTROLS TABLE: the single source of truth for every control of the panel (id, group, techniques, requirements, help).
   - A requirement that is NOT met: the control is disabled (not interactable), greyed, and its tooltip lists ONLY what to activate ("Requires: turn on Rooms · ...").
     A control that holds a non-default value (a toggle that is ON...) keeps it, shows "inactive", and its effect returns with the requirement. Nothing is recomputed and no parameter changes.
   - A requirement that IS met: normal control, tooltip = the explanation (what it does, crystallizer, techniques). The explanation appears ONLY on active controls.
   - Requirements are evaluated from the live state (`ctx`, built by ui.js after every recompute / redraw): E.controls.refresh(ctx).
   - docs/controls.md is GENERATED from this table (tools/gen_controls_doc.js, run by tools/build.py); tools/test_controls.js checks that it is in sync.
   - LOCKS are a separate concept from requirements: an optional `lock` {on(ctx), text} on an entry. A locked control is disabled and mirrors the value something else set (the rule of "Framing by room type"); its tooltip says who set it;
     it gets NO `inactive` class and NO "inactive" tag, because its effect IS applied. An unmet requirement still wins over the lock.
   `dom` = CSS selector of the control element(s) that are disabled; the tooltip and the greyed look go on the label / row that holds them. `keep` = the control already has its own tooltip (cameras, Stage preset): not touched. */
(function (E) {
  const GROUPS = ['Scenarios', 'View bar', 'Source & slice', '1 Terrain', '2 Room types', '3 Stage', '4 Curves (C)', '5 Floors', '6 Macroform', 'Shared passes', 'Overlays', 'Incursion', 'Diagnostics'];
  const T = (c, t) => c.techs.includes(t);
  /* requirements: ok(ctx) and the human text of what to do. A "found" / "present" requirement is treated as met while its prerequisite switch is off (the first text already says what to do). */
  const R = {
    rooms: { ok: (c) => c.rooms, text: 'turn on Rooms' },
    roomsFound: { ok: (c) => !c.rooms || c.roomsFound, text: 'a map where rooms are found: load the real map or lower Room radius' },
    cakeRoom: { ok: (c) => !c.rooms || !c.roomsFound || c.cakeRooms > 0, text: 'a map with at least one Cake room' },
    ascRoom: { ok: (c) => !c.rooms || !c.roomsFound || c.ascRooms > 0, text: 'a map with at least one Ascension room' },
    dioRoom: { ok: (c) => !c.rooms || !c.roomsFound || c.dioRooms > 0, text: 'a map with at least one Diorama room: the Balanced types preset on the real map' },
    dacWhole: { ok: (c) => c.dacWhole, text: 'turn on Framing by room type and choose Whole map' },
    chainOn: { ok: (c) => c.chainOn, text: 'use the Chain view of mode 2 (DAC view: Chain, no room chosen, a stake and an objective with a route)' },
    anchorsOn: { ok: (c) => c.anchors, text: 'turn on Non-walkable as anchors' },
    cakeOn: { ok: (c) => c.cake, text: 'turn on Cake rings' },
    ascOn: { ok: (c) => c.ascWalls, text: 'turn on Ascension walls' },
    pocketOn: { ok: (c) => c.pocket, text: 'turn on Pocket view' },
    techA: { ok: (c) => T(c, 'A'), text: 'show technique A (click A · Contour or Compare)' },
    techB: { ok: (c) => T(c, 'B'), text: 'show technique B (click B · Distance or Compare)' },
    techC: { ok: (c) => T(c, 'C'), text: 'show technique C (click C · Curves or Compare)' },
    wallNotOff: { ok: (c) => c.wallPass !== 'off', text: 'set Wall pass to T3 or T2' },
    wallT3: { ok: (c) => c.wallPass === 't3', text: 'set Wall pass to T3' },
    wallT2: { ok: (c) => c.wallPass === 't2', text: 'set Wall pass to T2' },
    stairs: { ok: (c) => c.stairW > 0, text: 'set Stair / ramp width above 0' },
    ramp: { ok: (c) => c.stairStyle !== 0, text: 'set Style to 1 (ramp)' },
    steps: { ok: (c) => c.stairStyle === 0, text: 'set Style to 0 (steps)' },
    subs2: { ok: (c) => c.subs >= 2, text: 'set Sub-terraces / terrace to 2 or more' },
    terr3: { ok: (c) => c.terraces >= 3, text: 'set Terraces to 3 or more' },
    slice: { ok: (c) => c.slice, text: 'choose a slice: a zone chip, a room chip or a crop' },
    passes: { ok: (c) => c.passes > 0, text: 'a map with stairs (Stair / ramp width above 0 and a gate)' },
    packMasks: { ok: (c) => c.packMasks, text: 'load a pack with water / waterfall / cave masks (Snake Mountain surface)' },
    markers: { ok: (c) => c.markers, text: 'load a pack with markers or landmarks (Snake Mountain, Shrine-Pier)' },
    zoneRole: { ok: (c) => c.zoneRole, text: 'load images with a zone role' },
    edgeRole: { ok: (c) => c.edgeRole, text: 'load images with an edge role' },
    maskRole: { ok: (c) => c.maskRole, text: 'load images with a path, vegetation or POI role' },
    images: { ok: (c) => c.images, text: 'load PNG images' },
    floors: { ok: (c) => c.floors, text: 'load a pack with floors (Snake Mountain floors)' },
    singleFloor: { ok: (c) => !c.floors || c.floorsView === 'single', text: 'set Floors view to Single floor' },
    backdropOn: { ok: (c) => c.backdrop, text: 'turn on Floor backdrop' },
    cam1: { ok: (c) => c.preset === 'isoE', text: 'use Cam 1: the backdrop is composed for Cam 1 until its camera phase' },
    stageWin: { ok: (c) => c.stageWin, text: 'choose the example "DAC window (2D-HD, S1)" of mode 3 (the legacy contract examples have no hero)' },
    s5Cam9: { ok: (c) => c.s5Cam9, text: 'use Cam 9 in Stage 5 (the depth pass shades the 2.5D scene)' },
    s5DepthOn: { ok: (c) => c.s5DepthOn, text: 'turn on the Depth pass in Stage 5 (Cam 9; the halo is its backlight)' },
    s5ReliefOn: { ok: (c) => c.s5ReliefOn, text: 'turn on Relief in Stage 5 (Cam 9; the treads are a tone of its stair slope)' },
    s5TreadsOn: { ok: (c) => c.s5TreadsOn, text: 'turn on Relief and Stair treads in Stage 5 (Cam 9)' },
    s5PillarOn: { ok: (c) => c.s5PillarOn, text: 'turn on Pillar rule in Stage 5 (Cam 9; the spacing is its slider)' },
    s5PlatesOn: { ok: (c) => c.s5PlatesOn, text: 'turn on Plates in Stage 5 (Cam 9; its sliders)' },
    s5RailsOn: { ok: (c) => c.s5RailsOn, text: 'turn on Relief and Stair rails in Stage 5 (Cam 9)' },
    s5TaludSubOn: { ok: (c) => c.s5TaludSubOn, text: 'turn on Talud and Talud on the floor steps in Stage 5 (Cam 9)' },
    s5TaludOn: { ok: (c) => c.s5TaludOn, text: 'turn on Talud in Stage 5 (Cam 9; the pillar base is its slider)' },
    macroform: { ok: (c) => c.macro, text: 'load a pack with a volume (Snake Mountain macroform)' },
    heightmapView: { ok: (c) => !c.volOn, text: 'set Macroform view to Off' },
    cam15: { ok: (c) => c.camKind === 'ortho', text: 'use Cam 1-5 (an orthographic camera, not Cam 6 or Cam 7)' },
    ortho: { ok: (c) => c.camKind !== 'persp', text: 'use an orthographic camera (not Cam 6)' }
  };
  const CAKE = ['rooms', 'roomsFound', 'cakeRoom'], ASC = ['rooms', 'roomsFound', 'ascRoom'], POCKET = ['rooms', 'roomsFound', 'dioRoom'], RM = ['rooms', 'roomsFound'];
  const ALL = ['box', 'A', 'B', 'C'];
  const DAC_LOCK = { on: (c) => !!c.dacAuto, text: "Set by 'Framing by room type' (turn it off to choose by hand)", doc: "Framing by room type is on" };
  const e = (id, dom, group, tech, req, help, extra) => Object.assign({ id, dom, group, tech, req, help }, extra);
  const TABLE = [
    // ---- Scenarios (buttons that only SET existing parameters)
    e('scenario', '#scenarios button', 'Scenarios', ALL, [], 'One click sets existing parameters (source, preset, rooms, chips, camera, switches). Nothing else changes.'),
    // ---- View bar
    e('cams', '#presets button', 'View bar', ALL, [], null, { keep: true }),
    e('tech', '#techs button', 'View bar', ALL, [], 'Show this technique alone. Box: one column per tile (the exact reference) · A: per-level tile outline, Chaikin-smoothed (stepped border) · B: signed distance field, marching squares (smooth border) · C: one Voronoi seed per tile, displaced at the corners (Unexplored 2).'),
    e('mode', '#mode', 'View bar', ALL, [], 'Box, A, B and C side by side (2 x 2) with one shared camera.'),
    e('reset', '#reset', 'View bar', ALL, [], 'Back to the camera\'s default framing (angle variation, pan and zoom).'),
    // ---- Source & slice
    e('src', '#src', 'Source & slice', ALL, [], 'Data to crystallize: the built-in packs or the images you load.'),
    e('file', '#file', 'Source & slice', ALL, [], 'Load PNG fields (1 pixel = 1 tile, native size) and / or a pack .json.'),
    e('flipy', '#flipy', 'Source & slice', ALL, ['images'], 'Flip Y for every loaded image (Unity writes Y up).'),
    e('roles', '#roles .role select', 'Source & slice', ALL, ['images'], 'Give each channel (R, G, B, A, H, S, V) a role: elevation, zone, edge, path, vegetation or POI.'),
    e('saveManifest', '#saveManifest', 'Source & slice', ALL, ['images'], 'Save pack.json: roles, slice, stake, objectives and the viewer settings.'),
    e('zoneChips', '#zoneChips button, #wholeMap', 'Source & slice', ALL, ['zoneRole'], 'Slice = the incursion area. Click = only this zone, Ctrl / Shift-click = add or remove. The rest of the map is scenery under the veil.'),
    e('roomChips', '#roomChips button, #wholeRooms', 'Source & slice', ALL, RM, 'Slice by rooms (rooms on): click = only this room, Ctrl / Shift-click = add or remove. Choosing a Diorama room enables the Pocket view.'),
    e('crop', '#cx0, #cy0, #cx1, #cy1', 'Source & slice', ALL, [], 'Crop the slice in tiles (x1, y1 exclusive; blank = no limit).'),
    e('margin', '#s-margin', 'Source & slice', ALL, ['slice'], 'Tiles of scenery drawn around the slice.'),
    // ---- 1 Terrain
    e('terraces', '#s-terraces', '1 Terrain', ALL, [], 'Number of big height levels, quantized over the land range of the whole map. Changes everything downstream.'),
    e('subs', '#s-subs', '1 Terrain', ALL, [], 'Sub-terraces per terrace: small height steps inside a terrace (also used by the climb limit).'),
    e('terH', '#s-terH', '1 Terrain', ALL, [], 'Height of one terrace jump on screen. Height is mostly decorative: levels disconnect, stairs connect.'),
    e('spread', '#s-spread', '1 Terrain', ALL, ['terr3'], 'Jumps grow away from the central terrace, without a cap. 1 = uniform; 1.5 gives 1, 1.5, 2.5, 4... (only jumps at distance 2 or more from the centre change: the Stage preset needs 4 terraces or more).'),
    e('subH', '#s-subH', '1 Terrain', ALL, ['subs2'], 'Height of one sub-terrace step (limited so that the climb rule holds).'),
    e('minPlateau', '#s-minPlateau', '1 Terrain', ALL, [], 'Plateaus smaller than this (tiles) are merged into their neighbours.'),
    e('minSub', '#s-minSub', '1 Terrain', ALL, ['subs2'], 'Sub-terrace patches smaller than this (tiles) are merged.'),
    e('pre', '#s-pre', '1 Terrain', ALL, [], 'Smoothing passes of the elevation before it is quantized.'),
    e('climb', '#s-climb', '1 Terrain', ALL, [], 'Up to this many sub-terraces of difference can be walked without a stair (provisional rule, not the micro-step rule); it also limits the sub-terrace height. With Rooms on walking ignores it (the sub-terraces are only visual).'),
    e('gateThr', '#s-gateThr', '1 Terrain', ALL, [], 'Gate detection (the EDunProcGen rule): the slope difference needed across a terrace border.'),
    e('gateMin', '#s-gateMin', '1 Terrain', ALL, [], 'Gate groups smaller than this (tiles) are dropped.'),
    e('passGap', '#s-passGap', '1 Terrain', ALL, ['stairs'], 'Spacing between stairs along a long gate.'),
    e('stairStyle', '#s-stairStyle', '1 Terrain', ALL, ['stairs'], '0 = steps (treads with bridge levels), 1 = ramp (default). Declared floor links are always ramps.'),
    e('rampDepth', '#s-rampDepth', '1 Terrain', ALL, ['stairs', 'ramp'], 'Ramp length into the terrace, in tiles. The slope is jump / depth.'),
    e('tread', '#s-tread', '1 Terrain', ALL, ['stairs', 'steps'], 'Rise of one tread, in sub-terraces (steps style only).'),
    e('stairW', '#s-stairW', '1 Terrain', ALL, [], 'Stair / ramp width in tiles. 0 = no stairs (declared floor links are still built).'),
    e('smooth', '#s-smooth', '1 Terrain', ['A'], ['techA'], 'Chaikin smoothing passes of the A contours.', { badge: 'A' }),
    e('radius', '#s-radius', '1 Terrain', ['B'], ['techB'], 'Blur radius of B\'s distance field (rounder shapes).', { badge: 'B' }),
    // ---- 2 Room types
    e('t-rooms', '#t-rooms', '2 Room types', ALL, [], 'Rooms layer: watershed rooms, cores and a spanning tree; ramps only where the tree crosses. Small maps (10x10 to 48x48) find no rooms: use the real map or lower Room radius.'),
    e('roomsPreset', '#roomsPreset', '2 Room types', ALL, ['rooms'], 'Default (terraces 5, core 20, radius 9, min plateau 5) or Balanced types (terraces 3, core 100, radius 5, min plateau 120: evens out Cake / Diorama / Ascension). It also sets Terraces and Min plateau.'),
    e('roomsMinCore', '#s-roomsMinCore', '2 Room types', ALL, ['rooms'], 'Smallest core (tiles) that counts as a room centre.'),
    e('rRadius', '#s-rRadius', '2 Room types', ALL, ['rooms'], 'Room size scale. Smaller values find rooms on small maps.'),
    e('roomsCross', '#s-roomsCross', '2 Room types', ALL, ['rooms'], 'Path cost of crossing a terrace gate when rooms are joined.'),
    e('roomsIsoLimit', '#s-roomsIsoLimit', '2 Room types', ALL, ['rooms'], 'Unconnected regions smaller than this (tiles) become decorative (not walkable).'),
    e('dacAuto', '#dacAuto', '2 Room types', ALL, ['rooms'], 'Framing by room type: one framing per room type, never mixed. With one room chosen only the framing of its type is on (Cake rings, Ascension walls or the Pocket of a Diorama); with several, the union; with Whole map, all three, each acting only on the rooms of its own type. The three switches follow the rule while this is on; turn it off to choose by hand.'),
    e('t-cake', '#t-cake', '2 Room types', ALL, CAKE, 'Cake rings: concentric height rings per terrace link of each Cake room (a bowl or a pyramid). Same geometry in Box, A, B and C.', { lock: DAC_LOCK }),
    e('cakeLayers', '#s-cakeLayers', '2 Room types', ALL, [...CAKE, 'cakeOn'], 'Cake: number of rings.'),
    e('cakeStep', '#s-cakeStep', '2 Room types', ALL, [...CAKE, 'cakeOn'], 'Cake: height of one ring (x terrace height).'),
    e('cakePer', '#s-cakePer', '2 Room types', ALL, [...CAKE, 'cakeOn'], 'Cake: tiles per ring.'),
    e('cakeSeam', '#s-cakeSeam', '2 Room types', ALL, [...CAKE, 'cakeOn'], 'Cake: seam window of a bowl, in tiles.'),
    e('t-ascWalls', '#t-ascWalls', '2 Room types', ALL, ASC, 'Ascension walls: thin walls on the blocking faces of Ascension rooms; low on the faces that face the camera.', { lock: DAC_LOCK }),
    e('ascHeight', '#s-ascHeight', '2 Room types', ALL, [...ASC, 'ascOn'], 'Ascension wall height (absolute).'),
    e('ascCut', '#s-ascCut', '2 Room types', ALL, [...ASC, 'ascOn'], 'Wall cut height: the height of the LOW walls on the faces that face the camera (the Zelda cut). 0.15 = the usual cut; the full wall height = no cut. Visual only.'),
    e('ascGate', '#s-ascGate', '2 Room types', ALL, [...ASC, 'ascOn'], 'Gate width, tiles: 0 = every room transition of an Ascension room stays open. 1-5 = only a gate of that width stays open around each crossing (used transitions, the drawn routes, the chain gates); the rest of the border becomes wall, so the room reads as an enclosure. Visual only: walking, routes and the tree do not change.'),
    e('t-pocket', '#t-pocket', '2 Room types', ALL, POCKET, 'Pocket view: a chosen Diorama room (chip, or a click in the world) is drawn as its pocket: the same room with generated surroundings.', { lock: DAC_LOCK }),
    e('pocketFraming', '#pocketFraming', '2 Room types', ALL, [...POCKET, 'pocketOn'], 'Pocket framing: Cerro (hill), Lago (lake), Cascada (falls), Isla (island), Caída (drop). Auto = by the room\'s shape. It changes nothing until a Diorama room is chosen.'),
    e('pocketHeight', '#s-pocketHeight', '2 Room types', ALL, [...POCKET, 'pocketOn'], 'Relief multiplier of the pocket\'s decoration only. It changes nothing until a Diorama room is chosen.'),
    e('dacShow', '#dacShow', '2 Room types', ALL, ['rooms', 'dacWhole'], 'Show framing on the whole map: All three framings (type tint and Diorama outline on), or only Cake rings, Ascension walls or the Diorama rooms. Choosing one type isolates the view fully: the type tint, the room borders and the footprint outline go off (Diorama turns its outline on, because a Pocket is drawn only for a chosen room); you can switch any of them back on by hand. With rooms chosen the room types decide.'),
    e('dacView', '#dacView', '2 Room types', ALL, ['rooms'], 'DAC view: Chain = the rooms the route(s) from the stake to the objective(s) cross; every land tile outside them is flattened to the lowest ground in a neutral grey (visual only: walking, the route and the room types do not change). Whole map = the whole map as before. Chain needs a stake and an objective with a route, and no room chosen.'),
    e('gateMarks', '#t-gateMarks', '2 Room types', ALL, [...RM, 'chainOn'], 'Gate markers (chain view): the open borders between consecutive rooms of the chain as a bright line, and the low camera-side Ascension wall stubs (the Zelda cut) darker than the full walls, so a gate and a cut wall cannot be confused.'),
    e('chainExtra', '#s-chainExtra', '2 Room types', ALL, [...RM, 'chainOn'], 'Chain: extra rooms per leg (N). Each leg (stake -> objective 1 -> ...) may be up to N rooms longer than its shortest path; the longest simple room path without a blocked edge or a repeated room is taken.'),
    e('roomRule', '#roomRule', '2 Room types', ALL, [...RM, 'chainOn'], 'Room type rule in the chain view: V16.4 (the usual classification) or Along the route (by role: entry terrace != exit terrace = Cake, Up if it climbs; >= 2 terraces and no used internal terrace edge = Diorama; the rest Ascension). A second Diorama in a row becomes Ascension in both.'),
    e('dioChain', '#dioChain', '2 Room types', ALL, [...RM, 'chainOn'], 'Diorama in chain view: Off, or Corridor (DAC: the doors the chain uses decide the structure, one bridge per door; the type follows the ascent of the footprint and the rank; see docs/crystallizers/02-room-types/README.md D32), or M2 (the Diorama footprint moves into the free grey space, a pocket grows around it, the route keeps passing on a transit landing at the old place and a bridge leads to the footprint) / M1 (the footprint moves to the centre of its own old place plus the nearest free tiles). Only the Dioramas of the chain; one that fails the 50 % free-perimeter rule, the shift cap or the bridge test is drawn as Ascension. The Pocket view is a different thing.'),
    e('dioProto', '#dioProto', '2 Room types', ALL, RM, 'Diorama prototype: one click loads the host scene of one of the eight prototypes of the corridor Diorama (Cima leaf / corridor, Arena leaf / corridor, Isla leaf / corridor, Quebrada, Mirador), places the stake and the objectives, sets Cam 1 at terH 1, switches the Diorama option to Corridor (DAC) and frames the host room. Where the type is not the natural one of the host, it is forced (Isla has no natural host in the four fixed scenes). Off clears the forced type.'),
    e('cakeCut', '#cakeCut', '2 Room types', ALL, [...CAKE, 'cakeOn'], 'Cake camera cut: Off, or remove the Quadrant / Half of each ring toward the camera so the platform is seen (Down: the tile drops to the core floor; Up: no ring). Rings stay per link.'),
    e('anchors', '#t-anchors', '2 Room types', ALL, RM, 'Non-walkable as anchors: the tiles that are not walkable in the rooms layer (isolated terrain, wall / cliff / Steep margins) are drawn grey and RAISED by the anchor height, as a reminder of the structural anchors, instead of the flat not-walkable tone. Visual only: walking does not change. In the Chain view it applies to the chain rooms.'),
    e('anchorH', '#s-anchorH', '2 Room types', ALL, [...RM, 'anchorsOn'], 'Anchor height, in terraces (x terrace height).'),
    e('roomBorders', '#t-roomBorders', '2 Room types', ALL, RM, 'Room borders: blocking faces (orange), open transitions and the ones on a tree path (green).'),
    e('roomTint', '#t-roomTint', '2 Room types', ALL, RM, 'A tint per room.'),
    e('typeTint', '#t-typeTint', '2 Room types', ALL, RM, 'A tint per room type: Cake orange, Diorama green, Ascension blue.'),
    e('nowalk', '#t-nowalk', '2 Room types', ALL, RM, 'Not-walkable tone: isolated terrain and the margins of walls, cliffs and steep slopes.'),
    e('dioOutline', '#t-dioOutline', '2 Room types', ALL, [...RM, 'dioRoom'], 'Outline of the Diorama footprints.'),
    // ---- 3 Stage
    e('stagePreset', '#stagePreset', '3 Stage', ALL, [], null, { keep: true }),
    e('contract', '#t-contract', '3 Stage', ALL, [], 'Art contract placeholders: a body tint per face, framing stones at drops, borders and the shore, the landmark footprint shade and props. Drawn in Box, A, B and C. Props only on packs with landmarks (Shrine-Pier, Shrine-Pier x4).'),
    e('tilesPerH', '#s-tilesPerH', '3 Stage', ALL, ['stageWin'], 'Stage unit: tiles per H, the height of a hero (1 H = this many tiles, horizontally and vertically). 2 = the approved convention "a character is 2 tiles tall". It sets the hero size and the camera distance; the terrain does not change.'),
    e('heroFrac', '#s-heroFrac', '3 Stage', ALL, ['stageWin'], 'Cam 6 zoom: the hero at the pivot measures this share of the panel height. 0.14 = the reference of the design passes.'),
    e('vScale', '#s-vScale', '3 Stage', ALL, ['stageWin'], 'Cam 6 vertical scale: heights about the pivot are multiplied (the hero is not stretched, world billboards are). 1 = the camera of today.'),
    e('exag', '#s-exag', '3 Stage', ALL, ['stageWin'], 'Height exaggeration of the pieces the rules add above the ground (planes walls and columns, volumes, objects, props, landmark): h in H becomes h ** e above 1 H. 1 = none.'),
    e('s5Depth', '#t-s5Depth', '3 Stage', ALL, ['s5Cam9'], 'Depth pass (Stage 5, V3): the 2.5D scene of the room with a real Z per pixel: parallax by the pointer (six poses: left, middle, right by the thirds of the panel, up by the top third), cracks filled, wide holes lit by the backlight, fog by depth, layers darkened by opacity, ambient occlusion at the depth jumps and edge lines. Off = the flat scene of Cam 9, pixel for pixel. The pass runs in time slices (a pose of the biggest room takes about 1.5 s; the page does not block and shows the flat scene until the pose is ready).'),
    e('s5BaseFx', '#s-s5BaseFx', '3 Stage', ALL, ['s5Cam9', 's5DepthOn'], 'Depth effect at the base (Stage 5, V11): how strong the depth pass is at the FOOT of a wall, pillar or step face compared with its top. 1 = the same over the whole face (V3-V10); lower values give a gradient: full at the tip, weaker toward the foot, so the base of a pillar does not get as dark as its top. Tops, floors, stairs and the hero are not affected. Recomputes the frames (the warp is reused).'),
    e('s5Light', '#s-s5Light', '3 Stage', ALL, ['s5Cam9', 's5DepthOn'], 'Halo (Stage 5, V3, D7): the strength of the backlight over the holes where the parallax uncovers the void behind the scene. 0.4 = the mock. Recomputes the frames (the warp is reused).'),
    e('s5Guide', '#t-s5Guide', '3 Stage', ALL, ['s5Cam9'], 'Guide (Stage 5, V4): over the 2.5D scene of Cam 9, the route of the incursion (the DAC3 route from the stake to the goal, dashed and fainter where the floor is hidden behind a wall), the entry and the exit of the room, and the hero (a click on a tile puts it there; with a mark mode on, the click places the stake or an objective). Off = the scene of V2 / V3 without any of it. The chain strip above the panel is not part of it.'),
    e('s5Flow', '#t-s5Flow', '3 Stage', ALL, [], 'Flow marks (Stage 5, V9; ON by default): reads the room graph of the whole map and the route of the incursion and shows (1) the ROLE of each room from the direction the route crosses it (X across the view, Z along its depth, Hub when there is no dominant direction; the camera is fixed), (2) the PROGRESS POINTS: rooms where several branches converge (3 neighbours or more), numbered in route order, (3) the FALSE ENTRANCES of each room (the doors the route does not use) and where each one leads: a dead end, a detour that rejoins the route ahead or behind, a shortcut or a loop. In the chain strip (role, step, false count; the tooltip has the full text), in the info line and, in Cam 9, as door marks on the floor (a colour per lead; a white ring = another door between rooms the route does cross). Reads the shape and writes nothing into it. Off = the strip, the info line and Cam 9 of V8.'),
    e('s5PillarRule', '#t-s5PillarRule', '3 Stage', ALL, ['s5Cam9'], 'Pillar rule (Stage 5, V10; ON by default, to confirm; [U] 2026-12-02 00:45 "procede" after the measure on the union of 27, 20, 17, 6, 5: 236 pillars on 581 ring tiles, 129 of them touching another one, pillars 20.2 % of the painted pixels against walls 23.8 %): the candidates of the mock rule (ends of straight wall runs, every <= 12 cells, gate jambs) are KEPT by priority, the jambs of a gate first, then the corners ("the corner commands"), then the rest, and only while the free space between the edges of two kept pillars is at least the spacing. A pillar that is not kept goes back to being the wall it replaced: floor, ring, stairs and route do not change. Off = the pillars of the mock. Another scene, so the depth frames are computed again. Every number is PROV (README 1.11).'),
    e('s5PillarGap', '#s-s5PillarGap', '3 Stage', ALL, ['s5Cam9', 's5PillarOn'], 'Pillar spacing (Stage 5, V10): the free space between the edges of two kept pillars, in cells (a tile is 2 cells), 0 to 16, 6 by default (the 5F "separation >= 6 between tops", v4.6, read edge to edge). 0 keeps every candidate of the mock; a wider spacing keeps fewer pillars. On the union of 27, 20, 17, 6, 5: 236, 130, 92, 66, 52, 34 pillars at 0, 2, 4, 6, 8, 12 cells. Another scene, so the depth frames are computed again.'),
    e('s5Plates', '#t-s5Plates', '3 Stage', ALL, ['s5Cam9'], 'Plates (Stage 5, V12; ON by default; [U] 2026-12-02 "capas", the main tool of the diorama): the sub-terraces of the floor as stacked LAYERS, drawn over the tile painter on floor-top pixels only (the grid, the heights, the walking, the route and the visibility never change): a tone per sub-level inside its terrace, a visible SIDE (a band to the left, in the plate\'s own tone, a darker one) on every plate that stands above its neighbour, a light line on the plate\'s own edge, and a soft shadow at its foot and in its corners (the two shadows add where both reach). It REPLACES the lean of the floor steps (V7.2) while it is on. Sliders: side width, tone, shadow.'),
    e('s5PlateRim', '#s-s5PlateRim', '3 Stage', ALL, ['s5Cam9', 's5PlatesOn'], 'Plates: side width (Stage 5, V12): the px of the band left of a plate that stands above its neighbour (0 = none), 5 by default.'),
    e('s5PlateTone', '#s-s5PlateTone', '3 Stage', ALL, ['s5Cam9', 's5PlatesOn'], 'Plates: tone per sub-level (Stage 5, V12): the lift of each sub-level of a terrace around the middle one, 0 to 0.15, 0.08 by default (the DAC view uses 0.05).'),
    e('s5PlateShadow', '#s-s5PlateShadow', '3 Stage', ALL, ['s5Cam9', 's5PlatesOn'], 'Plates: shadow strength (Stage 5, V12): the darkening at the contact of a plate with the floor below, 0 to 0.5, 0.4 by default; in a corner two shadows add up to 0.7.'),
    e('s5StairFit', '#t-s5StairFit', '3 Stage', ALL, ['s5Cam9'], 'Stairs fitted to their levels (Stage 5, V12; ON by default): the LENGTH of every stair from the real jump between the two levels it joins (not a full terrace) and its WIDTH from the native columns that have a landing above them; a column against a wall (the stair would end in it) stops being floor and becomes wall, never a tile the route walks. A stair entered from the side stays as it was.'),
    e('s5Direct', '#t-s5Direct', '3 Stage', ALL, ['s5Cam9'], 'Direct height (Stage 5, V12; ON by default): the terrace height and the sub-terrace height of the shape act on the 2.5D scene as they do in the DAC view (one scale, 1.4525 cells per DAC height unit; at terH 4 the scene is the same as before). Off = every terrace is 5.81 cells whatever terH is. DAC itself caps the sub-terrace height at terH / (sub-terraces + climb - 0.5).'),
    e('s5Union', '#t-s5Union', '3 Stage', ALL, ['s5Cam9'], 'Common plane (Stage 5, V8; ON by default): the rooms of the window drawn as ONE 2.5D scene instead of the room of the hero alone. The rooms of the DAC3 shape share one continuous plane (global terraces, open borders that are flat), so the union is the floor of all of them with no doorway between two of them, the walls and pillars only where the floor ends, the stairs of the shape, and ONE route stretch from the stake to the goal. The scene is wider than the panel: zoomed in, the view follows the hero until you drag it. The chain strip keeps the numbers (pillars, % hidden, route tiles) of every room. Off = the scene of the room of the hero, as in V1-V7. Needs a window of two rooms or more and Cam 9.'),
    e('s5Relief', '#t-s5Relief', '3 Stage', ALL, ['s5Cam9'], 'Relief (Stage 5, V6; on by default): the 2.5D scene of Cam 9 with the height made readable. (1) A stair is ONE slope: the columns share the landing and a straight profile, the risers line up and the surface has a real slope (one normal) instead of flat tiles with a wall each. (2) Every terrace has its own tone step (15 % per terrace, one palette) and its height weighs 3 times more in the depth pass, so two floors at different terraces separate in the parallax. (3) With the depth pass on, the pointer moves the plane over a wider range in steps of half a pose, and while the exact pose is computed the nearest ready one stays on the panel. Off = the scene of the mock of V2-V5, pixel for pixel; it is a different scene, so the depth frames are computed again.'),
    e('s5Talud', '#t-s5Talud', '3 Stage', ALL, ['s5Cam9'], 'Talud (Stage 5, V7; ON by default since [U] 2026-12-01 13:28, the checkbox turns it off): the converter\'s adjustment that gives perspective to the hard planimetric view of Cam 9. (1) A wall tile with a free lateral side (no wall or pillar next to it) leans: its top is inset 2 px (a quarter of a cell) on that side and a lateral face, shaded darker than the front, joins the top to the foot, so the thin vertical line gets thickness; the foot, the walkable ground and the gates do not move, and a wall inside a run stays a plain box. (2) A pillar is wide at the top and thin at the base: the cap keeps the tile width and the shaft narrows to the "Talud: pillar base" slider (0.70 by default) of it over the top third, straight below. Every number is provisional (nothing in the project defines "talud 2" numerically). The depth pass is untouched. Off = the V6 scene, pixel for pixel; it is a different scene, so the depth frames are computed again.'),
    e('s5TaludOverlap', '#t-s5TaludOverlap', '3 Stage', ALL, ['s5Cam9', 's5TaludOn'], 'Continuous wall (Stage 5, V7.1; ON by default, [U] 2026-12-01 14:03 "overlap default"): under every talud pillar the wall or rail it replaced is drawn too, full tile width and at its own height, and the pillar stands on it. Without it the narrow shaft opens a notch on each side of the pillar that shows the floor behind (measured on the five rooms: 1000-3300 open pixels in the wall band of the pillars, 0 with it outside the lean corner of a free side). The pillar itself is pixel for pixel what it was; the wall under it leans like any wall tile. It is another scene, so the depth frames are computed again.'),
    e('s5TaludWall', '#s-s5TaludWall', '3 Stage', ALL, ['s5Cam9', 's5TaludOn'], 'Talud: walls (Stage 5, V7.1): the lean of the wall tiles with a free lateral side, in the talud unit (1 = a quarter of a cell = 2 px per side, the default; 0 = plain boxes; 2 = 4 px, which read as spikes on the first sheet). It also sets the lean of the wall under a pillar. Provisional like every talud number. It is another scene, so the depth frames are computed again; rails, sub-terrace sides and stairs come next as their own groups.'),
    e('s5Treads', '#t-s5Treads', '3 Stage', ALL, ['s5Cam9', 's5ReliefOn'], 'Stair treads (Stage 5, V7.3; ON by default, [U] 2026-12-01 14:30 "terminemos los pases aqui" after asking for more steps on the stairs): the slope of every stair of the 2.5D scene is tinted as a flight of steps, three treads per tile row: a plain tread, a light lip at its near edge and a dark riser that drops toward the camera. Tone only: the heights, the depth pass and the walking do not change. It is another scene, so the depth frames are computed again.'),
    e('s5Rails', '#t-s5Rails', '3 Stage', ALL, ['s5Cam9', 's5ReliefOn'], 'Stair rails (Stage 5, V7.3b; ON by default, checklist B6 "low railings on both flanks of the stairs"): on the two outer columns of every stair that drops, a thin low rail (3 cells high, 3 px wide) follows the slope, closes with an end face where the stair meets the landing and, with the talud, shows a darker lateral face on its inner side. It is drawn over the scene, the tiles, the heights, the walking and the depth pass geometry do not change; it hides a little floor behind it. It is another scene, so the depth frames are computed again.'),
    e('s5StairLen', '#s-s5StairLen', '3 Stage', ALL, ['s5Cam9'], 'Stair length (Stage 5, V7.6; [U] 2026-12-01 16:19 "las escaleras quedaron largas, acortalas en un 40 %"): the length of the expanded stairs over the DAC one, 0.25 to 1, 0.5 by default. A stair is 4 tile rows, so 1 = 4 rows, 0.75 = 3, 0.5 = 2 and 0.25 = 1: the stair is cut at its LOW end (the high end stays), the same drop is spread over fewer rows (steeper) and the rows that were cut, with the native bottom rows of the DAC stair, become floor of the terrace below at the landing height. The treads and the rails follow the stair. Another scene, so the depth frames are computed again.'),
    e('s5TreadsN', '#s-s5TreadsN', '3 Stage', ALL, ['s5Cam9', 's5TreadsOn'], 'Stair treads per tile (Stage 5, V7.4): how many steps one tile row of a stair is cut into, 1 to 5, 3 by default (the V7.3 look). More treads read as a finer staircase; at 5 a tread is about 3 pixel rows. Another scene, so the depth frames are computed again.'),
    e('s5RailW', '#s-s5RailW', '3 Stage', ALL, ['s5Cam9', 's5RailsOn'], 'Stair rails: width (Stage 5, V7.4): the width in pixels of the top strip of the rails, 2 to 5, 3 by default (the V7.3b look). The lateral face of the talud stays 1 px. Another scene, so the depth frames are computed again.'),
    e('s5TaludSubK', '#s-s5TaludSubK', '3 Stage', ALL, ['s5Cam9', 's5TaludSubOn'], 'Talud: floor steps (Stage 5, V7.4): the lean of the sub-terrace and terrace sides of the floor, in the unit of the walls slider: 1 = 2 px a side (the V7.2 default), 0 = none, 2 = 4 px. Another scene, so the depth frames are computed again.'),
    e('s5TaludSub', '#t-s5TaludSub', '3 Stage', ALL, ['s5Cam9', 's5TaludOn'], 'Talud on the floor steps (Stage 5, V7.2; ON by default, [U] 2026-12-01 14:30 "aun no veo el trabajo sobre el piso y los sub terrazas"): a floor tile that stands higher than a floor tile at its left or right (a sub-terrace step of 1.28 cells or a terrace step of 3.25) gets the same cut corner as a wall: its top is inset by 2 px on that side and the slope is a lateral face down to the lower tile, so the step reads as a leaning side and not as a staircase of rectangles. Connectors, walls, pillars and doorways do not change. It is another scene, so the depth frames are computed again.'),
    e('s5TaludPillar', '#s-s5TaludPillar', '3 Stage', ALL, ['s5Cam9', 's5TaludOn'], 'Talud: pillar base (Stage 5, V7): the width of the shaft of a talud pillar over the width of its cap, 0.3 (a needle under the capital) to 1 (no taper). 0.70 by default: on the sheet of 0.51 | 0.70 | 0.85 [U] preferred 0.70 (0.51 read as a nail with a cap on our 2 x 2 cell pillars). It is another scene, so the depth frames are computed again; it is the first of the talud groups (walls and the continuous wall under the pillars came with V7.1; rails, sub-terrace sides, stairs come next).'),
    e('stageObjects', '#t-stageObjects', '3 Stage', ALL, ['stageWin'], 'Stage objects (S4a): the declared placeholder billboards of the window example (banner, lamp, shrub, pillar), each hH hero heights tall (the hero convention: 1 H = the pixels the hero measures at that depth, line widths and labels included), sorted by depth with the hero. Visual only: the terrain does not change and the shape is not rebuilt. Off = the scene as it is.'),
    e('stageVolumes', '#t-stageVolumes', '3 Stage', ALL, ['stageWin'], 'Stage volumes (S4b): the declared volumes of the window example (rectangles with flat roofs, hH hero heights above the nearest walkable ground, on a 0.25 H grid) raised on tiles that are ALREADY blocked, as real geometry: they follow the vertical projection and occlude like terrain. The walkable footprint is never touched; at Cam 6 yaw 180 no walkable tile loses more than 25 % of its pixels to a volume (worst measured 16.9 %), with other cameras of mode 3 volumes can hide tiles; a tile that is walkable, void, water, within 2 tiles of a transition or already higher is omitted (the info line counts them). Rebuilds the shape. Off = the scene as it is.'),
    e('stageOrient', '#t-stageOrient', '3 Stage', ALL, ['stageWin'], 'Orientation by room (C1): the camera yaw of Cam 6 is the yaw of the room the hero stands in, in multiples of 90 degrees (a cut on crossing). Each room of the window gets a DIRECTION from its geometry and the order of the list (not from the DAC type): the axis of the walk (entry gate -> exit gate; in the first / last room, the gate -> the highest part), length / width >= 1.5 = Z (the camera looks along the axis, the exit at the back), <= 1 / 1.5 = X (across, the higher side at the back), in between = Hub (as Z). Off = the example yaw, as before.'),
    e('stageFrame', '#stageFrame', '3 Stage', ALL, ['stageWin'], 'Framing (C1): Hero = the follow camera of S1 (hero share of the panel). Room = the same Cam 6 (pitch, FOV) frames the whole room of the hero, centred on it, with its yaw; the hero stays drawn.'),
    e('stageCamSpace', '#t-stageCamSpace', '3 Stage', ALL, ['stageWin'], 'Camera space by room (PR softlock, hypothesis of MODELO_ACTUAL v2.2): the camera of Cam 6 follows the hero 1:1 until it reaches the edge of its space ALONG THE VIEW AXIS (the lateral axis is as before); then it stops and the hero reaches it: bigger toward the camera (south), smaller away from it (north), by the scale law of the camera. The margins come from the profile of the room (Z narrow, X long: near 0, far 4 H; Hub wide: no stop, as DQ3). Off = the camera of today.'),
    e('stageHeight', '#stageHeight', '3 Stage', ALL, ['stageWin'], 'Height treatment (PR lego, rule L2\' of verticalidad_lego.md; DAC3 only): Auto = what the example declares (the mockups M1 / M3 Up, a Diorama Down, the control C0 Mid); Mid = the terrain of today; Up = every jump between the walkable terraces of the room measures m x one terrace (m = the base terrace of the room, 1-3) and the scenery rises with it; Down = the highest terrace stays and the others fall m x one terrace per jump. The tiles, regions, walking graph and stairs are identical; ramps get steeper. A room on a single terrace gains nothing.'),
    e('stageCakeLego', '#stageCakeLego', '3 Stage', ALL, ['stageWin'], 'Cake under lego (PR lego3, A538; DAC3 only; used only in a room with a Cake, a height treatment Up / Down and m >= 2): Rest (default) = only the terrace grows, the Cake rings stay as they were at the foot and leave a rest before the high terrace, then the (shorter) stair; Scale = the rings are m times more numerous with the same height per ring, so the Cake reaches the high terrace. Auto (Scale when the Cake is the only ascent to the highest terrace) is counted in the results, not built.'),
    e('stageEdge', '#stageEdge', '3 Stage', ALL, ['stageWin'], 'Edge style (PR t79, A547; DAC3 drawing technique, src/s3/hybrid.js): Square (default) = the tile-exact edges of Box; Hybrid = the edges of the platforms that FACE the camera (angle under 45 degrees to the way back to the camera, the yaw of the room) stay square and every other edge (the back, the sides) is smoothed (Chaikin as technique A), the ends of the square runs and the footprint of the stairs fixed. Visual only; the walking, the heights and the pick are the ones of Box.'),
    e('stageDolly', '#t-stageDolly', '3 Stage', ALL, ['stageWin'], 'Camera dolly by progress (PR pend P8, F5): the scale of the pivot (heroFrac) grows with the hero\'s progress along the path of the room, from the entrance to the goal: heroFrac x (1 + gain x progress). Cam 6 / Cam 8; render.js and the FOV are not touched. Off by default (the canvas is the one of before, byte for byte).'),
    e('stageDollyGain', '#stageDollyGain', '3 Stage', ALL, ['stageWin'], 'Gain g of the camera dolly by progress (0, 0.15, 0.30, 0.45): at the goal the pivot scale is (1 + g) times the one at the entrance.'),
    e('stageTerraces', '#stageTerraces', '3 Stage', ALL, ['stageWin'], 'Terraces (PR pend P1, F8): the terraces of the map the Stage window is cut from. What you set here AFTER opening an example wins over the example\'s own value (the shape is rebuilt) and the value goes back when you leave the Stage window. The window is a list of ROOMS: with other terraces the rooms change (their ids too), so a window made of room ids can land on other ground or on nothing; the legacy example "Diorama 31" loses its room.'),
    e('stageFrameNb', '#t-stageFrameNb', '3 Stage', ALL, ['stageWin'], 'Neighbours as frame (PR pend P4, T62; DAC3 only): the rooms next to the window are drawn as REAL ground instead of the walls and columns of the planes; with a height treatment Up / Down each one gets the lego of its own terraces. Off by default (the canvas is the one of before, byte for byte). Visual only.'),
    e('stagePlatDebug', '#t-stagePlatDebug', '3 Stage', ALL, ['stageWin'], 'Platforms (debug) (PR Q3, phase 1; DAC3 only): the platforms of the window rooms, from the transcription of the user\'s SequenceA (src/s3/platforms.js), tinted by flow type (Hub orange, Corridor blue, Leaf green, Small / Micro grey, Isolated red). Debug view without occlusion; nothing else uses the platforms yet. Off by default (the canvas is the one of before).'),
    e('stageOnlyFront', '#t-stageOnlyFront', '3 Stage', ALL, ['stageWin'], 'Only rooms in front (PR Q4, A571-A572; DAC3 only): the window rooms that lie between the camera and the hero\'s room (mean view depth smaller than the near end of the hero\'s room, yaw of the room) are not drawn. Visual only: shape, walking and route do not change. Off by default (the canvas is the one of before).'),
    e('stageCam7Depth', '#stageCam7Depth', '3 Stage', ALL, ['stageWin'], 'Cam 7 depth scale in mode 3 (PR Q6, D3 of [U]): Cam 7 draws height and depth at the same scale (a wall takes the space of a tile of ground); with a depth scale below 1 the ground is compressed against the height (ratio 1 / scale: 2 at 0.5, 2.5 at 0.4, 1.67 at 0.6; Cam 6 reads 2.14) and Cam 7 follows the hero like Cam 6. 1 = Cam 7 of before. Window examples start at 0.5 [R]; the cameras of the other modes are not touched.'),
    e('stageVert', '#t-stageVert', '3 Stage', ALL, ['stageWin'], 'Compositional verticality (PR verticality, family A, V1a of verticalidad.md; DAC3 only): the walkable levels of the hero\'s room are ordered by their mean view depth (yaw of the room) and their heights re-assigned monotonically, so nothing walkable in front of the hero is higher than the hero and the floor rises away from the camera. Only the level of the room\'s walkable tiles changes: the walkable set, regions, walking graph and stairs are identical; a room with stairs or a single level is left alone (conflict, never forced). Off = the viewer of today.'),
    e('stageCamProfile', '#stageCamProfile', '3 Stage', ALL, ['stageWin'], 'Camera space profile: Auto = by the role (Z / X / Hub) of the room of the hero; Narrow / Long / Wide force one (near margin 0 / 0 / no stop, far margin 4 H / 4 H / none). Used only with "Camera space by room" on.'),
    e('stagePlanes', '#t-stagePlanes', '3 Stage', ALL, ['stageWin'], 'Planes by room (C2): with the camera of the room (the yaw of the orientation), what lies OUTSIDE the room is classified per column of the view: BACK (beyond the far end of the room in that column) becomes a closing wall (the first 2 tiles raised 3 H over the highest walkable ground of the room), SIDE gets 1 x 1 columns of 3 H every 3 rows along the axis, FRONT (before the near end) is lowered below the lowest ground of the room so it does not hide it. Only tiles that are not walkable and not void change; the walkable footprint never changes. Rebuilds the shape (also when the hero crosses to another room). Off = the scene as it is.'),
    e('stageProps', '#t-stageProps', '3 Stage', ALL, ['stageWin'], 'Props by room (C3): for the room the hero stands in (with the yaw of the orientation): a walkable path along the axis of the room (entry gate to exit gate; in the first / last room from the end nearest the camera to the goal), torches (lamps of 1.2 H) on both sides of it every 4 tiles, 2 pillars of 2 H at the exit gate of every room but the last, and the goal (the landmark) on the highest terrace of the BACK half of the last room. Billboards only: the shape is not rebuilt and the terrain does not change. Never on steps, ramps or gates. Off = the scene as it is.'),
    e('stageBorder', '#stageBorder', '3 Stage', ALL, ['stageWin'], 'Stage border (S2): the ground outside the footprint of the window closes the stage. Off = the scenery as it is; Island = a shallow moat of water around the footprint; Quebrada = a rise on the far side and a deep drop on the camera side (the camera side follows the real yaw of Cam 6). Visual only: the footprint and the walking do not change. Profile heights are in H, TH = 0.8 H (a hypothesis, S6 calibrates).'),
    e('stageUnits', '#t-stageUnits', '3 Stage', ALL, ['stageWin'], 'Measures in H: the height of a terrace is 2 H (terH = 2 x tiles per H, subH = 0.22 x terH) and the terH / subH controls are hidden, so the terrain follows the hero scale. Off: terH and subH are yours again (they keep the derived values). Turning it on again derives them again.'),
    e('stageReset', '#stageReset', '3 Stage', ALL, ['stageWin'], 'Reset: tiles per H 2, hero share 0.14 and Measures in H on.'),
    e('stageFollow', '#t-stageFollow', '3 Stage', ALL, ['stageWin'], 'Follow the hero: Cam 6 keeps the hero centre at the screen centre (clamped at the window, never on the far side). A manual pan, zoom or orbit suspends it; press it again (or double-click the view) to follow again.'),
    e('stageWindow', '#stageWindow, #stageWinDefault', '3 Stage', ALL, ['stageWin'], 'Window (M2c): the zones of the window, in order. Click a row to add or remove a zone; the order of the marks is the order of the route and the first one is where the hero starts. Zones that are not neighbours are allowed (a warning below the list; Next room jumps). Default window = the lowest zone alone.'),
    e('stagePrev', '#stagePrev', '3 Stage', ALL, ['stageWin'], 'Move the hero to the centre of the previous room of the window.'),
    e('stageNext', '#stageNext', '3 Stage', ALL, ['stageWin'], 'Move the hero to the centre of the next room of the window.'),
    // ---- 4 Curves (C)
    e('curvesPreset', '#curvesPreset', '4 Curves (C)', ['C'], ['techC'], 'Displacement rules of C: Ordered, Balanced or Natural.', { badge: 'C' }),
    e('wallPass', '#wallPass', '4 Curves (C)', ['C'], ['techC'], 'Blocks built in front of C\'s walls: T3 strata blocks (default), T2 Voronoi blocks, Off. Not the same as Wall dressing (all techniques).', { badge: 'C' }),
    e('wallExtrude', '#s-wallExtrude', '4 Curves (C)', ['C'], ['techC', 'wallNotOff'], 'How far the wall blocks stick out (T3 and T2).', { badge: 'C' }),
    e('wallStrata', '#s-wallStrata', '4 Curves (C)', ['C'], ['techC', 'wallT3'], 'T3: strata per terrace.', { badge: 'C' }),
    e('wallColumn', '#s-wallColumn', '4 Curves (C)', ['C'], ['techC', 'wallT3'], 'T3: column spacing, in tiles.', { badge: 'C' }),
    e('t2Spacing', '#s-t2Spacing', '4 Curves (C)', ['C'], ['techC', 'wallT2'], 'T2: lateral spacing of the blocks, in tiles.', { badge: 'C' }),
    e('t2Rows', '#s-t2Rows', '4 Curves (C)', ['C'], ['techC', 'wallT2'], 'T2: height passes.', { badge: 'C' }),
    e('t2Group', '#s-t2Group', '4 Curves (C)', ['C'], ['techC', 'wallT2'], 'T2: group width, in tiles.', { badge: 'C' }),
    e('t2Jitter', '#s-t2Jitter', '4 Curves (C)', ['C'], ['techC', 'wallT2'], 'T2: jitter.', { badge: 'C' }),
    // ---- 5 Floors
    e('floorsView', '#floorsView', '5 Floors', ALL, ['floors'], 'Single floor, exploded stack or cutaway of the landmark\'s floors (the stack and the cutaway need an orthographic camera). The floors are interior levels inside a shell; the cutaway is a schematic of stacked section maps.', { options: { stack: ['ortho'], cut: ['ortho'] } }),
    e('t-backdrop', '#t-backdrop', '5 Floors', ALL, ['floors', 'singleFloor', 'cam1'], 'Floor backdrop (Option 2): a wall attached to the chosen floor (no gap by default) with a stepped profile that rises behind it, so the floor reads as inside a shell. Heights are the real exterior heights over the floor, placed by a mirror across the back edge; the height multiplier is stylization (on floor 2 the whole profile is). Decoration only: not walkable. The floor itself does not change. Cam 1 only (composed for the Cam 1 axis); the Exterior layer has none.'),
    e('backdropGap', '#s-backdropGap', '5 Floors', ALL, ['floors', 'singleFloor', 'cam1', 'backdropOn'], 'Backdrop gap, 0-8 ground tiles (default 0): 0 = the wall rises from the floor edge; above 0 an apron at the height of the floor edge (not walkable) is inserted between the floor and the foot of the wall.'),
    e('backdropHeight', '#s-backdropHeight', '5 Floors', ALL, ['floors', 'singleFloor', 'cam1', 'backdropOn'], 'Backdrop height, 1-4: multiplies the whole rise of the wall above the floor edge (never the floor). The wall is a stepped profile (stylization: first riser one character = 2 tiles, then one terrace, 3 treads, tapering) with the real exterior height over the floor, mirrored across the back edge, as a lower bound.'),
    // ---- 6 Macroform
    e('macroView', '#macroView', '6 Macroform', ALL, ['macroform'], 'Macroform view of the volume (crystallizer 6): Off = the heightmap exterior of the same source (quantized terraces); Exterior, Quadrant removed (the quadrant facing the camera), Interior only (floors, ramp, shaft) and a Horizontal cut at floor 1 / 2 / 3 are drawn from the column intervals, one block per voxel run, Box-style. One view (no compare grid). Cam 1-5 only (Cam 6 and Cam 7 show the heightmap). The volume uses 1 tile of height = 1 tile of width, the heightmap uses terraces, so their vertical scales differ.', { options: { exterior: ['cam15'], quad: ['cam15'], interior: ['cam15'], cut: ['cam15'] } }),
    // ---- Shared passes
    e('outlines', '#t-outlines', 'Shared passes', ALL, [], 'Dark outlines on caps and walls.'),
    e('gradient', '#t-gradient', 'Shared passes', ALL, [], 'Shading gradient on cliffs.'),
    e('rampLines', '#t-rampLines', 'Shared passes', ALL, ['stairs', 'ramp'], 'Cross lines on ramps: a steep ramp reads as a flight of steps.'),
    e('sliced', '#t-sliced', 'Shared passes', ALL, [], 'Time-sliced frame: the exact frame (the same picture, byte for byte) is drawn in the background a few milliseconds at a time, so the page never blocks; while it is pending you see the last picture moved by the camera, with the route and markers live, and a calculating message; any move cancels it and a new one starts about 0.1 s after the last input. One panel, orthographic and oblique cameras only, no art contract (Compare, Floors, Macroform, Cam 6 and the first draw of B / C keep the normal frame). On by default (the picture is the same with it on or off).'),
    e('dress', '#t-dress', 'Shared passes', ALL, [], 'Wall dressing: strata, lip, foot and base rocks on cliffs of 0.5 terrace or more. The same pass in all techniques; not the same as Wall pass (C only).'),
    // ---- Overlays
    e('features', '#t-features', 'Overlays', ALL, ['packMasks'], 'Water, waterfall and cave masks of the pack.'),
    e('markers', '#t-markers', 'Overlays', ALL, ['markers'], 'Landmark markers and labels.'),
    e('zones', '#t-zones', 'Overlays', ALL, ['zoneRole'], 'Zone ids in colour.'),
    e('edges', '#t-edges', 'Overlays', ALL, ['edgeRole'], 'Edge map: red barrier, cyan pass.'),
    e('masks', '#t-masks', 'Overlays', ALL, ['maskRole'], 'Graded masks: path, vegetation, POI.'),
    e('veil', '#t-veil', 'Overlays', ALL, ['slice'], 'Veil over the scenery outside the slice.'),
    e('border', '#t-border', 'Overlays', ALL, ['slice'], 'Slice border, coloured from the edge map: red barrier, cyan pass, yellow unmarked, white map edge.'),
    // ---- Incursion
    e('incursion', '#m-stake, #m-obj, #m-rm, #m-clear', 'Incursion', ALL, ['singleFloor', 'heightmapView'], 'Place the stake, add or remove objectives; the route runs from each objective to the stake over the walkable tiles, ramps included.'),
    // ---- Diagnostics (folded)
    e('regions', '#t-regions', 'Diagnostics', ALL, [], 'Colour each walkable region: what is connected to what.'),
    e('passes', '#t-passes', 'Diagnostics', ALL, ['passes'], 'Stair marks.'),
    e('edgeWarn', '#t-edgeWarn', 'Diagnostics', ALL, RM, 'Electric-blue outline of large regions that stay unconnected (edge problems); it only draws when the info line reports some.')
  ];
  const RETIRED = []; /* controls that exist in the DOM but are not in the table: none (the Layout selector was removed in the UI pass, PR 2); the list stays for the tests that read it */

  const unmet = (en, ctx) => en.req.map((k) => R[k]).filter((r) => !r.ok(ctx)).map((r) => r.text);
  const requiresText = (list) => 'Requires: ' + list.join(' · ');
  const tipOf = (en, ctx) => { const u = unmet(en, ctx); return u.length ? { ok: false, text: requiresText(u) } : { ok: true, text: en.help }; };

  /* ---- DOM ---- */
  const holder = (el) => el.closest('label.sl, label.tg') || el.closest('.row') || el;
  function refresh(root, ctx) {
    for (const en of TABLE) {
      const els = [...root.querySelectorAll(en.dom)]; if (!els.length) continue;
      const tip0 = tipOf(en, ctx), locked = tip0.ok && !!en.lock && en.lock.on(ctx), tip = locked ? { ok: true, text: en.lock.text } : tip0, seen = new Set();
      for (const el of els) {
        const h = en.dom.includes(',') || els.length > 1 ? el : holder(el); // a group of buttons: each one; a single labelled control: its label
        if (el.dataset.def === undefined) el.dataset.def = el.type === 'checkbox' ? (el.checked ? '1' : '0') : String(el.value);
        el.disabled = !tip.ok || locked; el.setAttribute('aria-disabled', tip.ok && !locked ? 'false' : 'true');
        if (!seen.has(h)) {
          seen.add(h); h.classList.toggle('inactive', !tip.ok);
          if (!en.keep) { if (h.title !== tip.text) h.title = tip.text; if (h !== el && el.title) el.removeAttribute('title'); }
          const non = el.type === 'checkbox' ? el.checked : el.dataset.def !== String(el.value);
          const host = h.querySelector(':scope > span') || h; let tag = host.querySelector(':scope > .inact'); /* the tag goes inside the label text so a grid label keeps its two columns */
          if (!tip.ok && non && h !== el) { if (!tag) { tag = document.createElement('em'); tag.className = 'inact'; tag.textContent = 'inactive'; host.appendChild(tag); } } else if (tag) tag.remove();
        }
      }
      if (en.options) for (const o of root.querySelectorAll(en.dom + ' option')) { const rq = en.options[o.value]; const u = rq ? rq.map((k) => R[k]).filter((r) => !r.ok(ctx)).map((r) => r.text) : []; o.disabled = u.length > 0; o.title = u.length ? requiresText(u) : ''; }
    }
  }
  /* the badge [A] / [B] / [C] of the controls that change only one technique */
  function badges(root) {
    for (const en of TABLE) if (en.badge) { const el = root.querySelector(en.dom); if (!el) continue; const h = holder(el), host = h.querySelector(':scope > span') || h; if (host.querySelector(':scope > .bdg')) continue; const b = document.createElement('b'); b.className = 'bdg'; b.textContent = en.badge; host.insertBefore(b, host.firstChild); }
  }
  /* group the controls of the sliders and the toggles by crystallizer (the DOM ids do not change: only the order and the section headers) */
  function layout(root) {
    const aside = root.querySelector('aside'), sliders = root.querySelector('#sliders'), toggles = root.querySelector('#toggles'), mk = (name, parent, fold) => {
      const s = document.createElement(fold ? 'details' : 'section'); s.className = 'grp'; s.dataset.group = name;
      const h = fold ? document.createElement('summary') : document.createElement('h3'); h.textContent = name; s.appendChild(h); parent.appendChild(s); return s;
    };
    const box = {};
    const put = (g, node) => {
      if (g === 'Source & slice') { root.querySelector('#slice').insertBefore(node, root.querySelector('#sliceInfo')); return; } /* the scenery margin belongs to the slice block (no header of its own) */
      if (!box[g]) box[g] = mk(g, ['1 Terrain', '2 Room types', '3 Stage', '4 Curves (C)'].includes(g) ? sliders : g === 'Source & slice' ? root.querySelector('#slice') : toggles || aside, g === 'Diagnostics'); if (node && node.parentNode !== box[g]) box[g].appendChild(node); };
    for (const en of TABLE) {
      if (!['1 Terrain', '2 Room types', '3 Stage', '4 Curves (C)', 'Shared passes', 'Overlays', 'Diagnostics'].includes(en.group) && en.id !== 'margin') continue;
      const els = [...root.querySelectorAll(en.dom)]; if (!els.length) continue;
      put(en.id === 'margin' ? 'Source & slice' : en.group, holder(els[0]));
    }
    const fl = root.querySelector('#floors'), mc = root.querySelector('#macro'), inc = root.querySelector('#incursion'), disp = toggles && toggles.parentNode;
    if (fl && disp) aside.insertBefore(fl, disp); // 5 Floors after the crystallizer blocks, before the shared passes and the overlays
    if (mc && disp) aside.insertBefore(mc, disp); // 6 Macroform right after 5 Floors
    if (inc && box.Diagnostics) toggles.insertBefore(inc, box.Diagnostics); // Incursion before the folded Diagnostics
    for (const h of root.querySelectorAll('#sliders > h3')) h.remove(); // the old per-block headers (Shaping, Passes, ...)
    const dh = toggles && toggles.previousElementSibling; if (dh && dh.tagName === 'H3' && dh.textContent === 'Display') dh.remove();
    return box;
  }
  /* docs/controls.md, generated from the table */
  function docs() {
    const L = ['# Controls', '', 'GENERATED from `src/controls.js` by `tools/gen_controls_doc.js` (run by `tools/build.py`); do not edit by hand. `tools/test_controls.js` checks that this file is in sync.', '',
      'A control whose requirement is not met is greyed out and cannot be used; its tooltip lists only what to activate. When the requirement is met the tooltip is the help text below.', '',
      'Techniques: Box, A, B, C = the panels the control changes; a badge [A] / [B] / [C] in the panel marks the controls that change only one technique.', ''];
    for (const g of GROUPS) {
      const rows = TABLE.filter((x) => x.group === g); if (!rows.length) continue;
      L.push('## ' + g, '', '| id | techniques | requires | help |', '|---|---|---|---|');
      for (const x of rows) L.push(`| ${x.id} | ${x.tech.length === 4 ? 'all' : x.tech.join(' ')} | ${x.req.length ? x.req.map((k) => R[k].text).join(' · ') : '-'}${x.lock ? ' (locked while: ' + x.lock.doc + ')' : ''} | ${x.keep && !x.help ? '(keeps its own tooltip: see the title in the viewer)' : x.help} |`);
      L.push('');
    }
    if (RETIRED.length) { L.push('## Not in the table', ''); for (const r of RETIRED) L.push(`- \`${r.id}\` (${r.dom}): ${r.note}`); L.push(''); }
    return L.join('\n');
  }
  E.controls = { GROUPS, TABLE, RETIRED, REQ: R, unmet, requiresText, tipOf, holder, refresh, badges, layout, docs };
})(typeof window !== 'undefined' ? (window.EVO = window.EVO || {}) : (globalThis.EVO = globalThis.EVO || {}));
