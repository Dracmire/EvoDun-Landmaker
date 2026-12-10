<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v72.md | created_at: 2026-10-31T06:43:38.829290Z -->

# v72 — El FOV real sale de la regla "un adulto cercano mide como máximo una cabeza más"

Regla del usuario [U, 03:42]: las medidas de personaje son estándar (el héroe mide casi lo mismo que cualquier adulto); con el héroe al centro, un adulto cerca de la cámara debe verse **como máximo una cabeza más alto**. Eso fija el FOV. (Antes, el usuario: el lejano, ~una cabeza más pequeño.)

## Cálculo [R] (cámara del mock, héroe = 12 % del alto, adulto con los pies al 95 % del alto = el más cercano visible entero; lejano con los pies al 15–20 %)
| pitch | FOV 15 | FOV 20 | FOV 25 | FOV 30 | FOV 45 |
|---|---|---|---|---|---|
| 25 | 1.22 / 0.78 | 1.29 / 0.71 | 1.36 / 0.63 | **1.43** / 0.56 (Cam 6) | 1.64 / 0.35 |
| 30 | 1.18 / 0.82 | 1.24 / 0.76 | 1.29 / 0.70 | 1.35 / 0.64 | 1.53 / 0.46 |
| 40 | 1.13 / 0.88 | 1.17 / 0.84 | 1.21 / 0.80 | 1.25 / 0.75 | 1.38 / 0.63 |
| 50 | 1.09 / 0.91 | 1.12 / 0.89 | 1.15 / 0.86 | 1.18 / 0.83 | 1.28 / 0.74 |
(cerca / lejos, escala relativa al héroe)

Con una cabeza ≈ 1/4–1/3 del alto de un sprite (proporción de DQ3/Octopath, a ojo), el máximo cercano es **1.25–1.33**. Combinaciones que cumplen, y además dan al lejano ≈ una cabeza menos (0.70–0.80):
- pitch 25 → FOV 15–20
- pitch 30 → FOV 20–25
- pitch 40 → FOV 25–30
- pitch 50 → FOV 30–45
**Cam 6 (pitch 25, FOV 30) da 1.43: un poco más fuerte de lo que pide la regla.** Pitch y FOV se compensan: más pitch admite más FOV.

Hoja `sheet_fovrule.png` (script `fovrule.py`): Cam 6, pitch 30/FOV 25, pitch 40/FOV 30, pitch 25/FOV 20, con adultos en el borde inferior y superior. (En pitch 25 los lejanos quedan tras la pared de fondo.)

## Consecuencia
Candidatos a **Cam 8**: pitch 30 / FOV 25 o pitch 40 / FOV 30 (cumplen la regla cerca y lejos). Falta: medir la proporción cabeza/cuerpo de los sprites de referencia y verificar la regla en las capturas del usuario (adulto en primer plano vs héroe).
