# PP2 paso G (v2), lote C · tomas R1 de X3, X5 e Y10 a 71° con los 44 pilares de la v4.6 (verdad por píxel y MiDaS crudo)

Rama `docs/25d-vessel-pp3`, commit base **15bdc2b** (`15bdc2b1ae753432307c01ec38534dc3b80cdbcb`; el del lote B del paso G, `15bdc2b`). Entrada `../vessel_prueba_B/entrada/vessel_prueba_B_5F.npz`, sha256 `f977a8b800bbaf94c6ff0ecd033d00bb865b6a138eba5aa3ef75a6c6ed1f5f86` (coincide). Pilares: la tabla del encargo (44, v4.6); el archivo `pilares_v46_sobre_v2c.json` (sha256 `e6ef4d2d5521caaa334aba3e6b340437e855522ecb98af1a511d12eeab4fc478` según el encargo) no está en el repo y no lo pude comprobar. Modelo `dpt_beit_large_512` (XChengCode 4c37fbb), pesos de `~/pp3/weights/`, Python 3.10.22, torch 2.14.1+cu130, timm 0.6.12, CPU; el script del paso D (`~/pp7/`) estaba. No toqué `src/`, `tools/`, otras carpetas de `pp2/` o `pp3/`, ni `vessel_prueba_B/`, `_B2/`, `_D/`, `_E/` ni `_G/` ni `_G_loteB/` (los lotes A y B no se repitieron ni se tocaron; este lote va en su propia carpeta, `vessel_prueba_G_loteC/`). Sin veredicto.

## 1 · Qué se hizo

- **Lote C** (3 tomas): X3, X5 e Y10, las salas del paso D, ahora con **los 44 pilares de la v4.6** (D llevaba 10 de la v4.3), la **mira a la z del piso** y la cámara y el héroe de la tabla del encargo, que no coinciden con los de D. Los lotes A y B no se repitieron. El archivo `claude/stage_pp2_pasoG_v2_pilares_v46_go.md` que nombraba el mensaje no está en el repo: usé el mismo prompt de los lotes A y B, que ya tenía.
- **Escena y render como en el paso D** (superficie continua en piso, escalera y cara; muros como prismas; barandas como planos; Z = 8/3; héroe del 8l × 4/3 de 4.2667 × 10.6667 celdas de mundo; una luz direccional, albedo por id con la variación de ±5 %, pilar albedo 0,70 con f = c = id), con **los 44 pilares dibujados en todas las tomas**, la **mira a la z del piso de la sala** y la cámara, el héroe y la ventana tal como los da la tabla del encargo (no se movió ni recalculó nada). Solo R1. Mismos ids que D más 8 = pilar; no se cortó ni se quitó ningún muro.
- **Verdad por píxel de R1** (`prof_real`, `normal`, `ids`, `celda`, `pilar`) y **MiDaS crudo** (float32, sin normalizar; el RGB entra al tamaño del renderer; el transform del repo lo redimensiona y la salida vuelve al tamaño de la imagen, bicúbica). `camara_K`, `camara_M` y `camara_ancho_alto` van en cada `R1.npz`, con la misma convención que en D.
- **Comprobaciones de la entrada:** las posiciones de cámara de la tabla coinciden con «mira + D · (cos 71°, 0, sen 71°)» a ≤ 0,01 celda; las 44 filas de pilares coinciden con el npz en clase, altura y «sobresale del muro» (todas); el lado en t = alto da 6,000 ± 0,0002 en los 44; las cajas del piso de las 15 salas coinciden con lo esperado por [R] (las 15).

## 2 · Héroe, cámara y márgenes

El esperado era ≈ 1000 px (≈ 37 × 28 px, ±5 %); no frena el paso. Márgenes: caja de los píxeles de piso, escalera y cara de la sala al borde de la imagen (esperado ≥ 40 px por lado); el mínimo es **51 px (X5)**; ninguna sala por debajo de 40.

