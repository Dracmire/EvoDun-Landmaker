# PP2 paso G (v2) · tomas R1 de salas del 5F a 71° con los 44 pilares de la v4.6 (verdad por píxel y MiDaS crudo)

Rama `docs/25d-vessel-pp3`, commit base **b2ba0f2** (`b2ba0f25a9e1ea07e40adb3b596650fed5d02ebb`; el del paso E, parte B). Entrada `../vessel_prueba_B/entrada/vessel_prueba_B_5F.npz`, sha256 `f977a8b800bbaf94c6ff0ecd033d00bb865b6a138eba5aa3ef75a6c6ed1f5f86` (coincide). Pilares: la tabla del encargo (44, v4.6); el archivo `pilares_v46_sobre_v2c.json` (sha256 `e6ef4d2d5521caaa334aba3e6b340437e855522ecb98af1a511d12eeab4fc478` según el encargo) no está en el repo y no lo pude comprobar. Modelo `dpt_beit_large_512` (XChengCode 4c37fbb), pesos de `~/pp3/weights/`, Python 3.10.22, torch 2.14.1+cu130, timm 0.6.12, CPU; el script del paso D (`~/pp7/`) estaba. No toqué `src/`, `tools/`, otras carpetas de `pp2/` o `pp3/`, ni `vessel_prueba_B/`, `_B2/`, `_D/` ni `_E/`. Sin veredicto.

## 1 · Qué se hizo

- **Lote A** (8 tomas): X0, X4, h17+X1, h23, h25, Y16 y, como controles, Y11 y h19. El mensaje que lanzó el paso no decía «lote B» ni «lote C», así que **no se hicieron** X6, h18+X2, h20, h24 (lote B) ni X3, X5 e Y10 (lote C); el script ya lleva sus cámaras de la tabla y corre con el mismo código.
- **Escena y render como en el paso D** (superficie continua en piso, escalera y cara; muros como prismas; barandas como planos; Z = 8/3; héroe del 8l × 4/3 de 4.2667 × 10.6667 celdas de mundo; una luz direccional, albedo por id con la variación de ±5 %, pilar albedo 0,70 con f = c = id), con **los 44 pilares dibujados en todas las tomas**, la **mira a la z del piso de la sala** y la cámara, el héroe y la ventana tal como los da la tabla del encargo (no se movió ni recalculó nada). Solo R1. Mismos ids que D más 8 = pilar; no se cortó ni se quitó ningún muro.
- **Verdad por píxel de R1** (`prof_real`, `normal`, `ids`, `celda`, `pilar`) y **MiDaS crudo** (float32, sin normalizar; el RGB entra al tamaño del renderer; el transform del repo lo redimensiona y la salida vuelve al tamaño de la imagen, bicúbica). `camara_K`, `camara_M` y `camara_ancho_alto` van en cada `R1.npz`, con la misma convención que en D.
- **Comprobaciones de la entrada:** las posiciones de cámara de la tabla coinciden con «mira + D · (cos 71°, 0, sen 71°)» a ≤ 0,01 celda; las 44 filas de pilares coinciden con el npz en clase, altura y «sobresale del muro» (todas); el lado en t = alto da 6,000 ± 0,0002 en los 44; las cajas del piso de las 15 salas coinciden con lo esperado por [R] (las 15).

## 2 · Héroe, cámara y márgenes

El esperado era ≈ 1000 px (≈ 37 × 28 px, ±5 %); no frena el paso. Márgenes: caja de los píxeles de piso, escalera y cara de la sala al borde de la imagen (esperado ≥ 40 px por lado); el mínimo es **48 px (X4)**; ninguna sala por debajo de 40.

| Sala | Lote | Imagen (ancho × alto) | D | Héroe (fila, col, z pies) | Área (px) | Caja (px) | Esperada ≈ 1000: diferencia | Fracción visible | Margen izq. / arriba / der. / abajo (px) | Entrada de la red (alto × ancho) | MiDaS (s, no hasheado) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| X0 | A | 1012 × 428 | 99.81 | (18, 91, 4.0) | 1147 | 37 × 32 | +14.7 % | 1.0 | 166 / 118 / 172 / 130 | 512 × 1216 | 20.69 |
| X4 | A | 565 × 406 | 94.63 | (95, 89, 16.0) | 965 | 39 × 26 | -3.5 % | 1.0 | 141 / 174 / 103 / 48 | 352 × 512 | 2.09 |
| h17X1 | A | 808 × 623 | 145.27 | (53, 37, 0.0) | 1062 | 37 × 30 | +6.2 % | 1.0 | 132 / 148 / 172 / 142 | 512 × 672 | 6.87 |
| h23 | A | 670 × 609 | 141.94 | (206, 36, -4.0) | 808 | 41 × 22 | -19.2 % | 1.0 | 125 / 263 / 228 / 104 | 512 × 576 | 5.27 |
| h25 | A | 558 × 478 | 111.48 | (202, 89, 16.0) | 1043 | 38 × 29 | +4.3 % | 1.0 | 114 / 138 / 110 / 84 | 512 × 608 | 6.27 |
| Y16 | A | 452 × 428 | 99.82 | (218, 49, -4.0) | 860 | 42 × 23 | -14.0 % | 1.0 | 117 / 218 / 218 / 109 | 480 × 512 | 4.81 |
| Y11 | A | 542 × 1266 | 295.22 | (144, 159, 0.0) | 1008 | 37 × 29 | +0.8 % | 1.0 | 79 / 216 / 95 / 99 | 1184 × 512 | 19.71 |
| h19 | A | 738 × 698 | 162.84 | (153, 63, 0.0) | 1027 | 38 × 29 | +2.7 % | 1.0 | 172 / 188 / 140 / 153 | 512 × 544 | 4.85 |

