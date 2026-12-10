<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v97.md | created_at: 2026-11-03T02:17:34.835222Z -->

# v97 (02-nov-2026 23:16) — Revisión de S1b (stage-s1b, 532c195)

## Estado [Repo, VERIFICADO]
- `main` = 7baecb2: #54 (S1) mergeado por el usuario.
- `stage-s1b` = 532c195, 1 commit sobre main, sin PR abierto. CC espera el `verify.sh node ui regress` (~3 h) y el verifier para abrirlo.

## Diff leído (9 archivos, +74/−16)
- `src/ui.js` (+3):
  - `O0` guarda los valores de arranque de `typeTint`, `dioOutline` y `roomBorders`.
  - En `applyScenario`, todo ejemplo con `mode.id !== 'rooms'` restaura esos tres y sus checkboxes, antes de la rama del modo 2.
  - Hook de mutación `E.modesTest.skipDisplayReset`.
  - El modo 2 no cambia; `dac_stage` vuelve a fijar lo suyo después.
- `tools/ui/test_modes_leak_ui.js` (nuevo):
  - Visita el modo 2 antes de cada uno de los 15 ejemplos de los modos 1, 3, 4, 5 y 6 (4 con salas) y exige los valores por defecto en el estado y en los checkboxes.
  - Comprueba que el modo 2 conserva su tinte y su contorno.
  - Con la mutación, 12 de 15 heredan y el chequeo falla.
- `tools/ui/regress_modes.js` + `verify.sh`:
  - main (con la fuga) se fotografía con `--fresh`.
  - El árbol nuevo fotografía los legacy en la misma sesión, después del modo 2, y deben igualar las imágenes de main en sesión nueva.
  - Eso además detectaría cualquier otra fuga de estado del modo 2 hacia los legacy.
- `CLAUDE.md`: limitación 22 marcada como FIXED.
- Recortes main/S1b de los dos ejemplos del modo 4 con salas. Vi `real_default`: a la izquierda, el lavado naranja heredado del modo 2; a la derecha, los colores de nivel normales. Es lo esperado.

## Revisión [R]
Cumple el GO de S1b (puntos 1–5). No hay nada que corregir.
- **Panel legacy sin modos:** según CC no filtra, porque ningún escenario toca esos toggles ahí. Lo dedujo del código y lo dejó escrito en la cabecera del test. Riesgo bajo; se acepta.
- **Cambio de comportamiento que el usuario debe conocer:** en los modos 1, 3, 4, 5 y 6, cualquier clic en un ejemplo vuelve a poner tinte, contorno y bordes de sala en sus valores por defecto. Pasa también si el usuario los había activado a mano en ese modo. Es la misma regla que ya sigue el modo 2 ("re-clicar un ejemplo da siempre el mismo aspecto").
- **Pendiente:** el resultado de regress debe ser 0 diferencias. Si no lo es, hay otra fuga de estado del modo 2 y se reporta antes de abrir el PR.

## Siguiente
CC abre el PR de S1b con los resultados de verify y del verifier; el usuario lo mergea. Luego, el paso 0 de S2. Faltan tres decisiones previas:
1. vista limpia en el modo 3;
2. calibración de terH en H;
3. lista única de tipos de borde.
