# Topología de fugas de las capturas 2D-HD (DQ3, OT2) frente a los mocks de 0, 1, 2 y 3 fugas

Rama R2, medición del 2026-12-13. Herramienta: `tools/fugas/` (nada en `src/`). Números completos: `RESULTADOS.md` (generado) y `resultados/*.json`.

## 1. Qué responde

1. **Topología.** ¿Cuántos puntos de fuga necesita cada captura (0 paralela, 1, 2 o 3) para explicar sus líneas rectas? Se compara con cuatro mocks de la misma sala con cámara conocida (N0..N3) y se hacen seis pruebas por imagen: para N = 1, 2 y 3, la imagen integrada y, por separado, objetos (pilares y estructuras visibles) y piso (piso, escaleras y cambio de altura).
2. **Campo de visión y distancia (solo DQ3).** Con el FOV como incógnita entre 20° y 35°, ¿a qué distancia (en alturas de héroe, H) está la cámara del juez? (Esto nació de leer «de 20 a 35» como FOV; la lectura correcta es el ángulo de la cámara y la responde el punto 3. Se conserva como medición complementaria.)
3. **Matriz ángulo de cámara × distancia de perspectiva (solo DQ3).** Con el pitch entre 20° y 35° y la distancia de perspectiva entre 14 y 40 H, ¿en qué combinaciones explica mejor el juez un modelo de 2 fugas, de 1 fuga, de 0 fugas o un compuesto (objetos con un modelo, piso con otro)? Una matriz por modelo y una de ganador. Sección «Matriz ángulo de cámara × distancia de perspectiva» de `RESULTADOS.md`.

Es topología pura: no hay modelo de escena ni reglas del juego, solo la dirección de los segmentos.

## 2. Método

- **Geometría.** Tres familias ortogonales del mundo: lateral `e_x`, profundidad `e_y`, vertical `e_z`. Coordenadas en unidades de alto de imagen (H), origen en el centro, y hacia abajo. Una familia converge a un punto de fuga finito si su dirección no es paralela al plano de la imagen. Nivel = cuántas de las tres familias convergen.
- **Modelos** (`vp.py`): N0 ortográfica (f = ∞); N1 cámara a nivel con lente desplazada (la profundidad converge al horizonte `py`, vertical y lateral paralelas); N2 pitch libre, yaw 0, f finita (la Cam 6 del visor: profundidad y vertical convergen); N3 pitch, yaw y f libres. Extra: N2h, dos fugas horizontales (pitch 0, yaw libre).
- **Segmentos.** `cv2.createLineSegmentDetector` (LSD, refinamiento avanzado) sobre gris; se descartan los que caen en máscaras de interfaz y sprites (minimapa, marcas de agua, héroe).
- **Puntaje E.** Fracción de la longitud de los segmentos explicada por el mejor de los tres puntos de fuga del modelo: a cada segmento se le predice la dirección que tendría una línea de cada familia en su posición y se acepta si difiere menos de 2,5° (núcleo cuadrático truncado, peso = longitud). Los modelos se ajustan con rejilla gruesa y Nelder–Mead; N2 y N3 parten de las soluciones de N1 y N2 (anidados: E3 ≥ E2 ≥ E1).
- **Nivel.** El menor N cuyo E queda a menos de 3 puntos del mejor (ε = 0,03). Se repite con ε de 2 y 5 puntos (†: el nivel cambia) y con otra tolerancia angular (2° y 3,5°) y otro peso (longitud^0,5 y ^2).
- **Estabilidad.** 20 remuestreos de los segmentos; «indet.» si el nivel modal sale en menos de 12 de 20. «0\*» = ninguna convergencia detectable; **no** es una prueba de que las líneas sean paralelas.
- **Seis pruebas.** Para N = 1, 2, 3 y para integrada / objetos / piso: ● el N mínimo que explica, ○ también explica pero basta uno menor, ✗ no explica; el número es la distancia en puntos al mejor ajuste. «Cámara común» = lo que mejoraría el ajuste si objetos y piso pudieran tener cámaras distintas, frente a una sola cámara (más de 5 puntos se marca).
- **Capas.** Los polígonos de piso están dibujados a mano en `sets.py` (solo en las siete tomas 3F y en OT2); un segmento es de piso si ≥ 60 % de su longitud cae dentro. Sin polígonos solo se mide la imagen integrada (ampliación DQ3).
- **Inclinación directa de las verticales.** Regresión robusta (Huber) del ángulo de los segmentos casi verticales (< 18°, largo ≥ 0,07 H) contra su x: pendiente en grados por H (negativa = convergen hacia abajo, lo esperado de una cámara que mira hacia abajo), IC 95 % por bootstrap, y el valor en el borde de la imagen (`borde` = pendiente × ancho/alto / 2). Solo vale sobre la capa de objetos: las líneas de profundidad del piso la contaminan.
- **Matriz ángulo × distancia (`matrix.py`).** No ajusta nada por celda: cada celda es una cámara fija (pitch θ, f = D·0,097 con 0,097 = mediana de héroe/cuadro de las siete tomas, yaw 0, punto principal al centro) y se mide E de cada modelo con el mismo núcleo que el resto. N2 es la cámara inclinada; N1 es la misma posición y el mismo horizonte con la cámara nivelada (verticales paralelas, lente desplazada); N0 es paralelo y por eso constante; el compuesto puntúa objetos con un modelo y piso con otro (seis pares, mejor par por celda). «Decide» = ventaja ≥ 3 puntos sobre el segundo, si no es empate. Se valida con los cuatro mocks de cámara conocida, con otras tolerancias, otro punto principal, otra fracción de héroe y quitando una toma cada vez.
- **Calibración del FOV (`distance.py`).** Se renderiza el mock de 2 fugas con pitch 24°, 27° y 30° y FOV de 20° a 35° (`mocks/render_mocks.py`, Chrome), se mide con la **misma** regresión (mismos parámetros) y se obtiene la curva pendiente(FOV). La teoría (pendiente ≈ −57,3·tan θ / f, f = 0,5 / tan(FOV/2)) queda ≈ 3 % más negativa que lo medido. Distancia: D = f / (alto del héroe / alto del cuadro).
- **Solución conjunta.** El horizonte de las líneas de profundidad (modelo N1) es `−f·tan(pitch)` con el punto principal al centro. Con el horizonte y la pendiente de las verticales se resuelve a la vez el pitch y el FOV (el pitch por sí solo no se identifica con una sola de las pruebas).

## 3. Qué se midió

| Conjunto | Imágenes | Fuente |
|---|---|---|
| `dq3_3f` | 7 tomas del juez (Y16, H24, X0, X3, X4 = sala X5, Y10, Y11) con piso dibujado | rama `docs/juez-5f-remake`, `refs/dq3/remake/dreamers_tower_3f_juez/` |
| `dq3_najimi` | 13 fotogramas del piso 2 de la misma torre (ampliación) | `refs/dq3/remake/najimi_f2/` |
| `dq3_throne` | 2 capturas de la sala del trono (ampliación) | `refs/dq3/remake/r_20261029_054537_throne_room_orange.png` y `r_20261029_054600_hall_torch_rows.png` |
| `ot2` | 6 capturas OT2 (paso 1 de Stage 3, biblioteca) | `refs/oct2/` |

Quedaron fuera la naturaleza, cuevas, llanuras, Shrine y los `pairs/`: pocas rectas rectilíneas o fotogramas compuestos. En la ampliación DQ3 no se dibujó piso (solo imagen integrada) y no se enmascaran sprites (los verticales del héroe quedan en el centro y no sesgan la pendiente). Las imágenes de terceros **no se suben** (`tools/ui/out/` está ignorado); los overlays con las líneas detectadas se escriben ahí.

## 4. Resultados

Nivel de la imagen integrada (detalle, E por modelo, sensibilidades e IC en `RESULTADOS.md`):