Fuera del ±5 % esperado: X0 (+14.7 %), h17X1 (+6.2 %), h23 (-19.2 %), Y16 (-14.0 %). El héroe se ve completo (fracción visible 1,0) en las 8 tomas.

## 3 · Medidas por toma

| Sala | nada | piso | escalera | cara | muro | baranda | héroe | pilar | Celdas vistas (piso / escalera / cara) | Fracción del piso de la sala visible | `prof_real` (mín – máx) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| X0 | 22.82 | 39.66 | 0.00 | 0.00 | 24.65 | 0.69 | 0.27 | 11.91 % | 2843 / 0 / 0 | 0.8659 | 75.43 – 104.09 |
| X4 | 0.00 | 66.74 | 0.00 | 1.76 | 29.10 | 0.00 | 0.42 | 1.98 % | 2922 / 0 / 56 | 0.9918 | 71.65 – 122.88 |
| h17X1 | 15.13 | 44.94 | 2.70 | 0.00 | 27.74 | 0.19 | 0.21 | 9.10 % | 3816 / 192 / 0 | 0.9788 | 98.42 – 155.36 |
| h23 | 6.14 | 48.36 | 3.57 | 0.26 | 37.12 | 1.67 | 0.20 | 2.68 % | 3573 / 236 / 14 | 0.9199 | 95.59 – 151.70 |
| h25 | 0.00 | 43.22 | 2.96 | 2.27 | 47.14 | 0.95 | 0.39 | 3.06 % | 2433 / 171 / 64 | 0.98 | 87.07 – 141.42 |
| Y16 | 0.00 | 32.51 | 6.15 | 0.16 | 57.64 | 3.10 | 0.45 | 0.00 % | 1119 / 221 / 7 | 0.6597 | 57.03 – 109.94 |
| Y11 | 19.10 | 54.81 | 4.83 | 1.68 | 14.11 | 0.48 | 0.15 | 4.83 % | 6419 / 553 / 92 | 0.9338 | 240.26 – 325.21 |
| h19 | 0.00 | 66.69 | 4.61 | 7.31 | 18.96 | 0.48 | 0.20 | 1.74 % | 5654 / 305 / 281 | 0.9319 | 116.59 – 177.96 |

## 4 · Pilares: cuáles quedan tapados y cuáles no

Píxeles visibles (de R1) de los pilares de la ventana de cada sala según la tabla; todos los pilares están dibujados, así que también se ven los de fuera de la ventana si caen dentro de la imagen:

| Sala | Pilares de su ventana (tabla): píxeles visibles | Pilares de la ventana sin ningún píxel | Pilares visibles fuera de la ventana (id: px) | Pilares con algún píxel (de 44) |
|---|---|---|---|---|
| X0 | 1: 1753, 2: 1746, 38: 5888, 39: 5888, 40: 5785, 41: 5785, 43: 5254, 44: 4693, 45: 5184 | — | 18: 37, 19: 37, 29: 5008, 46: 4510 | 13 |
| X4 | 3: 0, 4: 0 | 3, 4 | 33: 1270, 34: 3263 | 2 |
| h17X1 | 1: 592, 3: 744, 12: 4724, 18: 4138, 21: 4992, 22: 4923, 30: 283, 32: 12, 46: 4263 | — | 8: 5196, 17: 5129, 24: 2613, 33: 2811, 40: 1850, 45: 3520 | 15 |
| h23 | 27: 7010 | — | 5: 1693, 6: 2220 | 3 |
| h25 | 37: 5423 | — | 5: 356, 14: 2397 | 3 |
| Y16 | — | — | — | 0 |
| Y11 | 7: 4628, 25: 6552, 26: 4198, 35: 1838 | — | 9: 4708, 15: 4088, 16: 4921, 23: 2241 | 8 |
| h19 | 5: 2983, 27: 5958 | — | — | 2 |

Pilares de la ventana **sin ningún píxel visible**: X4: pilares 3, 4. Once pilares tienen el centro en una celda de muro del npz (2, 4, 26, 27, 30, 31, 32, 39, 44, 46, 47); su base (`z_base` × Z) queda dentro del prisma del muro y no se movió ni se cortó el muro, como pide el encargo. En los pilares 2, 4, 30, 31, 32 y 47 el tope queda bajo el tope del muro de su celda central (sobresale ≤ 0).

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

`tomas/<X0|X4|h17X1|h23|h25|Y16|Y11|h19>/R1.npz` (`rgb`, `crudo`, `prof_real`, `normal`, `ids`, `celda`, `pilar`, `camara_K`, `camara_M`, `camara_ancho_alto`) y `R1.png` (render | MiDaS normalizado solo para verlo | `prof_real` normalizada); `contacto_G.png`; `vessel_prueba_G.json` (incluye las cámaras de los tres lotes, la tabla de pilares con los píxeles visibles por toma, las medidas y las cajas del piso); `tiempos_midas_NO_HASHEADO.json` (tiempos de pared, excluidos de los hashes porque cambian entre corridas); `HASHES_vessel_prueba_G.txt` (dos corridas, mismos hashes).