| Sala | Lote | Imagen (ancho × alto) | D | Héroe (fila, col, z pies) | Área (px) | Caja (px) | Esperada ≈ 1000: diferencia | Fracción visible | Margen izq. / arriba / der. / abajo (px) | Entrada de la red (alto × ancho) | MiDaS (s, no hasheado) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| X3 | C | 604 × 539 | 125.73 | (55, 90, 0.0) | 1007 | 37 × 28 | +0.7 % | 1.0 | 126 / 162 / 141 / 114 | 512 × 576 | 3.57 |
| X5 | C | 933 × 537 | 125.29 | (106, 47, 16.0) | 1017 | 38 × 28 | +1.7 % | 1.0 | 123 / 146 / 152 / 51 | 512 × 896 | 8.63 |
| Y10 | C | 430 × 1038 | 242.13 | (153, 18, 0.0) | 1004 | 35 × 29 | +0.4 % | 1.0 | 96 / 133 / 115 / 92 | 1248 × 512 | 19.62 |

Tamaños de imagen de la tabla del §3 (X3 604 × 539, X5 933 × 537, Y10 430 × 1038): coinciden con los de las tomas. Fuera del ±5 % esperado: ninguna. El héroe se ve completo (fracción visible 1,0) en las 3 tomas.

## 3 · Medidas por toma

| Sala | nada | piso | escalera | cara | muro | baranda | héroe | pilar | Celdas vistas (piso / escalera / cara) | Fracción del piso de la sala visible | `prof_real` (mín – máx) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| X3 | 0.00 | 60.43 | 0.00 | 0.00 | 35.36 | 0.37 | 0.31 | 3.54 % | 3358 / 0 / 0 | 0.8644 | 84.63 – 133.82 |
| X5 | 10.55 | 53.48 | 3.45 | 4.79 | 21.51 | 0.88 | 0.20 | 5.13 % | 4889 / 360 / 301 | 0.9734 | 101.51 – 156.63 |
| Y10 | 21.98 | 58.26 | 5.94 | 2.01 | 7.06 | 0.77 | 0.23 | 3.76 % | 4256 / 404 / 75 | 0.9718 | 190.12 – 257.38 |

## 4 · Pilares: cuáles quedan tapados y cuáles no

Píxeles visibles (de R1) de los pilares de la ventana de cada sala según la tabla; todos los pilares están dibujados, así que también se ven los de fuera de la ventana si caen dentro de la imagen:

| Sala | Pilares de su ventana (tabla): píxeles visibles | Pilares de la ventana sin ningún píxel | Pilares visibles fuera de la ventana (id: px) | Pilares con algún píxel (de 44) |
|---|---|---|---|---|
| X3 | 1: 1802, 2: 1755, 3: 28, 4: 28 | — | 33: 113, 34: 169, 40: 500, 41: 494, 43: 72, 44: 3530, 45: 3022 | 11 |
| X5 | 8: 5257, 17: 4798, 24: 2458, 33: 2424 | — | 3: 17, 10: 8172, 22: 2599, 32: 4 | 8 |
| Y10 | 6: 4717, 10: 6729, 27: 4520 | — | 8: 250, 17: 162, 24: 369, 30: 20 | 7 |

Todos los pilares de las ventanas tienen píxeles visibles. Once pilares tienen el centro en una celda de muro del npz (2, 4, 26, 27, 30, 31, 32, 39, 44, 46, 47); su base (`z_base` × Z) queda dentro del prisma del muro y no se movió ni se cortó el muro, como pide el encargo. En los pilares 2, 4, 30, 31, 32 y 47 el tope queda bajo el tope del muro de su celda central (sobresale ≤ 0).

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

`tomas/<X3|X5|Y10>/R1.npz` (`rgb`, `crudo`, `prof_real`, `normal`, `ids`, `celda`, `pilar`, `camara_K`, `camara_M`, `camara_ancho_alto`) y `R1.png` (render | MiDaS normalizado solo para verlo | `prof_real` normalizada); `contacto_G.png`; `vessel_prueba_G.json` (incluye las cámaras de los tres lotes, la tabla de pilares con los píxeles visibles por toma, las medidas y las cajas del piso); `tiempos_midas_NO_HASHEADO.json` (tiempos de pared, excluidos de los hashes porque cambian entre corridas); `HASHES_vessel_prueba_G.txt` (dos corridas, mismos hashes).
