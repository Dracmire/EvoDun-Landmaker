<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v127.md | created_at: 2026-11-05T14:54:23.626335Z -->

# next_crystallizer_design_pass_v127 — PR #59 listo para mergear; STEP 0 de S4 (5-nov-2026)

[U] 11:40: "ok, procede con tu orden" (S4 → S5 → S6 → S2b, v126). CC cerró #59.

## PR #59 (polish-1), cabeza 3fdc95c
### VERIFICADO por mí
- Tras 8b79b51 (la versión que revisé) solo cambia `docs/measurements.md` (+5 líneas); `src/`, `dist/` y `tools/` quedan idénticos.
- Los 8 fallos de entorno que CC documenta (test_backdrop_ui 6, test_pick_ui 2) NO los causa #59 ni ninguno de S1–S3: los reproduje en este contenedor sobre 88a621d (merge del PR #52, anterior a S1): test_pick_ui 26 PASS / 2 FAIL (148 s, mismas 2 líneas que en main 585f4e3) y test_backdrop_ui 93 PASS / 6 FAIL (499 s, mismas 6 líneas del piso 2).
- El Chromium de este contenedor es el mismo 1243 (`/opt/pw-browsers/chromium-1243`). Por eso mi corrida no es independiente de la hipótesis del entorno: confirma que los fallos son anteriores y reproducibles con 1243, no que el Chromium sea la causa (no hay 1194 para comparar). Coincide con la corrección de CC en `docs/measurements.md`.
### Cifras de CC (no repetidas por mí)
- node 40 scripts, 673 s; regress 365 imágenes 0 diferencias, 1033 s; zbuf 35, 102 s; ui 1379 PASS / 8 FAIL, 7705 s (≈ 2 h 8 min); `test_window_session_ui` 30/30.
- Un solo `verifier` con el diff entero: sin expectativas cambiadas ni umbrales relajados.
### Recomendación
- Mergear #59 (lo hace el usuario).

## Cadencia [R]
- `ui` es el cuello de botella: 7705 s frente a 1033 de regress. `part_ui` de verify.sh corre ~39 scripts en serie y no anota los segundos por script, así que no se sabe cuáles son los lentos. Hipótesis: unos pocos scripts (window_session, modes, backdrop ≈ 500–600 s) dominan.
- La pasada anterior "murió en silencio" (29 de ~39 scripts). Hipótesis mía, no verificada: un proceso lanzado en segundo plano con nohup o & se detiene poco después de que termine la respuesta; la herramienta de ejecución en segundo plano con timeout largo sí sobrevive.
- Propuesta opcional (PR pequeño de herramientas): `verify.sh` anota segundos por script y acepta `--only <glob>`; permite aplicar la política (solo los tests afectados) sin tocar a mano.

## STEP 0 de S4
- Prompt en `claude/stage_m3_s4_prompt.md`. Solo lectura. Alcance: inventario de objetos, fuentes, clases y reglas, landmark en transición, escala y pintado, solapes, plan en sub-pasos S4a (billboards en H + `h` del pack), S4b (volúmenes), S4c (landmark).
- Hallazgo a confirmar: con measures-in-H, `TREE_H` = 2.2 terH = 4.4 H (terH = 2·tilesPerH tiles). Cálculo mío, sin medir en pantalla.

Siguiente nota: v128.
