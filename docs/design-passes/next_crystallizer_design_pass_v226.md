<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v226.md | created_at: 2026-11-11T07:59:42.083323Z -->

# Design pass v226 — reflexión sobre la sala del trono: qué aprendimos y por qué mejoró (2026-11-11, ~05:10)

Etiquetas: [U] usuario · [R] revisor (yo) · [Ref] medido en la referencia · [Repo] código del repo. VERIFICADO = medido o reproducido; HIPÓTESIS = mi lectura, sin medir.

## 1. Lo pedido
[U] 04:56: antes de seguir, revisar mi proceso, sacar lo aprendido en la sala del trono, explicar por qué el diseño mejoró mucho (en especial las herramientas de verticalidad) y crear una plantilla para no partir a ciegas en la siguiente escena. La plantilla queda como PROPUESTA (`claude/PLANTILLA_escena_dorada_modo3.md`); no cambia el Ancla ni la Brújula.

## 2. Qué cambió entre la degeneración D1 y #90 (VERIFICADO)
| Medida | Trono D1 (#84, 10 nov) | Mundo sin volúmenes (#87, 10 nov) | Trono cerrado (#89–#90, 11 nov) |
|---|---|---|---|
| Billboards sobre el cuadro | 81,4 % | 2,9 % | ≤ 8,84 % (tope 30 %) |
| Fondo vacío visible con el héroe sobre el estrado | — | 15,7 % (19,3 % en el trono) | ≤ 0,05 % en 16 posiciones |
| Terreno 3D visible bajo billboards y cintas | 0,4 % | — | el suelo ES terreno pintado |
| Caminata | losas a media sala, vacío del borde, terreno del bosque asomando | — | 45 fotogramas sin giros ni saltos; alfombra visible 86,6–93,5 % |
| Reglas del generador | `orient`, `planes`, `props` apagadas; `volumes: []` | encendidas, sin volúmenes | encendidas, 9 volúmenes (6 pilares de 5 H, 3 muros de 8 H) |
| Mapa de origen | ninguno | MAPA 1 (puerta descentrada 1 tile) | MAPA 1 v2, recorte simétrico (56 baldosas asimétricas → 0) |
Fuentes: v191, v195–v197 (D1), v211–v216 (C1–C2), v218, v221–v224.

## 3. Por qué mejoró
**Medido.** El salto no vino de pulir un fotograma sino de cambiar el objeto: de tarjetas ancladas a una vista a un mundo (mapa + reglas + datos) donde el suelo, los muros y los pilares son geometría con altura. Eso hizo tres cosas medibles: el fondo se cierra con geometría (15,7 % → ≤ 0,05 %), la escena aguanta que el héroe camine (la caminata que rechazó D1 pasa) y los billboards bajan a personas y atrezo (81 % → 8,84 %).
**Qué aporta la verticalidad en concreto (HIPÓTESIS [R], coherente con las capturas y los clips mirados a ojo, no medida):**
1. Con el picado de Cam 6 (25°), un suelo plano no da profundidad; los niveles (estrado, peldaños) y los volúmenes crean capas que se tapan entre sí y se desplazan a distinta velocidad al caminar. El clip de DQ2/DQ3 muestra ese paralaje (≈ 2,2 entre cercano y lejano, [Ref] a ojo) y un muro de fondo que entra solo al acercarse.
2. La altura permite que una regla cierre el fondo (muros como volúmenes) en vez de taparlo con una tarjeta; eso es lo que un generador sí puede repetir en otra escena.
3. La geometría es consistente al moverse; una tarjeta solo cuadra desde una posición. [U] lo vio el 10 nov 03:24 («al mover al personaje todo se rompe»).
**Costo medido de la verticalidad.** Lo alto tapa lo que importa: las 4 columnas de `planes` junto a la entrada tapaban > 25 % de 10–38 baldosas de alfombra (obligó a la excepción única de `planes.js`); las contrahuellas del estrado esconden 25–29 % a pasos de 0,5 (criterio llevado a 35 % con la causa declarada); el extremo de los muros laterales sale como prisma blanco; un muro de 4 H rompe la huella si no se fija `pre` en 0. Moraleja: cada altura nueva necesita un presupuesto de oclusión, no solo un valor.
**Lo que NO sabemos.** Si esto se sostiene en otra escena u otra fuente (solo hay un interior, con el mapa hecho a mano) ni cuánto del «se ve bien» viene de la altura y cuánto de la simetría corregida. El aspecto 2D-HD (T15) sigue sin existir: el «low poly» que notó [U] es real.

## 4. Mi proceso: lo que funcionó
- Pasos pequeños y de solo datos (C1 mundo, C2 volúmenes, C3 vestido, dos deltas), cada uno con hashes idénticos a `main` (22 estados `m2` y 28 ejemplos): cuando algo se rompía se sabía en qué commit.
- Paso 0 de solo lectura con lista de PARADAS: encontró dos contradicciones antes de escribir código (el rip no era la sala; el emblema no cabía en el mecanismo).
- Mis propias sondas independientes (simetría, línea de visión, caminata, mutantes): encontraron lo que CC no miraba (borde de la puerta como abismo, criterio con 1 punto de margen, prisma blanco).
- Probar en una copia antes de escribir el pedido: lo que llegó a CC probado (delta2b) pasó a la primera.
- Las decisiones de [U] numeradas (D-a…D-l) y cerradas antes del commit.

## 5. Mi proceso: lo que falló (para no repetir)
| # | Qué pasó | Regla que sale |
|---|---|---|
| 1 | Validé MAPA 1 contra el PNG derivado, no contra el original del SFC; la puerta estaba 1 tile descentrada (A061). | Abrir primero el ORIGINAL y medir el centro de la puerta y de la alfombra. |
| 2 | Cuatro hipótesis mías dichas con seguridad fallaron al probarlas: parapeto como 2 volúmenes bajos, conservar el pasadizo sin rellano, «suelo plano + cinta de puerta», muros laterales `d: 22` (A060–A064). | Ninguna hipótesis de arreglo va a un pedido sin prueba en una copia. |
| 3 | Fijé el umbral de oclusión (25 %) antes de medir una caminata; acabó en 30 y luego 35 % con causa (A057, A062, A063). | Un umbral se calibra con una caminata en prototipo y toda relajación se declara con su causa. |
| 4 | Veredicto de un solo fotograma (v191) y pedido con «NO lo implementes» y reglas apagadas: nació D1. | Sin caminata no hay veredicto; lo que el mecanismo no da es PARADA, no «hueco». |
| 5 | Dejé A058–A068 sin guardar durante horas; al compactarse la conversación se perdió el texto de A065. | «guardar» cada 20–30 intercambios (lo dice el propio documento). |
| 6 | Añadí una línea de atribución a un borrador de PR sin avisarte. | Todo texto que agrego a un entregable se declara al entregarlo. |
| 7 | El Estado vigente quedó desfasado desde A057 (decía «siguiente: Commit 3»). | Un chat nuevo parte de un estado que miente: guardar antes de cerrar un hito. |

## 6. Resultado
Plantilla propuesta: `claude/PLANTILLA_escena_dorada_modo3.md` (ficha de arranque, secuencia, herramientas de verticalidad con sus costos, criterios, alarmas, esqueleto del pedido a CC, decisiones a pedir a [U], callejones sin salida). Pendiente de [U]: aprobarla, editarla o descartarla; hasta entonces es propuesta [R].

► A070 · R1 · La mejora del trono vino de sustituir tarjetas por un mundo con geometría vertical sobre un mapa de origen con las reglas encendidas (medido: billboards 81 → 8,84 %, fondo vacío 15,7 → ≤ 0,05 %, caminata sin saltos), a cambio de un presupuesto de oclusión (25 → 35 % declarado); queda como plantilla propuesta, y la parte «por qué la altura ayuda» es hipótesis.
