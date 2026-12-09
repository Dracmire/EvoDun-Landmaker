#!/usr/bin/env python3
"""Proto maqueta 5F (Stage 5, mode 7): pack the data of the maqueta 5F, bit for bit, as data/proto_maqueta_5f.json.

Source (copied, not re-derived): docs/crystallizers/07-stage5/proto_maqueta_5f/vessel_prueba_B_5F.npz (sha256 checked) and pilares_v46.csv (Apendice A of the request, 44 pillars v4.6).
Output: one JSON with the 8 matrices the viewer reads (clase, altura, soporte, caminable, nivel, own, face, rails), each as the RAW little-endian bytes of the npz array in its ORIGINAL dtype
(C order), zlib-compressed and base64-coded, with the md5 of the raw bytes (the same md5 as `md5(array.tobytes())` of the npz). No value is changed, rounded or cast.
numpy only. Deterministic (zlib level 9, fixed key order). `--check` rebuilds in memory and compares with the committed JSON (exit 1 on any difference); `--verify` also re-reads the npz and checks every md5.
"""
import base64, csv, hashlib, json, pathlib, sys, zlib
import numpy as np
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))   # `python3 -I` does not put the script directory on the path
import maqueta5f_h20_patch as H5

R = pathlib.Path(__file__).resolve().parent.parent
SRC = R / 'docs/crystallizers/07-stage5/proto_maqueta_5f/vessel_prueba_B_5F.npz'
CSV = R / 'docs/crystallizers/07-stage5/proto_maqueta_5f/pilares_v46.csv'
OUT = R / 'data/proto_maqueta_5f.json'
SHA = 'f977a8b800bbaf94c6ff0ecd033d00bb865b6a138eba5aa3ef75a6c6ed1f5f86'
MATS = ['clase', 'altura', 'soporte', 'caminable', 'nivel', 'own', 'face', 'rails']


def build():
    raw = SRC.read_bytes()
    sha = hashlib.sha256(raw).hexdigest()
    if sha != SHA:
        sys.exit('STOP: sha256 of the npz is %s, expected %s' % (sha, SHA))
    z = np.load(SRC, allow_pickle=False)
    m = H5.apply({k: z[k] for k in MATS})   # the h20 patch (authorised by [U] 2026-12-09, tools/maqueta5f_h20_patch.py): the npz itself is untouched
    mats = {}
    for k in MATS:
        a = np.ascontiguousarray(m[k])
        b = a.tobytes()
        mats[k] = {'dtype': a.dtype.str, 'shape': list(a.shape), 'md5': hashlib.md5(b).hexdigest(),
                   'zb64': base64.b64encode(zlib.compress(b, 9)).decode()}
    rows = list(csv.DictReader(CSV.read_text().splitlines()))
    pil = []
    for r in rows:
        pil.append({'id': int(r['id']), 'tipo': r['tipo'], 'fila': float(r['fila']), 'col': float(r['col']), 'z_base': float(r['z_base']), 'alto': float(r['alto']),
                    'piso': int(r['piso']), 'muro': int(r['muro']), 'vacio': int(r['vacio'])})
    d = {'format': 'evodun-maqueta/0.1', 'id': 'proto_maqueta_5f', 'label': 'Proto maqueta 5F',
         'source': {'npz': 'vessel_prueba_B_5F.npz', 'sha256': sha, 'bytes': len(raw), 'pilares_csv_sha256': hashlib.sha256(CSV.read_bytes()).hexdigest()},
         'shape': [int(z['clase'].shape[0]), int(z['clase'].shape[1])],
         'origen_xy': [int(v) for v in z['origen_xy']], 'celda_px': int(z['celda_px']), 'unidad_H_celdas': int(z['unidad_H_celdas']),
         'baranda_alto': float(z['baranda_alto']), 'muro_alto': float(z['muro_alto']), 'nota': str(z['nota']),
         'patch': {'id': H5.PATCH_ID, 'authorised': '[U] 2026-12-09', 'what': 'west flank of the island of h20: 14 wall cells (y 174-180, x 110-111) become floor of h24, 7 railings appended to rails ([174..180, 109, 2])', 'cells': len(H5.CELLS), 'rails_added': len(H5.NEW_RAILS)},
         'matrices': mats, 'pilares': pil}
    return json.dumps(d, separators=(',', ':')) + '\n', m


if __name__ == '__main__':
    text, z = build()   # z = the patched arrays
    if '--check' in sys.argv:
        old = OUT.read_text()
        if old != text:
            sys.exit('DIFF: data/proto_maqueta_5f.json differs from a fresh build')
        print('check ok (%d bytes)' % len(text))
    else:
        OUT.write_text(text)
        print('wrote', OUT, len(text), 'bytes')
    if '--verify' in sys.argv:
        d = json.loads(text)
        for k in MATS:
            b = zlib.decompress(base64.b64decode(d['matrices'][k]['zb64']))
            assert hashlib.md5(b).hexdigest() == d['matrices'][k]['md5'] == hashlib.md5(np.ascontiguousarray(z[k]).tobytes()).hexdigest(), k   # z = the patched arrays
        print('verify ok', {k: d['matrices'][k]['md5'] for k in MATS})
