<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v143.md | created_at: 2026-11-06T16:45:38.402903Z -->

# v143 — Revisión de C1 (#66) y GO de C2 (2026-11-06)

Brújula: C1 → rasgo 1 ✅ (core); siguiente C2, rasgos 2, 3, 4.

## Parecido (primero) [R]
- z14 (yaw 180, encuadre de sala, Box): el eje corre hacia el fondo y la terraza alta con la escalera queda al fondo, como en el mock Z. Falta el marco, que es C2.
- dac_stage: 4 Hub, 1 Z, 1 X; cada sala con su yaw; en Box se leen los escalones y las caras, sin el contorno de DAC. Todavía «terreno», porque no hay planos (C2).
- x44: sala gigante (96 × 70), Hub; el encuadre de sala la muestra entera con el héroe minúsculo. El mock usaba un recorte. → POLISH (salas enormes).

## Invariantes (después)
- VERIFICADO por mí: test_orient 12/12, test_modes, test_fields 72/72, test_dist_modules 8/8, dist reproducible, merge limpio.
- Aceptado de CC: pasada completa (node 46, regress 365 sin diferencias, zbuf 35, ui con solo los 8 FAIL de base), test_stage_orient_ui 15/15, verifier sin bloqueantes.

## Decisión sobre lo que CC pregunta
Los 3 huecos de cobertura (tests de S1–S4 con la orientación apagada por `EVO_NO_ORIENT`; carga de manifiesto con orient 'on'; salida de dac_stage) no impiden el rasgo → POLISH (regla 5 de la brújula). No se agregan ahora.

## Veredicto
Mergear #66. Pegar C2 (`claude/stage_m3_c2_go.md`).

## Añadido a POLISH
Cobertura con la orientación encendida; carga de manifiesto orient/frame; salida de dac_stage; listas a mano de dac_stage medidas a yaw 180 (quedan obsoletas cuando C2/C3 las hagan por regla); preferFill de S3 por yaw de sala; corte de yaw con reconstrucción de 1–2 s; salas enormes (x44) y salas sin compuerta (6); tile bajo el héroe en rampa.
