<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v200.md | created_at: 2026-11-10T08:12:33.786707Z -->

# Design pass v200 — delta de #86 verificado: listo para mergear (2026-11-10, ~05:25)

Etiquetas: [U] usuario · [R] revisor (yo) · [Repo] código/docs en el repo · [CC] informe de CC.

## 1. Qué llegó
- [U] pegó a CC el delta `claude/stage_m3_quarantine_d1_delta_go.md`. [CC] informa: commit `df30021` en la misma rama `stage-quarantine-d1` (push normal), PR #86 sigue en borrador, mergeable limpio, 5 archivos, +21 / −5 en total.

## 2. Diff del delta leído por [R] (`df30021` contra `7ec8106`: 4 archivos, 6 / 6 líneas)
- `src/modes.js` (comentario de D1) y README (recuadro): «Rule 9 / Rule 10» → «composition rule (a) / (b)». La etiqueta del ejemplo no cambia.
- `CLAUDE.md`: se añade (d) al final de la misma viñeta: excepción y deuda de `golden_door` (≈ 65 % de billboards, medido el 2026-11-10; aceptada tal cual por [U]; deuda: modelar su pasillo derecho como terreno en vez de tapar ≈ 16 % de pantalla de vacío con billboards; ningún ejemplo nuevo puede pasar el tope). Es el texto del pedido.
- `dist/viewer.html`: regenerado (solo esas líneas).

## 3. Verificación independiente de [R] (cabeza `df30021` contra la base `39645fc`)
- `src/modes.js`: sin el comentario y con la etiqueta normalizada, las 293 líneas son idénticas a `main`: datos, id, orden y cámaras intactos.
- `python3 tools/build.py` sobre el árbol: no deja cambios (dist, `docs/modes.md` y `docs/controls.md` en sincronía).
- `tools/ui/m2_hashes.js` (21 estados, base y cabeza en paralelo): idénticos, 0 errores de página.
- `tools/ui/test_golden_throne_ui.js`: 10 pasan, 0 fallan. `node tools/test_controls.js` (115 entradas) y `node tools/test_modes.js` (6 modos): OK. El PNG commiteado del trono conserva sha1 `cd24710035e6de` (el delta no lo toca).
- NO corrí: `regress`, batería de UI, `test_modes_ui`, `m4c_golden.js` (el delta es texto). Coincide con el informe de CC (21 estados, 10 pruebas, `diff` vacío).

## 4. Observación menor (no bloquea)
- El README atribuye a «(b)» la frase de que las cintas no cuentan como billboards; en CLAUDE.md esa frase está en (a) y (b) habla de geometría. El sentido es el mismo.

## 5. Veredicto
- #86 queda listo para mergear (marcar «Ready for review» y mergear: lo hace [U]; CLAUDE.md lo aprueba él). Con el merge la cuarentena de D1 queda cerrada en el repo.

## 6. Pendientes de [U] (nada ejecutado)
- Mergear #86; aprobar el plan del trono (MAPA 0 de v88 + volúmenes + suelo pintado + tabla de movimiento) y corregir las lecturas del clip; 7 sugerencias del Ancla y el cambio de Ancla propuesto; «guardar» (A013–A039); toma 3 (cueva) en espera; T02; Pages #82; M5; M6 (relieve, deuda desde el 8 nov); M2d; pasada de cierre completa (la corro yo). ◇ T08 sigue abierta.

► A039 · R1.2 · Delta de #86 (`df30021`) verificado por mí: datos de `golden_throne` idénticos, `dist` reproducible, 21 hashes idénticos, 10 pruebas del trono; #86 queda listo para mergear y la cuarentena de D1 se cierra en el repo con la regla (d) de excepción de `golden_door`.
