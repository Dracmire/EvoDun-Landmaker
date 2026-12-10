<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v102.md | created_at: 2026-11-03T06:47:42.393909Z -->

# v102 — Revisión de S2a (stage-s2a, 421fd7f)

Origen: [U] usuario, [R] yo, [Repo] código, [CC] medido por CC.

## Veredicto
Cumple el GO de S2a (puntos 1–6) en lo que puedo verificar. Nada que corregir antes del PR.

## VERIFICADO por mí [Repo, árbol propio de origin/stage-s2a]
- La rama está en origin y apila sobre `stage-s1b` (532c195). 30 archivos, +271 / −65; en `src/`: `controls.js`, `fields.js`, `modes.js`, `stage.js`, `ui.js`.
- Alcance (R7): `display` solo lo declara `dac_stage`; `winEnter` / `winExit` actúan solo si el destino es `sc.stageHero` o hay sesión abierta; el cambio de `plan()` en `modes.js` está condicionado a `mode.id === 'stage' && ctx.stageWin`; `fields.js` valida `units` como booleano.
- Salidas: `applyScenario` repone al principio (antes del reset de S1b y antes de aplicar el destino); `loadFiles` y `applyExample` ("Your images" sin ficheros) también. El manifiesto sin `units` mantiene la casilla y, si está activada, deriva con el `tilesPerH` cargado.
- Corrí yo `tools/ui/test_stage_ui.js`: **71 PASS, 0 fallos** (2 m 12 s), con los 5 chequeos de manifiesto que CC aún no había ejecutado y las mutaciones. Corrí `tools/ui/test_modes_leak_ui.js`: **12 PASS, 0 fallos** (16 m), 21 salidas, 3 mutaciones con nombre (`skipDisplayRestore`, `skipUnitsRestore`, `retakeSnapshot`) cada una hace fallar su chequeo; la ejecución sin mutación sale limpia.
- `python3 tools/build.py` no cambia `dist/viewer.html` (en sincronía).
- Capturas revisadas (sala 17 a terH 4; rampa a terH 1; héroe sobre la rampa a terH 4): la vista limpia no tiene líneas naranjas ni parches; la terraza de 2 H se lee como acantilado alto con peldaños de sub-terraza; a terH 4 la rampa no se ve y el héroe queda en el hueco de la línea del acantilado; a terH 1 la rampa se ve (peldaño claro bajo el héroe). El readout dice "terrace step 2.00 H".
- Cambios en tests genéricos: `test_modes_ui.js` solo prepara el botón Reset con otro heroFrac; el chequeo sigue exigiendo que cada control principal cambie el canvas o la info. `test_fields.js` añade `units` a los casos válidos e inválidos.
- README 03-stage documenta el límite de las rampas bajo Cam 6 con las cifras (terH 1 → 0.28, terH 2 → 0.56, terH 4 → 1.12 frente a tan 25° = 0.466) y la regla para S3.

## NO VERIFICADO
- Regress con 0 diferencias en los demás modos y la suite completa: corren en CC (horas).
- Cómo se ve el héroe en movimiento sobre una rampa oculta: sus pies usan la altura del nivel del tile, no la superficie de la rampa [CC]; en la captura estática no se aprecia.
- Borde menor: `applyScenario` ejecuta `winExit` antes de `selectSource`; si la carga del nuevo origen fallara, la sesión ya habría terminado y la vista seguiría en `dac_stage`. No alcanzable con los orígenes actuales. No tocar ahora: invalidaría la verificación en curso.
- "Reset" del bloque Stage se parece al "Reset view" de la barra superior. Para el pase de UX del final.

## Decisión pendiente del usuario
¿S3 (transiciones: rampas y peldaños en H) antes que los bordes? Recomendación [R] sin cambios: sí.
