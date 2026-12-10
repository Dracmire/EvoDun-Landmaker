<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v258.md | created_at: 2026-11-12T13:25:21.156620Z -->

# Design pass v258 — «commit» de la corrección de rumbo; la prueba ciega se reestructura (2026-11-12, ~11:10)

Etiquetas: [U] usuario · [R] revisor (yo) · [CC] informe de CC · [Repo] código o docs en el repo.

## 1. Qué pidió [U] (10:16)
«Antes, decide si seguimos con la prueba ciega, y por favor anota esta corrección como commit.»

## 2. Decisión de [R]: seguimos con la prueba ciega, reestructurada (A108)
- Por qué seguir: es la única prueba de Generación del Ancla; sin ella «se parece» no prueba nada (A106).
- Por qué reestructurar: desde el 3a CC recibe las tomas del piso 2 y en el 3g se midieron s, h, w en ellas; ese piso ya no puede juzgar.
- Nuevo reparto:
  1. El piso 2 de la Torre de Najimi pasa a ser el piso de DESARROLLO, declarado no ciego. Ahí se construyen y calibran zonas, tránsito y bordes.
  2. La prueba ciega se hace en OTRO piso. Recomendación de [R]: el piso 3, pieza «arriba a la derecha» del hack (29 × 55 tiles según la hoja, v235), cuyas tomas del remake están en 2:16–2:59 del video. NO VERIFICADO: que esa pieza sea el tercer piso (lectura de [R], [U] no la confirmó) ni que coincida con el remake (en el piso 2 coincidía por forma, A081, pero el remake tiene escaleras y plataformas que el hack plano no insinúa).
  3. [U] guarda las tomas del remake de ese piso; ni CC ni [R] las abren hasta que las reglas y los criterios estén congelados.
  4. Criterios de aceptación definidos ANTES: zonas G / B / T, tránsito, D1 contando el rojo, distancia mínima y corredor libre del héroe, y el juicio de composición de [U].
  5. Los parámetros s, h, w medidos en el piso 2 en el 3g se retiran.

## 3. «Commit» hecho en el documento de estado (rev 138 → 142)
- Registro: filas A069–A108 (39). A069 y A071 no tienen texto recuperable (ni en las notas v225–v257, ni en el Registro, ni en el Project): se registran como hueco reservado, sin inventar contenido.
- Tangentes: T16–T19. Estado vigente reescrito (último avance A108, última tangente T19, «S3 · 2026-11-12»). Preguntas abiertas: siguiente paso reescrito, 6 pendientes nuevos y marcado el de «M6 o T15» (resuelto por A072–A073). Bitácora: fila S3 con la deriva reconocida.
- Estados asignados a cada fila según quién lo decidió o midió (decide [U], informe de CC no reproducido, lectura de [R] a ojo, verificado por [R]); A095 queda «descartado» (invertido por A105 y A107), A104 «descartado» (3g rechazado) y A097 / A100 como superadas por A098 / A102.
- El Ancla NO se tocó.

## 4. Propuesta de Ancla (SIN aplicar; requiere aprobación de [U])
Adenda a la v2 ya propuesta (juez Forest más interiores; caminata y presupuesto ≤ 30 % en el criterio; Cam 6 se queda):
- Modelo de escena (alcance): verde = espacio transitable continuo con niveles y tránsito; azul = fondo o zona no transitable presentada como elevación; el rojo es decorativo obstructivo, sin sustancia, anclado a bordes de zonas inalcanzables y en primer plano por profundidad; D1 cuenta el rojo.
- Prueba de Generación (criterio): ciega, sobre un piso o mapa no usado para desarrollar las reglas; las tomas del remake de ese piso se reservan hasta congelar reglas y criterios.

## 5. Pendiente de [U]
Confirmar que D1 cuenta el rojo; confirmar o cambiar el piso de la prueba ciega; aprobar, editar o descartar la adenda al Ancla.

► A108 · R1.3 · Prueba ciega reestructurada: el piso 2 de Najimi pasa a ser el piso de desarrollo (no ciego) y la prueba ciega va en otro piso (recomendado: el 3), con tomas reservadas por [U] y criterios congelados de antemano; los parámetros s, h, w del 3g se retiran