| Conjunto | Resultado |
|---|---|
| Mocks | 0, 1, 2 y 3 recuperados (20/20 remuestreos cada uno). Por capas, los mocks muestran la potencia limitada de la prueba: objetos de N1 → 0\*, objetos y piso de N2 → 1 |
| DQ3 3F (7 tomas) | **2** en seis (Y16, H24†, X3, X4, Y10†, Y11); **1** en X0. N3 no mejora a N2 en más de 0,35 puntos en ninguna. Reproduce los niveles ya publicados de las siete tomas |
| DQ3 piso 2 (13 fotogramas) | 5 estables en **2** (0143, 0149, 0156, 0202, 0204); 3 estables en 0\* (0145, 0206, 0214); 5 indeterminados (0137, 0147, 0153, 0158, 0208); ninguno estable en 1 ni en 3. La pendiente de las verticales es negativa en los 13 (IC excluye 0 en 10): hay convergencia hacia abajo |
| DQ3 trono (2 capturas) | **2** (20/20) y 2† (15/20); pendiente −9,0 y −7,4 °/H |
| OT2 (6 capturas, repetición con el script del repo; la ampliación se pidió solo para DQ3) | Imagen integrada: taberna 03 **1** (20/20), biblioteca 20 **2** (20/20), tribunal 09, calle de noche 13, plaza 16 y puente de mazmorra **0\*** (17, 13, 14 y 17 de 20). Mismos niveles que la tabla publicada. Cambian solo las etiquetas de estabilidad en los casos justos: la calle de noche pasa de «indet.» (11/20) a 0\* (13/20, apenas sobre el corte de 12/20) porque el remuestreo es otro (semilla 7). Detalle por capa en `RESULTADOS.md` |

Matriz ángulo de cámara (20°–35°) × distancia de perspectiva (14–40 H), DQ3 3F, 1643 celdas por matriz (`RESULTADOS.md` trae las cuatro matrices, el mapa de ganador, el óptimo por toma, el control con mocks y la robustez):

- **2 fugas es el mejor modelo en casi toda la matriz**: decide 1319 celdas; 1 fuga decide 2, 0 fugas ninguna, 322 empates. Óptimo de 2 fugas: **pitch 24°, D = 23 H (FOV ≈ 25°), E = 84,8 %**; a menos de 3 puntos del pico hay 48 celdas (pitch 21,5°–26°, D 21–26,5 H). Cinco de siete tomas tienen su óptimo por separado a 23–24° y 22–23,5 H.
- **Dónde gana 1 fuga**: en 175 celdas puntúa más que 2 fugas, todas en la esquina de pitch ≥ 24,5° y D ≤ 21,5 H, por 3,2 puntos como máximo (empate técnico) y con ambos modelos 18–19 puntos por debajo del óptimo. No hay una región donde 1 fuga explique bien el juez de DQ3; los empates siguen la curva de inclinación vertical constante tan θ / f (321 de 322 predicen ≥ 16 °/H con 2 fugas; el óptimo predice 11,4 y el juez mide −8 a −12 °/H). Con 0 fugas no hay ninguna región.
- **Compuesto**: no mejora al mejor modelo puro en más de 0,1 puntos en ninguna celda (es estructural: N1 y N2 comparten horizonte y el piso casi no tiene verticales). Aplanar una capa cuesta: piso en 0 fugas bajo objetos en 2 fugas, −2,7 puntos; objetos en 0 fugas sobre piso en 2 fugas, −19,1.
- La Cam 6 del visor (pitch 25°, FOV 30°, D = 19,2 H) puntúa 73,8 %, 11 puntos por debajo del pico: más perspectiva de la que mide el juez.
- Contraste (no es el juez): sobre las capturas de OT2 la misma matriz sí da celdas donde decide 1 fuga (ot2_13, E 79 %, pitch 32°–35° y D 33–40 H; ot2_20, E 48 %, a poca distancia).

Campo de visión y distancia (DQ3, FOV de 20° a 35°):

- **La pendiente de las verticales sola da FOV ≤ ~26°** para el pitch plausible (24° a 30°): X3 21° (24° con pitch 24°), X4 22° (25°), H24 24° (28°); Y16 queda por debajo de 20°. Las estimaciones centrales no pasan de 28°; solo el extremo fuerte del IC de H24 (n = 12) llega a 30°–34°. La Cam 6 del visor (pitch 25°, FOV 30°) da −13,9 °/H en el mismo método; las tomas del juez dan −7,8 (Y16), −12,3 (H24), −10,7 (X3) y −11,3 (X4).
- **El horizonte** de las líneas de profundidad aparece solo en Y10 e Y11, en **−1,00 H** (E sube por encima del paralelo en 19 y 13 puntos; el ajuste a ±1 punto abarca ±0,02 H). Con pitch 27° eso daría FOV 28,6°, pero entonces el mock exigiría ≈ −14 °/H y las tomas dan −8 a −12: las dos pruebas no cuadran a 27°.
- **Solución conjunta** (horizonte −1,00 + pendiente): pitch 23,6°–25,2°, FOV 24,6°–26,4° y D ≈ 21–23 H para X3, X4 y H24; Y16 (21°, 29 H) e Y11 (20°, 31 H) quedan en el borde del intervalo porque su inclinación es débil o su IC cruza 0. Piso 2: pitch 19°–23°, FOV 21°–27° (horizonte de un solo fotograma, 0143). Trono: pitch 22,6°, FOV 21,8° (horizonte de una sola captura).
- **Razón de escala del suelo entre la fila inferior y la superior** del panel = (0,5 − y_h) / (−0,5 − y_h): con el horizonte en −1,00 H sale **3,0** (la Cam 6 da 3,70, es decir y_h ≈ −0,87). Solo depende del horizonte, no del pitch ni del FOV, pero sí del recorte del cuadro.
- Distancia con héroe de 0,094–0,107 del alto del cuadro: FOV 20° → 27–31 H; 25° → 21–25 H; 30° → 17–21 H; 35° → 15–18 H. La cifra anterior de 18,6 H (FOV 30°) queda como cota inferior; la solución conjunta da ≈ 21–23 H.

## 4b. Política por rol sobre la maqueta 5F (13 de diciembre)

Pedido: pasillos con dirección Z (los pasillos Y de la maqueta, que miran al fondo) con 1 fuga, hubs con 2, y las salas X con las dos; muestreo de la maqueta para comparar. El muestreo son las siete salas de la maqueta que tienen toma del juez 3F (Y10, Y11, Y16 = Z; h24 = Hub; X0, X3, X5 = X). La maqueta (`data/proto_maqueta_5f.json`, congelada) se dibuja solo de lectura, con la paleta plana y las reglas de `src/s5/maqueta.js`, y sin añadir nada: sin barandas, sin efectos, sin sprites.

- `tools/fugas/maqueta_cam.py`: cámara fija por modelo, la de `mocks/lib.js` en celdas. N0 paralela con pitch; N2 pitch con yaw 0; N1 cámara nivelada con lens shift con el mismo f y el mismo horizonte que N2 (`Hc = D tan(pitch)`; el `lens` del mock usaba `D sin(pitch)`, 9 % más bajo, no coincidía con la definición de la matriz) y la misma escala en el pivote. Pivote = centro de las celdas caminables de la sala, yaw 0, 24° y 23 H (el pico global de la matriz) para todas las salas: no hay ajuste por sala.
- `tools/fugas/maqueta_policy.py`: tabla por sala. Lado juez: E de N0/N1/N2 de la toma de esa sala, en la celda (24°, 23 H) y en su mejor celda, y quién decide cada celda de su rejilla (margen >= 3 pp). Lado render: cada render puntuado con la misma regla en su celda (comprobación de que el render de N1 se lee como N1, etc.). Salida: `resultados/politica_por_rol_maqueta.json`.
- `tools/fugas/maqueta_sheet.py`: hojas toma del juez | 0 | 1 | 2 fugas. Contienen tomas de terceros: van a una carpeta fuera del repo, nunca se versionan.

