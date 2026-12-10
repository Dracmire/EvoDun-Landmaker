<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v95.md | created_at: 2026-11-02T21:06:21.884130Z -->

# v95 (02-nov-2026) — Revisión de la cabeza fb8bfac de S1 (#54)

Entrada: informe de CC (18:05). Leí `origin/stage-s1` fb8bfac contra ba17fbe [Repo, VERIFICADO].

## Lo que cambió
- 4 archivos, +10/−5: `src/ui.js` (2 líneas), `tools/ui/test_stage_ui.js` (+5), README (1 línea) y `dist/viewer.html`.
- Tope de la rueda en el modo 3: `max(4, 2 × st.trackZoom)`. `st.trackZoom` lo escribe el seguimiento.
  - Las dos líneas están dentro de ramas exclusivas del modo 3: `stageOn()` en la rueda, y `stageBeforeDraw`, que sale enseguida fuera del modo 3. La rueda de los otros modos no cambia.
- Chequeo "WHEEL CAP" según CC:
  - Al alejar baja a 3.83; al acercar vuelve a pasar por el zoom de seguimiento (5.90) y se detiene en el tope (11.79).
  - Con la fórmula vieja falla, porque se quedaba en 4.00.
- `verify.sh regress` sobre fb8bfac: PASS, 365 imágenes, 0 diferencias inesperadas.
- `test_stage_ui` da 58 PASS. node, ui y zbuf completos no se repitieron.
- La descripción de #54 ya incluye el camino de la fuga (modo 2 → modo 3 → Diorama 31 legacy) y el diff del caso botón.

## Corrección [R]
CC aclara que entre b0eb3b4 y la cabeza también cambió `src/ui.js`. Es el arreglo de la rueda que pedí en REVIEW 2; mi frase "solo cambia `regress_modes.js`" era cierta para ba17fbe, no para fb8bfac.
El cambio no toca los modos 1 y 2: lo comprobé en el diff y regress da 0 diferencias. Aun así, la suite ui no corrió sobre `ui.js` modificado.
Después del rebase, además de node y regress, deben correr los scripts UI que tocan modos y controles: `test_stage_ui`, `test_modes_ui`, `test_controls_ui`. No hace falta la suite ui completa.

## Estado
- #53 (PR G) sigue sin mergear: `origin/main` = 88a621d. Le toca al usuario.
- Orden: mergear #53 → CC retargetea y rebasea #54, corre node + regress + los 3 scripts UI → el usuario revisa y mergea #54 → S1b (fuga) → paso 0 de S2.
- #54 queda listo para revisión, salvo el rebase.
