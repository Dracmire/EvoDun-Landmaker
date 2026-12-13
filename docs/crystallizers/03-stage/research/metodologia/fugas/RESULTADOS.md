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

## Matriz ángulo de cámara × distancia de perspectiva (juez DQ3, piso 3F, 7 tomas)

**Qué se pregunta.** Con la cámara fija en un par (ángulo, distancia), ¿qué modelo de fugas explica mejor las líneas del juez: 2 fugas, 1 fuga, 0 fugas o un compuesto (objetos con un modelo, piso con otro)? Rango de ángulo 20–35° (el pitch de la cámara, no el FOV), distancia de perspectiva 14–40 alturas de héroe (H) = f / 0,097, es decir FOV de 40° a 15°. Rejilla de 31 × 53 = 1643 celdas (pitch cada 0,5°, D cada 0,5 H). **Ninguna celda ajusta nada por separado**: cada celda es una cámara fija y se mide cuánta longitud de segmento explica.

**Cómo se define cada celda** (yaw 0 en todos, punto principal en el centro de la imagen, mismo horizonte en N1 y N2):
- **2 fugas (N2)**: cámara inclinada θ, yaw 0, f = D·0,097. Las horizontales laterales quedan paralelas, la profundidad converge en el horizonte y las verticales convergen hacia abajo (la inclinación que mide el juez).
- **1 fuga (N1)**: misma posición y mismo horizonte (cámara nivelada con desplazamiento de lente): la profundidad converge igual y las verticales quedan paralelas. N1 y N2 sólo difieren en las verticales.
- **0 fugas (N0)**: proyección paralela. Ni el ángulo ni la distancia cambian ninguna dirección, así que N0 es constante en toda la matriz.
- **Compuesto**: objetos (pilares y estructuras) con un modelo y piso (piso, escaleras, cambios de altura) con otro, ponderado por longitud de segmento; se muestra el mejor de los seis pares por celda.
- **Decidido** = el mejor supera al segundo por 3 puntos (ε = 0,03); si no, empate. E = fracción de la longitud de segmento explicada dentro de 2,5° (media de las 7 tomas).

### Resultado en una frase

**2 fugas es el mejor modelo en prácticamente toda la matriz** (1319 de 1643 celdas lo deciden); **1 fuga sólo decide 2 celdas**, 0 fugas ninguna, y el compuesto no mejora al mejor puro en más de 0,1 pp. El óptimo está en **pitch 24° y D = 23,0 H (FOV ≈ 25°)** con E = 84,8 %; a menos de 3 pp de ese pico hay 48 celdas: pitch 21,5–26,0°, D 21,0–26,5 H (FOV 22–28°). La Cam 6 del visor (pitch 25°, FOV 30°, D = 19,2 H) puntúa E = 73,8 como 2 fugas, 11,1 pp por debajo del pico: queda en el flanco de menor distancia, con más perspectiva de la que mide el juez.

### Matriz de 2 fugas

E × 100, media de las 7 tomas. En negrita lo que queda a menos de 3 pp del mejor valor de toda la matriz (84,8).

| Pitch \ D (alturas de héroe) | 14 | 16 | 18 | 20 | 22 | 24 | 26 | 28 | 30 | 32 | 34 | 36 | 38 | 40 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| *FOV equivalente (°)* | *40* | *36* | *32* | *29* | *26* | *24* | *22* | *21* | *19* | *18* | *17* | *16* | *15* | *15* |
| 20° | 68 | 73 | 75 | 75 | 74 | 75 | 76 | 79 | 76 | 71 | 69 | 68 | 67 | 66 |
| 22° | 65 | 69 | 73 | 76 | 77 | 81 | **83** | 76 | 72 | 70 | 69 | 68 | 67 | 67 |
| 24° | 64 | 66 | 71 | 76 | **83** | **84** | 78 | 75 | 73 | 71 | 70 | 69 | 68 | 68 |
| 26° | 62 | 65 | 69 | 78 | **82** | 78 | 76 | 75 | 74 | 73 | 71 | 70 | 69 | 69 |
| 28° | 62 | 65 | 71 | 76 | 74 | 75 | 75 | 75 | 75 | 74 | 73 | 72 | 71 | 70 |
| 30° | 62 | 66 | 73 | 69 | 69 | 71 | 74 | 75 | 75 | 75 | 74 | 74 | 73 | 72 |
| 32° | 63 | 71 | 67 | 65 | 66 | 68 | 71 | 73 | 75 | 75 | 75 | 74 | 74 | 73 |
| 34° | 65 | 69 | 64 | 63 | 64 | 66 | 68 | 71 | 73 | 74 | 75 | 75 | 75 | 74 |

