# evodun-pack format

## 0.1 (still loadable)
`{ format, name, width, height, elevation[], masks{}, markers[] }`: row-major arrays, x east, y south.

## 0.3 (0.2 + stake and objectives)
Same as 0.2 (0.2 is still read), with two optional members written by "Save pack.json":

```json
{ "format": "evodun-pack/0.3", "...": "as 0.2",
  "stake": { "x": 96, "y": 117 },
  "objectives": [ { "x": 117, "y": 158, "label": "tower" }, { "x": 40, "y": 20 } ] }
```
- `stake`: the entry point of the incursion; `objectives`: resistance points. Coordinates are tiles of the WHOLE map (not
  of the slice window), integers >= 0; `label` is optional. The viewer draws the shortest walkable route from each
  objective to the stake inside the slice; marks outside the slice are kept but not shown.

### Optional `viewer` block (same format 0.3)
So that a saved pack reproduces the same picture when it is loaded again. Written by "Save pack.json", read on load; a manifest WITHOUT the block loads with the defaults; a pack loaded without any manifest leaves the sliders as they are.
```json
"viewer": { "preset": "balanced", "rooms": true, "cake": true, "terraces": 3, "roomsMinCore": 100, "rRadius": 5, "minPlateau": 120 }
```
`preset` is "default", "balanced" (Balanced types: terraces 3, min core 100, room radius 5, min plateau 120) or "custom"; `rooms` / `cake` are the switches (Cake needs rooms); `terraces` 2-24 (default 5), `roomsMinCore` 5-250 (20), `rRadius` 3-30 (9), `minPlateau` 1-300 (5), integers. Any field may be missing (= its default).
`camera` (optional, 8th field) is one of the CAMERA BANK ids: `isoE` (Cam 1), `isoW` (Cam 2), `oblique` (Cam 3, the default), `low` (Cam 4), `top` (Cam 5), `stage` (Cam 6, perspective), `classic` (Cam 7, oblique projection), `stagez` (Cam 8, Cam 6 with the ground depth scaled by `E.CAM8_ZSCALE` = 0.5), `s5` (Cam 9, the 2.5D camera of Stage 5, mode 7 only: orthographic, pitch 71, yaw 180; in any other mode the viewer falls back to that mode's default camera); "Save pack.json" writes it only when it is not the default, so a pack saved before the bank is unchanged; any other value is rejected.

`mode` (optional, UI pass PR 1) is the viewer mode (`docs/modes.md`, `docs/ui-modes.md`): `terrain`, `rooms`, `stage`, `curves`, `floors`, `macroform` or `stage5` (Stage 5, mode 7). "Save pack.json" writes it (the mode the viewer was in); on load the viewer switches to that mode and keeps the loaded images and the manifest's camera and switches (the mode only changes which controls are shown and which cameras, techniques and Compare are offered; `rooms` also turns Rooms on). Absent = the current mode stays; any other value is rejected.

`stage5` (optional object, Stage 5 = mode 7, V5 of `docs/crystallizers/07-stage5/README.md`): the controls of the 2.5D view of Cam 9, each optional. `depth` (boolean, default `false`): the depth pass ("Depth pass" switch); `halo` (number 0-1, default 0.4): the backlight halo slider; `baseFx` (number 0-1, default 1, written only when not 1; V11): the strength of the depth pass at the foot of the walls and pillars ("Depth effect at the base" slider: 1 = even over the whole face, lower = weaker toward the foot, full at the tip); `guide` (boolean, default `true`): the route, the entry / exit marks and the hero over the scene ("Guide" switch); `relief` (boolean, default `true`, V6): the stair slope, the tone and depth step per terrace and the wider parallax ("Relief" switch; `false` = the scene of the mock of V2-V5); `talud` (boolean, default `true`, V7): the leaning walls and the pillars wide at the top and thin at the base ("Talud" switch; written only when `false`); `taludPillar` (number 0.3-1, default 0.70, V7): the "Talud: pillar base" slider (written only when not 0.70); `taludOverlap` (boolean, default `true`, V7.1): the continuous wall under the pillars ("Continuous wall under the pillars" switch; written only when `false`); `taludWall` (number 0-2, default 1, V7.1): the "Talud: walls" slider, the lean of the wall tiles (1 = 2 px a side, 0 = vertical; written only when not 1). `taludSub` (boolean, default `true`, V7.2): the lean of the floor steps, the sub-terrace and terrace sides, "Talud: floor steps" switch (written only when `false`). `treads` (boolean, default `true`, V7.3): the stair slope tinted as a flight of steps, "Stair treads" switch, needs the relief (written only when `false`). `rails` (boolean, default `true`, V7.3b): the low rails on both flanks of every stair, "Stair rails" switch, needs the relief (written only when `false`). `treadsN` (whole number 1-5, default 3, V7.4): the treads per tile row of a stair (written only when not 3). `railW` (whole number 2-5, default 3, V7.4): the width in px of the top strip of the stair rails (written only when not 3). `taludSubK` (number 0-2, default 1, V7.4): the lean of the floor steps in the walls unit, 1 = 2 px a side (written only when not 1). `union` (boolean, default `true`, V8): the rooms of the window as ONE 2.5D scene, the common plane ("Common plane" switch; written only when `false`; a pack saved before V8 opens with it, so the window is drawn as one scene). `flow` (boolean, default `true`, V9): the flow marks, the role of each room from the route, the progress points and the false entrances (chain strip, info line, door marks in Cam 9; "Flow marks" switch; written only when `false`; a pack saved before V9 opens with them). `pillarRule` (boolean, default `true`, V10): the pillar rule, the pillars of the mock thinned by priority (gate jambs, corners, the rest) and by spacing ("Pillar rule" switch; written only when `false`; a pack saved before V10 opens WITH it). `pillarGap` (whole number 0 to 16, default `6`, V10): the free space in cells between the edges of two kept pillars ("Pillar spacing" slider; written only when not 6). `stairLen` (number 0.25-1, default 0.5, V7.6): the length of the expanded stairs over the DAC one, 1 = 4 tile rows, 0.5 = 2 (written only when not 0.5; a pack saved before V7.6 opens with the shorter stairs). "Save pack.json" writes the block ONLY in mode `stage5` and ONLY the values that are not the default (nothing = no `stage5` key), so a pack saved before V5 is unchanged. On load an absent block, or an absent field, means the default (depth off, halo 0.4, guide on, relief on, talud on with pillar base 0.70, wall under the pillars on, wall lean 1, floor steps leaning, stair treads and rails on: a pack saved before V6 opens with the relief, a pack saved before V7 opens with the talud and one saved before V7.3 with the treads and the rails, the changes to their look); a block that is not an object, a `depth`, `guide`, `relief`, `union`, `talud`, `taludOverlap` or `taludSub` that is not a boolean, a `halo` that is not a number from 0 to 1, a `taludPillar` that is not a number from 0.3 to 1, or a `taludWall` that is not a number from 0 to 2 is rejected. The zoom and pan of Cam 9, the pose of the pointer and the hero are not saved (they belong to the session).

`dacAuto` (optional boolean, DAC mode 2 "Framing by room type", `docs/ui-modes.md` U10): written whenever the viewer is in mode `rooms`. `true` = the rule sets Cake rings / Ascension walls / the Pocket from the type of the chosen rooms; `false` = the three switches are free. Absent = `false` (a manifest saved before the rule keeps the switches it stored).

`dacShow` (optional, DAC mode 2 "Show framing", `docs/ui-modes.md` U11): `all`, `cake`, `ascension` or `diorama`; which framing the whole map shows while `dacAuto` is on. Written only when it is not `all`; absent = `all`; any other value is rejected.

`dacView` (optional, DAC mode 2 "DAC view", `docs/ui-modes.md` U12): `chain` or `whole`; written whenever the viewer is in mode `rooms`. Absent on load = `whole` (a manifest saved before the Chain view); any other value is rejected. `anchors` (optional boolean, off) and `anchorH` (optional number 0.25-2, default 0.5): "Non-walkable as anchors" (D26); written only when on / not the default. `chainExtra` (optional integer 0-8, DAC mode 2, `docs/ui-modes.md` U15): extra pieces allowed on the chain beyond the shortest path that avoids the blocked edges; absent = 3. `roomRule` (optional, `v164` or `route`): the room type rule of the chain view; absent = `v164`. `cakeCut` (optional, `off`, `quadrant` or `half`): the Cake camera cut; absent = `off`. Each is written only when it is not the default; any other value is rejected. `dioChain` (optional, `off`, `m2`, `m1` or `corr`, DAC mode 2, `docs/ui-modes.md` U18 / U19 / U20): the Diorama in the chain view (`corr` = the corridor Diorama of D32: one bridge per door the chain uses, the type by the ascent of the footprint and the rank); written ALWAYS in mode 2 (since C2 the mode-2 default is `m2`), absent = `off` (a pack saved before C2 loads as before; any other value is rejected). `dioProto` (optional, only with `dioChain` `corr`, DAC mode 2, U20): the Diorama prototype of the selector, one of `cima-leaf`, `cima-corridor`, `arena-leaf`, `arena-corridor`, `isla-leaf`, `isla-corridor`, `quebrada`, `mirador`; written only when a prototype is chosen; on load it sets the selector and the forced type of the prototype (Arena and Isla are forced on their host room, the others are natural), the scene being the manifest's own; absent = none; any other value is rejected. `ascCut` (optional number 0.15-3, DAC mode 2, `docs/ui-modes.md` U16): the height of the low Ascension walls of the camera cut; absent = 0.15 (the mode-2 default is 0.5). `ascGate` (optional integer 0-5): the gate width in tiles of the Ascension walls; absent = 0 (every transition open; the mode-2 default is 3). Both are written always in mode 2 (U19); any other value is rejected. `panCache` (optional boolean, PR E2, REMOVED in PR G): still accepted (a non-boolean is rejected) and IGNORED, never written, so manifests saved while the option existed still load. `stage` (optional object, PR S1, mode 3): `{ tilesPerH 1.5-4, heroFrac 0.08-0.25, follow boolean, units boolean, border string, objects string }`, every field optional (absent = 2, 0.14, true; `border` (PR S2) = "off", "island" or "quebrada": the stage border outside the footprint of the window, written only when it is not "off", absent = "off", it belongs to the window session so a loaded manifest that names none leaves it off; `objects` (PR S4a) = "off" or "on": the switch "Stage objects" (the declared billboards of the window example; the LIST is declared by the example in `src/modes.js`, it is not part of the manifest); written only when "on", absent = "off", anything else is rejected; like `border` and the example yaw it is saved and restored as a value but a LOAD has no visible effect (loading images closes the window session): S5 gives it effect; `props` (PR C3) = "off" or "on": the switch "Props by room" (written only when "on"), saved and restored as a value, inert at load, anything else is rejected; `planes` (PR C2) = "off" or "on": the switch "Planes by room" (written only when "on"), saved and restored as a value, inert at load, anything else is rejected; `orient` (PR C1) = "off" or "on": the switch "Orientation by room" (written only when "on"); `frame` (PR C1) = "hero" or "room": the framing (written only when "room"); both saved and restored as values, inert at load (the window session ends), anything else is rejected; `billboards` (PR S4c, optional list, NOT written by the viewer and inert at load) = the future entry of the treatment: each entry is an object; an entry `{ "kind": "landmark", "hFar", "hNear", "dFar", "dNear" }` (H, numbers > 0, hFar <= hNear, dNear < dFar; absent ones take 1.5 / 3 / 8 / 2) is validated and anything else is rejected with `viewer.stage.billboards[k] (...)`; `volumes` (PR S4b) = "off" or "on": the switch "Stage volumes" (the declared volumes of the window example, `{ x, y, w, d, hH }`; the LIST belongs to the example in `src/modes.js`, not to the manifest); written only when "on", absent = "off", anything else is rejected; saved and restored as a value like `objects`, a LOAD has no visible effect (the window session ends); KNOWN LIMIT: it is written and restored as a value (a round trip through the viewer block keeps it), but a LOAD has no visible effect, because loading images closes the window session (`winExit`) and the border needs a window example; it is the same as the example yaw, and it is resolved when the window example becomes loadable from a manifest (S5); `units` = "Measures in H" of S2a: absent = the switch stays as it is, on by default in the example `dac_stage`; with it on, terH = 2 x tilesPerH and subH = 0.22 x terH follow the loaded tilesPerH; a manifest saved by S1, without `units`, loads as before); written only while the viewer is in mode 3 (the window list of rooms belongs to the example `dac_stage`, not to the manifest); anything out of range or of another type is rejected. `sliced` (optional boolean, PR F1'): "Time-sliced frame" (Shared passes, any mode); ON by default since PR G: written only when off (`false`), absent = on; anything that is not a boolean is rejected.

