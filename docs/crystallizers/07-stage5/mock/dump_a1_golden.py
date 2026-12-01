#!/usr/bin/env python3
"""Golden of the DEPTH PASS A1 of the mock (a1real.py: Room / warp / far_fill / fx), for the port in src/s5/depth.js (V3).

It changes neither gen25d_a1.py nor a1real.py (records). Per room it (1) runs gen25d_a1.py from its source with the two inputs pointed at this folder (dac.json, route.json) and the output
at a scratch folder, which writes the A1 INPUT (A1in_room<id>.npz: rgb, Z profile, ids, hero, ...), (2) loads it with a1real.Room and runs the effect for the four poses of a1_run.py with its
KW, (3) writes a compact JSON: the input statistics (what the JS builder of the input must reproduce), the keys / Kc / zlo / zhi, and per pose the frame size, the sums, the means over an 8 x 8
grid of blocks and 32 sampled pixels of (a) the warp + crack fill without the effects (`nofx`) and (b) the whole effect. The JS test (tools/test_scene25d_depth.js) must reproduce all of it
within the tolerances it prints. With --frames <dir> it also writes the full frames as .npy (for a pixel diff while developing; never committed).

    PS=2 python3 dump_a1_golden.py <room> [<outDir>] [--frames <dir>]        (numpy + scipy + opencv + scikit-learn + Pillow, as the mock)
"""
import json, os, sys, math

HERE = os.path.dirname(os.path.abspath(__file__))
args = [a for a in sys.argv[1:] if not a.startswith('--')]
room = int(args[0]) if args else 17
out = args[1] if len(args) > 1 else os.path.join(HERE, 'golden')
frames_dir = sys.argv[sys.argv.index('--frames') + 1] if '--frames' in sys.argv else None
os.makedirs(out, exist_ok=True)
ps = os.environ.get('PS', '2')
scratch = os.path.join('/tmp', 's5_a1_golden_scratch', f'r{room}')
os.makedirs(scratch, exist_ok=True)

import numpy as np

# (1) the A1 input, made by the mock itself from the DAC dump of this folder
src = open(os.path.join(HERE, 'gen25d_a1.py')).read().replace('/tmp/mock25d', HERE)
sys.argv = ['gen25d_a1.py', str(room)]
os.environ['OUTD'] = scratch; os.environ['PS'] = ps
_stdout = sys.stdout
sys.stdout = open(os.devnull, 'w')
try:
    exec(compile(src, 'gen25d_a1.py', 'exec'), {'__name__': '__main__'})
finally:
    sys.stdout.close(); sys.stdout = _stdout

# (2) the effect
sys.path.insert(0, HERE)
import a1real as A
path = os.path.join(scratch, f'A1in_room{room}.npz')
z = np.load(path)
R = A.Room(path)
KW = dict(light=0.4, core=0.55, bl=(8, 24), ao=0.8, ao_s=10, fog=0.5, edges=True)        # a1_run.py
POSES = (('base', (0, 0)), ('izq', (-1, 0)), ('der', (1, 0)), ('arriba', (0, -1)))
G = 8

def grid(img):                                                                              # means of an 8 x 8 grid of blocks (the last block takes the remainder), per channel
    h, w = img.shape[:2]; ys = [round(i * h / G) for i in range(G + 1)]; xs = [round(i * w / G) for i in range(G + 1)]
    return [[[round(float(img[ys[i]:ys[i + 1], xs[j]:xs[j + 1], k].astype(np.float64).mean()), 4) for k in range(3)] for j in range(G)] for i in range(G)]

def samples(img, n=32):
    h, w = img.shape[:2]; idx = np.linspace(0, h * w - 1, n).astype(np.int64)
    return [[int(i // w), int(i % w)] + [int(v) for v in img[i // w, i % w]] for i in idx]

ids = z['ids']; prof = z['prof_real']; rgb = z['rgb']; m = ids > 0
inp = dict(shape=[int(rgb.shape[0]), int(rgb.shape[1])], ids={str(k): int((ids == k).sum()) for k in np.unique(ids)}, finite=int(np.isfinite(prof).sum()),
           sumRGB=[float(rgb[..., k][m].astype(np.float64).sum()) for k in range(3)], sumProf=float(prof[np.isfinite(prof)].astype(np.float64).sum()),
           profMin=float(np.nanmin(prof)), profMax=float(np.nanmax(prof)), hero_feet=[float(v) for v in z['hero_feet']], Zh=float(z['Zh']), z_near=float(z['z_near']),
           sumNormal=[float(z['normal'][..., k].astype(np.float64).sum()) for k in range(3)])
c = (slice(A.CROP, R.Hh - A.CROP), slice(A.CROP, R.Ww - A.CROP))
rep = dict(room=room, ps=float(ps), input=inp, kw=KW, crop=A.CROP, ss=A.SS, Kc=float(R.Kc), zlo=float(R.zlo), zhi=float(R.zhi), Zh=float(R.Zh), keys=[float(v) for v in R.Z0], poses={})
for name, (tx, ty) in POSES:
    cs, cov, u, hero, ext, jmp, crs = R.warp(tx, ty)
    plain, _, _ = A.fx(R, tx, ty, nofx=True)
    img, cov_c, hv = A.fx(R, tx, ty, **KW)
    hm = hero[c] > 0.5; ys, xs = np.where(hm)
    rep['poses'][name] = dict(tx=tx, ty=ty, w=int(img.shape[1]), h=int(img.shape[0]), covHolesPct=round(100 * float((cov[c] < 0.5).mean()), 4), wideHolesPct=round(100 * float(hv.mean()), 4),
        heroPx=int(hm.sum()), heroCentroid=[float(xs.mean()), float(ys.mean())] if len(xs) else None, edgePct=round(100 * float(((jmp[c] > 0.5) | (crs[c] > 0.5)).mean()), 4),
        plain=dict(sum=[float(plain[..., k].astype(np.float64).sum()) for k in range(3)], grid=grid(plain), samples=samples(plain)),
        full=dict(sum=[float(img[..., k].astype(np.float64).sum()) for k in range(3)], grid=grid(img), samples=samples(img)))
    if frames_dir:
        os.makedirs(frames_dir, exist_ok=True)
        np.save(os.path.join(frames_dir, f'r{room}_{name}_full.npy'), img); np.save(os.path.join(frames_dir, f'r{room}_{name}_plain.npy'), plain)
        np.save(os.path.join(frames_dir, f'r{room}_{name}_u.npy'), u); np.save(os.path.join(frames_dir, f'r{room}_{name}_cov.npy'), cov)
json.dump(rep, open(os.path.join(out, f'a1_room{room}_ps{int(float(ps))}.json'), 'w'), separators=(',', ':'))
print(f'room {room} ps {ps}: input {inp["shape"]}, out {rep["poses"]["base"]["w"]}x{rep["poses"]["base"]["h"]}, keys {[round(v, 2) for v in rep["keys"]]}, Kc {rep["Kc"]:.1f}')
