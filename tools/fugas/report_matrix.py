#!/usr/bin/env python3
"""Spanish report of the pitch x perspective-distance matrices (matrix.py): markdown section for RESULTADOS.md
and, with --html, a standalone page (static heat tables + full-resolution heat maps drawn by a small script) for the artifact.
Usage: python3 tools/fugas/report_matrix.py --results <folder with matriz_angulo_distancia.json> [--md out.md] [--html out.html]
report.py calls section() so RESULTADOS.md carries the same text."""
import argparse, json, os
import numpy as np

MODELS = ('N2', 'N1', 'N0')
LONG = {'N2': '2 fugas', 'N1': '1 fuga', 'N0': '0 fugas', 'mixed': 'compuesto'}
SYM = {'N2': '2', 'N1': '1', 'N0': '0'}
SYM_TIE = {'N2': '²', 'N1': '¹', 'N0': '⁰'}


def c1(x):
    return f'{x:.1f}'.replace('.', ',').replace('-', '−')


def c0(x):
    return f'{x:.0f}'


def c2(x):
    return f'{x:.2f}'.replace('.', ',')


def cp(x):
    """Pitch: whole degrees without decimals, halves with one (25,5), never rounded to even."""
    return c0(x) if abs(x - round(x)) < 1e-9 else c1(x)


def load(results):
    d = json.load(open(os.path.join(results, 'matriz_angulo_distancia.json')))
    d['_P'] = np.array(d['pitch'])
    d['_D'] = np.array(d['dist'])
    d['_F'] = np.array(d['fov'])
    d['_E'] = {k: np.array(v) for k, v in d['E'].items()}
    d['_mixed'] = {k: np.array(v) for k, v in d['mixed'].items()}
    return d


def idx(arr, v):
    return int(np.argmin(np.abs(arr - v)))


def winner_grid(d):
    """Per cell: (decided model or None, leader). Decided = leader beats the runner-up by eps."""
    E = np.stack([d['_E'][m] for m in ('N0', 'N1', 'N2')])  # axis 0: N0, N1, N2
    s = np.sort(E, axis=0)
    margin = s[-1] - s[-2]
    lead = np.argmax(E, axis=0)
    names = np.array(['N0', 'N1', 'N2'])
    return names[lead], margin >= d['eps'], margin, E.max(axis=0)


def heat_table(d, key, pitches, dists, best_val):
    P, D, F = d['_P'], d['_D'], d['_F']
    A = d['_E'][key]
    di = [idx(D, v) for v in dists]
    head = '| Pitch \\ D (alturas de héroe) | ' + ' | '.join(c0(v) for v in dists) + ' |'
    sep = '|---|' + '---:|' * len(dists)
    fov = '| *FOV equivalente (°)* | ' + ' | '.join(f'*{c0(F[j])}*' for j in di) + ' |'
    rows = []
    for p in pitches:
        i = idx(P, p)
        cells = []
        for j in di:
            v = A[i, j] * 100
            cells.append(f'**{c0(v)}**' if A[i, j] >= best_val - 0.03 else c0(v))
        rows.append(f'| {c0(p)}° | ' + ' | '.join(cells) + ' |')
    return '\n'.join([head, sep, fov] + rows)


def winner_block(d, step=1.0):
    P, D = d['_P'], d['_D']
    lead, decided, margin, top = winner_grid(d)
    ps = np.arange(P.min(), P.max() + 0.001, step)
    ds = np.arange(D.min(), D.max() + 0.001, step)
    lines = []
    hdr = [' '] * (len(ds) * 2)
    for k, v in enumerate(ds):
        if int(v) % 2 == 0:
            t = f'{int(v)}'
            for o, ch in enumerate(t):
                if 2 * k + o < len(hdr):
                    hdr[2 * k + o] = ch
    lines.append('pitch \\ D   ' + ''.join(hdr))
    for p in ps:
        i = idx(P, p)
        row = []
        for v in ds:
            j = idx(D, v)
            m = lead[i, j]
            row.append(SYM[m] if decided[i, j] else SYM_TIE[m])
        lines.append(f'{c0(p):>4}°       ' + ' '.join(row))
    return '\n'.join(lines)


def stats(d):
    P, D, F = d['_P'], d['_D'], d['_F']
    E2, E1, E0 = d['_E']['N2'], d['_E']['N1'], d['_E']['N0']
    S = {}
    pk = np.unravel_index(np.argmax(E2), E2.shape)
    S['peak'] = (P[pk[0]], D[pk[1]], F[pk[1]], E2[pk])
    near = E2 >= E2.max() - d['eps']
    ii, jj = np.where(near)
    S['near'] = dict(n=int(near.sum()), pitch=(P[ii].min(), P[ii].max()), dist=(D[jj].min(), D[jj].max()),
                     fov=(F[jj].min(), F[jj].max()))
    w = E1 > E2
    ii, jj = np.where(w)
    S['n1gt'] = dict(n=int(w.sum()), pitch=(P[ii].min(), P[ii].max()), dist=(D[jj].min(), D[jj].max()),
                     margin=float(((E1 - E2)[w]).max()), E1=float(E1[w].mean()), E2=float(E2[w].mean()),
                     E1max=float(E1[w].max()))
    lead, decided, margin, top = winner_grid(d)
    S['poor_ties'] = int((~decided & (top < E2.max() - 0.10)).sum())
    PP, DD = np.meshgrid(P, D, indexing='ij')
    lean = 57.3 * np.tan(np.radians(PP)) / (DD * d['hero'])   # predicted lean of the verticals, deg per H (2 vanishing points)
    ln1 = lean[lead == 'N1']
    S['lean'] = dict(n1=(float(ln1.min()), float(ln1.max())), ties_ge16=int((~decided & (lean >= 16)).sum()),
                     peak=float(lean[np.argmin(abs(P - S['peak'][0])), np.argmin(abs(D - S['peak'][1]))]))
    S['ties'] = int((~decided).sum())
    S['cells'] = int(E2.size)
    return S


