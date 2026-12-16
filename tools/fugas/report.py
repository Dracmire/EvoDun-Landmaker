#!/usr/bin/env python3
"""Build RESULTADOS.md (Spanish, like the other research docs) from the JSON of run.py, validate.py and distance.py.
Usage: python3 tools/fugas/report.py --results <folder with fugas_*.json> [--out RESULTADOS.md]"""
import argparse, json, os

TITLES = {'dq3_3f': 'DQ3 · piso 3F de la Torre del Soñador (juez de Stage 3)',
          'dq3_najimi': 'DQ3 · piso 2 de la misma torre (fotogramas de vídeo)',
          'dq3_throne': 'DQ3 · salas del trono (capturas de juego)',
          'ot2': 'OT2 · cinco capturas del paso 1 de Stage 3 y la biblioteca'}


def f1(x):
    return '0,0' if abs(x) < 0.05 else f'{x:.1f}'.replace('.', ',').replace('-', '−')


def tag(g):
    if 'stab' not in g:
        return f'N{g["level"]}'
    L, st, n = g['level'], g['stab'], len(g['boot_levels'])
    k = int(round(st * n))
    if st < 0.6:
        return f'indet. ({k}/{n} en N{L})'
    if L == 0:
        return f'0* ({k}/{n})'
    dag = '†' if len(set(g['sens_eps'])) > 1 else ''
    return f'{L}{dag} ({k}/{n})'


def sym(g, N):
    E, L = g['E'], g['level']
    d = (E[N] - max(E)) * 100
    s = '●' if N == L else ('○' if N > L else '✗')
    return f'{s}{f1(d)}'


def lean(v):
    """Slope of the lean of the verticals (degrees per H), the 95 % interval in brackets, and the lean at the image edge."""
    if not v:
        return 'n/d'
    s = f'{f1(v["slope"])} °/H [{f1(v["lo"])}; {f1(v["hi"])}], borde {f1(v["edge"])}°, n={v["n"]}'
    if v['slope'] > 0:
        s += ' (signo contrario)'
    elif v['hi'] >= 0:
        s += ' (IC cruza 0)'
    return s


def table_layers(R):
    L = ['| Imagen | Integrada | Objetos | Piso | Cámara común (pp) | N=1 int · obj · piso | N=2 int · obj · piso | N=3 int · obj · piso | Inclinación de las verticales (objetos) |',
         '|---|---|---|---|---|---|---|---|---|']
    for name, r in R.items():
        a, o, p = r['groups']['all'], r['groups']['obj'], r['groups']['floor']
        gap = r.get('gap', {})
        cells = ' | '.join(f'{sym(a, N)} · {sym(o, N)} · {sym(p, N)}' for N in (1, 2, 3))
        L.append(f'| {name} | {tag(a)} | {tag(o)} | {tag(p)} | {f1(gap.get("pp", 0))} (N{gap.get("N", "")}) | {cells} | {lean(r.get("vlean"))} |')
    return '\n'.join(L)


