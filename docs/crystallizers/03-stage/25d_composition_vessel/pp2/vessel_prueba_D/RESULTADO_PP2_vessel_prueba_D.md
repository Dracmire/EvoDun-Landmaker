# PP2 paso D · salas enteras a 71° con pilares v4.3, MiDaS crudo y verdad por píxel (R1 neutro, R2 tonal)

Rama `docs/25d-vessel-pp3`, commit base **6cda7d9** (`6cda7d911bede18ce4458961eb3df9d5007b35c0`; el del paso B2, `6cda7d9`, sin commits nuevos). Entrada `../vessel_prueba_B/entrada/vessel_prueba_B_5F.npz` (no se copia), sha256 `f977a8b800bbaf94c6ff0ecd033d00bb865b6a138eba5aa3ef75a6c6ed1f5f86` (coincide). Escena: la del npz más los 10 pilares de la tabla; sin techo, talud, suelo exterior ni nada más. Los archivos de pilares de la v4.3 no están en el repo: la tabla del encargo es la entrada (los sha256 que da el encargo van en el json, no los pude comprobar). Modelo `dpt_beit_large_512` (XChengCode 4c37fbb), pesos de `~/pp3/weights/`, Python 3.10.22, torch 2.14.1+cu130, timm 0.6.12, CPU; el código del B2 (`~/pp7/`) estaba. No toqué `src/`, `tools/`, otras carpetas de `pp2/` o `pp3/`, ni `vessel_prueba_B/` ni `vessel_prueba_B2/`. Sin veredicto.

## 1 · Qué se hizo

- **Geometría del B2 sin cambios** (superficie continua en piso, escalera y cara; muros como prismas; barandas como planos sin grosor; vacío sin geometría; Z = 8/3; héroe del 8l × 4/3, 4.2667 × 10.6667, plano vertical blanco, sin luz, id 7), **más 10 pilares** (id 8): cuadrados en planta, lados alineados a los ejes, lado = `lado_base` hasta `t0` y `lado_base + 0,375 (t − t0)² / (alto − t0)` después; 16 tramos con secciones cuadradas en t = alto · k/16, caras planas entre secciones y tapa plana. En t = alto el lado da 6,000 ± 0,0002 en los diez (tabla de abajo). z de mundo = (`z_base` + t) × Z; x e y no se escalan. No se cortó ni se quitó ningún muro.
- **Una luz direccional** (hacia la luz en (este, norte, arriba) = (−0,45; −0,55; 0,70) normalizado), intensidad 0,25 + 0,75 · max(0, n · L), sin focos, sombras, niebla ni oclusión ambiental. Albedo gris por id (piso 0,80; escalera 0,72; cara 0,62; muro 0,62; baranda 0,45 con la normal hacia la cámara; pilar 0,70) con la variación de ±5 % por celda de la tabla del encargo. El héroe, blanco y sin luz.
- **Cámara C71** por sala, con las posiciones y distancias de la tabla de [R]: perspectiva, FOV 30° vertical, pitch 71°, yaw 0, f = 8 · D px, punto principal en el centro de la imagen, una muestra por píxel (centro del píxel), sin suavizado. Mando la posición; la distancia posición–mira calculada coincide con la D de la tabla (más abajo).
- **3 salas × 2 renders = 6 tomas.** R1 neutro; R2 con la regla tonal por planos (q1 y q2 = percentiles 33,33 y 66,67 de `prof_real` sobre los píxeles con geometría; cerca × 0,60, lejos c + (1 − c) · 0,35, medio igual; el héroe no se toca). MiDaS una vez por toma sobre el RGB al tamaño del renderer, sin reducirlo ni cortarlo antes; el transform del repo hace el resto; salida devuelta al tamaño de la imagen (bicúbica) y guardada cruda en float32.
- **Verdad de R1** por píxel: `prof_real` (z a lo largo del eje de la cámara), `normal` (este, norte, arriba), `ids` (con 8 = pilar), `celda` (fila, col; para el héroe y los pilares, la celda bajo el centro del objeto) y `pilar`. En `R1.npz` la cámara va como `camara_K` (3 × 3), `camara_M` (3 × 4, mundo (fila, col, z) → cámara con x a la derecha, y hacia abajo, z hacia adelante) y `camara_ancho_alto`.

