**Closure of the loop** (the re-read of the final render against what was asked; tolerances PROV in `tools/vista/tolerancia.json`). The three hero rows are an INPUT DATUM (hand box), not fidelity: the loop puts the sprite in the judge's hand-drawn box.

| number | asked (the shot) | initial render | final render | error | tolerance | inside | method |
|---|---|---|---|---|---|---|---|
| pitch (deg) | 23.2265 | 24.8363 | 23.2459 | +0.0194 | 0.5 | + | centred pinhole N2c, vp.score maximised; band = p05-p95 of 120 bootstrap refits |
| convergence: vertical FOV (deg) | 24.3320 | 29.8118 | 24.3894 | +0.0573 | 0.5 | + | same fit (pitch and FOV are one coupled pair) |
| depth stretch | 1.1001 | 0.9968 | 1.1009 | +0.0008 | 0.01 | + | ellipse of a floor circle against the camera prediction; band = the bootstrap cameras on the same ellipse |
| hero size (hero height / frame height) (input datum, hand box: not fidelity) | 0.1068 | 0.0973 | 0.1068 | +0.0000 | 0.005 | + | box of the hero (judge: drawn by hand; render: bbox of the sprite pixels); band = box edges +-1 px |
| hero on screen: feet x (frame) (input datum, hand box: not fidelity) | 0.4841 | 0.5000 | 0.4841 | +0.0000 | 0.005 | + | bottom-centre of the same box; band +-1 px |
| hero on screen: feet y (frame) (input datum, hand box: not fidelity) | 0.6351 | 0.5446 | 0.6351 | +0.0000 | 0.005 | + | bottom of the same box; band +-1 px |

**Fidelity** (the render against the judge; the judge band is p05-p95 of 120 bootstrap refits)

| number | judge (value, p05-p95) | render (value, p05-p95) | difference | rule | inside |
|---|---|---|---|---|---|
| pitch (deg) | 23.2265 (21.5216 - 23.8489) | 23.2459 (23.0675 - 23.7491) | +0.0194 | inside the judge band | + |
| convergence: vertical FOV (deg) | 24.3320 (22.3810 - 25.0184) | 24.3894 (24.1285 - 24.9912) | +0.0573 | inside the judge band | + |
| depth stretch | 1.1001 (1.0732 - 1.1828) | 1.1009 (1.0794 - 1.1091) | +0.0008 | inside the judge band | + |
| verticals (a): derived lean at the frame edge (deg, + = converge downward) | 9.37 | 9.40 | +0.03 | abs diff <= 1 deg | + |
| verticals (b): long edges (>= 0.08 H), residual to the pinhole of the image | n 5, mean +0.01, rms 0.19, max 0.29, 5 of 5 inside 1 deg | n 8, mean -0.62, rms 2.21, max 6.07, 7 of 8 inside 1 deg (without the 1 robust outlier(s): n 7, mean +0.16, rms 0.56, max 0.85, 7 of 7 inside 1 deg) | | two readings: (1) MEDIAN, PROV, chosen after seeing the result: median abs residual of the render <= 1 deg; (2) STRICT: every long edge <= 1 deg | (1) median: +; (2) strict: **OUT** (x863 outside) |

Long edges of the render (x, y px of the frame; measured lean, pinhole prediction, residual, deg): x481 y114 -2.54 / -2.58 = +0.04; x521 y113 -1.76 / -2.00 = +0.24; x1064 y681 +6.35 / +5.79 = +0.56; x1040 y641 +6.02 / +5.44 = +0.58; x1158 y701 +7.98 / +7.12 = +0.85; x1297 y66 +8.58 / +9.07 = -0.49; x1245 y66 +7.66 / +8.35 = -0.70; x863 y139 -3.16 / +2.91 = -6.07 (OUTLIER)
Long edges of the judge: x759 y149 +1.39 / +1.41 = -0.02; x730 y141 +0.94 / +1.00 = -0.06; x1105 y298 +6.63 / +6.35 = +0.28; x982 y33 +4.74 / +4.60 = +0.14; x1100 y276 +5.99 / +6.28 = -0.29
Strict reading (every long edge inside the tolerance, nothing excluded): judge yes, render no. The median reading is PROV and was chosen by CC AFTER seeing this result; it is to be withdrawn if x863 turns out to be a railing post (a line along the slope, not a vertical of the world): the rule would then be "world verticals only".

*Informative, not marked* (regression of the lean on x, `vertical_lean`): judge 0.16 deg (CI -2.22 .. 6.90, n 30, 2 left of the centre); render 9.44 (CI 8.70 .. 10.37, n 23, 4 left). Judge by minimum length: min 0.045: 0.16 (CI -2.22..6.90, n 30), min 0.060: 1.94 (CI -1.76..9.27, n 16), min 0.080: None. V2: the judge's own derived lean (9.37) lies outside the judge's own CI (-2.22 .. 6.90): 'the render inside the judge's CI' cannot be passed by a perfect replica; the regression is dominated by the short stone-joint edges (judge: 2 of its 30 segments left of the centre)