| Sala | Rol | Política | E juez en (24°, 23 H): N0 / N1 / N2 | Mejor celda propia: N1 / N2 | Celdas de su rejilla que decide N1 / N2 (de 1643) |
|---|---|---|---|---|---|
| Y10 | Z | 1 fuga | 56,9 / 86,0 / 90,6 | 86,0 / 90,6 | 11 / 1057 |
| Y11 | Z | 1 fuga | 52,9 / 77,5 / 92,0 | 77,6 / 92,0 | 0 / 1397 |
| Y16 | Z | 1 fuga | 44,7 / 54,6 / 59,0 | 54,8 / 67,9 | 112 / 1050 |
| h24 | Hub | 2 fugas | 74,2 / 76,8 / 86,1 | 77,3 / 86,6 | 0 / 1380 |
| X0 | X | ambas | 74,9 / 74,9 / 86,0 | 76,0 / 87,1 | 0 / 1199 |
| X3 | X | ambas | 75,6 / 75,8 / 91,0 | 76,0 / 91,1 | 0 / 1414 |
| X5 | X | ambas | 62,0 / 67,1 / 89,1 | 67,2 / 89,2 | 0 / 1201 |

Lectura estricta de los números: la política «Z con 1 fuga» solo la apoya el juez en dos de las tres salas Z y solo en una parte de la rejilla (Y16: 112 celdas, Y10: 11, ninguna en Y11); incluso donde N1 decide, su mejor E queda por debajo del mejor E de N2 de la misma sala (Y10 4,6 puntos, Y11 14,4, Y16 13,1). En el hub y en las tres X gana N2 en el pico. El render de cada modelo se lee como ese modelo con la misma regla (E propio de 98,1 a 99,9; el N0 puntúa igual como N0 y N1 porque sin fuga en profundidad no hay horizonte que distinga).

## 4c. Salas X por capa y por ángulo de cámara (13 de diciembre)

Pedido: las salas X con 1 o 2 fugas, primero con solo el piso (piso, escaleras, cambios de altura) y después con solo los props (pilares y muros); ángulo de cámara 20, 25, 30 y 35°. Si los números no mejoran con el ángulo, se sigue con 2 fugas y la Cam 6.

Solo lado juez: las tomas DQ3 3F de X0, X3 y X5 (el archivo `juez_3f_X4.png` es en realidad la sala X5), con la misma regla de `matrix.py` y los mismos polígonos de piso dibujados a mano de `sets.py`: piso = segmentos con >= 60 % de su largo dentro de un polígono de piso; props = todos los demás (menos las máscaras de interfaz y sprites). Cámaras fijas, nada se ajusta por celda. Dos distancias: D = 19,24 H (FOV 30°, la de Cam 6) y D = 23 H (FOV 25°, el pico de la matriz global). N1 tiene el mismo f y el mismo horizonte que N2. Un `*` marca las celdas donde los dos mejores modelos quedan a menos de 3 pp (el mismo margen del proyecto): ahí no decide ninguno.

- `tools/fugas/capas_x.py`: calcula todo y escribe `resultados/capas_x_por_angulo.json`; con `--sheet <carpeta>` dibuja las hojas de capas (tienen tomas de terceros: fuera del repo).

Segmentos por capa (de cada toma):

| Sala | Piso: segmentos, % del largo | Props: segmentos, % del largo |
|---|---|---|
| X0 | 20, 6 % | 175, 94 % |
| X3 | 12, 6 % | 131, 94 % |
| X5 | 62, 53 % | 88, 47 % |

Props (pilares y muros), D = 19,24 H (FOV 30°, el de Cam 6); E de N0 / N1 / N2:

| Sala | 20° | 25° | 30° | 35° |
|---|---|---|---|---|
| X0 | 76,7 / 76,7 / 86,4 | 76,7 / 76,7 / 87,1 | 76,7 / 76,7 / 81,3 | 76,7 / 76,7 / 73,7 * |
| X3 | 76,3 / 76,3 / 92,4 | 76,3 / 76,3 / 86,8 | 76,3 / 76,3 / 79,8 | 76,3 / 76,3 / 77,0 * |
| X5 | 28,1 / 28,1 / 75,5 | 28,1 / 30,0 / 51,2 | 28,1 / 35,6 / 35,1 * | 28,1 / 28,1 / 26,2 * |
| Conjunto (largo) | 67,3 / 67,3 / 86,3 | 67,3 / 67,7 / 80,2 | 67,3 / 68,7 / 72,0 | 67,3 / 67,3 / 65,8 |

Piso (piso, escaleras, cambios de altura), D = 19,24 H (FOV 30°, el de Cam 6); E de N0 / N1 / N2:

| Sala | 20° | 25° | 30° | 35° |
|---|---|---|---|---|
| X0 | 48,3 / 48,3 / 73,8 | 48,3 / 48,3 / 77,4 | 48,3 / 48,3 / 53,3 | 48,3 / 48,3 / 48,2 * |
| X3 | 64,9 / 64,9 / 64,9 * | 64,9 / 71,1 / 71,1 * | 64,9 / 64,9 / 64,9 * | 64,9 / 64,9 / 64,9 * |
| X5 | 91,5 / 91,5 / 91,5 * | 91,5 / 92,0 / 92,0 * | 91,5 / 91,6 / 91,6 * | 91,5 / 91,5 / 91,5 * |
| Conjunto (largo) | 84,3 / 84,3 / 87,3 | 84,3 / 85,2 / 88,6 | 84,3 / 84,4 / 85,0 | 84,3 / 84,3 / 84,3 |

Props (pilares y muros), D = 23 H (FOV 25°); E de N0 / N1 / N2:

| Sala | 20° | 25° | 30° | 35° |
|---|---|---|---|---|
| X0 | 76,7 / 76,7 / 83,1 | 76,7 / 76,7 / 87,1 | 76,7 / 76,7 / 86,7 | 76,7 / 76,7 / 80,7 |
| X3 | 76,3 / 76,3 / 89,7 | 76,3 / 76,3 / 92,1 | 76,3 / 76,3 / 85,0 | 76,3 / 76,3 / 79,6 |
| X5 | 28,1 / 28,7 / 65,2 | 28,1 / 38,0 / 84,1 | 28,1 / 28,2 / 42,1 | 28,1 / 28,1 / 26,9 * |
| Conjunto (largo) | 67,3 / 67,4 / 81,9 | 67,3 / 69,2 / 88,2 | 67,3 / 67,3 / 77,7 | 67,3 / 67,3 / 70,1 |

Piso (piso, escaleras, cambios de altura), D = 23 H (FOV 25°); E de N0 / N1 / N2:

| Sala | 20° | 25° | 30° | 35° |
|---|---|---|---|---|
| X0 | 48,3 / 48,3 / 59,7 | 48,3 / 48,3 / 78,6 | 48,3 / 48,3 / 74,3 | 48,3 / 48,3 / 52,5 |
| X3 | 64,9 / 66,8 / 66,8 * | 64,9 / 64,9 / 64,9 * | 64,9 / 64,9 / 64,9 * | 64,9 / 64,9 / 64,9 * |
| X5 | 91,5 / 91,6 / 91,6 * | 91,5 / 91,9 / 91,9 * | 91,5 / 91,5 / 91,5 * | 91,5 / 91,5 / 91,5 * |
| Conjunto (largo) | 84,3 / 84,5 / 85,9 | 84,3 / 84,6 / 88,2 | 84,3 / 84,3 / 87,3 | 84,3 / 84,3 / 84,8 |

Mejor E sobre todas las distancias (14–40 H) a cada ángulo, conjunto de las tres salas (largo), con la D donde ocurre:

