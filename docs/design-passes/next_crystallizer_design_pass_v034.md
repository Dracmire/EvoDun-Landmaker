<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v34.md | created_at: 2026-10-30T04:56:20.752005Z -->

# Design pass v34 — la cámara es del cristalizador: revisión del banco existente (30-oct 01:55)

Entrada (usuario): la cámara va con el cristalizador; EvoDun solo hereda el pack cristalizador + cámara. No hay que preguntar qué cámara usa EvoDun: se revisan las implementadas y se añade otra solo si hace falta. (Corrige mi pregunta del v33 sobre frontal vs girada.)

## Banco implementado (repo `Dracmire/EvoDun-Landmaker`, `src/ui.js` PRESETS; clone en 88a621d)
| Cam | id | Proyección | yaw | pitch |
|---|---|---|---|---|
| 1 | isoE | ortográfica | 45 | 35 |
| 2 | isoW | ortográfica | −45 | 35 |
| 3 | oblique (default) | ortográfica | 0 | 50 |
| 4 | low | ortográfica | 0 | 28 |
| 5 | top | ortográfica | 0 | 80 |
| 6 | stage | PERSPECTIVA, FOV 30 | 0 (pack puede declarar `stageYaw`) | 25 |
| 7 | classic | oblicua 3/4 (escala suelo 1, altura 1) | 0 | – |

Reglas del repo: banco fijo y discreto, nada personalizado; cada cristalizador declara su cámara por defecto (`docs/concepts/03-crystallizers.md`). Cam 6 es la del cristalizador 3 Stage (HD-2D, hoy "IN REDESIGN"). README del Stage: "Made for Cam 6".

## Hallazgo
- Solo hay UNA cámara en perspectiva (Cam 6) y viene de mis mocks tempranos (FOV 30, pitch 25). Mi medición por punto de fuga del remake DQ3 (v29) da pitch 32°/40°/47°/53° para FOV 30/40/50/60 (±5°), o sea la Cam 6 queda 7° bajo lo medido incluso si el FOV fuera 30, y más lejos con FOV 40–55.
- Render comparativo (mi motor hd.py, sala del trono K=2.4, no el render del viewer): `conv/sheet_cam_bank_vs_remake.png`. A ojo: Cam 6 (pitch 25) deja el muro del fondo dominando y el piso comprimido; A (FOV40/pitch40) y B (FOV55/pitch50) muestran más piso y se parecen más al remake. A y B casi no se distinguen entre sí a este tamaño. NO VERIFICADO: que el render del viewer (dolly, pivote) se vea igual al de mi motor.
- Yaw diagonal (captura 9 de Triangle Strategy): el banco ya lo cubre en ortográfica (Cam 1/2, yaw ±45, pitch 35), no en perspectiva.

## Propuesta (pendiente de OK del usuario; la implementa CC)
1. NO cambiar Cam 6 (la usan el Stage preset, el escenario `x4_stage`, los tests de bolsillo y la regresión de píxeles).
2. Añadir Cam 8 "HD-2D": perspectiva, FOV 40, pitch 40, yaw 0 (candidata A; B = FOV55/pitch50 si el render del viewer prefiere B). Misma mecánica de dolly que Cam 6.
3. Perspectiva con yaw 45 solo si el contrato 2D-HD incluye salas diagonales; hoy no hay evidencia suficiente (1 captura).
4. El cambio de régimen exterior/interior (T2 del v33: héroe ×0.5 y distancia de cámara ×0.5 al cruzar la puerta) es un comportamiento de la cámara en runtime que va en el "Camera contract" del cristalizador, no un preset nuevo.

## Siguiente
Si el usuario aprueba: prompt a CC para Cam 8 y render en el viewer de FOV40/p40 vs FOV55/p50 sobre una sala real, para elegir con el viewer y no con mi motor.
