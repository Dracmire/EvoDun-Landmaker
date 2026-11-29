# PP2 paso E · método 2: pasadas del mismo render de X3 (clases ocultas y rebanadas por planos de recorte)

Rama `docs/25d-vessel-pp3`, commit base **4b31795** (`4b317954f2087d1be2587cc8282fb893f92f5603`; el de la entrega del paso D). Entrada `../vessel_prueba_B/entrada/vessel_prueba_B_5F.npz`, sha256 `f977a8b800bbaf94c6ff0ecd033d00bb865b6a138eba5aa3ef75a6c6ed1f5f86` (coincide). Los 10 pilares y todos los parámetros de X3 (cámara, ventana 600 × 536, héroe, luz, albedo, Z) son los del paso D; el script comprueba antes de renderizar que las constantes del renderer son iguales a las de `vessel_prueba_D.json` (todas coinciden, ver el json). Los sha256 de los archivos de pilares de la v4.3 son los que dio el encargo y que D ya registró; esos archivos no están en el repo. `vessel_prueba_D/` solo se leyó. No toqué `src/`, `tools/` ni otras carpetas de `pp2/` o `pp3/`. Sin veredicto.

## 1 · Qué se hizo

- **Renderer del paso D con solo parámetros de visibilidad y de recorte** (`renderer_diff_E.patch`, 78 líneas de cambio entre el motor y el renderer): `visible` (conjunto de ids que se dibujan), `near` y `far` (planos perpendiculares al eje óptico). Nada de la escena cambia entre pasadas: ni geometría, ni cámara, ni luz, ni albedo, ni variación por celda, ni pilares, ni héroe, ni resolución.
  - **Ocultar una clase:** el rayo no se detiene en esas celdas ni triángulos y sigue (no pintan ni tapan); las caras de un muro se siguen calculando con las clases vecinas de la escena completa (bajan hasta la superficie vecina aunque esa clase esté oculta), así que un muro es el mismo en P0 y en P3. Los pilares, las barandas y el héroe se omiten.
  - **Recorte:** en cada píxel se muestra la primera superficie con profundidad (z a lo largo del eje de la cámara, la de `prof_real`) ≥ `near`; si su profundidad es ≥ `far`, el píxel queda sin superficie. Las superficies son de dos caras y, al recortar, las caras de un muro también se ven desde dentro del prisma (se sombrean con su normal exterior; elección mía, el encargo no lo dice). El héroe está oculto en las nueve rebanadas.
  - **Sin superficie** (misma convención que D): `rgb` (0, 0, 0), `ids` 0, `mascara` `False`, `prof_real` NaN, `normal` 0.
  - **Sombreado:** la luz no proyecta sombras, así que ocultar una clase no cambia el sombreado de las demás; lo confirma la verificación 1 (0 píxeles distintos).

## 2 · Control P0 contra D

P0 (todas las clases, sin recorte) contra `vessel_prueba_D/tomas/X3/R1.npz`: `rgb`, `ids` y `prof_real` **idénticos** (`np.array_equal`, con NaN iguales); también `normal`, `celda` y `pilar`. Valores distintos: 0, 0 y 0. Rango de `prof_real` de P0: **85.238 a 134.558**; píxeles de P0 fuera de [84, 138): **0**. No amplié ni moví las rebanadas.

## 3 · Pasadas por clases

| Pasada | Clases visibles (ids) | Píxeles con superficie | piso | escalera | cara | muro | baranda | héroe | pilar |
|---|---|---|---|---|---|---|---|---|---|
| P0 | 1, 2, 3, 5, 6, 7, 8 | 100.0 % | 62.192 | 0.0 | 0.0 | 36.025 | 0.363 | 0.311 | 1.108 |
| P1 | 1, 2, 3, 5, 6 | 100.0 % | 62.829 | 0.0 | 0.0 | 36.808 | 0.363 | 0.0 | 0.0 |
| P2 | 1, 2, 3, 6 | 87.811 % | 87.008 | 0.0 | 0.0 | 0.0 | 0.803 | 0.0 | 0.0 |
| P3 | 5 | 36.966 % | 0.0 | 0.0 | 0.0 | 36.966 | 0.0 | 0.0 | 0.0 |
| P4 | 8 | 4.494 % | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 4.494 |
| P5 | 7 | 0.311 % | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 | 0.311 | 0.0 |

## 4 · Rebanadas por planos de recorte (héroe oculto; pilares, muros, piso y baranda visibles)

| Pasada | near | far | Píxeles con superficie | piso | muro | baranda | pilar |
|---|---|---|---|---|---|---|---|
| S1 | 84 | 90 | 7.71 % | 0.0 | 7.71 | 0.0 | 0.0 |
| S2 | 90 | 96 | 5.411 % | 0.0 | 5.411 | 0.0 | 0.0 |
| S3 | 96 | 102 | 11.079 % | 6.767 | 4.312 | 0.0 | 0.0 |
| S4 | 102 | 108 | 6.401 % | 1.583 | 4.742 | 0.0 | 0.076 |
| S5 | 108 | 114 | 10.348 % | 0.0 | 8.639 | 0.0 | 1.709 |
| S6 | 114 | 120 | 22.627 % | 8.976 | 13.114 | 0.0 | 0.538 |
| S7 | 120 | 126 | 33.865 % | 23.874 | 8.25 | 0.164 | 1.576 |
| S8 | 126 | 132 | 39.009 % | 32.456 | 5.448 | 0.295 | 0.81 |
| S9 | 132 | 138 | 9.85 % | 9.815 | 0.035 | 0.0 | 0.0 |

La suma de los porcentajes pasa de 100: en un mismo píxel el rayo cruza varias superficies a distinta profundidad y cada rebanada muestra la que cae en su intervalo.

