# Stage 3 · nivel nuevo del 5F con las alturas del modelo · go para CC · 2026-12-14

Autor: [R]. Origen: [U], 2026-12-14. 14:15: *«las habitaciones de maqueta greybox son muy planas para ver bien diferencias de espacio»* y *«la camara de DQ3 hace parecer que todos las habitaciones son altas, aqui no hay nada de eso»*; 14:24 *«ok procede»*; y a mi pregunta de dónde sale el nivel nuevo eligió: **«mismas salas del 5F, archivo nuevo»**. Antes (13-dic 22:44 / 23:30): *«no me importa que los cuartos no sean los mismos, pero la escala y la camara deben coincidir ... deberia ser como que nuestra maqueta es de uno mas de los niveles del juego»* y *«si necesitas un archivo de nivel nuevo, este archivo seria para stage 3, y en stage 3 generas una nueva vista»*.

Es el primer paso de la expansión, y es corto: **un archivo de datos nuevo** (copia de la maqueta con las alturas por pieza del modelo) y **un ejemplo nuevo** del modo 3 que lo lee con la vista que ya existe (T_λ por sala, #177 / #178). La maqueta congelada no se toca. Un piso realmente distinto (4F u otro) NO es este go: se decide después, mirando esto.

## Por qué solo pilares (la tabla de alturas, medida)

MODELO_ACTUAL §3 (alturas medidas en tomas del remake, en H; 1 H = 4 celdas, `unidad_H_celdas`) contra la maqueta de hoy. Solo los pilares están fuera de la tabla:

| Pieza | Tabla (H) | Maqueta hoy | Acción |
|---|---|---|---|
| Pilares de escalera o pasillo | 3,7 – 5,0 | medio 0,97 · simple 1,94 · doble 3,44 | **subir** (abajo) |
| Pilares cercanos que salen del cuadro | ≈ 5 (A155: ≈ 7–10 ± 30 %) | (los dobles, 3,44) | **subir** (abajo) |
| Muro bajo / pared del fondo | 1,2 – 1,3 | 1,45 (5,81 celdas; exageración ×1,3 decidida, A1059) | nada |
| Balaustrada / baranda | 1,0 – 1,4 (0149: 0,70) | 0,75 (3 celdas) | nada: cae en el rango medido (0,70 – 1,42) |
| Parapetos / bordes de isla | 0,7 – 1,6 | 0,75 baranda · 1,45 muro | nada |

Los 44 pilares: 26 simples (`alto` 7,771: 14 con `z_base` 0, 7 con 1,5, 5 con 6), 12 medios (3,885: 9 con 0, 3 con 6), 6 dobles (13,771, `z_base` 0). El ancho del tope (6 celdas = 1,5 H) es una constante del código congelado (`M.CAP` de `src/s5/maqueta.js`), no un dato: **no se toca** (ver «Fuera de alcance»).

## Parte 1 · el archivo de datos

**`data/stage3_nivel_5f_alturas.json`**, mismo formato `evodun-maqueta/0.1`, generado por **`tools/derive_stage3_nivel_alturas.py`** a partir de `data/proto_maqueta_5f.json` (solo lee; solo la biblioteca estándar de Python, sin numpy: no hace falta descomprimir las matrices; sigue el estilo de `tools/maqueta5f_h20_patch.py` y de `derive_maqueta5f.py`, con `--check` que reconstruye el JSON versionado byte por byte y con la MISMA serialización que `derive_maqueta5f.py`).

**La regla (decisión de [R], PROV, una sola constante con nombre `SIMPLE_H = 4.5`, `--simple-h` en la línea de comandos):** a los 44 pilares se les suma UNA misma cantidad Δ a `alto`, con Δ = `SIMPLE_H × 4 − 7,771` = **10,229 celdas** (2,557 H). Resultado en H: **medio 3,53 · simple 4,50 · doble 6,00**. Por qué suma y no proporción: hoy el tope de un doble (`z_base` 0, 13,771) es IGUAL al tope de un simple sobre el piso de `z_base` 6 (6 + 7,771); con suma siguen iguales (24,0 y 6 + 18 = 24,0), con proporción se romperían. Por qué 4,5: la mitad del rango 3,7 – 5,0 de la tabla para el pilar «normal»; el medio queda en 3,53 (apenas bajo 3,7) y el doble en 6,0 (entre el 5 de la tabla y los 7–10 ± 30 % de la toma 0202). Es una elección mía, no una medida: **[U] la ajusta mirando** (con la hoja de abajo, 3,7 / 4,5 / 5,0).

**Qué NO cambia, y la prueba lo verifica:** las 8 matrices (`clase`, `altura`, `soporte`, `caminable`, `nivel`, `own`, `face`, `rails`) con el MISMO md5 que el congelado; `shape`, `origen_xy`, `celda_px`, `unidad_H_celdas`, `baranda_alto`, `muro_alto`; de cada pilar todo salvo `alto` (`id`, `tipo`, `fila`, `col`, `z_base`, `piso`, `muro`, `vacio`). Sin pilares nuevos, sin posiciones nuevas, sin muros nuevos.

**Qué cambia además de `alto`:** `id` = `stage3_nivel_5f_alturas`, `label` = «Nivel 5F · alturas por pieza», `nota` (una frase: copia derivada, solo cambia `alto`), y un bloque nuevo `nivel`: `{ derived_from: { file: 'data/proto_maqueta_5f.json', sha256 }, authorised: '[U] 2026-12-14 14:24', rule: 'additive delta on pilares[].alto', simple_h: 4.5, delta_cells: 10.229, table_source: 'MODELO_ACTUAL §3 (alturas medidas en tomas del remake)' }`. El bloque `source` (el npz y su sha256) queda igual: el archivo de etiquetas (`data/proto_maqueta_5f_etiquetas.json`) vale tal cual porque `own` es idéntica, y el ejemplo nuevo lo reutiliza.

## Parte 2 · el ejemplo nuevo del modo 3

Ejemplo `nivel_5f_alturas` (etiqueta «Nivel 5F · alturas por pieza») en `src/modes.js`, junto a `maqueta_5f_lectura` y **copia de sus campos** (misma lista `only`, `cam: 'stage'`, `tilesPerH` 4, `heroFrac` 0,097, `lambdaByRoom` por inicial, `roomSet`) más UN campo nuevo opcional del ejemplo: `maqPack: 'EVO_MAQUETA_NIVEL_ALTURAS'` (el nombre del global con el pack). Ausente = `EVO_MAQUETA_5F` como hoy; es una propiedad que cualquier ejemplo de maqueta puede usar (regla de [U]: el cambio al viewer general solo si añade propiedades que sirven a todos los stages).

- `data/packs.js` por `tools/build.py` (aditivo): `window.EVO_MAQUETA_NIVEL_ALTURAS = …`, igual que `EVO_MAQUETA_5F`.
- `src/ui.js`: `maqData()` lee el global que nombra el ejemplo (`curEx().maqPack || 'EVO_MAQUETA_5F'`) y el caché (`st.maqD`, `st.maqP`, y lo que cuelga: `st.maqLM`) se invalida si cambia el pack (clave = el nombre del global); `maqLamOn()` comprueba el global del ejemplo, no siempre `EVO_MAQUETA_5F`; `maqLamInfo()` dice qué archivo lee (hoy dice `data/proto_maqueta_5f.json` fijo). Nada más en `ui.js`.
- **No se toca `src/s3/maqueta.js`** ni `src/s5/maqueta*.js`: `E.s3.maqueta.prepare` / `render` leen `d.pilares[].alto` por el cargador congelado (`top = z_base + alto`) y el flare del tope usa `HYP.PILLAR_H` fijo (el capitel NO se estira con la altura: es una propiedad del código, deja así).
- Sin controles nuevos, sin manifiesto nuevo (un campo de ejemplo no se guarda). `maqLamRoom` sale en los dos ejemplos de la maqueta; el resto de los ejemplos del modo 3 no cambian.
- **PARADA si el encuadre cambia:** el `stub` calcula `fitH = [lo − 1, hi + 1.5]` con el tope de los pilares (más alto ahora) y `render.js` usa `S.fitH` en el ajuste (líneas ~55 y ~78). Compuerta: en las 20 salas, la posición en píxeles del héroe, el pivote y la escala `sc` son IDÉNTICAS (0 px) entre `maqueta_5f_lectura` y `nivel_5f_alturas`, con el checkbox T_λ apagado y encendido. Si no lo son, PARA, di cuál es la causa y no cambies `src/s3/maqueta.js` por tu cuenta.

## Pruebas

**Node, `tools/test_nivel_alturas.js`** (nuevo):
(a) las 8 matrices del archivo nuevo tienen el md5 de las del congelado y los campos de la lista «no cambia» son iguales;
(b) por pilar: todo igual salvo `alto = viejo + 10,229` (a 3 decimales, como el congelado); medio 14,114 · simple 18,000 · doble 24,000;
(c) invariantes: orden medio < simple < doble; los tops que eran iguales (doble `z_base` 0 y simple `z_base` 6) siguen iguales; ningún pilar cambia de `z_base`;
(d) `--check`: el script reconstruye el JSON versionado byte por byte; con `--simple-h 3.7` y `5.0` produce los otros dos (a un directorio temporal, no al repo);
(e) los hashes sha256 de `data/proto_maqueta_5f.json` y `data/proto_maqueta_5f_etiquetas.json` son los de `main` `9b02cb6c` (constantes en la prueba).
**Mutaciones con nombre** que deben poner rojo: suma con signo invertido; suma solo a los simples (rompe (c)); una matriz modificada; `z_base` tocado; bloque `nivel` ausente.

**UI, `tools/ui/test_nivel_alturas_ui.js`** (nuevo; sigue el patrón de `test_maqueta_lam_ui.js`):
(f) el ejemplo carga, 44 pilares, 20 salas, el selector de sala lista las mismas 20;
(g) para cada una de las 20 salas, con el checkbox T_λ apagado y encendido, **todo píxel que difiere entre `maqueta_5f_lectura` y `nivel_5f_alturas` está cubierto por un polígono de pilar** (de la maqueta vieja o de la nueva; usa los `tag.k` `cap` / `shaft-s` / `shaft-l` que emite `M.paint`): pisos, muros y escaleras que NO tapa un pilar son byte por byte iguales;
(h) la compuerta de encuadre de arriba (héroe, pivote, `sc` iguales en las 20 salas);
(i) ningún pilar desaparece por el recorte (`CULL_Z`, `culled`): el conteo de pilares pintados por sala es el del congelado o mayor, y ninguna cima cruza el plano cercano de la cámara en las 20 salas (mide y reporta el peor caso);
(j) el ejemplo viejo (`maqueta_5f_lectura`) sigue dando los mismos píxeles que en `main`.
**Mutación con nombre:** `maqData()` ignora `maqPack` (el ejemplo nuevo muestra la maqueta vieja) → rojo en (g)/(f).

## Cuadros y medidas (los produces; los juzga [U])

Para las 7 salas con toma del juez (Y10, Y11, Y16, h24, X0, X3, X5), una hoja por sala de cuatro paneles, MISMA sala, MISMO héroe, checkbox T_λ encendido, héroe centrado (en el script de la hoja, SOLO ahí, reemplaza `E.stage.clamp` por la identidad antes de dibujar; no es un cambio de `src/`): **congelado · simple 3,7 · simple 4,5 (el archivo nuevo) · simple 5,0**. Las variantes 3,7 y 5,0 NO se versionan: se arman en la página mutando `d.pilares[].alto` en memoria antes de `E.s3.maqueta.prepare`, como lo hace `tools/ui/maqueta_lam_sheets.js` (+ `.py`), el script de hojas que ya existe. Salida a `docs/crystallizers/03-stage/shots/nivel_5f_alturas/` (solo imágenes NUESTRAS; ningún cuadro del juez ni de terceros en el repo).

Por sala y por panel, en una tabla `.md` junto a las hojas: % de píxeles de pilar sobre lo pintado, % de píxeles que cambian más de 24 niveles contra el congelado, % de vacío del cuadro (color de fondo (42, 37, 63)), y la altura aparente del pilar más cercano en múltiplos de la altura del héroe en pantalla (la caja de 1 H). **Referencia de [R]** (cuadros del viewer vigente con el límite de cámara desactivado, congelado): vacío Y10 4,5 % · Y11 4,1 % · Y16 1,8 % · h24 2,3 % · X0 12,5 % · X3 10,1 % · X5 8,4 %. El vacío viene del borde de la maqueta, no de los pilares: **no se corrige aquí** (la regla B11, ≤ 2 %, pide geometría de fondo; eso es AÑADIR a la escena y necesita la autorización de [U]; solo se mide).

## Condiciones duras

- **Viewer general intocable** ([U], 2026-12-14 00:06): lo propio del modo 3 detrás de `stageOn()` / la bandera del ejemplo; el único cambio de código compartido es `maqPack` (opcional, ausente = hoy) en `ui.js` / `modes.js` / `tools/build.py` y los generados. Ninguna línea nueva en `src/render.js`. El PR trae la tabla «qué cambió en código compartido», línea por línea con su razón. Si algo más exigiera tocar código compartido, PARA y dímelo.
- **Stage 3 usa solo DAC3 (`src/s3/`)**: sin llamar a `E.shape`, `E.rooms`, `E.roomTypes`, `E.pocket`.
- **Congelado, hashes iguales a `main`:** `data/proto_maqueta_5f.json`, `data/proto_maqueta_5f_etiquetas.json`, el npz, `src/s5/maqueta*.js`, `capas_pack/`, `profundidad_pack/`, `pintura_pack/`. `git diff origin/main` no debe mostrar ni una línea ahí. Stage 5 no se toca. **Nunca borres imágenes de terceros** del repo ni de ninguna rama.
- **Sin efectos ni nada añadido a la escena.** Sin pilares nuevos, sin muros nuevos, sin cambiar posiciones. Solo `alto` de los 44 pilares existentes.
- Cam 1-9 y la tabla de hashes de canvas idénticas con los valores por defecto (`test_cams.js`, `regress_cams.js`, `regress_cams67.js`, `m2_hashes`, `s3_hashes`).
- Rama desde `main` `9b02cb6c` (si el PR del offset de λ ya se mergeó, desde el `main` nuevo; si se mergea mientras trabajas, rebasa antes de abrir el PR: tocan los mismos archivos), commits como Dracmire sin firmas de Claude, **PR abierto y sin merge** (solo [U] mergea; verifica con `git ls-remote`). Si una prueba falla dos veces tras un arreglo, PARA y di si el fallo está en el código o en la prueba; no cambies expectativas ni umbrales (anuncia las que cambien a propósito: `test_modes.js` si cuenta ejemplos, `docs/modes.md`, `docs/controls.md` si se regeneran).
- Compuertas: `regress --sample 1/4` en segundo plano (toca `ui.js`, `modes.js`, `tools/build.py`, `data/packs.js`), `test_cams`, `test_modes`, `test_controls`, `test_fields`, `test_stage_cam`, `test_lamcam`, `test_lamcam_ui`, `test_maqueta_lam`, `test_maqueta_lam_ui`, `test_dist_modules`, las dos pruebas nuevas, y la tabla de hashes. Segundos por comando y qué no corrió. El `verifier` no va por PR.
- Documenta en `docs/crystallizers/03-stage/README.md` (sección corta «Nivel 5F con alturas por pieza»: la tabla de arriba, la regla, las tres hojas) y apunta en `CLAUDE.md` UNA entrada de «Repo state» en el estilo de las vecinas (archivo, regla, ejemplo, pruebas).

## Reporta, en este orden
(1) La tabla «qué cambió en código compartido». (2) La compuerta de encuadre (20 salas, 0 px) y la de «solo difieren los píxeles de pilar». (3) Las hojas y la tabla de medidas por sala y panel. (4) Compuertas, hashes antes / después, segundos y qué no corrió. Sin veredicto de composición: decide [U] mirando.

## Fuera de alcance
El ancho del tope de los pilares (constante `M.CAP` del código congelado; si [U] lo quiere, es otro go y otra copia en `src/s3/`); alturas de muros y barandas (caen en la tabla); cerrar el vacío del fondo (B11, necesita autorización de [U]); un piso realmente nuevo (4F o por reglas); el pase de profundidad; el offset de λ y el límite de cámara (go aparte); T161 y T162; mergear.

## Alarma de tendencias ([R])
1. ¿Se generó algo con el modelo? Sí: un archivo de datos derivado por un script reproducible, no una imagen suelta. 2. ¿Copio una toma de referencia? No: las alturas salen de la tabla medida del MODELO_ACTUAL; las hojas son solo nuestras. 3. ¿Decide una métrica mía? El 4,5 es una elección mía y está dicha como tal, con la hoja de 3,7 / 4,5 / 5,0 para que [U] elija mirando; los porcentajes son información, no umbral. 4. ¿Depende de que [U] lea hojas? Una por sala, y es lo que pidió ver. 5. ¿Trucos sueltos? No: sube una pieza por la regla de la tabla; el resto no se toca. 6. ¿Lleva el commit del brief? Sí: `main` `9b02cb6c`. 7. ¿Hago trabajo de CC? No: solo leí los datos y el código (los números de arriba salen de decodificar `data/proto_maqueta_5f.json` y de leer `src/s3/maqueta.js`, `src/s5/maqueta.js`, `src/ui.js`).
