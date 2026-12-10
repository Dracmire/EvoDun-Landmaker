<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v224.md | created_at: 2026-11-11T06:58:37.926587Z -->

# Design pass v224 — [U] pregunta «¿qué hago con #90?» y pasa el informe del commit `83fba6b` (2026-11-11, ~03:57)

Etiquetas: [U] usuario · [R] revisor (yo) · [CC] informe de CC · [Ref] imagen de referencia · [Repo] código del repo.

## 1. Qué hizo [CC]
Commit `83fba6b` en `stage-throne-dress` (adenda de v223): sección 13 de `test_throne_world_ui.js` con la caminata (45 fotogramas: 33 de 0,5 tile de y = 23 a 7 + 12 de 0,25 entre y = 9 y 5), criterio del eje a 35 % con la causa en el comentario, `throne_world_shots.js --walk` (GIF y hoja de contacto), textos de `modes.js` y README limpios, el prisma blanco anotado en la lectura de composición. 43 PASS; ningún hash fuera de `throne_aliahan`.

## 2. Mi reproducción (árbol de `83fba6b`, scratchpad `pr90c`; baseline `pr_main` = `main` `2c4eb33`)
| Qué | Resultado |
|---|---|
| Diff frente a `14615c2` | solo pruebas, README, 2 líneas de comentario en `modes.js`, `dist` y el GIF / la hoja; ningún dato |
| Build / pack | `tools/build.py` no cambia nada; `derive_roles.py --check` ok |
| Node | `test_throne_pack` 11, `planes` 19, `props` 17, `objects` 18, `controls` 115, `modes` 6 modos, `dist_modules` 8: todo verde |
| `test_throne_world_ui` | 43 PASS, 234 s |
| Hashes de ejemplos (`ex_hash87`, 28) | idénticos a `14615c2`; frente a #90 solo «after throne → images» (T13) |
| `m2_hashes` (22 estados) | `main` frente a `83fba6b`: idénticos |
| `regress` (33 imágenes) | `main` frente a `83fba6b`: 0 difieren |
| `test_modes_ui` | 270 PASS (794 s) |
| `test_modes_leak_ui` | 6 PASS (375 s) |
| `test_golden_throne_ui` | 10 PASS |
| `test_stage_objects_ui` | 31 PASS (había salido con código 1 en mi pasada de #90 por falta de `tools/ui/.cache/maps` — generado con `tools/ui/gen_maps.py`, determinista; no era un fallo del código) |
| `test_window_session_ui` | 30 PASS (933 s; con la misma caché) |
| Hoja de contacto de CC | consistente con mi caminata de 33 fotogramas (v222–v223) |
Veredicto: la pasada de cierre que dejé pendiente desde v218 queda hecha; #90 es mergeable en cuanto al código.

## 3. Estado en GitHub (solo lectura; no toqué nada)
- PR #90: borrador, `mergeable` limpio, **base `stage-throne-volumes`** (rama vieja, sigue en 8f0d053), 3 commits, 46 archivos. #89 ya está en `main` (merge commit `2c4eb33`, que contiene 8f0d053). Contra `main`: 3 commits propios, 48 archivos, simulación de merge sin conflictos.
- Descripción desfasada (habla de «stacked on #89», 6 cintas, pasadizo, 33 PASS, «not run»). Nueva descripción redactada: `pr90_nueva_descripcion.md`.
- Sin comprobaciones automáticas en el commit (0 check-runs).

## 4. Pasos recomendados para [U]
Cambiar la base a `main` → pegar la descripción nueva → «Ready for review» → mergear con merge commit (como #88 y #89) → aplicar `CLAUDE.md` (#89, #90 y la línea del 35 %) → borrar la rama vieja.

## 5. Pendientes de [U]
Lo de §4; T15 (aspecto 2D-HD); Ancla v2 y las 7 sugerencias, T02, M5, M6, M2d, T05 / T11, T13, T14; Commit 4 (tabla de movimiento).

► A066 · R1.2 · Pasada de cierre de #90 hecha sobre `83fba6b`: build, 8 baterías de nodo, 43 + 270 + 6 + 10 + 31 + 30 PASS de UI, 22 estados `m2` y 33 imágenes `regress` idénticos a `main`; el PR queda mergeable pero con base obsoleta y descripción desfasada (descripción nueva redactada).
