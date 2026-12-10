<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v111.md | created_at: 2026-11-03T22:38:39.341092Z -->

# v111 — PR #56 (S2a) abierto; hallazgos del `verifier` (3-nov, 19:37)

## [CC] estado
- PR #56 de S2a abierto, base `main`, cabeza `stage-s2a` = 2da7f30 (commit solo-test del arreglo de v110). Sin mergear.
- Verificación: node 38 PASS; regress 365 imágenes, 0 diferencias; zbuf 35 PASS; ui 1300 PASS + 4 FAIL (los 4 de v110); `test_modes_ui.js` tras el arreglo 269 PASS, 0 FAIL. Sin repetir tras el último commit: `ui` completo, `zbuf`, `shots`.
- Mutación temporal del arreglo (terH visible con unidades ON): la rompe el chequeo "unidades ON: sin terH"; los chequeos 1–3 no, porque siguen a `plan`. Unidades OFF en el ejemplo con ventana: 10 controles (ON + 2: vuelven terH y subH; subH va plegado por el diseño de S2a); el ejemplo legacy da 9.

## VERIFICADO por mí
- PR #56: cabeza = `origin/stage-s2a` = 2da7f30. `git diff 421fd7f origin/stage-s2a -- src dist docs` vacío: `src/`, `dist/` y `docs/` son los que revisé en v102.
- Hallazgo del `verifier` confirmado: S2a sustituyó `tools/ui/test_modes_leak_ui.js` de S1b (32 líneas; mutación `E.modesTest.skipDisplayReset`) por un fichero nuevo (73 líneas; mutaciones `skipDisplayRestore`, `skipUnitsRestore`, `retakeSnapshot`). El gancho `skipDisplayReset` sigue en `src/ui.js:163` pero ningún test lo usa: la mutación nombrada de S1b se perdió. El test nuevo cubre la propiedad solo de forma indirecta (pasando por dac_stage).
- NO VERIFICADO: que el arreglo propuesto deje todo en verde.

## Mi lectura [R]
- Los cambios de `test_stage_ui.js` (lectura 0.50 H → 2.00 H, huella invariante a la escala, room borders ON → OFF) y `test_fields.js` (9 → 10) son consecuencia de decisiones ya tomadas: TERRACE_H = 2 H, vista limpia (v99), clave `viewer.stage.units`.
- El hallazgo "en el modo 2 ningún chequeo de controles de terreno es independiente de `plan`" es real: el "(9)" escrito a mano era la guardia contra un error de `plan` en los modos 2 y 4. Debe volver donde S2a no cambió nada.

## Decisión — aprobado con condiciones
1. Restaurar `tools/ui/test_modes_leak_ui.js` de S1b idéntico a main (`git diff origin/main -- tools/ui/test_modes_leak_ui.js` vacío) y mover el test de sesión de ventana a un fichero propio (solo-test), con sus 3 mutaciones.
2. Registrar el fichero nuevo donde se listan los tests de `ui` (verify.sh, docs) y comprobar que corre.
3. Modos 2 y 4 y ejemplos legacy del modo 3: volver al "(9)" y a la lista de ids a mano; solo el ejemplo con ventana (ON / OFF) se calcula con `plan`.
4. Demostrar: `skipDisplayReset` rompe el test de S1b; las 3 mutaciones rompen el fichero nuevo; `git diff 2da7f30 HEAD --stat -- src dist` vacío; correr ambos ficheros de fuga y `test_modes_ui.js`.
5. Después, actualizar el PR #56 (push normal). El usuario mergea cuando CC avise. Los otros puntos del `verifier` se aceptan.