| Capa | Modelo | 20° | 25° | 30° | 35° |
|---|---|---|---|---|---|
| Props | N0 | 67,3 (14,0 H) | 67,3 (14,0 H) | 67,3 (14,0 H) | 67,3 (14,0 H) |
| Props | N1 | 69,3 (28,5 H) | 69,3 (22,5 H) | 69,3 (18,0 H) | 69,3 (15,0 H) |
| Props | N2 | 86,5 (18,5 H) | 88,2 (23,0 H) | 86,5 (29,5 H) | 86,5 (35,5 H) |
| Piso | N0 | 84,3 (14,0 H) | 84,3 (14,0 H) | 84,3 (14,0 H) | 84,3 (14,0 H) |
| Piso | N1 | 85,4 (26,0 H) | 85,4 (20,5 H) | 85,4 (16,5 H) | 85,3 (14,0 H) |
| Piso | N2 | 88,1 (16,5 H) | 89,1 (20,5 H) | 88,1 (26,0 H) | 88,1 (32,0 H) |
| Imagen entera | N0 | 70,9 (14,0 H) | 70,9 (14,0 H) | 70,9 (14,0 H) | 70,9 (14,0 H) |
| Imagen entera | N1 | 72,7 (28,5 H) | 72,7 (22,0 H) | 72,7 (18,0 H) | 72,6 (15,0 H) |
| Imagen entera | N2 | 86,7 (18,0 H) | 88,2 (23,0 H) | 86,7 (29,0 H) | 86,7 (35,5 H) |

Lectura estricta:

- **Ningún ángulo ni distancia hace ganar a 1 fuga en ninguna capa.** En las tres salas, en piso y en props, N1 decide 0 de las 1643 celdas de la rejilla (pitch 20–35, D 14–40 H); su mayor ventaja sobre N2 en una celda es 5,4 pp en los props de X0 y 2,1 en el piso de X0, y N2 decide 1185–1428 celdas de props por sala.
- **El piso no distingue 0, 1 y 2 fugas en estas salas.** En X5 el 99 % del largo de los segmentos de piso es horizontal y en X3 el 93 %: son líneas laterales, que los tres modelos predicen horizontales con yaw 0, y por eso las 1643 celdas de piso de X3 y de X5 quedan empatadas. En X0 el piso tiene solo 20 segmentos (6 % del largo) y la ventaja de N2 (77 contra 48) viene del 41 % de ellos casi verticales, que en la hoja quedan en los bordes del polígono junto a los pilares: es una medida de verticales, no de piso.
- **Los props sí distinguen, y lo que miden es la inclinación de las verticales.** En el mejor punto de la rejilla N2 supera a N1 por 10 (X0), 16 (X3) y 47 pp (X5), y por 19 en el conjunto (88,2 contra 69,3); N1 apenas mejora a N0 (69,3 contra 67,3).
- **El ángulo por sí solo no cambia los números; los cambia la combinación ángulo-distancia.** Con la mejor D de cada ángulo, N2 saca en props 86,5 / 88,2 / 86,5 / 86,5 a 20 / 25 / 30 / 35°: la diferencia de 1,7 pp a 25° es menor que los 3 pp del margen y cae en el paso de 0,5 H de la rejilla. La D óptima sube con la tangente del ángulo (18,5 / 23,0 / 29,5 / 35,5 H, D / tan(pitch) = 49–51), es decir, el punto de fuga de las verticales cae casi siempre a unos 4,9 alturas de imagen bajo el centro: es la misma banda de empates que ya aparecía en la matriz global.
- **Con el FOV de Cam 6 fijo (30°) el ángulo sí importa**: los props de N2 bajan 86,3 / 80,2 / 72,0 / 65,8 a 20 / 25 / 30 / 35°. A 25° con D = 23 H (FOV 25°) sacan 88,2. Es decir, Cam 6 a 25° pierde 8 pp en props frente a la misma cámara con FOV 25° (en X5, 51,2 contra 84,1).
- Las cifras de X5 (props) son las más sensibles: 88 segmentos, 7,5 de largo; entre D = 19,24 y 23 H a 25° pasa de 51 a 84.

Límites propios de esta sección: la capa de piso de X0 y X3 tiene 12–20 segmentos (6 % del largo cada una); el piso dibujado a mano es una elección de las tomas, no una medida; una sola toma por sala; el render de la maqueta por capas no se midió (por construcción un render de N2 se lee como N2: se comprobó en 4b).

## 4d. La maqueta en la cámara decidida (2 fugas, Cam 6) y el hub con 1, 2 y 3 fugas

Cámara fija, sin ajuste por celda: pitch 25 grados, FOV 30 grados, D = 19.2374 H (la Cam 6 del visor). `tools/fugas/maqueta_cam.py` ahora admite `--models N3 --yaw 25` (tres fugas = la misma cámara con yaw; los resultados de yaw 0 son idénticos a los de antes) y `tools/fugas/maqueta_sheet.py --cam6 <renders> --judge <juez> --refs <refs> --out <carpeta>` arma las hojas (juez | maqueta; y el hub h24 en 1, 2 y 3 fugas). Las hojas llevan fotogramas de terceros: se quedan fuera del repo.

E del juez en esa celda (fraccion de longitud de segmento explicada, tolerancia 2.5 grados), 0 / 1 / 2 fugas, en %:

| Sala | rol | 0 fugas | 1 fuga | 2 fugas |
|---|---|---|---|---|
| Y10 | Z | 56.9 | 64.4 | 67.8 |
| Y11 | Z | 52.9 | 62.3 | 71.6 |
| Y16 | Z | 44.7 | 46.3 | 47.4 |
| h24 | Hub | 74.2 | 77.0 | 84.1 |
| X0 | X | 74.9 | 74.9 | 86.5 |
| X3 | X | 75.6 | 76.0 | 85.8 |
| X5 (archivo X4) | X | 62.0 | 63.1 | 73.0 |

Hub h24 con yaw (tres fugas), E del juez en la misma celda: 0 grados 84.1, 5 grados 31.8, 10 grados 12.2, 15 grados 10.1, 25 grados 10.2. El ajuste libre de N3 en H24 dio yaw -0.05 grados (E 0.8664 contra 0.8663 de N2): el juez no sostiene una cámara girada.

Observacion de la maqueta (no se corrige, esta congelada): a 25 grados el muro cercano a altura completa (5.81 celdas) cubre el tercio inferior del cuadro; la toma del juez no tiene ese muro delante.

## 4e. Una fuga como cambio de coordenadas (T1), no como cámara (13 de diciembre)

Pedido de [U]: la conversión entre 1 y 2 fugas no se resuelve con la cámara (desplazamiento de lente o rotación, que es lo que
explica la web); se resuelve cambiando las coordenadas del mundo, con la cámara de la Cam 6 fija. `tools/fugas/coord_t1.py`
define T1 como UNA función del mundo a la pantalla, con su inversa exacta, y `maqueta_cam.py` ya no tiene fórmula propia para
N1: llama a T1.

    mundo (cel., relativo al pivote): xr lateral, gr profundidad de suelo, h altura
    w = D + gr                          (la profundidad NO depende de h)
    u = cx + K xr D / w                 (u NO depende de h: una vertical sigue vertical)
    v = cy + K D (hc - h) / w - K hc    hc = D tan(theta)

Medido (`python3 tools/fugas/coord_t1.py --check`): ida y vuelta de 20000 puntos, error máximo 2.8e-14 celdas; en las 28484 aristas
verticales de la maqueta (pilares y celdas de muro) el desplazamiento horizontal entre el pie y la cabeza es 0.000 px con T1 y
223 px con la Cam 6; el horizonte queda en la misma fila (-0.3701 alturas de cuadro) en T1 y en la Cam 6; la imagen de h24 es
idéntica píxel a píxel a la de la corrección anterior (0 de 984890 píxeles distintos): la geometría no cambió, solo dónde vive la
fórmula. Lo que T1 hace distinto de la Cam 6 es la conversión: las alturas no entran en la profundidad ni en u.

Hoja `T1_h24.png` (juez DQ3 3F | T1 | Cam 6; con fotogramas del juez, fuera del repo): E del juez en la celda de la Cam 6 =
77 % con T1 y 84 % con 2 fugas (el mismo 77 / 84 de la sección 4d). Lectura propia, a confirmar con [U]: T1 es mi interpretación
de "una fuga por cambio de coordenadas"; no es la T (u, v, w) de los cinco mocks de conversión de la docena de diciembre
(isométrica, planimétrica de Stage 5, militar, caballera, desplazamiento): esas fijan la imagen de cada eje unitario, T1 es
proyectiva (la imagen de un eje depende de dónde está).

## 4f. La familia T_lambda, los dos mapas de la maqueta y el ajuste a los jueces (13 de diciembre)

