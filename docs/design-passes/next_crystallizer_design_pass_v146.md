<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v146.md | created_at: 2026-11-07T05:36:41.047008Z -->

# v146 — Revisión de P1 (#69) y GO de P2 (2026-11-07)

Brújula: P1 → pule rasgos 2, 3, 4, 5. Siguiente P2.

## Parecido (primero) [R]
- z14: columnas en los dos lados (el void del oeste ahora es pared/columna); pared que sigue el borde diagonal; el camino va por el centro (vista desde arriba, antes / después).
- x44: aparece la pared de cierre al fondo (antes no había).
- Retroceso menor: las antorchas siguen el zigzag del camino centrado y quedan desparejas; en C3 estaban en dos filas (pero corridas al borde). El mock tiene dos filas rectas a ambos lados del eje. → P2 punto 1.

## Invariantes (después)
- VERIFICADO por mí: test_planes 13/13, test_props 11/11, test_orient 12/12, test_modes, test_fields 72/72, test_dist_modules 8/8, merge limpio con main c851b8f.
- Aceptado de CC: pasada completa (node 48, regress 365 sin diferencias, zbuf 35, ui solo con los 8 FAIL de base), UI planes 14/14, props 13/13, orient 15/15.

## Decisiones del verifier
- Tabla de props y espaciado por filas: aceptados (consecuencia del camino centrado, con mutación).
- Margen 92 % / 90 %, hook chebyshev sin test, cabecera de p1_shots.js, texto «157 voidTiles» → P3.

## Veredicto
Mergear #69. Pegar P2 (`claude/stage_m3_p2_go.md`): antorchas en filas rectas + forma por sala + yaw suave + preferFill por sala.
