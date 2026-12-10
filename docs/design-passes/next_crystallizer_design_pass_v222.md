<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v222.md | created_at: 2026-11-11T05:37:01.013746Z -->

# Design pass v222 — [U]: «la caminata de la puerta al rey, fotograma por fotograma, no concilia; se ve bien pero más bien low poly que 2D-HD: ¿faltan pixel art y efectos?» (2026-11-11, ~02:55)

Etiquetas: [U] usuario · [R] revisor (yo) · [CC] informe de CC · [Ref] imagen de referencia · [Repo] código del repo.

## 1. Qué dijo [U] (02:31)
(1) El problema es que si se generan las tomas de la sala del rey como la caminata de la puerta al rey, fotograma por fotograma, no se puede conciliar la escena. (2) En defensa, se ve bien; pero se ve más bien una sala low poly de trono que un 2D-HD; supone que le faltan pixel art y efectos. (3) Está entregando a CC `stage_m3_trono_c3_delta2_go.md`. Pide reflexión y análisis.

## 2. Caminata (prototipo del recorte a 12 filas; héroe (17, 23) → (17, 7), pasos de 0,5; 33 fotogramas; nada en el repo)
- La cámara no gira, ningún salto entre fotogramas (diferencia media 11–25 / 255, nunca > 2 × la media), alfombra visible 86,7–93,5 % (HOY, con la losa: 78–79 % en los primeros fotogramas).
- Defecto 1: con el héroe en y = 21–23 el 25–35 % inferior del cuadro es una cara verde oscura y luego color de vacío: la caminata empieza «desde un abismo»; el recorte de delta2 quitó también la puerta.
- Defecto 2: el criterio 30 % de delta2 solo se probaba en enteros; a y = 22,5 y 21,5 salen 20 y 14 tiles > 25 % (peor 29 %), en las filas y 4–5 (contrahuellas de los escalones del estrado), no en el sur: margen de 1 punto.
- Prueba de hipótesis (descartada): conservar el pasadizo sin el rellano ancho. El parapeto de 0,84 H sigue en y 28–29 (la regla FRENTE de `planes` solo baja las primeras filas) y tapa 15–50 tiles: falla.
- Prueba que sí funciona (opción A): 4 filas de suelo plano bloqueado al sur (sin fila `W`) + cinta de alfombra de puerta; 0 tiles > 25 % a y = 23, 22, 21, 18; la cinta del prototipo es la vieja, descentrada; en la orden va centrada (x 15–18).
- Adenda a CC: `stage_m3_trono_c3_delta2b_go.md` (prueba de caminata, 35 %, borde de la puerta).

## 3. «Low poly» vs 2D-HD (a ojo, un solo fotograma del remake: `remake_vs_viewer.png`)
- La geometría del 2D-HD también es de cajas simples; lo que le da el aspecto es: (a) texturas de pixel art con filtrado de vecino más cercano (suelo morado de baldosas, ladrillo, alfombra con medallones y ribete); (b) sprites de pixel art (héroe, rey, canciller, candelabros con llama, estandartes con emblema, armaduras, macetas); (c) post-proceso y luz (desenfoque de inclinación arriba y abajo, brillo en las velas, viñeta, gradación cálida, sombras). El visor tiene color plano sin textura, contornos negros, cápsulas y esferas de relleno con etiquetas de depuración («lamp 1.2 H») y ningún efecto.
- Composición que a ojo difiere (la hoja del punto 7 de delta2 lo debe medir; no lo asevero): candelabros en 3 pares al borde exterior de la alfombra (el visor: 4–5 pares sobre la alfombra, flanqueando al héroe); alfombra del estrado más estrecha con borde de piedra y corredores de alfombra laterales; estandartes colgados de las columnas (el visor: postes finos); columnas cilíndricas (el visor: losas); banco/ledge de piedra a los lados abajo.
- El Norte (del usuario) dice «composición, no aspecto»: el visor no tenía por qué tener textura ni efectos; lo que ha cambiado es la expectativa del usuario al verlo. Añadir un «look» al visor es un cambio de rumbo: requiere su aprobación y una versión del Ancla; lo dejo como ◇ T15, sin seguirlo.

## 4. Pendientes de [U]
Decidir T15 (¿el aspecto 2D-HD se prueba en el visor, en Unity (URP: sprites de pixel art con filtro Point, Volume con DOF, Bloom, Viñeta, Gradación de color, luces puntuales) o después de aceptar la composición?); pegar la adenda a CC; resto igual que v221 §6.

► A063 · R1.2 · La caminata de la puerta al rey (33 fotogramas, prototipo) no tiene saltos ni giros, pero muestra el borde de la puerta como un abismo y que el 30 % de delta2 tiene 1 punto de margen (contrahuellas de los escalones, 25–29 %); adenda con prueba de caminata, 35 % y suelo plano + cinta de puerta centrada; el «low poly» viene de que el visor no tiene texturas de pixel art, sprites ni efectos (el Norte dice «composición, no aspecto»).
◇ T15 · Capa de «look» 2D-HD (texturas pixel art por zona desde el tile viejo, sprites, tilt-shift, brillo, viñeta, luz de velas): decidir dónde se prueba (visor / Unity URP) y si cambia el Ancla.
