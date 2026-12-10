<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v183.md | created_at: 2026-11-09T17:33:42.357029Z -->

# Design pass v183 — PR #82 «ALTURA» (M4c-0) verificado por mí (2026-11-09, ~14:50)

Etiquetas: [U] usuario · [R] revisor (yo) · [Ref] material de referencia · [Repo] código/docs en el repo · [CC] informe de CC.

## 1. Qué pasó
- [CC] entregó el PR #82 (draft, rama `stage-m4c-heights`, cabeza `d10fa4b`): commit 1 `5129bfd` (B′ de Forest: 4 terrazas, torre 68 de gris, 6,88 H) y commit 2 `d10fa4b` (sliders `vScale` y `exag`, neutros). Un FAIL abierto: `test_modes_ui` en «cada control principal cambia la imagen» para `exag`.
- [R] verifiqué el PR por mi cuenta sobre archivos extraídos de `main` (`ac23cdf`) y de la cabeza del PR, fuera del clon.

## 2. Qué verifiqué y cómo [R]
| Afirmación de CC | Resultado | Cómo |
|---|---|---|
| `vScale`: un solo punto en `render.js`; neutro = cámara de hoy | CONFIRMADO | diff leído: `relTo` con `(hh − hF) * vS` (×1 exacto), inverso en `unp` y `panFor`; `cornersAt` usa `relTo(…, 1)` y `E.fitScale` pasa `vScale: undefined`: el ajuste no se mueve; el héroe no se estira (78,2 → 78,1 px) |
| `exag` en sitios de dato, no en terreno | CONFIRMADO | `planes.js` (muro, columnas), `volumes.js` (techos), `objects.js` (`draw` + piezas del detalle del landmark); `props.js` no, porque pasa por `objects.draw` (una sola vez); `exag(hH, undefined)` = identidad |
| Claves de caché y reset | CONFIRMADO | `exag` en `planeKey` y en la de volúmenes; `vScale` solo redibuja; `syncStageUI` recorre `['tilesPerH','heroFrac','vScale','exag']`; Reset y salida de ventana los restauran |
| Manifest `viewer.stage.vScale/exag` solo si ≠ 1 | CONFIRMADO | `viewerBlock()` los escribe con `!== 1`; `applyViewerBlock` los lee con defecto 1 |
| Neutro = hashes idénticos | CONFIRMADO (21 estados) | `tools/ui/m2_hashes.js` sobre `main` y sobre el PR, Playwright: 21 estados, 0 errores de página, JSON idéntico. Además `forest_a`: canvas e info idénticos; `forest_b`: canvas distinto (esperado, B′), info igual |
| Tests de nodo | CONFIRMADO | 16 suites en el PR: `test_stage_cam` 60, `test_cams` 65, `test_stage_exag` 15, `test_planes` 13, `test_props` 17, `test_objects` 8, `test_landmark` 16, `test_volumes` 18, `test_modes`, `test_controls` (115), `test_forest_roles` 27, `test_stage_zones` 15, `test_stage_border` 28, `test_stage_readings` 14, `test_heights` 7, `test_fields` 72: 0 fallos |
| Datos congelados | CONFIRMADO | `height_A.png`, `zones.png`, `path.png`, `poi.png`, `trees_blocked.png`, `manifest.json`: mismo blob git que en `main`; `derive_roles.py --check` OK |
| `regress` (1032 s, 365 imágenes, 0 diferencias) y baterías UI (2385 s, 364 PASS) | NO RE-EJECUTADO | cifras de CC; mis 21 hashes + `forest_a` apuntan en el mismo sentido |
| Capturas de (46, 28) | VISTAS | `neutral` y `vScale 1,15 + exag 1,3`; lámpara «1.2 H» → «1.27 H» (1,2^1,3); con solo `exag` el diff está en la zona del muro y la lámpara, no en el terreno |

## 3. Hallazgos [R]
- **H1 (no bloquea): CC no anunció todos los cambios de expectativas.** La orden decía «cualquier otra expectativa que cambie: PARA y dilo». En la tabla congelada `EXP` de `test_forest_roles.js` cambia más que la torre, solo en B (A idéntica): `noCanon/goals/goalsOff` de la ventana `route3` ([valle, talud E, meseta N]) pasa de «entry gate → highest part», meta (33,3), yaw 90 a «lowest part → highest part», meta (44,11), yaw 270; `plateauN` y `control` bajan la altura de la meta de 6,44 a 4,88 H; `goalsOff.route` / `eastSlope` mueven la meta (43,22) → (44,21); `drops` de las zonas 4, 5 y 6. Son consecuencias mecánicas de bajar la torre (el máximo del mapa), no un síntoma; `goals.B.route` (la ventana de la toma dorada, con meta) NO cambia. Pedir a CC que lo liste en la descripción del PR.
- **H2 (informativo): «la puerta en cuadro» es una posición calculada, no un dibujo.** La captura neutra muestra, de arriba abajo: el muro `planes` de fondo (gris claro), una columna oscura delante, el escalón marrón del terreno y el héroe en el talud; la cima de la torre queda fuera de cuadro. La puerta (0,59, 0,24) es un marcador de las lecturas.
- **H3 (informativo): `vScale` puede hacer aparecer / desaparecer un billboard.** Con `vScale` 1,15 aparece una segunda lámpara junto al héroe que en neutro no se dibuja: es la regla de S4a (una base que no cae sobre su propio tile en la imagen no se dibuja), que depende de la proyección. Es el comportamiento diseñado, pero explica diferencias entre tomas.
- **H4: `m3a_shots_integrada.json`, filas de A** distintas de las commiteadas (valle yaw 90 → 270, meta (8,34) → (51,33)): deriva previa de M3c, no de este PR; CC las dejó como estaban; `EXP.noCanon.A` sigue igual.

## 4. La duda de CC: `test_modes_ui`
- El test abre con planes, props, volúmenes y objetos apagados: `exag` no tiene nada que escalar. `test_stage_heights_ui` (12 PASS) comprueba que con planes encendidos sí cambia la imagen.
- Hay precedente de EXENCIÓN CON NOMBRE en el mismo test: `stageUnits` (S2a) y `stageWindow` (M2c) que verifican lo que el control sí hace en lugar de la imagen.
- [R] recomiendo la exención con nombre `exag`, cuya función enciende planes, comprueba que el canvas cambia y lo restaura. La alternativa (apagar el control cuando no hay nada que exagerar) cambia el diseño que [U] aprobó (los sliders se prueban en vivo siempre) y esconde un control. CLAUDE.md exige el visto bueno de [U] para cambiar una expectativa: pendiente.

## 5. Estado y siguiente
- #82 queda LISTO PARA MARCAR «ready» cuando [U] responda la duda y CC corrija el test (solo `test_modes_ui`, 923 s) y complete la descripción (H1).
- PR «CAPAS» (toma dorada, capas puestas a mano): sale de `main` DESPUÉS de mergear #82 (usa los sliders y B′); prompt pendiente.

► A021 · R1.1 · PR #82 verificado: neutro idéntico (21 hashes + `forest_a`), 16 suites de nodo PASS y datos congelados iguales; tres sitios de `exag`, `vScale` en un solo punto; falta solo la exención con nombre de `test_modes_ui` (necesita el ok de [U]) y que CC liste los cambios de `EXP` de B (la ventana `route3` cambia de orientación y meta).