`curves` (optional, 9th field) is the preset of technique C (Tiles to Curves): "ordered" (the default), "balanced" or "natural"; "Save pack.json" writes it only when it is not the default, so a pack saved before technique C is unchanged. A pack may also declare `stageYaw` (see the Stage camera). The wall pass of C adds optional `wallPass` ("t3" default, "t2", "off") and the numbers `wallExtrude` (0.10-0.40, 0.25), `wallStrata` (2-4, 3), `wallColumn` (0.8-2, 1.2), `t2Spacing` (0.6-1.5, 0.9), `t2Rows` (5-10, 6), `t2Group` (0.6-2, 1.0), `t2Jitter` (0-0.6, 0.4); written only when they are not the default.

### Floors package (crystallizer 5, optional keys of a built-in pack; old packs are unaffected)
A pack may carry several stacked heightmaps of ONE landmark: `floors: [{ id, name, z, elevation[], markers? }]` (same `width` x `height` as the exterior; `elevation` 0 = void; floors are NOT zones), `shaft { c, r, top }`, `links [{ from, to, site { a, b }, width, depth, landing { x, y }, footprint { x, y }, foot, arrival }]` and `elevFrame [min, max]`, the package's GLOBAL height frame:
`quantize` uses it for the terrace bands even where a map has void (without it a map with void quantizes over its own land range), so every layer of the package has the same bands. `E.floorPack(pack, k)` gives the pack of one layer (k = 0 the exterior). A `viewer` block in a built-in pack is applied when the source is chosen (floors: `{ terraces: 5, minPlateau: 5 }`).
A DECLARED LINK (`links`, carried by the floor it starts from, `from`) is structure, not detected: `site` = two 4-neighbour tiles of the whole map (a = the low tile, b = the high one) where a forced site carves a ramp with the link's own `width` (1-5) and `depth` (1-4), even when stairW is 0; `landing` / `footprint` are inclusive tile rectangles `{ x: [x0, x1], y: [y0, y1] }`; the landing, the footprint and the ring foot tiles are excluded from the pre-smoothing and from the plateau cleanup. A pack without `links` takes the old code paths unchanged. `data/snake_mountain_floors.json`, `docs/crystallizers/05-floors/README.md`.