## 5 · Verificaciones (reportadas, sin umbrales)

**1.** Los píxeles de P0 de cada clase se reproducen idénticos en la pasada que muestra esa clase (X3 no tiene píxeles de escalera ni de cara en P0, por eso esas filas tienen 0 píxeles):

| Clase de P0 | Pasada | Píxeles | `ids` distintos | `rgb` distintos | `prof_real` distintos |
|---|---|---|---|---|---|
| 1 | P1 | 200011 | 0 | 0 | 0 |
| 1 | P2 | 200011 | 0 | 0 | 0 |
| 2 | P1 | 0 | 0 | 0 | 0 |
| 2 | P2 | 0 | 0 | 0 | 0 |
| 3 | P1 | 0 | 0 | 0 | 0 |
| 3 | P2 | 0 | 0 | 0 | 0 |
| 5 | P1 | 115858 | 0 | 0 | 0 |
| 5 | P3 | 115858 | 0 | 0 | 0 |
| 6 | P1 | 1168 | 0 | 0 | 0 |
| 6 | P2 | 1168 | 0 | 0 | 0 |
| 7 | P5 | 1000 | 0 | 0 | 0 |
| 8 | P4 | 3563 | 0 | 0 | 0 |

**2.** Los píxeles de P0 con `prof_real` en [near, far) y `ids ≠ 7` se reproducen idénticos en la rebanada k:

| Rebanada | near | far | Píxeles de P0 en [near, far) sin héroe | `ids` distintos | `rgb` distintos | `prof_real` distintos |
|---|---|---|---|---|---|---|
| S1 | 84 | 90 | 24795 | 0 | 0 | 0 |
| S2 | 90 | 96 | 7765 | 0 | 0 | 0 |
| S3 | 96 | 102 | 27031 | 0 | 0 | 0 |
| S4 | 102 | 108 | 12424 | 0 | 0 | 0 |
| S5 | 108 | 114 | 20477 | 0 | 0 | 0 |
| S6 | 114 | 120 | 32267 | 0 | 0 | 0 |
| S7 | 120 | 126 | 85413 | 0 | 0 | 0 |
| S8 | 126 | 132 | 81573 | 0 | 0 | 0 |
| S9 | 132 | 138 | 28855 | 0 | 0 | 0 |

**3.** Todo píxel de P0 con `ids ≠ 7` en su rebanada: 320600 píxeles, 320600 en el rango [84, 138) y 0 fuera; 320600 contados en su rebanada y **0 no idénticos**.

**4.** Porcentaje de píxeles con superficie y por `ids` de cada pasada: tablas de las secciones 3 y 4 y json.

## 6 · Parte B: MiDaS sobre las pasadas

`dpt_beit_large_512` (XChengCode 4c37fbb), pesos `~/pp3/weights/dpt_beit_large_512.pt`, Python 3.10.22, torch 2.14.1+cu130, timm 0.6.12, CPU. 13 corridas: P0, P1, P2, P3 y S1 a S9 (P4 y P5 no). La imagen de cada pasada entra tal como sale (vacío en negro, sin rellenar ni pegar nada), al tamaño del renderer (600 × 536) y sin redimensionar antes; el transform del repo hace el resto; la salida vuelve al tamaño de la imagen con interpolación bicúbica y se guarda cruda en float32, sin normalizar.

**P0 contra el `crudo` de `vessel_prueba_D/tomas/X3/R1.npz`: idéntico = True**; máximo de la diferencia absoluta 0.0; valores distintos 0.

| Pasada | Entrada de la red (alto × ancho) | Rango del crudo | Píxeles con superficie de la entrada | Tiempo (s, no hasheado) |
|---|---|---|---|---|
| P0 | 512 × 576 | 392.83 – 6458.25 | 100.0 % | 6.05 |
| P1 | 512 × 576 | 488.29 – 7196.79 | 100.0 % | 3.95 |
| P2 | 512 × 576 | 566.88 – 7249.98 | 87.811 % | 3.9 |
| P3 | 512 × 576 | 220.65 – 6973.60 | 36.966 % | 3.98 |
| S1 | 512 × 576 | 93.98 – 6822.91 | 7.71 % | 4.25 |
| S2 | 512 × 576 | 759.12 – 6866.38 | 5.411 % | 3.57 |
| S3 | 512 × 576 | 428.51 – 5117.79 | 11.079 % | 3.73 |
| S4 | 512 × 576 | 710.24 – 6667.95 | 6.401 % | 3.97 |
| S5 | 512 × 576 | 779.68 – 4835.65 | 10.348 % | 4.18 |
| S6 | 512 × 576 | 755.69 – 4158.21 | 22.627 % | 4.15 |
| S7 | 512 × 576 | 1575.80 – 5089.19 | 33.865 % | 3.86 |
| S8 | 512 × 576 | 2261.63 – 4117.44 | 39.009 % | 3.85 |
| S9 | 512 × 576 | 394.98 – 9629.28 | 9.85 % | 3.69 |

`midas/<pasada>.npz` (`crudo`), `midas/<pasada>.png` (normalizado solo para verlo) y `contacto_E_midas.png`.

## Archivos

`pasadas/<P0…P5|S1…S9>.npz` (`rgb`, `ids`, `prof_real`, `normal`, `mascara` y, en las rebanadas, `near` y `far`) y `.png` (rgb | `prof_real` normalizada solo para verla); `contacto_E.png`; `renderer_diff_E.patch`; `vessel_prueba_E.json`; `HASHES_vessel_prueba_E.txt` (dos corridas completas, mismos hashes); `midas/`, `contacto_E_midas.png` y `tiempos_midas_NO_HASHEADO.json` (tiempos de pared, excluidos de los hashes porque cambian entre corridas).
