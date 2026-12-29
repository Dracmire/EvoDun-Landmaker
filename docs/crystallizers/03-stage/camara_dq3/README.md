# Hero reading in the 4F frames: NOT VALID, not used

`lectura_heroe.json` and `tools/dq3/leer_heroe.py` are the first attempt to read the hero sprite (`s`, `v0`) in the 4F frames of the remake. They are kept as a record, with two known faults (both pointed out by [R], 2026-12-29):

1. the reader does not isolate the hero: in 6 of 7 frames it returns almost the whole manual box (88 to 97 % of its height), so the neighbours and shadows inside the box are taken as part of the hero, and `s` varies from 44.9 to 81.4 px between frames;
2. the 555 px frames were scaled as if they were the whole frame; they are a crop of the 694 x 391 frame (see `C.refPlace` in `src/s3/camara_v2.js`).

Its H and D must not be used. The DQ3 camera of the viewer uses the PROVISIONAL values s = 48 px and v0 = 270, a placeholder chosen by [R] and accepted by [U] (not values of [U], not measured) (`data/camara_v2.json`, key `dq3`); the reading of `s` is a separate task.