### Macroform package (crystallizer 6, optional keys of a built-in pack; old packs are unaffected)
A pack may carry ONE landmark as a VOLUME: several solid intervals per column instead of one height. `elevation` keeps the OUTER SURFACE (so every existing technique draws the exterior of the source exactly like the plain surface pack); the volume is extra keys:
```json
"volume": { "vScale": 2, "dz": 0.125, "nz": 79, "materials": ["air","rock","serpent","slab","ramp","ground"], "columns": [ [[z0, z1, mat], ...], ... ] },
"macro":  { "params": {...}, "floors": [{ "id": 1, "z": 1.69, "zTiles": 3.38, "tiles": [[x, y], ...] }], "ramp": { "width": 1.0, "path": [[x, y, z, t], ...], "tiles": [[x, y, z, t], ...] },
            "shaft": { "c": [20.5, 20.5], "r": 2.5 }, "head": { "x": 21, "y": 15 } }
```
- `columns` has `width x height` entries (row-major, index = y*width + x). Each lists the SOLID intervals of the column bottom up, `z0 < z1`, in ELEVATION units; `mat` indexes `materials` (0 = air is never stored). A column with several intervals has hollow space between them (a floor, a tube). `dz` is the voxel height in elevation units (a multiple of it is exact in binary for `vScale` 2); `nz` is the number of voxel layers the derivation used (air voxel count = nz x width x height - solid voxels).
- VERTICAL UNIT: `z_tiles = z x vScale`. The viewer's height unit is the elevation unit (the one terraces are quantized from); the volume view draws a voxel as a cube, one tile wide and `1 / vScale` elevation units high. Outside the shaft, the top of the highest interval of every column equals `elevation` (within one voxel).
- `macro.params` are the derivation constants (all PROVISIONAL: docs/crystallizers/06-macroform/README.md); `floors[].z` is the floor level in elevation units (`zTiles` in tiles) and `tiles` its walkable tiles (after the openings); `ramp.path` the smoothed serpent centreline sampled every 0.25 tile with the ramp surface `z` (elevation units) and the arc length `t`; `ramp.tiles` the tiles of the ramp lane with the surface under them; `head` the marker of the snake head (a landmark of its own, no geometry here).
- Nothing in the viewer reads these keys yet (PR B of the crystallizer). Built-in source id `snake_macroform` (`data/snake_mountain_macroform.json`, `tools/derive_snake_macroform.py`).

