#!/usr/bin/env python3
"""Golden of the FLAT PAINT of the mock (stage D: floors + connectors + walls + pillars, before the depth pass), for the port in src/s5/paint.js (V2).

It does not change gen25d_chain.py (that file is a record): it reads its source, points the two inputs at this folder (dac.json, route.json), hooks the first line after the
third paint() call (stage D) and stops there, so the depth pass (slow) never runs. The output is a compact JSON per room and plan scale: sizes, pixel counts per face and class,
float sums of the colour and of Z over the painted pixels, the trim box of the mock (pad 10) and 48 sampled pixels. The JS test (tools/test_scene25d_paint.js) must reproduce all of it.

    PS=2 python3 dump_flat_golden.py <room> <outDir>        (numpy + scipy + Pillow, as the mock)
"""
import json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
room = sys.argv[1] if len(sys.argv) > 1 else '17'
out = sys.argv[2] if len(sys.argv) > 2 else os.path.join(HERE, 'golden')
os.makedirs(out, exist_ok=True)
ps = os.environ.get('PS', '2')

src = open(os.path.join(HERE, 'gen25d_chain.py')).read().replace('/tmp/mock25d', HERE)
hook = "    rgb, Z, face, tid, cls, area, OFF = paint(HT, CL, BASE)\n"
assert src.count(hook) == 1, 'gen25d_chain.py changed: the paint() call site moved'
src = src.replace(hook, hook + "    __flat_hook__(name, rgb, Z, face, tid, cls, OFF, trim(rgb, face > 0))\n")

import numpy as np

calls = []
def flat_hook(name, rgb, Z, face, tid, cls, OFF, box):
    calls.append(name)
    if name != 'D_walls_pillars':
        return
    m = face > 0
    ys, xs = np.nonzero(m)
    sel = np.linspace(0, len(ys) - 1, 48).astype(int)          # 48 deterministic painted pixels
    samples = [[int(ys[k]), int(xs[k]), float(rgb[ys[k], xs[k], 0]), float(rgb[ys[k], xs[k], 1]), float(rgb[ys[k], xs[k], 2]), float(Z[ys[k], xs[k]]), int(face[ys[k], xs[k]]), int(cls[ys[k], xs[k]])] for k in sel]
    counts = {f'{c}:{f}': int(((cls == c) & (face == f)).sum()) for c in range(1, 7) for f in (1, 2) if ((cls == c) & (face == f)).any()}
    rep = dict(room=int(room), ps=float(ps), Hp=int(face.shape[0]), Wp=int(face.shape[1]), OFF=int(OFF), painted=int(m.sum()), faceTop=int((face == 1).sum()), faceFront=int((face == 2).sum()),
               classFace=counts, sumRGB=[float(rgb[..., k][m].astype(np.float64).sum()) for k in range(3)], sumZ=float(Z[m].astype(np.float64).sum()),
               box=[int(b) for b in box], samples=samples)
    json.dump(rep, open(os.path.join(out, f'paint_room{room}_ps{int(float(ps))}.json'), 'w'), indent=1)
    print(f'room {room} ps {ps}: {rep["Wp"]}x{rep["Hp"]}, {rep["painted"]} painted px, box {rep["box"]}')
    raise SystemExit(0)                                         # the depth pass and the sheets are not needed

sys.argv = ['gen25d_chain.py', str(room)]
os.environ['OUTD'] = os.path.join('/tmp', 's5_flat_golden_scratch')   # the mock writes its own pngs before stage D: keep them out of the repo
exec(compile(src, 'gen25d_chain.py', 'exec'), {'__name__': '__main__', '__flat_hook__': flat_hook})
