<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v295.md | created_at: 2026-11-15T03:15:07.274009Z -->

# Design pass v295 — informe del 4h leído, 0143 en PARADA (probable falso positivo de [R]) y profundidad del mapa contra la toma (2026-11-15, tras el mensaje de las 00:09)

Etiquetas: [U] usuario · [R] revisor (yo) · [CC] informe de CC · [Repo] código en el repo (solo lectura).

## 1. Qué llegó (00:09)
Informe de [CC] del 4h + `p4h.zip` (hojas `p4h_0137/0143/0156/0202/0206/0214.png`, `p4h_mapa_F.png`, `p4h_mapa_156.png` y sus `_sala_full`, Cam 5 limpias, `p4h_medidas.png/.txt`). Los 4 adjuntos (3 recortes + `lectura_mapa_R.png`) sí llegaron esta vez. Base `e882c5c`, repo sin cambios, sin commits.

## 2. Qué verificó [R] (miré las hojas y recontó `p4h_medidas.txt`)
- VERIFICADO en el .txt: hashes de render 8/8 y de dato 7/7 del 4g reproducidos en 2 corridas; datos y render de 0149 y 0204 (y dato y render de 0143) sin cambio; cambian F, B, J, K. (`725bf09` del .txt = `0725bf09` del informe: el cero inicial se perdió.)
- VERIFICADO (conteo): tabla Δ de F = 24 filas, de 0156 = 18 filas, todas ≤ 1,5 tiles (máximo 1,00). Es en buena parte circular (spec contra el dato que se codificó con esa spec; lo declara [CC]).
- VERIFICADO a ojo (±1,5 tiles) en `p4h_mapa_F_sala_full` y `p4h_mapa_156_sala_full`: el contorno y los elementos de la spec caen sobre lo que el recorte muestra (escaleras E1 y E2, plinto, círculos del pentagrama y del hexagrama, apertura S con pilares-búho; en 0156 pilares, muros finos y brazos). Esa es la comprobación independiente: confirma la lectura de [R] del mapa.

## 3. Hallazgos
- **0206 / 0214:** [CC] mide que el 4g tenía un HUECO sin suelo ni volumen entre B4 y la pared (K 78 tiles, J 177) y que la pared ya superaba a todos los suelos; no había suelo elevado sobre la pared. La 2.ª lectura de [U] («tal vez hay un gap») era la correcta; el A215 de [R] (suelo elevado) estaba mal en la causa. 4h: hueco cerrado, B4 prolongado y bajado a 1,07 H (K) y 1,42 H (J), con un tile de referencia de nivel 5 fuera de encuadre para que el visor no lo normalice.
- **Medida de [R] en las hojas (px de hoja, ±5; no son tiles):** la cima de la pared en pantalla SUBE en el 4h: 0214 de y ≈ 222 a ≈ 128 (base fija en 354; altura en pantalla de 130 a 226 px); 0206, lado derecho, de ≈ 232 a ≈ 80. [CC] reporta «cima de la pared en la fila 225 / 117» idéntica en 4g y 4h: es la línea del 4g. Consecuencia: sus fracciones de B4 «sobre la pared» del 4h (0206 18,4 %; 0214 30,6 %) están medidas contra una línea vieja y NO las uso; su explicación de 0214 («el vacío se rellena con otras cosas», bloqueado 19 % → 53 %) es en realidad la pared que ahora sube. Sin juicio sobre si es mejor o peor: en la toma la pared también llega al borde superior; lo juzga [U].
- **0137:** el dragón con su plinto (y la escalera E2) quedan FUERA de encuadre (vis 0); en la toma son el primer plano izquierdo. Causa probable (hipótesis, NO VERIFICADO): el héroe de 0137 se colocó con el desplazamiento del 4g (13,4; 10,4). Dos lecturas independientes dan v ≈ 14: la toma (esquina del plinto a 7,2 O y 1,0 N del héroe, cifras de [CC]; con plinto NE ≈ (3–4; 13) sale héroe ≈ (10–11; 14), calculado) y la etiqueta «137» del recorte, que cae en (16,7; 14,0) (medida por [R], ±1,5; que la etiqueta marque al héroe no está confirmado). Arreglo posible: solo `heroAt` de 0137, unos 3,6 tiles al S.
- **0202:** héroe a 10,9 tiles al S de los pilares-búho en la spec contra 6,8 en la toma (cifras de [CC]); en la hoja el héroe queda visiblemente más lejos de los pilares que en la toma.
- **0156:** 8 pilares, parapetos, brazos y pared del fondo presentes. El pilar delantero izquierdo queda cortado por el borde izquierdo (a ≈ 3 % del ancho; en la toma está dentro, a ≈ 12 %): separación E-O de la spec 18,8 contra 16,5 por la toma (0,88), dentro del error de la lectura (±1,5 por pilar).
- **Profundidad contra anchura (cifras de [CC], calculadas):** profundidad toma / mapa: baranda de 0137 5,1 / 12,6 (0,40; con héroe a v 14 sería 5,1 / 16,2 = 0,31), pentagrama a héroe de 0137 2,9 / 6,5 (0,45; el 6,5 sale de 14 − 7,5 y depende de la hipótesis de héroe a v ≈ 14), pilares-búho de 0202 6,8 / 10,9 (0,62), 0143 hexagrama a muro N 17,07 / 25,4 (0,67), F entera del 4g ≈ 0,58. Anchura E-O: F 1,00 / 0,89 / 0,98, 0156 0,90 (0,88). Hipótesis (NO VERIFICADO): la toma y el mapa no coinciden en Z; la causa puede ser la proyección inversa, que el mapa no sea isótropo, o mi lectura. Los cocientes no son constantes (0,31–0,67), así que no es una sola escala. Afecta 0137, 0202 y 0143.
- **0143 PARADA:** [CC] paró porque el hexagrama a muro N da 0,67. Es el eje Z (el de arriba). En el eje E-O de 0143 solo hay hexagrama a pie de escalera = 0,84 (punto «pie» incierto; ≈ 0,6 con el extremo cercano, a ojo) y, a ojo de [R], el hexagrama del recorte de 0143 mide ≈ 0,85 del de F (imprecisa; mismo tamaño de calcomanía no confirmado). Dentro del 20 % en E-O. El prompt 4h de [R] no distinguía ejes: probable falso positivo, error de [R]. El dato A queda sin cambio (6ccd4fb23cf4b).

