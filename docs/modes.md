# Modes

GENERATED from `src/modes.js` by `tools/gen_modes_doc.js` (run by `tools/build.py`); do not edit by hand. `tools/test_modes.js` checks that this file is in sync. Design: `docs/ui-modes.md`.

One mode per crystallizer. Entering a mode applies its first example, its camera and its technique; a control that does not belong to the mode is hidden (not greyed); the requirements of `docs/controls.md` still apply inside a mode (greyed + "Requires: ...").
ADVANCED controls are folded behind a toggle of their group. The test-only flag `window.EVO_NO_MODES` shows the whole panel (no modes).

## 1 Terrain

Terraces, ramps and the techniques Box, A, B and C on any heightmap: the same data expressed in several ways.

| field | value |
|---|---|
| id | `terrain` |
| examples (first = default) | Snake Mountain surface (`snake_surface`); Real map 256 (`real_map`); Shrine-Pier (`shrine_pier`); Shrine-Pier x4 (`shrine_pier_x4`); Snake Mountain (caves subtracted) (`snake`); Value noise (`noise`); Your images (PNG + roles) |
| camera (default) | `oblique` |
| cameras offered | `isoE`, `isoW`, `oblique`, `low`, `top`, `stage`, `classic`, `stagez` |
| technique (default) | `A` |
| techniques offered | `box`, `A`, `B`, `C` |
| compare | yes (on at entry) |
| main controls | `terraces`, `subs`, `terH`, `spread`, `stairW`, `stairStyle`, `rampDepth`, `smooth`, `radius`, `curvesPreset`, `wallPass`, `wallExtrude` |
| advanced controls (folded) | `subH`, `minPlateau`, `minSub`, `pre`, `climb`, `gateThr`, `gateMin`, `passGap`, `tread`, `wallStrata`, `wallColumn`, `t2Spacing`, `t2Rows`, `t2Group`, `t2Jitter` |
| slice controls | `zoneChips`, `crop`, `margin` |
| terrain controls | main (above) |
| fixed by the mode (hidden) | - |
| shared passes | `outlines`, `gradient`, `rampLines`, `dress`, `sliced` |
| overlays | `features`, `markers`, `zones`, `edges`, `masks`, `veil`, `border` |
| incursion | yes |
| diagnostics (folded) | `regions`, `passes`, `edgeWarn` |

## 2 Room types (DAC)

Room types (Diorama, Ascension, Cake) on a map with rooms: Cake rings, Ascension walls and the Pocket of a Diorama. Rooms are always on in this mode.

| field | value |
|---|---|
| id | `rooms` |
| examples (first = default) | Real map · Balanced (3 types, connected) (`real_map`); Real map · Default (`real_map`); Chain (5 terraces) (`real_map`); Cake · bowl (room 60) (`real_map`); Cake · bowl + pyramid (room 85) (`real_map`); Ascension · walls (room 88) (`real_map`); Pocket · Diorama 31 (`real_map`); Your images (PNG + roles) |
| camera (default) | `isoE` |
| cameras offered | `isoE`, `isoW`, `oblique`, `low`, `top`, `stage`, `classic`, `stagez` |
| technique (default) | `A` |
| techniques offered | `box`, `A`, `B`, `C` |
| compare | no |
| main controls | `roomsPreset`, `dacAuto`, `t-cake`, `t-ascWalls`, `ascHeight`, `t-pocket`, `pocketFraming`, `pocketHeight`, `dacShow`, `dacView`, `chainExtra`, `roomRule`, `cakeCut`, `dioChain`, `dioProto`, `gateMarks`, `anchors`, `anchorH`, `roomChips`, `typeTint` |
| advanced controls (folded) | `ascCut`, `ascGate`, `roomsMinCore`, `rRadius`, `roomsCross`, `roomsIsoLimit`, `cakeLayers`, `cakeStep`, `cakePer`, `cakeSeam`, `roomBorders`, `roomTint`, `nowalk`, `dioOutline` |
| slice controls | - |
| terrain controls | folded: `terraces`, `subs`, `terH`, `spread`, `stairW`, `stairStyle`, `rampDepth`, `smooth`, `radius`, `curvesPreset`, `wallPass`, `wallExtrude` |
| fixed by the mode (hidden) | `t-rooms` |
| shared passes | `outlines`, `gradient`, `rampLines`, `dress`, `sliced` |
| overlays | `features`, `markers`, `zones`, `edges`, `masks`, `veil`, `border` |
| incursion | yes |
| diagnostics (folded) | `regions`, `passes`, `edgeWarn` |

