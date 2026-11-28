# PP2 paso B · tomas de profundidad sobre el vessel de prueba (v2c + muros, sin pilares)

Rama `docs/25d-vessel-pp3`, commit base **6a9aac2** (`6a9aac21cfeb4857009f3f5168a2fcf910386544`; el commit de [U] que sube la entrada, sobre mi 10g `a77b5da`). Entrada `entrada/vessel_prueba_B_5F.npz`, sha256 `f977a8b800bbaf94c6ff0ecd033d00bb865b6a138eba5aa3ef75a6c6ed1f5f86` (coincide con el del encargo). Escena solo la del npz: piso, escalera, cara, muro y baranda; sin pilares, talud, techo ni suelo exterior. Modelo `dpt_beit_large_512` (XChengCode 4c37fbb) con los pesos de `~/pp3/weights/`, Python 3.10.22, timm 0.6.12, CPU; el entorno y el código del 8l (`~/pp7/`) estaban. No toqué `src/`, `tools/`, otras carpetas de `pp2/` o `pp3/`, ni `vessel_luces_b/`. Sin veredicto.

## 1 · Qué se hizo

- **Geometría** (todo de `clase` y `altura`): superficie continua para las clases 1, 2 y 4 (cada esquina promedia la altura de las celdas de esas clases que la comparten; cada celda se parte en dos triángulos por la diagonal noroeste–sureste, elección mía porque el encargo no fija la diagonal); muro como prisma de tope plano con caras hasta la celda vecina (muro: su altura; vacío: `soporte`; superficie: el borde compartido) cuando está más baja; barandas como planos verticales sin grosor en el borde que dice `lado`, de la superficie del borde a +3,0 (color (194, 153, 99) y sin luz, como en el 8l; en el blanco, blancas); héroe como plano vertical de 1,6 × 4,0 celdas (el del 8l, de 3,2 × 8, a escala), blanco, sin luz, de pie sobre `altura` de su celda.
- **La clave de las barandas en el npz se llama `rails`**, no `barandas` (el resto, tal como el encargo: `baranda_alto` = 3,0). Usé `rails`.
- **Ids del buffer** (cambian respecto del 8l, donde 2 era piso de nivel 1 y 4 peldaño): 0 nada, 1 piso, 2 escalera, 3 cara, 5 muro, 6 baranda, 7 héroe (`ids_tabla` en el json).
- **Cámara:** perspectiva, FOV 30°, pitch 71°, 512 × 448, de sur a norte, mirando al centro del héroe (pies + 2,0); C = objetivo + D1 · (0, cos 71°, sen 71°).
- **Muros entre cámara y héroe:** se muestrean 600 puntos de la línea cámara–pies y cámara–cabeza; un muro cuya altura queda sobre el punto se corta a lo largo de su tramo continuo de igual altura. Cortado = vacío (no hay suelo exterior debajo). Tomas con cortes: ninguna toma.
- **Luces, tomas y MiDaS:** las seis luces del 8l (misma geometría, conos iniciales 20°/14°, el ajuste del 8l); 15 tomas de color y 15 «blanco»; MiDaS crudo sin normalizar (float16), profundidad real (distancia a lo largo del eje de la cámara) y buffers de ids y celda. Ni retroproyección, votos, vecinos ni K-means.

## 2 · Cámara: D1 y calibración del héroe

**D1 final = 31.8519 celdas** (no las 95,1 del encargo); factor D1 final / 68,97 = **0.461823**; alto visible **17.0694** celdas (en el 8l, 36,96). Área del héroe en la toma de la sala 0: **1432 px** (objetivo 1442 ± 5 %; la iteración paró dentro del 1 %). En las 30 tomas el héroe ocupa 1432 a 1432 px sin oclusión (la misma distancia y el mismo plano).

| D (celdas) | Área visible del héroe (px) | Sin oclusión (px) |
|---|---|---|
| 95.1 | 168 | 168 |
| 32.4603 | 1406 | 1406 |
| 32.0525 | 1424 | 1424 |
| 31.8519 | 1432 | 1432 |