## 2 · Comprobación del héroe

La comprobación que mandaba parar (X3 R1): área medida **1000 px** contra ≈ 986 (+1.4 %, bajo el 10 %) con fracción visible 1.0; no hubo paro.

| Sala | Héroe (fila, col, z) | Caja (px) | Área (px) | Esperada | Diferencia | Fracción visible |
|---|---|---|---|---|---|---|
| X5 | (106, 47, 16.0) | 38 × 28 | 991 | ≈ 1003 | -1.2 % | 1.0 |
| X3 | (55, 90, 0.0) | 37 × 28 | 1000 | ≈ 986 | +1.4 % | 1.0 |
| Y10 | (153, 18, 0.0) | 36 × 28 | 973 | ≈ 992 | -1.9 % | 1.0 |

## 3 · Cámaras y márgenes

| Sala | Imagen (ancho × alto) | D | Distancia posición–mira (calculada) | Margen izq. / arriba / der. / abajo (px) |
|---|---|---|---|---|
| X5 | 924 × 542 | 126.42 | 126.4277 | 121 / 146 / 134 / 58 |
| X3 | 600 × 536 | 125.02 | 125.0204 | 126 / 148 / 141 / 114 |
| Y10 | 406 × 1036 | 241.65 | 241.654 | 95 / 134 / 92 / 92 |

El margen es la distancia al borde de la imagen de la caja de los píxeles de piso, escalera y cara cuya celda pertenece a la sala; el encargo espera ≥ 40 px por lado: el mínimo medido es 58 px (X5, abajo). No cambié la tabla.

## 4 · Pilares tal como se usaron

| id | Sala | Tipo | (fila, col) | z_base | alto | t0 | lado_base | Celda bajo el centro | z superficie × Z | z_base × Z | Diferencia | Lado en t = alto | Píxeles visibles |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | X3 | medio | (37.0, 71.0) | 0.0 | 3.885 | 0.0 | 4.543 | [37, 71] piso | 0.0 | 0.0 | 0.0 | 5.9999 | 1749 |
| 2 | X3 | medio | (37.0, 111.0) | 0.0 | 3.885 | 0.0 | 4.543 | [37, 111] muro | 15.493 | 0.0 | -15.4933 | 5.9999 | 1704 |
| 3 | X3 | medio | (76.0, 71.0) | 0.0 | 3.885 | 0.0 | 4.543 | [76, 71] piso | 0.0 | 0.0 | 0.0 | 5.9999 | 56 |
| 4 | X3 | medio | (76.0, 111.0) | 0.0 | 3.885 | 0.0 | 4.543 | [76, 111] muro | 15.493 | 0.0 | -15.4933 | 5.9999 | 54 |
| 8 | X5 | simple | (87.0, 29.5) | 6.0 | 7.771 | 0.0 | 3.086 | [87, 29] piso | 16.0 | 16.0 | 0.0 | 6.0001 | 5150 |
| 17 | X5 | simple | (87.0, 46.5) | 6.0 | 7.771 | 0.0 | 3.086 | [87, 46] piso | 16.0 | 16.0 | 0.0 | 6.0001 | 4708 |
| 24 | X5 | medio | (87.0, 8.0) | 6.0 | 3.885 | 0.0 | 4.543 | [87, 8] piso | 16.0 | 16.0 | 0.0 | 5.9999 | 2384 |
| 33 | X5 | medio | (87.0, 63.0) | 6.0 | 3.885 | 0.0 | 4.543 | [87, 63] piso | 16.0 | 16.0 | 0.0 | 5.9999 | 2363 |
| 6 | Y10 | doble | (202.0, 7.5) | 0.0 | 13.771 | 6.0 | 3.086 | [202, 7] piso | 0.0 | 0.0 | 0.0 | 6.0001 | 4626 |
| 10 | Y10 | doble | (110.5, 7.5) | 0.0 | 13.771 | 6.0 | 3.086 | [110, 7] piso | 0.0 | 0.0 | 0.0 | 6.0001 | 6667 |

