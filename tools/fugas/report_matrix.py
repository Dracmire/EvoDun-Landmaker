#!/usr/bin/env python3
"""Spanish report of the pitch x perspective-distance matrices (matrix.py): markdown section for RESULTADOS.md
and, with --html, a self-contained fragment with full-resolution heat maps for the artifact page.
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
            f'(la esquina de poca distancia y mucho ángulo, donde la convergencia vertical de 2 fugas sobrepasa la del juez). La ventaja máxima es de {c1(S["n1gt"]["margin"] * 100)} pp, un empate técnico; '
            f'ahí 1 fuga puntúa {c1(S["n1gt"]["E1"] * 100)} de media y 2 fugas {c1(S["n1gt"]["E2"] * 100)}, ambas entre {c1((pk[3] - S["n1gt"]["E1"]) * 100)} y {c1((pk[3] - S["n1gt"]["E2"]) * 100)} pp por debajo del óptimo. '
            f'No es una región donde 1 fuga explique bien: es donde los dos modelos explican mal. De los {S["ties"]} empates, {S["poor_ties"]} tienen E máxima a más de 10 pp del pico.', '',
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
    """Light-to-dark teal ramp on a 0-1 position; returns a CSS rgb string and whether the text should be light."""
    t = 0.0 if hi <= lo else max(0.0, min(1.0, (v - lo) / (hi - lo)))
    a = np.array([240, 244, 247])
    b = np.array([12, 90, 107])
    rgb = (a + (b - a) * t).round().astype(int)
    return f'rgb({rgb[0]},{rgb[1]},{rgb[2]})', t > 0.55


def html_fragment(results):
    """Full-resolution heat maps (31 x 53) as a CSS grid, one panel per model, same scale, plus the winner map."""
    d = load(results)
    P, D, F = d['_P'], d['_D'], d['_F']
    lo = 0.40
    hi = max(d['_E'][k].max() for k in MODELS)
    parts = []
    for key in ('N2', 'N1', 'N0', 'mixed'):
        A = d['_E'][key]
        cells = []
        for i in range(len(P)):
            for j in range(len(D)):
                col, light = heat_color(A[i, j], lo, hi)
                cells.append(f'<i style="background:{col}" title="pitch {P[i]:.1f}°, D {D[j]:.1f} H, FOV {F[j]:.0f}°: E {A[i, j] * 100:.1f}"></i>')
        pk = np.unravel_index(np.argmax(A), A.shape)
        parts.append(f'<figure class="hm"><figcaption><b>{LONG[key]}</b> · máx {A.max() * 100:.1f} % en pitch {P[pk[0]]:.1f}°, D {D[pk[1]]:.1f} H</figcaption>'
                     f'<div class="hmg" style="grid-template-columns:repeat({len(D)},1fr)">{"".join(cells)}</div></figure>')
    lead, decided, margin, top = winner_grid(d)
    cells = []
    colour = {'N2': 'var(--c2)', 'N1': 'var(--c1)', 'N0': 'var(--c0)'}
    for i in range(len(P)):
        for j in range(len(D)):
            m = lead[i, j]
            style = f'background:{colour[m]}' if decided[i, j] else f'background:repeating-linear-gradient(45deg,{colour[m]} 0 3px,transparent 3px 6px)'
            cells.append(f'<i style="{style}" title="pitch {P[i]:.1f}°, D {D[j]:.1f} H: {"decide " if decided[i, j] else "empate, va delante "}{LONG[m]} (margen {margin[i, j] * 100:.1f} pp)"></i>')
    parts.append(f'<figure class="hm"><figcaption><b>Mapa de ganador</b> · sólido = decide (≥ 3 pp), rayado = empate técnico</figcaption>'
                 f'<div class="hmg" style="grid-template-columns:repeat({len(D)},1fr)">{"".join(cells)}</div></figure>')
    return '\n'.join(parts)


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
        open(a.html, 'w').write(html_fragment(a.results))


if __name__ == '__main__':
    main()
