# PP2 paso G (v2), lote B · tomas R1 de X6, h18+X2, h20 y h24 a 71° con los 44 pilares de la v4.6 (verdad por píxel y MiDaS crudo)

Rama `docs/25d-vessel-pp3`, commit base **c618d81** (`c618d816f395d45034165661bd876335d95aac5e`; el del lote A del paso G). Entrada `../vessel_prueba_B/entrada/vessel_prueba_B_5F.npz`, sha256 `f977a8b800bbaf94c6ff0ecd033d00bb865b6a138eba5aa3ef75a6c6ed1f5f86` (coincide). Pilares: la tabla del encargo (44, v4.6); el archivo `pilares_v46_sobre_v2c.json` (sha256 `e6ef4d2d5521caaa334aba3e6b340437e855522ecb98af1a511d12eeab4fc478` según el encargo) no está en el repo y no lo pude comprobar. Modelo `dpt_beit_large_512` (XChengCode 4c37fbb), pesos de `~/pp3/weights/`, Python 3.10.22, torch 2.14.1+cu130, timm 0.6.12, CPU; el script del paso D (`~/pp7/`) estaba. No toqué `src/`, `tools/`, otras carpetas de `pp2/` o `pp3/`, ni `vessel_prueba_B/`, `_B2/`, `_D/`, `_E/` ni `_G/` (el lote A, commit c618d81, no se repitió ni se tocó; este lote va en su propia carpeta, `vessel_prueba_G_loteB/`). Sin veredicto.

## 1 · Qué se hizo

- **Lote B** (4 tomas): X6, h18+X2, h20 y h24, pedido solo para el lote B. Los lotes A (ya entregado) y C (X3, X5 e Y10) no se hicieron aquí; el script y las cámaras son los mismos del lote A.
- **Escena y render como en el paso D** (superficie continua en piso, escalera y cara; muros como prismas; barandas como planos; Z = 8/3; héroe del 8l × 4/3 de 4.2667 × 10.6667 celdas de mundo; una luz direccional, albedo por id con la variación de ±5 %, pilar albedo 0,70 con f = c = id), con **los 44 pilares dibujados en todas las tomas**, la **mira a la z del piso de la sala** y la cámara, el héroe y la ventana tal como los da la tabla del encargo (no se movió ni recalculó nada). Solo R1. Mismos ids que D más 8 = pilar; no se cortó ni se quitó ningún muro.
- **Verdad por píxel de R1** (`prof_real`, `normal`, `ids`, `celda`, `pilar`) y **MiDaS crudo** (float32, sin normalizar; el RGB entra al tamaño del renderer; el transform del repo lo redimensiona y la salida vuelve al tamaño de la imagen, bicúbica). `camara_K`, `camara_M` y `camara_ancho_alto` van en cada `R1.npz`, con la misma convención que en D.
- **Comprobaciones de la entrada:** las posiciones de cámara de la tabla coinciden con «mira + D · (cos 71°, 0, sen 71°)» a ≤ 0,01 celda; las 44 filas de pilares coinciden con el npz en clase, altura y «sobresale del muro» (todas); el lado en t = alto da 6,000 ± 0,0002 en los 44; las cajas del piso de las 15 salas coinciden con lo esperado por [R] (las 15).

## 2 · Héroe, cámara y márgenes

El esperado era ≈ 1000 px (≈ 37 × 28 px, ±5 %); no frena el paso. Márgenes: caja de los píxeles de piso, escalera y cara de la sala al borde de la imagen (esperado ≥ 40 px por lado); el mínimo es **77 px (X6)**; ninguna sala por debajo de 40.