**La familia.** `coord_t1.py` ahora tiene `TL(lam)`: UNA conversion proyectiva del mundo a la pantalla, con la camara de la Cam 6
fija, que interpola entre T1 (lam 0, una fuga) y la Cam 6 (lam 1, dos fugas). Es construccion MIA: "1.5 fugas" = lam 0.5, a confirmar
con [U]. Con t = tan(theta): alpha = atan(lam t), f = f0 (1 + lam t^2) / (1 + lam^2 t^2), el punto principal baja a
`-f0 t + f lam t`; el pivote queda en el centro del cuadro con la escala K, el horizonte queda en la misma fila para todo lam y el
punto de fuga vertical queda a f / (lam t) bajo el centro. Medido (`python3 tools/fugas/coord_t1.py --check`): TL(0) = T1 y
TL(1) = Cam 6 con diferencia maxima 9e-13 y 1.4e-12 px sobre 4070 extremos de aristas verticales; el pivote cae en el centro del cuadro y el
horizonte en la misma fila (-0.3701 alturas de cuadro) para lam 0, 0.5 y 1. La inclinacion que predice en el borde del cuadro (x = 0.887 H):
lam 0.25 = 3.2 grados, 0.5 = 6.3, 0.75 = 9.4, 1 = 12.5.

**Los dos mapas** (`mapas/mapa_A.jpg`, `mapas/mapa_B.jpg`; `maqueta_mapa.py`; solo renders nuestros, sin fotogramas de jueces). Un
solo plano continuo no se puede dibujar con conversiones distintas (las T difieren y los bordes no empalman), asi que cada una de
las 20 salas va en su propio cuadro (Cam 6, 25 grados, FOV 30, pivote = centro de la sala) puesto segun su lugar en el plano, con un
minimapa por rol:

    A  hub 0 fugas (N0), Z 1 fuga (T1), X 2 fugas (Cam 6)
    B  hub 2 fugas (Cam 6), Z 1 fuga (T1), X 1.5 fugas (lam 0.5)

**Ajuste a los jueces** (`lambda_E.py`, `politica_fit.py`; `resultados/dial_fugas_jueces.json`, `politicas_vs_jueces.json`). E = fraccion
de la longitud de segmentos LSD dentro de 2.5 grados de la mejor de 3 familias, en la celda de la Cam 6, nada ajustado por toma.
Los roles de DQ3 son los de la maqueta (Y10, Y11, Y16 = Z; h24 = hub; X0, X3, X5 = X). **Los roles de OT2 son MI lectura** (la
maqueta no los tiene): 03 y 16 hub, 09, 13, 20 y dun0058 Z; no hay toma X.

| E medio (%) | DQ3 3F (7) | OT2 (6) | las 13 |
|---|---|---|---|
| 0 fugas en todo | 63.0 | 62.8 | 62.9 |
| 1 fuga en todo | 66.3 | 64.6 | 65.5 |
| 1.5 fugas en todo | 71.5 | 66.9 | 69.4 |
| 2 fugas en todo (Cam 6) | 73.7 | 59.6 | 67.2 |
| politica A (hub 0, Z 1, X 2) | 70.4 | 63.5 | 67.2 |
| politica B (hub 2, Z 1, X 1.5) | 68.9 | 64.4 | 66.8 |
| mejor lam unico | 0.8 (77.9) | 0.4 (68.2) | 0.7 (70.1) |
| techo: mejor lam de cada toma | 79.3 | 69.8 | 74.9 |

Por rol (E: 0 fugas / lam 0 / lam 0.5 / lam 1; mejor lam unico del rol): DQ3 Z (3) 51.5 / 57.7 / 64.6 / 62.3, mejor 0.6; DQ3 X (3)
70.8 / 71.3 / 75.0 / 81.8, mejor 0.8; DQ3 hub (1) 74.2 / 77.0 / 81.6 / 84.1, mejor 0.8; OT2 Z (4) 65.3 / 66.4 / 68.6 / 59.0, mejor
0.4; OT2 hub (2) 57.7 / 61.0 / 63.6 / 60.5, mejor 0.4.

Lectura: (1) en DQ3 ninguna de las dos politicas por rol supera a 2 fugas en todo (A 70.4 y B 68.9 contra 73.7); (2) 0 fugas en el
hub es la peor eleccion para h24 (74 contra 84); (3) en Z, 1 fuga (lam 0) no es lo que prefieren los jueces: DQ3 Z sube de 57.7 a
64.6 con lam 0.5; (4) OT2 pide lam ~0.4 y 2 fugas lo hunde (09: 65 -> 46, 13: 75 -> 67, 20: 48 -> 46 pero 64 en lam 0.5); (5) lam 0.5
queda entre los dos jueces: -2.2 puntos contra 2 fugas en DQ3 y +7.3 en OT2. Limites: son 7 y 6 tomas, una por sala, sin intervalo de
confianza por toma; las pendientes de inclinacion de Y10, Y11 y X0 estan contaminadas por lineas de suelo (la nota de `vertical_lean`
de la seccion 5), asi que el lam derivado de la inclinacion solo es confiable en h24, X3, X5 y OT2 03, 09, 20.

**h24 y la posicion del heroe** (`h24_heroe.py`, `mapas/h24_heroe.jpg`: el pivote = centro del cuadro = donde esta el heroe, en 5
puntos del transito, por 0 / 1 / 1.5 / 2 fugas). La inclinacion depende de la posicion en la pantalla (lam t / f por unidad de x), no
del cuarto: con el heroe en el centro o al pie de la rampa este, el bloque alto del borde izquierdo cae en x grande y se inclina
visiblemente con 1.5 y 2 fugas; con el heroe al oeste, norte o sur no hay objetos altos en los bordes y 1, 1.5 y 2 fugas casi no se
distinguen. Intenté medir la inclinacion visible con LSD sobre estos renders y NO la reporto: las aristas de profundidad del suelo
y de las escaleras quedan a menos de 20 grados de la vertical en T1 y contaminan el numero (mismo problema que arriba).

## 4g. A dónde empujan las 28 tomas del repo, con 2 fugas como defecto (13 de diciembre)

Objecion de [U]: elegir el mejor lambda de una toma es, por construccion, tomar el mejor ajuste, y solo vale si el % es alto. Se repite
el calculo sobre TODAS las tomas de `sets.py` (DQ3 3F 7, Najimi 13, trono 2, OT2 6 = 28), con lambda 0 a 1.5 (1 = Cam 6; sobre 1 =
mas convergencia que la Cam 6, mismo horizonte) y tres guardas (`lambda_todos.py`, `lambda_todos_plot.py`; `resultados/lambda_todos.json`,
`mapas/lambda_todos.png`):

- bootstrap de los segmentos (200): intervalo 5-95 % del mejor lambda;
- mitad ciega (100 repeticiones): lambda elegido con una mitad de los segmentos, medido en la otra contra lambda 1;
- una-toma-fuera: el unico lambda que es mejor para las otras 27, aplicado a la que queda fuera, contra lambda 1.

Los dos primeros solo miden el ruido de segmentos DENTRO de una imagen; lo que dice si el lambda sirve para otra toma es el tercero.

| E medio (%) | lam 0 | 0.25 | 0.5 | 0.6 | 0.7 | 0.8 | 0.9 | 1 (2 fugas) | 1.25 |
|---|---|---|---|---|---|---|---|---|---|
| DQ3 3F (7) | 66.3 | 67.7 | 71.5 | 74.6 | 77.1 | 77.9 | 76.8 | 73.8 | 67.3 |
| Najimi (13) | 52.4 | 56.9 | 59.1 | 58.4 | 58.0 | 57.5 | 56.2 | 54.6 | 51.8 |
| trono (2) | 37.9 | 40.3 | 52.8 | 56.0 | 53.0 | 45.1 | 40.0 | 39.0 | 37.2 |
| OT2 (6) | 64.6 | 67.0 | 66.9 | 64.2 | 62.0 | 60.7 | 60.0 | 59.6 | 58.8 |
| DQ3 (22) | 55.5 | 58.8 | 62.5 | 63.3 | 63.6 | 62.9 | 61.3 | 59.3 | 55.4 |
| las 28 | 57.4 | 60.6 | 63.4 | 63.5 | 63.3 | 62.4 | 61.0 | 59.3 | 56.2 |

