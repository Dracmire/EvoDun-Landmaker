<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v145.md | created_at: 2026-11-07T03:07:10.596555Z -->

# v145 — Revisión de C3 (#68): grueso completo; plan de pulido y GO de P1 (2026-11-07)

Brújula: C3 → rasgos 4 y 5 ✅ core. GRUESO COMPLETO (rasgos 1–6). Siguiente: POLISH P1.

## Parecido (primero) [R]
- z14 (encuadre de héroe): pared de cierre al fondo, escalera en el eje, fila de antorchas que lleva al landmark sobre la terraza alta. Es la gramática del mock Z (fondo cerrado + eje con antorchas + meta al fondo), por regla.
- z14 (encuadre de sala) y vista desde arriba: el camino es un BFS pegado al borde oeste, no al centro; las antorchas quedan corridas. → P1.
- dac_stage: pilares en las puertas de salida, antorchas en las salas grandes; sala 5 amontona antorchas sobre la meta y el héroe → P1. Salas 10 / 20 casi sin antorchas (diminutas): aceptable.

## Lo que todavía separa del mock (para orientar el pulido) [R]
1. Void sin tratar (sin columnas al oeste de z14, sin pared en x44). → P1
2. Pared escalonada en salas diagonales. → P1
3. Eje descentrado. → P1
4. Piso ruidoso por 5 terrazas y escalones chicos. → con S6 (D3)
5. Color / tema: arte, fuera.

## Invariantes (después)
- VERIFICADO por mí: test_props 8/8, test_planes 10/10, test_orient 12/12, test_modes, test_fields 72/72, test_dist_modules 8/8, dist reproducible, merge limpio con main de59201.
- Aceptado de CC: pasada completa (node 48, regress 365 sin diferencias, zbuf 35, ui solo con los 8 FAIL de base), test_stage_props_ui 13/13, verifier limpio.

## Plan de pulido (orden propuesto, por impacto en la imagen)
| PR | Contenido | Por qué en este orden |
|---|---|---|
| P1 | Void en los planos (pared / columnas), pared euclidiana, camino centrado, nada a < 2 tiles de la meta | Lo que más cambia la imagen respecto al mock. |
| P2 | Fluidez: forma guardada por sala (sin el corte de 1–2 s), transición suave del yaw, `preferFill` por yaw de sala, tile bajo el héroe en rampa | Se nota al caminar, no en una captura. |
| P3 | Limpieza: quitar las listas a mano de dac_stage (obsoletas), cobertura con orientación encendida (`EVO_NO_ORIENT`), dac_stage en regress, manifiesto orient/frame/planes/props, texto de ayuda, pendientes de v136 | Deuda de pruebas; no cambia la imagen. |
| S5 | Tratamiento JSON | La composición ya es la buena. |
| S6 | Calibración con toma emparejada (incluye terrazas 5 vs 3, alturas de pared/columnas/antorchas, tablas del landmark) | Ajustar números al final. |

## Veredicto
Mergear #68. Pegar P1 (`claude/stage_m3_p1_go.md`).