| Sala | Lote | Imagen (ancho × alto) | D | Héroe (fila, col, z pies) | Área (px) | Caja (px) | Esperada ≈ 1000: diferencia | Fracción visible | Margen izq. / arriba / der. / abajo (px) | Entrada de la red (alto × ancho) | MiDaS (s, no hasheado) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| X6 | B | 741 × 589 | 137.47 | (105, 123, 16.0) | 994 | 37 × 28 | -0.6 % | 1.0 | 126 / 172 / 92 / 77 | 512 × 640 | 6.41 |
| h18X2 | B | 797 × 631 | 147.23 | (53, 144, 0.0) | 1019 | 36 × 29 | +1.9 % | 1.0 | 170 / 163 / 122 / 118 | 512 × 640 | 3.98 |
| h20 | B | 726 × 706 | 164.61 | (154, 114, 0.0) | 995 | 38 × 28 | -0.5 % | 1.0 | 119 / 186 / 186 / 132 | 512 × 512 | 2.98 |
| h24 | B | 590 × 632 | 147.33 | (205, 135, -4.0) | 873 | 38 × 24 | -12.7 % | 1.0 | 156 / 263 / 128 / 104 | 544 × 512 | 3.47 |

Fuera del ±5 % esperado: h24 (-12.7 %). El héroe se ve completo (fracción visible 1,0) en las 4 tomas.

## 3 · Medidas por toma

| Sala | nada | piso | escalera | cara | muro | baranda | héroe | pilar | Celdas vistas (piso / escalera / cara) | Fracción del piso de la sala visible | `prof_real` (mín – máx) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| X6 | 0.21 | 62.24 | 4.64 | 4.64 | 23.00 | 0.91 | 0.23 | 4.12 % | 5338 / 366 / 249 | 0.9402 | 113.65 – 170.04 |
| h18X2 | 17.21 | 42.97 | 2.62 | 0.00 | 25.82 | 0.22 | 0.20 | 10.96 % | 3725 / 189 / 0 | 0.9636 | 99.84 – 157.50 |
| h20 | 0.02 | 65.61 | 4.91 | 5.46 | 20.00 | 0.44 | 0.19 | 3.36 % | 5637 / 320 / 220 | 0.9117 | 118.22 – 181.33 |
| h24 | 2.26 | 44.39 | 8.21 | 0.00 | 39.19 | 1.68 | 0.23 | 4.04 % | 3112 / 430 / 0 | 0.9218 | 100.53 – 157.64 |

## 4 · Pilares: cuáles quedan tapados y cuáles no

Píxeles visibles (de R1) de los pilares de la ventana de cada sala según la tabla; todos los pilares están dibujados, así que también se ven los de fuera de la ventana si caen dentro de la imagen:

| Sala | Pilares de su ventana (tabla): píxeles visibles | Pilares de la ventana sin ningún píxel | Pilares visibles fuera de la ventana (id: px) | Pilares con algún píxel (de 44) |
|---|---|---|---|---|
| X6 | 4: 0, 9: 4214, 16: 4841, 34: 2702 | 4 | 15: 3203, 23: 42, 25: 1149, 31: 229, 35: 1605 | 8 |
| h18X2 | 4: 475, 11: 4725, 19: 4011, 20: 5000, 23: 4083, 29: 4726, 31: 407, 44: 3856, 47: 9 | — | 2: 619, 9: 5084, 16: 5108, 25: 8139, 34: 3344, 41: 2111, 43: 3414 | 16 |
| h20 | 14: 3915, 15: 4815, 26: 6005, 35: 1105, 42: 1381 | — | — | 5 |
| h24 | 26: 6904 | — | 14: 4318, 37: 3615, 42: 217 | 4 |

Pilares de la ventana **sin ningún píxel visible**: X6: pilares 4. Once pilares tienen el centro en una celda de muro del npz (2, 4, 26, 27, 30, 31, 32, 39, 44, 46, 47); su base (`z_base` × Z) queda dentro del prisma del muro y no se movió ni se cortó el muro, como pide el encargo. En los pilares 2, 4, 30, 31, 32 y 47 el tope queda bajo el tope del muro de su celda central (sobresale ≤ 0).

## 5 · Tabla de pilares tal como se usó

