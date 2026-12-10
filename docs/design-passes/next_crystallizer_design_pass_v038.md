<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v38.md | created_at: 2026-10-30T07:17:07.704122Z -->

# Design pass v38 — terreno visible por pantalla (Cam 6) y medidas en H de las 6 capturas bosque/caverna (30-oct 04:40)

## 1. Terreno visible por pantalla (calculado, no renderizado)
Modelo: cámara en perspectiva que hace dolly con el zoom (como Cam 6 del viewer); héroe vertical de 1 H en el pivote; f = fracción de la altura del cuadro que ocupa el héroe. D = cosθ / (2 f tan(φ/2)); profundidad total = D sinθ (cot(θ−φ/2) − cot(θ+φ/2)). "Útil" = filas donde la escala horizontal del suelo es ≥ 50 % de la de la fila baja (umbral MÍO, arbitrario). Ancho con aspecto 16:9.

| Cámara | f | ancho visible (H) | profundidad total (H) | útil (H) |
|---|---|---|---|---|
| Cam 6 (FOV 30, pitch 25) | 0.08 | 20.1 | 40.0 | 15.7 |
| | 0.12 | 13.4 | 26.7 | 10.5 |
| | 0.15 | 10.7 | 21.3 | 8.4 |
| | 0.19 | 8.5 | 16.9 | 6.6 |
| A (FOV 40, pitch 40) | 0.12 | 11.3 | 12.2 | 8.5 |
| | 0.15 | 9.1 | 9.8 | 6.8 |
| B (FOV 55, pitch 50) | 0.12 | 9.5 | 8.6 | 6.2 |
| | 0.15 | 7.6 | 6.9 | 4.9 |

Lectura: con Cam 6 y héroe al 12–15 % del cuadro, una pantalla muestra 21–27 H de profundidad total y 8–10 H útiles. Regla candidata de isla: profundidad ≤ ~8–10 H (útil de Cam 6 a f 0.12–0.15). Pitch bajo = más profundidad por pantalla (Cam 6 ve ~2× la profundidad de A al mismo f).

## 2. Medidas a ojo de las 6 capturas (±20 %, sobre cuadrícula; H = alto del héroe en el mismo cuadro)
| # | Escena | héroe / cuadro | Medidas |
|---|---|---|---|
| 1 | Caverna: cornisa de losas | 7.8 % | camino ≈ 6 H de ancho; rocas laterales ≈ 3–6 H (mal definidas por oscuridad) |
| 2 | Tumba con estatuas | 9 % | sala ≈ 15 H de ancho; estatua + pedestal ≈ 4.5 H (cráneo ≈ 1.5 H); separación entre estatuas ≈ 11 H |
| 3 | Caverna: repisa diagonal | 19 % | repisa ≈ 1–1.5 H de ancho |
| 4 | Bosque: sendero | 16.8 % | camino ≈ 4 H (≈ 6 anchos de héroe); arbustos ≈ 1 H |
| 5 | Bosque: arboleda | 14 % | árboles ≈ 4 H de alto, copa ≈ 4.3 H, separación entre centros ≈ 4.5 H |
| 6 | Bosque: claro con orbe | 14.6 % | claro ≈ 5.7 H de ancho; orbe ≈ 2 H de diámetro a ≈ 3 H de altura; enredaderas ≈ 3–4 H |

Hallazgos:
- El héroe ocupa entre 8 % y 19 % del cuadro en estas 6 (y 10–15 % en las 4 de Triangle Strategy): el zoom no es fijo. El "f" es una decisión de diseño de EvoDun, no una constante.
- Elementos verticales de bosque y tumba rondan 4–4.5 H, dentro del rango 3–4 H (HSTD) usado hasta ahora. Los rangos de caverna (rocas) no se pudieron medir.
- Anchos de camino varían mucho por escena: repisa 1–1.5 H, sendero 4 H, cornisa 6 H, sala 15 H. Cada rol/tema necesita su rango, no un valor único.

## NO verificado
Todo es medida a ojo en capturas de resolución baja, algunas con zoom variable y posibles cinemáticas; umbral "útil" 50 % arbitrario; el cálculo supone la geometría de Cam 6 del README (pivote al centro, dolly) y no se contrastó con un render del viewer.

## Pendiente
Medir los 4 mapas Remix del lote 2 (bosque/pueblo) en tiles y en H; con ambas fuentes fijar rangos por tema y rol para el kit.