## 3 Stage

The 2D-HD Stage (S1: the base): a window of rooms of the DAC data in hero heights (H), a hero placeholder and the Cam 6 tracking of the hero. The Art contract examples are kept as legacy. Diorama technique (Pocket, M2 height) in mode 3 needs a multi-room Pocket: later PR.

Banner: **2D-HD crystallizer: in construction (S1)**

| field | value |
|---|---|
| id | `stage` |
| examples (first = default) | DAC window (2D-HD, S1) (`real_map`); Shrine-Pier x4 · Stage (legacy contract) (`shrine_pier_x4`); Diorama 31 · Stage (legacy contract) (`real_map`); Your images (PNG + roles); Forest A (v53) (`forest_a`); Forest B (amplified relief) (`forest_b`); Aurhea's Fountain (old map, water) (`aurhea`); Throne room of Aliahan (MAPA 1, the world) (`throne`); Golden shot 1 · Shrine door (hand-placed layers) (`forest_b`); DEGENERATION D1 · Throne room (billboards) — do not imitate (`forest_b`); Room 14 · orientation (mock T Z) (`real_map`); Room 44 · orientation (mock T X) (`real_map`); M1 · Ascension x P1 narrow corridor · DAC 14 (profiles mockup) (`real_map`); M2 · Diorama x P1 narrow corridor · Diorama 30 narrowed by hand to about 4 H (profiles mockup) (`real_map`); M3 · Cake x P3 normal Hub · Cake 19 (profiles mockup) (`real_map`); C0 · control, no profile · DAC 44 (profiles mockup) (`real_map`); L1 · Cima · Diorama 7, height treatment Down (lego) (`real_map`); U1 · Ascension (Hub, 2 terraces) · DAC 1, height treatment Up (lego 2) (`real_map`); U2 · Cake Hub P3 (2 terraces) · DAC 29, height treatment Up (lego 2) (`real_map`); S1 · Ascension (Hub, one terrace) · DAC 57, sub-level lego Up (lego 3) (`real_map`); Base · camara OT2 (`shrine_pier`); Base · camara DQ3 (`shrine_pier`); Y10 · vista del remake (`shrine_pier`); Maqueta 5F (lectura) (`shrine_pier`); Sala DAC 27 (Hub) (`shrine_pier`); Sala DAC 6 (Z) (`shrine_pier`); Sala DAC 5 (X) (`shrine_pier`); Trono de Aliahan (copia HD-2D) (`throne`); Nivel 5F · alturas por pieza (`shrine_pier`) |
| camera (default) | `stage` |
| cameras offered | `isoE`, `isoW`, `oblique`, `low`, `top`, `stage`, `classic`, `stagez` |
| technique (default) | `box` |
| techniques offered | `box`, `B` |
| compare | no |
| main controls | `hd2dTrono`, `stageTerraces`, `contract`, `tilesPerH`, `heroFrac`, `vScale`, `exag`, `stageUnits`, `stageBorder`, `stageObjects`, `stageVolumes`, `stageOrient`, `stagePlanes`, `stageProps`, `stageFrame`, `stageCamSpace`, `stageCamProfile`, `stageVert`, `stageCam7Depth`, `stageOnlyFront`, `stagePlatDebug`, `stageDolly`, `stageDollyGain`, `stageLam`, `stageLamOffset`, `stageXf`, `stageXfP`, `stageXfTiltAuto`, `stageXfTilt`, `stageBend`, `stageBendC`, `stageBendD0`, `maqTex`, `maqTexP`, `maqTexFace`, `maqTexFile`, `maqTexReset`, `maqV2`, `maqV2Rise`, `maqV2K`, `maqV2Game`, `maqV2Grid`, `maqV2Ref`, `maqV2RefOp`, `maqLamRoom`, `maqLamClamp`, `maqTypeTint`, `maqRails`, `maqLowWalls`, `maqLowWallH`, `maqLowWallW`, `stageFrameNb`, `stageHeight`, `stageCakeLego`, `stageEdge`, `stageReset`, `stageFollow`, `stageWindow`, `stagePrev`, `stageNext` |
| advanced controls (folded) | - |
| slice controls | - |
| terrain controls | folded: `terraces`, `subs`, `terH`, `spread`, `stairW`, `stairStyle`, `rampDepth`, `smooth`, `radius`, `curvesPreset`, `wallPass`, `wallExtrude` |
| fixed by the mode (hidden) | - |
| shared passes | `outlines`, `gradient`, `rampLines`, `dress`, `sliced` |
| overlays | `features`, `markers`, `zones`, `edges`, `masks`, `veil`, `border` |
| incursion | yes |
| diagnostics (folded) | `regions`, `passes`, `edgeWarn` |

