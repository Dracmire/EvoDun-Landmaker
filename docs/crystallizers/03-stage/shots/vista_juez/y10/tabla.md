**Closure of the loop** (the re-read of the final render against what was asked; tolerances PROV in `tools/vista/tolerancia.json`)

| number | asked (the shot) | initial render | final render | error | tolerance | inside | method |
|---|---|---|---|---|---|---|---|
| pitch (deg) | 23.2265 | 24.8363 | 23.2459 | +0.0194 | 0.5 | + | centred pinhole N2c, vp.score maximised; band = p05-p95 of 120 bootstrap refits |
| convergence: vertical FOV (deg) | 24.3320 | 29.8118 | 24.3894 | +0.0573 | 0.5 | + | same fit (pitch and FOV are one coupled pair) |
| depth stretch | 1.1001 | 0.9968 | 1.1009 | +0.0008 | 0.01 | + | ellipse of a floor circle against the camera prediction; band = the bootstrap cameras on the same ellipse |
| hero size (hero height / frame height) | 0.1068 | 0.0973 | 0.1068 | +0.0000 | 0.005 | + | box of the hero (judge: drawn by hand; render: bbox of the sprite pixels); band = box edges +-1 px |
| hero on screen: feet x (frame) | 0.4841 | 0.5000 | 0.4841 | +0.0000 | 0.005 | + | bottom-centre of the same box; band +-1 px |
| hero on screen: feet y (frame) | 0.6351 | 0.5446 | 0.6351 | +0.0000 | 0.005 | + | bottom of the same box; band +-1 px |

**Fidelity** (the render against the judge; the judge band is p05-p95 of 120 bootstrap refits)

| number | judge (value, p05-p95) | render (value, p05-p95) | difference | rule | inside |
|---|---|---|---|---|---|
| pitch (deg) | 23.2265 (21.5216 - 23.8489) | 23.2459 (23.0675 - 23.7491) | +0.0194 | inside the judge band | + |
| convergence: vertical FOV (deg) | 24.3320 (22.3810 - 25.0184) | 24.3894 (24.1285 - 24.9912) | +0.0573 | inside the judge band | + |
| depth stretch | 1.1001 (1.0732 - 1.1828) | 1.1009 (1.0794 - 1.1091) | +0.0008 | inside the judge band | + |
| hero size (hero height / frame height) | 0.1068 (0.1041 - 0.1095) | 0.1068 (0.1041 - 0.1095) | +0.0000 | |diff| <= 0.02 | + |
| hero on screen: feet x (frame) | 0.4841 (0.4833 - 0.4848) | 0.4841 (0.4833 - 0.4848) | +0.0000 | |diff| <= 0.02 | + |
| hero on screen: feet y (frame) | 0.6351 (0.6338 - 0.6365) | 0.6351 (0.6338 - 0.6365) | +0.0000 | |diff| <= 0.02 | + |
| tilt of the verticals (deg at the frame edge, + = converge downward) | 0.16 (CI -2.22 - 6.90, n 30; derived from pitch and FOV 9.37) | 9.44 (CI 8.70 - 10.37, n 23; derived 9.40) | +9.28 | render's measure inside the judge's 95 % interval | **OUT** |
