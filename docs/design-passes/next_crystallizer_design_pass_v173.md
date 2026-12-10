<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v173.md | created_at: 2026-11-09T01:49:05.980889Z -->

# Design pass v173 — Revisión del PR #81 (M4a, la toma emparejada) y corrección del hallazgo K (2026-11-08, ~23:30)

Etiquetas: [U] usuario · [R] revisor (yo) · [Ref] material de referencia · [Repo] código/docs en el repo · [CC] informe de CC.

## 1. Qué pasó
- [U] 22:40 pegó el informe de M4a de CC (PR #81 en borrador, `stage-m4`, 2 commits sobre main 94b673b: 772bcb1 lecturas, 6164838 script del par y docs) y avisó que #80 ya estaba mergeado. Preguntó qué «tomas» pedía yo para Aurhea: ninguna; solo quedaba abierta la pregunta de dónde están las capturas A / B / C de Forest en el mapa viejo.
- [CC] M4a: lecturas desde `S` y la proyección de Cam 6 (no desde píxeles), tabla `BANDS` de hipótesis [R], dos tomas de Aurhea (juez y entrada), salas de DAC 14, 44 y 31, K por ancho 3,69 ± 0,41 y por profundidad 4,50 ± 0,79. Falla en la toma del juez: M5b (0,98 H contra 3,6), M8b (0,38 contra 1,7), M3a (abierto 26,7 %).

## 2. Qué verifiqué
VERIFICADO por mí [Repo, árbol extraído de `origin/stage-m4` 6164838]:
- `git merge-base origin/main origin/stage-m4` = 94b673b; el diff de la rama contra su base NO toca `BRUJULA.md` ni `MVP.md`: la «reversa» del diff contra main (+1 −7, +0 −10) es solo que la rama se cortó antes de #80 (main 02ad0ee). Nada que arreglar.
- `git diff --stat` sobre `src data tools/build.py dist index.html`: vacío (no hay hashes ni `regress` que correr).
- Nodo, PASS: `test_stage_readings` 12 (0 s), `test_stage_cam` 60 (0 s), `test_orient` 23 (8 s), `test_planes` 13 (17 s), `test_props` 17 (3 s), `test_aurhea_planes` 5 (1 s).
- `tools/ui/m4_pair.js` corre entero (15 s, sin errores de página) y su salida es idéntica a la de CC: `readings.md` sin diferencias y los 5 PNG del visor byte a byte iguales (`cmp`).
- La foto no entró al repo: los PNG de `shots/m4/` son solo del visor; `photo_readings.json` es solo números; las composiciones con la foto van a `tools/ui/out/m4/` (ignorada, `.gitignore` +1).
- Lecturas del visor reproducidas: M5a 0,152, M5b 0,98 H, M8b 0,38 H (cabeza) / 1,28 H (pies), M3a 26,7 % abierto.
NO VERIFICADO por mí: `test_aurhea_ui` 7 y los segundos de pared de CC (los míos están arriba); la medida de la foto de CC fila por fila (usé una máscara azul propia, ver abajo).

## 3. Hallazgo [R]: K NO es una escala uniforme (corrige v172)
En v172 leí «M5b 3,3 veces y M8b 3,4 veces» como una escala uniforme K ≈ 3,3 del mapa viejo al remake. Al ponerlo al lado de la foto, la hipótesis cae:
- **Lago** (mismo ancho en las dos imágenes): foto ≈ 11,6–12,3 H (máscara azul propia: fila 188, columnas 13–461 = 449 px / 36,5 = 12,3 H, tocando el borde recortado; fila 170, columnas 31–453 = 11,6 H con la orilla derecha dentro del cuadro). Visor, ventana [sur, península]: tramo de `S.water` más ancho = 22 tiles (filas 16–19, x 12 a 33) = 11,0 H; el lago mide ≈ 11 × 9 tiles viejos de caja. Razón 1,05–1,12: ya está a escala ×1 (1 tile viejo = 1 H).
- **Ruta** (península): 3,6 H en la foto, 0,98 H en el visor (3,7 veces). Es lo único 3,7 veces mayor. El remake dibuja la ruta ancha (el montículo): es una regla de ANCHO DE RUTA (M5b, Octopath 3,5–4 H), no una escala. Un K de 3,3–3,7 aplicado al mapa pondría el lago en ≈ 40 H (la foto lo muestra de ≈ 12).
- **M8b y M3a dependen del picado**, no de la escala. Barrido mío con `st.pitchOff` = 0, 5, 10, 15, 20 (picado 25, 30, 35, 40, 45), héroe en (fx 0,5, fy 0,59), toma del juez:

| picado | M5a | M8b cabeza (foto 1,7 ± 0,5) | M8b pies (foto 2,7) | M3a banda abierta |
|---|---|---|---|---|
| 25° (Cam 6) | 0,152 | 0,38 | 1,28 | 26,7 % |
| 30° | 0,147 | 0,74 | 1,60 | 19,7 % |
| 35° | 0,144 | 1,11 | 1,92 | 12,7 % |
| 40° | 0,142 | 1,48 | 2,24 | 5,5 % |
| 45° | 0,140 | 1,85 | 2,55 | 0 % (cerrado) |
(foto: M5a 0,14 ± 0,01.) M8b entra en la tolerancia desde ≈ 37°. Contraste con v34 (punto de fuga del remake DQ3: pitch 32° ± 5° con FOV 30): los dos intervalos se tocan en ≈ 37°; el intervalo útil es ≈ 35–45° con 40° en medio, bajo los supuestos del visor (lago ×1,1 y punta de la península a 0,92 H sobre el agua; si el montículo de la foto es más bajo, el picado que hace falta es menor). n = 1 foto de una pantalla.
- Composición para el usuario (fuera del repo): `probe81/pitch_compare.png` (foto contra visor a 25°, 35° y 40°, mismo punto del cuadro). A 40° el encuadre se parece mucho más; a 25° sobra la banda oscura y la orilla lejana queda baja.
- Tensión con v73: las referencias de bosque e interior muestran «fondo poblado sobre el héroe» y piden pitch ≤ 30; la foto (exterior con agua abierta) pide ≥ 37. Es la «cámara por sección» de v68: el picado es una perilla de la escena, no del modo.

## 4. Decisiones [R]
1. #81 aceptado como herramienta (M4a) CON un commit 3 antes de salir de borrador (`stage_m3_m4a_c3_go.md`): lectura `lakeW` (foto y visor), `scaleReading` (lago ×1,09; ruta 3,7 como «no es una escala»; sin K por profundidad), barrido de picado en `m4_pair.js` (tabla INFO), M1 por plataformas (bloque de 3 × 3 tiles de la misma altura; `M1.all` conserva la cuenta con rampas) y corrección del README y de `readings.md`. Sin tocar `src/`.
2. M1 (duda 1 de CC): decisión [R] = plataformas, porque v85 cuenta mesetas a ojo, no escalones; las tres salas de DAC pueden seguir fallando por motivos reales, y eso se reporta.
3. M5b en salas de DAC (duda 2): INFO; «ruta de una sala» se define en M6.
4. M4b ya NO es «escala K en el script de datos». Se sustituye por dos arreglos separados, que se piden DESPUÉS del commit 3:
   - **M4b-1 ancho de ruta**: regla de ancho mínimo de ruta (3,5 H = 7 tiles) en el script de datos de Aurhea (parámetro de `derive_roles.py`, no una variante a mano): la franja de la península se ensancha hacia el agua. A decidir si después pasa a regla general de Stage (la compartiría Forest, M6).
   - **M4b-2 picado**: campo opcional `stagePitch` por ejemplo / pack (como `stageYaw`), por defecto 25 (R7: sin el campo, píxeles idénticos). Aurhea declararía ≈ 40. [U] elige el valor mirando la composición (25 actual, 35 o 40); el resto de ejemplos no cambia.
5. El orden del plan no cambia: M4b-1 y M4b-2 son pequeños y cierran el juez de Aurhea; después M5. M2d y la pasada completa de cierre de M2 siguen después de M4.

## 5. Abierto
- [U]: pegar `stage_m3_m4a_c3_go.md` a CC; elegir el picado de Aurhea (25 / 35 / 40) mirando `pitch_compare.png`; mergear #81 cuando el commit 3 esté revisado; dónde están las capturas A / B / C de Forest en el mapa viejo (`…141837 plains_forest_minimap_a`, `…141855 path_rock_minimap_b`, `…141911 path_trees_minimap_c`), opcional, y A vs B de alturas.
- Después: M4b-1 y M4b-2, M5, M6 (Paso 0; semilla = `derive_roles.py` de Aurhea), M2d (+ quitar la excepción muerta de `test_modes_ui`), pasada completa de cierre de M2 (no corrida), sincronización de las copias del repo (`MVP.md`, `BRUJULA.md`) al cierre de M4 / M2.
- Pulido anotado: terrazas (slider vs `terraces: 1`), pilares de `planes` en las orillas (columnas de 3 H que la foto no tiene), monolito de meta, orilla lejana sin borde de roca, banda oscura (picado), cortes del signo (−11,5°).
- Pendiente de [U]: repo público → privado (sigue público); GitHub Pages (sin respuesta); `stage-p2` al pulido.
