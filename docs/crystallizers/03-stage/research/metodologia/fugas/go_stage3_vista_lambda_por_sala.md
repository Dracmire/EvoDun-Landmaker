# Stage 3 · vista «HD-2D prototipo»: conversión T_λ por habitación · go para CC · 2026-12-13

Autor: [R]. Origen: [U], 2026-12-13 22:44 y 23:30. 22:44: *«construir cada habitacion con su propio lambda y despues construir la maqueta 3d usando el ensamblado de todas las habitaciones custom, por que al final el juego se vive mayormente de room a room»*, y *«la escala y la camara deben coincidir ... deberia ser como que nuestra maqueta es de uno mas de los niveles del juego»*. 23:30: *«esta aprobado esta conversion por habitacion, es la mejor construccion que tenemos / cerremos este nivel cuando este todo listo, si nesesitas un archivo de nivel nuevo, este archivo seria para stage 3, y en stage 3 generas una nueva vista / de esa manera deberia cumplirse que tenemos: 2d (snes) - 2.5d (stage 5) - actual (hd2d prototipo)»*.

Base: `main` actual (di el hash en el reporte). La referencia numérica y la teoría están en la rama NO mergeada `docs/fugas-topologia`, commit `3ec6abef` (`git fetch origin docs/fugas-topologia`; `git show`; **no la mergees**): README `docs/crystallizers/03-stage/research/metodologia/fugas/README.md` secciones 4e-4h, `tools/fugas/coord_t1.py` (clase `TL`, la conversión), `resultados/golden_tlam.json` (constantes y 100 puntos proyectados), `resultados/lambda_por_sala.json` (los λ). No partas de `stage5-v12-capas` ni toques el PR #149.

## Lectura de [R] (a confirmar por [U] antes de lanzar)
1. «Nueva vista» = una **cámara nueva dentro del modo 3 (Stage)**, no un modo nuevo. Se ofrece con el id `lam` y la etiqueta «Cam HD-2D» (nombre provisional, lo cambia [U]).
2. «2D – 2.5D – actual» = tres vistas de **la misma sala y el mismo héroe**: el plano 2D (Cam 5 Top 80, nuestro), Stage 5 (Cam 9, el 2.5D) y esta vista de Stage 3 (el HD-2D prototipo). Un fotograma SNES real es material de terceros: si [U] lo quiere al lado, va solo a `tools/ui/out/` (ignorada por git).
3. El «archivo de nivel nuevo» (la maqueta expandida) **no se construye en este go**: la Parte 2 es un informe de solo lectura. La Parte 1 no necesita un nivel nuevo: la cámara corre sobre los ejemplos de Stage 3 que ya existen (`dac_stage` y la ventana de salas 17, 10, 20, 27, 6, 5).

## Parte 1 · La vista (se construye)

### 1.1 Qué es y qué no es
- **Es** la conversión T_λ aprobada, como cámara del modo 3, en `src/s3/lamcam.js` (`E.s3.lamCam`), un CLON de la rama de perspectiva de `makePersp` de `src/render.js` (precedente: `src/s3/camera.js`, `E.s3.obliqueCam`, la Cam 7 de DAC3). Con el λ de la sala del héroe.
- **No es**: efectos, talud, plates, props nuevos, pase de profundidad, sombras, niebla; nada de Stage 5; no cambia Cam 1-9 ni sus reglas; no cambia la escala de los ejemplos (`tilesPerH`, `terH`); no toca la maqueta ni el vessel. Solo la proyección y la elección del λ.
- Por qué T_λ y no «una cámara con otro pitch»: es UNA conversión proyectiva de (suelo, altura) a pantalla con una constante (λ) que reparte cuánta convergencia vertical hay; el horizonte y el pivote no se mueven con λ. λ = 1 es exactamente la Cam 6 («2 fugas»); λ = 0 es una fuga («T1»). Lo aprobado es λ ≈ 0.75-0.81 (≈ 9° de inclinación de las verticales en el borde lateral del cuadro).

