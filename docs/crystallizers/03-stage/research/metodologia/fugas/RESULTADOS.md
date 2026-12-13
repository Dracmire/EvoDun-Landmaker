# Resultados de la medición de fugas

Generado por `tools/fugas/report.py` a partir de los JSON de esta carpeta. Cómo leerlo: `README.md`.

Nivel = menor N (0 a 3 fugas) cuyo ajuste queda a menos de 3 puntos del mejor; entre paréntesis, remuestreos de 20 que dan el mismo nivel. «0*» = sin convergencia detectable. «indet.» = menos de 12 de 20. † = el nivel cambia con margen de 2 o 5 puntos. Pruebas: ● N es el mínimo que explica, ○ también explica pero basta uno menor, ✗ no explica; el número es la distancia en puntos al mejor ajuste.

## Validación con los mocks (cámara conocida)

| Mock | Integrada | Objetos | Piso |
|---|---|---|---|
| N0 | 0* (20/20) | 0* (20/20) | 0* (20/20) |
| N1 | 1 (20/20) | 0* (20/20) | 1 (20/20) |
| N2 | 2 (20/20) | 1 (19/20) | 1 (18/20) |
| N3 | 3 (20/20) | 3 (20/20) | 3 (20/20) |

## DQ3 · piso 3F de la Torre del Soñador (juez de Stage 3)

| Imagen | Integrada | Objetos | Piso | Cámara común (pp) | N=1 int · obj · piso | N=2 int · obj · piso | N=3 int · obj · piso | Inclinación de las verticales (objetos) |
|---|---|---|---|---|---|---|---|---|
| dq3_Y16 | 2 (20/20) | 2 (19/20) | indet. (8/20 en N3) | 0,6 (N2) | ✗−13,5 · ✗−16,5 · ✗−3,3 | ●−0,3 · ●−0,6 · ✗−3,3 | ○0,0 · ○0,0 · ●0,0 | −7,8 °/H [−8,2; −5,1], borde −6,9°, n=34 |
| dq3_H24 | 2† (20/20) | 2† (19/20) | 2† (15/20) | 0,6 (N2) | ✗−4,8 · ✗−4,3 · ✗−4,7 | ●0,0 · ●0,0 · ●−0,6 | ○0,0 · ○0,0 · ○0,0 | −12,3 °/H [−15,2; −6,9], borde −10,9°, n=12 |
| dq3_X0 | 1 (19/20) | 1 (20/20) | indet. (7/20 en N2) | 0,0 (N1) | ●0,0 · ●0,0 · ✗−7,5 | ○0,0 · ○0,0 · ●−1,7 | ○0,0 · ○0,0 · ○0,0 | −4,1 °/H [−13,1; −1,8], borde −3,6°, n=25 |
| dq3_X3 | 2 (20/20) | 2 (20/20) | 3 (16/20) | 1,5 (N3) | ✗−6,4 · ✗−6,6 · ✗−17,1 | ●−0,1 · ●0,0 · ✗−10,1 | ○0,0 · ○0,0 · ●0,0 | −10,7 °/H [−11,0; −10,3], borde −9,5°, n=17 |
| dq3_X4 | 2 (20/20) | 2 (20/20) | 0* (20/20) | 0,6 (N2) | ✗−16,6 · ✗−35,1 · ○−2,4 | ●−0,1 · ●−0,2 · ○−1,4 | ○0,0 · ○0,0 · ○−1,3 | −11,3 °/H [−11,5; −11,0], borde −10,0°, n=27 |
| dq3_Y10 | 2† (16/20) | 2 (16/20) | 2 (18/20) | 1,2 (N2) | ✗−4,8 · ✗−5,5 · ✗−7,9 | ●0,0 · ●0,0 · ●0,0 | ○0,0 · ○0,0 · ○0,0 | 14,5 °/H [7,3; 34,2], borde 13,0°, n=15 (signo contrario) |
| dq3_Y11 | 2 (20/20) | 2 (20/20) | indet. (11/20 en N2) | 0,5 (N2) | ✗−14,5 · ✗−19,8 · ✗−4,8 | ●0,0 · ●0,0 · ●−2,9 | ○0,0 · ○0,0 · ○0,0 | −7,3 °/H [−11,3; 5,0], borde −6,6°, n=13 (IC cruza 0) |