## 4 Curves (C)

Tiles to curves (technique C, Unexplored 2 style): displaced Voronoi contours and the wall pass.

| field | value |
|---|---|
| id | `curves` |
| examples (first = default) | Snake Mountain surface (`snake_surface`); Real map · Default (`real_map`); Real map · Balanced types (`real_map`); Shrine-Pier x4 (`shrine_pier_x4`); Your images (PNG + roles) |
| camera (default) | `oblique` |
| cameras offered | `isoE`, `isoW`, `oblique`, `low`, `top`, `stage`, `classic`, `stagez` |
| technique (default) | `C` |
| techniques offered | `C` |
| compare | yes (off at entry) |
| main controls | `curvesPreset`, `wallPass`, `wallExtrude` |
| advanced controls (folded) | `wallStrata`, `wallColumn`, `t2Spacing`, `t2Rows`, `t2Group`, `t2Jitter` |
| slice controls | - |
| terrain controls | folded: `terraces`, `subs`, `terH`, `spread`, `stairW`, `stairStyle`, `rampDepth`, `smooth`, `radius`, `curvesPreset`, `wallPass`, `wallExtrude` |
| fixed by the mode (hidden) | - |
| shared passes | `outlines`, `gradient`, `rampLines`, `dress`, `sliced` |
| overlays | `features`, `markers`, `zones`, `edges`, `masks`, `veil`, `border` |
| incursion | yes |
| diagnostics (folded) | `regions`, `passes`, `edgeWarn` |

## 5 Floors (Archived)

Floors: one landmark as stacked heightmaps (single floor, exploded stack, cutaway).

Banner: **CLOSED: the shapes are baked by a script (tools/derive_snake_floors.py); no control changes them.**

| field | value |
|---|---|
| id | `floors` |
| examples (first = default) | Snake Mountain floors (`snake_floors`) |
| camera (default) | `isoE` |
| cameras offered | `isoE`, `isoW`, `oblique`, `low`, `top`, `classic` |
| technique (default) | `A` |
| techniques offered | `box`, `A`, `B`, `C` |
| compare | no |
| main controls | `floorsView`, `t-backdrop`, `backdropGap`, `backdropHeight` |
| advanced controls (folded) | - |
| slice controls | - |
| terrain controls | none |
| fixed by the mode (hidden) | - |
| shared passes | `outlines`, `gradient`, `rampLines`, `dress`, `sliced` |
| overlays | `features`, `markers`, `zones`, `edges`, `masks`, `veil`, `border` |
| incursion | single floor only |
| diagnostics (folded) | `regions`, `passes`, `edgeWarn` |

## 6 Macroform

Macroform: Snake Mountain as one baked voxel volume (exterior, quadrant removed, interior only, horizontal cut).

Banner: **INCOMPLETE: one baked example that cannot be produced or tuned from the page; not yet a crystallizer.**