## 0.2 (channels as fields)
A pack is a small JSON manifest plus PNG images that are selected together in the viewer. Images are decoded
by our own decoder (`src/png.js`): raw samples, no colour management, no alpha premultiplication, 8 or 16 bit,
non-interlaced only. 1 pixel = 1 tile, native resolution (no resampling). All images of a pack share one size.

```json
{
  "format": "evodun-pack/0.2",
  "name": "my map",
  "flipY": true,
  "maxnode": 12,
  "roles": {
    "elevation": { "image": "height.png", "channel": "V" },
    "zone":      { "image": "zones.png",  "channel": "H" },
    "edge":      { "image": "BakedEdgemap.png", "channel": "H" }
  },
  "markers": []
}
```

- **Channels** of any image: `R G B A H S V`. Planes are 0..1; H, S, V come from `Color.RGBToHSV` (Unity) and
  `V = max(R,G,B)`. Grey images give R=G=B; palette images are expanded to RGBA.
- **flipY**: Unity writes Y up; flips every image of the pack equally.
- **Roles** (one channel each):
  - `elevation` (numeric): elevation in height units = channel x 1000 (baked convention: grey = height / 1000).
    Terraces and sub-terraces are always derived from it (micro steps are a different, reserved concept).
  - `zone`, `edge` (categorical): ids, 0 = outside.
    - Channel `H`: V = 0 is outside. With `maxnode`, `id = round(H * (maxnode + 1))` (ids 1..maxnode). Without
      it the hues present are clustered (gap > 4 degrees) and each pixel goes to the nearest centre (ids 1..K in
      hue order; these ids are cluster indices, not necessarily your own ids).
    - Unreliable hues are never hidden: no hue (grey), hue uncertainty above the tolerance
      (`60 degrees / chroma counts`, tolerance = min(1/4 of the id spacing, 5 degrees)), far from every id/centre, or
      the reserved ids 0 and maxnode+1. They are counted in a warning and drawn magenta.
      With `maxnode` they keep the id of the formula (only the reserved ids 0 / maxnode+1 become -1, since red is
      not a zone). In deduced mode they get id -1.
    - Any other channel: every distinct non-zero value is an id.
    - `edge` labels from hue: red = `barrier`, cyan = `pass`.
  - `path`, `vegetation`, `poi` (graded): any channel as a 0..1 mask.
  - `area`, `room`: reserved categorical roles. Accepted in a manifest and ignored.