def table_single(R):
    L = ['| Imagen | Segmentos | Nivel integrado | E (N0 N1 N2 N3) | Sensibilidad (tol 2°, 3,5°; peso 0,5, 2) | Inclinación de las verticales | Horizonte N1 (H) |',
         '|---|---|---|---|---|---|---|']
    for name, r in R.items():
        a = r['groups']['all']
        sens = r.get('sens_integrada', {})
        s = ' · '.join(str(v) for v in sens.values()) if sens else ''
        gain = a['E'][1] - a['E'][0]
        py = r.get('horizon_N1_py', 0)
        hz = f'{f1(py)}' if (gain >= 0.05 and abs(py) < 3.9) else '—'
        L.append(f'| {name} | {r["nseg"]} | {tag(a)} | {" ".join(f1(e).replace(",", ",") if False else f"{e:.3f}".replace(".", ",") for e in a["E"])} | {s} | {lean(r.get("vlean"))} | {hz} |')
    return '\n'.join(L)


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--results', required=True)
    ap.add_argument('--out', default='')
    a = ap.parse_args()
    out = ['# Resultados de la medición de fugas', '',
           'Generado por `tools/fugas/report.py` a partir de los JSON de esta carpeta. Cómo leerlo: `README.md`.', '',
           'Nivel = menor N (0 a 3 fugas) cuyo ajuste queda a menos de 3 puntos del mejor; entre paréntesis, remuestreos de 20 que dan el mismo nivel. '
           '«0*» = sin convergencia detectable. «indet.» = menos de 12 de 20. † = el nivel cambia con margen de 2 o 5 puntos. '
           'Pruebas: ● N es el mínimo que explica, ○ también explica pero basta uno menor, ✗ no explica; el número es la distancia en puntos al mejor ajuste.', '']
    for fn in ('mocks',):
        p = os.path.join(a.results, 'fugas_mocks.json')
        if os.path.exists(p):
            M = json.load(open(p))
            out += ['## Validación con los mocks (cámara conocida)', '', '| Mock | Integrada | Objetos | Piso |', '|---|---|---|---|']
            for n, g in M.items():
                out.append(f'| {n} | {tag(g["all"])} | {tag(g["obj"])} | {tag(g["floor"])} |')
            out.append('')
    for s in ('dq3_3f', 'dq3_najimi', 'dq3_throne', 'ot2'):
        p = os.path.join(a.results, f'fugas_{s}.json')
        if not os.path.exists(p):
            continue
        R = json.load(open(p))
        out += [f'## {TITLES[s]}', '', table_layers(R) if 'obj' in next(iter(R.values()))['groups'] else table_single(R), '']
    p = os.path.join(a.results, 'distancia_juez.json')
    if os.path.exists(p):
        D = json.load(open(p))
        out += ['## Campo de visión (FOV) y distancia del juez, de 20° a 35°', '',
                'Calibración: se renderiza la sala del mock con pitch y FOV conocidos y se mide con la misma regresión la pendiente de las verticales '
                '(°/H; más FOV, más negativa). Se invierte con cada toma. «<20» = la pendiente medida es más débil que la del FOV de 20° con ese pitch.', '',
                '| Pitch del mock | ' + ' | '.join(f'FOV {f:g}°' for f in D['fovs']) + ' |', '|---|' + '---|' * len(D['fovs'])]
        for th, v in D['calib'].items():
            out.append(f'| {th}° (medido) | ' + ' | '.join(f1(x) for x in v) + ' |')
        for th, v in D['theory'].items():
            out.append(f'| {th}° (teoría −57,3·tan θ / f) | ' + ' | '.join(f1(x) for x in v) + ' |')
        out += ['', '| Toma | Pendiente °/H [IC 95 %] | FOV por pendiente, pitch 24° · 27° · 30° | Horizonte N1 (H) → FOV a pitch 27° | D (H) con FOV 20 · 25 · 30 · 35 (héroe/cuadro) |', '|---|---|---|---|---|']
        for r in D['shots']:
            sl = r.get('slope')
            if sl and 'nota' not in r:
                fv = ' · '.join(('<20' if r[k][1] is None else f'{r[k][1]:.1f}') for k in ('fov_th24', 'fov_th27', 'fov_th30') if k in r)
            else:
                fv = r.get('nota', '')
            hz = f'{f1(r["horizonte"])} → {r["fov_horizonte"]:.1f}°' if 'horizonte' in r else '—'
            dd = ' · '.join(f'{r["D_H"][k]:.1f}' for k in ('20', '25', '30', '35')) if 'D_H' in r else '—'
            hero = f' ({r["hero"]:.3f})' if r.get('hero') else ''
            out.append(f'| {r["name"]} | ' + (f'{f1(sl[0])} [{f1(sl[1])}; {f1(sl[2])}]' if sl else 'n/d') + f' | {fv} | {hz} | {dd}{hero} |')
        out.append('')
        J = D.get('joint') or {}
        for sname, j in J.items():
            out += [f'### Solución conjunta (pitch y FOV a la vez): {TITLES[sname]}', '',
                    f'Horizonte de las líneas de profundidad en {f1(j["horizonte"])} H (de {", ".join(j["de"])}; resolución 0,01 H, ±1 punto de ajuste = ±0,02 H), '
                    'tomado como el de la cámara única del conjunto. Con el punto principal al centro, horizonte = −f·tan(pitch). '
                    'Se busca el pitch en que la pendiente que da el mock con ese pitch y ese FOV coincide con la medida. '
                    '«Débil/fuerte» = extremos del IC 95 % de la pendiente; «—» = sin solución entre 20° y 35° de FOV.', '',
                    '| Toma | Pitch · FOV (pendiente central) | Pitch · FOV (IC débil) | Pitch · FOV (IC fuerte) | D (H) central |', '|---|---|---|---|---|']

            def cell(e):
                return '—' if not e else f'{e["pitch"]:.1f}° · {e["fov"]:.1f}°'.replace('.', ',')
            for n, e in j['tomas'].items():
                d = e['pendiente']['D_H'] if e['pendiente'] and e['pendiente'].get('D_H') else None
                out.append(f'| {n} | {cell(e["pendiente"])} | {cell(e["ic_debil"])} | {cell(e["ic_fuerte"])} | ' + (f'{d:.1f}'.replace('.', ',') if d else '—') + ' |')
            out.append('')
    if os.path.exists(os.path.join(a.results, 'matriz_angulo_distancia.json')):
        import report_matrix
        out += report_matrix.section(a.results)
    path = a.out or os.path.join(a.results, '..', 'RESULTADOS.md')
    open(path, 'w', encoding='utf-8').write('\n'.join(out) + '\n')
    print('escrito', os.path.normpath(path))


if __name__ == '__main__':
    main()
