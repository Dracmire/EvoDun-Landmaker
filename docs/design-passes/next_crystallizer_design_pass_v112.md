<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v112.md | created_at: 2026-11-04T00:00:45.094605Z -->

# v112 — Test de fuga de S1b vs vista limpia de S2a (3-nov, 21:00)

## [CC] resultado con los cambios sin commit (nada subido)
- `test_window_session_ui.js` (fichero nuevo): 12 PASS, 0 FAIL; las 3 mutaciones rompen su chequeo.
- `test_modes_ui.js` (literales a mano en modos 2 y 4 y legacy; `plan` solo en el ejemplo con ventana): 269 PASS, 0 FAIL.
- `test_modes_leak_ui.js` idéntico a main: 4 PASS, 1 FAIL. La mutación `skipDisplayReset` sí lo rompe (15 de 15 ejemplos heredan tinte y contorno).
- El FAIL: `stage/dac_stage` abre con tinte, contorno y room borders en false; el test de S1b exige room borders true en los 15 ejemplos. La vista limpia de S2a (decisión 1A de v99) apaga room borders a propósito.
- CC propone una excepción nombrada para `dac_stage` en el test de S1b y no sube nada hasta tener OK.

## Mi lectura [R]
- No es una fuga: tinte y contorno están bien apagados; room borders lo apaga el campo `display` del ejemplo, declarado en `src/modes.js`.
- Mi condición 1 de v111 ("el fichero de S1b idéntico a main") era demasiado estricta: no previó que S2a cambia a propósito un valor que ese test fijaba. Probablemente por eso S2a reescribió el fichero.
- Mejor que una excepción por nombre: el estado esperado de cada ejemplo = valores por defecto de `O` + lo que el propio ejemplo declara en `display`. Misma regla para los 15, sin id escrito a mano, y el test se adapta si otro ejemplo declara `display`. La mutación `skipDisplayReset` sigue rompiendo el test por el tinte y el contorno. El valor literal de room borders de `dac_stage` ya lo fija `test_stage_ui.js` (vista limpia), así que no se pierde una guardia independiente.

## Decisión — aprobado con condiciones
1. En `test_modes_leak_ui.js` (cambio mínimo y comentado, referido a S2a): esperado = defaults de `O` + `ex.display` del ejemplo (leído de `E.modes.MODES`). Sin id escrito a mano. Si `display` no es accesible desde ahí, vale la excepción nombrada de CC.
2. Guardia para que el solape no quede muerto: afirmar que `dac_stage` declara `display.roomBorders === false` y que el estado coincide.
3. Demostrar que `skipDisplayReset` sigue rompiendo el test (cifras), repetir los 3 tests, commit solo-test, `git diff 2da7f30 HEAD --stat -- src dist` vacío, push normal al PR #56.
4. Después, S3 a–d.