| field | value |
|---|---|
| id | `macroform` |
| examples (first = default) | Snake Mountain macroform (`snake_macroform`) |
| camera (default) | `isoE` |
| cameras offered | `isoE`, `isoW`, `oblique`, `low`, `top` |
| technique (default) | `box` |
| techniques offered | `box` |
| compare | no |
| main controls | `macroView` |
| advanced controls (folded) | - |
| slice controls | - |
| terrain controls | none |
| fixed by the mode (hidden) | - |
| shared passes | `outlines` |
| overlays | `features`, `markers`, `zones`, `edges`, `masks`, `veil`, `border` |
| incursion | hidden |
| diagnostics (folded) | `regions`, `passes`, `edgeWarn` |

## 7 Stage 5

Stage 5 (the 2.5D pass): a chain of rooms of the DAC data as a Stage window with a hero, to be drawn as sprites with the measures of a fixed 71 degree camera. Cam 9 draws the 2.5D scene of the hero's room (V1 geometry, V2 camera and painter, V3 depth pass: parallax, fog, AO, edges, backlight); V4: the route of the chain, the hero and the chain strip over it.

Banner: **2.5D crystallizer (Stage 5): in construction (V4: Cam 9, the depth pass, the route, the hero and the chain strip; the manifest block is next)**

| field | value |
|---|---|
| id | `stage5` |
| examples (first = default) | Chain 27 > 20 > 17 > 6 > 5 (2.5D mock) (`real_map`); Proto maqueta 5F (`shrine_pier`); Proto maqueta 5F · capas (fondo) (`shrine_pier`); Proto maqueta 5F · pintura (capas) (`shrine_pier`) |
| camera (default) | `s5` |
| cameras offered | `isoE`, `isoW`, `oblique`, `low`, `top`, `stage`, `classic`, `stagez`, `s5` |
| technique (default) | `box` |
| techniques offered | `box`, `A`, `B`, `C` |
| compare | yes (off at entry) |
| main controls | `stageTerraces`, `tilesPerH`, `heroFrac`, `vScale`, `stageUnits`, `s5TerH`, `s5SubF`, `s5Exag`, `stageReset`, `stageFollow`, `s5Depth`, `s5Light`, `s5DepthEdge`, `s5DepthRoom`, `s5DepthK`, `s5DepthG`, `s5DepthStill`, `ptPresets`, `ptDepth`, `ptLayers`, `s5Effect`, `s5ProjK`, `s5ProjReach`, `s5ProjMode`, `s5BaseFx`, `s5Guide`, `s5Conv`, `s5Union`, `s5Flow`, `s5PillarRule`, `s5PillarGap`, `s5Plates`, `s5PlateRim`, `s5PlateTone`, `s5PlateShadow`, `s5StairFit`, `s5Direct`, `s5RoomTint`, `s5RoomTintK`, `s5Relief`, `s5Treads`, `s5TreadsN`, `s5Rails`, `s5RailW`, `s5StairLen`, `s5Talud`, `s5TaludOverlap`, `s5TaludWall`, `s5TaludSub`, `s5TaludSubK`, `s5TaludPillar`, `curvesPreset`, `wallPass`, `wallExtrude`, `stageWindow`, `stagePrev`, `stageNext` |
| advanced controls (folded) | `roomBorders`, `roomTint`, `nowalk` |
| slice controls | - |
| terrain controls | folded: `terraces`, `subs`, `terH`, `spread`, `stairW`, `stairStyle`, `rampDepth`, `smooth`, `radius`, `curvesPreset`, `wallPass`, `wallExtrude` |
| fixed by the mode (hidden) | - |
| not offered (dropped from the shared blocks) | `features`, `markers`, `zones`, `edges`, `masks` |
| shared passes | `outlines`, `gradient`, `rampLines`, `dress`, `sliced` |
| overlays | `features`, `markers`, `zones`, `edges`, `masks`, `veil`, `border` |
| incursion | yes |
| diagnostics (folded) | `regions`, `passes`, `edgeWarn` |

## Common to every mode

- View bar: `cams`, `tech`, `mode`, `reset` (cameras and techniques filtered by the mode; Compare only where the mode has it).
- "Your images" example (modes with it): `file`, `flipy`, `roles`, `saveManifest`.
- Only without modes (`EVO_NO_MODES`): `scenario`, `stagePreset`, `src`.
