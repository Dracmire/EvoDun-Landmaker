<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v103.md | created_at: 2026-11-03T15:52:55.422055Z -->

# v103 — Verificación completa de S1b (532c195): 2 FAIL en test_modes_ui.js

Origen: [U] usuario, [R] yo, [Repo] código, [CC] medido por CC.

## [CC] resultado de la verificación de S1b
- node: 38 scripts PASS. regress: PASS, 365 imágenes, 0 diferencias inesperadas. ui: 1282 PASS y 2 FAIL, ambos en `tools/ui/test_modes_ui.js`: "manifest without dacShow: the Display toggles (tint, room borders, outline) are untouched by the load" y "manifest dacShow cake with dacAuto false: … the Display toggles are untouched".
- Los dos intentos de CC de arreglar el test fallaron (checkbox deshabilitado en modo 1; fijar `O[k]` después del cambio de modo). El tercero está diagnosticado en un worktree local (`/tmp/claude-0/wt_fix`), sin commit ni push.
- La verificación de S2a corre con el mismo test y mostrará los mismos 2 FAIL.

## VERIFICADO por mí [Repo, `tools/ui/test_modes_ui.js` en origin/stage-s1b, líneas 383–421]
- El bucle captura `before` en modo 2 (tinte y bordes de sala encendidos, contorno = isoOut), después hace `setMode('terrain')` y pulsa el ejemplo "images", y solo entonces carga el manifiesto. Desde S1b, `setMode('terrain')` aplica el primer ejemplo del modo 1 y reinicia tinte, contorno y bordes a los valores por defecto; a partir de la 2.ª iteración el clic en "images" vuelve a aplicar `applyScenario` (ya hay imágenes cargadas). El `after` se compara con un `before` que la carga nunca vio.
- Solo fallan los chequeos que comparan `after` con `before` ('all' y dacAuto apagado). Los de cake / ascension / diorama pasan porque afirman valores absolutos de `after`; su guarda "NOT isolated before the load" sigue comprobando el estado de modo 2, no el de partida de la carga: desde S1b esa guarda es vacía.
- Con el estado por defecto como partida un aislamiento erróneo también se vería (`dacIsolate('all')` enciende tinte y contorno; cake / ascension apagan los bordes), pero partir de un estado no predeterminado conserva la fuerza original del chequeo.
- Es un cambio de comportamiento pedido en S1b (limitación 22), no un defecto de `src/`; el regress de 365 imágenes con 0 diferencias es la prueba que importaba.

## Decisión
Aprobar el cambio de orden en el test, con condiciones (en el bloque a CC):
1. Misma expectativa: `before` no predeterminado (tinte y bordes encendidos, contorno = isoOut), capturado justo antes de `setInputFiles`.
2. Escribir `O[k]` y el `checked` del checkbox a la vez.
3. Aplicarlo a las 4 iteraciones y al caso límite, para que la guarda "NOT isolated before the load" afirme el estado de partida de la carga.
4. Un solo commit solo-test en `stage-s1b`; probar con `git diff 532c195 HEAD --stat` que solo cambia `tools/ui/test_modes_ui.js` (así node y regress de 532c195 siguen valiendo); ejecutar solo ese script.
5. Rebasar `stage-s2a` y comprobar que su `src/` queda idéntico; repetir solo `test_modes_ui.js` en S2a.
6. Luego `verifier` y PR de S1b (sin mergear), con la explicación en la descripción.
