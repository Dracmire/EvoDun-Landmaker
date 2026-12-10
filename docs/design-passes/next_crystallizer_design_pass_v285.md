<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v285.md | created_at: 2026-11-14T15:30:59.910795Z -->

# Design pass v285 — informe del 4e-2 de CC (solo texto) y lectura de [R] (2026-11-14, tras el mensaje de las 12:28)

Etiquetas: [U] usuario · [R] revisor (yo) · [CC] informe de CC · [Repo] código en el repo (solo lectura, copia en 2c4eb33; la base de CC es otra).

## 1. Qué llegó (12:28)
El informe de CC del paso 4e-2 (texto; sin acompañamiento de [U]). CC dice haber enviado `p4e2.zip` (8 hojas de escena, 7 de sala y `p4e2_medidas.png`); [R] no lo ha visto. Lo que sigue se apoya SOLO en el texto: VERIFICADO = lo que el informe dice y [R] pudo contrastar con sus notas o el código; el resto es «dicho por CC».

## 2. Lo que dice el informe (resumen fiel)
- M1 (proyección inversa) «validada» con error 0,000 tile (6 masas, en 0204 y 0156); `src/` intacto, hashes del 4e reproducidos, 2 corridas iguales en las 8 escenas.
- `heroAt`: 0137 (15,5; 17,5) → (23,5; 16,5) [re-derivado]; 0143, 0156 y 0202 cambian solo por traslado del sistema de coordenadas de la sala; 0149, 0204, 0206 y 0214 sin cambio. 0206 pasa a la sala nueva K.
- q de separación entre pilares (render ÷ toma): 0149 1,37 → 0,97; 0156 → 1,04; 0204 1,64 → 1,00 (el «antes» usa otra pareja de pilares); 0202 0,98; 0206 0,99; 0214 1,01.
- I: 6 pilares escalonados en 3 filas + 2 de la escalera; dato de altura 2,97 H (calculado: 4,11 H de mundo con `exag` 1,3; el 4e tenía 5,4 H, ≈ 11 H aparentes). Capacidad lado a lado (CC): toma 12,8 integrantes en la fila media y 5,0 entre los 2 pilares de la escalera; render 11,1 y 4,4 con el sprite de la toma (≈ 0,6 H ± 0,13, estimado); con `HERO_W` 0,4 H (comprobado en `stage.js:15`) serían 16,7 y 6,7. No forzó a 4.
- B: 6 pilares (4 por base medida, 1 por simetría, 1 cota), baranda este hacia la cámara en línea con el primer par, muro del fondo; barandas del lado oeste y salidas a media altura: «no visto». C: 3 pilares (6,0 tiles), baranda completa 2,65 H, franja de suelo detrás (pedido por [U]); fondo con pared y ventana: no dibujado. J: muralla 2,0 H, 2 pilares con antorcha, pasillo tras la muralla (aproximado); «quité la escalera izquierda y la escalera diagonal: hoy no están dibujadas» y «en 0214 la escalera ya no existe». K (0206 nueva): 2 pilares con antorcha (2,68 H), escalera central, muralla a ambos lados, habitación vacía con pared del fondo, obstáculo derecho (altura heredada); estatua: no dibujado. A: baranda de primer plano, escalera este de 5 peldaños, banda detrás (pedido por [U]), 2 pilastras; ventana, hexagrama y cofre: no dibujado. F: Z de 40 a 66 filas, más ancha en X, baranda continua 1,0 H, plinto movido, 2 escaleras al oeste; plinto a altura 0 supuesta; pilares-búho de 0202 sin mover (residuo de 12,1 % del lienzo, ≈ 5 tiles al sur).
- E3 (puntos de referencia ≤ 3 puntos): 0149 3/3, 0156 4/4, 0204 2/4 (los de la escalera, 9,9 %), 0206 2/2, 0214 2/2, 0143 1/1, 0202 0/2.
- Masas visibles (completas) / fuera de encuadre, antes → después: 0137 3(1)/1 → 2(0)/2; 0143 3(2)/2 → 4(1)/0; 0149 6(4)/1 → 6(5)/0; 0156 9(6)/0 → 7(5)/0; 0202 4(3)/0 → 4(3)/0; 0204 5(2)/1 → 7(5)/1; 0206 5(3)/1 → 6(2)/0; 0214 6(3)/0 → 3(2)/0.
- Reconoce que NO hizo: los planos de M2 (sin medir ni numerar en las hojas) ni los peldaños de M4 (sin re-medir; dice que el visor fija la altura total de una escalera en ≈ 1,78 H y que con `subs` 10 el peldaño bajaría a ≈ 0,2 H pero con 9 peldaños; la toma da ≈ 0,23 H y el render ≈ 0,44 H).
- Paradas: ninguna.

