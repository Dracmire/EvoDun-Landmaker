# T139 · Cam 6 over X4 of the frozen vessel (comparison test)

A comparison test, not a construction: the repo's Cam 6 (`E.makeCam`, `makePersp`; FOV 30, pitch 25, yaw 0) placed over room X4 of the frozen 5F vessel, to be looked at beside the judge's X4 shot.
The vessel is drawn as is (heights of the maqueta: wall 5.81, rail 3.0, pillar 7.77, H = 4 cells; camera-side walls complete). Flat colour per class, no shadow, fog, depth or paint.

- Script: `tools/t139_x4_cam6.js` (z-buffer rasteriser over `cam.p` / `cam.depth`; no painter order). Run: `NODE_PATH=$(npm root -g) node tools/t139_x4_cam6.js`.
- Room X4: label 4 of `lab = where(pa_v2 >= 0, pa_v2, own)`: 1046 cells, all walkable. Hero tile (col, row) = (89, 92), floor height 6.0, nearest walkable cell to the centroid (88.57, 91.94).
- Hero: rectangle 1 H x 0.4 H (4 x 1.6 cells), vertical, facing the camera, at the tile centre. Hero = 0.10 of the frame height in every frame (the scale is solved per frame).
- Colours: floor tan, stair orange (none visible), wall (and `cara`) slate, pillar red, rail blue, hero green, void dark. One colour per class, tops and sides alike.
- Frames (1323 x 746): `frame_A.png` feet at 0.61 of the height; `frame_B.png` 0.55; `frame_C.png` 0.70; `frame_D.png` as A with the ground depth stretched x1.5 about the hero's feet (ground y' = y_feet + 1.5 (y - y_feet), heights unchanged; the camera of A).
- Sheets: `sheet_A.png` (frame A alone), `sheet_grid.png` (2 x 2: A top-left, B top-right, C bottom-left, D bottom-right). The sheet with the judge's shot is third-party material and is NOT in the repo (`tools/ui/out/t139/`, git-ignored).
- `medidas.json`: hero tile, per-frame table (% of frame per class, X4 floor visible, floor in front of / behind the hero along its pixel column, what crosses in front of the hero), the camera solve, the 5-point check of `cam.p` against the closed formula of `makePersp` (worst 0 px) and a check of the id buffer against `cam.unp` (every sampled floor pixel falls inside its own tile).
- Polygons behind the camera (z < 0.05 D, all of the map south of the camera) are skipped: none of them has a vertex in the frame (`straddling_with_a_valid_vertex_in_frame` = 0).
- Definitions of the measurements: "visible share" of an X4 tile = its front-most top pixels / its own coverage in the frame; "H in front / behind" = ground depth (rows) from the hero's feet to the farthest / nearest visible floor tile in the hero's pixel column, in H = 4 cells (the `_x4_only` figures count only X4 tiles); "crossing in front" = wall, pillar and rail pixels nearer than the depth of the hero's feet.
- The judge's pitch (about 27 deg) is not reproduced: the frame is 25. Nothing was measured on the judge's image (the hero 0.10 and feet 0.55-0.70 come from [R]).
