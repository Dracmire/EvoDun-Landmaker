<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v260.md | created_at: 2026-11-12T14:11:40.764423Z -->

# Design pass v260 — el modelo de escena pasa a Metodología; el criterio del Ancla va como sugerencia; el rojo tiene un pie en azul (2026-11-12, ~11:25)

Etiquetas: [U] usuario · [R] revisor (yo).

## 1. Qué dijo [U] (11:09)
1. «El criterio de terminado está bien, pero el alcance no tiene que ver con el Ancla»: se puede anotar, pero «de otra forma, en Metodología», no como parte del Ancla.
2. Sobre el rojo: mi lectura es correcta (la lectura que define las reglas se hace en el piso de desarrollo; en el ciego las reglas definen el rojo solo desde el mapa viejo). Añade: estos rojos tienen básicamente un pie en azul o están completamente en azul, así que el héroe no puede atravesarlos, porque no puede entrar en azul.

## 2. Qué hizo [R] en el documento de estado (rev 142 → 144)
- Sección nueva «Metodología del modo 3: modelo de escena» (antes del Registro): dos áreas reales (verde, azul), el rojo como overlay, orden de trabajo (topología, lectura, deducir verde o azul detrás, definir el overlay), condiciones del rojo (incluida la del pie en azul), dónde se hace la lectura y qué falló antes (3g). Es contenido nuevo (edición directa).
- Sugerencia sg_q81gnb2rwr en la celda «Criterio de terminado» del Ancla: un párrafo nuevo con la prueba de Generación ciega, la caminata sin saltos y billboards ≤ 30 % contando el rojo. Es una propuesta: no cambia nada hasta que [U] la acepte. La celda «Versión» no se tocó; el resto del Ancla no cambia. Aviso: la v1 completa del Ancla sigue como sugerencias sin aceptar (la celda del criterio muestra todavía el texto de plantilla como base), así que conviene aceptar primero la tarjeta de la v1 de ese criterio.
- Pregunta abierta «Adenda propuesta al Ancla» reescrita: ahora solo habla del criterio; el modelo de escena remite a Metodología. El Alcance no se propone para el Ancla.
- Sin tocar: Registro, Estado vigente, Tangentes y Bitácora (las marcas A109–A112 quedan para el próximo «guardar»).

## 3. Consecuencia para el método (lectura de [R])
La condición «un pie en azul» da una comprobación medible y barata: ninguna pieza roja puede tener la base solo sobre verde. Con eso el rojo no puede bloquear el tránsito por construcción; la oclusión visual del héroe sigue siendo diseño de niveles (T19, A102). También explica los fallos del 3g: había pilares con base en pleno verde.

► A111 · R1.3 · [U]: el modelo de escena (verde / azul / overlay rojo) es metodología y no Ancla; el Ancla solo cambia en el criterio de terminado (prueba de Generación ciega, caminata y billboards ≤ 30 % contando el rojo), propuesto como sugerencia
► A112 · R1.3 · [U]: cada parche rojo tiene un pie en azul o está entero en azul, así que el héroe nunca lo atraviesa (no puede entrar en azul); comprobación: ninguna pieza roja con la base solo sobre verde
