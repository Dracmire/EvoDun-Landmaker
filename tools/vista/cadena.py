#!/usr/bin/env python3
"""STAGE 3 · VISTA DEL JUEZ, second judge: is a long near-vertical edge ONE straight contour, or a CHAIN of collinear fragments on a STEPPED contour (the case of x863 of PR #192: four world-vertical faces of a stair's stepped side wall, whose
boundary steps outward at each tread; the detector read it as one long segment leaning -3.2 deg where the pinhole says +2.9)? IMAGE-ONLY: a third-party frame has no scene to ask.

For an edge row of `estimar.lean_segments` (centre, length, lean) the signed horizontal gradient (the image blurred at sigma 1, Sobel x) is read along the segment, one sample per pixel of length. The POLARITY of the edge is the sign of the median gradient on the line; at each
sample the contour position is the peak of the polarity-signed gradient within +-WIN px of the line (parabolic sub-pixel): a window this narrow, with the polarity fixed, does not hop onto the neighbouring contour (the first version, an unsigned +-4 px window,
did: it flagged 3 of the 7 other long edges of PR #192's render and missed x863). The edge is cut in K pieces of equal length; each piece gets its own straight line; the JUMP is the offset between the end of one piece's line and the start of the next. Reported per edge:
`rms1` (px, one line for the whole edge), `rmsK` (px, one line per piece), `max_jump` (px), `support` (share of samples whose peak is >= SUP x the median peak). `chain` = max_jump >= JUMP: the contour is made of pieces that do not meet.
The numbers are MEASURED and printed; `chain` is a REPORTING flag of this tool (a diagnostic, not a tolerance of the viewer): nothing is excluded from any figure because of it. JUMP = 1 px is one pixel of the estimator's crop.
CHECKED on PR #192's own x863 and on every other long edge of that render and of the Y10 judge (tools/vista/test_juez2.py J7): x863 max_jump 1.12 px (the only flag), the 7 others of the render 0.05-0.42 (the Y10 judge edges, 0.11-0.63, are checked in the measure, not in a test).
"""
import numpy as np, cv2
WIN, SUP, K, JUMP = 2, 0.4, 4, 1.0
HOOKS = {}   # test-only mutations (tools/vista/test_juez2.py): 'unsigned' (the unsigned +-4 px window of the first version), 'one_piece' (K = 1: no jumps can exist), 'jump_big' (JUMP = 3 px)


def gradient_x(gray):
    return cv2.Sobel(cv2.GaussianBlur(gray.astype(np.float32), (0, 0), 1.0), cv2.CV_32F, 1, 0, ksize=3)


def analyse(gs, row):
    """gs = gradient_x of the estimator's crop (same coordinates as the row)."""
    h, t = row['len_px'] / 2, np.tan(np.radians(row['lean_deg'])); n = max(int(round(row['len_px'])), 8); H, W = gs.shape
    ys = np.linspace(row['y_px'] - h, row['y_px'] + h, n); xs = row['x_px'] + (row['y_px'] - ys) * t         # top end x + h t, bottom x - h t (the convention of estimar.lean_segments)
    win = 4 if HOOKS.get('unsigned') else WIN
    line = [gs[int(round(y)), int(round(x)) - 1:int(round(x)) + 2].mean() if 0 <= int(round(y)) < H and 1 <= int(round(x)) < W - 1 else 0.0 for x, y in zip(xs, ys)]
    s = (np.sign(np.median(line)) or 1.0) if not HOOKS.get('unsigned') else 0.0
    pos = np.full(n, np.nan); st = np.zeros(n)
    for i, (x, y) in enumerate(zip(xs, ys)):
        yi = int(round(y)); lo, hi = int(np.floor(x)) - win, int(np.ceil(x)) + win + 1
        if not (0 <= yi < H and lo >= 0 and hi <= W): continue
        p = (s * gs[yi, lo:hi]) if s else np.abs(gs[yi, lo:hi]); k = int(np.argmax(p)); st[i] = p[k]
        if 0 < k < len(p) - 1:                                          # parabolic refinement of the peak position
            a, b, c = p[k - 1], p[k], p[k + 1]; d = a - 2 * b + c; k = k + (0.5 * (a - c) / d if d != 0 else 0)
        pos[i] = lo + k - x                                             # offset of the contour from the straight line (px)
    ok = np.isfinite(pos) & (st >= SUP * np.median(st[st > 0])) if (st > 0).any() else np.zeros(n, bool)
    if ok.sum() < 8: return dict(n=n, support=float(ok.mean()), rms1=None, rmsK=None, max_jump=None, chain=False, note='too little support')
    t_ = np.arange(n); c1 = np.polyfit(t_[ok], pos[ok], 1); rms1 = float(np.sqrt(np.mean((pos[ok] - np.polyval(c1, t_[ok])) ** 2)))
    k_ = 1 if HOOKS.get('one_piece') else K; res, ends = 0.0, []
    for k in range(k_):
        m = ok & (t_ >= k * n // k_) & (t_ < (k + 1) * n // k_)
        if m.sum() < 4: continue
        c = np.polyfit(t_[m], pos[m], 1); res += float(np.sum((pos[m] - np.polyval(c, t_[m])) ** 2)); ends.append((np.polyval(c, k * n // k_), np.polyval(c, (k + 1) * n // k_ - 1)))
    jumps = [abs(ends[i + 1][0] - ends[i][1]) for i in range(len(ends) - 1)]; mj = float(max(jumps)) if jumps else 0.0
    return dict(n=n, support=float(ok.mean()), rms1=rms1, rmsK=float(np.sqrt(res / ok.sum())), max_jump=mj, chain=bool(mj >= (3.0 if HOOKS.get('jump_big') else JUMP)))
