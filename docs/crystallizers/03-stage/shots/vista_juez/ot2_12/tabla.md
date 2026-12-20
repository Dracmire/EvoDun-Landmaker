# Second judge: Octopath Traveler 2 nº 12 (`oct2_12_venetian_plaza_stairs_to_water.png`, 1327 x 640; the estimator reads the frame cropped by its white border: 1322 x 634)

Hero = the **centre** character (box centre nearest to the frame centre). Sharp band (tilt-shift, measured: `tools/vista/juez.py` `sharp_band`): rows 26 - 586 of the image; the segments of the blurred rows and of the other two characters are not used. Marks against `tools/vista/tolerancia.json` AS IT IS (PROV, [U]'s): no tolerance was added or moved.

**The frame, measured before the fit** (the two conditions of the choice): depth segments 38 of 658 (lateral 488, depth 38, vertical 132), 5 distinct depth directions with >= 3 segments; 35 long (>= 0.08 H) near-vertical edges, all with y in 67 - 414 px, inside the sharp band (crop rows 20 - 580); x from 17 to 1317 of 1322.

**Closure of the loop** (the re-read of the final render against what was asked = the six numbers of the shot). The three hero rows are an INPUT DATUM (hand boxes), not fidelity.

| number | asked (the shot) | initial render | final render | error | tolerance | inside | method |
|---|---|---|---|---|---|---|---|
| pitch (deg) | 15.0030 | 24.8379 | 15.0045 | +0.0014 | 0.5 | + | centred pinhole N2c, vp.score maximised; band = p05-p95 of 120 bootstrap refits |
| convergence: vertical FOV (deg) | 18.7682 | 29.7207 | 18.7576 | -0.0106 | 0.5 | + | same fit (pitch and FOV are one coupled pair) |
| depth stretch | 1.1432 | 0.9908 | 1.1442 | +0.0010 | 0.01 | + | ellipse of a floor circle against the camera prediction; band = the bootstrap cameras on the same ellipse |
| hero size (hero height / frame height) (input datum, hand box: not fidelity) | 0.1088 | 0.0994 | 0.1088 | +0.0000 | 0.005 | + | box of the hero (judge: drawn by hand; render: bbox of the sprite pixels); band = box edges +-1 px |
| hero on screen: feet x (frame) (input datum, hand box: not fidelity) | 0.4992 | 0.5000 | 0.4992 | +0.0000 | 0.005 | + | bottom-centre of the same box; band +-1 px |
| hero on screen: feet y (frame) (input datum, hand box: not fidelity) | 0.4811 | 0.5457 | 0.4811 | +0.0000 | 0.005 | + | bottom of the same box; band +-1 px |

**Fidelity** (render against the judge; the judge band is p05-p95 of 120 bootstrap refits)

| number | judge (value, p05-p95) | render (value, p05-p95) | difference | rule | inside |
|---|---|---|---|---|---|
| pitch (deg) | 15.0030 (14.7726 - 15.2041) | 15.0045 (14.7759 - 15.1999) | +0.0014 | inside the judge band | + |
| convergence: vertical FOV (deg) | 18.7682 (18.4345 - 19.0255) | 18.7576 (18.4645 - 19.0165) | -0.0106 | inside the judge band | + |
| depth stretch | 1.1432 (1.1283 - 1.1607) | 1.1442 (1.1299 - 1.1615) | +0.0010 | inside the judge band | + |
| verticals (a): derived lean at the frame edge (deg, + = converge downward) | 5.28 | 5.27 | -0.00 | abs diff <= 1 deg | + |
| verticals (b): long edges (>= 0.08 H), residual to the pinhole of the image | n 35, mean -0.05, rms 0.53, max 2.58, 33 of 35 inside 1 deg | n 21, mean -0.17, rms 0.74, max 3.19, 20 of 21 inside 1 deg | | two readings: (1) MEDIAN: median abs residual of the render <= 1 deg; (2) STRICT: every long edge <= 1 deg | (1) median: +; (2) strict: **OUT** |

*Informative, not marked* (regression of the lean on x): judge 5.21 deg (CI 4.95 .. 5.57, n 105, 73 left of the centre); render 5.42 (CI 5.15 .. 5.97, n 39, 9 left). The judge's derived lean is 5.28.

**Depth stretch, read with care.** The only floor "circle" the estimator finds in this frame is the half-round stoop in front of the door of the centre building (ellipse centre (623, 282), axis ratio b/a = 0.276; the rule of the estimator accepts 0.27 - 0.88). The plaza has no full floor circle. The stretch of the table is that one candidate against the fitted camera; the candidates the estimator ranked are in `shot.json` (`stretch_candidates`): (625, 282) a 33 b/a 0.25 rank 0.70; (877, 526) a 33 b/a 0.35 rank 0.57; (406, 396) a 54 b/a 0.25 rank 0.46; (816, 110) a 38 b/a 0.25 rank 0.00 [rejected by the rules]. The estimator's band covers the camera uncertainty on this one ellipse, not the choice of candidate.