## DQ3 · piso 2 de la misma torre (fotogramas de vídeo)

| Imagen | Segmentos | Nivel integrado | E (N0 N1 N2 N3) | Sensibilidad (tol 2°, 3,5°; peso 0,5, 2) | Inclinación de las verticales | Horizonte N1 (H) |
|---|---|---|---|---|---|---|
| naj_0137 | 137 | indet. (7/20 en N3) | 0,529 0,532 0,571 0,603 | 3 · 3 · 3 · 2 | −4,4 °/H [−8,9; 0,5], borde −4,1°, n=12 (IC cruza 0) | — |
| naj_0143 | 112 | 2 (19/20) | 0,566 0,633 0,700 0,708 | 2 · 2 · 2 · 2 | −11,3 °/H [−12,7; −10,2], borde −10,1°, n=9 | −0,9 |
| naj_0145 | 100 | 0* (16/20) | 0,490 0,403 0,456 0,473 | 0 · 0 · 0 · 0 | −6,8 °/H [−11,6; 24,7], borde −6,4°, n=11 (IC cruza 0) | — |
| naj_0147 | 135 | indet. (11/20 en N2) | 0,532 0,340 0,593 0,599 | 2 · 2 · 2 · 3 | −7,5 °/H [−8,0; −7,1], borde −7,0°, n=39 | — |
| naj_0149 | 147 | 2 (19/20) | 0,524 0,541 0,596 0,599 | 2 · 2 · 2 · 2 | −8,0 °/H [−8,9; −7,1], borde −7,5°, n=37 | — |
| naj_0153 | 159 | indet. (8/20 en N0) | 0,644 0,617 0,662 0,667 | 0 · 2 · 2 · 0 | −8,9 °/H [−10,7; −6,4], borde −8,3°, n=23 | — |
| naj_0156 | 206 | 2 (20/20) | 0,524 0,524 0,687 0,690 | 2 · 2 · 2 · 2 | −9,3 °/H [−10,0; −8,3], borde −8,3°, n=40 | — |
| naj_0158 | 115 | indet. (6/20 en N0) | 0,628 0,642 0,642 0,645 | 0 · 1 · 0 · 0 | −7,6 °/H [−8,6; −6,3], borde −7,1°, n=24 | — |
| naj_0202 | 180 | 2 (15/20) | 0,699 0,687 0,758 0,759 | 2 · 2 · 2 · 2 | −10,0 °/H [−13,3; −3,8], borde −8,9°, n=20 | — |
| naj_0204 | 159 | 2 (17/20) | 0,678 0,679 0,734 0,742 | 2 · 2 · 2 · 2 | −8,0 °/H [−8,9; 1,2], borde −7,5°, n=19 (IC cruza 0) | — |
| naj_0206 | 105 | 0* (16/20) | 0,717 0,667 0,691 0,699 | 0 · 0 · 0 · 0 | −7,3 °/H [−8,7; −6,1], borde −6,8°, n=8 | — |
| naj_0208 | 164 | indet. (8/20 en N0) | 0,605 0,587 0,629 0,632 | 0 · 2 · 0 · 0 | −8,0 °/H [−8,9; −7,3], borde −7,5°, n=44 | — |
| naj_0214 | 192 | 0* (18/20) | 0,682 0,672 0,679 0,692 | 0 · 0 · 0 · 0 | −7,8 °/H [−11,2; −5,4], borde −7,3°, n=18 | — |

## DQ3 · salas del trono (capturas de juego)