### Matriz de 1 fuga

E × 100, media de las 7 tomas. En negrita lo que queda a menos de 3 pp del mejor valor de toda la matriz (84,8).

| Pitch \ D (alturas de héroe) | 14 | 16 | 18 | 20 | 22 | 24 | 26 | 28 | 30 | 32 | 34 | 36 | 38 | 40 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| *FOV equivalente (°)* | *40* | *36* | *32* | *29* | *26* | *24* | *22* | *21* | *19* | *18* | *17* | *16* | *15* | *15* |
| 20° | 63 | 63 | 63 | 63 | 64 | 66 | 69 | 73 | 71 | 67 | 65 | 64 | 64 | 63 |
| 22° | 63 | 63 | 63 | 64 | 66 | 71 | 73 | 68 | 65 | 64 | 64 | 63 | 63 | 63 |
| 24° | 63 | 63 | 64 | 66 | 71 | 72 | 67 | 65 | 64 | 64 | 63 | 63 | 63 | 63 |
| 26° | 63 | 64 | 66 | 71 | 72 | 66 | 65 | 64 | 63 | 63 | 63 | 63 | 63 | 63 |
| 28° | 63 | 65 | 69 | 72 | 66 | 64 | 64 | 63 | 63 | 63 | 63 | 63 | 63 | 63 |
| 30° | 64 | 67 | 73 | 67 | 65 | 64 | 63 | 63 | 63 | 63 | 63 | 63 | 63 | 63 |
| 32° | 66 | 73 | 68 | 65 | 64 | 63 | 63 | 63 | 63 | 63 | 63 | 63 | 63 | 63 |
| 34° | 68 | 72 | 65 | 64 | 63 | 63 | 63 | 63 | 63 | 63 | 63 | 63 | 63 | 63 |

### Matriz de 0 fugas

E × 100, media de las 7 tomas. En negrita lo que queda a menos de 3 pp del mejor valor de toda la matriz (84,8).

| Pitch \ D (alturas de héroe) | 14 | 16 | 18 | 20 | 22 | 24 | 26 | 28 | 30 | 32 | 34 | 36 | 38 | 40 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| *FOV equivalente (°)* | *40* | *36* | *32* | *29* | *26* | *24* | *22* | *21* | *19* | *18* | *17* | *16* | *15* | *15* |
| 20° | 63 | 63 | 63 | 63 | 63 | 63 | 63 | 63 | 63 | 63 | 63 | 63 | 63 | 63 |
| 22° | 63 | 63 | 63 | 63 | 63 | 63 | 63 | 63 | 63 | 63 | 63 | 63 | 63 | 63 |
| 24° | 63 | 63 | 63 | 63 | 63 | 63 | 63 | 63 | 63 | 63 | 63 | 63 | 63 | 63 |
| 26° | 63 | 63 | 63 | 63 | 63 | 63 | 63 | 63 | 63 | 63 | 63 | 63 | 63 | 63 |
| 28° | 63 | 63 | 63 | 63 | 63 | 63 | 63 | 63 | 63 | 63 | 63 | 63 | 63 | 63 |
| 30° | 63 | 63 | 63 | 63 | 63 | 63 | 63 | 63 | 63 | 63 | 63 | 63 | 63 | 63 |
| 32° | 63 | 63 | 63 | 63 | 63 | 63 | 63 | 63 | 63 | 63 | 63 | 63 | 63 | 63 |
| 34° | 63 | 63 | 63 | 63 | 63 | 63 | 63 | 63 | 63 | 63 | 63 | 63 | 63 | 63 |

### Matriz del compuesto (mejor par objetos/piso)

E × 100, media de las 7 tomas. En negrita lo que queda a menos de 3 pp del mejor valor de toda la matriz (84,8).

