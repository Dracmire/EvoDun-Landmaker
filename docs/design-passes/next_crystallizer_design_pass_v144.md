<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v144.md | created_at: 2026-11-06T18:25:38.011472Z -->

# v144 — Revisión de C2 (#67) y GO de C3 (2026-11-06)

Brújula: C2 → rasgos 2, 3 ✅ core; 4 parcial (columnas solo donde no hay void); siguiente C3, rasgos 4, 5.

## Parecido (primero) [R]
- z14 (encuadre de héroe): la pared oscura cierra el fondo y oculta el horizonte; la escalera al fondo del eje. Se lee como recinto con fondo, más cerca del mock Z que C1.
- z14 (encuadre de sala): fila de columnas en un solo lado (el otro es void, regla C2 → polish); pared escalonada por la sala diagonal (anillo Chebyshev → polish).
- dac_stage: pared de cierre en 17, 20, 27 y 5; columnas por sala. La sala 10 queda cargada de columnas cerca del héroe; aceptable en core.
- Comparado con el spike a mano, la regla produce lo mismo o más (pared continua). Falta lo de C3: antorchas y meta.

## Invariantes (después)
- VERIFICADO por mí: test_planes 10/10, test_orient 12/12, test_modes, test_fields 72/72, test_dist_modules 8/8, dist reproducible, merge limpio.
- Aceptado de CC: pasada completa (node 47, regress 365 sin diferencias, zbuf 35, ui con solo los 8 FAIL de base), test_stage_planes_ui 14/14, verifier sin ocultamientos.

## Decisiones del verifier → POLISH
Texto de ayuda planos sin orientación; dac_stage fuera de regress; búsqueda de columna a través de otra región.

## Veredicto
Mergear #67. Pegar C3 (`claude/stage_m3_c3_go.md`).
