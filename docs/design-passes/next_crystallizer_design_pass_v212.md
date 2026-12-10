<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v212.md | created_at: 2026-11-10T23:18:25.992211Z -->

# Design pass v212 — #87 mergeado, D-k y D-l cerradas; pedido del Commit 2 del trono (pilares y cierre del fondo) (2026-11-10, ~20:30)

Etiquetas: [U] usuario · [R] revisor (yo) · [CC] informe de CC · [Ref] imagen de referencia · [Repo] código del repo.

## 1. Qué decidió [U] (20:16)
- #87 MERGEADO (`main` = `8cac846`; incluye el delta `318ad03` y el `CLAUDE.md` del PR).
- D-k: la segunda línea compartida (`tilesPerH` en `src/ui.js`) se queda.
- D-l: la banda norte (filas 2–3 junto a la alfombra) se queda a 1,05 H.
- Pregunta: «¿uso el mismo prompt?». No: el del Commit 1 (`stage_m3_trono_c1_go.md`) y su delta ya están hechos; el siguiente es el del Commit 2.

## 2. Pedido del Commit 2 (propuesto, NO pegado): `claude/stage_m3_trono_c2_go.md`
- Los 6 pilares como volúmenes S4b (2 × 2 tiles de visor cada uno; esquinas mínimas de visor (6, 4), (26, 4), (6, 12), (26, 12), (6, 20), (26, 20), a comprobar por [CC]; los dos de la fila 2 se apoyan en la banda norte, nivel 5). Altura a probar: 3, 4 y 5 H. Medida mía sobre la mitad derecha del par ampliada [Ref, a ojo]: el pilar cercano sale cortado por el borde superior con la base a ≈ 150 px de él y el héroe mide ≈ 43,5 px, es decir ≥ 3,5 H; el clip da ≈ 5 H ± 1.
- Cierre del fondo (9,18 % de vacío sobre el estrado, hallazgo de v211): dos vías medidas, (a) volumen sobre las celdas del muro norte (ojo a la regla `higher` de `volumes.js` y a que el muro terreno ya mide 3,47 H), (b) más filas de muro al norte en los datos (con la cámara a 25° lo lejano se ve más arriba); [CC] elige la más barata con su motivo.
- Criterio de oclusión declarado y relajado SOLO para pilares: pueden tapar suelo lateral más de 25 %, pero 0 tiles de alfombra, estrado, pasillo y plataforma de entrada; se escribe en el README del trono y en la declaración del ejemplo; `CLAUDE.md` no se edita (propone el texto).
- Fondo visible medido en el CANVAS DIBUJADO en 7 posiciones (eje a 3 y a 6 tiles, pasillo, rellano, fuera del eje, estrado, trono), no en el buffer de selección.
- Las 8 columnas de `planes` (`planes` sigue encendido): [CC] informa dónde caen y qué tapan con los volúmenes declarados; no decide.
- Pruebas y carril: `test_throne_world_ui` ampliado, hashes (solo `throne_aliahan` puede cambiar), capturas en `shots/throne2/`; sin `regress` ni baterías largas.
- Paradas: tocar `shape` / `rooms` / `planes` / `props` / `orient` / `contract` / `objects` / `volumes` o cámaras; apagar una regla; cambiar la huella caminable; ningún volumen cierra el fondo sin tocar código; un pilar tapa alfombra / estrado / pasillo a las 3 alturas.

## 3. Observación mía (no cambia nada)
Mirando de cerca la mitad derecha del par [Ref]: a la izquierda de la alfombra, en el extremo norte, el suelo morado parece continuo con el del resto de la sala (el borde de piedra en L rodea el estrado, no una banda lateral); la banda a 1,05 H de MAPA 1 sale de la mitad SFC (suelo claro con borde verde) y su altura es SUPUESTA. [U] decidió dejarla; si en las capturas del Commit 2 el lateral norte se ve demasiado alto frente al remake, es un ajuste de una cifra de datos (`map1.txt`), no un rediseño.

## 4. Pendientes de [U]
Pegar el pedido del Commit 2 a CC; la torre del soñador y su clip; subida continua al estrado; 7 sugerencias del Ancla y el cambio de Ancla propuesto; «guardar» (A013–A051); T02; Pages #82; M5; M6; M2d; pasada de cierre completa (la corro yo); PR de investigación de la otra línea (`hd2d_octopath_method.md`, borrador).

► A051 · R1.2 · #87 mergeado con la segunda línea compartida (`tilesPerH`) aceptada y la banda norte a 1,05 H conservada; el Commit 2 pide los 6 pilares como volúmenes (probar 3 / 4 / 5 H; el pilar del remake sale cortado por el borde, ≥ 3,5 H), cerrar el 9,18 % de vacío del estrado con muro como volumen o más filas de muro, y un criterio de oclusión relajado y declarado solo para pilares.