**Por qué no sale 95,1:** el héroe del 8l es un plano de 3,2 × 8 unidades; su caja de 44 × 35 px en la toma de la sala 0 corresponde a esas 8 unidades de alto proyectadas a pitch 71° (8 · cos 71° ≈ 2,6, más perspectiva ≈ 2,9), no a un héroe de 2,9 de alto. Con un héroe de 4,0 de alto (y 1,6 de ancho) el área de 1442 px se logra a D1 ≈ 31.8519, no a 68,97 × 4 / 2,9. Por eso **k = 0.461823 es menor que 1** (no «k veces mayor»): todas las distancias, alturas y radios del 8l se multiplicaron por ese k, como pide el encargo. El encuadre en alturas de héroe es parecido pero no igual al del 8l: alto visible 4,6 alturas de héroe allá (36,96 / 8) y 4.27 aquí; lo que se igualó fue el área del héroe, no el encuadre.

## 3 · Luces

| Luz | Origen → destino | Posición (x, y, z) | Eje | Cono inicial (int/ext) | Cono final (int/ext) |
|---|---|---|---|---|---|
| L1 | sala 10 → sala 5 | [8.4926, 169.356, 18.4729] | [0.51872, -0.83879, -0.16542] | 14/20 | 26/32 |
| L2 | sala 11 → sala 4 | [174.169, 154.5748, 18.4729] | [-0.80203, -0.5856, -0.11755] | 14/20 | 34/40 |
| L3 | sala 25 → sala 6 | [83.2311, 220.3312, 18.4729] | [0.31481, -0.94368, -0.10179] | 14/20 | 14/20 |
| L4 | sala 5 → sala 17 | [49.3822, 115.1726, 27.7094] | [-0.17394, -0.88731, -0.42711] | 14/20 | 34/40 |
| L5 | sala 6 → sala 18 | [118.1332, 113.1664, 27.7094] | [0.36315, -0.83736, -0.40859] | 14/20 | 34/40 |
| L6 | puntual radial en sala 4 | [89.0679, 92.4379, 12.4655] | — | radio de corte 9.2365 | — |

Alturas y desplazamientos del 8l × k; las alturas de las fuentes son absolutas (como en el 8l: 40, 40, 40, 60 y 60 antes de escalar), la de L6 es sobre el piso de X4 (14 × k), el radio de L6 es 20 × k y su intensidad se normaliza a una direccional a 10 × k celdas. El ajuste de conos dio **10 vueltas** (el máximo): las luces L2, L4 y L5 llegan al tope de 40°, L1 a 32° y L3 queda en 20°; no se movieron fuentes ni ejes.

**Salas que no quedan con 1 o 2 influencias:** X0, X3, X4, Y10, Y11, Y16, h19, h20, h23, h24, h25 (el resto: X5, X6, h17, h18). Casi todas con 0 influencias: la geometría de luces del 8l, escalada por k = 0.461823, deja a la mayoría de las salas sin foco con más del 10 % del piso. En esas tomas solo hay ambiente (0,25).

| Sala | Influencias (>10 %) | L1 | L2 | L3 | L4 | L5 | L6 |
|---|---|---|---|---|---|---|---|
| X0 (0) | 0 | 0.0271 | 0.0 | 0.0 | 0.0971 | 0.0213 | 0.0 |
| X3 (3) | 0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| X4 (4) | 4 | 0.1665 | 0.4601 | 0.1663 | 0.0 | 0.0 | 0.1307 |
| X5 (5) | 1 | 0.451 | 0.0614 | 0.0 | 0.0277 | 0.0 | 0.0 |
| X6 (6) | 2 | 0.0 | 0.2723 | 0.7224 | 0.0 | 0.0561 | 0.0 |
| Y10 (10) | 0 | 0.0622 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| Y11 (11) | 0 | 0.0 | 0.0545 | 0.0 | 0.0 | 0.0 | 0.0 |
| Y16 (16) | 0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| h17 (17) | 1 | 0.0396 | 0.0 | 0.0 | 0.4632 | 0.0 | 0.0 |
| h18 (18) | 1 | 0.0 | 0.0 | 0.0 | 0.0 | 0.5212 | 0.0 |
| h19 (19) | 0 | 0.0006 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| h20 (20) | 0 | 0.0 | 0.031 | 0.0 | 0.0 | 0.0 | 0.0 |
| h23 (23) | 0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| h24 (24) | 0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| h25 (25) | 0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |

`luces_planta.png` y `luces_cobertura.png`, como en el 8l.

## 4 · Héroe por sala y fracción visible

Héroe = la celda caminable de piso de la sala más cercana al centroide de su piso; fracción visible = píxeles de héroe / píxeles esperados sin oclusión.

| Sala | Héroe (fila, col) | z de los pies | Área visible color (px) | Fracción visible color | Fracción visible blanco | Muros cortados (celdas) |
|---|---|---|---|---|---|---|
| X0 (0) | (20, 90) | 1.5 | 1432 / 1432 | 1.0 | 1.0 | 0 (blanco: 0) |
| X3 (3) | (55, 90) | 0.0 | 1432 / 1432 | 1.0 | 1.0 | 0 (blanco: 0) |
| X4 (4) | (92, 89) | 6.0 | 1432 / 1432 | 1.0 | 1.0 | 0 (blanco: 0) |
| X5 (5) | (106, 47) | 6.0 | 1432 / 1432 | 1.0 | 1.0 | 0 (blanco: 0) |
| X6 (6) | (104, 121) | 6.0 | 1432 / 1432 | 1.0 | 1.0 | 0 (blanco: 0) |
| Y10 (10) | (153, 18) | 0.0 | 1432 / 1432 | 1.0 | 1.0 | 0 (blanco: 0) |
| Y11 (11) | (143, 159) | 0.0 | 1432 / 1432 | 1.0 | 1.0 | 0 (blanco: 0) |
| Y16 (16) | (217, 53) | -1.5 | 1432 / 1432 | 1.0 | 1.0 | 0 (blanco: 0) |
| h17 (17) | (57, 38) | 0.0 | 1432 / 1432 | 1.0 | 1.0 | 0 (blanco: 0) |
| h18 (18) | (56, 142) | 0.0 | 1432 / 1432 | 1.0 | 1.0 | 0 (blanco: 0) |
| h19 (19) | (156, 60) | 0.0 | 1432 / 1432 | 1.0 | 1.0 | 0 (blanco: 0) |
| h20 (20) | (156, 119) | 0.0 | 1432 / 1432 | 1.0 | 1.0 | 0 (blanco: 0) |
| h23 (23) | (201, 43) | -1.5 | 1432 / 1432 | 1.0 | 1.0 | 0 (blanco: 0) |
| h24 (24) | (201, 132) | -1.5 | 1432 / 1432 | 1.0 | 1.0 | 0 (blanco: 0) |
| h25 (25) | (202, 89) | 6.0 | 1432 / 1432 | 1.0 | 1.0 | 0 (blanco: 0) |

Fracción visible: mínima 1.0, máxima 1.0 en las 30 tomas.

## Archivos

`entrada/vessel_prueba_B_5F.npz`; `tomas/<color|blanco>/R<sala>.png` (toma | MiDaS crudo normalizado solo para verlo | profundidad real normalizada, más cerca = más claro) y `R<sala>.npz` (`crudo` f16, `prof_real` f32, `ids` u8, `celda` i16 × 2, `sala`, `heroe`); `luces_planta.png`; `luces_cobertura.png`; `vessel_prueba_B.json`; `HASHES_vessel_prueba_B.txt` (dos corridas, mismos hashes). En los `.npz`, la celda de los píxeles de héroe es la celda donde está de pie, la de una baranda es su celda, y −1 donde no hay nada.