### 1.2 La conversión (exacta)
Entradas por punto, en las unidades de `relTo` de `makePersp` (yaw 0, sin `zScale` ni `vScale`; con ellos aplícalos antes, igual que Cam 6): `a` lateral (hacia la derecha de la pantalla), `u` distancia en el suelo HACIA la cámara, `hp` altura sobre el pivote. `sc` = px por tile en el pivote; `ox, oy` = centro del panel; `θ` = pitch (25°); `t = tan θ`; `f0 = (persH / 2) / tan(FOV / 2) = sc · D` (px; es el `f` de Cam 6).

```
α  = atan(λ · t)                      pitch efectivo (λ = 1: α = θ)
f  = f0 · (1 + λ t²) / (1 + λ² t²)    distancia focal (px)
pp = −f0 · t + f · λ · t              fila del punto principal respecto del centro (px; λ = 1: 0)
z0 = f / sc ;  yz = pp / f
b  = z0 · (cos α + yz · sin α)        la cámara está b tiles hacia el espectador del pivote, a altura c
c  = z0 · (sin α − yz · cos α)

por punto:  q = b − u ;  r = hp − c
            yup = q · sin α + r · cos α ;   z = q · cos α − r · sin α
            x_pantalla = ox + f · a / z
            y_pantalla = oy + pp − f · yup / z        (y hacia abajo)
            distancia al plano de la cámara = z       (el z-buffer usa 1 / z; en Cam 6 es D − n)
```
Propiedades que las pruebas deben comprobar: (a) el pivote cae en `(ox, oy)` con escala `sc` para todo λ; (b) la fila del horizonte (`u → −∞`) es `oy − f0 · t` para todo λ; (c) con λ = 1 todo coincide con Cam 6; (d) con λ = 0 la x de `p(x, y, h)` es la de `p(x, y, 0)` (verticales verticales); (e) las verticales convergen a un punto de fuga vertical a `f / (λ t)` px del punto principal, así que a `dx` px de la columna central se inclinan `atan(dx · λ t / f)` (en el borde lateral del cuadro, dx = 661 px: λ 0.5 → 6.0°, λ 0.75 → 9.1°, λ 0.81 → 9.9°, λ 1 → 12.5°; λ 0 → 0°). Inversa `unp(px, py, hh)`: es un sistema proyectivo (el rayo del píxel contra el plano `h = hh`): cerrada, sin bisección. La posición de la cámara para `nrm` (test de caras) es el pivote + `b` hacia la cámara (en Cam 6 `D · cp`) y altura `hF + c`.

**Referencia numérica (no la reescribas, úsala):** `resultados/golden_tlam.json`: panel 1322 × 745, Cam 6 (pitch 25, FOV 30), `heroFrac` 0.097, 1 H = 4 tiles (`sc` = 18.0666 px/tile, D = 76.9496 tiles = 19.2374 H), λ ∈ {0, 0.5, 0.75, 0.81, 1}, 100 puntos `(xr, gr, h)` con `gr` = −`u`, constantes `α, f, pp, b, c` y `(x_pantalla, y_pantalla, z)` esperados; para λ = 1 también la proyección de la fórmula del visor (coinciden a 5e-13 px: ya lo comprobó `tools/fugas/golden_tlam.py`).

