<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v281.md | created_at: 2026-11-14T03:34:48.926434Z -->

# Design pass v281 — [R] mide y mira las hojas del 4e (`p4e.zip`) (2026-11-14, 00:32 en adelante)

Etiquetas: [U] usuario · [R] revisor (yo) · [CC] informe de CC · [Repo] código en el repo (solo lectura). Las hojas llevan fotogramas del remake: no al repo, no se suben al Project; [R] las borró de su espacio de trabajo al terminar.

## 1. Qué llegó (00:32)
`p4e.zip`: 8 hojas de escena `p4e_<id>.png` (1932 × 394; paneles «toma | antes (4d-2, datos 4c) | después (4e)», cada uno de 640 × 360), 6 hojas de sala `p4e_room_<F|I|A|B|C|J>.png` y `p4e_medidas.png`. Llegaron las 8 escenas. [R] vio las 8 escenas, la hoja de medidas y las salas I y J (A, B, C y F no se abrieron).

## 2. VERIFICADO por [R] en las hojas (descripción; el parecido lo juzga [U])
- **Medidas de [CC] contrastadas** en `p4e_medidas.png`: q de 0204 11,23 / 13,48 / 16,01 (toma / antes / después) = 1,20 → 1,43; 0149 4,87 / 5,43 / 6,66 = 1,11 → 1,37; 0156 12,92 / 10,69 / 13,36 = 0,83 → 1,03; 0202 9,00 / 8,83 / 8,83; 0206 5,01 / 4,92 / 4,95; 0214 5,91 / 5,87 / 5,79. Héroe del 4e a ≤ 0,3 puntos del 4d-2 (≈ 2 px de 686: dentro del criterio de [R]).
- **0204:** en «después» los dos pilares cercanos (izquierda y derecha) se salen del marco por arriba y el de la izquierda cubre ≈ 27 % del ancho del panel en la base; en «antes» eran 4 pilares que cabían (≈ 5,5 H aparentes, el medido en el 4d-2 con S2 era 5,2). En la toma los pilares son más bajos y el héroe va entre dos filas. Cobertura del panel por masas oscuras (umbral de color, orientativa): 21,8 % → 43,3 %. Esto confirma a la vista la hipótesis A170 (altura con exag mal convertida: ≈ 11 H aparentes por 5,4 H en el dato) y suma grosor: 3 × 3 tiles.
- **0206:** el pilar izquierdo cubre ≈ 25 % del ancho (la toma: ≈ 5 %, pilares delgados con antorcha); la terraza plana existe tras la escalera; cobertura 26,1 % → 35,8 %.
- **0214:** el muro de fondo, continuo en la toma, se rompe en el «después» (queda un bloque grande a la izquierda y suelo abierto detrás); una escalera aparece al centro-derecha, y en la toma está arriba a la izquierda con un pilar de antorcha; cobertura 40,1 % → 48,1 %. Plano de J: tira de suelo añadido detrás del muro y masas partidas.
- **0149:** sin arco; dos bloques gruesos a ambos lados del héroe, más anchos que los pilares delgados de la toma, y uno más alto al fondo; cobertura 38,4 % → 29,3 %; q 1,37.
- **0156:** más estructura de la toma: 2 barandas bajas a ambos lados del héroe y más pilares al fondo; los pilares cercanos siguen saliéndose por arriba, como antes (en la toma los cercanos llegan al borde superior); cobertura 22,6 % → 29,8 %.
- **0143:** aparece la escalera de 5 peldaños en la derecha, como en la toma; faltan ventana, hexagrama y cofre (no dibujados, declarado); cobertura 8,7 % → 8,2 %.
- **0137 y 0202:** casi iguales a «antes» (se añaden bordes de escalera en los extremos de 0202 y un resalte arriba a la derecha en 0137). En 0137 siguen las dos masas enormes cerca de la cámara (cubo a la izquierda y pilar-búho a la derecha, cobertura 59 %), que la toma no tiene; la toma 0137 muestra dragón a la izquierda, baranda al fondo con escaleras a ambos lados y hexagrama a la derecha. Apoya la pista de [CC] (el pilar-búho no está en la toma): el fallo parece de `heroAt`, no de terreno.
- **Sala I (hoja):** 4 pilares en 2 filas, 2 de ellos en una franja de suelo añadida al borde sur de la sala; el héroe queda entre las dos filas.

## 3. Lectura de [R] (no es juicio de composición)
- Hojas «mejor»: 0143 (la escalera), 0156 (barandas y pilares). Casi iguales: 0137, 0202. «Se alejan de la toma»: 0204, 0206, 0214 y 0149. En las 4 que empeoran coinciden: pilares o masas más gruesos y/o más altos que en la toma, y posiciones calculadas a mano (px ÷ H sin perspectiva). Los pilares de 3 × 3 tiles salen de «grosor 2,0 H × 1,5 tiles/H», pero el frontal de la toma ya es perspectiva, no el ancho del volumen.
- El resultado del 4e frente al objetivo: la cámara estaba bien (sin cambios) y los datos reparados empeoran 4 de 8 y mejoran 2; esto es lo que el 4e mide, no «un paso adelante».
- Quedan abiertos los puntos de v280: `heroAt` de 0137, banda de A y pasillo de J inventados, cifras de J incoherentes.

## 4. Pendiente
- [U]: juzgar las 8 hojas «toma | antes | después» (¿mejor, igual o peor que «antes», escena por escena?); decidir: `heroAt` de 0137; banda de A y pasillo de J; qué salas vuelven al dato del 4c (propuesta de [R]: 0204, 0206, 0214, 0149 hasta tener el 4e-2).
- Posible 4e-2 (no escrito; espera a [U]): alturas por fórmula, grosor y posiciones por proyección inversa en el prototipo (T25), `heroAt` de 0137 y 0206 comprobados, q recalculados.
- «guardar»: el documento de estado sigue en A108 / T19 (A109–A174 y T20–T25 solo en las notas).

► A172 · R1.3 · hojas del 4e vistas (8 de 8): 0143 y 0156 ganan estructura de la toma (escalera este en 0143; barandas laterales en 0156); 0137 y 0202 casi iguales; 0204, 0206, 0214 y 0149 se alejan: pilares gigantes o gruesos (0204: los dos cercanos salen del marco, ≈ 27 % del ancho en la base; 0206: pilar izquierdo ≈ 25 % del ancho frente a ≈ 5 % en la toma), 0149 sin arco con 2 bloques gruesos, 0214 con el muro de fondo roto y la escalera en el centro en vez de a la izquierda
► A173 · R1.3 · medido por umbral de color (orientativo): cobertura del panel por masas oscuras antes → después: 0204 21,8 → 43,3 %; 0206 26,1 → 35,8; 0214 40,1 → 48,1; 0156 22,6 → 29,8; 0149 38,4 → 29,3; 0137, 0143 y 0202 ±1,3; q y héroe de [CC] recomprobados en la hoja de medidas (0204 1,20 → 1,43; 0149 1,11 → 1,37; héroe a ≤ 0,3 puntos del 4d-2)
► A174 · R1.3 · la hipótesis A170 queda confirmada a la vista en 0204 (pilares nuevos de ≈ 11 H aparentes por 5,4 H en el dato, fuera del marco) y se extiende al grosor (3 × 3 tiles) y a J; lección: con exag ≠ 1 el dato no es la altura aparente y las posiciones por px ÷ H sin perspectiva fallan; 0137 apunta a `heroAt` (el pilar-búho cercano no está en la toma)