| Imagen | Segmentos | Nivel integrado | E (N0 N1 N2 N3) | Sensibilidad (tol 2°, 3,5°; peso 0,5, 2) | Inclinación de las verticales | Horizonte N1 (H) |
|---|---|---|---|---|---|---|
| thr_054537 | 409 | 2 (20/20) | 0,503 0,576 0,795 0,796 | 2 · 2 · 2 · 2 | −9,0 °/H [−9,2; −8,8], borde −8,9°, n=55 | −1,1 |
| thr_054600 | 182 | 2† (15/20) | 0,378 0,365 0,518 0,541 | 3 · 2 · 2 · 2 | −7,4 °/H [−8,6; −6,3], borde −6,8°, n=44 | — |

## OT2 · cinco capturas del paso 1 de Stage 3 y la biblioteca

| Imagen | Integrada | Objetos | Piso | Cámara común (pp) | N=1 int · obj · piso | N=2 int · obj · piso | N=3 int · obj · piso | Inclinación de las verticales (objetos) |
|---|---|---|---|---|---|---|---|---|
| ot2_03 | 1 (20/20) | 1† (18/20) | 0* (18/20) | 0,0 (N1) | ●−1,8 · ●−2,3 · ○−1,4 | ○−1,0 · ○−1,4 · ○−0,1 | ○0,0 · ○0,0 · ○0,0 | n/d |
| ot2_09 | 0* (17/20) | 1† (13/20) | 0* (14/20) | 2,1 (N1) | ○−1,5 · ●−1,3 · ○−7,0 | ○−0,8 · ○−0,4 · ○−5,9 | ○0,0 · ○0,0 · ○0,0 | −1,2 °/H [−1,6; −0,8], borde −1,1°, n=34 |
| ot2_13 | 0* (13/20) | 2† (16/20) | 0* (15/20) | 2,4 (N2) | ○−5,5 · ✗−14,7 · ○0,0 | ○0,0 · ●−0,1 · ○0,0 | ○0,0 · ○0,0 · ○0,0 | −3,2 °/H [−5,6; −2,0], borde −3,4°, n=32 |
| ot2_16 | 0* (14/20) | 2 (20/20) | 3 (20/20) | 14,2 (N3) | ○−7,0 · ✗−7,1 · ✗−35,2 | ○−2,3 · ●−0,3 · ✗−33,4 | ○0,0 · ○0,0 · ●0,0 | n/d |
| ot2_20 | 2 (20/20) | 2 (20/20) | 2 (20/20) | 3,5 (N2) | ✗−19,2 · ✗−21,2 · ✗−6,3 | ●0,0 · ●0,0 · ●−0,4 | ○0,0 · ○0,0 · ○0,0 | −5,6 °/H [−5,6; −5,4], borde −5,6°, n=78 |
| ot2_dun0058 | 0* (17/20) | 0* (19/20) | indet. (6/20 en N0) | 0,4 (N1) | ○−1,7 · ○−2,1 · ○−3,8 | ○−0,8 · ○−1,2 · ○−3,5 | ○0,0 · ○−0,9 · ○0,0 | n/d |

## Campo de visión (FOV) y distancia del juez, de 20° a 35°

Calibración: se renderiza la sala del mock con pitch y FOV conocidos y se mide con la misma regresión la pendiente de las verticales (°/H; más FOV, más negativa). Se invierte con cada toma. «<20» = la pendiente medida es más débil que la del FOV de 20° con ese pitch.

| Pitch del mock | FOV 20° | FOV 22.5° | FOV 25° | FOV 27.5° | FOV 30° | FOV 32.5° | FOV 35° |
|---|---|---|---|---|---|---|---|
| 24° (medido) | −8,8 | −9,9 | −11,0 | −12,2 | −13,3 | −14,4 | −15,6 |
| 27° (medido) | −10,0 | −11,3 | −12,6 | −13,9 | −15,2 | −16,5 | −17,8 |
| 30° (medido) | −11,3 | −12,8 | −14,2 | −15,7 | −17,1 | −18,6 | −20,1 |
| 24° (teoría −57,3·tan θ / f) | −9,0 | −10,1 | −11,3 | −12,5 | −13,7 | −14,9 | −16,1 |
| 27° (teoría −57,3·tan θ / f) | −10,3 | −11,6 | −12,9 | −14,3 | −15,6 | −17,0 | −18,4 |
| 30° (teoría −57,3·tan θ / f) | −11,7 | −13,2 | −14,7 | −16,2 | −17,7 | −19,3 | −20,9 |

