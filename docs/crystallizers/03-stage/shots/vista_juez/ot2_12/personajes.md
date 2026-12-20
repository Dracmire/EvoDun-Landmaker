# The six numbers of OT2 nº 12 with each of the three characters as the hero

Boxes: the only manual datum (`tools/vista/tomas/juez_OT2_12.json`; each edge good to about +-2 px, the table prints the +-1 px of a box). The hero of the loop is **centre** (the box centre nearest to the frame centre). The three characters are masked out of the segments in every read, so pitch, FOV and the derived lean do not depend on which is the hero (the table shows it); the three hero rows do, by construction. **The depth stretch does depend on it**: the only usable ellipse is the door stoop beside the centre character, and the padded mask of the centre character (when it is not the hero) covers it, so the estimator falls back to the next candidate (the cobbles at the bottom right, axis ratio 0.36), whose stretch is 1.000. The stretch of this frame is therefore conditional on the mask, not a robust number.

| number | left | centre | right | our render (fitted to the centre) |
|---|---|---|---|---|
| pitch (deg) | 15.0030 (14.7726 - 15.2041) | 15.0030 (14.7726 - 15.2041) | 15.0030 (14.7726 - 15.2041) | 15.0045 |
| convergence: vertical FOV (deg) | 18.7682 (18.4345 - 19.0255) | 18.7682 (18.4345 - 19.0255) | 18.7682 (18.4345 - 19.0255) | 18.7576 |
| depth stretch | 0.9999 (0.9860 - 1.0156) | 1.1432 (1.1283 - 1.1607) | 0.9999 (0.9860 - 1.0156) | 1.1442 |
| hero size (hero height / frame height) | 0.1136 (0.1104 - 0.1167) | 0.1088 (0.1057 - 0.1120) | 0.0852 (0.0820 - 0.0883) | 0.1088 |
| hero on screen: feet x (frame) | 0.3502 (0.3495 - 0.3510) | 0.4992 (0.4985 - 0.5000) | 0.5340 (0.5333 - 0.5348) | 0.4992 |
| hero on screen: feet y (frame) | 0.4984 (0.4968 - 0.5000) | 0.4811 (0.4795 - 0.4826) | 0.4669 (0.4653 - 0.4685) | 0.4811 |

| | left | centre | right |
|---|---|---|---|
| box (x0, y0, x1, y1 px) | [452, 250, 484, 322] | [649, 242, 681, 311] | [697, 248, 725, 302] |
| box height px | 72 | 69 | 54 |
| derived lean at the frame edge (deg) | 5.277 | 5.277 | 5.277 |
