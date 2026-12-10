<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v262.md | created_at: 2026-11-12T15:14:26.982943Z -->

# Design pass v262 — [U] verifica la lectura de e202: dragón = pared maciza, escaleras laterales con baranda, el remake no es fiel al mapa viejo (2026-11-12, ~12:30)

Etiquetas: [U] usuario · [R] revisor (yo) · [CC] informe de CC · [Repo] docs en el repo (rama `docs/najimi-floor2-ref`, PR #92).

## 1. Qué se pidió
[U] (12:08): está de acuerdo con el orden de trabajo (piso 2 = reglas, piso 3 = ciego) y propone empezar por el terreno caminable, leído del mapa («el mapa te da la razón mayormente»). Envía 4 imágenes: el minimapa de «Dreamer's Tower - 4F», un recorte del minimapa con el paso entre pilastras y dos recortes de mi hoja `topo_e202.png` (la zona que rotulé «terraza estatua (B?)»). Piso 2 = piso de DESARROLLO (no ciego): el minimapa 4F es el mismo plano que los minimapas circulares de las tomas 0143 / 0156 / 0202 (verificado a ojo: mismas salas, mismas 4 columnas en la sala del sureste), no es el piso 3.

## 2. Lo que dice [U] (hechos suyos, leídos del mapa; [R] no los verificó todos)
- G1 es la zona principal del medio del mapa; G0 es la zona de abajo; la escalera conecta las dos. Los pilares rojos del medio (tótems) y de abajo (bloques) de la toma 202 son rojo (overlay).
- El piso de arriba (G1) queda con 2 pasillos laterales que el remake interpreta como una plataforma superior con escaleras que bajan; en el mapa original es un solo pasillo.
- El remake no es fiel al mapa viejo: usa las zonas relativas, genera terrazas a distintas alturas y convierte pasillos únicos en dobles. No es un error.
- El dragón es macizo y sólido: pared propia con una estatua encima (azul, no se pisa).
- Los pasillos dobles son escaleras con baranda: tránsito verde opacado por una obstrucción roja.

## 3. Qué verificó [R] en la toma 0202 (ampliando la imagen; VERIFICADO a ojo)
- A la izquierda hay una escalera de ~7 peldaños con braseros encendidos sobre los peldaños y un parapeto diagonal en su flanco derecho; arriba, sobre una base de piedra escalonada, una estatua alada (el dragón). Es decir, mi «terraza estatua (B?)» de v261 eran DOS cosas: la pared del dragón (B) y, debajo, una escalera lateral.
- Detrás del tótem derecho, al norte del descanso, se ven otros peldaños con balaustrada. NO verificado que sea la segunda escalera lateral (queda tapada por el tótem y por el minimapa).
- NO verificado: cuál es el «pasillo único» del mapa viejo y si cada escalera lateral sale a la «sala de al lado».

## 4. Cambios en mi lectura (v261 → v262)
- Hoja nueva `scratchpad/f2ref/topo_e202_v2.png` (entregada a [U]): dragón = B; escalera lateral izquierda = T con baranda roja encima; G1 sin cambios (plataforma alta); tótems y bloques = R. Geometría a ojo, hipótesis.
- Mi G1 no necesitaba recortarse: su punta izquierda termina justo en el parapeto, que ahora es la baranda roja de la escalera lateral.
- La candidata de A114 (paso de 1 tile entre pilastras = escalera) NO queda confirmada por esto: [U] confirma la lectura de 202, no que la regla valga en los demás pasos.

## 5. Consecuencias para las reglas
1. Una baranda de escalera es overlay rojo sobre un tránsito verde: lo caminable (T) sigue ahí, el rojo solo lo oculta en parte. Cumple A112 (pie en azul) si la baranda está en el costado de la escalera; la comprobación de A112 se aplica al pie de cada pieza roja, no a toda la zona.
2. El remake no sirve como patrón de geometría: ni la altura de las terrazas ni el número de escaleras salen del mapa viejo. Lo que debe producir la regla es la composición (qué zonas hay, cuál se conecta con cuál, dónde hay obstrucción), que es el Norte.
3. Orden de trabajo acordado: primero el terreno caminable (G / B / T) leído del mapa; después el rojo, que se define encima.

## 6. Pendiente
- [U]: ver `topo_e202_v2.png` y corregir lo que esté mal (la escalera lateral izquierda y el bloque del dragón).
- [R]: leer el terreno caminable del piso 2 completo (mapa viejo frente al minimapa 4F), contar los pasos entre pilastras y ver si cada uno tiene escalera en el remake (0145 y 0147 muestran escaleras). Solo lectura y dibujo a ojo, sin código y sin CC.
- Sigue pendiente de v261: dónde está la segunda escalera lateral y cuál es el pasillo único del mapa viejo.

► A115 · R1.3 · [U] confirma la lectura de e202 en el mapa: G1 = zona principal alta, G0 = zona de abajo, la escalera las conecta; tótems del medio y bloques de abajo = rojo (overlay); el piso 2 es de desarrollo y el minimapa 4F coincide con los de las tomas (no es el piso 3)
► A116 · R1.3 · el dragón es una pared maciza con estatua encima (B) y los pasillos laterales son escaleras con baranda = tránsito verde con overlay rojo encima; mi «terraza estatua (B?)» eran esas dos cosas (en 0202 se ve la escalera con braseros bajo la estatua)
► A117 · R1.3 · el remake no es fiel al mapa viejo: conserva las zonas relativas pero genera terrazas a distintas alturas (G1 como plataforma) y convierte un pasillo único en dos escaleras laterales; no es un error, y la regla debe producir composición y zonas, no copiar la geometría del remake
