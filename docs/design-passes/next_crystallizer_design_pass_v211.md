<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v211.md | created_at: 2026-11-10T22:49:42.180618Z -->

# Design pass v211 — delta 318ad03 del PR #87 (zona única, `heroFrac` 0,11) revisado: cumple lo pedido; el fondo se ve vacío sobre el estrado (2026-11-10, ~20:10)

Etiquetas: [U] usuario · [R] revisor (yo) · [CC] informe de CC · [Repo] código/imágenes del repo.

## 1. Qué entregó [CC]
Commit `318ad03` sobre la rama de #87 (sigue en BORRADOR; base `82367fc`, `origin/main` = `90070d4`, solo docs). 17 archivos, +54 −48 (con `dist/`, `data/packs.js` y 5 capturas). Sin PARADAS. [U] lo pegó al recibir mi delta: la decisión D-j (entrada) queda ejecutada por esa vía (B, zona única).
- `derive_roles.py` y `map1.txt`: zonas 1 NAVE (incluye `G` y `E`), 2 PILLAR, 3 WALL, `maxnode` 3 (hue = id / 4, ids sin hueco); README, CLAUDE.md y los dos tests siguen la zona única; `src/modes.js`: `window: [1]`, `heroFrac: 0.11`; `src/ui.js`: el comentario suelto unido a su línea (−2 / +1).
- Informe de CC: yaw 0 en 5 posiciones, 624 tiles en 1 zona, 0 descartados, 0 escaleras; `planes` muro 64 / columnas 8 / frente 96 / 10 omitidas; `props` 12 antorchas (2,93 %); 8 columnas de `planes`: 4 junto a la entrada (tiles viejos (7, 12), (10, 12), (7, 14), (10, 14), techo 3 H) y 4 en el borde norte ((1, 4), (1, 7), (32, 4), (32, 7) de visor, techo 4,05 H); pérdidas > 25 % por esas columnas 30 / 454, 37 / 451 y 27 / 356 tiles (peor caso 100 %), casi todas en el suelo lateral detrás de las 4 de la entrada.

## 2. Lo que verifiqué yo [R] (`scratchpad/pr87tree` en `318ad03`)
| Qué | Resultado |
|---|---|
| Hashes de canvas | `m2_hashes`: 22 claves, 0 diferencias contra `main`; 11 ejemplos existentes del modo 3 (lienzo + texto de info) y 0 errores de página, 0 diferencias. |
| Estado | Con el trono abierto: `pre` 0, `subs` 8, `terraces` 2, `tilesPerH` 1,5, `heroFrac` 0,11; al salir al modo 2: `pre` 1, `subs` 3, `terraces` 3, `tilesPerH` 2. Tras el trono, `dac_stage` da el mismo texto de info que tras Forest. El lienzo de `dac_stage` tras el trono coincide ahora con el de tras `x4_stage` (6aa1…) y no con el de tras Forest (4078…): ya en `main` las dos secuencias dan lienzos distintos (dependencia de orden previa, no fuga). |
| Datos y build | `derive_roles.py --check` OK; `dist/viewer.html`, `data/packs.js`, `docs/modes.md`, `docs/controls.md` byte a byte de `build.py`. `height.png`, `path.png`, `poi.png` idénticos píxel a píxel a mi copia de v210; `zones.png` difiere solo por la renumeración (esperado). |
| Pruebas | `test_throne_pack` 11, `test_modes`, `test_controls` 115, `test_forest_roles` 27, `test_stage_zones` 15, `test_orient` 23, `test_planes` 13, `test_props` 17 y `test_throne_world_ui` 14 (15 s): PASS. Dibujado 398 / 408 / 404 ms contra Forest B 419 / 439 / 419. |
| Coincide con mi copia | 624 tiles, 0 descartados, 0 escaleras, `Hub` yaw 0, `planes` 64 / 8 / 96 / 10, `props` 12 antorchas. |
| NO reproducido | pérdidas > 25 % de las columnas (30 / 37 / 27 tiles): cifras de [CC]; `regress`, `test_window_session_ui`, `test_modes_ui`: no corridos (pasada de cierre). |

