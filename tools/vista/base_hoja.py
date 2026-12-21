#!/usr/bin/env python3
"""STAGE 3 · BASE CAMERA EXAMPLES: side-by-side sheet per game (the render of the example next to the 3 narrowest real frames of the game, seleccion.json). No overlay, no blend: four panels scaled to one height with a caption each.
Third-party frames are read IN PLACE from docs/crystallizers/03-stage/refs/ and the sheet is written only to tools/ui/out/ (git-ignored).
  python3 tools/vista/base_hoja.py --out tools/ui/out/base_juegos"""
import os, sys, json, argparse
import numpy as np, cv2
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..')); sys.path.insert(0, HERE)
import estimar as E
H = 420


def panel(img, cap):
    img = img[:, :, :3]; crop, _ = E.autocrop(img); s = H / crop.shape[0]; p = cv2.resize(crop, (max(1, int(round(crop.shape[1] * s))), H), interpolation=cv2.INTER_AREA)
    bar = np.full((34, p.shape[1], 3), 30, np.uint8); cv2.putText(bar, cap[:int(p.shape[1] / 7.2)], (6, 23), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (235, 235, 235), 1, cv2.LINE_AA)
    return np.vstack([bar, p])


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--out', required=True); a = ap.parse_args(); L = json.load(open(os.path.join(a.out, 'lectura.json')))
    for g in ('oct2', 'dq3'):
        sel = json.load(open(os.path.join(a.out, g, 'seleccion.json'))); r = L[g]; byf = {f['file']: f for f in sel['frames']}
        ps = [panel(cv2.imread(r['render'], cv2.IMREAD_UNCHANGED), 'render %s: pitch %.2f fov %.2f' % (r['example'], r['read']['pitch'], r['read']['fov']))]
        for f in sel['narrowest3']:
            im = cv2.imread(os.path.join(ROOT, f), cv2.IMREAD_UNCHANGED); ps.append(panel(im, '%s: pitch %.2f fov %.2f' % (os.path.basename(f).split('.')[0][:22], byf[f]['pitch'], byf[f]['fov'])))
        sep = np.full((ps[0].shape[0], 6, 3), 255, np.uint8); row = []
        for i, p in enumerate(ps):
            row.append(p if p.shape[0] == ps[0].shape[0] else cv2.copyMakeBorder(p, 0, ps[0].shape[0] - p.shape[0], 0, 0, cv2.BORDER_CONSTANT, value=(30, 30, 30)))
            if i < len(ps) - 1: row.append(sep)
        sheet = np.hstack(row); cv2.imwrite(os.path.join(a.out, 'hoja_%s.png' % g), sheet); print(g, sheet.shape)


if __name__ == '__main__':
    main()
