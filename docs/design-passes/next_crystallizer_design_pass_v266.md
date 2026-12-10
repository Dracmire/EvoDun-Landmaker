<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v266.md | created_at: 2026-11-12T16:16:17.344117Z -->

# Design pass v266 — «procede»: reglas v0 de plano y prompt 4a para CC (2026-11-12, ~13:40)

Etiquetas: [U] usuario · [R] revisor (yo) · [CC] informe de CC · [Repo] docs en el repo (rama `docs/najimi-floor2-ref`, PR #92).

## 1. Qué se pidió
[U] (13:13): «procede» sobre el orden de v265: (a) reglas v0 reescritas en términos de plano; (b) prompt a CC para correrlas SIN ajuste por escena en los 8 puntos del piso 2 y devolver pares toma | render; (c) congelar reglas y criterios; (d) piso 3 ciego. Sigue el piso 2 como piso de desarrollo, solo para medir la brecha.

## 2. Reglas v0 (de [R]; hipótesis a probar, una sola para todo el piso, solo leen el plano)
- Z1 zonas = componentes conexas del suelo caminable.
- Z2 paso = tramo de ancho ≤ 2 tiles y largo ≤ 4 tiles que une dos zonas de ancho mínimo ≥ 4 tiles (hueco en una banda de muro).
- Z3 escalera de 5 peldaños en cada paso, del ancho del paso, que sube hacia la meta; la zona de destino queda un nivel más alta.
- Z4 azul = todo lo no caminable, como hoy (relieve de fondo, R1–R3, H, sombras, `planes` y ventanas sin tocar).
- R1 rojo solo en los pasos: dos pilares a los lados de la boca (zona alta) y un parapeto bajo en cada flanco de la escalera; pie en tile no caminable; placeholders (pilar 4 H × 1 H, parapeto 0,6 H; cifras arbitrarias).
- R2 rojo por profundidad, sin `always`; fuera de la distancia mínima X/Z al héroe y de la franja héroe–boca; tope 40 %.
- R3 ninguna pieza con base solo sobre suelo caminable.
- Prueba P: las mismas salidas con la utilería ignorada (el 8-bit solo trae el plano).
Origen de cada parte (A113–A121): escalera en el paso de 1 tile entre pilastras (A113, A114, sin verificar fuera de e202); tótems = pilastras con pie en muro (A112, A113); baranda = rojo sobre verde con pie en el costado (A116, A121); sube hacia la meta (V2, e202). Los umbrales de Z2 salen de la lectura del paso de e202 (≈ 1 tile de ancho; banda de muro de 1,5–4 tiles) y son una suposición: la corrida los mide en todo el piso.
Se retiran de CC: borde real por tramos, pilares de marco (s, h, w), viga y billboards `always` (hojas rechazadas por [U] a las 10:04).
No incluido a propósito (variables siguientes si v0 las pide): ensanchar el paso ≈ 3× (T17), terrazas de altura variable, doble escalera, utilería.

## 3. Prompt de CC
`claude/stage_m6_paso4a_go.md` (copia entregada a [U] para pegar; CC no lee el Project). Una sola pasada; 8 escenas; hojas `p4a_<id>.png` de 3 paneles (toma del remake sin capas | render | zonas deducidas); prueba P; criterios medidos definidos antes de correr; diferencias de terreno esperadas declaradas por [R] antes de ver los resultados (ensanche del paso, plataformas con terrazas, pasillo único → dos escaleras; en e202 las dos escaleras al oeste con la base del dragón); CC no escribe «se parece», lo juzga [U].
Cambia solo la colocación de e202 (héroe en la sala norte, eje del paso, 2–3 tiles al norte de la boca, yaw 0, lectura de [R] en v261, sin verificar); las otras 7 escenas quedan como en el 3g.
Pide además la lista de TODOS los pasos del piso 2 (coordenadas, ancho, largo): contesta de forma medida el «contar los pasos» que [R] tenía pendiente.
D1: [U] no ha decidido si el rojo cuenta; CC informa ambos valores.

## 4. Riesgos y qué NO prueba
- Los umbrales de Z2 y las cifras de R1 son suposiciones de [R]; una brecha puede ser de umbral y no de idea.
- Los 8 puntos del piso 2 ya se vieron (piso de desarrollo): no es la prueba ciega.
- Si Z2 detecta muchos pasos falsos (pasillos anchos de 2 tiles, p. ej.), se verá en la lista y en las hojas.
- Si la escalera o el rojo exigen tocar `src/`, CC para.

## 5. Pendiente
- [U]: pegar el prompt en CC (o corregirlo antes) y decidir D1 cuando pueda.
- [R]: leer las hojas p4a cuando lleguen, sin escribir «se parece»; clasificar diferencias contra lo declarado; proponer ajustes de regla genéricos.
- Sin tocar: Ancla (v1 con 7 sugerencias abiertas; criterio de terminado, `sg_q81gnb2rwr`).

► A125 · R1.3 · [U] aprueba el orden de v265 (reglas de plano v0 → pares toma | render sin ajuste por escena en el piso 2 → congelar → piso 3 ciego); el piso 2 queda solo para medir la brecha; el prompt del paso 4a está listo
► A126 · R1.3 · reglas v0 de plano: zonas = componentes del suelo; paso = tramo de ≤ 2 × ≤ 4 tiles entre zonas anchas → escalera de 5 peldaños hacia la meta; rojo solo en los pasos (dos pilares y parapeto, pie en no caminable, por profundidad, sin `always`); prueba P: mismas salidas sin utilería; umbrales y cifras son suposiciones de [R]