### 1.3 El λ de cada sala
Prioridad: (1) `lambdaByRoom {id: λ}` declarado por el ejemplo (opcional; hoy ninguno lo declara: es el hueco donde un nivel nuevo declarará el λ de cada sala); (2) tabla por rol de `E.orient` (Z, X, Hub): **Z 0.76, X 0.79, Hub 0.81**; (3) 0.75 por defecto. Los tres números son la mediana del mejor λ de las 7 tomas de DQ3 3F de su rol (Z: Y10 0.76, Y11 0.80, Y16 0.52; X: X0 0.91, X3 0.79, X5 0.79; Hub: h24 0.81, una sola toma): **hipótesis [R]**, una sola constante con nombre (`E.s3.lamCam.LAMBDA`), y para las salas sin toma es un supuesto, no una medida. Cambio de sala = **un corte**, como el yaw de `E.orient` (C1): el λ de la sala del héroe; el seguimiento del héroe (`heroScreenPan`) mantiene al héroe en su posición de pantalla. Medido por [R] en la maqueta: con el héroe en el mismo sitio, cambiar λ 0.75 → 0.80 mueve la imagen como máximo 1.5 px en los pies y 3.4 px en la cabeza (cuadro de 1322 px); 0.75 → 0.91, 5.6 y 12.1 px; 0.52 → 0.75, 10.1 y 12.4 px (maqueta, pivote de h24). Un fundido entre salas no se construye.

### 1.4 Integración
1. **Antes de escribir:** lee cómo el renderer del modo 3 usa la cámara (`cam.p`, `cam.unp`, `cam.depth`, `cam.nrm`, `cam.panFor`, `view.focus`, `heroScreenPan`, el clamp de `E.stage`, `E.pickTile`, `E.objects` y el test de base visible) y reporta en 5 líneas si hay proyección copiada a mano fuera de `cam.p`. Si la hay, PARA y dímelo: sin eso `lam` no cabe en un gancho mínimo.
2. **Regla del viewer ([U], 2026-12-14 00:06): el viewer general no se cambia; se COPIA para hacer la versión propia, o el cambio solo se admite si añade una propiedad que todos los stages pueden aprovechar.** Orden de preferencia: (a) todo en `src/s3/lamcam.js` más datos (la lista de cámaras del modo 3 en `src/modes.js` es una tabla de datos por modo); (b) si el despacho de cámaras exige tocar código compartido (`src/ui.js`, `src/render.js`), ese cambio es UNA capacidad genérica, aditiva y opcional que cualquier modo pueda usar (por ejemplo: una cámara registrada por id con su propia fábrica, que `makeCam` / el despacho consulta solo si existe), nunca un `if` del modo 3 ni un parche hecho a la medida de `lam`; ausente = Cam 1-9 y los demás modos byte por byte; en el PR la anuncias en una línea como «propiedad nueva» y dices qué gana Stage 5 u otro modo con ella; (c) si no cabe ni en (a) ni en (b) sin cambiar el comportamiento del viewer general, PARA y dímelo. Si añades el id a `src/fields.js` (`viewer.camera`), documéntalo en `docs/pack-format.md`. El PR trae una tabla «qué cambió en código compartido» con cada línea tocada y su justificación (o «nada»).
3. **Escala de la vista:** al elegir «Cam HD-2D», `heroFrac` pasa a **0.097** (es parte de lo aprobado: con 0.097 la cámara queda a D = 19.2374 H, que es la distancia con la que se midió el λ; Cam 6 en Stage usa 0.14 y no cambia); vuelve al valor anterior al elegir otra cámara. `tilesPerH` NO cambia (hoy 2 por defecto en Stage 3; la maqueta usa 4 celdas por H: esa diferencia de escala es de la Parte 2, no se resuelve aquí). La distancia D = 19.2374 H sale solo de `heroFrac` y el FOV, así que no depende de `tilesPerH`; el golden está escrito en tiles con 4 por H, y la prueba lo reproduce poniendo `tilesPerH` = 4 como parámetro de la prueba, no del viewer. Estado de UI (`st.stage`), no `P`: ni clave de cadena, ni manifiesto salvo el id de cámara.
4. **Fit sin seguimiento** (ejemplos sin héroe que rastrea): reusa el ajuste de Cam 6 y proyecta con T_λ; si no cabe bien, dilo, no lo «arregles».
5. Técnicas: la vista ofrece las mismas que Cam 6 en el modo 3 (Box por defecto). No toques Compare.

