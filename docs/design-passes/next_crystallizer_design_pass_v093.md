<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v93.md | created_at: 2026-11-02T07:26:42.736486Z -->

# v93 (02-nov-2026) — Revisión del avance de S1 (CC, 04:25)

Entrada: informe de avance de CC. La rama `stage-s1` está apilada sobre `dac-v2-pr-g` y no está publicada: `origin` no la tiene, así que no pude leer el diff. Todo lo que sigue es VERIFICADO por los tests de CC, no por mí.

## Lo que informa CC
- `test_stage_cam.js` (60 comprobaciones):
  - near/hero 1.39 y far/hero 0.60 desde la proyección del viewer, sin diferencia de convención;
  - sin `view.focus`, la cámara es byte-idéntica a la de PR G (hash golden de 432 números).
- `test_stage_ui.js` (56 comprobaciones):
  - T1: terreno de `dac_stage` = `real_chain5` neutro;
  - T2: 0 diferencias en los 2911 tiles de `low6`;
  - T3: el ciclo 2 → 3 → 2 deja la cadena y el plan intactos;
  - las 6 mutaciones fallan cada una su chequeo nombrado.
- `low6` tiene salas con 3 o más salidas (la 20 con 5, la 27 con 6). La lista se mantiene.
- Decisiones de CC:
  - `src/stage.js` nuevo; `contract.js` intacto;
  - en el modo 3, la rueda parte del zoom de seguimiento (~5.9×) sin recortarlo a 4;
  - `tools/ui/regress_modes.js` añadido a `verify.sh` (modos 1 y 2 y los legacy del 3 contra main, más el ciclo 2 → 3 → 2);
  - hooks `E.stageTest`.
- Cambio en un test existente: `test_modes_ui.js` gana un caso para controles de tipo botón; según CC, la expectativa no cambia.
- Capturas en `docs/crystallizers/03-stage/shots/`. Es la misma convención que `02-room-types/shots/` (comprobado en el repo); son salidas del viewer, no capturas de referencia.
- Pendiente: verify de PR G, tiempos sin carga, `verify.sh` y `verifier` sobre S1, PRs.

## Revisión [R]
Va bien encaminado. No hay nada que corregir del diseño. Faltan confirmaciones de puntos del GO que el informe no menciona:
1. **Tamaño del héroe** (GO 3): centro 3D ±1 px y altura dibujada ±2 % para heroFrac 0.10/0.14/0.17, tilesPerH 2 y 3, dpr 1 y 2. Faltan los números.
2. **Suspensión sin salto** (GO 7): falta el chequeo "un paso de rueda tras el seguimiento = un factor de rueda alrededor del mismo foco" y su nombre.
3. **Rango de la rueda en el modo 3**: falta decir cuál es el tope ahora; sin recorte tiene que haber uno.
4. **Notas** (GO 9 y 10): la fuga legacy de tint/outline en las limitaciones de CLAUDE.md y la nota del Pocket en el modo.
5. **Cambio en `test_modes_ui.js`**: la regla del repo pide aprobación del usuario para tocar tests. Recomiendo aprobarlo con dos condiciones:
   - el diff va en la descripción del PR;
   - una mutación: un botón que no cambia nada tiene que hacer fallar el chequeo, para que el caso nuevo no sea un pase gratis.
6. **Revisión visual** (regla de CLAUDE.md): falta una nota de lo que se vio en las 5 capturas y de lo que no se comprobó.

## Decisiones de CC aceptadas [R]
`src/stage.js`; rueda desde el zoom actual (con tope); clamp en ejes de cámara; `regress_modes.js`; capturas en `shots/`.