def variant_peaks(d, keys=None):
    V = {}
    V.update(d['sensitivity'])
    V.update(d['leave_one_out'])
    if keys:
        V = {k: v for k, v in V.items() if k in keys}
    pp = [v['peak_N2'][0] for v in V.values()]
    dd = [v['peak_N2'][1] for v in V.values()]
    n1 = max(v['N1_decided'] for v in V.values())
    return (min(pp), max(pp)), (min(dd), max(dd)), n1


def shot_note(d):
    ps = {k.replace('dq3_', ''): v['peak_N2'] for k, v in d['per_shot_summary'].items()}
    ok = [k for k, v in ps.items() if 23 <= v[0] <= 24 and 22 <= v[1] <= 23.5]
    rest = [k for k in ps if k not in ok]
    t = f'{len(ok)} de las {len(ps)} tomas ({", ".join(ok)}) tienen su pico por separado a pitch 23–24° y D 22–23,5 H.'
    n3 = {k.replace('dq3_', ''): int((np.array(d['per_shot'][k]['N2']) >= v['peak_N2'][2] - d['eps']).sum()) for k, v in d['per_shot_summary'].items()}
    flat = max(n3, key=n3.get)
    sharp = min(n3, key=n3.get)
    t += f' Óptimo más plano: {flat} ({n3[flat]} celdas a < 3 pp de su pico); más agudo: {sharp} ({n3[sharp]}).'
    for k in rest:
        p, dd, e = ps[k]
        t += f' {k}: pitch {cp(p)}°, D {c1(dd)} H, E {c1(e * 100)}' + (' (en el borde de la rejilla).' if p in (20.0, 35.0) or dd in (14.0, 40.0) else '.')
    return t


def shot_rows(d):
    L = ['| Toma | Mejor 2 fugas: pitch · D (FOV) · E | Celdas a < 3 pp de su pico | E máx 1 fuga | E máx 0 fugas | Celdas que decide 1 fuga | Celdas que decide 2 fugas | Empate |', '|---|---|---:|---:|---:|---:|---:|---:|']
    for k, v in d['per_shot_summary'].items():
        p, dd, e = v['peak_N2']
        fov = float(np.degrees(2 * np.arctan(0.5 / (dd * d['hero']))))
        edge = ' (borde de la rejilla)' if p in (20.0, 35.0) or dd in (14.0, 40.0) else ''
        n3 = int((np.array(d['per_shot'][k]['N2']) >= e - d['eps']).sum())
        L.append(f'| {k.replace("dq3_", "")} | {cp(p)}° · {c1(dd)} H ({c0(fov)}°) · {c1(e * 100)}{edge} | {n3} | {c1(v["max_E"]["N1"] * 100)} | {c1(v["max_E"]["N0"] * 100)} | '
                 f'{v["N1_decided"]} | {v["N2_decided"]} | {v["tie"]} |')
    return '\n'.join(L)


def robust_rows(d):
    L = ['| Variante | Pico 2 fugas (pitch · D · E) | Celdas decide 1 fuga | decide 2 fugas | Empate |', '|---|---|---:|---:|---:|']
    names = {'tau2': 'tolerancia 2,0° (base 2,5°)', 'tau3.5': 'tolerancia 3,5°', 'shift-0.1': 'punto principal −0,1 H', 'shift+0.1': 'punto principal +0,1 H',
             'hero0.09': 'héroe/cuadro 0,090 (base 0,097)', 'hero0.105': 'héroe/cuadro 0,105'}
    c = d['counts']
    L.append(f'| base | {cp(c["peak_N2"][0])}° · {c1(c["peak_N2"][1])} · {c1(c["peak_N2"][2] * 100)} | {c["N1_decided"]} | {c["N2_decided"]} | {c["tie"]} |')
    for k, v in d['sensitivity'].items():
        L.append(f'| {names.get(k, k)} | {cp(v["peak_N2"][0])}° · {c1(v["peak_N2"][1])} · {c1(v["peak_N2"][2] * 100)} | {v["N1_decided"]} | {v["N2_decided"]} | {v["tie"]} |')
    for k, v in d['leave_one_out'].items():
        L.append(f'| sin {k.replace("dq3_", "")} | {cp(v["peak_N2"][0])}° · {c1(v["peak_N2"][1])} · {c1(v["peak_N2"][2] * 100)} | {v["N1_decided"]} | {v["N2_decided"]} | {v["tie"]} |')
    return '\n'.join(L)


def selfcheck_rows(d):
    sc = d.get('selfcheck')
    if not sc:
        return ''
    truth = {'N0': 'paralelo (0 fugas)', 'N1': '1 fuga', 'N2': '2 fugas (pitch 25°, f 1,934)', 'N3': '3 fugas (pitch + yaw)'}
    L = ['| Mock de cámara conocida | Segmentos | E máx 0 · 1 · 2 fugas | Pico 2 fugas | Ventana pitch 20–35°, f 1,36–3,88: decide 2 · 1 · 0 · empate |', '|---|---:|---|---|---|']
    for k, v in sc.items():
        w = v['window']
        m = v['max_E']
        L.append(f'| {truth[k]} | {v["nseg"]} | {c1(m["N0"] * 100)} · {c1(m["N1"] * 100)} · {c1(m["N2"] * 100)} | pitch {c1(v["N2_peak"]["pitch"])}°, f {c2(v["N2_peak"]["f"])} | '
                 f'{w["N2_decided"]} · {w["N1_decided"]} · {w["N0_decided"]} · {w["tie"]} de {w["cells"]} |')
    return '\n'.join(L)


