#!/usr/bin/env python3
"""STAGE 3 · VISTA DEL JUEZ, second judge (go "Segundo juez (OT2 nº 12)", [R] 2026-12-20): the estimator of PR #192 (tools/vista/estimar.py) PARAMETRISED BY JUDGE. A `toma` JSON (tools/vista/tomas/*.json) says where the image is, its hero box(es) and,
for a tilt-shift frame, nothing else by hand: the SHARP BAND is measured here (`sharp_band`) and the segments of the blurred rows and of the other characters of the party are masked out (`masks`). `read` is then the same `estimar.estimate` call as for Y10.
Y10's toma has none of these fields: `read` on it is the PR #192 call (no extra masks, no band).
No tolerance is chosen: the band rule below is a parameter of the MEASUREMENT (which rows of the frame are sharp enough to carry lines), not a threshold of fidelity.
  python3 tools/vista/juez.py tools/vista/tomas/juez_OT2_12.json [--boot 120] [--out file.json] [--overlay file.png]"""
import os, sys, json, argparse
import numpy as np, cv2
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..')); sys.path.insert(0, HERE)
import estimar as E
HOOKS = {}     # test-only mutations (tools/vista/test_juez2.py): 'no_band', 'no_party_masks', 'band_inverted', 'hero_leftmost'
BAND_REL = 0.75   # the band keeps the rows whose sharpness ratio is >= BAND_REL x the median of the profile (a parameter of the measurement)
STEP = 20


def load_toma(path):
    t = json.load(open(path)); t['_path'] = path; return t


def load_image(toma):
    p = toma.get('image'); p = p if p and os.path.isabs(p) else (os.path.join(ROOT, p) if p else None)
    return cv2.imread(p, cv2.IMREAD_UNCHANGED)


def sharpness_profile(gray, step=STEP):
    """Per band of `step` rows over the whole width: the p90 of |grad| of the image blurred at sigma 0.7 over the p90 at sigma 3 (the content-independent part of 'how sharp': a blurred row has no fine gradient left relative to its coarse one).
    Returns (y0 of each band, ratio)."""
    g = gray.astype(np.float32)
    gm = lambda s: np.hypot(*[cv2.Sobel(cv2.GaussianBlur(g, (0, 0), s), cv2.CV_32F, *d, ksize=3) for d in ((1, 0), (0, 1))])
    g1, g3 = gm(0.7), gm(3.0); H = g.shape[0]; ys = list(range(0, H, step)); r = []
    for y0 in ys:
        s = slice(y0, min(H, y0 + step)); r.append(float(np.percentile(g1[s], 90) / max(np.percentile(g3[s], 90), 1e-3)))
    return np.array(ys), np.array(r)


def sharp_band(img, rel=BAND_REL):
    """(y0, y1) in px of the ORIGINAL image: the first and last band of the profile whose ratio is >= rel x the median, continuous with the largest sharp run. Also returns the profile for the sheet."""
    crop, (ox, oy) = E.autocrop(img[:, :, :3]); gray = cv2.cvtColor(crop, cv2.COLOR_BGR2GRAY)
    ys, r = sharpness_profile(gray); ok = r >= rel * np.median(r)
    best, cur, start = (0, 0), 0, None                                  # the longest run of sharp bands
    for i, v in enumerate(list(ok) + [False]):
        if v and start is None: start = i
        if not v and start is not None:
            if i - start > best[1] - best[0]: best = (start, i)
            start = None
    y0 = int(ys[best[0]]); y1 = int(min(gray.shape[0], ys[best[1] - 1] + STEP))
    if HOOKS.get('band_inverted'): y0, y1 = y1, gray.shape[0]           # MUTATION: the blurred rows kept
    return (y0 + oy, y1 + oy), dict(ys=(ys + oy).tolist(), ratio=r.tolist(), median=float(np.median(r)), rel=rel, crop_origin=[ox, oy], frame=[crop.shape[1], crop.shape[0]])


def masks(toma, img, band):
    """The extra polygons (px of the original image): the blurred rows (two rectangles over the whole width) and the party boxes other than the hero's own (the hero's is masked by estimate itself)."""
    H, W = img.shape[:2]; m = []
    if band is not None:
        if band[0] > 0: m.append([(0, 0), (W, 0), (W, band[0]), (0, band[0])])
        if band[1] < H: m.append([(0, band[1]), (W, band[1]), (W, H), (0, H)])
    if toma.get('party_boxes_px') and not HOOKS.get('no_party_masks'):
        for k, b in toma['party_boxes_px'].items():
            if list(b) == list(toma['hero_box_px']): continue
            pad = 0.6 * (b[2] - b[0]); m.append([(b[0] - pad, b[1] - pad), (b[2] + pad, b[1] - pad), (b[2] + pad, b[3] + pad), (b[0] - pad, b[3] + pad)])
    return m


def hero_of(toma):
    """The hero box: the toma's `hero_box_px`; with `party_boxes_px` the character whose box centre is nearest to the frame centre (declared rule), which must be the one the toma names."""
    pb = toma.get('party_boxes_px')
    if not pb: return toma['hero_box_px'], None
    W, H = toma['frame_px']; cx = W / 2
    names = sorted(pb, key=lambda k: abs((pb[k][0] + pb[k][2]) / 2 - cx), reverse=bool(HOOKS.get('hero_leftmost')))
    if HOOKS.get('hero_leftmost'): names = sorted(pb, key=lambda k: pb[k][0])
    return pb[names[0]], names[0]


def read(img, toma, boot=40, hero=None, with_band=True, overlay=None, seed=0, stretch=True, ell_hint=None, ell_pin=None):
    """The estimator on a frame of this judge. `hero` overrides the box (the table of the three characters)."""
    hb = list(hero if hero is not None else hero_of(toma)[0])
    if toma.get('party_boxes_px') is None: return E.estimate(img, hb, boot=boot, overlay=overlay, seed=seed, stretch=stretch, ell_hint=ell_hint, ell_pin=ell_pin)
    band = None
    if with_band and not HOOKS.get('no_band'): band = toma.get('_band') or sharp_band(img)[0]
    pb = dict(toma); pb['hero_box_px'] = hb
    return E.estimate(img, hb, boot=boot, overlay=overlay, seed=seed, stretch=stretch, ell_hint=ell_hint, masks_px=masks(pb, img, band), rows_px=band, ell_pin=ell_pin)


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('toma'); ap.add_argument('--boot', type=int, default=40); ap.add_argument('--out'); ap.add_argument('--overlay'); a = ap.parse_args()
    t = load_toma(a.toma); img = load_image(t); r = read(img, t, a.boot, overlay=a.overlay)
    r['sharp_band_px'] = list(sharp_band(img)[0]) if t.get('party_boxes_px') else None
    s = json.dumps(r, indent=1)
    if a.out: open(a.out, 'w').write(s)
    else: print(s)


if __name__ == '__main__':
    main()
