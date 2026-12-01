# 07 · Stage 5 (the 2.5D pass as a crystallizer)

**Internal number 7, user-facing name "Stage 5"** (user's decision, 2026-11-30 04:12). Floors keeps its internal number 5.

## 1. Status

**Design draft V0 (2026-11-30). PR 1 = THE SHELL (this branch, `stage5-pr1-shell`): the viewer has a mode 7 "Stage 5", a copy of the Stage (mode 3) as a mode of its own, so the tool can be merged and published and used from the page; the 2.5D pass itself is NOT built. PR 1b (same branch, section 1.1): the panel is cleaned to what applies and works.** What exists of the pass is
a throwaway mock-up in Python (folder `mock/`), made from the real DAC3 data, that shows the conversion DAC room ->
2.5D sprite scene -> depth pass on the chain of rooms 27 -> 20 -> 17 -> 6 -> 5. The viewer plan is in section 5;
V1 was approved by the user on 2026-11-30 21:02 ("procede con el plan, esto no puede afectar los otros viewer, solo el viewer Stage 5") and is built (section 1.2); on 2026-11-30 22:58 the user asked to go on with V2 to V5 ("procede con V2 a v5"): V2 is built (section 1.3), V3 is built (section 1.4), V4 is built (section 1.5), V5 is built (section 1.6), each its own PR; on 2026-12-01 the user judged the merged viewer and accepted the V6 proposal "Relief" (stair with a real slope, a tone step per terrace, wider continuous poses), built in section 1.7.

**What the shell is (PR 1, user's request 2026-11-30: "copy that viewer", keep what the previous viewers keep).** `src/modes.js` has a row `stage5` (number 7, group main) with the example `chain_27_20_17_6_5` (the Stage's `dac_stage` with the room set 27, 20, 17, 6, 5, no declared objects or volumes); `E.modes.isStage(id)` says which modes run the Stage machinery of `src/ui.js`
(the 29 `st.modeId === 'stage'` checks became `isStageMode()`; modes 1-4 and 6 are byte-identical: the 21-state canvas hash table `tools/ui/m2_hashes.js` is identical against `origin/main`). Cameras, techniques and the default camera (Cam 6) are the Stage's; manifest `viewer.mode: "stage5"` is accepted. **Which controls the panel offers is decided in PR 1b (section 1.1); PR 1 offered too many (it kept the HD2D walls and composition switches of mode 3).**
Shots in `shots/pr1/` (`tools/ui/stage5_shots.js`). Not done on purpose in PR 1: the 2.5D camera, the depth pass, the chain panel (V1-V4 below, since built).

### 1.1 Controls of PR 1b (user, 2026-11-30 15:42: "there is no HD2D yet")

Rule of the user: the page keeps what **applies and works** (the terrain, and with DAC the controls of the rooms), indicates what **does not apply** and takes it out of the UI, and says **why what does not work** does not work and takes it out too. Stage 5 is the 2.5D pass (internal 7); the HD2D look is the Stage (mode 3), unfinished, so no HD2D control belongs here. Measured by driving each control in headless Chromium on the example `chain_27_20_17_6_5` (fresh page per control; errors, canvas change, room ids before / after; scripts are throwaway, outside the repo):

| Control(s) | Verdict | Why |
|---|---|---|
| `stageTerraces`, `terraces`, `subs`, `spread`, `stairW`, `stairStyle`, `rampDepth`, `rampLines`, `radius` (B), `terH` / `subH` (when "Measures in H" is off) | APPLY and WORK (terrain, folded) | they change the terrain the rooms are cut from; the canvas changes, no error, the room ids stay. `rampDepth` and `rampLines` are greyed while the stair style is "steps" (their own requirement). `terraces` and `stageTerraces` both exist and both work (duplicate, left alone) |
| `tilesPerH`, `heroFrac`, `vScale`, `stageUnits`, `stageReset`, `stageFollow`, `stageWindow`, `stagePrev`, `stageNext` | APPLY and WORK | the hero scale, the vertical scale of the camera and the window of the chain (the order of the rooms) are what the 2.5D pass measures against |
| `dress` (shared pass), `outlines`, `gradient`, `sliced`, `veil`, `border`, `incursion`, `regions`, `passes`, `edgeWarn` | APPLY and WORK | the shared passes and overlays; `dress` = the extrusions that decorate the walls |
| `roomBorders`, `roomTint`, `nowalk` (folded under "advanced") | APPLY and WORK | the display aids of the DAC rooms; new in PR 1b |
| `stageOrient`, `stagePlanes`, `stageProps`, `stageFrame`, `stageHeight`, `stageBorder`, `stageEdge` | DO NOT APPLY: removed | they are the composition rules of the HD2D Stage (orientation, planes, props, framing, height treatment, border profile, edge style). The example's `orient`, `planes` and `props` switches also start OFF (a hidden switch must not stay on: in PR 1 the example inherited them from `dac_stage`) |
| `smooth`, `curvesPreset`, `wallPass`, `wallExtrude` | DO NOT APPLY: removed | they tune the techniques A and C; mode 7 offers only Box and B |
| `features`, `markers`, `zones`, `edges`, `masks` | DO NOT APPLY: removed | overlays of data this example does not have (landmarks, markers, zone ids of a PNG, edge map, graded masks) |
| `roomsPreset`, `roomsMinCore`, `rRadius`, `minPlateau` | DO NOT WORK: removed | they change the rooms PARTITION, so the room ids change and the chain 27 > 20 > 17 > 6 > 5 stops being that chain (measured: radius 14 loses rooms 27, 20 and 17; the hero reads 280 % of the panel). The chain is fixed data of the example |
| `exag` ("Height exaggeration of walls, volumes and objects") | DO NOT WORK: removed | it only acts on the planes walls, the volume roofs and the objects / props, and this example has none of them (planes, props, objects and volumes are off or empty): measured in headless Chromium after the switches went off, the canvas of mode 7 is byte-identical at `exag` 1 and 2, while in mode 3 (planes on) it changes. `vScale` (camera) does work and stays: the user's 12:40 "exaggeration" is kept as `vScale` |
| `gateMarks` | greyed, not offered | its requirement is the chain view of mode 2 (`chainOn`), which this mode does not have |

Mechanism: the registry row has a new optional list `drop: [ids]` that `plan()` deletes from the shared blocks and from the terrain fold (only `stage5` has one; `tools/test_modes.js` checks that the HD2D ids, the technique A / C controls and the no-data overlays are absent, that the applicable ones are present, and that the example's three switches are `false`). The readout of the info line says "Stage 5 (2.5D)" (mode 3 keeps "Stage (2D-HD S1)"). Nothing in `src/render.js`, `src/s3/` or the shape code changed (the diff is `src/modes.js`, the readout line of `src/ui.js`, `tools/test_modes.js` and the generated files).

Branch of the research: `docs/25d-vessel-pp3`. This folder is documentation only; per CLAUDE.md, a concept that changes
changes in `docs/concepts/` first (see section 9, "Concept changes pending").

### 1.2 V1 "Escena" as built (branch `stage5-v1-escena`; user's rule: it cannot affect the other viewers)

**What it is.** `src/s5/ns.js` + `src/s5/scene.js`: the geometry of the 2.5D pass for ONE room of a DAC3 window, a port of stages A-D of `mock/gen25d_chain.py`: `E.s5.scene.build(S, roomId, { terH, ps = 2, route })` reads the output of `E.s3.shape` (S.fine, block, void, nowalk, roomMap, region, levelH, stairs) and returns NEW arrays; it writes nothing into S and calls nothing of the DAC chain. It returns the crop turned 180 degrees (yaw 180, margin 4 tiles, outside the map = blocked), the terraces from `levelH`, the gates, the connectors
(w(D) x run(D), local vessel growth only over blocked / non-walkable tiles of the same room), the heights (native and with the ramp), the surface (floor / connector / wall or rail / doorway / pillar classes with their heights), the pillars by rule, the tile-painter ID buffer (no colour) and the numbers of the gate: floor visibility (mean, below 50 %, below 90 %, fully hidden), the DAC route stretch and the pauta check (BFS with the climb limit over the converted heights against the DAC region).
Every constant of the mock is one named value in `E.s5.scene.HYP` (all of them PROVISIONAL, section 5.3).

**Gate (met).** `node tools/test_scene25d.js` (91 checks, 1.4 s): for the five rooms 27, 20, 17, 6, 5, at PS 2 AND PS 1, the walkable tiles, pillar count, wall tiles, floor visibility, route stretch, pauta check, connectors and gates are EXACTLY those of `mock/golden/report_room<id>_ps<PS>.json` (room 17 at PS 2: 28 pillars, 47 wall tiles, 64 of 319 floor tiles fully hidden = 20.1 %, valid route of 16 tiles, reach 302 = the native 302). Also checked: S is not modified (hash before / after), the build is deterministic, loading `src/s5` adds only `s5` to `window.EVO`, and `E.s5` THROWS if a name of the original DAC chain is read through it.
Five mutations make the test fail (pillar spacing 12 -> 8 cells, the tie rule of the nearest floor tile, the rail look-up rows, the connector centre, the wall height); the SNES numbers 5.81 / 7.77 / 3 are pinned by a check of their own because the visibility does not depend on the wall height.

**One decision of the port, to know.** The wall base and the pillar base take the height of the nearest walkable tile; on a tie of distance the Python mock inherited the tie-break of scipy's `distance_transform_edt`. Measured on the 10 masks (5 rooms x 2 scales): 235 tied ring tiles, 235 resolved by "smallest x, then smallest y" (0 exceptions), so that is the rule in JS. Any nearest tile is equally valid for the look; the rule exists to make the numbers identical.

**What the viewer shows (nothing drawn yet).** Only in mode 7, the info line adds `2.5D scene, room N: P pillars, W wall tiles, C connectors, H of T floor tiles hidden (x %)` for the hero's room (cached per shape and room, `scene25Text` in `src/ui.js`). `tools/ui/test_stage5_scene_ui.js` checks that the live page gives the golden numbers for the five rooms and that modes 3 and 1 show no such text. The camera Cam 9 and the painter that draw the scene are V2.

**What it does not touch.** `E.shape` / `E.rooms` / `E.roomTypes` / `E.pocket` and the clone `src/s3/` (read only), `render.js`, `tech.js`, the cameras 1-8, the controls table and the modes table. The only shared files edited are `tools/build.py` (two entries of MODULES, after `modes`), `src/ui.js` (the readout, inside `stageText`, guarded by `st.modeId === 'stage5'`), the generated `index.html` / `dist/viewer.html`, and `tools/test_dist_modules.js` (it now also scans `src/s5`).

### 1.3 V2 "Cam 9 + flat painter" as built (branch `stage5-v2-camara`, stacked on `stage5-v1-escena`; same rule: it cannot affect the other viewers)

**What it is.** `src/s5/paint.js` (`E.s5.paint`) draws the V1 scene: `flat(scene)` ports the tile painter's COLOUR of the mock (stage D of `gen25d_chain.py`: per tile top / front faces from the V1 id buffer, the checker `0.94 + 0.06 * ((x + y) % 2)` on classes 1-3, the terrace shading of class 2 from terrace 3 up, the front gradient `0.92 - 0.30 * t`, and the Z of every pixel for V3), `frame(flat)` trims it with the box of the mock (pad 10) into RGBA (truncated like numpy `astype(uint8)`, background 26 22 38), `fit` picks the panel scale and `render(canvas, scene, view)` draws it (nearest neighbour, cached per scene). Cam 9 is the preset `s5` of the camera bank of the viewer: orthographic, pitch 71, yaw 180 (`PRESETS` in `src/ui.js`); the shared renderers never see it because mode 7 swaps the panel for the scene before they run. Only mode 7 offers it (`cameras: CAMS.concat(['s5'])`, `CAMS` itself is unchanged) and it is the default of the mode; Cam 1-8 of mode 7 still show the terrain. In Cam 9 the panel is ONE panel with the scene of the hero's room (the room under the hero, else the window room the Previous / Next buttons point at); the wheel zooms (own state `st.s5v`, 0.25-8), a drag pans, a double click resets; the hero tracking of Cam 6 (follow, zoom) is not touched; a click does not place the hero, the stake or objectives (they are terrain pickers: V4 decides what a click means on the scene).

**Gate (met).** `node tools/test_scene25d_paint.js` (70 checks): for the five rooms at PS 2 AND PS 1 the buffer size, the painted pixels (per class and face), the float sums of R, G, B and Z (1e-6), the trim box and 48 sampled pixels (colour and Z 1e-3) equal `mock/golden/paint_room<id>_ps<PS>.json`, written by the Python mock itself (`mock/dump_flat_golden.py` patches an in-memory copy of `gen25d_chain.py` to stop after stage D; the record file is untouched). Seven mutations (palette, checker, gradient, Z sign, box pad, truncation, fit) make it fail. `tools/ui/test_stage5_cam9_ui.js` (27 checks) reads the REAL canvas: the frame size and painted pixels of the golden for the five rooms, the golden colour at the sampled pixels (integer scale), zoom, pan, wheel, drag, double click, the terrain cameras of the mode, the manifest round trip, and that modes 1 and 3 do not show the button; one mutation (the scene drawn with the tracking view) fails it in 3 checks. The canvas of room 17 equals the frame buffer pixel for pixel (0 of 184212 differ).

**Decisions of this PR (mine, to confirm).** (1) O4 is closed: the painter is a sprite painter of its own; `render.js`, `tech.js` and the cameras are untouched (a preset row is enough). (2) The scale rule: an integer scale when the trimmed frame fits at 1 or more (nearest neighbour keeps the pixels square: room 17 is 387 x 476 px, so x1 in a 1220 x 767 panel; the wheel goes on from there), the exact fraction when it does not (room 6: x0.90). It is a HYPOTHESIS of the look, one line in `PNT.fit`. (3) The colours are the mock's `PAL` (class -> top / front); the sprite art (D6, D7) is not designed. (4) Expectations changed in two checks of `tools/test_modes.js` that said "Stage 5 has the cameras and the default camera of mode 3" (PR 1 statements): mode 7 now has the cameras of mode 3 plus `s5` and defaults to it, and no other mode offers `s5`; and `src/fields.js` accepts `s5` in `viewer.camera` (otherwise a manifest saved at Cam 9 would not load back; `docs/pack-format.md`, one new check in `tools/test_cams.js`).

**What it does not touch.** `E.shape` / `E.rooms` / `E.roomTypes` / `E.pocket`, the clone `src/s3/`, `render.js`, `tech.js`, `curves.js`, the cameras 1-8 (golden hash of `tools/test_cams.js`), the controls table. Shared files edited: `src/ui.js` (the preset row, the Cam 9 view and its handlers, all guarded by `s5ViewOn()` = mode 7 and Cam 9), `src/modes.js` (one row field and two texts of mode 7), `src/fields.js` (one id in a list), `tools/build.py` (`s5/paint` in MODULES), and the generated `index.html`, `dist/viewer.html`, `docs/modes.md`. Shots: `shots/v2/` (`tools/ui/stage5_cam9_shots.js`).

**Not done (next).** The depth pass (V3), the chain panel, the hero and the route in the scene (V4), the manifest block (V5). The class 6 colour (pale yellow) is the mock's `PAL[6]` for the route / goal marks of the pauta; V4 draws the route with it.

### 1.4 V3 "Depth pass" as built (branch `stage5-v3-profundidad`, stacked on `stage5-v2-camara`; same rule: it cannot affect the other viewers)

**What it is.** `src/s5/depth.js` (`E.s5.depth`) ports the A1 depth pass of the mock (`gen25d_chain.py` / `a1_*`) to JavaScript over the V2 flat frame: parallax splat per pixel (SS 3, z-buffer by u = 1/Z, the pose is the pointer), crack fill, far fill, K = 3 opacity keys, fog, darkening, edges (J jumps / C creases), AO at the Z jumps, backlight halo of the void holes, crop 26. `src/s5/depthview.js` (`E.s5.depthview`) is the scheduler: a time-sliced generator (10 ms slices, the page stays responsive), a pose grid of 6 (base, left, right, up and the two up diagonals; the pointer picks the pose by thirds of the panel), a frame cache per scene and halo, and idle prefetch of the other five poses; the flat frame (V2) is shown until the first depth frame is ready. Panel: checkbox "Depth pass" (`s5Depth`) and slider "Halo" (`s5Light`, 0-1, default 0.4), both only in Cam 9 of mode 7 (requirement `s5Cam9` of `src/controls.js`). The caption of the panel gives the pose, the size, the scale, the ms of the pass and "preparing the other poses (N of 6)".

**Gate (met for accuracy, NOT met for room 6 time).** `node tools/test_scene25d_depth.js` (131 checks): for rooms 27, 20, 17, 6, 5 the A1 input (size, ids histogram, Z sums, normal sums), the three opacity keys and the whole effect at four poses equal `mock/golden/a1_room<id>_ps2.json` (written by the mock itself, `mock/dump_a1_golden.py`); worst case measured: keys 0.087 cells, exact grid 1.315 / 255, fast grid 1.355 / 255, sample mean 0.57; mutations (flipped parallax, no AO, no edges, no fog, no backlight) turn checks red. Time of a frame (Node, one thread, this machine, fast mode, cold pose, warp included): room 5 0.20-0.24 s, room 17 0.25-0.28 s, room 20 0.46-0.49 s, room 27 0.41-0.94 s, room 6 (the biggest, 1007 x 909 input) **1.03 s at the base pose and 1.17-1.61 s at the others**; in headless Chromium 1.5-1.9 s for room 6, with the page responsive (largest gap between animation frames about 430 ms, the synchronous `prepare`). The exact mode (what the golden checks) takes 4.4-5.5 s for room 6 and 0.6-2.5 s for the others. So the gate of O1 ("a full frame of room 6 in about 1 s, or fall back to baked") is met for four rooms and not for room 6 at the other poses; the baked fallback is NOT built. Decision for [U]: keep the live pass (my recommendation: the frame is exact against the mock, the prefetch hides most of the wait, and a baked set would be 6 PNGs per room that must be regenerated at every scene change) or build the baked fallback for the biggest rooms.

**Deviations from the mock (all measured against its golden, none hidden).** (1) The K = 3 opacity keys use a deterministic 1D Lloyd (the mock uses scikit-learn K-means with a random start): within 0.5 cells of the mock's centres, 0.087 at most. (2) The crack fill averages the ring of valid neighbours instead of OpenCV's Telea inpainting. (3) FAST mode (the one the page uses): the AO and the backlight blur run on a quarter grid, the fog uses a ladder of 4 sigmas instead of 6, and the backlight is evaluated only on the holes; accuracy against the mock stays at 1.355 / 255 on an 8 x 8 grid (tolerance 1.5). The exact mode is kept for the golden. (4) Warp cache of two poses per room (`WARP_CACHE`), frame cache of two halos. (5) Every constant is one named PROV value in `E.s5.depth.HYP` / `E.s5.depthview.HYP`.

**What it does not touch.** The original DAC chain, `src/s3/`, `render.js`, `tech.js`, `curves.js`, the cameras 1-8, the other modes (the 21-state hash table of `tools/ui/m2_hashes.js` is identical to `origin/main`). Shared files edited: `src/ui.js` (state `st.s5d`, the depth branch of the Cam 9 paint, the hover pose, the two controls; all guarded by `s5DepthOn()` / `s5ViewOn()`), `src/controls.js` (requirement `s5Cam9` and the two entries), `src/modes.js` (`s5Depth`, `s5Light` in the `main` list and two texts of mode 7), `tools/build.py` (`s5/depth`, `s5/depthview` in MODULES), `src/s5/paint.js` / `src/s5/scene.js` (small: `PNT.flatOf`, `PNT.renderFrame`, `seg` in `routeStretch`), the generated `index.html`, `dist/viewer.html`, `docs/controls.md`, `docs/modes.md`. ONE expectation changed on purpose (announced in the PR): `tools/test_modes.js` (the PR 1 check "the controls of Stage 5 are a subset of the Stage's" excepts `s5Depth` and `s5Light`, which only mode 7 offers). Shots: `shots/v3/` (`tools/ui/stage5_depth_shots.js`: the five rooms flat / base / left / up, room 17 at halo 0 and 1, and the whole page). Tests: `tools/test_scene25d_depthview.js` (21), `tools/ui/test_stage5_depth_ui.js` (21).

**Not done (next).** The baked fallback for room 6 (waiting for [U]'s call above). V4 (the chain strip, the route and the hero) is section 1.5, V5 (the manifest block) section 1.6.

### 1.5 V4 "The chain" as built (branch `stage5-v4-cadena`, stacked on `stage5-v3-profundidad`; same rule: it cannot affect the other viewers)

**What it is (my reading of "per-stage panel of the chain", to confirm with [U]).** The plan row says "per-stage panel of the chain, hero and route of the 2.5D scene". Built as: (1) a **chain strip** `#s5chain` between the info line and the canvas, in every camera of mode 7 (so the canvas does not change size from Cam 9 to Cam 3), with one chip per room of the window in order (27, 20, 17, 6, 5): `n room N`, the numbers of that room's scene (pillars, % of the floor hidden, tiles of the route in it), a `stake` tag on the room that holds the stake and a `goal` tag on the room that holds the last objective, the hero's room lit; a click on a chip sends the hero to the first tile of the route in that room (else the room's centre) and follows it. (2) The **route** of the incursion (stake -> objective, the viewer's `E.route`) drawn over the 2.5D scene in Cam 9: a pale line (the mock's `PAL[6]`) on a dark edge, dashed at half opacity where it passes through a tile the scene hides, a ring at the stake and a diamond at the goal, labelled `stake` / `in` and `goal` / `out`. (3) The **hero** as a sprite on its tile: in the flat scene a small billboard drawn by the overlay; with the depth pass the hero is part of the A1 input (the billboard of the mock: the pass draws it, with parallax). (4) A **click** in Cam 9 is resolved on the scene, not on the terrain: the tile that owns the pixel in the painter's id buffer (with the depth pass on, the parallax of the pose is undone first, three fixed-point steps on the pixel shift); in a mark mode (Place stake / Add objective) the click places the mark on that tile, else the hero goes there if the tile is walkable. (5) Display checkbox **"Guide"** (`s5Guide`, on by default, requirement `s5Cam9`): off removes the route, the marks and the flat hero and gives the V3 picture again.

**The example now declares its chain.** `chain_27_20_17_6_5` carries `stake { x: 93, y: 120 }` and `objectives [{ x: 34, y: 131, label: 'Goal' }]` (the two ends of the 71-tile route of the mock's golden, rooms 27 -> 5); `applyScenario` sets them for mode 7 only. The scene of every room is built WITH the route (`route:` option of `E.s5.scene.build`, keyed by room, terH and the route's length / first / last tile in the page cache). The route only feeds `routeStretch` and the `pauta`; the geometry is identical with and without it (checked in `tools/test_scene25d_guide.js`).

**Measured: the route in the viewer is not the mock's route.** The viewer's route runs objective -> stake and may be another path of the same length (71 tiles). Tiles of the route per room [27, 20, 17, 6, 5] in the page: 16, 13, 17, 6, 19 against the golden of the mock 16, 13, 16, 4, 22 (both sum to 71). The V1 golden gate (`tools/test_scene25d.js`) uses the mock's own route and still passes (91 checks); nothing asserts the per-room split of the viewer's route.

**What changed in V3's behaviour.** With a route declared, the default hero of the depth input is the mock's own rule (the route tile with the most visible floor) when the page gives no hero; the page now always gives one (`heroTile`, the hero's tile when it is walkable, else the mock rule), so `E.s5.depth.input` takes an optional `{ heroTile }` and the scheduler keeps one state per scene AND hero tile (a new hero tile is a new A1 input: the old state of that scene is dropped, a state holds up to 6 frames). `E.s5.depth.shiftOf(rm, ix, iy, tx, ty)` is the parallax shift of a pixel (measured against the real warp: 17 of 17 smooth-floor markers within 0.75 px, the mirrored sign fails 5 of 5).

**Shared files edited:** `src/ui.js` (state `st.s5g` and `st.s5geo`, `s5RouteTiles`, `s5HeroCell`, `s5Go`, `clickS5`, `s5ChainRefresh`, the guide closure of the Cam 9 paint, the "Guide" checkbox; all guarded by `s5ViewOn()` / `st.modeId === 'stage5'`), `src/app.html` (`#s5chain` and its CSS), `src/controls.js` (`s5Guide`), `src/modes.js` (`s5Guide` in the `main` list of mode 7, the example's `stake` / `objectives`, the purpose and banner texts), the generated `index.html`, `dist/viewer.html`, `docs/controls.md`, `docs/modes.md`. TWO expectations changed on purpose (announced in the PR): `tools/test_modes.js` (the Stage 5 controls outside the Stage's list are now three: `s5Depth`, `s5Light`, `s5Guide`, only mode 7 offers them) and `tools/ui/test_stage5_cam9_ui.js` (V2's test measures the flat painter against the mock's golden, so the guide, which paints over some of the 48 sample points (2 of 48 in room 17, 1 in room 5, 1 at zoom 2: route colour, labels and edge), is switched off there, thresholds unchanged; and its check "a click on the canvas does not move the hero" now clicks the background of the panel, because a click on a tile of the scene moves the hero since V4). Tests: `tools/test_scene25d_guide.js` (39: geometry independent of the route, `tilePx` / `tileAt` against the id buffer, the hero's feet on its tile in the five rooms, the overlay on a recording canvas, `shiftOf` against the real warp, `input` with a hero tile, the scheduler per hero tile; mutations: `tilePx` +1 px, the shiftOf sign, dashing every segment, an overlay that ignores the shift all turn it red), `tools/ui/test_stage5_chain_ui.js` (39: the strip only in mode 7 and in every camera of it, the chips and their tags, the route of 71 tiles from the stake to the goal, a chip click, the arrow keys, a click on visible tiles / a wall top / the background, the route on the pixels against the same panel with the guide off, a mark mode, the depth pass with a click under a pose whose parallax moves the pixel by 15.6 buffer px (the naive reading is one tile off: S 64,51 against 64,50; removing the shift undo turns that check red), the guide control, no page error). Shots: `shots/v4/` (`tools/ui/stage5_chain_shots.js`).

**Not done (next).** The route is drawn per room only (the strip is the chain overview; the panel shows one room at a time, as in V2-V3). The hero also moves with the arrow keys of the Stage machinery (0.25 H steps, up on the screen = away from the camera), which is not new; no route recomputation when the hero leaves the route (the route is stake -> objective, not hero -> objective).

### 1.6 V5 "The manifest block" as built (branch `stage5-v5-manifiesto`, stacked on `stage5-v4-cadena`; same rule: it cannot affect the other viewers)

**What it is.** An optional `viewer.stage5` object in the manifest (`docs/pack-format.md`) so that a saved pack reopens Stage 5 with the same Cam 9 look: `{ depth?: boolean, halo?: number 0-1, guide?: boolean }`, the three controls V3 and V4 added (`s5Depth`, `s5Light`, `s5Guide`). `viewer.mode: "stage5"` and `viewer.camera: "s5"` were already accepted (PR 1, V2).

**Writing (`viewerBlock()` in `src/ui.js`).** Only in mode `stage5` and only the values that are NOT the default (depth on, halo other than 0.4, guide off); with all three at the default there is no `stage5` key, so a Stage 5 pack stays as small as before and every other mode writes nothing (checked for the four modes that have a manifest of their own, with the Stage 5 state deliberately away from the default). **Reading (`applyViewerBlock()`).** A missing block, or a missing field, means the default (depth off, halo 0.4, guide on): the controls, the state and the output of the slider are set from it, the zoom / pan and the pose of Cam 9 are cleared (they belong to the session), and a pending depth frame is cancelled when depth ends up off. A manifest saved before V5 therefore loads exactly as it did. **Validation (`src/fields.js`).** `stage5` must be an object; `depth` and `guide` booleans; `halo` a number from 0 to 1 (a string, `null` or 1.5 is rejected with a message that names the field); an empty object is valid.

**What is NOT in the block, on purpose.** The hero's tile, the zoom and pan of Cam 9, the pointer pose of the parallax and the marks (stake / objectives are the example's own data and the general `stake` / `objectives` of the manifest): they are session state, and the hero of a saved pack would silently override the example's.

**Behaviour found while testing (not changed).** Entering a mode applies its example, and since V3 / V4 that sets depth off and guide on but never touched the halo, so after leaving mode 7 and coming back the halo slider keeps its value (a tuning value) while the two switches are back at their defaults. The test says so (it first expected depth to stay on: my expectation was wrong, not the code).

**Saving needs loaded images.** "Save pack.json" (`saveManifest`) only works with loaded images and mode 7 has no "Your images" example, so a Stage 5 manifest comes from a pack that carries the `viewer` block (built-in or a saved one from another mode) or from `E.buildManifest`; the block is applied on load by the same path as every other `viewer` key. This is the same limit the Stage (mode 3) has and was not widened.

**Tests.** `node tools/test_manifest_stage5.js` (28: known key, round trip checked per field, every field optional, `{}` and absent block valid, coexistence with the `stage` block, nine rejections); `tools/ui/test_stage5_manifest_ui.js` (18: defaults write nothing, each control writes only itself, the three together, the round trip down to the pixels of the depth frame, a block without `stage5` applies the defaults, the other modes never write it, no page error). Mutations of the wiring turn it red (apply ignoring the halo: 1 fail; written in every mode: 4 fails) and the restored build is green. The pixel check does not see the halo (the base pose has nothing to backlight), the control / state check does.

**Found by the closing pass (`tools/ui/test_modes_ui.js`, which no V1-V4 PR had run: per-PR lane).** (1) FIXED here, a V4 defect: the chain strip is shown by the info pass AFTER the first draw, so on entering mode 7 the canvas was laid out 1220 x 684 while its bitmap stayed 1220 x 767 until the next resize or input (the browser squeezed the picture), and the same when the strip hid again (compare panels 342 against 383). `s5ChainRefresh` now repaints when the strip's height changes (`fit()`, once per show / hide, a no-op elsewhere); two new checks in `tools/ui/test_stage5_chain_ui.js` (red before the fix, 41 / 41 after). (2) NOT fixed, for [U]: in mode 7 at its default (Cam 9) the rule "each main control changes the canvas or the info line" fails for `vScale` (a Cam 6 control with no effect in Cam 9; shared with mode 3, so greying it would change another viewer), `s5Depth` (the depth frame arrives after the test's idle: `slStats().pending` does not count the depth scheduler) and `s5Light` (the halo does nothing while the depth pass is off; V3's test asserts it is enabled then, so making it require the depth switch changes a V3 expectation). (3) NOT Stage 5: in mode 3 the same rule fails for `stageCamProfile`, `stageDollyGain` and `stageCakeLego` (controls of earlier PRs; V1-V5 touch no mode 3 module). All of it was measured with `test_modes_ui.js` on the V4 tree (`cbaa8d6`, without V5) and on the V5 tree: the same three FAIL lines in both, V5 adds none.

**Shared files edited:** `src/ui.js` (the two functions above and the `fit()` of `s5ChainRefresh`), `src/fields.js` (`E.VIEWER_KEYS`, the validation), `docs/pack-format.md`, the generated `dist/viewer.html` (`index.html` loads `src/` and does not change). No expectation of an earlier test changed in V5 (the two new checks in the chain test are additions).

### 1.7 V6 "Relief" as built (branch `stage5-v6-relieve`, from main dd55179 after PRs #136-#140; same rule: it cannot affect the other viewers)

**Why (user, 2026-12-01 01:51).** After V1-V5 were merged the user judged the live viewer: (1) "if you move away from the area the plane just stays at the mobility limit" (the depth pass only had the 3 x 2 grid of poses of V3, so beyond a third of the panel the parallax stopped); (2) "I do not see the diagonal cuts or the reconstructed height, there are clearly defects in the stair"; (3) "the fake height change looks good, but they do not look like different heights". The user accepted the proposal below on 2026-12-01 02:03 ("acepto tu propuesta, procede"). Everything is OPT-IN at module level (`opts.relief` of `E.s5.scene.build`, the third argument of `E.s5.depthview.poseOf`, `{ nearest: true }` of `request`): with the option absent every function returns what it returned before, so the mock goldens of V1-V3 are byte-identical. In the PAGE the new behaviour is ON by default (Display switch "Relief", `s5Relief`, mode 7 + Cam 9); the switch off is the V5 viewer.

**Root causes found (measured, not guessed).**
- *Stair defect.* The mock takes the landing height of each connector column from ITS OWN native tile. A column whose tile sits on a lower sub-level therefore starts lower than its neighbour and the risers do not line up: in room 17 the left column started at 8.37 and the middle one at 11.62, a 3.25 wall in the middle of what is one stair. The profile of a flight of steps was also flat in Z (the ramp only changed the colour), so the depth pass saw a vertical face where there is a slope: no diagonal cut, no reconstructed height.
- *Heights that "do not look like heights".* Measured on the flat painter (mean luma of the floor tiles per terrace, rooms 27 / 20 / 6): the mock's two palettes give terrace 1 -> 2 a step of 20.9 (15.7 %) but terrace 2 -> 3 only 9.1 (5.9 %), so two high floors read as one level. And the camera of the pass sits `Z_NEAR` = 84 cells away, so two terraces 5.5 cells apart differ by 6 % in depth: the parallax of a height is tiny next to the parallax of the plane.
- *Poses.* `poseOf` returned thirds (-1 / 0 / 1 in x, -1 / 0 in y) and the viewer only ever asked for the 6 grid poses.

**What changed.**
1. *Scene (`src/s5/scene.js`, `opts.relief`).* All the columns of a connector that DROPS share ONE linear profile that starts at the highest landing (`Hp`) and ends at the lowest, so the risers line up across the width; room 17's left column now starts at the same height as the middle one. `SC.RELIEF = { ZH: 3.0 }` is a gain on the HEIGHT term of the depth Z (`sc.zGain`, returned by `build`): the pass sees heights ZH times taller; the screen position and the walkable heights do not change (the route, the hero, the pick and the check of the scene are the same numbers).
2. *Painter (`src/s5/paint.js`, `RELIEF = { GRAD 0.20, BAND 0.05, TERR 0.15 }`).* A connector is painted per pixel on its slope: `yw` from the screen row, the height from `t` (NOT clamped for Z and height: the tile edges are `pyRound`ed, so a clamped `t` made one-pixel steps at the ends), a tone gradient of `GRAD` along the slope and a `BAND` stripe per riser line. The floors take ONE palette (`PAL[2]`) times `1 + TERR (ter - 2)`: terrace 1 -> 2 -> 3 now differs by 23.1 (17.6 %) and 23.0 (14.9 %) of luma, measured (room 27, terraces 2 and 3: 154.2 / 163.3 off, 154.2 / 177.2 on; room 20: 133.2 / 154.1 / 163.5 off, 131.0 / 154.1 / 177.3 on; room 6 the same).
3. *Depth input (`src/s5/depth.js`).* `zg` multiplies the height term of Z; the slope pixels carry the normal of the slope and no crease flags inside it (so the depth edges, the AO and the halo do not draw a line between the risers of ONE flight).
4. *Poses (`src/s5/depthview.js`).* `poseOf(nx, ny, wide)`: with `wide` the pose is CONTINUOUS and quantised to `POSE.STEP` = 0.5 over x +-1.5 and y -1 (up) .. +0.5 (down) (`POSE = { STEP 0.5, X 1.5, UP 1, DOWN 0.5 }`, PROV), with the same dead zone near the centre (the base pose). `request(.., { nearest: true })` serves the NEAREST READY pose of the same light while the asked one is computed (the page never drops back to the flat scene once one frame exists; `status().exact` says whether the frame shown is the asked one); the frames of the 6 grid poses are never evicted (`FRAMES_MAX * 2` bound for the rest), so the base is always there.
5. *Page (`src/ui.js`, `src/controls.js`, `src/modes.js`, `src/fields.js`).* Display switch `s5Relief` (requirement `s5Cam9`), wired to the scene key (a toggle rebuilds the scene), the wide pose and the nearest mode; the caption says what is shown; manifest `viewer.stage5.relief` (boolean, default true: a pack saved before V6 opens WITH relief, the one visible change for old packs; `false` is written only when off). Entering mode 7 resets it to on.

**Measured (this branch; Node 22 and headless Chromium software rasteriser, +-30 %).**
- Warp of a wide pose: 110-540 ms; the pass of room 6 stays about 1.4-1.6 s (O1, live vs baked, is STILL OPEN for [U]); other rooms 0.2-0.9 s.
- Uncovered input pixels (crack fill needed) at the widest poses: 8-17 % of the input (the geometry that was hidden at the base pose); the ring-average fill of V3 closes them, but the larger the pose the larger the smear: that is the physical limit of reconstructing a view from ONE depth map.
- Stair, room 17, zoom `shots/v6/zoom_room17_stair.png`: continuous slope, one landing height across the width, the diagonal cut of the depth edge now follows the slope.
- Sheets `shots/v6/sheet_room{17,6,20}.png` (off | on at flat / base / far pose; `tools/ui/stage5_relief_shots.js`, `tools/s5_relief_sheet.py`).

**Limits, said plainly.**
- `ZH = 3.0` is a PROV value, chosen by looking, not derived. With it the Z jumps are larger, so the wall outlines and the halo edges are HEAVIER than in V5 and the walls read as long curtains at the far poses. A bigger `ZH` does not help: the height Z saturates at the border step (the camera is 84 cells away).
- A single depth map cannot reveal what the base pose does not see: the holes above are filled, not reconstructed. Wider poses show it first.
- Old manifests open with relief ON (see 5 above); the V5 look is the switch off.
- NOT done on purpose: `GRAD`, `BAND`, `TERR`, `POSE` are PROV; no UI for them. The baked fallback of room 6 (O1) is not built.

**Tests.** `node tools/test_scene25d_relief.js` (72: the shared profile of the drop connectors, riser alignment in room 17, `zGain`, the tone step per terrace, the sloped branch against the flat one, the goldens untouched with relief off), `tools/test_scene25d_relief_view.js` (18: `poseOf` legacy / wide, the nearest-ready fallback, the protected grid, `status().exact`), `tools/ui/test_stage5_relief_ui.js` (19: the switch, the wide pose in the page, nearest while computing, the click under the displayed parallax, the manifest round trip). Mutations turn them red (the pose always the legacy third, the grid evicted, the profile per column, the tone step off).

**Expectations of earlier tests that changed ON PURPOSE (announced in the PR).** (a) `tools/test_modes.js`: `s5Relief` is one more control only mode 7 offers. (b) `tools/ui/test_modes_ui.js`: `EXEMPT.vScale` in mode 7 only (a Cam 6 control with no effect in Cam 9; mode 3 keeps its rule), because the rule "each main control changes the canvas or the info line" listed it as a FAIL; with it, the mode-7 FAIL of the V4 / V5 closing pass (it named `vScale`, `s5Depth`, `s5Light`) is gone: `tools/ui/test_modes_ui.js` now gives 288 PASS and 1 FAIL in 885 s, and that FAIL is mode 3's `stageCamProfile`, `stageDollyGain`, `stageCakeLego` (not Stage 5, open as before, not touched here). Why each one: `s5Depth` was a test timing artefact (the depth frame is computed after the page is idle; `slStats().pending` now counts the depth scheduler, `st.s5ctl.pending()`), and `s5Light` now requires the depth pass on (`s5DepthOn`, greyed with "Requires: depth pass on" otherwise: the halo does nothing without it). (c) `tools/ui/test_stage5_depth_ui.js`: the halo slider is disabled until depth is on, the V3 line "flat while the first frame is computed" is observed by polling the caption (idle now waits for the depth pass), relief off for the V3 numbers. (d) `tools/ui/test_stage5_cam9_ui.js` and `tools/ui/test_stage5_chain_ui.js`: one line after `setMode('stage5')` that switches Relief off (their golden colours and the legacy grid pose are the mock's), expectations unchanged.

**Shared files edited:** `src/ui.js`, `src/controls.js`, `src/modes.js`, `src/fields.js`, `docs/pack-format.md`, the generated `dist/viewer.html`, `docs/controls.md`, `docs/modes.md`. The hash table of 21 states is identical to `origin/main` (checked this session: main 43 s, branch 42 s, 0 page errors); `tools/verify.sh regress --sample 1/4` (K = 1: 8 of 22 blocks, 99 of 365 images, a SAMPLE, never a full pass) 0 differ in 398 s. NOT run: the full `regress`, `zbuf`, the whole UI battery (closing pass).

### 1.8 V7 "Talud" as built (branch `stage5-talud`, stacked on V6; same rule: it cannot affect the other viewers)

**Why (user, 2026-12-01 05:13).** "The talud's mission is to help you generate perspective: with a hard planimetric view the walls are basically thick vertical lines, with talud you can give them perspective ... it is your adjustment, it is used on the walls so they lean, even at a neutral angle, and on pillars or walls to give thickness." It belongs to the conversion stage of the chain the user gave at 05:04 (DAC -> planimetric conversion -> framing -> walls and pillars).

**What the project says about it, and what it does not.** Documented (27-nov): walls "talud 2", the tile as a projection with the tip cut off and bigger toward the feet, lateral walls with talud 1 vs 2 samples, pillars with a gradient 0 -> 3 (reduced from 4), wide at the top and thin at the base, v4.6 pillar top 6 x 6 cells over a base of about 3.086 cells. NOTHING defines "talud 2" numerically, so every number below is a PROV reading of ours, one named constant, to be judged by [U].

**What changed (all opt-in at module level: `opts.talud` of `E.s5.scene.build`; absent = the V1-V6 goldens byte for byte).**
1. *Walls (`src/s5/scene.js`, `SC.TALUD.WALL`, `UNIT_CELLS`).* "talud N" = N x 0.25 cell (OUR unit). A wall tile with a FREE lateral side (the neighbour is not a wall or a pillar, or it is the room border) insets its top by `LEAN` = round(WALL x 0.25 x 8) px on that side; the foot stays flush with the tile. A lateral face (id-buffer code 3) joins the two, one parallelogram per column (`h_k` interpolated from the foot to the top); a wall inside a run keeps the plain box; the walkable ground, the gates, the doorways and the route never change (topology and floor visibility kept, checked). Default WALL 1 = 2 px per side on a 16 px wall; WALL 2 (4 px) was tried first and read as spikes with a staircase lean edge and dark slivers (rooms 17 and 6), so it is NOT the default (`TALUD_WALL=2 node tools/s5_talud_sheet.js` shows it).
2. *Pillars (`PILLAR_BASE` 0.70, `PILLAR_FLARE` 0.35; `opts.taludPillar` 0.3-1 = the page's slider).* The cap keeps the tile width, the shaft narrows to PILLAR_BASE of it over the top 35 % of the pillar height (quadratic, a capital) and is straight below. A linear taper from the top to the foot was tried first and read as a needle. PILLAR_BASE was 3.086 / 6 = 0.51 (the widths of the v4.6 pillars) and read as a nail with a cap on our 2 x 2 cell pillars; on a sheet of 0.51 | 0.70 | 0.85 (`TALUD_PILLAR=0.51,0.7,0.85 node tools/s5_talud_sheet.js`, rooms 17 and 6) [U] said "se ve mejor" and asked for a slider (2026-12-01 13:28); 0.70 is the default because it keeps "wide at the top, thin at the base" without the needle and 0.85 loses the taper.
3. *Painter (`src/s5/paint.js`, `PNT.TALUD.LATERAL` 0.70).* Face 3 takes the front palette times 0.70 (the lateral face is the side of the block, darker than the front) and a Z of the mid-slope patch; `depth.js` needs no change (non-top faces take the painter's Z). The depth pass is NOT touched ("M0" is a separate question of [U]).
4. *Page (`src/ui.js`, `src/controls.js`, `src/modes.js`, `src/fields.js`).* Display switch "Talud" (`s5Talud`, requirement `s5Cam9`, **ON by default since [U]'s decision of 2026-12-01 13:28**, "el talud por defecto activado y checkbox para desactivarlo") and the slider "Talud: pillar base" (`s5TaludPillar`, 0.3-1, step 0.05, default 0.70, requirement `s5Cam9` + `s5TaludOn`: disabled while the talud is off); both are in the scene cache key, so a change rebuilds the scene and the depth frames; manifest `viewer.stage5.talud`, written only when `false`, and `viewer.stage5.taludPillar`, written only when not 0.70; an absent key loads ON / 0.70 (a pack saved before V7 now opens WITH the talud, the way a pack saved before V6 opens with relief); entering the mode again resets both.

**Limits, said plainly.**
- ON by default since [U]'s decision (2026-12-01 13:28); until then it was OFF on purpose (the numbers are PROV). The tests that measure the mock (`test_stage5_cam9_ui`, `_chain_ui`, `_depth_ui`) switch it off in one line after `setMode('stage5')`, the way V6 did with relief. The node goldens are untouched (they build without the option).
- Stage 5 pillars are 2 x 2 cells (PT = 1 tile at PS 2), not the 6 x 6-cell cap of the v4.6 mock, so the ratio 0.51 applied to a 16 px column reads as a nail with a cap. It is the documented ratio; the base is now the slider (0.70 default). The pillar footprint itself is a separate open point (checklist C-rows).
- "Neutral angle" (a wall that leans even without a camera offset) is read as: the lean is geometric, independent of the pose; it is not modelled as a separate angle parameter.
- Lateral faces only exist on wall tiles with a free side; a wall that ends in open floor leans on that side only.

**Tests.** `node tools/test_scene25d_talud.js` (97, 20 of them for the pillar base option: off = the default build for the five rooms, topology and floor visibility kept, the lean and the lateral faces of a free-sided wall, an interior wall unchanged, pillar cap width, thin foot and straight shaft, finite Z, darker lateral faces, constants), `node tools/test_manifest_stage5.js` (+9, +15 for `taludPillar`), `tools/ui/test_stage5_talud_ui.js` (26: default ON, requirement, no other mode, scene flag, pixels, the slider, manifest round trip, old pack, reset on entering, depth pass; mutations: the slider not fed to the scene turns 3 red, no reset of the pillar on entering 1, the manifest not writing the pillar 4), shots `tools/ui/stage5_talud_shots.js` and `tools/s5_talud_sheet.js` -> `shots/v7/` (`sheet{17,20,6}.png`: flat and depth-pass pose (-1.5, 0), off | on).

**Expectations of earlier tests that changed ON PURPOSE (announced in the PR).** `tools/test_modes.js`: `s5Talud` is one more control only mode 7 offers and so is `s5TaludPillar` (the Stage 5 list of its own controls goes from four to six; the check that only mode 7 offers them now also names the two talud controls). `tools/ui/test_stage5_cam9_ui.js`, `_chain_ui.js`, `_depth_ui.js`: one line switching the Talud off after `setMode('stage5')`, expectations unchanged. `tools/ui/test_stage5_talud_ui.js` was rewritten for the ON default.

**V7.1 "Continuous wall under the pillars" (same branch, [U]'s go 2026-12-01 14:03, "Ok overlap default / Procede").** Found on the V7 sheets by [U] ("the south wall has holes"): a pillar replaces a ring tile, and with the talud its shaft is NARROWER than the 16 px tile (cap = tile width, shaft = the slider over the top 35 %, straight below), so a notch of floor stayed visible beside every pillar of the camera-side wall. Measured on the V7 build: 1009-3317 open pixels per room (rooms 17, 20, 6; a pixel in a pillar's column band of the wall rows where the floor behind shows, excluding the `LEAN` px of a free side, which are the intended cut corner). Fix, opt-in at module level like the rest (`opts.taludOverlap`, absent = false = the V7 build byte for byte; it needs `opts.talud`): the wall or rail the pillar replaced is drawn first, at its OWN height, full tile width (`WTOP`, `wallUnder` in `src/s5/scene.js`; the pillar is then drawn over it, pixel for pixel as in V7), and its pixels are marked in a per-pixel mask `paint.under` so the flat painter colours them as wall (class 4, height `WTOP`) and the depth pass takes their Z from `WTOP` (`src/s5/paint.js`, `src/s5/depth.js`). Result: 0 open pixels in the five rooms; the only pixels that change against V7 are the marked wall pixels in the pillar columns (checked: "only adds pixels", pillar pixels unchanged, topology and floor visibility unchanged).
- *Page:* checkbox "Continuous wall under the pillars" (`s5TaludOverlap`, requirement `s5Cam9` + `s5TaludOn`, **ON by default**, [U]'s decision) and the slider "Talud: walls" (`s5TaludWall`, 0-2 step 0.5, default 1, `opts.taludWall`: the lean of the wall tiles, 1 = 2 px a side, 0 = vertical walls, also the lean of the wall under the pillars). Both are in the scene cache key. Manifest `viewer.stage5.taludOverlap` (written only when `false`) and `viewer.stage5.taludWall` (only when not 1); absent = ON / 1; entering the mode resets both.
- *Honesty note:* the "slider for the thickness" proposed on 2026-12-01 is built as "Talud: walls" (lean), not as a separate thickness control; per-group sliders (rails, sub-terrace sides, stairs) are V7.4 of the plan.
- *Tests:* `tools/test_scene25d_talud.js` 97 -> 158 (overlap absent = V7, no-talud no-op, topology kept, reports itself, no open pixel in the pillar wall band, only adds pixels, pillar unchanged, marked pixels = class 4 with finite Z, `taludWall` 0 / 2 / clamp / non-number / no-talud); `tools/test_manifest_stage5.js` 72; `tools/ui/test_stage5_talud_ui.js` 26 -> 41; a mutation that removes the `wallUnder` call turns 15 checks red. EXPECTATION CHANGED ON PURPOSE (announced in the PR): `tools/test_modes.js` (Stage 5 now has eight own controls: `s5TaludOverlap`, `s5TaludWall` added).
- *Shots:* `tools/s5_talud_sheet.js` with `TALUD_OVERLAP=1` (and `TALUD_WALLK`) -> `shots/v71/` (`talud_room{17,20,6}.png`, left V7, right V7.1; `south17_zoom.png` = the south border of room 17, V7 | V7.1).

**V7.2 "Talud on the floor steps" (same branch, [U]'s go 2026-12-01 14:30, "terminemos los pases aqui ... aun no veo el trabajo sobre el piso y los sub terrazas").** [U] saw the walls and pillars lean but not the floor: the sub-terrace and terrace steps of the floor were still flat rectangles with a front face. Reading of ours (PROV): the same cut corner as a wall tile, on the SIDE of a step. A floor tile (class 1 / 2) that stands at least `SC.TALUD.SUB_MIN_DROP` (0.5 cells; a sub-terrace step is 1.28, a terrace step 3.25) above a floor tile at its left or right gets its top inset by `hyp.LEAN_SUB` px on that side (`SUB_UNIT` 1 x `UNIT_CELLS` 0.25 x `CELL` 8 = 2 px) and a lateral face (code 3) from the inset top down to the height of the LOWER tile, so the foot is flush with it; the front face keeps going under the lean. Connectors (stairs / ramps), walls, rails, pillars, doorways and the scene edge never lean, and the topology, floor visibility and the walkable set do not change (checked). The lateral face is the front tone of its class times `TALUD.LATERAL`; its Z is the middle of the slope (`paint.sideH`, a per-pixel Float32 map, NaN elsewhere), so the depth pass needs no change.
- *Opt-in* at module level (`opts.taludSub`, needs `opts.talud`; absent = the V7.1 build byte for byte), ON by default in the page like the rest of the talud: checkbox "Talud: floor steps" (`s5TaludSub`, requirement `s5Cam9` + `s5TaludOn`), manifest `viewer.stage5.taludSub` (written only when `false`; absent = on, so a pack saved before V7.2 opens with it), in the scene cache key, reset on entering the mode.
- *Found on the first sheets, fixed:* the inset leaves a corner above the slope of the OUTER lean column empty (the plain top used to cover it), a 2 px wide hole of background up to 8 px tall at the top corner of a leaning tile (246 / 405 / 287 / 501 / 86 pixels in rooms 27 / 20 / 17 / 6 / 5). It takes the lateral face now, only where nothing was painted before. The check "no pixel painted in V7.1 is empty in V7.2" failed first (red) and passes (green).
- *Known, not from V7.2:* small dark slivers beside some pillar shafts at the foot of the south wall exist in V7.1 too (the lean of the wall tile next to a pillar); not touched here.
- *Honest reading of the result:* the lean is 2 px on a 16 px tile, so a step edge reads as a thin dark line along the step and not as a big slope; a per-group slider (floor steps, walls, rails, stairs) is V7.4 of the plan, so [U] can judge by eye how much lean the floor wants.
- *Tests:* `tools/test_scene25d_talud.js` 158 -> 234 (absent = V7.1, no-talud no-op, topology kept, reports itself, rule written again in the test, every changed pixel in the lean columns of a qualifying tile, no hole, lateral face present / top inset on the lean side only / far side flush, no lateral face on a tile that never qualifies, walls / pillars / connectors untouched, tone x `LATERAL`, `sideH` between top and foot with the Z formula, foot flush with the lower tile on a clean `walls:false` scene, the walls slider does not move the floor lean, composition with overlap and pillar base); `tools/test_manifest_stage5.js` 72 -> 81; `tools/ui/test_stage5_talud_ui.js` 41 -> 52. EXPECTATION CHANGED ON PURPOSE (announced in the PR): `tools/test_modes.js` (Stage 5 now has nine own controls: `s5TaludSub` added). Occlusion lesson: visible-pixel measures are unreliable where later walls / pillars cover a tile, so the geometry checks use `walls:false` scenes and full-visibility filters.
- *Shots:* `tools/s5_talud_sheet.js` with `TALUD_SUB=1` -> `shots/v72/` (`talud_room{27,20,17,6,5}.png`, left V7.1, right V7.2).

**O1 CLOSED (2026-12-01 14:30, [U], "ya dije como 3 veces pase profundidad en vivo"): the depth pass runs LIVE in the page; the baked fallback of room 6 is not built and is not asked again.** Room 6 stays at 1.4-1.6 s per frame as measured (sections 1.4, 1.7); making it faster is an optimisation task, not a decision.

## 2. Goal

Materialize the same map data (the DAC3 rooms of mode 3) as a **2.5D scene drawn with sprites**, using the measures of
the SNES camera of about 71 degrees (the user: "we imitate the SNES"), and answer one question: **from point X can the hero
reach point Y using the map called the 2.5D guide ("pauta 2.5d")?** It is the 2.5D pass of the research line
2D -> 2.5D -> "??" -> HD2D (the "??" is the composition pass, not designed here). The pass is self-contained: it makes
the 2.5D model, it does not say how to use it afterwards.

What it is NOT: not terrain generation, not the HD2D look (that is the polish after it), not an export to Unity
(03-stage D15: nothing is exported until every crystallizer is done).

## 3. References

- SNES / DQ3 remake numbers measured in the research line (hero 32 px = 4 cells, wall 5.81 cells = 47 px, pillar
  7.77 cells = 62 px, rail 3 cells = 24 px; camera about 71 degrees orthographic). Source documents live in the Claude
  Project of the research (`PASE_2_5D_pasos_6_a_G.md` and the steps files); the vessel of the 5F (SNES 16 bit floor built on the
  8 bit assembly) is the best example of a vessel.
- `docs/crystallizers/03-stage/25d_composition_vessel/` (the PP3 results and the five-floor vessel).
- Depth pass A1 (per-pixel parallax splat from a real Z, with edges and backlight): code in the Project,
  `claude/codigo_A1_bordes_contraluz_29nov_p1..p3.md` and `claude/proceso_completo_A1_bordes_contraluz_29nov.md`.
- No third-party code is used in the mock (numpy, scipy, OpenCV, scikit-learn, Pillow only; all permissive licences).
  MiDaS was used in the earlier depth tests (steps 7-8 of the research line) and is NOT used here (see O2).

## 4. Decisions (the user's, dated, never rewritten)

| # | Date | Decision |
|---|---|---|
| D1 | 2026-11-30 02:32 (A1228) | The new crystallizer (the 2.5D pass) takes the number 5 "for safety"; the previous 5 (Floors) was disqualified by the user himself. **Replaced in its numbering part by D5.** |
| D2 | 2026-11-30 02:32 (A1229) | Framing: DAC is a 3D pass and the base is ready; the viewer draws the rooms in 2.5D "just by drawing sprites"; the shapes of the rooms are kept, so the order of the steps may change; every stage has an associated camera; the only question is X -> Y over the 2.5D guide; the measures are tailor made for the 71 degree camera (the SNES ones). First analyze which steps can be skipped and which values reused (DAC needs no scale adjustment, other maps do). |
| D3 | 2026-11-30 02:32 (A1230) | To start, only the selection chain 27 -> 20 -> 17 -> 6 -> 5 (other maps are added later); it must have entry and exit on opposite sides; if the crystallizer is opened, "simply clone the original viewer and add what is needed". |
| D4 | 2026-11-30 02:56 / 03:12 | The mock-up may skip a couple of steps but must produce the finished process (MVP); once the one-room mock gives results, the chain of five rooms with the same script. |
| D5 | 2026-11-30 04:12 (A1239) | **Numbering: internal number 7, user-facing name "Stage 5".** Floors keeps its 5 (so the tangent T100, "Floors loses the number 5", no longer applies). Replaces the numbering part of D1. |
| D6 | 2026-11-30 04:12 (A1239) | Scale: **16 px per tile (PS = 2 cells of 8 px per DAC tile) is the starting default**; later it is revisited or exposed as a slider. |
| D7 | 2026-11-30 04:12 (A1239) | The backlight halo over the void exterior is a **slider**. |
| D8 | 2026-11-30 14:57 | Only what can be implemented is added; this is not 3D (the shared `dress` is usable, what cannot be applied is not offered). A1 runs as live JS in the viewer with the measured gate at V3 and the precomputed fallback (answers O1 as the researcher proposed it). The Z comes from the DAC, not from MiDaS. The slider ranges are accepted until they are seen. |
| D9 | 2026-11-30 14:57 | Internal mode 7 is the 2.5D pass, nothing else; Stage (mode 3) is HD2D and is not finished. |
| D10 | 2026-11-30 15:42 | There are no HD2D controls yet: the panel of mode 7 keeps what applies and works (the terrain, and with DAC the controls of the rooms), and removes what does not apply or does not work, saying why (section 1.1). Stage 5 has an anchor of its own (written in the Estado of the research, separate from the HD2D one). |
| D11 | 2026-12-01 14:30 | O1 is closed: the depth pass runs LIVE in the page (said three times); the baked fallback is not built. The remaining talud passes are finished now (V7.2 floor steps, V7.3 stair treads and railings, V7.4 per-group sliders) and the question of expanding the floor of the rooms comes afterwards. |

O1 (where A1 runs) is answered by D8; the V3 gate stays as the measurable condition (a full frame of the biggest room over about 1 s, or a mismatch with the Python frames, means bake it).

## 5. Design (draft)

### 5.1 The ten steps mapped to the DAC (A1231)

| Step of the pauta | For DAC | How |
|---|---|---|
| Vessel | REUSE | the window of DAC3 and its route (`E.s3.shape`, `E.s3.route`) |
| Framing | REUSE | the camera row (below) and the yaw of the room |
| Scale | SKIP | DAC data comes at the right scale (D6 sets the default); the occupation is only a control. Other maps would need it |
| Minimal topology | REUSE | the regions and the walking graph of DAC3 (hash identical to the shape) |
| Walls | DO | from the blocked edges, 1.67 H high (5.81 cells), thickness 0.4 or 0.8 of the pillar base (parameter of the converter) |
| Planimetric change | DO | tiles to sprites of 16 x 15.1 px (16 sin 71 degrees deep) |
| Vessel expansion | DO, connectors only | width w(D) = 2 + round(D/2) and run(D) = D + 1 cells for a height jump D, with local growth of the vessel when it does not fit |
| Wall and pillar readjust | SKIP | disappears if the order is connectors -> walls -> pillars |
| Pillars | DECLARE | rule "largest gap" (provisional) + the declared pillars counted; the count of hand declarations is reported per room |
| Depth | DO | real Z + A1 + edges + backlight; cuts and diorama assembly as layers, later |

### 5.2 Camera

One orthographic camera of about 71 degrees, yaw 180 (kept for all the rooms of the chain), 16 px per tile. In the
viewer it will be a new row of the camera bank (the bank is closed at Cam 1-8; the new one would be Cam 9, name provisional) with the
manifest key `viewer.camera`. Nothing of Cam 1-8 changes (golden hash).

### 5.3 Provisional constants (PROV)

Everything below is a hypothesis of the mock, one named constant each when it is ported, and none of it is verified against the remake.

| Constant | Value | Where it comes from |
|---|---|---|
| cell | 8 px; tile 16 px wide | SNES (measured in the research line) |
| PS (cells per DAC tile) | 2 (1 = read worse) | D6 |
| wall / pillar / rail | 5.81 / 7.77 / 3 cells | measured on the remake and the SNES |
| height jump between terraces | 5.81 cells; climb 2.56 cells (2 x 0.22 x jump) | the DAC rule of 2 sub-terraces |
| `Z_NEAR` | 84 (camera-axis cells, nearest visible set) | mine |
| supersampling | SS = 3 | mine |
| parallax gain Kc | 24 px / max(abs(u - uh)), u = 1/Z | mine |
| coverage threshold | holes where < 0.5 | mine |
| layer opacity keys | K-means, K = 3, on u -> (1.0, 0.6, 0.1) | mine (the user's 10/60/100 is the effect opacity per layer) |
| AO at Z jumps | > 4 % ln Z, 3 % bands, x0.8, sigma 10 | mine |
| edges | J: abs(delta ln Z) > 0.04; C: normal dot < 0.7 | mine |
| backlight | light 0.4, core 0.55, blur (8, 24), colour (255, 236, 190) | mine; **halo = slider (D7)** |
| crop | 26 px | mine |
| pillar rule | ends of straight wall runs + every <= 12 cells + gate jambs | mine, provisional |
| `tilesPerH` | 4 (1 tile = 1 cell hypothesis of the first sizing, A1231) | unverified |
| Z of the camera axis | 8/3 against 1/cos(71 degrees) = 3.07 (13 % less) | unverified |

### 5.4 Depth pass (A1), as run in the mock

Per-pixel parallax splat from a real Z (not MiDaS): Z in camera-axis cells (`zc = -y PS cos71 - h sin71 + shift`); bilinear Z on continuous
surfaces and nearest on discontinuities; z-buffer by u = 1/Z, far to near; displacement `-Kc (1/Z - 1/Zh)(tx, ty)`; fine cracks
filled (Telea), wide holes with the backlight; fog; darkening by layer opacity; AO at Z jumps; edges J and C; poses left (-1, 0),
right (1, 0), up (0, -1) and an orbit of 48 frames at 50 ms. The hero is forced to the nearest u so that it stays rigid
(deviation, section 8).

## 6. Viewer vs Unity, and the open decision O1

The viewer is only the judge of the look; the target is Unity (a parallax shader or a composite of layers). Nothing is exported (03-stage D15).

**O1, where does A1 run (explained to the user 2026-11-30; ANSWERED by D8, 14:57: live JS with the V3 gate and the precomputed fallback):**

| | Live JS in the viewer | Baked (Python in `tools/`) |
|---|---|---|
| Interaction | mouse parallax, sliders (scale, halo) re-render at once | none; a slider needs a new bake |
| Fidelity to the mock | needs a port; fog, AO and Telea inpaint unmeasured in JS | exact (it is the mock) |
| Cost | splat measured: 536 x 440 px 38 ms + 16 ms downsample; 719 x 559 px 70 + 18 ms; 909 x 1007 px 183 + 40 ms (Node 22, 2 cores, plain typed-array z-buffer, no sort). Python full effect: 0.4-2 s per frame | zero in the page; frames are files |
| Fit with the target | one pipeline for viewer and judge | the page only shows images |

Recommendation of the researcher (not a decision): live JS with a **measured gate at V3** (if a full frame of the biggest room takes more than about 1 s, or the effect does not match the Python frames, bake it and keep the page as a viewer of baked frames).

## 7. Verification

### 7.1 What the mock showed (all numbers measured in the mock, native pixels, PS = 2, camera yaw 180)

Chain of five rooms from the real DAC3 route (stake and goal proxies, route of 70 tiles, tortuosity 1.17, enters by the east and leaves by the west;
only room 17 is strictly east to west, rooms 20 and 5 turn a corner, room 6 is only touched by 4 tiles, so the "opposite sides" condition of D3 holds for the chain and not room by room).

| Room | walkable tiles | pillars (rule) | wall tiles | mean floor visibility | frame (px) | holes left / right / up (%) | A1 time (s) |
|---|---|---|---|---|---|---|---|
| 27 | 326 | 43 | 62 | 0.83 | 590 x 491 | 5.7 / 7.3 / 2.7 | 38.6 |
| 20 | 387 | 61 | 65 | 0.73 | 667 x 507 | 4.7 / 5.2 / 2.7 | 43.8 |
| 17 | 319 | 28 | 47 | 0.74 | 484 x 388 | 5.8 / 6.6 / 3.7 | 25.6 |
| 6 | 913 | 95 | 159 | 0.74 | 857 x 955 | 4.2 / 4.5 / 2.6 | 106.2 |
| 5 | 160 | 30 | 34 | 0.72 | 343 x 427 | 9.4 / 11.6 / 7.9 | 20.2 |

Base pose holes 0 % in all rooms. Hand declarations of pillars: 0 in every room (the rule only). The hero keeps its
bounding box in every pose (only occlusion changes its visible pixels: 228 of 384 in room 27 left, 225 in room 6 left, 243 in room 5 left). Source files: `mock/golden/`.

### 7.2 Not verified / known weaknesses of the evidence

- Input of A1 comes from my own painter, not from a captured image: the depth is the real Z of the geometry, so the test is of the pass, not of MiDaS.
- Pure black pixels inside the geometry at the base pose: 76-330 per room (suspected edge lines on the near layer), origin not investigated.
- Tiles reachable in 2.5D from the entry tile equal the set reachable with the native DAC heights inside the room (room 6: 23 of 913 tiles; room 20: 309 against 308), so the 2.5D guide does not reduce reachability, but the DAC region of a room is wider than what is reachable from one entry inside the room alone; not investigated further.
- The expansion of connectors did not fit in PS = 1 for one stair of room 20 (counted, not forced); PS = 2 fits all.
- The route and the goal marks are not drawn on the A1 frames.

## 8. Mocks (folder `mock/`)

| File | What it is |
|---|---|
| `gen25d_chain.py` | the chain generator, stages A-E: plan, connectors, walls, pillars (rule), planimetric change, simplified depth pass. `OUTD=<dir> PS=<1 or 2> python3 gen25d_chain.py <room>` |
| `gen25d_a1.py` | the same with the real Z (continuous on tops) and the export of the A1 input (`A1in_room<id>.npz`: rgb, Z profile, normals, ids, hero) |
| `a1real.py`, `a1_run.py` | the A1 pass (`Room`, `warp`, `far_fill`, `fx`) and the runner (poses, metrics, sheets, orbit) |
| `dump2.js`, `dump3.js` | read-only dump of the window and of the route from `E.s3.shape` / `E.s3.route` (they load `src/` and never write to it) |
| `run_chain.sh`, `run_a1_in.sh` | the loops over the five rooms |
| `dac.json`, `route.json` | the inputs the scripts read (dumped from DAC3, window `[27, 20, 17, 6, 5]`, Balanced types, terraces 5, tilesPerH 2) |
| `golden/` | `report_room<id>.json` (PS = 2 and PS = 1) and `metrics_all.json` of the run above, the golden numbers a port must reproduce |

The paths inside the scripts are those of the research workspace (`/tmp/mock25d`); they are a record, not a tool of the repo.

Deviations from the real A1 (disclosed): input from my painter, not MiDaS, `crudo` or M0; opacity keys by K-means on u of the
geometry; native-resolution rectangular frame (no 512 x 512 squash); the hero is forced to the nearest u; the hero is placed on the
route tile with the most visible pixels. Call used: `fx(rm, tx, ty, light=0.4, core=0.55, bl=(8, 24), ao=0.8, ao_s=10, fog=0.5, edges=True)`.

## 9. Known limits and open questions

- **O1** (section 6): CLOSED 2026-12-01 14:30 (D11): live JS.
- **O2**: depth by real Z (A1190) for DAC and MiDaS only for a capture without geometry; the user's list names MiDaS inside "depth", to confirm.
- **O3**: the pillar rule ("largest gap" + counted declarations) and `tilesPerH` 4 are unverified; Z = 8/3 against 3.07; the JSON of pillars has no sha256 in the repo.
- **O4** (closed in V2): the Cam 9 painter does NOT reuse the Box technique of `render.js`; it is a sprite painter of its own in `src/s5/paint.js` and the shared renderers are untouched (section 1.3).
- **O5**: the organic outline of the DAC is noisy in the mock (T101): the sprites follow tiles, the outline does not; no rule yet.
- **O6**: cuts and the diorama assembly, and the global expansion of the vessel, are not done.
- **O7**: the halo slider range (D7) and the scale slider range (D6) are not set.

**Concept changes pending (docs/concepts/, not edited):** `03-crystallizers.md` should list the crystallizer "Stage 5" (internal 7) with its question
(from X can the hero reach Y over the 2.5D guide) and its visual scope (one camera, 71 degrees); `README.md` of concepts and `05-decisions-to-revisit.md` need the numbering D5. They change
first when the user approves this draft.

## 10. Camera contract

Made for ONE camera: orthographic, about 71 degrees, yaw 180 for the chain, 16 px per tile (D6). Tried: none other (the mock has no camera selector).
Cam 1-8 are not offered as the view of the scene (a different projection would break the sprite measures): in mode 7 they still show the terrain, Cam 9 shows the scene. BUILT in V2: Cam 9 = preset `s5` (orthographic, pitch 71, yaw 180), offered by mode 7 only and its default, `viewer.camera: s5` accepted; zoom and pan of its own; the hero does not move the camera (the 2.5D scene is one fixed frame per room): V4 draws the hero as a sprite on the scene and a click sends it somewhere.

## Viewer plan (PR 1 and V1-V7 done, user's go of 2026-11-30 22:58 and 2026-12-01 02:03)

| Step | Content | Gate |
|---|---|---|
| V0 | this document: contract, PROV table, concepts updated (after approval) | the user approves D5-D7 and O1 |
| V1 | `src/s5/` clone of the `src/s3/` pattern: crop, yaw 180, terrace from `levelH`, heights `KSC = TER_JUMP / 4`, connectors w(D) / run(D) with local growth, walls and pillars rule | the golden numbers of `mock/golden/` (room 17: 28 pillars, 47 walls, hidden 20.1 %, valid route) **DONE (section 1.2)** |
| V2 | camera row (Cam 9, orthographic 71 degrees) and a 16 px tile painter | Cam 1-8 golden hash unchanged **DONE (section 1.3)**: the painter equals the golden of the mock (10 cases), the canvas equals the frame, `tools/test_cams.js` 132 / 0 |
| V3 | depth pass A1 in JS, time-sliced | a full frame of room 6 under about 1 s, or fall back to baked (O1) **DONE (section 1.4)**: equal to the golden of the mock (131 checks); room 6 takes 1.03 s (base) to 1.6 s (other poses), the other rooms 0.2-0.9 s; the baked fallback is not built, [U] decides |
| PR 1 | DONE in this branch: the shell. `src/modes.js` row (internal 7, name "Stage 5") as a copy of the Stage, example `chain_27_20_17_6_5`, `isStage` | `tools/test_modes.js`, `tools/ui/test_modes_ui.js`, the hash table of modes 1-4 identical, `regress --sample 1/4` |
| V4 | (the row itself is in PR 1) per-stage panel of the chain, hero and route of the 2.5D scene | `regress --sample 1/4` and the hash table of the examples of modes 1-4 and 6 **DONE (section 1.5)**: the chain strip, the route and the hero over the scene, click to move the hero / place marks, the guide switch |
| V5 | optional manifest block; closing-pass regress | the closing pass of CLAUDE.md **DONE (section 1.6)**: `viewer.stage5 { depth, halo, guide }`, only non-defaults written, absent = defaults; full `regress`, the hash table and the reduced UI set in the PR |
| V6 | relief, opt-in (`opts.relief`, Display switch "Relief", ON in the page): one stair profile across the columns, a tone step per terrace, depth Z gain `ZH`, continuous wider poses with the nearest ready frame | the goldens of V1-V3 untouched with relief off; the hash table of 21 states identical to `origin/main`; `regress --sample 1/4` **DONE (section 1.7)**: 8 of 22 blocks, 99 images, 0 differ; tests 72 + 18 + 19, four mutations red |
| V7 | talud, opt-in at module level (`opts.talud`, `opts.taludPillar`; Display switch "Talud" ON in the page since 2026-12-01 13:28 and the slider "Talud: pillar base", 0.70): walls with a free lateral side lean (top inset 2 px a side, a lateral face), pillars wide at the top and thin at the base | the goldens of V1-V6 untouched with it off; `tools/test_scene25d_talud.js` **DONE (section 1.8)**: 77 + 18 checks, all numbers PROV |
| V7.1 | continuous wall under the pillars (`opts.taludOverlap`, checkbox ON in the page) and the slider "Talud: walls" (`opts.taludWall`, 0-2, default 1): the wall the pillar replaced is drawn first at its own height, so no notch of floor shows beside a pillar | V7 byte for byte with it off; `tools/test_scene25d_talud.js` 158 checks, `tools/ui/test_stage5_talud_ui.js` 41 **DONE (section 1.8, V7.1)**; next in the plan: V7.3 stair treads + railings, V7.4 per-group sliders, V7.5 M0 + M2 depth cuts (needs [U]'s confirmation) |
| V7.2 | talud on the floor steps (`opts.taludSub`, checkbox ON in the page): the sides of sub-terrace and terrace steps lean (inset top, lateral face down to the lower tile, no hole) | V7.1 byte for byte with it off; `tools/test_scene25d_talud.js` 234 checks, `tools/ui/test_stage5_talud_ui.js` 52 **DONE (section 1.8, V7.2)**; next in the plan: V7.3 stair treads + railings, V7.4 per-group sliders, V7.5 M0 + M2 depth cuts (needs [U]'s confirmation) |

Unchanged by all of it: DAC3 (read only), the original chain, modes 1-4 and 6, `render.js`, `tech.js`, cameras 1-8.