| Pitch \ D (alturas de héroe) | 14 | 16 | 18 | 20 | 22 | 24 | 26 | 28 | 30 | 32 | 34 | 36 | 38 | 40 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| *FOV equivalente (°)* | *40* | *36* | *32* | *29* | *26* | *24* | *22* | *21* | *19* | *18* | *17* | *16* | *15* | *15* |
| 20° | 68 | 73 | 75 | 75 | 74 | 75 | 76 | 79 | 76 | 71 | 69 | 68 | 67 | 66 |
| 22° | 65 | 69 | 73 | 75 | 77 | 81 | **83** | 76 | 72 | 70 | 69 | 68 | 67 | 67 |
| 24° | 64 | 66 | 70 | 76 | **83** | **83** | 78 | 75 | 73 | 71 | 70 | 69 | 68 | 68 |
| 26° | 63 | 65 | 69 | 78 | **82** | 78 | 76 | 75 | 74 | 73 | 71 | 70 | 69 | 69 |
| 28° | 63 | 65 | 71 | 76 | 74 | 74 | 75 | 75 | 74 | 74 | 73 | 72 | 71 | 70 |
| 30° | 64 | 67 | 73 | 69 | 69 | 71 | 73 | 74 | 75 | 75 | 74 | 73 | 73 | 72 |
| 32° | 65 | 73 | 68 | 65 | 66 | 68 | 71 | 73 | 74 | 75 | 75 | 74 | 74 | 73 |
| 34° | 68 | 71 | 65 | 64 | 64 | 66 | 68 | 71 | 73 | 74 | 75 | 75 | 74 | 74 |

### Mapa de ganador

Un símbolo por celda (pitch cada 1°, D cada 1 H). `2`, `1`, `0` = ese modelo decide (margen ≥ 3 pp). `²`, `¹`, `⁰` = empate técnico (< 3 pp) y el símbolo es el que va por delante.

```
pitch \ D   14  16  18  20  22  24  26  28  30  32  34  36  38  40
  20°       2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 ²
  21°       2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2
  22°       ² 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2
  23°       ² ² 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2
  24°       ² ² ² 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2
  25°       ¹ ² ² 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2
  26°       ¹ ¹ ² ² 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2
  27°       ¹ ¹ ² ² ² 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2
  28°       ¹ ¹ ¹ ² ² ² 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2
  29°       ¹ ¹ ¹ ¹ ² ² ² 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2
  30°       ¹ ¹ ¹ ¹ ² ² ² 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2
  31°       ¹ ¹ ¹ ¹ ¹ ² ² ² 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2
  32°       ¹ ¹ ¹ ¹ ¹ ¹ ² ² ² 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2
  33°       ¹ ¹ ¹ ¹ ¹ ¹ ¹ ² ² ² 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2
  34°       ¹ ¹ ¹ ¹ ¹ ¹ ¹ ² ² ² ² 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2
  35°       1 ¹ ¹ ¹ ¹ ¹ ¹ ¹ ² ² ² ² 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2
```

**Dónde gana 1 fuga.** En 175 celdas (10,7 %) 1 fuga puntúa más que 2 fugas, todas con pitch 24,5–35,0° y D 14,0–21,5 H (la esquina de poca distancia y mucho ángulo: ahí 2 fugas predice verticales que se inclinan 19 a 30 °/H y el juez mide −8 a −12). La ventaja máxima es de 3,2 pp, un empate técnico; ahí 1 fuga puntúa 67,2 de media y 2 fugas 65,7, ambas entre 17,6 y 19,1 pp por debajo del óptimo. No es una región donde 1 fuga explique bien: es donde los dos modelos explican mal. De los 322 empates, 319 tienen E máxima a más de 10 pp del pico, y 321 siguen la curva de inclinación vertical constante tan θ / f: predicen 16 °/H o más (el óptimo predice 11,4).

### Compuesto

E × 100 en el óptimo (pitch 24°, D 23,0 H). Filas = modelo de los objetos; columnas = modelo del piso.

| Objetos con \ piso con | 2 fugas | 1 fuga | 0 fugas |
|---|---:|---:|---:|
| 2 fugas | 84,8 (puro) | 84,7 | 82,1 |
| 1 fuga | 73,4 | 73,2 (puro) | 70,7 |
| 0 fugas | 65,7 | 65,6 | 63,0 (puro) |