Medido: (1) las 28 tomas tienen su mejor lambda por debajo de 0.95 (ninguna entre 0.95 y 1.05, ninguna sobre 1.05); mediana 0.54;
por conjunto 3F 0.79, Najimi 0.42, trono 0.58, OT2 0.37; (2) la curva de DQ3 (22) es plana de 0.5 a 0.9 (62.5-63.6) y cae 4.3 puntos
hacia 2 fugas y 8.1 hacia 1 fuga; (3) la ganancia por toma sobre 2 fugas es 8.0 puntos de media (techo, con el lambda propio de
cada una); con el lambda elegido sin ella (una-toma-fuera) es 3.46 (DQ3 22: 4.03 contra 7.44), o sea sobrevive poco menos de la mitad;
(4) por nivel de evidencia: E del mejor lambda >= 70 (9 tomas) mediana 0.79, mejor lambda unico 0.78 (E 80.4 contra 76.9 con 2 fugas),
una-toma-fuera +3.42; entre 60 y 70 (12) mediana 0.41; bajo 60 (7) mediana 0.52; (5) el mejor lambda correlaciona con el nivel de
evidencia: Spearman 0.39 con E del mejor lambda (p 0.039) y 0.41 con E de 2 fugas (p 0.030), asi que las tomas debiles empujan hacia
abajo y la mediana de las 28 (0.54) esta tirada por ellas; (6) de las 9 tomas con E >= 70, seis son DQ3 y salen entre 0.70 y 0.91 con
intervalos de bootstrap de 0.02 a 0.11 (X0 0.91, X3 0.79, X5 0.79, h24 0.81, Y11 0.80, Najimi 0202 0.70); `ot2_13` sale 0.39 con E 81;
`ot2_03` y `ot2_dun0058` tienen la curva plana (rango 2.1 y 0.4 puntos) y no identifican lambda; (7) 25 de las 28 tienen curva no
plana (rango >= 5 puntos).

Limites: la celda de la camara es fija (Cam 6, pitch 25, FOV 30) y cada toma del juez tiene su propio pitch y FOV, asi que el mejor
lambda de una toma es "cuanta inclinacion de verticales, en la Cam 6 del visor, reproduce esa imagen"; mezcla fugas con la diferencia
de camara de cada captura y no es una propiedad del estilo. Las tomas de Najimi y del trono son capturas con mucha vegetacion o
texturas, con pocas verticales limpias.

## 4h. Un solo lambda contra un lambda por sala, y qué debe coincidir con el juego (13 de diciembre)

Pedido de [U] (22:44): seguir con el lambda de DQ3 y evaluar la alternativa de construir cada sala con su propio lambda y ensamblar la maqueta con esas
salas ("el juego se vive de sala en sala"). Script `tools/fugas/maqueta_lambda_salas.py` (tableros `mapas/mapa_C_lambda_por_sala.jpg` y `mapas/mapa_D_lambda_unico.jpg`,
números en `resultados/lambda_por_sala.json`). Solo DQ3 3F (7 tomas); todo con la celda fija de la Cam 6 (pitch 25, FOV 30), el pivote = el centro de la sala.

**E (%) de las 7 tomas de DQ3 3F, media.** 2 fugas (lambda 1) 73.75; **un solo lambda 0.75: 77.66**; lambda por rol con una toma fuera (cada sala toma el promedio
de las otras salas de su rol): 77.12; lambda propio de cada toma (en la muestra, es el techo): 79.3. Por sala (E con lambda 0.75 / con el lambda de la toma):
Y16 51.5 / 59.4 (0.52), h24 85.9 / 86.3 (0.81), X0 84.8 / 87.1 (0.91), X3 90.9 / 91.1 (0.79), X5 84.8 / 85.2 (0.79), Y10 69.1 / 69.1 (0.76), Y11 76.5 / 76.8 (0.80).
Sin Y16, el techo por sala gana 0.6 puntos sobre el 0.75 único. La política por rol pierde contra el único (77.12 contra 77.66): el rol no explica el lambda en estos datos.

**Qué lambda lleva cada sala en el tablero C.** Las 7 con toma usan el de su toma. Las otras 13 usan la mediana de su rol entre esas 7 (Z 0.76, hub 0.81, X 0.79): es un
SUPUESTO mío, nada medido para esas 13 salas (en el tablero, marco fino). Salvo X0 (0.91) y Y16 (0.52), todas las salas quedan entre 0.76 y 0.81, es decir, el "lambda por sala" es en la práctica
el 0.75 único más 0.01 a 0.06. A simple vista los dos tableros no se distinguen; en las hojas juez | único | por sala (fuera del repo, llevan fotogramas de terceros) la diferencia se ve solo en Y16 y algo en X0.

**Y16 no justifica su propio lambda.** Su 0.52 viene de una toma con el héroe parado arriba de la escalera, con dos pilares enormes pegados a los bordes del cuadro (el juez la deja
con E* 59 %, la más baja de las 7, intervalo 0.43-0.58). Con h24 ya vimos que la inclinación visible depende de en qué parte del cuadro está el héroe y no de la sala; una sola toma por sala mezcla las dos cosas.

**El costo de cambiar de lambda al pasar de una sala a otra** (el TL es continuo en lambda, con el horizonte y el pivote fijos; solo cambia cuánto se inclinan las verticales).
Desplazamiento en píxeles del cuadro de 1322 x 745, mismo héroe y misma sala (h24), sobre las aristas verticales visibles (6700): 0.75 → 0.80: pie máx. 1.5, cabeza máx. 3.4 (mediana 0.7);
0.75 → 0.91: pie 5.6 / cabeza 12.1 (mediana 2.3); 0.52 → 0.75: 10.1 / 12.4; 0.52 → 0.91: 13.1 / 24.1; 0 → 0.75: 55.8 / 45.7 (mediana 20). O sea: un corte o fundido entre salas con lambda 0.76-0.81 mueve la imagen
menos de 4 px (0.3 % del ancho); la única transición cara sería a Y16 (0.52) o a X0 (0.91).

**Conclusión de este paso (mía, para que [U] la acepte o cambie):** el lambda del visor es **0.75 en todas las salas** (la meseta de DQ3 va de 0.7 a 0.8; E 77.1 / 77.7 / 77.9 a 0.70 / 0.75 / 0.80).
El lambda por sala es posible por construcción (continuo y barato), pero con estos datos aporta como máximo +1.6 puntos en muestra y pierde contra el único cuando el lambda de la sala no viene de su propia toma.
Se deja como interruptor, no como regla. Límite que sigue en pie: es el lambda para la celda Cam 6, no una propiedad del estilo del juego.

**Qué tendría que coincidir con DQ3 si se amplía la maqueta como "un nivel más del juego"** (lectura mía de los datos ya en el repo, sin construir nada; la maqueta actual sigue congelada):

| Qué | Valor | De dónde |
|---|---|---|
| Cámara | Cam 6: pitch 25, FOV 30, D = 19.2374 H, yaw 0 | decisión de 2 fugas |
| Vertical | T_lambda con lambda 0.75 (inclinación ~9.4 grados en el borde del cuadro) | 4g / esta sección |
| Unidad | 1 H = 4 celdas; el cuadro ve 10.3 H de alto en el pivote, el héroe de 1 H mide 0.097 del cuadro (el juez: 0.09-0.11) | `unidad_H_celdas`, README del juez |
| Pilares cerca del cuadro | al menos 7 H de alto y unos 3 H de ancho | README del juez, lectura a ojo |
| Decal | hexagrama de unos 4 H de ancho | README del juez |
| Lado de la cámara | balaustradas y escaleras con muro bajo, nunca muros altos | README del juez |
| Más allá del borde | paisaje (campo, cielo, agua), no vacío | README del juez |
| Proporción del plano | el remake es más cuadrado (ancho/alto ~0.93 contra ~0.79 de la maqueta) | README del juez, a revisar sala por sala |

