<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v264.md | created_at: 2026-11-12T15:41:59.507376Z -->

# Design pass v264 — el dragón: base azul + estatua roja; desenfoque del fondo y FOV (hipótesis de [U]); cómo seguir (2026-11-12, ~13:00)

Etiquetas: [U] usuario · [R] revisor (yo) · [CC] informe de CC · [Repo] docs en el repo (rama `docs/najimi-floor2-ref`, PR #92).

## 1. Qué se pidió
[U] (12:39): «¿cómo procedemos?». Corrige: el dragón no es todo azul (entonces sería una pared y el jugador no podría pasar): la BASE es azul y divide el paso en 2 escaleras; el dragón encima es rojo, para obstruir la vista. «No es importante, no necesitamos todos los trucos para llegar al final.» Y pregunta si vi cómo cambia la percepción del fondo y de la 2.ª escalera entre mis tomas y las suyas: en las suyas (héroe al fondo, en el eje Z) la escalera del fondo es clara aunque obstruida; en la mía (héroe más al frente) el arco es nítido y el fondo difuso. Añade: el FOV es más estrecho, hace que el fondo parezca más lejos de lo que está, y el desenfoque es muy sutil.

## 2. Corrección de v263
La base escalonada del dragón es azul (B) y reparte el paso en dos escaleras (T); la estatua encima es overlay rojo (R) con el pie en la base azul. Corrige el detalle de A119 («plinto sólido B» entero). Cuadra con el modelo de escena (rojo = overlay con el pie en azul) y con el criterio de A112. [U] lo da por no esencial: no se profundiza.

## 3. Desenfoque del fondo y FOV (observación de [U]; hipótesis, no verificada por [R])
VERIFICADO a ojo: en el fotograma de [U] de 1:38 la escalera con balaustrada detrás del dragón se lee con claridad y hay bruma verde en la parte alta; en mi 0202 los peldaños del norte (detrás del tótem derecho) se ven apagados y blandos, y lo cercano al héroe es nítido.
Por qué no basta para concluir (límites de [R]):
- Resolución: mis tomas del repo son de 694×391 (0202) y 555×312 (0204, 0206); las de [U] miden ≈ 1240–1300 px de ancho. Parte de lo «difuso» puede ser resolución y compresión.
- Prueba burda (energía de bordes, Laplaciano medio, por bandas de pantalla, a 640 px de ancho): la banda alta frente a la del héroe da 0,86 en 0202 y 0,62 / 0,79 / 0,78 en los tres fotogramas de [U]; con 0204 y 0206 la cifra es ruidosa (1,21 y 0,95). Ni confirma ni desmiente: depende del contenido de cada banda.
- Los objetos no son los mismos: en 0202 son los peldaños norte de G1; en el fotograma de [U] es la escalera de la sala del oeste detrás del dragón.
- FOV: no se puede medir con estos fotogramas (no hay geometría de referencia); no se afirma nada.
Hipótesis de [U] (plausible; el HD-2D suele describirse con desenfoque tipo tilt-shift y FOV estrecho, según tengo entendido): el foco sigue la profundidad del héroe y lo lejano se difumina; más bruma de color y FOV estrecho hacen que el fondo parezca más lejano. Qué la resolvería: 2–3 fotogramas a resolución de origen del MISMO objeto de fondo con el héroe lejos y cerca, y a igual zoom.
Encaje: es aspecto (cámara y posproceso), no reglas de zonas; el Norte dice «composición, no aspecto» y Cam 6 se mantiene. Se anota como tangente para el pulido.

## 4. Cómo seguir (propuesta de [R], atajando por el pedido de [U] de no usar todos los trucos)
1. Tomo A120 como aceptado (mapa viejo como entrada, minimapa 4F solo como oráculo del piso 2) salvo que [U] diga lo contrario; no está confirmado explícitamente.
2. Leer el terreno caminable del piso 2 completo en el mapa viejo (G / B / T), con el minimapa 4F como oráculo, en UNA hoja que [U] corrige; contar los pasos entre pilastras. Supuesto a confirmar: el gris liso grueso es muro (B) y el verde oliva es suelo (G). Falta saber cuál es el «pasillo único» del mapa viejo.
3. De ahí, reglas en texto (sin código), congelar reglas y criterios, y recién entonces el piso 3 ciego.
4. Lo estético (estatuas, foco, bruma, FOV) queda para después del núcleo.

► A121 · R1.3 · corrección de [U]: la base del dragón es azul y divide el paso en dos escaleras; el dragón encima es rojo (overlay para obstruir la vista); corrige el detalle de A119 (no todo el conjunto es azul)
◇ T21 · percepción de profundidad del remake (foco que sigue al héroe, bruma al fondo, FOV estrecho): hipótesis de [U], sin verificar (mis tomas son de menor resolución y la prueba burda no concluye); pulido para después, Cam 6 se mantiene
