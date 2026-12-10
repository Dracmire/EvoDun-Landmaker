<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v259.md | created_at: 2026-11-12T13:53:41.447180Z -->

# Design pass v259 — respuesta de [U] a las tres confirmaciones de v258: el rojo no es clase, piso 3 confirmado, Ancla por explicar (2026-11-12, ~11:00)

Etiquetas: [U] usuario · [R] revisor (yo).

## 1. Qué dijo [U] (10:51)
1. D1 / rojo: [U] no entendió la pregunta. El rojo no existe como clase del mapa: es un overlay. Se genera el mapa con los otros colores (verde, azul) y después se superpone el rojo para obstruir a propósito; algunas obstrucciones son solo decorativas (fake height). El proceso, en términos simples: «hacer la lectura», definir el rojo, deducir si detrás del rojo es azul o verde (caminable o no, casi siempre obvio) y con eso definir el área del rojo como overlay.
   - Sobre los puntos «b», «c» y «d» de su mensaje: «b» «no entiendo tu regla para todo el piso», «c» «esto sí puede ser», «d» «???? contexto». [R] no tiene a la vista la lista con letras a la que responden (se perdió con el contexto): se pide a [U] que indique de qué frases habla.
2. Piso de la prueba ciega: «sí, cambiemos de piso a 3».
3. Adenda al Ancla: «explica mejor, elabora».

## 2. Lectura de [R]
- El mapa base es completo y válido con el rojo apagado (solo verde y azul, más tránsito); el rojo se define después, por lectura, y el interior de cada parche se deduce como verde o azul.
- D1: sin otra indicación, el rojo cuenta para el tope de billboards (lo dijo [U] a las 10:04, A105). Se deja de preguntar.
- Pregunta abierta para [U]: en el piso ciego las tomas del remake están reservadas; ¿quién «lee» el rojo allí? Lectura de [R]: la lectura que define las reglas se hace en el piso de desarrollo (piso 2, con sus tomas) y en el piso ciego las reglas deben definir el rojo solo desde el mapa viejo; el parecido se juzga al final con las tomas reservadas. Por confirmar.
- Piso 3: queda por confirmar que la pieza «arriba a la derecha» del hack (29 × 55 tiles) es el piso 3 del remake (lectura de [R] de v235). Las tomas 2:16–2:59 del video no se abren hasta congelar reglas y criterios.

## 3. Explicación de la adenda al Ancla (entregada en el chat)
Cambios propuestos, SIN aplicar, en tres celdas de la tabla del Ancla: Alcance (dentro): modelo de escena verde / azul / overlay rojo y fuentes (interiores aceptados, Cam 6 se queda); Criterio de terminado: prueba de Generación ciega, prueba de caminata y tope de billboards ≤ 30 % contando el rojo; Versión: v2 propuesta. Se dejarían como sugerencias en el documento cuando [U] diga «aplica».

► A109 · R1.3 · [U]: el rojo no es una clase del mapa sino un overlay que se define después de resolver verde y azul: se hace la lectura, se define el rojo y se deduce si detrás hay verde o azul (suele ser obvio)
► A110 · R1.3 · [U] confirma el piso 3 para la prueba ciega (la correspondencia de la pieza del hack con ese piso sigue por confirmar)