El compuesto nunca supera al mejor modelo puro por más de 0,1 pp en ninguna celda. Es estructural: en N1 y N2 el horizonte es el mismo y sólo cambian las verticales, y el piso casi no tiene verticales, así que «objetos en N2 + piso en N1» es lo mismo que N2. Lo que sí se mide es el coste de aplanar una capa: un piso planimétrico (0 fugas) bajo objetos con perspectiva pierde 2,7 pp; objetos planimétricos sobre piso con perspectiva, 19,1 pp.

### Óptimo por toma

| Toma | Mejor 2 fugas: pitch · D (FOV) · E | Celdas a < 3 pp de su pico | E máx 1 fuga | E máx 0 fugas | Celdas que decide 1 fuga | Celdas que decide 2 fugas | Empate |
|---|---|---:|---:|---:|---:|---:|---:|
| Y16 | 20° · 28,5 H (21°) · 67,9 (borde de la rejilla) | 23 | 54,8 | 44,7 | 112 | 1050 | 481 |
| H24 | 23,5° · 22,5 H (26°) · 86,6 | 170 | 77,3 | 74,2 | 0 | 1379 | 264 |
| X0 | 29° · 25,0 H (23°) · 87,1 | 631 | 76,0 | 74,9 | 0 | 1199 | 444 |
| X3 | 23° · 22,0 H (26°) · 91,1 | 592 | 76,0 | 75,6 | 0 | 1414 | 229 |
| X4 | 24° · 23,5 H (25°) · 89,2 | 42 | 67,2 | 62,0 | 0 | 1201 | 442 |
| Y10 | 24° · 23,0 H (25°) · 90,6 | 49 | 86,0 | 56,9 | 11 | 1057 | 575 |
| Y11 | 24° · 23,0 H (25°) · 92,0 | 28 | 77,6 | 52,9 | 0 | 1397 | 246 |

5 de las 7 tomas (H24, X3, X4, Y10, Y11) tienen su pico por separado a pitch 23–24° y D 22–23,5 H. Óptimo más plano: X0 (631 celdas a < 3 pp de su pico); más agudo: Y16 (23). Y16: pitch 20°, D 28,5 H, E 67,9 (en el borde de la rejilla). X0: pitch 29°, D 25,0 H, E 87,1.

### Control con cámara conocida

Mismas matrices sobre los mocks de cámara conocida (pitch 10–50°, f 0,8–4,0 para no limitar el barrido a la ventana):

| Mock de cámara conocida | Segmentos | E máx 0 · 1 · 2 fugas | Pico 2 fugas | Ventana pitch 20–35°, f 1,36–3,88: decide 2 · 1 · 0 · empate |
|---|---:|---|---|---|
| paralelo (0 fugas) | 108 | 99,9 · 99,9 · 98,0 | pitch 10,0°, f 4,00 | 0 · 0 · 0 · 1550 de 1550 |
| 1 fuga | 140 | 89,9 · 99,9 · 96,9 | pitch 11,5°, f 4,00 | 0 · 463 · 0 · 1087 de 1550 |
| 2 fugas (pitch 25°, f 1,934) | 146 | 68,7 · 76,6 · 99,9 | pitch 25,0°, f 1,95 | 1520 · 0 · 0 · 30 de 1550 |
| 3 fugas (pitch + yaw) | 191 | 4,2 · 9,4 · 34,4 | pitch 11,0°, f 0,80 | 1527 · 0 · 0 · 23 de 1550 |

El mock de 2 fugas recupera su cámara (pitch 25,0°, f 1,95 frente a 1,934) y 2 fugas decide 1520 de 1550 celdas. En el mock de 1 fuga, N1 explica casi todo (99,9 %) pero decide sólo 463 celdas: N1 tiene un lomo, no un pico (la ventana de pitch y distancia sólo fija el producto f·tan θ, el horizonte). El mock de 0 fugas empata N0 = N1 en toda la ventana y el de 3 fugas no lo explica ningún modelo con yaw 0 (E ≤ 34 %; las 1527 celdas «de 2 fugas» sólo significan el menos malo).

### Robustez