| id | Tipo | (fila, col) | z_base | alto | t0 | lado_base | Celda bajo el centro: clase, altura | z superficie × Z | z_base × Z | Diferencia | Sobresale del muro (calculado) | Fracción de la base sobre muro | Lado en t = alto | ¿Coincide con la tabla? |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | medio | (37.0, 71.0) | 0.0 | 3.885 | 0.0 | 4.543 | piso, 0.0 | 0.0 | 0.0 | 0.0 | — | 0.4331 | 5.9999 | sí |
| 2 | medio | (37.0, 111.0) | 0.0 | 3.885 | 0.0 | 4.543 | muro, 5.809999942779541 | 15.493 | 0.0 | -15.4933 | -1.925 | 0.5465 | 5.9999 | sí |
| 3 | medio | (76.0, 71.0) | 0.0 | 3.885 | 0.0 | 4.543 | piso, 0.0 | 0.0 | 0.0 | 0.0 | — | 0.5918 | 5.9999 | sí |
| 4 | medio | (76.0, 111.0) | 0.0 | 3.885 | 0.0 | 4.543 | muro, 5.809999942779541 | 15.493 | 0.0 | -15.4933 | -1.925 | 0.6259 | 5.9999 | sí |
| 5 | simple | (181.0, 68.5) | 0.0 | 7.771 | 0.0 | 3.086 | piso, 0.0 | 0.0 | 0.0 | 0.0 | — | 0.1905 | 6.0001 | sí |
| 6 | doble | (202.0, 7.5) | 0.0 | 13.771 | 6.0 | 3.086 | piso, 0.0 | 0.0 | 0.0 | 0.0 | — | 0.0 | 6.0001 | sí |
| 7 | doble | (204.0, 172.5) | 0.0 | 13.771 | 6.0 | 3.086 | piso, 0.0 | 0.0 | 0.0 | 0.0 | — | 0.0 | 6.0001 | sí |
| 8 | simple | (87.0, 29.5) | 6.0 | 7.771 | 0.0 | 3.086 | piso, 6.0 | 16.0 | 16.0 | 0.0 | — | 0.1905 | 6.0001 | sí |
| 9 | simple | (87.0, 148.5) | 6.0 | 7.771 | 0.0 | 3.086 | piso, 6.0 | 16.0 | 16.0 | 0.0 | — | 0.1905 | 6.0001 | sí |
| 10 | doble | (110.5, 7.5) | 0.0 | 13.771 | 6.0 | 3.086 | piso, 0.0 | 0.0 | 0.0 | 0.0 | — | 0.0 | 6.0001 | sí |
| 11 | simple | (43.5, 155.5) | 0.0 | 7.771 | 0.0 | 3.086 | piso, 0.0 | 0.0 | 0.0 | 0.0 | — | 0.1111 | 6.0001 | sí |
| 12 | simple | (44.5, 26.5) | 0.0 | 7.771 | 0.0 | 3.086 | piso, 0.0 | 0.0 | 0.0 | 0.0 | — | 0.1111 | 6.0001 | sí |
| 14 | simple | (170.5, 108.5) | 0.0 | 7.771 | 0.0 | 3.086 | piso, 0.0 | 0.0 | 0.0 | 0.0 | — | 0.0 | 6.0001 | sí |
| 15 | simple | (134.0, 140.0) | 0.0 | 7.771 | 0.0 | 3.086 | piso, 0.0 | 0.0 | 0.0 | 0.0 | — | 0.0363 | 6.0001 | sí |
| 16 | simple | (87.0, 132.0) | 6.0 | 7.771 | 0.0 | 3.086 | piso, 6.0 | 16.0 | 16.0 | 0.0 | — | 0.1905 | 6.0001 | sí |
| 17 | simple | (87.0, 46.5) | 6.0 | 7.771 | 0.0 | 3.086 | piso, 6.0 | 16.0 | 16.0 | 0.0 | — | 0.1905 | 6.0001 | sí |
| 18 | simple | (31.0, 26.5) | 0.0 | 7.771 | 0.0 | 3.086 | piso, 0.0 | 0.0 | 0.0 | 0.0 | — | 0.4603 | 6.0001 | sí |
| 19 | simple | (31.0, 155.5) | 0.0 | 7.771 | 0.0 | 3.086 | piso, 0.0 | 0.0 | 0.0 | 0.0 | — | 0.4603 | 6.0001 | sí |
| 20 | simple | (43.5, 175.0) | 0.0 | 7.771 | 0.0 | 3.086 | piso, 0.0 | 0.0 | 0.0 | 0.0 | — | 0.4603 | 6.0001 | sí |
| 21 | simple | (44.5, 7.0) | 0.0 | 7.771 | 0.0 | 3.086 | piso, 0.0 | 0.0 | 0.0 | 0.0 | — | 0.4603 | 6.0001 | sí |
| 22 | simple | (70.0, 7.0) | 0.0 | 7.771 | 0.0 | 3.086 | piso, 0.0 | 0.0 | 0.0 | 0.0 | — | 0.2449 | 6.0001 | sí |
| 23 | simple | (69.0, 175.0) | 0.0 | 7.771 | 0.0 | 3.086 | piso, 0.0 | 0.0 | 0.0 | 0.0 | — | 0.3447 | 6.0001 | sí |
| 24 | medio | (87.0, 8.0) | 6.0 | 3.885 | 0.0 | 4.543 | piso, 6.0 | 16.0 | 16.0 | 0.0 | — | 0.4898 | 5.9999 | sí |
| 25 | doble | (87.0, 172.5) | 0.0 | 13.771 | 6.0 | 3.086 | piso, 0.0 | 0.0 | 0.0 | 0.0 | — | 0.0 | 6.0001 | sí |
| 26 | doble | (184.0, 145.0) | 0.0 | 13.771 | 6.0 | 3.086 | muro, 5.809999942779541 | 15.493 | 0.0 | -15.4933 | 7.961 | 0.5238 | 6.0001 | sí |
| 27 | doble | (184.0, 34.0) | 0.0 | 13.771 | 6.0 | 3.086 | muro, 5.809999942779541 | 15.493 | 0.0 | -15.4933 | 7.961 | 1.0 | 6.0001 | sí |
| 29 | simple | (31.0, 141.0) | 0.0 | 7.771 | 0.0 | 3.086 | piso, 0.0 | 0.0 | 0.0 | 0.0 | — | 0.1905 | 6.0001 | sí |
| 30 | medio | (81.0, 44.5) | 0.0 | 3.885 | 0.0 | 4.543 | muro, 11.8100004196167 | 31.493 | 0.0 | -31.4933 | -7.925 | 0.5238 | 5.9999 | sí |
| 31 | medio | (81.0, 148.5) | 0.0 | 3.885 | 0.0 | 4.543 | muro, 11.8100004196167 | 31.493 | 0.0 | -31.4933 | -7.925 | 0.5238 | 5.9999 | sí |
| 32 | medio | (81.0, 30.5) | 0.0 | 3.885 | 0.0 | 4.543 | muro, 11.8100004196167 | 31.493 | 0.0 | -31.4933 | -7.925 | 0.5238 | 5.9999 | sí |
| 33 | medio | (87.0, 63.0) | 6.0 | 3.885 | 0.0 | 4.543 | piso, 6.0 | 16.0 | 16.0 | 0.0 | — | 0.3197 | 5.9999 | sí |
| 34 | medio | (87.0, 117.0) | 6.0 | 3.885 | 0.0 | 4.543 | piso, 6.0 | 16.0 | 16.0 | 0.0 | — | 0.2857 | 5.9999 | sí |
| 35 | medio | (130.5, 147.5) | 0.0 | 3.885 | 0.0 | 4.543 | piso, 0.0 | 0.0 | 0.0 | 0.0 | — | 0.2358 | 5.9999 | sí |
| 37 | simple | (204.0, 108.5) | 6.0 | 7.771 | 0.0 | 3.086 | piso, 6.0 | 16.0 | 16.0 | 0.0 | — | 0.0 | 6.0001 | sí |
| 38 | simple | (11.0, 47.0) | 1.5 | 7.771 | 0.0 | 3.086 | piso, 1.5 | 4.0 | 4.0 | 0.0 | — | 0.4762 | 6.0001 | sí |
| 39 | simple | (11.0, 135.0) | 1.5 | 7.771 | 0.0 | 3.086 | muro, 7.309999942779541 | 19.493 | 4.0 | -15.4933 | 1.961 | 0.5238 | 6.0001 | sí |
| 40 | simple | (16.6, 74.0) | 1.5 | 7.771 | 0.0 | 3.086 | piso, 1.5 | 4.0 | 4.0 | 0.0 | — | 0.0 | 6.0001 | sí |
| 41 | simple | (16.6, 108.0) | 1.5 | 7.771 | 0.0 | 3.086 | piso, 1.5 | 4.0 | 4.0 | 0.0 | — | 0.0 | 6.0001 | sí |
| 42 | simple | (183.0, 108.5) | 0.0 | 7.771 | 0.0 | 3.086 | piso, 0.0 | 0.0 | 0.0 | 0.0 | — | 0.3968 | 6.0001 | sí |
| 43 | simple | (31.0, 128.5) | 1.5 | 7.771 | 0.0 | 3.086 | piso, 1.5 | 4.0 | 4.0 | 0.0 | — | 0.3968 | 6.0001 | sí |
| 44 | simple | (31.0, 115.0) | 1.5 | 7.771 | 0.0 | 3.086 | muro, 7.309999942779541 | 19.493 | 4.0 | -15.4933 | 1.961 | 0.8095 | 6.0001 | sí |
| 45 | simple | (31.0, 61.0) | 1.5 | 7.771 | 0.0 | 3.086 | piso, 1.5 | 4.0 | 4.0 | 0.0 | — | 0.4853 | 6.0001 | sí |
| 46 | simple | (31.0, 47.0) | 0.0 | 7.771 | 0.0 | 3.086 | muro, 7.059999942779541 | 18.827 | 0.0 | -18.8267 | 0.711 | 0.6145 | 6.0001 | sí |
| 47 | medio | (81.0, 134.5) | 0.0 | 3.885 | 0.0 | 4.543 | muro, 11.8100004196167 | 31.493 | 0.0 | -31.4933 | -7.925 | 0.5238 | 5.9999 | sí |