## 3. Lectura de [R]
VERIFICADO (contraste con mis notas y el código):
- El dato de I (2,97 H) coincide con la estimación de [R] de A170 (≈ 3,1 H = (5,4 ÷ 1,25)^(1/1,3)); es un acuerdo calculado, no una medida de la sala.
- `HERO_W` = 0,4 H en `stage.js:15` (copia 2c4eb33) y CC dice lo mismo en su base.
- El pasillo de I: la toma da 5,0 integrantes entre los 2 pilares de la escalera (CC; el sprite es un estimado ±0,13 H, así que el rango es ≈ 4,1–6,4) y 12,8 en la fila media. El «4» de [U] solo cuadra con el par de la escalera, no con la fila media. [R] dijo a ojo ≈ 5 en la escalera en el prompt original y lo retiró por falta de base: la medida de CC lo respalda.
- El sprite de la toma (≈ 0,6 H, a ojo de CC) es ≈ 1,5× el marcador `HERO_W` (0,4 H): con el sprite de la toma, 4 de lado = 2,4 H, no 1,6 H (cálculo de [R]); la referencia que [R] dio en el prompt usaba el marcador.
NO VERIFICADO / PROBLEMAS DEL INFORME:
1. La validación de M1 es circular: proyectar y volver a invertir con el mismo modelo da 0 por construcción. Solo prueba que `screenPan` es coherente consigo misma. Error de [R]: el criterio (3) del prompt pedía eso («proyecta su base a pantalla en el render, invierte y compara»). Además se reporta solo en 0204 y 0156, y el criterio pedía ≥ 3 masas por escena. La validación real contra la toma son los residuos de E3.
2. El q «antes» de 0204 (1,64) no es comparable con el 1,42 del 4e: CC cambió de pareja de pilares; la frase de la «toma 292 px ÷ 30 px» del informe es ilegible. [R] no puede decir si 0204 mejoró en la misma pareja.
3. Regresión en J (0214): CC dice que ya no hay escalera en 0214 y que quitó la escalera izquierda y la diagonal. [U] había dicho de 0214 «casi correcto» y de su escalera «está bien», y el prompt decía no tocar lo marcado logrado/ok. Masas de 0214: 6 → 3.
4. 0206: el prompt decía no tocar los pilares «logrados» y el espacio de primer plano; CC reconstruyó 0206 en una sala nueva (K) con pilares de 2,68 H; las masas visibles completas pasan de 3 a 2. Hay que mirarlo en la hoja.
5. 0202: [U] lo veía «terminado»; ahora quedan 2 pilares-búho con 12,1 % de residuo (CC los dejó porque no estaban en la lista). No se informa cuánto residuo tenían en el 4e.
6. 0156: [U] pidió expresamente salidas a media altura del pasillo y barandas; CC dibujó solo la baranda este y declaró el resto «no visto». El prompt permitía dibujar lo pedido por [U] «marcado pedido por [U], sin evidencia en toma». Los puntos de interés del minimapa (que el prompt pedía listar) no se informan.
7. A: el prompt pedía decir en qué plano está el héroe en la toma y en el render y la posición de la escalera respecto del héroe: no se informa.
8. `heroAt` de 0206 y 0214 «sin cambio» pese a que el prompt pedía re-derivarlos por M1 y [U] dijo que las posiciones de J eran incorrectas: no se explica si M1 dio lo mismo.
9. Criterios del prompt no informados: (5) medidas (a) y (d) (pies del héroe ±2 px; alto aparente de pilares nuevos), (e) planos, (f) peldaños; criterio (6) (rojo sin billboards `always`, pie en azul).
10. F: separación del 0137 y 0202. Con la tabla, los 2 héroes pasan de 7,8 tiles (4e: (15,5; 17,5) y (21,5; 22,5)) a 20,6 tiles (4e-2: (23,5; 16,5) y (33,5; 34,5)); cálculo de [R]. Es coherente con «0137 mucho más al fondo», pero lo juzga [U] en la hoja.
11. Peldaños (hipótesis de [R], sin verificar): en 2c4eb33, `SUB_RATIO` × `TERRACE_H` = 0,22 × 2 = 0,44 H, igual que el peldaño medido en el render. La causa de «escalera ≈ 2× alta» puede ser esa constante y no `vScale` (A164 de [R]). Se separaría midiendo el mismo peldaño con `vScale` 1,0 y 1,25. La copia de [R] tiene `STEP_H` 0,25 y CC cita peldaños de 0,355 H: son versiones distintas.
Errores de [R] anotados: el criterio (3) circular; la referencia de 1,6 H para «4 de lado» con el marcador y no con el sprite de la toma.

