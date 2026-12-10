<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v270.md | created_at: 2026-11-12T18:06:21.018625Z -->

# Design pass v270 — [U] aporta el mapa completo del remake (4F); 4c actualizado; orden de ejecución; estado de los PR abiertos (2026-11-12, ~15:15)

Etiquetas: [U] usuario · [R] revisor (yo) · [CC] informe de CC · [Repo] docs en el repo (PR #92).

## 1. Qué llegó (15:04)
- [U]: D1 «correcto» (lectura de [R] en v269 confirmada: ninguna toma vista supera el límite de billboards; el rojo va como masa sólida con el pie en azul).
- [U] adjunta el MAPA COMPLETO del remake: «Dreamer's Tower – 4F» (601 × 612 px, pantalla de mapa del menú). Hasta ahora el repo solo tenía 3 minimapas circulares (v269 §3).
- Preguntas de [U]: ¿4b o 4c?, ¿qué es `u_frames_dragon_room`?, quiere un orden, y qué hacer con los PR abiertos.

## 2. VERIFICADO sobre el mapa 4F (a vista)
- Tres filas de espacios: arriba, uno a cada lado de un corredor norte-sur con suelo ajedrezado; en medio, sala izquierda, salón central ajedrezado y sala derecha; abajo, tres salas y un salón ancho al sur con borde claro.
- Marcadores: icono rosa de tres círculos (arriba a la izquierda), estrella naranja (sala central de abajo), números 2, 3 y 4 con barra verde en bordes de salas. Su significado NO está verificado; no se interpretan como terreno.
- Los 3 minimapas del repo son recortes de este mapa. El de 0202 (cuatro cuadros oscuros alrededor de una franja ajedrezada, héroe al norte mirando al sur) coincide a vista con la sala inferior derecha del mapa completo (cuatro cuadros oscuros y franja ajedrezada). Lectura de [R] como oráculo; NO se la pasa a CC (es parte de lo que debe encontrar).
- El mapa da la planta (formas caminables); no da alturas, escaleras ni rojo.

## 3. Cambios al 4c (`claude/stage_m6_paso4c_go.md`, versión 2)
- Fuente principal = el mapa completo del remake; los 3 minimapas pasan a ser ANCLAS para ubicar tomas sobre él.
- P1 ampliado: nombrar las habitaciones del remake, ubicarlas en el plano viejo (¿1:1?), ubicar cada toma sobre el mapa, agrupar por habitación; marcadores reportados sin interpretar.
- P3: planta del mapa + alturas, escaleras y rojo de las tomas.
- Criterio nuevo (7): 0143, 0156 y 0202 ubicadas por su minimapa, y la hoja de habitación lo muestra.
- El adjunto pasa a ser `u_extras_4c.zip` (3 fotogramas de [U] sin anotar + `u_remake_map_4F.png`), que sustituye a `u_frames_dragon_room.zip`.

## 4. Orden que se le dio a [U]
1. Pegar en CC el texto de `stage_m6_paso4c_go.md` (versión 2) y adjuntar `u_extras_4c.zip`. NO pegar el 4b (en pausa).
2. Esperar `p4c.zip` y el informe; [R] los lee (primero la tabla de habitaciones: 0137 = 0202; después puntos de referencia contra las tomas).
3. Decidir los PR (abajo).

## 5. Estado de los PR (VERIFICADO con la API REST de GitHub, 15:12)
- **#92** `docs/najimi-floor2-ref` → main, no es borrador, `mergeable: clean`, 2 commits, 16 archivos, solo `docs/…/refs/dq3/` (índice, `old/najimi_tower_floor2.png`, 13 fotogramas y los minimapas). Sin `src/` ni `tools/`. La descripción está desactualizada: habla solo del recorte del mapa viejo y la fila 40 del índice. Sin comprobaciones de CI (no hay).
- **#91** `stage-poi-first` → main, BORRADOR, `mergeable: clean`, 1 commit, 5 archivos (+28/−13): `src/orient.js`, `src/props.js`, `tools/test_orient.js`, `tools/test_props.js` y `dist/viewer.html`. Según su descripción [CC, no verificado por [R]]: hashes idénticos en los 21 estados de `m2_hashes` y los 11 ejemplos del modo 3; `test_orient` 25 PASS, `test_props` 20 PASS; mutantes muertos; `regress` y pruebas de UI no corridos. Sin CI.
- `main` está en `e882c5c` (el merge del #90); ambos PR parten de ahí; sus archivos no se cruzan.
- Recomendación de [R] (la decisión es de [U]): #92: fusionar DESPUÉS del 4c, sin borrar la rama hasta recibir el informe (CC lee las tomas de esa rama con `git archive`); antes, actualizar su descripción (16 archivos: recorte, 13 fotogramas, minimapas). Si [U] quiere que `u_remake_map_4F.png` y los 3 fotogramas suyos queden en el repo, eso es un commit docs aparte de CC en el mismo PR, después del 4c. #91: no tiene relación con el 4c (la copia desechable está en `e882c5c`); es regla de [U] del 2026-11-11, está terminado según su descripción; fusionarlo es decisión de [U] (pasarlo a «listo para revisión»); [R] no revisó la lógica más allá de leer el diff y no corrió las pruebas.

## 6. Pendiente
- [U]: pegar el 4c con el adjunto; decidir #91 y #92; «guardar» (el documento de estado sigue en A108/T19: faltan A109–A137 y T20–T22).

► A135 · R1.3 · D1 confirmado por [U] («correcto»): el rojo va como masa sólida con el pie en azul y el límite de billboards no muerde
► A136 · R1.3 · [U] aporta el mapa completo del remake (Dreamer's Tower – 4F, 601 × 612 px): tres filas de espacios con marcadores sin significado verificado; los 3 minimapas del repo son recortes suyos; a vista, el minimapa de 0202 coincide con la sala inferior derecha (lectura de [R], oráculo, no pasada a CC); el 4c pasa a la versión 2 con el mapa como fuente principal
► A137 · R1.3 · PR abiertos verificados por API: #92 solo docs, limpio, descripción desactualizada; #91 borrador de código (+28/−13, sin CI, pruebas autoinformadas); ninguno afecta al 4c; orden recomendado: 4c primero, #92 después sin borrar la rama, #91 a criterio de [U]