| Variante | Pico 2 fugas (pitch · D · E) | Celdas decide 1 fuga | decide 2 fugas | Empate |
|---|---|---:|---:|---:|
| base | 24° · 23,0 · 84,8 | 2 | 1319 | 322 |
| tolerancia 2,0° (base 2,5°) | 24° · 23,0 · 82,2 | 2 | 1260 | 381 |
| tolerancia 3,5° | 23,5° · 23,5 · 88,7 | 16 | 1370 | 257 |
| punto principal −0,1 H | 23° · 22,0 · 84,8 | 9 | 1288 | 346 |
| punto principal +0,1 H | 25,5° · 24,0 · 84,7 | 0 | 1349 | 294 |
| héroe/cuadro 0,090 (base 0,097) | 24° · 25,0 · 84,8 | 10 | 1230 | 403 |
| héroe/cuadro 0,105 | 24° · 21,5 · 84,8 | 0 | 1386 | 257 |
| sin Y16 | 24° · 23,0 · 89,1 | 0 | 1300 | 343 |
| sin H24 | 24° · 23,0 · 84,6 | 9 | 1311 | 323 |
| sin X0 | 24° · 23,0 · 84,6 | 0 | 1280 | 363 |
| sin X3 | 24° · 23,0 · 83,8 | 16 | 1309 | 318 |
| sin X4 | 24° · 23,0 · 84,1 | 12 | 1328 | 303 |
| sin Y10 | 24° · 23,0 · 83,9 | 1 | 1327 | 315 |
| sin Y11 | 24° · 23,0 · 83,6 | 8 | 1314 | 321 |

Entre todas las variantes el pico queda en pitch 23–25,5° y D 21,5–25,0 H; 1 fuga nunca decide más de 16 celdas de 1643.

### Contraste en capturas OT2 (no es el juez)

Mismo cálculo sobre las capturas de Octopath Traveler II del paso 1 (la altura del héroe es nominal: D = f / 0,097). Sirve para ver que la matriz sí puede dar celdas donde 1 fuga decide: ot2_13 (con buen ajuste, E 79 %, a pitch alto y distancia larga) y ot2_20 (con ajuste pobre, a poca distancia). Con pocos segmentos y sin juez de cámara, no es una medición de OT2.

| Captura OT2 | Segmentos | E máx 0 · 1 · 2 fugas | Celdas que decide 1 fuga (región) | Celdas que decide 2 fugas (región) | Empate |
|---|---:|---|---|---|---:|
| ot2_03 | 372 | 71,2 · 84,3 · 84,3 | 0 | 0 | 1643 |
| ot2_09 | 271 | 65,2 · 66,3 · 57,6 | 0 | 0 | 1643 |
| ot2_13 | 220 | 75,0 · 79,4 · 80,5 | 58 (pitch 32–35°, D 33–40, E máx 79,4) | 192 (pitch 20–27°, D 28–40, E máx 80,5) | 1393 |
| ot2_16 | 239 | 44,2 · 48,5 · 50,0 | 0 | 491 (pitch 20–32°, D 23–40, E máx 49,5) | 1152 |
| ot2_20 | 476 | 45,2 · 48,5 · 64,6 | 47 (pitch 24–30°, D 14–17, E máx 48,5) | 555 (pitch 20–34°, D 22–40, E máx 64,6) | 1041 |
| ot2_dun0058 | 102 | 75,8 · 78,8 · 78,5 | 0 | 0 | 1643 |

### Límites de esta matriz

- Sólo DQ3 3F (7 tomas); la altura del héroe sale de la mediana de esas tomas (0,097 del cuadro). Con 0,09 o 0,105 el pico pasa de 23 a 25 o 21,5 H: la distancia se mueve con esa fracción, el ángulo no.
- Yaw 0 para todos los modelos. Un N0 con yaw libre (±89°) puntúa más que el N0 constante de esta matriz (0,45–0,76 por toma frente a 0,56–0,81 del ajuste libre); la comparación entre modelos aquí es a igual cámara, no a mejor ajuste.
- 1 fuga es un lomo (mismo f·tan θ, mismo horizonte), no un pico: la matriz no puede decir «1 fuga con esta distancia», sólo «1 fuga con este horizonte».
- Punto principal en el centro de la imagen. Con ±0,1 H el pico va a pitch 23–25,5° y D 22,0–24,0 H; no cambia ninguna conclusión.
- Las celdas de distancia grande (D > 30 H) son una meseta de perspectiva débil (E 66–75 %), no un segundo óptimo.