| Toma | Pendiente °/H [IC 95 %] | FOV por pendiente, pitch 24° · 27° · 30° | Horizonte N1 (H) → FOV a pitch 27° | D (H) con FOV 20 · 25 · 30 · 35 (héroe/cuadro) |
|---|---|---|---|---|
| dq3_Y16 | −7,8 [−8,2; −5,1] | <20 · <20 · <20 | — | 30.2 · 24.0 · 19.9 · 16.9 (0.094) |
| dq3_H24 | −12,3 [−15,2; −6,9] | 27.8 · 24.5 · 21.7 | — | 28.9 · 23.0 · 19.0 · 16.2 (0.098) |
| dq3_X0 | −4,1 [−13,1; −1,8] | <20 · <20 · <20 | — | — |
| dq3_X3 | −10,7 [−11,0; −10,3] | 24.2 · 21.2 · <20 | — | 28.4 · 22.6 · 18.7 · 15.9 (0.100) |
| dq3_X4 | −11,3 [−11,5; −11,0] | 25.5 · 22.4 · <20 | — | 26.5 · 21.1 · 17.4 · 14.8 (0.107) |
| dq3_Y10 | 14,5 [7,3; 34,2] | signo contrario: no sostiene un FOV | −1,0 → 28.6° | 29.2 · 23.3 · 19.2 · 16.3 (0.097) |
| dq3_Y11 | −7,3 [−11,3; 5,0] | <20 · <20 · <20 | −1,0 → 28.6° | 31.5 · 25.1 · 20.7 · 17.6 (0.090) |
| naj_0137 | −4,4 [−8,9; 0,5] | <20 · <20 · <20 | — | — |
| naj_0143 | −11,3 [−12,7; −10,2] | 25.7 · 22.5 · <20 | −0,9 → 32.3° | — |
| naj_0145 | −6,8 [−11,6; 24,7] | <20 · <20 · <20 | — | — |
| naj_0147 | −7,5 [−8,0; −7,1] | <20 · <20 · <20 | — | — |
| naj_0149 | −8,0 [−8,9; −7,1] | <20 · <20 · <20 | — | — |
| naj_0153 | −8,9 [−10,7; −6,4] | 20.1 · <20 · <20 | — | — |
| naj_0156 | −9,3 [−10,0; −8,3] | 21.2 · <20 · <20 | — | — |
| naj_0158 | −7,6 [−8,6; −6,3] | <20 · <20 · <20 | — | — |
| naj_0202 | −10,0 [−13,3; −3,8] | 22.7 · 20.0 · <20 | — | — |
| naj_0204 | −8,0 [−8,9; 1,2] | <20 · <20 · <20 | — | — |
| naj_0206 | −7,3 [−8,7; −6,1] | <20 · <20 · <20 | — | — |
| naj_0208 | −8,0 [−8,9; −7,3] | <20 · <20 · <20 | — | — |
| naj_0214 | −7,8 [−11,2; −5,4] | <20 · <20 · <20 | — | — |
| thr_054537 | −9,0 [−9,2; −8,8] | 20.4 · <20 · <20 | −1,1 → 26.5° | — |
| thr_054600 | −7,4 [−8,6; −6,3] | <20 · <20 · <20 | — | — |

### Solución conjunta (pitch y FOV a la vez): DQ3 · piso 3F de la Torre del Soñador (juez de Stage 3)

Horizonte de las líneas de profundidad en −1,0 H (de dq3_Y10, dq3_Y11; resolución 0,01 H, ±1 punto de ajuste = ±0,02 H), tomado como el de la cámara única del conjunto. Con el punto principal al centro, horizonte = −f·tan(pitch). Se busca el pitch en que la pendiente que da el mock con ese pitch y ese FOV coincide con la medida. «Débil/fuerte» = extremos del IC 95 % de la pendiente; «—» = sin solución entre 20° y 35° de FOV.

