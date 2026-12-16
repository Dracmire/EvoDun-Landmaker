#!/usr/bin/env python3
"""h24 (hub) under 0 / 1 / 1.5 / 2 vanishing points with the pivot (= the frame centre = where the hero is) at several places of
the transit through the room. The maqueta renders are ours; the judge frame is third-party (it goes into the sheet only if --judge is
given, and the sheet then stays outside the repo).

    python3 tools/fugas/h24_heroe.py --out <folder> [--judge <juez_3f_h24.png>]
"""
import argparse, os, sys
import numpy as np, cv2
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import maqueta_cam as MC

# (label, x, y) in maqueta cells; h24 floor is at -1.5, the east ramp (x 139-154, y 187-202) comes down from Y11
SPOTS = [('centro del cuarto', 131.8, 200.7), ('al pie de la rampa este (entra desde Y11)', 136.0, 195.0), ('lado oeste (hacia h23)', 118.0, 206.0),
         ('franja norte', 116.0, 180.0), ('sur (hacia X9)', 132.0, 214.0)]
MODELS = [('0 fugas', 'N0', None), ('1 fuga', 'N1', None), ('1.5 fugas', 'NL', 0.5), ('2 fugas (Cam 6)', 'N2', None)]


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--data', default=None)
    ap.add_argument('--out', required=True)
    ap.add_argument('--judge', default=None)
    ap.add_argument('--w', type=int, default=440)
    a = ap.parse_args()
    d, M, names = MC.load(a.data) if a.data else MC.load()
    os.makedirs(a.out, exist_ok=True)
    w = a.w
    h = int(w * 745 / 1322)
    rows = []
    for lab, x, y in SPOTS:
        cells = []
        for nm, model, lam in MODELS:
            cam = MC.Cam(model, 25, 19.2374, x, y, -1.5, lam=lam)
            img, _ = MC.render(M, d, cam)
            im = cv2.resize(img, (w, h), interpolation=cv2.INTER_AREA)
            cv2.putText(im, nm, (6, 18), cv2.FONT_HERSHEY_SIMPLEX, 0.55, (255, 255, 255), 2, cv2.LINE_AA)
            cv2.putText(im, nm, (6, 18), cv2.FONT_HERSHEY_SIMPLEX, 0.55, (20, 20, 20), 1, cv2.LINE_AA)
            # the pivot is the frame centre: a small cross marks where the hero would stand
            cv2.drawMarker(im, (w // 2, h // 2), (60, 60, 255), cv2.MARKER_CROSS, 14, 2)
            cells.append(im)
        row = np.hstack(cells)
        bar = np.full((24, row.shape[1], 3), 24, np.uint8)
        cv2.putText(bar, f'h24 - heroe en: {lab}  (cruz = centro del cuadro = pivote)', (6, 17), cv2.FONT_HERSHEY_SIMPLEX, 0.55, (235, 235, 235), 1, cv2.LINE_AA)
        rows.append(np.vstack([bar, row]))
    S = np.vstack(rows)
    fn = os.path.join(a.out, 'h24_heroe.jpg')
    cv2.imwrite(fn, S, [cv2.IMWRITE_JPEG_QUALITY, 86])
    print(fn, S.shape)
    if a.judge:
        j = cv2.imread(a.judge)
        cv2.imwrite(os.path.join(a.out, 'h24_juez_ref.png'), j)


if __name__ == '__main__':
    main()
