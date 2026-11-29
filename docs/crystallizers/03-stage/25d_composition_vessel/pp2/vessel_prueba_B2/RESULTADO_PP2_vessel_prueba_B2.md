# PP2 paso B2 · tomas de profundidad sobre el vessel de prueba, héroe y encuadre corregidos, tres cámaras

Rama `docs/25d-vessel-pp3`, commit base **0b91b86** (`0b91b860f526805d7e7a716d464b756436af1a12`; el del paso B, que no cambia). Entrada `../vessel_prueba_B/entrada/vessel_prueba_B_5F.npz` (no se copia), sha256 `f977a8b800bbaf94c6ff0ecd033d00bb865b6a138eba5aa3ef75a6c6ed1f5f86` (coincide). Escena solo la del npz. Modelo `dpt_beit_large_512` (XChengCode 4c37fbb), pesos de `~/pp3/weights/`, Python 3.10.22, timm 0.6.12, CPU; el entorno y el código (`~/pp7/`) del 8l y del paso B estaban. No toqué `src/`, `tools/`, otras carpetas de `pp2/` o `pp3/`, ni `vessel_prueba_B/` ni `vessel_luces_b/`. Sin veredicto.

## 1 · Qué se hizo

- **Punto de mira = los pies del héroe** (base de su plano, sobre la superficie de su celda, z = `altura` × Z), en las tres cámaras, como el 8l. Es una decisión de [R] y [U] tomada tras un paro mío: con la cámara mirando al centro del héroe (lo que decía el encargo) el área del héroe en A / sala 0 dio **1244 px** (−13,7 %, caja 42 × 32) y la condición dura mandó parar; apuntando a los pies da 1442 px. Ese paro está registrado en la conversación, no en el repo. D se mide de la cámara a ese punto.
- **Factor vertical Z = 8/3** (hipótesis de [R], no verificada, aplicada tal cual) a `altura`, `soporte` y `baranda_alto`; x e y no se escalan. Niveles de mundo: superior 16.0, X0 4.0, normal 0, sub-terraza -4.0; baranda 8.0; muro 15.4933 sobre su soporte.
- **Héroe:** el del 8l × 4/3. Verifiqué las dimensiones en el código del 8l (`vscene.py`, VS_SCALE 2): **3,2 × 8,0** celdas de mundo, como decía el encargo; el nuevo mide **4.2667 × 10.6667** (plano vertical, blanco, sin luz, id 7).
- **Cámaras A, P y L** con las distancias del encargo (perspectiva, FOV 30° vertical, pitch 71°, 512 × 448, de sur a norte, yaw 0), **luces del 8l sin escalar (k = 1)** y un solo ajuste de conos sobre la escena. Geometría, ids, cortes de muro y render (Lambert, sombras proyectadas, ambiente 0,25) como en el paso B, con el único cambio de Z.
- **90 tomas** (3 cámaras × 15 salas × color y blanco), con MiDaS crudo sin normalizar, profundidad real, ids y celda. Ni retroproyección, votos, vecinos ni K-means. Contactos `contacto_A.png`, `contacto_P.png` y `contacto_L.png`.

## 2 · Cámaras y héroe medido

| Cámara | D | Alto visible | Ancho visible | Px por celda | Héroe esperado | Héroe medido, sala 0 (caja, área) | Área en las 15 tomas de color (mín – máx) |
|---|---|---|---|---|---|---|---|
| A | 91.958 | 49.2801 | 56.3202 | 9.0909 | 44 × 35 px, ≈ 1442 px | 44 × 35 px, 1442 px | 1303 – 1442 |
| P | 52.249 | 28.0002 | 32.0002 | 15.9999 | ≈ 77 × 62 px, ≈ 4467 px | 84 × 69 px, 5274 px | 4870 – 5274 |
| L | 139.33 | 74.6667 | 85.3334 | 6.0 | ≈ 29 × 23 px, ≈ 628 px | 28 × 22 px, 584 px | 528 – 584 |

En A, sala 0, el héroe ocupa **1442 px** (objetivo 1442, desviación 0.0 %). Los esperados de P (4467 px) y L (628 px) no eran condiciones; lo medido está en la tabla. Área del héroe por sala y cámara. **Y16 sale menor en las tres cámaras** (fracción visible A 0.9036, P 0.9234, L 0.9041): un muro en las celdas (220–222, 55) tapa el borde derecho del héroe (186 px de muro dentro de su caja en A). La regla de corte del 8l, que reproduzco tal cual, solo comprueba las líneas cámara–pies y cámara–cabeza por el centro del héroe, y no ve ese muro; no la cambié. En las otras 84 tomas la fracción visible es 1,0 y no hay cortes de muro. En A el área de las 15 tomas es 1442 px salvo Y16 (1303 px, -9.6 %):