| Toma | Pitch · FOV (pendiente central) | Pitch · FOV (IC débil) | Pitch · FOV (IC fuerte) | D (H) central |
|---|---|---|---|---|
| dq3_Y16 | 20,3° · 21,0° | — | 20,8° · 21,5° | 28,7 |
| dq3_H24 | 25,2° · 26,4° | — | 27,6° · 29,3° | 21,7 |
| dq3_X0 | — | — | 25,9° · 27,3° | — |
| dq3_X3 | 23,6° · 24,6° | 23,2° · 24,2° | 23,9° · 25,0° | 22,9 |
| dq3_X4 | 24,2° · 25,3° | 23,9° · 25,0° | 24,4° · 25,5° | 20,8 |
| dq3_Y11 | 19,7° · 20,3° | — | 24,2° · 25,3° | 31,0 |

### Solución conjunta (pitch y FOV a la vez): DQ3 · piso 2 de la misma torre (fotogramas de vídeo)

Horizonte de las líneas de profundidad en −0,9 H (de naj_0143; resolución 0,01 H, ±1 punto de ajuste = ±0,02 H), tomado como el de la cámara única del conjunto. Con el punto principal al centro, horizonte = −f·tan(pitch). Se busca el pitch en que la pendiente que da el mock con ese pitch y ese FOV coincide con la medida. «Débil/fuerte» = extremos del IC 95 % de la pendiente; «—» = sin solución entre 20° y 35° de FOV.

| Toma | Pitch · FOV (pendiente central) | Pitch · FOV (IC débil) | Pitch · FOV (IC fuerte) | D (H) central |
|---|---|---|---|---|
| naj_0137 | — | — | 20,4° · 23,9° | — |
| naj_0143 | 22,9° · 27,0° | 21,7° · 25,5° | 24,1° · 28,5° | — |
| naj_0145 | — | — | 23,2° · 27,3° | — |
| naj_0147 | 18,8° · 22,0° | 18,3° · 21,3° | 19,5° · 22,7° | — |
| naj_0149 | 19,5° · 22,7° | 18,2° · 21,2° | 20,4° · 23,8° | — |
| naj_0153 | 20,4° · 23,8° | — | 22,2° · 26,1° | — |
| naj_0156 | 20,9° · 24,4° | 19,8° · 23,1° | 21,5° · 25,3° | — |
| naj_0158 | 19,0° · 22,1° | — | 20,1° · 23,5° | — |
| naj_0202 | 21,6° · 25,4° | — | 24,6° · 29,2° | — |
| naj_0204 | 19,4° · 22,7° | — | 20,5° · 23,9° | — |
| naj_0206 | 18,5° · 21,5° | — | 20,2° · 23,6° | — |
| naj_0208 | 19,5° · 22,7° | 18,6° · 21,7° | 20,5° · 23,9° | — |
| naj_0214 | 19,2° · 22,4° | — | 22,7° · 26,7° | — |

### Solución conjunta (pitch y FOV a la vez): DQ3 · salas del trono (capturas de juego)

Horizonte de las líneas de profundidad en −1,1 H (de thr_054537; resolución 0,01 H, ±1 punto de ajuste = ±0,02 H), tomado como el de la cámara única del conjunto. Con el punto principal al centro, horizonte = −f·tan(pitch). Se busca el pitch en que la pendiente que da el mock con ese pitch y ese FOV coincide con la medida. «Débil/fuerte» = extremos del IC 95 % de la pendiente; «—» = sin solución entre 20° y 35° de FOV.

| Toma | Pitch · FOV (pendiente central) | Pitch · FOV (IC débil) | Pitch · FOV (IC fuerte) | D (H) central |
|---|---|---|---|---|
| thr_054537 | 22,6° · 21,8° | 22,4° · 21,6° | 22,8° · 22,0° | — |
| thr_054600 | — | — | 22,1° · 21,3° | — |

