#!/usr/bin/env python3
"""Compares screenshots made by capturar.js. The first 48 pixel rows are ignored: they hold the frame-time readout, which changes on every run.

    python3 comparar.py <shots_dir>              check every shot against ../resultados/hashes.json
    python3 comparar.py <dir_a> <dir_b>          pixel differences, file by file
    python3 comparar.py --write <shots_dir>      rewrite ../resultados/hashes.json from a folder of shots

The hashes are valid for the same Chromium build and viewport (see INFORME.md); another build may rasterise edges differently.
Needs Pillow.
"""
import hashlib
import json
import pathlib
import sys

from PIL import Image, ImageChops

HEADER = 48
HASHES = pathlib.Path(__file__).resolve().parent.parent / 'resultados' / 'hashes.json'


def load(p):
    im = Image.open(p).convert('RGB')
    return im.crop((0, HEADER, im.width, im.height))


def digest(im):
    return hashlib.sha1(('%dx%d' % im.size).encode() + im.tobytes()).hexdigest()[:16]


def main(argv):
    if len(argv) == 2 and argv[0] == '--write':
        table = {p.stem: digest(load(p)) for p in sorted(pathlib.Path(argv[1]).glob('*.png'))}
        HASHES.write_text(json.dumps(table, indent=1) + '\n')
        print('wrote', len(table), 'hashes to', HASHES)
        return 0
    if len(argv) == 1:
        table, bad = json.loads(HASHES.read_text()), 0
        for name, want in table.items():
            p = pathlib.Path(argv[0]) / (name + '.png')
            state = 'MISSING' if not p.exists() else 'same' if digest(load(p)) == want else 'DIFFERENT'
            bad += state != 'same'
            print(f'{state:9s} {name}')
        print(f'{len(table) - bad} of {len(table)} equal')
        return 1 if bad else 0
    if len(argv) == 2:
        a_dir, b_dir, bad = pathlib.Path(argv[0]), pathlib.Path(argv[1]), 0
        for a in sorted(a_dir.glob('*.png')):
            b = b_dir / a.name
            if not b.exists():
                print('MISSING  ', a.name)
                bad += 1
                continue
            x, y = load(a), load(b)
            if x.size != y.size:
                print('SIZE     ', a.name, x.size, y.size)
                bad += 1
                continue
            box = ImageChops.difference(x, y).getbbox()
            n = 0 if box is None else sum(1 for px in ImageChops.difference(x, y).crop(box).getdata() if px != (0, 0, 0))
            bad += box is not None
            print(f'{"same" if box is None else "DIFFERENT":9s} {a.name}' + ('' if box is None else f'  {n} px ({100 * n / (x.width * x.height):.2f} %)'))
        return 1 if bad else 0
    print(__doc__)
    return 2


sys.exit(main(sys.argv[1:]))
