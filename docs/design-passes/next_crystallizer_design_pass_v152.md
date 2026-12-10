<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v152.md | created_at: 2026-11-07T18:43:39.635788Z -->

# Pase de diseño v152 (2026-11-07 15:42)

Pedido [U]: «¿qué hago con los PR abiertos?»

## Verificado [Repo, git sobre origin/main 534ee28]
- En main: #57–#64, #66, #67, #68 (merge commits #66–#68 visibles).
- NO en main: #65 (spike mock T, 1 commit 7685ecc; conflicto en `src/modes.js` al fusionar), #69 (P1, ed28bf5, 1 commit; fusiona limpio con main), #70 (P2, b247294; 3 commits: apila P1 + `1d0e7e8` wip + tests/capturas; toca `src/props.js`, `src/roomtypes.js`, `src/shape.js`, `src/ui.js`, 31 archivos).
- No hay PR posterior a #70.

## No verificado
- Estado abierto/cerrado y borrador de cada PR: la API de GitHub no está habilitada en esta sesión (pide credenciales de escritura, que no necesito). Sale de `git`, no de GitHub.
- Qué cambian exactamente las 2 líneas de `shape.js` y `roomtypes.js` en #70 (no revisado; son módulos compartidos con los modos 1 y 2, regla R7).

## Decisión recomendada [R]
1. #69: marcar «Ready for review» y mergear (P1 se conserva en el plan: planos, void → pared, ranuras).
2. #70: cerrar sin mergear, DESPUÉS de #69; no borrar la rama (es el punto de partida del pase de pulido: antorchas en filas, forma por sala, yaw suave, rampas). Antes de entrar, revisión de R7.
3. #65: cerrar sin mergear (el hallazgo está en v141; los ejemplos de mano se retiran en M2).

## Siguiente
M0 (PR de docs y datos) saldrá como #71 o posterior; M2 espera el OK de [U].
