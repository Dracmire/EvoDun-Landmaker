<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v110.md | created_at: 2026-11-03T21:33:55.439487Z -->

# v110 — S2a: 4 FAIL en test_modes_ui.js (modo 3) y fix de test aprobado (3-nov, 18:32)

## Contexto
- S1b mergeada (PR #55, main = 21a2319). `stage-s2a` subida con merge normal (f126b30, sin force). Verificación completa de S2a en curso (fase `ui`: 614 PASS al reportar).

## [CC] 4 fallos, todos en el bloque "mode 3 stage" de `tools/ui/test_modes_ui.js`
1. Toggle "Show terrain controls (8)" y el test espera "(9)".
2. Un clic en el toggle debe mostrar 9 controles (la lista incluye `terH`).
3. Con los pliegues abiertos, "visibles = main + advanced + common" falla en `terH` (plan fold).
4. "Cada control principal cambia el canvas o la línea de info": falla `stageUnits`.

## VERIFICADO por mí (leí el test y `src/`)
- Causa 1–3: `plan()` de S2a (`modes.js:134`) borra `terH` y `subH` cuando `ctx.stageWin && ctx.stageUnits`; la UI le pasa ese ctx (`ui.js:1073`: `{ modeId, exampleId, floorsView, stageWin, stageUnits }`), pero `test_modes_ui.js:63` llama a `plan` con `{ exampleId, floorsView }` solo → el test espera `terH` visible. Los números "(9)" y la lista de 9 ids están escritos a mano (líneas 80 y 82). Es el comportamiento pedido en v99 (vista limpia + "Medidas en H" oculta terH/subH), no un defecto de `src/`.
- Causa 4: `stageUnits` es un control principal que no cambia el canvas ni la línea de info; cambia qué controles se muestran. Su efecto sí está cubierto en `test_stage_ui.js` (línea 86: visibilidad de terH/subH con la casilla apagada y encendida; líneas 79–91 y 161–162: rederivación, Restablecer, manifest).
- Los 4 chequeos están fuera de las líneas que tocó 276a94b (391–409): no vienen del merge; estaban en 421fd7f. No salieron antes porque la verificación completa de S2a se perdió con el reinicio del contenedor; yo corrí `test_stage_ui` y `test_modes_leak_ui`, no `test_modes_ui` entero.
- NO VERIFICADO: que, tras el arreglo, `test_modes_ui.js` pase entero, ni que la fase `ui` no tenga más fallos al terminar.

## Decisión (revisor) — aprobado con condiciones
1. Solo-test, un commit en `stage-s2a`, push normal; `git diff f126b30 HEAD --stat` debe mostrar solo `tools/ui/test_modes_ui.js`.
2. Fallos 1–3: nada a mano. Calcular lo esperado con `E.modes.plan` y el ctx real de la UI (`stageWin`, `stageUnits`). Conservar la cobertura original en los dos estados: units ON → 8 controles, sin `terH`/`subH`; units OFF (casilla apagada o un ejemplo legacy del modo 3) → 9 controles y `terH` visible.
3. Fallo 4: exención nombrada y comentada (`stageUnits` cambia qué controles se ven, no la imagen; cubierto por `test_stage_ui.js:86`), sin relajar la regla para los demás; el conteo final debe seguir cuadrando.
4. Mutación nombrada (temporal, local): que `plan` deje `terH` visible con units ON debe romper los chequeos 1–3.
5. Repetir solo `test_modes_ui.js`; informar de todos los fallos de la fase `ui` antes de arreglar, para corregir una sola vez.
6. Luego `verifier` y PR de S2a con base `main` (S1b ya está mergeada), sin mergear.
