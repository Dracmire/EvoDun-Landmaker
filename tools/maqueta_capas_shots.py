#!/usr/bin/env python3
"""Turn the .rgba dumps of tools/measure_maqueta5f_capas.js into PNGs (Pillow). Usage: maqueta_capas_shots.py DIR [OUTDIR]  (the PNGs go to OUTDIR, default DIR)"""
import json, pathlib, sys
from PIL import Image
d = pathlib.Path(sys.argv[1]); o = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else d; o.mkdir(parents=True, exist_ok=True)
for j in sorted(d.glob('*.json')):
    r = j.with_suffix('.rgba')
    if not r.exists():
        continue
    m = json.loads(j.read_text())
    Image.frombytes('RGBA', (m['w'], m['h']), r.read_bytes()).convert('RGB').save(o / (j.stem + '.png'))
    print('png', j.stem, m['w'], m['h'])