## 6 · Caja del piso de las 15 salas (clase 1 con `pa_v2` = id)

| Sala | Filas | Columnas | Celdas de piso | Esperado por [R] (filas, columnas, celdas) | ¿Coincide? |
|---|---|---|---|---|---|
| X0 | 6–31 | 47–134 | 1708 | 6–31, 47–134, 1708 | sí |
| X4 | 86–108 | 71–108 | 734 | 86–108, 71–108, 734 | sí |
| h17X1 | 30–73 | 6–66 | 2028 | 30–73, 6–66, 2028 | sí |
| h23 | 187–219 | 16–54 | 599 | 187–219, 16–54, 599 | sí |
| h25 | 187–219 | 70–109 | 1248 | 187–219, 70–109, 1248 | sí |
| Y16 | 209–224 | 41–54 | 144 | 209–224, 41–54, 144 | sí |
| Y11 | 86–211 | 129–173 | 3202 | 86–211, 129–173, 3202 | sí |
| h19 | 131–181 | 36–86 | 2113 | 131–181, 36–86, 2113 | sí |
| X6 | 86–128 | 93–156 | 1254 | 86–128, 93–156, 1254 | sí |
| h18X2 | 30–76 | 115–175 | 2031 | 30–76, 115–175, 2031 | sí |
| h20 | 130–183 | 90–140 | 2094 | 130–183, 90–140, 2094 | sí |
| h24 | 187–222 | 118–156 | 818 | 187–222, 118–156, 818 | sí |
| X3 | 37–76 | 71–110 | 1600 | 37–76, 71–110, 1600 | sí |
| X5 | 86–128 | 7–86 | 1996 | 86–128, 7–86, 1996 | sí |
| Y10 | 104–204 | 6–31 | 2413 | 104–204, 6–31, 2413 | sí |

## Archivos

`tomas/<X6|h18X2|h20|h24>/R1.npz` (`rgb`, `crudo`, `prof_real`, `normal`, `ids`, `celda`, `pilar`, `camara_K`, `camara_M`, `camara_ancho_alto`) y `R1.png` (render | MiDaS normalizado solo para verlo | `prof_real` normalizada); `contacto_G.png`; `vessel_prueba_G.json` (incluye las cámaras de los tres lotes, la tabla de pilares con los píxeles visibles por toma, las medidas y las cajas del piso); `tiempos_midas_NO_HASHEADO.json` (tiempos de pared, excluidos de los hashes porque cambian entre corridas); `HASHES_vessel_prueba_G.txt` (dos corridas, mismos hashes).