| Sala | Héroe (fila, col) | z de los pies (mundo) | Área A (15 tomas, color) | Área A (blanco) | Área P | Área L |
|---|---|---|---|---|---|---|
| X0 (0) | (20, 90) | 4.0 | 1442 | 1442 | 5274 | 584 |
| X3 (3) | (55, 90) | 0.0 | 1442 | 1442 | 5274 | 584 |
| X4 (4) | (92, 89) | 16.0 | 1442 | 1442 | 5274 | 584 |
| X5 (5) | (106, 47) | 16.0 | 1442 | 1442 | 5274 | 584 |
| X6 (6) | (104, 121) | 16.0 | 1442 | 1442 | 5274 | 584 |
| Y10 (10) | (153, 18) | 0.0 | 1442 | 1442 | 5274 | 584 |
| Y11 (11) | (143, 159) | 0.0 | 1442 | 1442 | 5274 | 584 |
| Y16 (16) | (217, 53) | -4.0 | 1303 | 1303 | 4870 | 528 |
| h17 (17) | (57, 38) | 0.0 | 1442 | 1442 | 5274 | 584 |
| h18 (18) | (56, 142) | 0.0 | 1442 | 1442 | 5274 | 584 |
| h19 (19) | (156, 60) | 0.0 | 1442 | 1442 | 5274 | 584 |
| h20 (20) | (156, 119) | 0.0 | 1442 | 1442 | 5274 | 584 |
| h23 (23) | (201, 43) | -4.0 | 1442 | 1442 | 5274 | 584 |
| h24 (24) | (201, 132) | -4.0 | 1442 | 1442 | 5274 | 584 |
| h25 (25) | (202, 89) | 16.0 | 1442 | 1442 | 5274 | 584 |

**Alto de pantalla del muro más alto visible en A / sala 0** (hipótesis de Z): 124 px = **13.64 celdas de pantalla** a 9.0909 px por celda (muro en la celda [34, 71], tope a 19.4933 de mundo; método: mayor tramo vertical continuo de pixeles de cara de muro (id 5, cara vertical) en una columna de la imagen). El tramo llega a la última fila de la imagen (fila 447), así que es un mínimo: el muro sigue fuera de cuadro. Se reporta, no se compara con nada.

## 3 · Luces (8l sin escalar)

| Luz | Origen → destino | Posición (x, y, z) | Cono inicial (int/ext) | Cono final (int/ext) |
|---|---|---|---|---|
| L1 | sala 10 → sala 5 | [-2.8299, 187.6649, 40.0] | 14/20 | 34/40 |
| L2 | sala 11 → sala 4 | [191.5549, 167.2692, 40.0] | 14/20 | 34/40 |
| L3 | sala 25 → sala 6 | [76.4187, 240.752, 40.0] | 14/20 | 34/40 |
| L4 | sala 5 → sala 17 | [51.4528, 125.7351, 60.0] | 14/20 | 34/40 |
| L5 | sala 6 → sala 18 | [113.8506, 123.0413, 60.0] | 14/20 | 34/40 |
| L6 | puntual radial, sala 4 | [89.0679, 92.4379, 30.0] | — (radio de corte 20.0) | — |

Desplazamientos y alturas del 8l tal como están (L1 a L3: 40 y 40; L4 y L5: 20 y 60; L6: 14 sobre el piso del X4, radio 20, 1/d²; E0 = 0,75, ambiente 0,25); alturas de las fuentes absolutas, como en el 8l. El ajuste de conos dio **10 vueltas**. Conos que llegan al tope de 40°: L1, L2, L3, L4, L5. **Salas que no quedan con 1 o 2 influencias:** X0, X3, X5, Y11, Y16, h18, h19, h20, h23, h24.

| Sala | Influencias (>10 %) | L1 | L2 | L3 | L4 | L5 | L6 |
|---|---|---|---|---|---|---|---|
| X0 (0) | 0 | 0.0 | 0.0 | 0.0 | 0.0944 | 0.0737 | 0.0 |
| X3 (3) | 0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| X4 (4) | 2 | 0.5353 | 0.0897 | 0.0 | 0.0 | 0.0 | 0.6018 |
| X5 (5) | 3 | 0.6835 | 0.1122 | 0.0 | 0.1757 | 0.0 | 0.0 |
| X6 (6) | 2 | 0.0259 | 0.2586 | 0.0 | 0.0 | 0.2161 | 0.0 |
| Y10 (10) | 1 | 0.1334 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| Y11 (11) | 0 | 0.0 | 0.0319 | 0.0 | 0.0 | 0.0 | 0.0 |
| Y16 (16) | 0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| h17 (17) | 1 | 0.0 | 0.0 | 0.0 | 0.1247 | 0.0 | 0.0 |
| h18 (18) | 0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0743 | 0.0 |
| h19 (19) | 0 | 0.0036 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| h20 (20) | 0 | 0.0 | 0.0295 | 0.0 | 0.0 | 0.0 | 0.0 |
| h23 (23) | 0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| h24 (24) | 0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| h25 (25) | 1 | 0.0 | 0.0 | 0.1985 | 0.0 | 0.0 | 0.0 |