def ot2_rows(d):
    con = d.get('contraste_ot2')
    if not con:
        return ''
    L = ['| Captura OT2 | Segmentos | E máx 0 · 1 · 2 fugas | Celdas que decide 1 fuga (región) | Celdas que decide 2 fugas (región) | Empate |', '|---|---:|---|---|---|---:|']
    for k, v in con.items():
        def reg(m):
            b = v['box'].get(m)
            if not b:
                return '0'
            n = v[m + '_decided']
            return f'{n} (pitch {c0(b["pitch"][0])}–{c0(b["pitch"][1])}°, D {c0(b["dist"][0])}–{c0(b["dist"][1])}, E máx {c1(b["E_max"] * 100)})'
        m = v['max_E']
        L.append(f'| {k} | {v["nseg"]} | {c1(m["N0"] * 100)} · {c1(m["N1"] * 100)} · {c1(m["N2"] * 100)} | {reg("N1")} | {reg("N2")} | {v["tie"]} |')
    return '\n'.join(L)


def mixed_rows(d):
    ap = d['at_peak']
    L = ['| Objetos con \\ piso con | 2 fugas | 1 fuga | 0 fugas |', '|---|---:|---:|---:|']
    pure = ap['pure']
    mixed = ap['mixed']
    def cell(o, f):
        if o == f:
            return c1(pure[o] * 100) + ' (puro)'
        return c1(mixed[f'{o}/{f}'] * 100)
    for o in MODELS:
        L.append(f'| {LONG[o]} | ' + ' | '.join(cell(o, f) for f in MODELS) + ' |')
    return '\n'.join(L)