## 3. Hallazgos
1. VACÍO VISIBLE SOBRE EL ESTRADO. En la captura `throne1_on_the_dais.png` el borde superior es fondo (azul oscuro, el color del vacío): mido 9,18 % del cuadro; en la de fuera del eje 1,59 %; en las de eje (3 y 6 tiles), entrada y pasillo 0,00 %. Mi sonda sobre el árbol reproduce 9,18 % con el héroe en (17, 8). El muro del fondo termina por debajo del borde superior con la cámara a 25°. Es el rasgo 3 (el vacío nunca se ve) en el único sitio donde la sala acaba y el héroe mira al muro. No bloquea el Commit 1 (solo el mundo), pero el muro del fondo como volumen del Commit 2 debe medirse con el héroe en el estrado y en el eje a 3 tiles.
2. La cifra de «fondo vacío 3,95 %» de [CC] no es el vacío visible: el test cuenta píxeles del buffer de selección (`pickBuffer`) sin acierto de terreno (alfa ≠ 255) en la posición del eje a 3 tiles; el lienzo dibujado tiene 0,00 % de fondo ahí. Mi pedido solo preguntaba por esa posición; error mío no haber pedido también el estrado.
3. Las 8 columnas de `planes`: las 4 de la entrada caen a ambos lados del arco (donde el par dibuja el parapeto y candelabros; plausible) pero tapan suelo lateral (27–37 tiles con pérdida > 25 % según [CC]); las 4 del borde norte quedan entre el muro y el suelo lateral. Los 6 pilares del par (±5,5 del eje, filas 2 / 6 / 10) siguen sin volumen: las columnas del generador no son los pilares de la sala. Es el material del Commit 2.
4. D-k (segunda línea compartida, `tilesPerH`) y D-l (banda norte a 1,05 H supuesta) siguen abiertas: ninguna cambia en este delta.

## 4. Correcciones a mis propias notas
- v210 §5 y mi delta: «yaw 0 en todo» era cierto, pero omití medir el vacío en el estrado (hallazgo 1).
- v210: la cifra de vacío de [CC] la acepté como medida de cuadro; es del buffer de selección (hallazgo 2).

## 5. Decisiones para [U]
- D-k: aceptar la segunda línea compartida (`tilesPerH`) — recomiendo sí.
- D-l: banda norte a 1,05 H o más baja — por mirar (capturas de `shots/throne1/` en el PR).
- Merge de #87: recomiendo pasar a «ready» y mergear (con el CLAUDE.md que añade el PR, que lo apruebas tú) si aceptas D-k; el vacío del estrado se resuelve en el Commit 2.
- Después: Commit 2 (pilares y muros como volúmenes; criterio del 25 % relajado y declarado solo para pilares; medir el vacío en el estrado y el taponado de las columnas de `planes`).

## 6. Pendientes de [U]
D-k, D-l, merge de #87; la torre del soñador y su clip; subida continua al estrado; 7 sugerencias del Ancla y el cambio de Ancla propuesto; «guardar» (A013–A050); T02; Pages #82; M5; M6; M2d; pasada de cierre completa (la corro yo); PR de investigación de la otra línea (`hd2d_octopath_method.md`, borrador).

► A050 · R1.2 · El delta 318ad03 cumple lo pedido y lo reproduzco (22 + 11 hashes idénticos a main, 14 + 8 suites PASS, yaw 0 en todo el recorrido, 624 tiles, `planes` 8 columnas y `props` 12 antorchas como en mi copia), pero con el héroe sobre el estrado el fondo vacío ocupa 9,18 % del cuadro (la cifra de 3,95 % de CC es del buffer de selección, no del dibujo), así que el cierre del fondo (rasgo 3) queda para el muro como volumen del Commit 2.
