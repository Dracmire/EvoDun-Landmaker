#!/usr/bin/env python3
"""Proto maqueta 5F, conversion by layers (Stage 5, mode 7): pack the ROOM LABELS of the maqueta, bit for bit, as data/proto_maqueta_5f_etiquetas.json.

The label layer is a layer of its own (option A of [U], 2026-12-08): it travels with the maqueta, the original segmentation is not recovered later. It comes from the SAME npz the maqueta was copied from
(docs/crystallizers/07-stage5/proto_maqueta_5f/vessel_prueba_B_5F.npz, sha256 checked), array `pa_v2` (room / group id per cell, -1 = none). `data/proto_maqueta_5f.json` and tools/derive_maqueta5f.py are NOT touched.
The label of a cell is  lab = where(pa_v2 >= 0, pa_v2, own)  (decision D4: the cells with pa_v2 < 0 take `own`, which the maqueta pack already carries); the md5 of `lab` (int64, C order) is stored
so the viewer / the test can check the rule on the maqueta's own `own` matrix. No value is changed, rounded or cast: `pa_v2` is the RAW little-endian int64 bytes of the npz array, zlib-compressed and base64-coded.
numpy only. Deterministic (zlib level 9, fixed key order). `--check` rebuilds in memory and compares with the committed JSON (exit 1 on any difference); `--verify` also re-reads the npz and checks the md5s.
"""
import base64, hashlib, json, pathlib, sys, zlib
import numpy as np
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))   # `python3 -I` does not put the script directory on the path
import maqueta5f_h20_patch as H5

R = pathlib.Path(__file__).resolve().parent.parent
SRC = R / 'docs/crystallizers/07-stage5/proto_maqueta_5f/vessel_prueba_B_5F.npz'
OUT = R / 'data/proto_maqueta_5f_etiquetas.json'
SHA = 'f977a8b800bbaf94c6ff0ecd033d00bb865b6a138eba5aa3ef75a6c6ed1f5f86'
# the ids of the groups of the maqueta, as named by [U] (request 2026-12-08, section 3): rooms, corridors (two rooms each), connectors (two rooms each)
NAMES = {0: 'X0', 3: 'X3', 4: 'X4', 5: 'X5', 6: 'X6', 10: 'Y10', 11: 'Y11', 16: 'Y16', 17: 'h17', 18: 'h18', 19: 'h19', 20: 'h20', 23: 'h23', 24: 'h24', 25: 'h25',
         12: 'Y12', 13: 'Y13', 14: 'Y14', 15: 'Y15', 9: 'X9',
         103: 'X0-h17', 104: 'X0-h18', 116: 'Y16-h23', 202: 'X4-X5', 203: 'X4-X6', 204: 'X6-Y11', 205: 'X5-Y10', 206: 'Y10-h23', 207: 'Y11-h24'}
KIND = {**{k: 'room' for k in (0, 3, 4, 5, 6, 10, 11, 16, 17, 18, 19, 20, 23, 24, 25)}, **{k: 'corridor' for k in (12, 13, 14, 15, 9)}, **{k: 'connector' for k in (103, 104, 116, 202, 203, 204, 205, 206, 207)}}


def build():
    raw = SRC.read_bytes()
    sha = hashlib.sha256(raw).hexdigest()
    if sha != SHA:
        sys.exit('STOP: sha256 of the npz is %s, expected %s' % (sha, SHA))
    z = np.load(SRC, allow_pickle=False)
    pa = np.ascontiguousarray(z['pa_v2'])
    pm = H5.apply({k: z[k] for k in H5.MATS}); own = pm['own']; cam = pm['caminable']   # the h20 patch (2026-12-09): the 14 new floor cells take own 24 -> label 24; pa_v2 is untouched (-1 there)
    lab = np.ascontiguousarray(np.where(pa >= 0, pa, own))
    b = pa.tobytes()
    ids = sorted(int(v) for v in np.unique(lab[lab >= 0]))
    d = {'format': 'evodun-maqueta-etiquetas/0.1', 'id': 'proto_maqueta_5f', 'label': 'Proto maqueta 5F: room labels',
         'source': {'npz': 'vessel_prueba_B_5F.npz', 'sha256': sha, 'bytes': len(raw)},
         'shape': [int(pa.shape[0]), int(pa.shape[1])],
         'pa_v2': {'dtype': pa.dtype.str, 'shape': list(pa.shape), 'md5': hashlib.md5(b).hexdigest(), 'zb64': base64.b64encode(zlib.compress(b, 9)).decode()},
         'lab': {'rule': 'where(pa_v2 >= 0, pa_v2, own)', 'dtype': lab.dtype.str, 'md5': hashlib.md5(lab.tobytes()).hexdigest(),
                 'cells': int((lab >= 0).sum()), 'walkable_cells': int(cam.sum()), 'walkable_without_label': int((cam & (lab < 0)).sum()), 'walkable_label_from_own': int((cam & (pa < 0)).sum())},
         'groups': [{'id': i, 'name': NAMES[i], 'kind': KIND[i], 'cells': int((lab == i).sum())} for i in ids]}
    missing = [i for i in ids if i not in NAMES]
    if missing:
        sys.exit('STOP: labels without a name: %s' % missing)
    return json.dumps(d, separators=(',', ':')) + '\n', z, lab


if __name__ == '__main__':
    text, z, lab = build()
    if '--check' in sys.argv:
        old = OUT.read_text()
        if old != text:
            sys.exit('DIFF: data/proto_maqueta_5f_etiquetas.json differs from a fresh build')
        print('check ok (%d bytes)' % len(text))
    else:
        OUT.write_text(text)
        print('wrote', OUT, len(text), 'bytes')
    if '--verify' in sys.argv:
        d = json.loads(text)
        b = zlib.decompress(base64.b64decode(d['pa_v2']['zb64']))
        assert hashlib.md5(b).hexdigest() == d['pa_v2']['md5'] == hashlib.md5(np.ascontiguousarray(z['pa_v2']).tobytes()).hexdigest()
        assert hashlib.md5(lab.tobytes()).hexdigest() == d['lab']['md5']
        print('verify ok', d['pa_v2']['md5'], d['lab']['md5'], d['lab'])