## 4i. Decisión: conversión por sala y una vista nueva en Stage 3 (13 y 14 de diciembre)

- [U] aprobó (13 de diciembre, 23:30) la conversión por habitación: cada sala usa su propio lambda y el juego se vive de sala en sala. La construcción va en Stage 3 como una vista nueva (cámara `lam`, «Cam HD-2D» provisional), de modo que queden tres representaciones de la misma sala: 2D (plano, Cam 5), 2.5D (Stage 5, Cam 9) y HD-2D prototipo (la vista nueva).
- Valores de partida (hipótesis [R], medianas de las tomas del juez DQ3 3F por rol): Z 0.76, X 0.79, Hub 0.81; sin dato, 0.75. Un ejemplo puede declarar `lambdaByRoom`. El cambio de sala es un corte, sin fundido (el costo medido de cambiar lambda en el mismo sitio es de 1.5 a 12.4 px de 1322; sección 4h).
- Regla del viewer ([U], 14 de diciembre, 00:06): el viewer general no se cambia. Se copia (clon en `src/s3/`) para hacer la versión propia, o el cambio solo se admite si añade una propiedad genérica y opcional que todos los stages puedan aprovechar.
- Escala pendiente: Stage 3 usa 2 tiles por H y la maqueta 4 celdas por H. Queda como informe (Parte 2 del go), sin construir.
- Versión 2 del go (14 de diciembre, 01:30): tras la parada de CC en la lectura del renderer y la respuesta de [U] («ignora el error»), la vista pasa a ser un checkbox apagado por defecto sobre Cam 6 (no una cámara `lam`), sin tocar `src/stage.js` y con una sola línea genérica `view.proj` en `makeCam`. El desvío del `clamp` con T_lambda (λ 0.75: 0.154 tiles, 2.9 px de 745 en el borde inferior; λ 0.5: 0.663 tiles, 13 px; conservador, no deja ver vacío) se acepta y se reporta; medido con `maqueta_cam.py` (script local `clamp_error.py`, las imágenes quedan fuera del repo).
- Estado: go (versión 2) y prompt escritos (`go_stage3_vista_lambda_por_sala.md`, `prompt_stage3_vista_lambda_por_sala.md`), no lanzados. Referencia numérica para portar T_lambda a JS: `resultados/golden_tlam.json` (`tools/fugas/golden_tlam.py`).

## 4j. La maqueta en Stage 3 contra el juez: lo que falta es altura, no cámara (14 de diciembre)

- Con #177 y #178 en `main` (`9b02cb6c`), [U] vio que la casilla «HD-2D projection» casi no cambia la imagen y que las salas de la maqueta se ven planas frente a DQ3. Medido: la casilla cambia entre 0.6 y 5 % de los píxeles de las 7 salas con toma del juez, porque T_λ solo reparte cuánto se inclinan las verticales (el suelo, el horizonte y el pivote no se mueven con λ).
- La cámara ya es prácticamente la del juez (pitch ≈25–27°, FOV ≈30, héroe ≈0.10 del cuadro). La diferencia está en las alturas de lo vertical (`resultados/alturas_maqueta_vs_juez.json`): los 44 pilares de la maqueta miden 1.94 H de mediana (0.97–3.44 H) y 1.5 H de ancho de tapa; los del juez 3F son de al menos 7 H y ~3 H los cercanos, y MODELO_ACTUAL v2.5 da 3.7–5 H para pilares de escalera y corredor. Los muros (1.45 H) están en lo del juez (1.2–1.3 H).
- Vacío del cuadro de Stage 3 con el límite de cámara apagado: Y10 4.5 %, Y11 4.1 %, Y16 1.8 %, h24 2.3 %, X0 12.5 %, X3 10.1 %, X5 8.4 % (la regla B11 pide ≤ 2 %).
- Mock en copia (render propio en Python, `tools/fugas/mock_pilares_x5.py`, `resultados/mock_X5_pilares_45.png`): solo se sube la altura de los 44 pilares a 4.5 H en la sala X5; no se agrega nada ni se toca la maqueta congelada. La sala se lee bastante más cerca del juez. Es un mock de ilustración con una altura uniforme, no la regla (la regla de MODELO_ACTUAL es una secuencia de ≈5 H cada ≈7.3 H a los dos lados con el centro abierto).
- El «clamp» que descentra al héroe en Y10, Y11 e Y16 (266, 192 y 12 px fuera del centro con el viewer vigente) es el límite de cámara al borde de la maqueta (`E.stage.clamp`), no el desvío de 0.15 tiles de T_λ.
- Decisión de [U] (14 de diciembre, 14:24, «ok procede»): slider de offset común de λ (`λ_ef = clamp(λ_sala + offset, 0, 1)`) y héroe centrado en la maqueta con un checkbox para el límite (`go_stage3_lam_offset.md`, `prompt_stage3_lam_offset.md`). El nivel nuevo con la tabla de alturas queda a la espera de definir de dónde sale (pregunta a [U]).
- Decisión de [U] (14 de diciembre, tras la pregunta de [R] sobre el origen del nivel nuevo): **«mismas salas del 5F, archivo nuevo»**. Es el primer paso de la expansión: `data/stage3_nivel_5f_alturas.json` (copia derivada de la maqueta, solo cambia `alto` de los 44 pilares, suma común Δ = 10,229 celdas: medio 3,53 · simple 4,50 · doble 6,00 H; muros y barandas ya caen en la tabla de MODELO_ACTUAL §3 y no se tocan) más un ejemplo del modo 3 que la lee con T_λ por sala (`go_stage3_nivel_alturas.md`, `prompt_stage3_nivel_alturas.md`). El ancho del tope, el vacío del fondo (B11) y un piso realmente distinto quedan fuera y se deciden mirando el resultado.

## 4k. T como transformación de coordenadas sobre los datos, no una cámara (15 de diciembre)

- [U], 02:53-03:21: T_λ es «un cambio de cámara o superficial»; lo que se busca es la conversión de coordenadas de una base A (isométrica, cavalier, la que sea) a un espacio P con perspectiva, lo más neutra posible, que sirva a las N cámaras, que describa una sala («1.2 fugas», «2 fugas con X tilt») y que se pueda exportar («este pasa a HD-2D»: no se puede hacer con una cámara).
- Matemática, verificada por [R] en Python (no en el visor): `T(X) = X / (1 − k·X)` con `k = p·(0, cos θ, sin θ)` en el marco del foco (a lateral, u hacia la cámara, h altura). Es una homografía 3D con inversa exacta `X' / (1 + k·X')`; `T(−k) = T(k)⁻¹`; p = 0 es la identidad. `T(p = 1/D, θ = φ)` + una ortográfica de pitch φ reproduce el pinhole de Cam 6 con 2e-13 px (2000 puntos, 18.6 px/celda, D 76.95); la inversa, 1e-14 celdas. Con `−k` delante de Cam 6 la perspectiva queda cancelada.
- Fugas: las rectas convergen a un punto de fuga si y solo si `k·e ≠ 0`. Bajo una cámara de pitch φ, `fugas = 1 + tan θ / tan φ` (θ = 0 → 1, θ = φ → 2, θ = 6° con φ = 25° → 1.23). T_λ es una familia aparte (pivote y horizonte fijos), no hace falta que coincida.
- La conversión de la base cavalier a perspectiva (el extra solo de la maqueta) bajo Cam 6, medida a escala real (18.6 px/celda): proporciones en el pivote fila / ancho 0.946 (base) contra 0.423 (Cam 6), altura / ancho 1.0 contra 0.906, así que piso ×2.238 y altura ×1.103. El estiramiento del piso que conserva la proporción en cada punto NO es constante: ×1.97 a 10 celdas hacia la cámara, ×2.24 en el pivote, ×2.76 a 20 al fondo, ×3.29 a 40 (`u(j) = (D/cos φ)(1 − e^(−k cos φ j / D))`; 30 filas pasan a 69).
- Decisión pendiente de [U]: lanzar `go_stage3_transformacion_T.md` (borrador). #179 y #180 en pausa mientras tanto.

