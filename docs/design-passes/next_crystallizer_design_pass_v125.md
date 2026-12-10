<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v125.md | created_at: 2026-11-05T05:44:27.870449Z -->

# next_crystallizer_design_pass_v125 — PR #59 (polish-1), revisión parcial; la "rampa patch" no existe (5-nov-2026)

Origen: [U] usuario, [R] yo, [Repo] código, [CC] informe de CC.

## PR #59 (borrador), cabeza 8b79b51 — A (bug b) y B (README)
### VERIFICADO por mí (diff y sonda, no ejecuté sus tests)
- Cambios respecto a main: `src/ui.js` (3 líneas), `dist/viewer.html`, README del stage, `tools/ui/test_window_session_ui.js`.
- `loadFiles`: tras `winExit()` y antes de `imgs.splice(...)` pone `st.stageRooms = []; st.stageIdx = 0; st.hero = null; st.focus = null; st.stageClamp = null`, con mutación `skipStageStateEnd`. Va después de decodificar todo, así que una carga fallida no reinicia nada.
- `stageText()`: `S.roomMap && i < S.roomMap.length ? S.roomMap[i] : 0`.
- `window.__evo` gana la clave `stageOn` (gancho de prueba; sin efecto en la app).
- Entre 37cb2c6 (sobre el que corre la pasada completa de CC) y 8b79b51 solo cambian: la línea de `stageText()` (+ su `dist`) y una línea del test. La pasada sigue siendo válida salvo esa línea.
- README: bug (b) reescrito como "FIXED", atribución corregida (lo encontró la revisión con un manifiesto sintético; reproducido en el árbol de #57).
### NO VERIFICADO
- Ejecución de los tests (30/30 `test_window_session_ui.js`, node 40/0 en 673 s son cifras de CC). `regress`, `zbuf`, `verifier`, segundos por parte: pendientes en CC.
- `test_backdrop_ui.js` (6 checks "HARD RULE", 1 píxel interior en el piso 2): CC sospecha del Chromium (1243 frente a 1194). El diff no toca backdrop ni render. Decisión: compararlo contra origin/main en el mismo entorno, solo ese script.

## C (STEP 0 de la rampa patch): CORRECCIÓN MÍA
- En v119 (5a) escribí que la transición patch "usa profundidad de rampa, no el estilo de 2 peldaños de A1" [R, por el recuento de peldaños; no lo verifiqué]. Ese recuento no demuestra una rampa. CC midió lo contrario y yo lo repetí con una sonda propia en el árbol de #59.
- VERIFICADO por mí en `dac_stage` (S.stairs; alturas en tiles; terH 4):
  - `stairInfo.style = 'steps'`; 4 gates, 4 colocadas, 0 descartadas, 0 estrechadas.
  - Transición 0 (fill): 4.88 → 5.76, 6.507, 7.253 → 8 (sube 3.12). Transición 1 (cut): 5.76 → 6.507, 7.253 → 8 (2.24). Transición 2 (la "patch", cut): 9.76 → 10.507, 11.253, 12 → 12.88 (3.12). Transición 3 (cut): 9.76 → 10.507, 11.253 → 12 (2.24).
  - Alzado por peldaño 0.747 tiles = 0.187 terH en las cuatro. Las de 3 peldaños (0 y 2) salvan 3.12; las de 2 (1 y 3), 2.24. No hay rampa en ninguna.
  - Lo que sí distingue a la patch: su pase es `patch: true`, su `site` es una alternativa de la puerta (`{a:7067,b:7200}`) y su conexión es `kind 'patch'` con estado `recomputed`. No cambia la geometría.
- Consecuencia: el punto de polish "rampa patch por escalones (S3b)" no tiene objeto. El usuario lo aceptó sobre mi afirmación, no sobre algo que viera. Se retira, salvo que vea una rampa en el visor y diga dónde.
- NO VERIFICADO: cómo se ve esa transición en pantalla (no miré la imagen) y el sistema de coordenadas de la patch (CC da (16,132)-(16,133); mi sonda, en coordenadas de la ventana, (18,53)→(18,57); no sé si son dos marcos distintos).

## Siguiente
- CC termina la pasada, reejecuta `test_window_session_ui.js` y `test_stage_ui.js` por la guarda, compara `test_backdrop_ui.js` con main. Luego reviso la cabeza final y recomiendo merge si todo cuadra.
- Orden pendiente de confirmar por el usuario: S4 → S5 → S6 → S2b.
- Siguiente nota: v126.
