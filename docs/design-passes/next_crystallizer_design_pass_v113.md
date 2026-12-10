<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v113.md | created_at: 2026-11-04T00:54:45.541190Z -->

# v113 — PR #56 (S2a) listo para mergear (3-nov, 21:48)

## [CC] push 5563180 al PR #56 (push normal, 2da7f30..5563180)
Fuga de S1b 6 PASS; sesión de ventana (`test_window_session_ui.js`, fichero nuevo) 12 PASS con sus 3 mutaciones; `test_modes_ui.js` 269 PASS; `git diff 2da7f30 HEAD --stat -- src dist` vacío; el fichero de fuga difiere de main en +9/−4.

## VERIFICADO por mí
- Cabeza del PR #56 = `origin/stage-s2a` = 5563180. Cambios desde 2da7f30: solo `CLAUDE.md`, README del stage y 3 ficheros de `tools/ui` (`src/` y `dist/` sin tocar).
- Corrí el test de fuga (rama stage-s2a): 6 PASS, 0 FAIL. Con la mutación `skipDisplayReset` fallan 14 de 15 ejemplos.
- CORRECCIÓN al informe de CC, que lo da al revés: el ejemplo que NO falla es `dac_stage` (los fallan incluyen `diorama31_stage` y `x4_stage`). Causa [Repo]: la rama `sc.stageHero` de `applyScenario` (ui.js, bucle sobre `DISPLAY_KEYS`) pone las 10 teclas a `display` o a los valores por defecto de `O`, incluidos tinte y contorno; es un segundo reinicio independiente del de S1b. No es un defecto: `dac_stage` queda protegido por S2a y su guarda del test de fuga (estado tras visitar el modo 2) lo comprueba. Los otros 14 ejemplos siguen protegidos por el reinicio de S1b.
- NO VERIFICADO: `tools/verify.sh ui` recoge el fichero nuevo (lo afirma CC); `ui` completo, `zbuf` y `shots` no se repitieron tras los commits solo-test (con `src/` y `dist/` iguales a 2da7f30 no deberían cambiar).

## Estado
PR #56 sin mergear, a la espera del usuario. Siguiente: informe de S3 a–d (en curso en CC). Orden: S2a → bordes → S3.
