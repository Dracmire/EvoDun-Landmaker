<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v205.md | created_at: 2026-11-10T19:43:27.595081Z -->

# Design pass v205 — D-e, D-f, D-g explicados; la ventaja de la franja no está medida para esta sala (2026-11-10, ~17:00)

Etiquetas: [U] usuario · [R] revisor (yo) · [CC] informe de CC · [Repo] código/imágenes del repo.

## 1. Qué trajo [U] (16:41)
- Ya entregó el Paso 0b a CC.
- D-e: «¿si están rompiendo el build no tenemos un problema mayor?; en 2D-HD la cámara no gira, solo cambia el zoom y el picado, y poco, así que los billboards miran siempre a la cámara y lo probamos en el bosque, ¿no?; ¿cuál es la franja caminable con escenografía lateral?, dame ejemplos».
- D-f: «no sé de qué hablas, explica». D-g: «sí, el clip, pero no sé a qué te refieres, explica».

## 2. Respuestas de [R]
1. «Rompen S4b» NO es romper el build: es romper un criterio de calidad que se escribió para el ejemplo de S4b (ningún tile caminable pierde más del 25 % de sus píxeles bajo un volumen). El módulo `volumes.js` no lo hace cumplir [Repo, cabecera de `src/volumes.js` y README de S4b línea 83]; nada falla al compilar ni al correr. Lo que pasa con un pilar de 3 H en suelo caminable es visual: tapa el suelo que tiene detrás (cuenta mía, aproximada: 3 H ÷ tan 25° ≈ 6 H de suelo detrás) y el héroe puede quedar oculto. En el juego final la oclusión del héroe es de Unity (README), así que el criterio es de legibilidad del visor y lo puede relajar [U].
2. Cierto que la cámara no gira durante el juego (Cam 6: picado 25°, FOV 30°, el zoom sigue al héroe); el giro (yaw 0 / 90 / 180 / 270) lo elige `orient` una vez por escena. Por eso la zona tapada detrás de cada pilar es fija y se puede diseñar: es justo lo que hace la franja.
3. Billboards: sí, miran siempre a la cámara y se probaron con Forest. Volúmenes (S4b): se probaron en el ejemplo `dac_stage` (`src/modes.js` línea 75, 5 volúmenes), NO en Forest; en Forest los árboles bloqueados son «DATA FOR LATER (trees as volumes or billboards)» [Repo, README de `forest_plains/annotated`].
4. CORRECCIÓN a v204: la cifra «21 / 55 tiles perdidos» de [CC] con nave ancha se midió con los pilares a mitad de nave (disposición del RIP), no con los del par (≈ 2,2 tiles del muro). La ventaja de la franja (0 contra 21–55) NO está medida para esta sala; se mide en el delta del Paso 0b (pregunta 6). También era impreciso decir que la opción C (pilares como billboards) «rompe el tope de 30 %»: con ≈ 12 pilares probablemente no lo rompe (CC estimó ≈ 15 % con todo visible); lo que rompe es tu regla de que pilares y muros son geometría, y no resuelve la oclusión (una tarjeta alta también tapa).
5. Franja caminable con escenografía lateral = caminar solo por la alfombra (7 tiles de ancho, del parapeto al estrado); el suelo púrpura de los lados y los pilares se dibujan igual pero están bloqueados. Ejemplo anotado sobre la mitad SFC del par (imagen enviada al chat, no guardada en el Project). Ejemplo ya existente: en Forest solo se camina por el valle y lo de alrededor está bloqueado. A y B DEBERÍAN verse iguales en la toma dorada (misma pintura, mismos pilares); solo cambia dónde se mueve el héroe (a medir en el delta).
6. D-f explicado: fuente = de dónde sale el mapa de la sala. El rip del repo es otra versión de la sala (v204), así que el único mapa de la sala correcta es la mitad SFC del par; «MAPA 1» = dibujar a mano la rejilla (≈ 16 tiles de ancho, alfombra 7, 3 filas de pilares, estrado de dos niveles, parapeto de entrada) a partir de esa captura y convertirla al formato de roles que lee el visor. Sirve para la prueba de Capacidad; para Generación no hay mapa limpio de esta sala (◇ T09).
7. D-g: «sí, el clip» = el control de aceptación del águila es el clip (el par la corta). La otra mitad (cómo dibujarla en el visor: tarjeta al pie del muro, altura de anclaje en los billboards o dejarla fuera) espera la pregunta 4 del Paso 0b.

## 3. Documentos
- Pedido propuesto, NO pegado: `claude/stage_m3_trono_paso0b_delta_go.md` (pregunta 6 del Paso 0b).

## 4. Pendientes de [U]
- Pegar o no el delta; D-e (tras el delta); D-f (¿MAPA 1 a mano desde el par?); D-g(b) tras el 0b; torre del soñador y su clip; subida continua al estrado; 7 sugerencias del Ancla y cambio de Ancla propuesto; «guardar» (A013–A044); T02; Pages #82; M5; M6; M2d; pasada de cierre completa (la corro yo).

► A044 · R1.2 · La cifra «21–55 tiles perdidos» de la nave ancha salió con los pilares a mitad de nave (disposición del rip), no con los del par (a ≈ 2,2 tiles del muro), así que la ventaja de la franja no está medida para esta sala y se mide en el delta del Paso 0b; en la toma dorada A y B deberían verse iguales y solo cambia dónde se camina; el control del águila será el clip.