### 1.5 Pruebas nuevas (`tools/test_lamcam.js`, `tools/ui/test_lamcam_ui.js`)
(a) JS = golden a ≤ 1e-6 px, 5 λ × 100 puntos; (b) λ = 1 = la proyección de `makePersp` de Cam 6 en los mismos 100 puntos (≤ 1e-6) y las mismas decisiones del test de caras; (c) propiedades (a), (b), (d) de 1.2; (d) ida y vuelta `unp(p(...))` ≤ 0.01 tile a tres λ y tres alturas; (e) el héroe aparece en la posición de pantalla pedida en cada una de las salas de la ventana, y el corte de λ entre dos salas de distinto rol mueve la imagen lo medido arriba (reporta el máximo en px); (f) el pick `E.pickTile` contra un z-buffer por píxel como `tools/ui/test_pick_ui.js --cam lam` (MEDIDO, no exigido; reporta %); (g) el id `lam` solo se ofrece en el modo 3; Cam 1-9 idénticas. **Mutaciones con nombre** que deben poner rojo: usar `pp = 0` (rompe (a) y (b) de 1.2); ignorar el rol y usar λ = 1 siempre (rompe (e)); dejar `unp` con las constantes de Cam 6 y `p` con las de T_λ (rompe la ida y vuelta).

### 1.6 Cuadros (lo juzga [U], tú solo los produces)
Para cada sala del ejemplo `dac_stage` en común con Stage 5 (17, 20, 27, 6, 5), la MISMA sala y el MISMO tile del héroe, una hoja de tres paneles: **2D** (Cam 5 Top 80 de Stage 3) · **2.5D** (Stage 5, ejemplo `chain_27_20_17_6_5`, Cam 9, sin pase de profundidad) · **HD-2D prototipo** (la vista nueva, Box). Más, aparte: la diferencia píxel a píxel Cam 6 vs la vista nueva en ese mismo cuadro (dónde cae y qué %). Solo imágenes nuestras en el repo (`docs/crystallizers/03-stage/shots/lam/`); si se agrega una toma del juez, solo a `tools/ui/out/lam/`.

## Parte 2 · Informe, SIN construir: el nivel nuevo («un nivel más del juego»)
[U] cree que habrá que expandir la maqueta: las salas pueden no ser las del juego, pero escala y cámara deben coincidir. Lo que se gana con este informe: elegir cómo se expresa ese nivel en Stage 3 sin construir a ciegas. Solo lectura de `origin/main`, en el chat, sin commits ni PR:
1. Cómo se expresa hoy un nivel así en Stage 3 y qué trae cada vía, con `archivo:línea`: (i) un ejemplo declarado en `src/modes.js` como `dac_stage` (ventana de salas de DAC3); (ii) un pack de PNG por roles (zonas = salas, elevación) como `forest_a` / `throne_aliahan`; (iii) las dos. Para cada una: salas, alturas, escaleras, muros, pilares, ¿dónde se declararía `lambdaByRoom`?
2. Tabla de escala con `heroFrac` 0.097 y `tilesPerH` 4: cuántos px (y qué fracción del cuadro) miden hoy en la vista nueva el héroe, una terraza (`E.stage.TERRACE_H`), el muro de `planes`, el pilar de `props`. Lo que ya está medido del juez: héroe 0.09-0.11 del cuadro; pilares cercanos de al menos 7 H de alto y ~3 H de ancho; del lado de la cámara solo balaustradas y escaleras con muro bajo. No inventes medidas.
3. Qué faltaría para ver la maqueta 5F congelada (`data/proto_maqueta_5f.json`, solo lectura) dentro de Stage 3: ¿adaptador a una ventana DAC3, o un render propio sobre sus datos? Costo y riesgo de cada uno.
4. Opciones, cada una con qué cuesta y qué se pierde, y UNA recomendada. [U] decide.