## 4. Qué mirar cuando [U] adjunte `p4e2.zip` (juzga [U]; [R] solo si se lo pide)
0214 (la escalera y la otra habitación), 0206 (pilares y la muralla más alta que las escaleras), 0149 (que primer plano y héroe sigan bien), 0202 (los búho), 0137 + 0202 (la planta de F), 0204 (pasillo alineado), 0156 (6 pilares, barandas delante del héroe), 0143 (escalera, planos). Las hojas no llevan los planos numerados.

## 5. Posible 4e-3 (propuesta de [R], sin escribir; espera el juicio de [U])
Repasar lo que falla y lo que se perdió, sin rehacer lo que [U] apruebe: (a) restaurar la escalera de 0214 y la diagonal; (b) planos de M2 medidos y numerados en las hojas; (c) peldaños: separar `vScale` de la constante `SUB_RATIO` × `TERRACE_H`; (d) 0156 salidas y baranda oeste «pedido por [U]»; (e) 0202 búho; (f) M1 validada contra la toma, no contra sí misma.

## 6. Pendiente
- [U]: adjuntar `p4e2.zip` y juzgar; confirmar si el «4 héroes» era el par de pilares de la escalera (la toma da 5,0 ≈ 4–6); decidir sobre las 2 preguntas de v284 (definición de «plano»; rojo estructural); «guardar» (documento de estado en A108 / T19; A109–A188 y T20–T26 solo en notas); PRs #92 / #91; borrado de mis copias temporales (rechazado, pendiente).

► A185 · R1.3 · informe del 4e-2 de CC (solo texto): q de pilares 0149 0,97, 0156 1,04, 0204 1,00 (0204 «antes» 1,64 con otra pareja, no comparable con el 1,42 del 4e); dato de I 2,97 H, calculado, coincide con el ≈ 3,1 H de [R] (A170); M1 «error 0,000 tile» es una ida y vuelta, circular: criterio (3) de [R] mal planteado y reportado solo en 0204 y 0156
► A186 · R1.3 · pasillo de I (CC, sprite ≈ 0,6 H ± 0,13 a ojo): toma 12,8 integrantes en la fila media y 5,0 entre los 2 pilares de la escalera; el «4» de [U] solo cuadra con el par de la escalera; `HERO_W` 0,4 H es ≈ 2/3 del sprite de la toma: «4 de lado» = 2,4 H con el sprite, no 1,6 H (cálculo de [R])
► A187 · R1.3 · CC reconoce no haber hecho los planos de M2 ni los peldaños de M4; además: J sin la escalera de 0214 ni la diagonal (regresión: [U] dijo «la de 214 está bien»), 0156 sin salidas ni baranda oeste (pedidas por [U]), A sin ventana/hexagrama/cofre, F aproximada (plinto a altura 0 supuesta), 0202 con búho a 12,1 % de residuo, `heroAt` de 0206 y 0214 sin re-derivar a la vista
► A188 · R1.3 · hipótesis de [R] sobre peldaños, sin verificar: en 2c4eb33 `SUB_RATIO` × `TERRACE_H` = 0,44 H = el peldaño medido en el render; la escalera ≈ 2× alta puede venir de esa constante y no de `vScale` (A164); se separa midiendo el mismo peldaño con `vScale` 1,0 y 1,25