def section(results):
    d = load(results)
    S = stats(d)
    P, D, F = d['_P'], d['_D'], d['_F']
    pk = S['peak']
    c = d['counts']
    cam6 = d['cam6']
    pitches = [20, 22, 24, 26, 28, 30, 32, 34]
    dists = list(range(14, 41, 2))
    best = max(d['_E']['N2'].max(), d['_E']['N1'].max(), d['_E']['N0'].max())
    VP = variant_peaks(d)
    PS = variant_peaks(d, ('shift-0.1', 'shift+0.1'))
    out = ['## Matriz ángulo de cámara × distancia de perspectiva (juez DQ3, piso 3F, 7 tomas)', '',
           '**Qué se pregunta.** Con la cámara fija en un par (ángulo, distancia), ¿qué modelo de fugas explica mejor las líneas del juez: 2 fugas, 1 fuga, 0 fugas o un compuesto (objetos con un modelo, piso con otro)? '
           'Rango de ángulo 20–35° (el pitch de la cámara, no el FOV), distancia de perspectiva 14–40 alturas de héroe (H) = f / 0,097, es decir FOV de 40° a 15°. '
           f'Rejilla de {len(P)} × {len(D)} = {c["cells"]} celdas (pitch cada 0,5°, D cada 0,5 H). **Ninguna celda ajusta nada por separado**: cada celda es una cámara fija y se mide cuánta longitud de segmento explica.', '',
           '**Cómo se define cada celda** (yaw 0 en todos, punto principal en el centro de la imagen, mismo horizonte en N1 y N2):',
           '- **2 fugas (N2)**: cámara inclinada θ, yaw 0, f = D·0,097. Las horizontales laterales quedan paralelas, la profundidad converge en el horizonte y las verticales convergen hacia abajo (la inclinación que mide el juez).',
           '- **1 fuga (N1)**: misma posición y mismo horizonte (cámara nivelada con desplazamiento de lente): la profundidad converge igual y las verticales quedan paralelas. N1 y N2 sólo difieren en las verticales.',
           '- **0 fugas (N0)**: proyección paralela. Ni el ángulo ni la distancia cambian ninguna dirección, así que N0 es constante en toda la matriz.',
           '- **Compuesto**: objetos (pilares y estructuras) con un modelo y piso (piso, escaleras, cambios de altura) con otro, ponderado por longitud de segmento; se muestra el mejor de los seis pares por celda.',
           '- **Decidido** = el mejor supera al segundo por 3 puntos (ε = 0,03); si no, empate. E = fracción de la longitud de segmento explicada dentro de 2,5° (media de las 7 tomas).', '',
           '### Resultado en una frase', '',
           f'**2 fugas es el mejor modelo en prácticamente toda la matriz** ({c["N2_decided"]} de {c["cells"]} celdas lo deciden); **1 fuga sólo decide {c["N1_decided"]} celdas**, 0 fugas ninguna, y el compuesto no mejora al mejor puro en más de {c1(d["mixed_gain_max_pp"])} pp. '
           f'El óptimo está en **pitch {c0(pk[0])}° y D = {c1(pk[1])} H (FOV ≈ {c0(pk[2])}°)** con E = {c1(pk[3] * 100)} %; a menos de 3 pp de ese pico hay {S["near"]["n"]} celdas: '
           f'pitch {c1(S["near"]["pitch"][0])}–{c1(S["near"]["pitch"][1])}°, D {c1(S["near"]["dist"][0])}–{c1(S["near"]["dist"][1])} H (FOV {c0(S["near"]["fov"][0])}–{c0(S["near"]["fov"][1])}°). '
           f'La Cam 6 del visor (pitch 25°, FOV 30°, D = {c1(cam6["dist"])} H) puntúa E = {c1(cam6["E"]["N2"] * 100)} como 2 fugas, {c1((d["counts"]["peak_N2"][2] - cam6["E"]["N2"]) * 100)} pp por debajo del pico: queda en el flanco de menor distancia, con más perspectiva de la que mide el juez.', '']
    for key, title in (('N2', 'de 2 fugas'), ('N1', 'de 1 fuga'), ('N0', 'de 0 fugas'), ('mixed', 'del compuesto (mejor par objetos/piso)')):
        out += [f'### Matriz {title}', '',
                f'E × 100, media de las 7 tomas. En negrita lo que queda a menos de 3 pp del mejor valor de toda la matriz ({c1(best * 100)}).', '',
                heat_table(d, key if key != 'mixed' else 'mixed', pitches, dists, best), '']
    out += ['### Mapa de ganador', '',
            'Un símbolo por celda (pitch cada 1°, D cada 1 H). `2`, `1`, `0` = ese modelo decide (margen ≥ 3 pp). `²`, `¹`, `⁰` = empate técnico (< 3 pp) y el símbolo es el que va por delante.', '',
            '```', winner_block(d), '```', '',
            f'**Dónde gana 1 fuga.** En {S["n1gt"]["n"]} celdas ({c1(S["n1gt"]["n"] / S["cells"] * 100)} %) 1 fuga puntúa más que 2 fugas, todas con pitch {c1(S["n1gt"]["pitch"][0])}–{c1(S["n1gt"]["pitch"][1])}° y D {c1(S["n1gt"]["dist"][0])}–{c1(S["n1gt"]["dist"][1])} H '
            f'(la esquina de poca distancia y mucho ángulo: ahí 2 fugas predice verticales que se inclinan {c0(S["lean"]["n1"][0])} a {c0(S["lean"]["n1"][1])} °/H y el juez mide −8 a −12). La ventaja máxima es de {c1(S["n1gt"]["margin"] * 100)} pp, un empate técnico; '
            f'ahí 1 fuga puntúa {c1(S["n1gt"]["E1"] * 100)} de media y 2 fugas {c1(S["n1gt"]["E2"] * 100)}, ambas entre {c1((pk[3] - S["n1gt"]["E1"]) * 100)} y {c1((pk[3] - S["n1gt"]["E2"]) * 100)} pp por debajo del óptimo. '
            f'No es una región donde 1 fuga explique bien: es donde los dos modelos explican mal. De los {S["ties"]} empates, {S["poor_ties"]} tienen E máxima a más de 10 pp del pico, y {S["lean"]["ties_ge16"]} siguen la curva de inclinación vertical constante tan θ / f: predicen 16 °/H o más (el óptimo predice {c1(S["lean"]["peak"])}).', '',
            '### Compuesto', '',
            f'E × 100 en el óptimo (pitch {c0(pk[0])}°, D {c1(pk[1])} H). Filas = modelo de los objetos; columnas = modelo del piso.', '',
            mixed_rows(d), '',
            f'El compuesto nunca supera al mejor modelo puro por más de {c1(d["mixed_gain_max_pp"])} pp en ninguna celda. Es estructural: en N1 y N2 el horizonte es el mismo y sólo cambian las verticales, y el piso casi no tiene verticales, así que '
            '«objetos en N2 + piso en N1» es lo mismo que N2. Lo que sí se mide es el coste de aplanar una capa: un piso planimétrico (0 fugas) bajo objetos con perspectiva pierde '
            f'{c1((d["at_peak"]["pure"]["N2"] - d["at_peak"]["mixed"]["N2/N0"]) * 100)} pp; objetos planimétricos sobre piso con perspectiva, {c1((d["at_peak"]["pure"]["N2"] - d["at_peak"]["mixed"]["N0/N2"]) * 100)} pp.', '',
            '### Óptimo por toma', '', shot_rows(d), '',
            shot_note(d), '',
            '### Control con cámara conocida', '',
            'Mismas matrices sobre los mocks de cámara conocida (pitch 10–50°, f 0,8–4,0 para no limitar el barrido a la ventana):', '', selfcheck_rows(d), '',
            'El mock de 2 fugas recupera su cámara (pitch 25,0°, f 1,95 frente a 1,934) y 2 fugas decide 1520 de 1550 celdas. En el mock de 1 fuga, N1 explica casi todo (99,9 %) pero decide sólo 463 celdas: '
            'N1 tiene un lomo, no un pico (la ventana de pitch y distancia sólo fija el producto f·tan θ, el horizonte). El mock de 0 fugas empata N0 = N1 en toda la ventana y el de 3 fugas no lo explica ningún modelo con yaw 0 (E ≤ 34 %; las 1527 celdas «de 2 fugas» sólo significan el menos malo).', '',
            '### Robustez', '', robust_rows(d), '',
            f'Entre todas las variantes el pico queda en pitch {cp(VP[0][0])}–{cp(VP[0][1])}° y D {c1(VP[1][0])}–{c1(VP[1][1])} H; 1 fuga nunca decide más de {VP[2]} celdas de {c["cells"]}.', '']
    ot2 = ot2_rows(d)
    if ot2:
        out += ['### Contraste en capturas OT2 (no es el juez)', '',
                'Mismo cálculo sobre las capturas de Octopath Traveler II del paso 1 (la altura del héroe es nominal: D = f / 0,097). Sirve para ver que la matriz sí puede dar celdas donde 1 fuga decide: ot2_13 (con buen ajuste, E 79 %, a pitch alto y distancia larga) y ot2_20 (con ajuste pobre, a poca distancia). Con pocos segmentos y sin juez de cámara, no es una medición de OT2.', '', ot2, '']
    out += ['### Límites de esta matriz', '',
            '- Sólo DQ3 3F (7 tomas); la altura del héroe sale de la mediana de esas tomas (0,097 del cuadro). Con 0,09 o 0,105 el pico pasa de 23 a 25 o 21,5 H: la distancia se mueve con esa fracción, el ángulo no.',
            '- Yaw 0 para todos los modelos. Un N0 con yaw libre (±89°) puntúa más que el N0 constante de esta matriz (0,45–0,76 por toma frente a 0,56–0,81 del ajuste libre); la comparación entre modelos aquí es a igual cámara, no a mejor ajuste.',
            '- 1 fuga es un lomo (mismo f·tan θ, mismo horizonte), no un pico: la matriz no puede decir «1 fuga con esta distancia», sólo «1 fuga con este horizonte».',
            f'- Punto principal en el centro de la imagen. Con ±0,1 H el pico va a pitch {cp(PS[0][0])}–{cp(PS[0][1])}° y D {c1(PS[1][0])}–{c1(PS[1][1])} H; no cambia ninguna conclusión.',
            '- Las celdas de distancia grande (D > 30 H) son una meseta de perspectiva débil (E 66–75 %), no un segundo óptimo.', '']
    return out