## Condiciones duras
- **Viewer general intocable** ([U], 2026-12-14 00:06): se copia (clon en `src/s3/`) para hacer la versión de Stage 3, o el cambio añade una propiedad genérica, aditiva y opcional que todos los stages pueden aprovechar (ver 1.4.2). Sin esto no se mergea.
- **Stage 3 usa solo DAC3 (`src/s3/`).** El motor original (`E.shape`, `E.rooms`, `E.roomTypes`, `E.pocket`) es solo lectura. El renderer y las demás herramientas son compartidas: para cambiar una, clónala en `src/s3/` y cambia el clon (como `obliqueCam`).
- **La maqueta y el vessel no cambian** (`data/proto_maqueta_5f*.json`, el npz, `src/s5/maqueta*.js`, `capas_pack/`, `profundidad_pack/`, `pintura_pack/` idénticos antes y después). Stage 5 no se toca.
- **Sin efectos ni nada añadido a la escena.** Solo la proyección y la elección del λ.
- Cam 1-9 idénticas: `node tools/test_cams.js`, `tools/ui/regress_cams.js` (45 imágenes, 0 difieren), `tools/ui/regress_cams67.js` (0 difieren), la tabla de hashes de canvas idéntica a `origin/main`.
- Rama a elección de CC desde `main`, commits como Dracmire, sin firmas de Claude, **PR abierto y sin merge** (solo [U] mergea; la ronda termina con la rama subida, verificada con `git ls-remote`).
- Si una prueba falla dos veces tras un arreglo, PARA y di si el fallo está en el código o en la prueba. No cambies expectativas ni umbrales. Expectativas que cambian a propósito (anúncialas): `tools/test_modes.js` (cámaras ofrecidas por el modo 3 + `lam`), lo que genere `docs/controls.md` / `docs/modes.md`, `docs/pack-format.md` si tocas `viewer.camera`.

## Compuertas
`regress --sample 1/4` (toca `src/ui.js`, `src/modes.js`, `src/controls.js`, `src/render.js` si hay gancho: código compartido), en segundo plano. Más `test_cams.js`, `test_modes.js`, `test_controls.js`, `test_stage_cam.js`, las pruebas nuevas y la tabla de hashes. `test_modes_ui.js` solo si cambia la lógica del registro de modos. Salida real pegada en el reporte, segundos por comando y qué no corrió.

## Reporta, en este orden
(1) Las 5 líneas de la lectura del renderer (1.4.1) y, si hubo parada, solo eso; la tabla «qué cambió en código compartido» (1.4.2). (2) Las hojas de la 1.6 y la diferencia Cam 6 vs vista nueva. (3) Compuertas, hashes antes / después, segundos y qué no corrió. (4) El informe de la Parte 2. Sin veredicto: decide [U] mirando.

## Cierre
La parte de fugas se da por cerrada cuando [U] mergea la Parte 1 y mira las hojas. La Parte 2 abre lo siguiente (el nivel nuevo), con la decisión de [U].

## Fuera de alcance
Fundido de λ entre salas, pase de profundidad, talud, plates, cambiar `tilesPerH` o `terH`, Stage 5, la maqueta, λ medido por sala en el viewer (el λ por rol es hipótesis), mergear.

## Alarma de tendencias ([R])
1. ¿Se generó algo con el modelo? Sí: una vista en el viewer. 2. ¿Copio una toma de referencia? No. 3. ¿Decide una métrica mía? No: los λ vienen de una medición previa y decide [U] mirando. 4. ¿Depende de que [U] lea hojas? Una hoja por sala. 5. ¿Trucos sueltos? No: una sola conversión. 6. ¿Lleva el commit del brief? Sí: `3ec6abef` de `docs/fugas-topologia`. 7. ¿Hago trabajo de CC? No: solo preparé los números de referencia.
