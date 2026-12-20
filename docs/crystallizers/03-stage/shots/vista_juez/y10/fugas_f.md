# Round 3 of PR #192: the measure of f (fraction of vertical convergence relative to the pinhole of the image's own fit)

f = tan(theta)/tan(phi) of `X.fugas = 1 + f`. Model m_i = f p_i (no intercept), f = sum(m p)/sum(p^2); 95 % CI = bootstrap over edges (5000 resamples). Measured only: no verdict, no tolerance.

| reading | n | f | 95 % CI | fugas = 1+f | sum p^2 (deg^2) | range of \|x\| | range of \|p\| (deg) | residual rms (deg) |
|---|---|---|---|---|---|---|---|---|
| judge, long edges (a) | 5 | 1.01 | 0.95 ... 1.04 | 2.01 | 103.8 | 0.11-0.67 | 1.00-6.35 | 0.19 |
| judge, regression segments (b) | 30 | 0.26 | -0.00 ... 0.59 | 1.26 | 781.6 | 0.07-0.98 | 0.65-9.18 | 3.40 |
| render, long edges (a) | 8 | 0.94 | 0.71 ... 1.07 | 1.94 | 285.1 | 0.21-0.96 | 2.00-9.07 | 2.18 |
| render, long edges (a), without x863 | 7 | 1.01 | 0.94 ... 1.10 | 2.01 | 276.6 | 0.21-0.96 | 2.00-9.07 | 0.55 |
| render, regression segments (b) | 23 | 0.92 | 0.76 ... 1.01 | 1.92 | 415.4 | 0.04-0.96 | 0.40-9.07 | 1.39 |
| render, regression segments (b), without x863 | 22 | 0.96 | 0.89 ... 1.02 | 1.96 | 406.9 | 0.04-0.96 | 0.40-9.07 | 0.66 |

The same with the exact pinhole prediction (y dependence kept) and with the length-weighted fit (secondary readings, informative):

| reading | f (exact y) | CI | f (length-weighted) | CI |
|---|---|---|---|---|
| judge (a) | 1.04 | 0.98 ... 1.11 | 1.01 | 0.96 ... 1.04 |
| judge (b) | 0.26 | 0.00 ... 0.61 | 0.34 | 0.05 ... 0.66 |
| render (a) | 0.96 | 0.74 ... 1.02 | 0.97 | 0.78 ... 1.07 |
| render (b) | 0.95 | 0.79 ... 1.01 | 0.95 | 0.79 ... 1.03 |

Edge by edge (long edges, reading (a)):

| image | x (frac. half-width) | x px | len px | m_i measured (deg) | p_i pinhole of the fit (deg) | m - p |
|---|---|---|---|---|---|---|
| judge | +0.106 | 730 | 131 | +0.94 | +1.00 | -0.06 |
| judge | +0.149 | 759 | 190 | +1.39 | +1.41 | -0.02 |
| judge | +0.487 | 982 | 65 | +4.74 | +4.60 | +0.14 |
| judge | +0.667 | 1100 | 60 | +5.99 | +6.28 | -0.29 |
| judge | +0.674 | 1105 | 103 | +6.63 | +6.35 | +0.28 |
| render | -0.272 | 481 | 151 | -2.54 | -2.58 | +0.04 |
| render | -0.211 | 521 | 148 | -1.76 | -2.00 | +0.24 |
| render | +0.307 | 863 | 66 | -3.16 | +2.91 | -6.07 |
| render | +0.575 | 1040 | 113 | +6.02 | +5.44 | +0.58 |
| render | +0.612 | 1064 | 115 | +6.35 | +5.79 | +0.56 |
| render | +0.755 | 1158 | 75 | +7.98 | +7.12 | +0.85 |
| render | +0.887 | 1245 | 71 | +7.66 | +8.35 | -0.70 |
| render | +0.965 | 1297 | 74 | +8.58 | +9.07 | -0.49 |

What the regression segments contain beyond the long edges, and the plain regression with an intercept on the same edges (informative):

| image | reading | segments | f (CI) | inside 1 deg of the pinhole | residual rms (deg) | left of centre | m = a + b x: a | b | at the right edge | at the left edge |
|---|---|---|---|---|---|---|---|---|---|---|
| judge | (b) minus the long edges | 25 | 0.15 (-0.12 ... 0.50) | 12 | 5.57 | 2 | 1.84 | -0.18 | 1.67 | 2.02 |
| judge | (a) long edges | 5 | - | - | - | 0 | -0.03 | 9.53 | 9.49 | -9.56 |
| render | (b) minus the long edges | 15 | 0.87 (0.66 ... 0.95) | 11 | 0.73 | 2 | -0.51 | 9.40 | 8.89 | -9.90 |
| render | (a) long edges | 8 | - | - | - | 2 | -0.79 | 9.79 | 9.01 | -10.58 |

Free 3-DOF fit (vp.fit_N2, free py), a separate reading, not mixed with the above:

| image | pitch | FOV | py (H) | E | lean at the frame edge (deg) | f vs its prediction, long edges (CI) | f vs its prediction, regression segments (CI) |
|---|---|---|---|---|---|---|---|
| judge | 26.16 | 22.34 | +0.249 | 0.6324 | 9.37 | 1.04 (0.98 ... 1.11) | 0.26 (0.00 ... 0.61) |
| render | 9.97 | 49.36 | -0.803 | 0.9580 | 9.40 | 0.96 (0.74 ... 1.02) | 0.95 (0.79 ... 1.01) |