`luces_planta.png` y `luces_cobertura.png`, como en el 8l. Las mismas luces valen para las tres cámaras y para color y blanco.

## 4 · Medidas descriptivas por toma (sin umbrales)

Todas las medidas de las 90 tomas están en el json (área y caja del héroe, ventana en celdas al nivel del héroe, celdas distintas vistas, fracción del piso visible, porcentaje de píxeles por id, fracción visible del héroe, cortes de muro). Resumen de las tomas de color:

| Sala | Piso de la sala visible, A | P | L | Celdas distintas vistas (piso / escalera / cara), A | P | L |
|---|---|---|---|---|---|---|
| X0 (0) | 0.6211 | 0.4216 | 0.85 | 1612 / 0 / 0 | 818 / 0 / 0 | 3247 / 0 / 0 |
| X3 (3) | 0.8994 | 0.6054 | 0.828 | 1636 / 0 / 0 | 1017 / 0 / 0 | 4377 / 0 / 0 |
| X4 (4) | 0.9914 | 0.8136 | 0.9914 | 2041 / 0 / 55 | 896 / 0 / 10 | 5516 / 158 / 200 |
| X5 (5) | 0.7822 | 0.4638 | 0.9916 | 2008 / 309 / 126 | 941 / 64 / 3 | 4805 / 412 / 241 |
| X6 (6) | 0.8625 | 0.5451 | 0.9528 | 2187 / 208 / 97 | 919 / 10 / 13 | 5028 / 383 / 239 |
| Y10 (10) | 0.5781 | 0.3274 | 0.8396 | 1867 / 0 / 27 | 790 / 0 / 0 | 3445 / 86 / 132 |
| Y11 (11) | 0.4777 | 0.2444 | 0.7013 | 2035 / 0 / 0 | 796 / 0 / 0 | 3719 / 32 / 83 |
| Y16 (16) | 0.5538 | 0.498 | 0.502 | 923 / 171 / 1 | 389 / 4 / 0 | 2120 / 219 / 0 |
| h17 (17) | 0.877 | 0.368 | 0.8789 | 2350 / 112 / 0 | 966 / 32 / 0 | 3350 / 208 / 0 |
| h18 (18) | 0.8924 | 0.3908 | 0.8936 | 2274 / 109 / 0 | 973 / 29 / 0 | 3287 / 213 / 0 |
| h19 (19) | 0.9551 | 0.3799 | 0.9308 | 2523 / 74 / 46 | 982 / 0 / 0 | 4353 / 240 / 267 |
| h20 (20) | 0.9166 | 0.3728 | 0.9226 | 2532 / 74 / 34 | 997 / 0 / 0 | 4470 / 240 / 174 |
| h23 (23) | 0.9231 | 0.6252 | 0.9034 | 1517 / 230 / 0 | 725 / 195 / 0 | 2811 / 229 / 11 |
| h24 (24) | 0.9154 | 0.6812 | 0.8866 | 1205 / 387 / 0 | 733 / 194 / 0 | 2685 / 410 / 0 |
| h25 (25) | 0.9928 | 0.7708 | 0.9928 | 1292 / 159 / 96 | 962 / 18 / 0 | 4367 / 186 / 64 |

| Cámara (color, media de las 15 salas) | nada | piso | escalera | cara | muro | baranda | héroe |
|---|---|---|---|---|---|---|---|
| A | 5.63 | 60.29 | 3.95 | 1.43 | 26.85 | 1.23 | 0.62 % |
| P | 1.56 | 83.35 | 3.30 | 0.09 | 8.62 | 0.78 | 2.29 % |
| L | 10.50 | 52.85 | 3.09 | 2.40 | 30.03 | 0.88 | 0.25 % |

Muros cortados entre la cámara y el héroe: ninguna toma.

## Archivos

`tomas/<A|P|L>/<color|blanco>/R<sala>.png` (toma | MiDaS crudo normalizado solo para verlo | profundidad real normalizada, más cerca = más claro) y `R<sala>.npz` (`crudo` f16, `prof_real` f32, `ids` u8, `celda` i16 × 2, `sala`, `heroe`); `luces_planta.png`; `luces_cobertura.png`; `contacto_A.png`, `contacto_P.png`, `contacto_L.png`; `vessel_prueba_B2.json`; `HASHES_vessel_prueba_B2.txt` (dos corridas, mismos hashes). En los `.npz`, la celda de los píxeles de héroe es la celda donde está de pie, la de una baranda es su celda, y −1 donde no hay nada.