## 5. Límites (leer antes de usar los números)

- **El pitch, el FOV y el desplazamiento del punto principal se compensan** en un ajuste con una sola prueba; por eso el pitch y el FOV de los ajustes N2/N3 no se reportan. La solución conjunta usa dos pruebas independientes, pero el horizonte sale de **dos tomas** (3F) o de **una** (piso 2, trono) y se supone que todo el conjunto es una sola cámara.
- **Las pruebas por capa pierden potencia**: los mocks N2 por capas no recuperan N2 (objetos → 1, piso → 1) porque cada capa tiene pocas direcciones. Así, «objetos y piso con cámaras distintas» no se puede decidir con este método; la «cámara común» es un indicio, no una prueba.
- **«0\*» no es «paralela».** En fotogramas de 555 × 312 hay pocos segmentos largos y el nivel salta con la tolerancia o el peso.
- **La pendiente depende del recorte y del ancho/alto**; por eso se da en °/H y el valor en el borde aparte (los −6,9 / −10,9 / −9,5 / −10,0 de la página publicada eran valores **en el borde**, y no hay que compararlos con la curva del mock en °/H).
- Pendiente medida con LSD sobre una captura de juego (sprites, texturas, cuantización): puede estar sesgada hacia valores débiles; la curva del mock se midió con los mismos parámetros, pero sin esa suciedad.
- Y10 da pendiente de signo contrario (+14,5 °/H, n = 15): no sostiene ningún FOV; X0 (nivel 1) tiene IC de −13,1 a −1,8.
- **Matriz**: una sola fracción de héroe (0,097) para convertir D en f; cambiarla a 0,090 o 0,105 mueve la distancia óptima a 25 o 21,5 H, no el ángulo. Yaw 0 para todos los modelos (el N0 libre con yaw ±89° puntúa más que el N0 constante de la matriz). 1 fuga es un lomo, no un pico: la matriz no distingue «1 fuga a esta distancia» de «1 fuga con este horizonte». Siete tomas de una sola sala.
- El pitch de partida (≈ 27°) sale de las calcomanías vistas enteras en H24 e Y10 (profundidad/ancho 0,45–0,46, ±10 %); la solución conjunta lo corrige a ≈ 24°, en el borde de esa tolerancia.

## 6. Cómo reproducirlo

Dependencias (ninguna entra en el visor): `numpy`, `scipy` (BSD), `opencv-python` (Apache-2.0), `Pillow` (HPND), `playwright` (Apache-2.0) y Chrome para renderizar los mocks.

```
# desde la raíz del repo; las siete tomas del juez 3F viven en la rama docs/juez-5f-remake
python3 tools/fugas/validate.py                         # mocks N0..N3 x (all, floor, objects) -> resultados/fugas_mocks.json
python3 tools/fugas/run.py --set dq3_3f --judge <carpeta con juez_3f_*.png> --boot 20
python3 tools/fugas/run.py --set dq3_najimi,dq3_throne --boot 20
python3 tools/fugas/run.py --set ot2 --boot 20          # opcional
python3 tools/fugas/distance.py --results docs/crystallizers/03-stage/research/metodologia/fugas/resultados \
        --out docs/crystallizers/03-stage/research/metodologia/fugas/resultados      # FOV 20-35 y solución conjunta
python3 tools/fugas/mocks/render_mocks.py --refs --out /tmp/vp/mockrefs             # mocks de referencia para el control de la matriz
python3 tools/fugas/matrix.py --refs <carpeta refs/> --judge <carpeta juez_3f_*.png> --mocks /tmp/vp/mockrefs \
        --out docs/crystallizers/03-stage/research/metodologia/fugas/resultados      # matriz pitch x distancia
python3 tools/fugas/report.py --results docs/crystallizers/03-stage/research/metodologia/fugas/resultados  # RESULTADOS.md (incluye la matriz)
# T_lambda, mapas de la maqueta, ajuste a los jueces y h24 (seccion 4f)
python3 tools/fugas/coord_t1.py --check                                     # T1 y TL contra la Cam 6 (necesita data/ de la maqueta)
python3 tools/fugas/lambda_E.py --judge <carpeta juez_3f_*.png> --refs <carpeta refs/> --out <resultados>   # dial_fugas_jueces.json
python3 tools/fugas/politica_fit.py --dial <resultados>/dial_fugas_jueces.json --out <resultados>          # politicas_vs_jueces.json
python3 tools/fugas/maqueta_mapa.py --renders <carpeta con {sala}_{N0|N1|L50|N2}.png> --dial <...json> --out <carpeta>   # mapa_A / mapa_B
python3 tools/fugas/h24_heroe.py --out <carpeta>                            # h24 con el heroe en 5 puntos x 4 modelos
python3 tools/fugas/lambda_todos.py --judge <carpeta> --refs <refs> --out <resultados>   # 28 tomas, seccion 4g
python3 tools/fugas/lambda_todos_plot.py --json <resultados>/lambda_todos.json --out <png>
python3 tools/fugas/maqueta_lambda_salas.py --data <data/> --lam-json <resultados>/lambda_todos.json --out <carpeta> [--judge <juez> --sheets <hojas>]   # seccion 4h
python3 tools/fugas/report_matrix.py --results docs/crystallizers/03-stage/research/metodologia/fugas/resultados \
        --html /tmp/vp/matriz.html                                                   # página de mapas de calor (JS en línea, sin dependencias)
```

Tiempos aproximados con dos núcleos: 20–90 s por imagen con 20 remuestreos; los mocks y la calibración, 4 min; el barrido FOV, 5 s una vez hechos los JSON.

## 7. Archivos

`tools/fugas/vp.py` (motor), `sets.py` (recortes, máscaras, polígonos de piso, fracción del héroe), `run.py`, `validate.py`, `distance.py`, `matrix.py`, `maqueta_cam.py`, `maqueta_policy.py`, `maqueta_sheet.py`, `coord_t1.py`, `lambda_E.py`, `politica_fit.py`, `maqueta_mapa.py`, `h24_heroe.py`, `lambda_todos.py`, `lambda_todos_plot.py`, `maqueta_lambda_salas.py`, `golden_tlam.py`, `capas_x.py`, `mock_pilares_x5.py`, `report_matrix.py`, `report.py`, `mocks/` (mock de la sala en canvas + render con Chrome); `resultados/fugas_*.json`, `resultados/distancia_juez.json`, `resultados/matriz_angulo_distancia.json`, `resultados/politica_por_rol_maqueta.json`, `resultados/capas_x_por_angulo.json`, `resultados/dial_fugas_jueces.json`, `resultados/politicas_vs_jueces.json`, `resultados/lambda_todos.json`, `resultados/lambda_por_sala.json`, `resultados/golden_tlam.json` (constantes y 100 puntos proyectados de T_lambda, para portarla a JS); `mapas/mapa_A.jpg`, `mapas/mapa_B.jpg`, `mapas/h24_heroe.jpg`, `mapas/lambda_todos.png`, `mapas/mapa_C_lambda_por_sala.jpg`, `mapas/mapa_D_lambda_unico.jpg` (solo renders de la maqueta); `go_stage3_vista_lambda_por_sala.md` y `prompt_stage3_vista_lambda_por_sala.md` (el go y el prompt para CC de la vista nueva de Stage 3); `RESULTADOS.md`.

T sobre los datos (15 de diciembre): `go_stage3_transformacion_T.md`, `prompt_stage3_transformacion_T.md`. También sin listar arriba: `go_stage3_lam_offset.md`, `prompt_stage3_lam_offset.md`, `go_stage3_nivel_alturas.md`, `prompt_stage3_nivel_alturas.md`.

Ajuste de T por sala y tipos de fugas (15 de diciembre, noche): `go_stage3_ajuste_T_por_sala.md`, `prompt_stage3_ajuste_T_por_sala.md`, `tipos_de_fugas.md`. Hecho nuevo: las T con el mismo foco se componen sumando `k` (`T_{k2}∘T_{k1} = T_{k1+k2}`, verificado a 1.4e-14).
