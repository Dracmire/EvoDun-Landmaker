<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v123.md | created_at: 2026-11-05T00:38:16.947533Z -->

# next_crystallizer_design_pass_v123 — PR #58 (S2), revisión final (4-nov-2026)

Head revisado: 3401a6f (e583fb2 + 3401a6f sobre 798a6d7). Cambio de src desde mi última revisión: una línea en `syncStageUI()`.

## VERIFICADO por mí
- Diff de src: `syncStageUI()` pone `#stageBorder.value = st.stage.border || 'off'` (con mutación skipBorderSelectSync). Mínimo y correcto.
- Sonda: con Island activo, pulsar dac_stage otra vez deja select 'off', st.stage.border 'off', sin borde en la forma. Antes del arreglo el select seguía en 'island'.
- `tools/ui/test_stage_border_ui.js` ejecutado por mí: 17 PASS, 0 FAIL (incluye el caso nuevo y su mutación).
- Causa del bug (b) coherente con el código: `stageOn()` = `modeId === 'stage' && st.stageRooms.length > 0` (ui.js:721); `st.stageRooms` y `st.hero` solo se reinician en `applyScenario` (línea 158) y en el estado inicial (línea 38), no en `loadFiles`. Reproducido por mí antes, en el árbol de #57 (31b2fec = main c705e38), con un manifiesto sintético mode 'stage' sin rooms.
- Verificación aparte de CC (no repetida por mí): node 40 scripts, regress 365/0, zbuf 35, window session 27/27, stage_ui 73/73.

## Correcciones pedidas
- El README dice que el bug (b) fue "reported by the user on main after #57". Es incorrecto: lo encontró mi revisión con un manifiesto sintético y se reprodujo en el árbol de #57. Se corrige en el PR de polish (el apartado se reescribe de todos modos al arreglar el bug).

## Recomendación
- Mergear #58 (lo hace el usuario).
- Siguiente PR pequeño, polish-1: arreglo del bug (b) (la carga termina el estado de ventana por completo, guarda en `stageText()`), corrección del README y STEP 0 (solo lectura) de la rampa patch del slice.
- Orden sugerido [R]: polish-1 → S4 (objetos/landmark en H) → S5 (JSON de tratamiento; `viewer.stage.yaw` y `viewer.stage.border` con efecto al cargar) → S6 (calibración de TERRACE_H, tilesPerH y TH_borde) → S2b (ARENA, CIMA, QUEBRADA½, MIRADOR½). Motivo: S2b multiplica las hipótesis de TH antes de calibrarlas y cuesta 90–120 niveles por tipo.
- Decisión pendiente del usuario: el orden de lo que sigue.

Siguiente nota: v124.
