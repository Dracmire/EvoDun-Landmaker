<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v210.md | created_at: 2026-11-10T21:35:25.628711Z -->

# Design pass v210 — PR #87 (Commit 1 del trono: el mundo de la sala) revisado: sirve; falta un delta de datos para la entrada (2026-11-10, ~18:40)

Etiquetas: [U] usuario · [R] revisor (yo) · [CC] informe de CC · [Repo] código/imágenes del repo.

## 1. Qué entregó [CC]
PR #87 en BORRADOR (rama `stage-throne-world`, commits `2f25b9e` y `c5b395b`; base `main` = `82367fc`; `origin/main` hoy `90070d4`, solo un archivo de investigación). 23 archivos, +382 −12 (incluye `dist/`). Sin PARADAS de la lista.
- MAPA 1: `refs/dq3/throne_aliahan/` = `map1.txt` (17 × 17 tiles viejos, fuente de verdad) + `derive_roles.py` (determinista, `--check`) + 4 PNG de roles + `manifest.json` + README con MEDIDO / SUPUESTO.
- Código compartido (`src/ui.js`): `thronePack` y la fuente `throne`; `pre` guardado en `winEnter` y restaurado en `winExit` como `subs`; `setParam('pre', …)` junto a `subs`; y UNA LÍNEA MÁS que yo no había autorizado: `tilesPerH: sc.tilesPerH !== undefined ? sc.tilesPerH : E.stage.DEF.tilesPerH` (antes siempre el defecto). `src/modes.js`: `throne` en `SOURCES` y el ejemplo `throne_aliahan`. `tools/build.py` + `data/packs.js` (`EVO_THRONE_PNG`), `CLAUDE.md`, `docs/modes.md`.
- Pruebas: `tools/test_throne_pack.js` (11), `tools/ui/test_throne_world_ui.js` (13), `tools/ui/throne_world_shots.js`; 5 capturas en `docs/crystallizers/03-stage/shots/throne1/`.

## 2. Lo que verifiqué yo [R] (árboles en `scratchpad/pr87tree` y `main90tree`)
| Qué | Resultado |
|---|---|
| Alcance | Ningún archivo prohibido tocado (`shape`, `rooms`, `planes`, `props`, `orient`, `contract`, `objects`, `volumes`, `stage`, cámaras); `golden_throne` no aparece en el diff de `modes.js`. |
| Hashes de canvas | `m2_hashes.js`: 21 estados + errores, main contra PR, 0 diferencias. Los 11 ejemplos existentes del modo 3 (lienzo + texto de info), 0 diferencias. Las líneas compartidas son neutras. |
| Fugas | Tras abrir el trono, `dac_stage`, `x4`, `diorama31`, `forest_a/b`, `aurhea`, `golden_*`, `mockt_*` dan el mismo hash que tras otro ejemplo de ventana (en main y en el PR los mismos). `images` depende del origen anterior también en main: no concluyente. Al salir al modo 2: `pre` 1, `subs` 3, `terraces` 3, `tilesPerH` 2 (restaurado). |
| Datos | `derive_roles.py --check` OK; `dist/viewer.html`, `data/packs.js`, `docs/modes.md`, `docs/controls.md` salen byte a byte de `build.py`. |
| Nodo | `test_throne_pack` 11, `test_modes`, `test_dist_modules` 8, `test_stage_zones` 15, `test_forest_roles` 27, `test_stage_cam` 60, `test_controls` 115, `test_orient` 23, `test_planes` 13, `test_props` 17: PASS. |
| UI | `test_throne_world_ui.js`: 13 PASS en 13 s; reproduce 624 tiles caminables (NAVE 576 + ENT 48), 1 región, 0 descartados, 0 escaleras, `planes` muro 64 / columnas 2 / frente 104 (12 omitidos), 8 antorchas, vacío 3,93 %, billboards 2,9 %, dibujado 399–426 ms contra Forest B 429–456 ms. |
| Mapa | Comparado con la mitad SFC del par ampliada: alfombra 7, pilares a ±5,5 (la rejilla ±5), filas de pilares cada ≈ 4,3 (filas 2 / 6 / 10 de la rejilla), parapeto desde la fila 12 con el arco, trono en la fila 3: coinciden. La «banda norte» (suelo claro con borde verde, L) existe en la imagen. |
| NO re-ejecutado | `regress --sample 1/4` (30 imágenes, 192 s), `test_window_session_ui` (30 PASS, 1129 s: pasa del carril de 10 min), `test_modes_ui`: cifras de CC; la pasada de cierre completa la corro yo. |

