# Mocks

Small, self-contained pages to judge one idea by eye, outside the viewer. Nothing here touches `src/`,
`data/` or the frozen 5F maquette.

| Folder | What it shows | Status |
|---|---|---|
| [`mock_3juegos/`](mock_3juegos/) | One scene seen with the camera of each game: OT2, DQ3, Live A Live | built 2026-12-29, waiting for [U]'s judgement |

## Reference notes (Spanish)

| File | Read it when you need |
|---|---|
| [`conversion.md`](conversion.md) | the formulas: screen <-> cartesian, vanishing points, what is and is not a camera |
| [`valores.md`](valores.md) | the values of each camera, which are read and which are assumed |
| [`juegos.md`](juegos.md) | what differs between the games besides the camera, what is untested, next steps |

## mock_3juegos

Open `mock_3juegos/index.html` with a double click (no dependencies; it loads `camara.js` from the same folder).

- Tabs OT2, DQ3, Live A Live; the LaL tab has a button for its second camera (the cook scene).
- Vanishing point buttons 0 to 3 in halves. 2 is each game's own camera (depth and vertical).
- Sliders for the three vanishing points and the aperture, the view, cube A and the turn of cube B.
- Drag to move the view; click the floor to read its cartesian position (also marked in the plan).
- View and cube A are shared by the three tabs, so switching tabs compares cameras on the same scene.
  Cube B's turn is per tab (DQ3 starts at 24°).

`camara.js` is kept apart from the scene so it can be applied to the 5F maquette later.
The page draws with a depth buffer of its own; every vertex goes through `camara().fwd`.

Test: `node test_camara.js` (control table within 0.05 px, round trip below 1e-6 units).
Shots: `mock_3juegos/shots/`.