- A zone is a biome/country meant as one incursion. It is NOT a terrace and gives no level.
- **slice** (optional): `{ "zones": [6], "rect": [x0, y0, x1, y1], "margin": 24 }`. The slice is the tiles of the listed
  zones (default in the viewer: the lowest id) intersected with `rect` (x1, y1 exclusive). Only the slice bounding box
  plus `margin` tiles of scenery is built. Pixels with id -1 take the majority id of their 8 neighbours for this
  purpose (they never open holes) but stay marked in the zones overlay. Outside the slice: drawn under a one-band veil,
  no stairs, not walkable. A yellow line follows the slice border at the height of each cap (also on the map edge).
- VOID: an elevation of 0 (or less) is NOT terrain (the black of a height image): it is not drawn, not walkable, belongs to no level, and the
  terraces are quantized over the LAND only (`elevRange` = lowest..highest land tile; void tiles take the nearest land value for the smoothing and
  the slopes). A baked 8-bit height that rounds to 0 would be read as void: keep real terrain >= 1 (the lowest in the user's skeleton map is 17).
- Terraces are quantized with the raw global elevation range of the whole map (`elevRange`), so they do not change
  with the slice or the window, and they ignore zones completely (a zone border is not a terrace edge).
- `maxnode` and `elevation` scale are optional; images alone (no manifest) work through the role selectors.

## Porting to Unity
`Color.RGBToHSV` is the same function, so the hue ids match. Import the PNGs as data: sRGB off, no compression,
Read/Write on. `Texture2D.LoadImage` converts to 8 bit; the baked images are 8 bit, so that is fine for them.