La base (`z_base` × Z) frente a la superficie del npz bajo el centro: coincide en 8 de los 10; **no coincide en el pilar 2 de X3, el pilar 4 de X3**: su centro cae sobre muro (tope del muro a 15,493 de mundo contra una base a 0). No lo cambié, como pide el encargo: esos pilares quedan con la base dentro del prisma del muro. Los pilares 3 y 4 de X3 (esquinas sur) tienen muy pocos píxeles visibles (56 y 54 px); no comprobé qué los tapa.

## 5 · Medidas por toma (R1; R2 tiene la misma geometría)

| Sala | nada | piso | escalera | cara | muro | baranda | héroe | pilar |
|---|---|---|---|---|---|---|---|---|
| X5 | 12.05 | 53.84 | 3.50 | 4.85 | 21.77 | 0.88 | 0.20 | 2.92 % |
| X3 | 0.00 | 62.19 | 0.00 | 0.00 | 36.02 | 0.36 | 0.31 | 1.11 % |
| Y10 | 23.14 | 57.42 | 6.28 | 1.67 | 7.76 | 0.82 | 0.23 | 2.69 % |

| Sala | Celdas distintas vistas (piso / escalera / cara) | Fracción del piso de la sala visible | `prof_real` (mín – máx) | Píxeles visibles por pilar |
|---|---|---|---|---|
| X5 | 5080 / 367 / 303 | 0.9739 | 103.69 – 158.88 | {'8': 5150, '17': 4708, '24': 2384, '33': 2363} |
| X3 | 3481 / 0 / 0 | 0.8661 | 85.24 – 134.56 | {'1': 1749, '2': 1704, '3': 56, '4': 54} |
| Y10 | 3969 / 403 / 61 | 0.9706 | 190.22 – 257.46 | {'6': 4626, '10': 6667} |

## 6 · MiDaS y tonal R2

El tamaño de entrada de la red es el que sale del transform del repo sobre cada imagen (alto × ancho):

| Sala | Entrada de la red R1 (alto × ancho) | R2 | Tiempo R1 / R2 (s, no hasheado) | Rango del crudo R1 | Rango del crudo R2 | q1 / q2 (R2) | Píxeles cerca / medio / lejos |
|---|---|---|---|---|---|---|---|
| X5 | 512 × 864 | 512 × 864 | 7.64 / 8.51 | 1023.8 – 6682.9 | 839.0 – 5730.2 | 124.01 / 130.86 | 146293 / 146667 / 146511 |
| X3 | 512 × 576 | 512 × 576 | 4.02 / 4.51 | 392.8 – 6458.3 | 450.7 – 6974.0 | 116.09 / 126.29 | 106845 / 106455 / 107300 |
| Y10 | 1312 × 512 | 1312 × 512 | 23.95 / 22.91 | 1376.5 – 6888.6 | 1365.1 – 5869.0 | 232.98 / 243.86 | 107269 / 107490 / 107554 |

## Archivos

`tomas/<X5|X3|Y10>/R1.npz` (`rgb`, `crudo`, `prof_real`, `normal`, `ids`, `celda`, `pilar`, `camara_K`, `camara_M`, `camara_ancho_alto`), `R1.png` (render | MiDaS normalizado solo para verlo | `prof_real` normalizada, más cerca = más claro), `R2.npz` (`rgb`, `crudo`, `planos`, `q1`, `q2`) y `R2.png` (render | MiDaS); `contacto_D.png` (3 filas × R1, MiDaS R1, `prof_real`, R2, MiDaS R2); `vessel_prueba_D.json`; `HASHES_vessel_prueba_D.txt` (dos corridas, mismos hashes).
