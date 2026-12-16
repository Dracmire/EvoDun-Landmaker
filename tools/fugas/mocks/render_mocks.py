#!/usr/bin/env python3
"""Render the vanishing-point mocks with Chrome (playwright). Two uses:
  --refs   : the four reference mocks (N0..N3) x layers (all, floor, objects), pitch 25, D 18.6, into --out
  --theta T --D d1,d2,...: a 2-vanishing-point mock (objects only) with pitch T and distances D in hero heights, into --out
Canvas 1344 x 1000 px. The vertical field of view comes from f = K*D/PH (K = 26 px per H, PH = 250):
FOV = 2*atan(0.5 / f). Needs playwright and Chrome (path in CHROME or /usr/bin/google-chrome)."""
import argparse, base64, os, sys
from urllib.parse import quote
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
CFG = {'N0': ('ortho', 0), 'N1': ('lens', 0), 'N2': ('pitch', 0), 'N3': ('pitch', 25)}


def run(jobs, theta, out):
    chrome = os.environ.get('CHROME', '/usr/bin/google-chrome')
    os.makedirs(out, exist_ok=True)
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=chrome, args=['--no-sandbox'])
        pg = b.new_page(viewport={'width': 800, 'height': 600})
        pg.goto('file://' + os.path.join(HERE, 'page.html') + '?theta=%s' % theta)
        pg.wait_for_timeout(300)
        for name, mode, D, yaw, only in jobs:
            d = pg.evaluate('([m,D,y,o])=>window.draw(m,D,y,o)', [mode, D, yaw, only])
            open(os.path.join(out, name + '.png'), 'wb').write(base64.b64decode(d.split(',')[1]))
        b.close()


if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--out', required=True)
    ap.add_argument('--refs', action='store_true')
    ap.add_argument('--theta', type=float, default=25.0)
    ap.add_argument('--D', default='')
    a = ap.parse_args()
    if a.refs:
        jobs = [(f'mock_{n}_{o}', m, 18.6, y, o) for n, (m, y) in CFG.items() for o in ('all', 'floor', 'objects')]
        run(jobs, 25, a.out)
    if a.D:
        jobs = [(f'mock_th{a.theta:g}_D{float(d):g}_objects', 'pitch', float(d), 0, 'objects') for d in a.D.split(',')]
        run(jobs, a.theta, a.out)