def heat_color(v, lo, hi):
    """Light-to-dark teal ramp; returns an rgb string and whether the text on it should be white."""
    t = 0.0 if hi <= lo else max(0.0, min(1.0, (v - lo) / (hi - lo)))
    a = np.array([240, 244, 247])
    b = np.array([12, 90, 107])
    rgb = (a + (b - a) * t).round().astype(int)
    return f'rgb({rgb[0]},{rgb[1]},{rgb[2]})', t > 0.55


def md_inline(t):
    import re
    t = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', t)
    t = re.sub(r'(?<!\*)\*(?!\s)(.+?)(?<!\s)\*(?!\*)', r'<i>\1</i>', t)
    return t.replace('\\|', '|')


def md_table_html(md, minw=640):
    rows = [r for r in md.split('\n') if r.startswith('|')]
    cells = [[c.strip() for c in r.strip().strip('|').split(' | ')] for r in rows]
    head, body = cells[0], [r for r in cells[2:]]
    h = ''.join(f'<th>{md_inline(c)}</th>' for c in head)
    b = ''.join('<tr>' + ''.join(f'<td{" class=n" if k == 0 else ""}>{md_inline(c)}</td>' for k, c in enumerate(r)) + '</tr>' for r in body)
    return f'<div class="tw"><table style="min-width:{minw}px"><thead><tr>{h}</tr></thead><tbody>{b}</tbody></table></div>'


def heat_table_html(d, key, pitches, dists, best):
    P, D, F = d['_P'], d['_D'], d['_F']
    A = d['_E'][key]
    di = [idx(D, v) for v in dists]
    h = '<th>Pitch \\ D (H)</th>' + ''.join(f'<th>{c0(v)}</th>' for v in dists)
    f = '<tr class="fov"><td class="n">FOV (°)</td>' + ''.join(f'<td>{c0(F[j])}</td>' for j in di) + '</tr>'
    rows = []
    for p in pitches:
        i = idx(P, p)
        tds = []
        for j in di:
            col, light = heat_color(A[i, j], 0.55, 0.85)
            top = A[i, j] >= best - d['eps']
            tds.append(f'<td style="background:{col};color:{"#fff" if light else "#1c1c1a"}"{" class=top" if top else ""}>{c0(A[i, j] * 100)}</td>')
        rows.append(f'<tr><td class="n">{c0(p)}°</td>' + ''.join(tds) + '</tr>')
    return f'<div class="tw"><table class="hmt"><thead><tr>{h}</tr></thead><tbody>{f}{"".join(rows)}</tbody></table></div>'


