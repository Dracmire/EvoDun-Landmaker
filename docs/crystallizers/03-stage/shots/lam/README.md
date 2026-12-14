# T-lambda sheets (checkbox "HD-2D projection", Stage 3, Cam 6)

Made by `node tools/ui/lam_sheets.js` + `python3 tools/ui/lam_sheets.py` (raw panel shots go to `tools/ui/out/lam/`, git-ignored). dac_stage, panel 1220 x 767, Box, tiles per H 2 (the example's), same room and same hero tile in the three panels
(the hero tile is the one Stage 5 leaves the hero on). `roomN_sheet.png` = 2D (Stage 3 Cam 5) | 2.5D (Stage 5 Cam 9, chain_27_20_17_6_5, no depth pass) | HD-2D prototype (Stage 3 Cam 6 + T-lambda).

`roomN_diff_boxOnOff.png`: Cam 6 with the box OFF vs ON (the box also moves the hero share 0.14 -> 0.097, so the whole image changes). `roomN_diff_projectionOnly.png`: the box OFF at the SAME share 0.097 vs ON (the projection alone). Yellow = any change, red = a change above 24 levels. Numbers in `diff_off_on.json`:

| room | role | lambda | clamped | box OFF vs ON: pixels that differ / by more than 24 | projection only: pixels that differ / by more than 24 | projection only, big diff by row thirds (top, mid, bottom, % of each third) |
|---|---|---|---|---|---|---|
| 17 | Hub | 0.81 | no | 78.11 % / 42.18 % | 35.23 % / 3.72 % | [4.7, 4.8, 1.7] |
| 20 | Hub | 0.81 | no | 84.01 % / 50.52 % | 48.31 % / 4.72 % | [4.6, 3.8, 5.7] |
| 27 | Hub | 0.81 | yes | 83.13 % / 57.41 % | 41.46 % / 4.04 % | [4.8, 3.8, 3.5] |
| 6 | Z | 0.76 | no | 86.5 % / 57.0 % | 42.42 % / 5.79 % | [5.3, 5.9, 6.1] |
| 5 | X | 0.79 | no | 87.73 % / 61.14 % | 38.14 % / 5.72 % | [6.6, 5.4, 5.2] |

Reading: with the same share the projection alone changes 35-48 % of the pixels slightly (every edge moves by a few px) and 3.7-5.8 % by more than 24 levels, spread over the whole panel: the side thirds of the panel change about twice as much as the middle third (measured in `diff_off_on.json`), the row thirds are about even.
 (The Cam 5 panel does not draw the hero; its centre is the same tile.)
