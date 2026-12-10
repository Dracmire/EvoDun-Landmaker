<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v119.md | created_at: 2026-11-04T16:39:37.994214Z -->

# next_crystallizer_design_pass_v119 — revisión del arreglo de la fuga de yaw, PR #57 (4-nov-2026)

PR #57, head 31b2fec (sobre 86cfed4). Cambio de src: solo `ui.js`, dos líneas funcionales. Revisado por mí con diff y sondas en una copia desechable del árbol del PR.

## VERIFICADO por mí
- Diff de `ui.js`: (1) `winExit` pone `st.stage.yaw = undefined` en toda salida de la ventana (salvo mutaciones skipYawRestore / skipYawEnd); (2) el viewer block de un manifiesto cargado pone `yaw: undefined` (con mutación skipYawEnd). `winExit` se llama también en `loadFiles` (ui.js:600) antes de aplicar el bloque; `applyScenario` lo llama salvo que el destino sea la propia ventana (`!toWindow`), y en ese caso reasigna `st.stage` con el `yaw` del ejemplo.
- Sonda con manifiesto (viewer.mode rooms, cámara Cam 6) cargado dentro de dac_stage: modo 2, `view().yaw` 0, `st.stage.yaw` indefinido, sesión cerrada. Antes del arreglo daba 180.
- Sonda solo imágenes (mismo orden que el test de CC): modo 3, yaw 0, sesión cerrada, pack `image`. (Mi primera sonda de este caso falló por un artefacto mío: fijaba dos veces la misma lista de archivos y el segundo `change` no cargaba.)
- test_stage_s3_ui.js: 35 PASS, 0 FAIL. test_window_session_ui.js: 13 PASS, 0 FAIL hasta que mi límite de 15 min lo cortó (exit 124); los 3 chequeos nuevos YAW END (con manifiesto, sin manifiesto, mutación skipYawEnd) pasan.

## NO VERIFICADO por mí
- node 39, regress 365/0 diferencias, zbuf 35 (cifras de CC).
- Los 3 últimos chequeos de test_window_session_ui.js (CC informa 16/0).

## Respuestas de CC
- 5a. La ventana conserva 4 transiciones con stairStyle 0: 3 del árbol global (1 fill, 2 cut) y 1 patch (cut, 3 peldaños, 3 columnas, en (19,133); son los 9 tiles solo-en-ventana). Las 4 miran away. Hay 0 enlaces declarados, 0 descartadas, 0 estrechadas. La patch usa profundidad de rampa, no el estilo de 2 peldaños de A1 [R, por el recuento de peldaños; no lo verifiqué].
- 5b. Un manifiesto guardado dentro de la ventana se reproduce a yaw 0 (el bloque que escribe la app no lleva yaw). `viewer.stage.yaw` queda para S5.

## Recomendación
- PR #57 listo para mergear (lo hace el usuario).
- Seguimiento opcional: pasar la conexión patch del slice por el mismo estilo de escalones (S3b), solo si el usuario no quiere esa rampa (1 de 4, away, legible).
- S2 (bordes) sigue esperando (a)/(b)/(a′). Cuando se mergee #57, el GO de S2 parte de ese main y el módulo de bordes usa el yaw real de la cámara.

Siguiente nota: v120.