## 3. Hallazgos
1. ENTRADA MIRA AL MURO. La zona ENT sale `Hub` yaw 180: con el héroe en el pasillo la cámara mira el muro sur y no se ve la sala (captura de CC). En el clip el héroe entra mirando al trono. Prueba en copia mía (NO del PR): con `G` y `E` dentro de NAVE y ventana [NAVE]: `Hub` yaw 0 en todo, 624 tiles, 0 descartados, 0 escaleras, 0 errores; cambia lo que hacen las reglas: `planes` columnas 2 → 8 (frente 104 → 96) y `props` 8 → 12 antorchas; las columnas de 3 H nuevas aparecen junto al pasillo y en las esquinas de abajo (¿cierre lateral que sirve o taponado?: no medido). Corrección solo de datos, sin código. → delta `claude/stage_m3_trono_c1_delta_go.md` (propuesto, NO pegado).
2. Segunda línea compartida (`tilesPerH` del ejemplo). No era la «una línea de `pre`» que [U] aprobó. Efecto: ninguno para los demás (defecto idéntico, hashes iguales). Sin ella no hay escala del remake. Recomiendo aceptarla; es decisión de [U].
3. 2 × 2 px por tile viejo (pedí 1 px por tile viejo con `tilesPerH` 1,5; son incompatibles: un héroe de 0,72 tiles viejos con 1 px por tile pediría `tilesPerH` 0,72 y el control llega a 1,5). Error de mi pedido; CC lo resolvió bien (1 H = 0,75 tiles viejos contra 0,72 medido, +4 %).
4. `heroFrac` 0,12 (valor de mi pedido): el visor da 12,7 % del alto del panel; el remake 43,5 / 376 = 11,6 %. Con 0,11: 11,7 % (medido en el visor). Entra en el delta.
5. Las flechas no respetan el límite de subida: `E.stage.move` solo mira `walkable` (`stage.js` 62–67). Con el héroe a 4 tiles del eje, «arriba» sube la banda norte (frente de 1,05 H) sin escalera (CC lo muestra en su caminata: 6,9 tiles contra 7,0 esperados). Es comportamiento anterior del visor, no del PR; el «sube 5 subniveles» de CC vale para el grafo de la ruta (límite 2 por paso: los pasos de la alfombra y el estrado son de 1).
6. Banda norte a 1,05 H = 5 subniveles: SUPUESTO (el README lo marca). En la imagen SFC se dibuja con un borde fino y en el remake parece un escalón bajo; si fuera de 1–2 subniveles sería caminable y desaparece el frente de 1,05 H. Por mirar.
7. Escalones: 5 subniveles = 1,053 H contra 0,94 H del remake (+11 %); muros 3,47 H (el máximo con `terraces` 2) en lugar de 4 H; parapeto 0,84 H. Aceptable como SUPUESTO declarado.
8. Menor: comentario suelto en `ui.js` (la línea del `setPack('aurhea', …)`); `test_window_session_ui` 1129 s (no repetirlo por PR).
9. Lo que se ve (hoja `rev87_axis3.png`): esqueleto de la sala presente (alfombra de 7 de ancho = ≈ 9,4 H a ojo en la captura, 9,7–11,4 H en el remake; 5 escalones; suelo lateral; muro del fondo oscuro; trono como marcador). Faltan, como corresponde a este commit, pilares, vestido y emblema. Las antorchas de `props` quedan sobre el eje de la alfombra (el remake las pone a los lados): placeholders.

## 4. Correcciones a mis propias notas
- Mi pedido del Commit 1 decía «1 píxel = 1 tile viejo» y `tilesPerH` 1,5: contradictorio (hallazgo 3). Error mío; CC lo resolvió y lo documentó.
- Mi `heroFrac` 0,12 era 9 % mayor que el remake (hallazgo 4).
- Mi expectativa «una sola línea de `ui.js`» no se cumplió (dos), sin efecto en píxeles.

## 5. Decisiones para [U]
- D-j (entrada): A = como está (yaw 180, mira el muro) o B = zona única (yaw 0, mira al trono; `planes` pone 8 columnas y `props` 12 antorchas). Recomiendo B; se juzga mirando las dos capturas de la hoja `rev87_entrance.png`.
- D-k: aceptar la segunda línea compartida (`tilesPerH`) — recomiendo sí.
- D-l: banda norte: 1,05 H como está o más baja (1–2 subniveles, caminable) — por mirar; no entra en el delta salvo que lo decidas.
- Después del delta: pasar el PR a «ready» y mergear (lo haces tú); luego Commit 2 (pilares y muros como volúmenes; criterio del 25 % relajado y declarado solo para pilares).

## 6. Pendientes de [U]
D-j, D-k, D-l; pegar el delta a CC; la torre del soñador y su clip; subida continua al estrado; 7 sugerencias del Ancla y el cambio de Ancla propuesto; «guardar» (A013–A049); T02; Pages #82; M5; M6; M2d; pasada de cierre completa (la corro yo); el PR de investigación de la otra línea (`hd2d_octopath_method.md`, borrador): merge o descarte.

► A049 · R1.2 · El PR #87 reproduce todo lo que declara (21 + 11 hashes idénticos a main, 13 + 11 pruebas PASS, build byte a byte, mapa fiel a la mitad SFC), pero la zona de entrada sale `Hub` yaw 180 y la cámara mira el muro; fundirla en NAVE (solo datos, probado en una copia mía) da yaw 0 en todo, con `planes` en 8 columnas y `props` en 12 antorchas, y quedan por decidir la segunda línea compartida (`tilesPerH`) y la altura de la banda norte (1,05 H supuesta).
