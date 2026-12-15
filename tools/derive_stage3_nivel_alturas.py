#!/usr/bin/env python3
"""Stage 3, mode 3: "Nivel 5F con alturas por pieza" (data/stage3_nivel_5f_alturas.json).

A DERIVED COPY of data/proto_maqueta_5f.json (read only, never written) in which ONE common amount DELTA is ADDED to `alto` of the 44 pillars; nothing else changes
(8 matrices with the same md5, shape, origen_xy, celda_px, unidad_H_celdas, baranda_alto, muro_alto, and every other field of every pillar are copied as they are).
Rule (PROV, authorised by [U] 2026-12-14 14:24, a choice of [R] that [U] adjusts by looking): DELTA = SIMPLE_H * 4 - 7.771 cells, so the plain pillar (alto 7.771 = 1.94 H)
becomes SIMPLE_H high (default 4.5 H, the middle of the 3.7-5.0 H range measured in MODELO_ACTUAL section 3); medio 3.885 -> 3.53 H and doble 13.771 -> 6.00 H (1 H = 4 cells).
A SUM and not a proportion: a doble (z_base 0, top 13.771) and a simple on the floor z_base 6 (top 6 + 7.771) have the same top today and keep it (24.0).
Python standard library only (the matrices stay compressed, they are not decoded). Same serialization as tools/derive_maqueta5f.py (json.dumps, separators (',', ':'), one final newline).
`--check` rebuilds the versioned JSON in memory and compares it byte by byte (exit 1 on any difference); `--simple-h H` changes the constant (the versioned file is the 4.5 one);
`--out PATH` writes somewhere else (the tests write the 3.7 and 5.0 variants to a temp directory, they are NOT versioned).
"""
import argparse, hashlib, json, pathlib, sys

R = pathlib.Path(__file__).resolve().parent.parent
SRC = R / 'data/proto_maqueta_5f.json'
OUT = R / 'data/stage3_nivel_5f_alturas.json'
SIMPLE_H = 4.5          # PROV, the one named constant: height in H of the plain (simple) pillar after the rule
SIMPLE_ALTO0 = 7.771    # `alto` of the plain pillar in the frozen maqueta, in cells (checked against the data below)
CELLS_PER_H = 4         # `unidad_H_celdas` of the maqueta
SRC_NAME = 'data/proto_maqueta_5f.json'


def build(simple_h):
    raw = SRC.read_bytes()
    d = json.loads(raw)
    assert d['unidad_H_celdas'] == CELLS_PER_H, 'unidad_H_celdas changed'
    delta = round(simple_h * CELLS_PER_H - SIMPLE_ALTO0, 3)
    simples = [p for p in d['pilares'] if p['tipo'] == 'simple']
    assert len(d['pilares']) == 44 and simples and all(p['alto'] == SIMPLE_ALTO0 for p in simples), 'the frozen simple pillars are not at %s' % SIMPLE_ALTO0
    for p in d['pilares']:
        p['alto'] = round(p['alto'] + delta, 3)   # 3 decimals, as the frozen file
    d['id'] = 'stage3_nivel_5f_alturas'
    d['label'] = 'Nivel 5F · alturas por pieza'
    d['nota'] = 'Derived copy of data/proto_maqueta_5f.json: only the `alto` of the 44 pillars changes (one common additive delta), everything else is identical.'
    # insert `nivel` right after `patch` (before `matrices`), keeping the order of every other key
    out = {}
    for k, v in d.items():
        out[k] = v
        if k == 'patch':
            out['nivel'] = {'derived_from': {'file': SRC_NAME, 'sha256': hashlib.sha256(raw).hexdigest()},
                            'authorised': '[U] 2026-12-14 14:24', 'rule': 'additive delta on pilares[].alto',
                            'simple_h': simple_h, 'delta_cells': delta,
                            'table_source': 'MODELO_ACTUAL §3 (alturas medidas en tomas del remake)'}
    assert 'nivel' in out
    return json.dumps(out, separators=(',', ':')) + '\n'


if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--simple-h', type=float, default=SIMPLE_H, help='height in H of the plain pillar (default %s)' % SIMPLE_H)
    ap.add_argument('--out', type=pathlib.Path, default=OUT, help='output path (default: the versioned file)')
    ap.add_argument('--check', action='store_true', help='rebuild in memory and compare with the versioned file')
    a = ap.parse_args()
    text = build(a.simple_h)
    if a.check:
        if OUT.read_text() != text:
            sys.exit('DIFF: %s differs from a fresh build (simple-h %s)' % (OUT.relative_to(R), a.simple_h))
        print('check ok (%d bytes)' % len(text))
    else:
        a.out.write_text(text)
        print('wrote', a.out, len(text), 'bytes')