## 4. Errores de [R]
- A215: causa del problema de 0206 / 0214 (suelo elevado) estaba mal; era un hueco.
- El prompt 4h pedía comprobar la escala de 0143 y 0156 «con un pilar u otra cota» sin separar ejes, y mi propia hipótesis de compresión en Z (v293 §2) ya existía: debí fijar la comprobación al eje E-O.
- Dejé el héroe de 0137 con el desplazamiento del 4g (derivado de la toma, eje Z) en lugar de situarlo con el mapa.

## 5. Propuesta de [R] (sin escribir todavía; espera el juicio de [U] sobre las hojas)
4i, una pasada: (1) 0143 desde cero con la escala de F (E-O) y declarar la tabla Δ; si el contorno no calza en la superposición, se ajusta una vez; (2) 0137: `heroAt` solo, v ≈ 14; (3) 0156: separación E-O 16,5–18,8 y pilar izquierdo dentro de encuadre; (4) medir la cima de la pared de 0206 / 0214 por render (no por fila heredada) y rehacer la fracción de B4. Sin tocar 0149 ni 0204.

## 6. Pendiente
- [U]: juzgar las 6 hojas (composición; solo [U]) y decir si escribo el 4i; los PR #91 y #92 siguen abiertos hasta que [R] avise.
- «guardar»: Registro guardado hasta A188; A189–A224 y T27 pendientes.

► A221 · R1.3 · informe 4h leído: F, 0156, 0206 y 0214 reconstruidos desde la spec; hashes 8/8 de render y 7/7 de dato del 4g reproducidos en 2 corridas; 0149, 0204 y 0143 sin cambio; tablas Δ 24/24 (F) y 18/18 (0156) ≤ 1,5 tiles (contadas por [R]; circulares); la superposición con el mapa cuadra a ojo en F y 0156
► A222 · R1.3 · 0206 / 0214: el 4g tenía un HUECO (78 y 177 tiles, medido por [CC]) y no un suelo elevado (la 2.ª lectura de [U] era la correcta; A215 corregido); 4h lo cierra y baja B4 a 1,07 H y 1,42 H; la cima de la pared que reporta [CC] para el 4h es la fila del 4g (mi medida en hojas: 0214 de ≈ 222 a ≈ 128 px), así que sus fracciones de B4 del 4h no valen
► A223 · R1.3 · profundidad: 4 medidas de [CC] dan la profundidad de la toma más corta que la del mapa (0,31–0,67) y las E-O dan 0,88–1,00 (hipótesis NO VERIFICADO: toma y mapa no coinciden en Z); 0137 sin dragón en encuadre (héroe probablemente ≈ 3,6 tiles más al S: toma y etiqueta del recorte dan v ≈ 14), 0202 con el héroe más lejos de los pilares que en la toma
► A224 · R1.3 · 0143 en PARADA por la escala medida en Z (0,67): probable falso positivo; el prompt 4h de [R] no separaba ejes (error de [R]); en E-O da 0,84 (incierto); propuesta 4i: 0143 con la escala de F, `heroAt` de 0137, separación de 0156 y medir la pared por render
