<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v283.md | created_at: 2026-11-14T05:34:20.226508Z -->

# Design pass v283 — mapa 4F anotado por [U], idea HD-2D aparcada (T26), prompt 4e-2 escrito (2026-11-14, tras el mensaje de las 02:27)

Etiquetas: [U] usuario · [R] revisor (yo) · [CC] informe de CC · [Repo] código en el repo (solo lectura).

## 1. Qué llegó (02:27)
- 3 imágenes: un mock viejo de [U] (`mockT_Z_room14.png`, render 3D de una sala del trono, «solo como ejemplo»), el mapa original 4F y el mapa 4F anotado por [U] con los números de toma sobrepuestos («un mapa hecho por mí mismo»).
- Una idea sobre cómo se logra la profundidad en HD-2D (§3). Pide **separarla por ahora; quiere analizarla después**.
- Respuestas a mis dos preguntas: (1) añadió el mapa con los números; (2) «sí» a mi lectura de «4 héroes de ancho» = 4 anchos de un integrante del grupo.

## 2. El mapa anotado (lectura de [R] a vista, 601 × 612 px; sin medir; los recortes con los rótulos ampliados fueron temporales)
Rótulos leídos: **143** sala superior izquierda · **156** base del pasillo central superior · **137** sala media derecha · **202** la puerta entre esa sala y la sala inferior derecha · **204** dentro de la sala inferior derecha (con 4 cuadrados oscuros) · un **segundo «204»** en el salón inferior, a la izquierda · **214** salón inferior, centro-derecha. Sin rótulo: 0149 y 0206.
NO VERIFICADO: que el segundo «204» sea 0206 (lectura de [R]: probable errata de [U]; hay que preguntárselo). 0149 sigue ubicada solo por el 4c (sala C).

## 3. La idea de [U] sobre HD-2D (aparcada; sin seguir)
Palabras de [U], resumidas con fidelidad:
- Un 3D puro, aun perfecto (el mock «está bien construido, es 3D, tiene dirección, respeta todas las reglas»), tiene profundidad «pero nada más»: no es HD-2D.
- En HD-2D, el primer plano y los de atrás pueden ser difusos o deformados (fisheye), pero están CONSTRUIDOS, no son decorativos.
- La profundidad no se logra solo con efectos: la expresa la altura genuina. En DQ3 se traduce en «ver parcialmente es mejor que no ver nada»: las obstrucciones son en parte decoración y en parte profundidad.
- Intuición: HD-2D = aplicar contra el 3D (que ya tiene profundidad) las técnicas que NES/SNES usaban contra un plano 2D: fondos falsos, obstrucciones parciales, foreground/background, ángulo de cámara con fake horizon, técnicas de isometría superpuestas, varios planos por sala. La isometría como FRAMING, no como vista isométrica; el resultado debería ser «mucho más exagerado».
- «Es solo una idea. Sepárala por ahora, pero quiero analizarla.»
Conexión que anota [R], sin análisis: coincide con el criterio de planos de A175 (el juicio por bandas de profundidad).

## 4. «4 héroes de ancho» (0204): confirmado, pero no cuadra con lo que ve [R]
[U] respondió «sí» a mi lectura (4 anchos de un integrante del grupo). [R] amplió el panel de la toma 0204 y, a ojo (sin medir), los pilares cercanos parecen estar entre ≈ 8 y ≈ 17 anchos de integrante, no 4. NO VERIFICADO. Hipótesis (no probadas): el «4» es el paso interior del pasillo, una franja de tiles o un ancho en otra unidad. El prompt 4e-2 pide a [CC] medir el pasillo que salga de sus posiciones, en anchos de integrante, en H y en tiles, sin forzarlo a 4, y se lo pregunto a [U].

## 5. Prompt 4e-2 escrito (`claude/stage_m6_paso4e2_go.md`)
Alcance: base = datos del 4e; cámara congelada (tabla E0 con los hashes del 4e); salvo el `heroAt` de 0137, 0143, 0206 y 0214 (re-derivado). Método: M1 colocación por proyección inversa con `E.stage.screenPan` (ya existe; no se toca `src/`), VALIDADA antes de usarla (≤ 0,2 tile o ≤ 3 px en ≥ 3 masas por escena; si falla, PARA); M2 lista de planos de [U] por toma (presente / parcial / ausente); M3 un solo pase por sala; M4 alturas por (aparente ÷ vScale)^(1/exag) y peldaños medidos. Salas, en orden: F (alargar Z, ensanchar X, caja grande a la izquierda, 2.ª escalera lateral, baranda más lejos y alta), I (6 pilares abajo + 2 junto a la escalera, alineados), J = 0214 (pasillo tras la muralla, vista por encima, causa de la escalera alta o de la cámara al sur), sala nueva de 0206 (estatua, antorcha con perchero, habitación vacía tras la escalera, muralla más alta, re-colocación del POV), B (6 pilares, pasillo largo con salidas, primer plano cerrado, barandas delante del héroe, puntos de interés), A (5 planos), C (planos 3–5). No tocar lo marcado «logrado/ok» por [U]. Hojas `p4e2_*` con tomas del remake: NO al repo.
Errores míos corregidos antes de enviarlo: (a) una errata en el hash de 0156 (`f8e92cdc`); (b) cifra «≈ 12 anchos / ≈ 5 en la escalera» sin base: se cambió por «≈ 8–17, a ojo, sin verificar».

## 6. Pendiente
- [U]: ¿el segundo «204» es 0206?; ¿qué mide el «4 héroes» (paso interior, franja de tiles, otra unidad)?; pegar el 4e-2 a [CC] con el mapa original y el anotado adjuntos (CC no lee el Proyecto).
- [U]: PRs #92 / #91 (sin cambio); «guardar» (el documento de estado sigue en A108 / T19; A109–A181 y T20–T26 solo en las notas); juicio del 4e-2; prueba ciega del Ancla en el piso 3 mucho más adelante.

► A179 · R1.3 · [U] aporta el mapa 4F anotado con los números de toma (lectura de [R] a vista): 143 sala superior izquierda, 156 base del pasillo central superior, 137 sala media derecha, 202 la puerta entre esa sala y la inferior derecha, 204 dentro de la sala inferior derecha, un segundo «204» en el salón inferior izquierdo (¿0206?), 214 salón inferior centro-derecha; sin rótulo 0149 ni 0206
► A180 · R1.3 · [U] confirma que «4 héroes de ancho» = 4 anchos de un integrante del grupo, pero [R] ve a ojo en la toma 0204 los pilares cercanos a ≈ 8–17 anchos (sin medir): la unidad queda NO VERIFICADA; el 4e-2 la pasa a [CC] como medida a reportar, sin forzar 4
► A181 · R1.3 · prompt 4e-2 escrito: datos del 4e con cámara congelada, colocación por proyección inversa (`screenPan`) validada antes de usarla, alturas por (aparente ÷ vScale)^(1/exag), lista de planos de [U] por toma, F alargada, J = 0214, sala nueva para 0206, peldaños medidos
◇ T26 · idea HD-2D de [U]: la profundidad HD-2D = técnicas 16-bit (fondos falsos, obstrucciones parciales, foreground/background construidos, fake horizon, isometría como framing, varios planos por sala) aplicadas sobre un 3D con altura real; un 3D perfecto no basta; «separarla por ahora, quiero analizarla»
