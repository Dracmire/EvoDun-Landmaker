<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v101.md | created_at: 2026-11-03T05:52:51.230834Z -->

# v101 — Informe de implementación de S2a (revisión parcial: la rama no está en origin)

Origen: [U] usuario, [R] yo, [Repo] código, [CC] medido por CC.

## VERIFICADO por mí
- `git ls-remote origin`: NO existe `stage-s2a` (7b5739b es solo local de CC). `stage-s1b` sigue en 532c195 y `main` en 7baecb2. Sin la rama en origin no puedo leer el diff, los tests ni las capturas. Pedido a CC: empujar la rama (sin PR).
- Geometría de la rampa [R, derivación propia]: una superficie con pendiente s que sube hacia la cámara es visible solo si s < tan(pitch). Cam 6: pitch 25° → s < 0.466. Coincide con el razonamiento de CC.
- Aritmética de CC revisada [R]: salto = 0.56 × terH (de 5.76 a 8 con terH 4, no la terraza completa 4); pendiente = salto / rampDepth = 0.28 / 0.56 / 1.12 para terH 1 / 2 / 4; líneas `round(salto/0.3)` = 2 / 4 / 7.
- Corrección mía: en v100 estimé 2:1 para terH 4 usando la terraza completa como salto; el salto real es 2.24 tiles, 1.12:1. Mi estimación era errónea.

## [CC] sin reverificar
- Implementado (7b5739b): `display` de `dac_stage`, casilla "Medidas en H" (TERRACE_H = 2), sesión de ventana B (10 claves de O + P.terH / P.subH con checkboxes y sliders), Reset, clave nueva `viewer.stage.units` en el manifiesto (no pedida; ausente = activada).
- Tests: `test_modes_leak_ui.js` 12 PASS (21 destinos, 3 mutaciones con nombre); `test_stage_ui.js` 66 PASS (T1 a invarianza de escala); node, controls, modes, fields y stage_cam en verde. En `test_modes_ui.js` cambió el chequeo genérico del botón Reset (prepara un heroFrac distinto).
- Verificaciones completas de S1b y S2a en curso a la vez en la misma máquina.

## Hallazgo de diseño [CC + R]
- A Cam 6 las 4 rampas de la ventana suben hacia la cámara; con terH 2 (0.56) y terH 4 (1.12) superan tan 25° = 0.466 y quedan de espaldas: casi invisibles. A terH 1 (0.28) se ven. Con `rampDepth` máximo 4, terH 4 daría 0.56: sigue oculta. Mantener 0.28 exigiría profundidad 8.
- Consecuencia: con TERRACE_H = 2 H el héroe subirá por transiciones que no se ven. NO VERIFICADO cómo se ve el héroe sobre una rampa oculta.
- Entrada para S3 (regla de orientación): una rampa que sube hacia la cámara solo se lee si pendiente < tan(pitch); si no, hay que usar peldaños u orientarla de lado. Para subir 2 H a Cam 6 hace falta un avance ≥ 2.15 × la subida.

## Decisiones respondidas a CC
1. `rampDepth` no se toca en S2a; va a S3. Límite documentado en README, descripción del PR y una captura del héroe sobre una rampa a terH 4.
2. Capturas: en el repo (`docs/crystallizers/03-stage/shots/`), no en un hilo aparte; para verlas ahora, empujar la rama.

## Pregunta abierta al usuario
¿S3 (transiciones) antes que los bordes (S2)? Recomendación [R]: sí, porque la rampa oculta rompe el recorrido del héroe y los bordes no la arreglan; los bordes no dependen de las transiciones.

## Comprobaciones pendientes en el diff
- `display` y la sesión no tocan nada fuera de `dac_stage` (R7); las dos salidas del selector de modo y de `loadFiles` repuestas antes del reset de S1b.
- El cambio en `test_modes_ui.js` no debilita la expectativa del botón Reset.
- `viewer.stage.units` documentada junto a las demás claves y los manifiestos sin la clave se comportan como antes.
- Las dos verificaciones no comparten árbol de trabajo ni puerto; si un script falla por carga, repetirlo solo.