def html_page(results):
    d = load(results)
    S = stats(d)
    P, D, F = d['_P'], d['_D'], d['_F']
    pk = S['peak']
    c = d['counts']
    cam6 = d['cam6']
    best = max(d['_E'][k].max() for k in MODELS)
    pitches = [20, 22, 24, 26, 28, 30, 32, 34]
    dists = list(range(14, 41, 2))
    tables = ''
    for key, title in (('N2', '2 fugas'), ('N1', '1 fuga'), ('N0', '0 fugas'), ('mixed', 'Compuesto (mejor par objetos / piso)')):
        mx = d['_E'][key].max()
        i, j = np.unravel_index(np.argmax(d['_E'][key]), d['_E'][key].shape)
        cap = f'Constante: {c1(mx * 100)} en todas las celdas.' if key == 'N0' else f'Máximo {c1(mx * 100)} en pitch {cp(P[i])}°, D {c1(D[j])} H.'
        tables += (f'<section class="mxs"><h3>{title}</h3><p class="cap">{cap}</p>'
                   + heat_table_html(d, key, pitches, dists, best) + '</section>')
    data = {'p0': float(P[0]), 'dp': float(P[1] - P[0]), 'd0': float(D[0]), 'dd': float(D[1] - D[0]),
            'np': len(P), 'nd': len(D), 'fov': [round(float(x), 1) for x in F], 'eps': d['eps'],
            'peak': [int(np.argmin(abs(P - pk[0]))), int(np.argmin(abs(D - pk[1])))],
            'cam6': [int(np.argmin(abs(P - cam6['pitch']))), int(np.argmin(abs(D - cam6['dist'])))],
            'E': {k: [int(round(x * 1000)) for x in d['_E'][k].reshape(-1)] for k in ('N2', 'N1', 'N0', 'mixed')}}
    import json as _j
    n1 = S['n1gt']
    sens = md_table_html(robust_rows(d), 760)
    page = f"""<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Matriz de fugas: ángulo de cámara × distancia de perspectiva</title>
<meta name="claude:search" content="Ficha técnica con cuatro matrices de calor (2 fugas, 1 fuga, 0 fugas y compuesto) y un mapa de ganador que cruzan el ángulo de la cámara (20° a 35°) con la distancia de perspectiva (14 a 40 alturas de héroe) para siete tomas del juez de Dragon Quest III. Tablas de números, mapas de calor por celda con texto emergente y tablas de control y robustez. Fondo claro u oscuro.">
<style>
:root{{--bg:#f6f5f1;--tx:#1c1c1a;--mu:#55544f;--ln:#d6d4cc;--card:#fff;--c2:#0c6e7d;--c1:#d9a21b;--c0:#8f8e87}}
@media (prefers-color-scheme:dark){{:root{{--bg:#1d1d1b;--tx:#ecebe5;--mu:#a8a69d;--ln:#3b3a36;--card:#262624;--c2:#3aa6b8;--c1:#e8b83a;--c0:#8f8e87}}}}
body{{margin:0;font-family:system-ui,sans-serif;background:var(--bg);color:var(--tx);line-height:1.5}}
main{{max-width:1400px;margin:0 auto;padding:20px}}
@media (max-width:600px){{main{{padding:12px}}}}
h1{{font-size:22px;font-weight:500;margin:0 0 6px}}
h2{{font-size:17px;font-weight:500;margin:28px 0 8px}}
h3{{font-size:15px;font-weight:500;margin:0 0 2px}}
p,li{{font-size:15px;color:var(--mu);margin:0 0 10px}}
ul{{margin:0 0 12px;padding-left:20px}}
b,strong{{color:var(--tx);font-weight:600}}
a{{color:inherit}}
@media (prefers-reduced-motion:reduce){{*,*::before,*::after{{animation:none!important;transition:none!important}}}}
</style>
</head>
<body>
<main>
<p><a href="index.html">← Fugas de los mocks contra los jueces DQ3 y OT2</a></p>
<h1>Matriz: ángulo de cámara × distancia de perspectiva</h1>
<p>Juez de DQ3 (piso 3F, siete tomas). El ángulo es el <b>pitch</b> de la cámara, de 20° a 35°, y la distancia de perspectiva va de 14 a 40 alturas de héroe (H), es decir un campo de visión de 40° a 15°. Cada celda es una cámara fija: no se ajusta nada por celda, se mide qué fracción de la longitud de línea del juez explica el modelo de 2 fugas, el de 1 fuga, el de 0 fugas, o un compuesto con objetos en un modelo y piso en otro.</p>
<style>
.res{{background:var(--card);border:1px solid var(--ln);border-radius:8px;padding:12px 16px;margin:12px 0}}
.res li{{color:var(--tx)}}
</style>
<div class="res"><ul>
<li><b>2 fugas gana en casi toda la matriz:</b> decide {c['N2_decided']} de {c['cells']} celdas. Su óptimo está en <b>pitch {cp(pk[0])}°, D = {c1(pk[1])} H (FOV ≈ {c0(pk[2])}°)</b> con E = {c1(pk[3] * 100)} %. A menos de 3 puntos del pico quedan {S['near']['n']} celdas: pitch {c1(S['near']['pitch'][0])}° a {c1(S['near']['pitch'][1])}°, D {c1(S['near']['dist'][0])} a {c1(S['near']['dist'][1])} H.</li>
<li><b>1 fuga «gana» solo en una esquina que no explica bien:</b> en {n1['n']} celdas puntúa más que 2 fugas, todas con pitch ≥ {c1(n1['pitch'][0])}° y D ≤ {c1(n1['dist'][1])} H, por {c1(n1['margin'] * 100)} puntos como máximo (empate técnico). Ahí los dos modelos quedan 18 a 19 puntos por debajo del óptimo. Decide {c['N1_decided']} celdas con el margen de 3 puntos.</li>
<li><b>0 fugas no gana en ninguna celda</b> (E constante {c1(c['max_E']['N0'] * 100)} %: ni el ángulo ni la distancia cambian nada en una proyección paralela).</li>
<li><b>El compuesto no mejora al mejor puro</b> en más de {c1(d['mixed_gain_max_pp'])} puntos en ninguna celda: N1 y N2 comparten horizonte, sólo difieren en las verticales, y el piso casi no tiene verticales. Poner el piso en 0 fugas bajo objetos en 2 fugas cuesta {c1((d['at_peak']['pure']['N2'] - d['at_peak']['mixed']['N2/N0']) * 100)} puntos.</li>
<li><b>La Cam 6 del visor</b> (pitch 25°, FOV 30°, D = {c1(cam6['dist'])} H) puntúa {c1(cam6['E']['N2'] * 100)} %, {c1((pk[3] - cam6['E']['N2']) * 100)} puntos por debajo del pico: más perspectiva de la que mide el juez.</li>
</ul></div>
<h2>Las cuatro matrices (E × 100)</h2>
<p>Media de las siete tomas, misma escala de color en las cuatro (de 55 a 85). Negrita con borde = a menos de 3 puntos del mejor valor de toda la matriz ({c1(best * 100)}). Las tablas son de paso 2° × 2 H; los mapas de abajo son la rejilla completa (0,5° × 0,5 H).</p>
<style>
.mxg{{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,520px),1fr));gap:14px}}
.mxs{{min-width:0}}
.cap{{font-size:13px;margin:0 0 6px}}
.tw{{overflow-x:auto;border:1px solid var(--ln);border-radius:8px;background:var(--card)}}
table{{border-collapse:collapse;font-size:13px;width:100%}}
th,td{{border-bottom:1px solid var(--ln);padding:4px 7px;text-align:left;vertical-align:middle}}
thead th{{background:rgba(127,127,127,.12);font-weight:500;color:var(--tx);white-space:nowrap}}
td.n{{white-space:nowrap;font-weight:500;color:var(--tx)}}
table.hmt th,table.hmt td{{text-align:center;padding:5px 3px;min-width:30px;border:1px solid var(--bg)}}
table.hmt td.n{{text-align:left;padding-left:8px}}
table.hmt td.top{{font-weight:700;box-shadow:inset 0 0 0 2px var(--tx)}}
table.hmt tr.fov td{{color:var(--mu);font-size:12px;background:transparent}}
</style>
<div class="mxg">{tables}</div>
<h2>Mapas de calor completos</h2>
<p>Un cuadro por celda de la rejilla; pasa el cursor para ver pitch, D, FOV y E. El contorno grueso marca el óptimo de 2 fugas (pitch {cp(pk[0])}°, D {c1(pk[1])} H); el punteado, la Cam 6 del visor. En el mapa de ganador, color sólido = ese modelo gana por 3 puntos o más; rayado = empate técnico y el color es el que va por delante.</p>
<style>
.hmw{{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr));gap:18px;margin:8px 0 14px}}
.hmf{{margin:0;min-width:0}}
.hmf figcaption{{font-size:13px;color:var(--mu);margin:0 0 4px}}
.plot{{display:grid;grid-template-columns:34px 1fr;grid-template-rows:auto 22px}}
.yax{{position:relative;font-size:11px;color:var(--mu)}}
.yax span{{position:absolute;right:5px;transform:translateY(-50%)}}
.xax{{position:relative;grid-column:2;font-size:11px;color:var(--mu)}}
.xax span{{position:absolute;top:3px;transform:translateX(-50%)}}
.hmg{{display:grid;border:1px solid var(--ln);background:var(--card);aspect-ratio:53/31}}
.hmg i{{display:block}}
.hmg i.pk{{outline:2px solid var(--tx);outline-offset:-1px;position:relative;z-index:2}}
.hmg i.c6{{outline:2px dotted var(--tx);outline-offset:-1px;position:relative;z-index:2}}
.lgd{{display:flex;flex-wrap:wrap;gap:6px 18px;font-size:13px;color:var(--mu);margin:0 0 10px}}
.lgd span::before{{content:"";display:inline-block;width:14px;height:12px;margin-right:6px;vertical-align:-1px;border:1px solid var(--ln);background:var(--sw)}}
.lgd .h::before{{background:repeating-linear-gradient(45deg,var(--sw) 0 3px,transparent 3px 6px)}}
.ramp::before{{background:linear-gradient(90deg,#f0f4f7,#0c5a6b)!important}}
</style>
<div class="lgd"><span class="ramp">E de 55 a 85</span><span style="--sw:var(--c2)">decide 2 fugas</span><span style="--sw:var(--c1)">decide 1 fuga</span><span style="--sw:var(--c0)">decide 0 fugas</span><span class="h" style="--sw:var(--c2)">empate, va 2 fugas</span><span class="h" style="--sw:var(--c1)">empate, va 1 fuga</span></div>
<div class="hmw" id="hmw"></div>
<noscript><p>Los mapas de calor necesitan JavaScript; las tablas de arriba traen los mismos números.</p></noscript>
<h2>Mapa de ganador en símbolos</h2>
<p><code>2</code>, <code>1</code>, <code>0</code>: ese modelo decide (≥ 3 puntos). <code>²</code>, <code>¹</code>, <code>⁰</code>: empate técnico y va por delante ese modelo. Pitch cada 1°, D cada 1 H.</p>
<style>pre.wm{{background:var(--card);border:1px solid var(--ln);border-radius:8px;padding:10px 14px;font-size:13px;line-height:1.35;overflow-x:auto;color:var(--tx);margin:0 0 12px}}</style>
<pre class="wm">{winner_block(d)}</pre>
<p><b>Dónde gana 1 fuga.</b> La banda de empates sigue una diagonal (a mayor pitch, mayor distancia): es la curva de inclinación vertical constante, tan θ / f. {S['lean']['ties_ge16']} de los {S['ties']} empates predicen con 2 fugas verticales que se inclinan 16 °/H o más; el óptimo predice {c1(S['lean']['peak'])} y el juez mide −8 a −12. 1 fuga, con verticales paralelas, queda un poco más cerca en esa esquina (pitch {c0(n1['pitch'][0])}° o más, D hasta {c0(n1['dist'][1])} H), pero con E de {c1(n1['E1'] * 100)} y {c1(n1['E2'] * 100)} %, lejos del óptimo. {S['poor_ties']} de los {S['ties']} empates tienen E máxima a más de 10 puntos del pico.</p>
<h2>Compuesto en el óptimo</h2>
<p>E × 100 en pitch {cp(pk[0])}°, D {c1(pk[1])} H. Filas = modelo de los objetos; columnas = modelo del piso.</p>
{md_table_html(mixed_rows(d), 520)}
<h2>Óptimo por toma</h2>
<p>{shot_note(d)}</p>
{md_table_html(shot_rows(d), 900)}
<h2>Control con cámara conocida</h2>
<p>Las mismas matrices sobre los cuatro mocks (pitch 10° a 50°, f 0,8 a 4,0). El mock de 2 fugas recupera su cámara; el de 1 fuga lo explica N1 pero sólo decide 463 celdas porque N1 es un lomo (la ventana fija el producto f·tan θ, el horizonte), no un pico; el de 0 fugas empata N0 = N1 en toda la ventana; el de 3 fugas no lo explica ningún modelo con yaw 0 (las celdas «de 2 fugas» sólo significan el menos malo).</p>
{md_table_html(selfcheck_rows(d), 900)}
<h2>Robustez</h2>
<p>Tolerancia angular, punto principal, fracción de héroe/cuadro y quitar una toma cada vez. Entre todas las variantes el pico queda en pitch {cp(variant_peaks(d)[0][0])}° a {cp(variant_peaks(d)[0][1])}° y D {c1(variant_peaks(d)[1][0])} a {c1(variant_peaks(d)[1][1])} H.</p>
{sens}
<h2>Contraste en capturas de OT2 (no es el juez)</h2>
<p>El mismo cálculo sobre las capturas de OT2 muestra que la matriz sí puede dar celdas donde decide 1 fuga: ot2_13 (buen ajuste, E 79 %, pitch alto y distancia larga) y ot2_20 (ajuste pobre, poca distancia). La altura del héroe es nominal ahí y son pocos segmentos: no es una medición de OT2.</p>
{md_table_html(ot2_rows(d), 900)}
<h2>Límites</h2>
<ul>
<li>Sólo DQ3 3F (7 tomas). La distancia se convierte con una fracción de héroe de 0,097 del cuadro (mediana de esas tomas); con 0,090 o 0,105 el óptimo pasa a 25 o 21,5 H, el ángulo no se mueve.</li>
<li>Yaw 0 para todos los modelos y punto principal al centro. Un N0 con yaw libre puntúa más que el N0 constante de aquí: la comparación es a igual cámara, no a mejor ajuste.</li>
<li>1 fuga es un lomo, no un pico: la matriz no distingue «1 fuga a esta distancia» de «1 fuga con este horizonte».</li>
<li>Las celdas de distancia grande (D &gt; 30 H) son una meseta de perspectiva débil (E 66 a 75 %), no un segundo óptimo.</li>
<li>Código y datos: rama <b>docs/fugas-topologia</b>, <code>tools/fugas/matrix.py</code>, <code>report_matrix.py</code> y <code>resultados/matriz_angulo_distancia.json</code>.</li>
</ul>
</main>
<script>
(function(){{
var D={_j.dumps(data, separators=(',', ':'))};
var CFG=[['N2','2 fugas'],['N1','1 fuga'],['N0','0 fugas'],['mixed','Compuesto (mejor par objetos / piso)'],['win','Mapa de ganador']];
var root=document.getElementById('hmw');
function f1(x){{return x.toFixed(1).replace('.',',');}}
function ramp(v){{var t=Math.max(0,Math.min(1,(v-550)/300));var a=[240,244,247],b=[12,90,107];
return 'rgb('+a.map(function(x,k){{return Math.round(x+(b[k]-x)*t);}}).join(',')+')';}}
var NAME={{N2:'2 fugas',N1:'1 fuga',N0:'0 fugas'}},VAR={{N2:'var(--c2)',N1:'var(--c1)',N0:'var(--c0)'}};
CFG.forEach(function(c){{
  var key=c[0],cells=[];
  for(var i=0;i<D.np;i++)for(var j=0;j<D.nd;j++){{
    var n=i*D.nd+j,p=D.p0+i*D.dp,d=D.d0+j*D.dd,st='',tip='pitch '+f1(p)+'°, D '+f1(d)+' H (FOV '+Math.round(D.fov[j])+'°): ';
    if(key==='win'){{
      var e=[['N0',D.E.N0[n]],['N1',D.E.N1[n]],['N2',D.E.N2[n]]].sort(function(a,b){{return b[1]-a[1];}});
      var m=(e[0][1]-e[1][1])/1000,lead=e[0][0];
      st=m>=D.eps?'background:'+VAR[lead]:'background:repeating-linear-gradient(45deg,'+VAR[lead]+' 0 3px,transparent 3px 6px)';
      tip+=(m>=D.eps?'decide ':'empate, va delante ')+NAME[lead]+' (margen '+f1(m*100)+' pp)';
    }}else{{
      var v=D.E[key][n];st='background:'+ramp(v);tip+='E '+f1(v/10);
    }}
    var cl=(i===D.peak[0]&&j===D.peak[1])?' class="pk"':((i===D.cam6[0]&&j===D.cam6[1])?' class="c6"':'');
    cells.push('<i'+cl+' style="'+st+'" title="'+tip+'"></i>');
  }}
  var f=document.createElement('figure');f.className='hmf';
  var ya='',xa='';
  [20,25,30,35].forEach(function(v){{ya+='<span style="top:'+((v-D.p0)/(D.dp*(D.np-1))*100)+'%">'+v+'°</span>';}});
  [14,20,26,32,40].forEach(function(v){{xa+='<span style="left:'+((v-D.d0)/(D.dd*(D.nd-1))*100)+'%">'+v+'</span>';}});
  f.innerHTML='<figcaption><b>'+c[1]+'</b></figcaption><div class="plot"><div class="yax">'+ya+'</div><div class="hmg" role="img" aria-label="Mapa de calor '+c[1]+': pitch de 20 a 35 grados en vertical, distancia de 14 a 40 alturas de héroe en horizontal" style="grid-template-columns:repeat('+D.nd+',1fr)">'+cells.join('')+'</div><div class="xax">'+xa+'</div></div>';
  root.appendChild(f);
}});
}})();
</script>
</body>
</html>
"""
    return page


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--results', required=True)
    ap.add_argument('--md', default='')
    ap.add_argument('--html', default='')
    a = ap.parse_args()
    if a.md:
        open(a.md, 'w').write('\n'.join(section(a.results)))
    else:
        print('\n'.join(section(a.results)))
    if a.html:
        open(a.html, 'w').write(html_page(a.results))


if __name__ == '__main__':
    main()
