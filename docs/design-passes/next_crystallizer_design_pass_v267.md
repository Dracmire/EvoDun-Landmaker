<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v267.md | created_at: 2026-11-12T17:33:26.332521Z -->

# Design pass v267 — informe de CC del paso 4a: la regla de plano halla el paso de e202 con largo 5; errores de [R] en el prompt; prompt 4b (2026-11-12, ~14:50)

Etiquetas: [U] usuario · [R] revisor (yo) · [CC] informe de CC · [Repo] docs en el repo (rama `docs/najimi-floor2-ref`, PR #92).

## 1. Qué llegó
[U] (14:30) pegó el informe de [CC] del paso 4a (sin comentario). Las hojas `p4a.zip` ([CC] las envió a [U] con SendUserFile) NO están en esta conversación: [R] no las vio; este análisis es sobre el informe.

## 2. Qué dice [CC] (su informe, no verificado por [R] salvo lo marcado)
- Z1–Z4 sin tocar `src/`; copia `/tmp/m6n/wtC` en `e882c5c`. PARÓ en R2: el visor no tiene distancia mínima X/Z al héroe; el rojo (R1–R3), los criterios (5) y (6) y la prueba P quedaron sin ejecutar (P «por construcción»).
- Plano = máscara de suelo (606 tiles, una sola componente); zonas anchas = apertura con cuadrado 4×4 → 9 zonas (tamaños 52, 20, 20, 40, 40, 70, 164, 49, 49).
- Pasos que cumplen ancho ≤ 2 y largo ≤ 4: 5 [(10–11, 18–19), 1↔2], 6 [(10–11, 24–25), 1↔3], 13 [(24, 15–16), 4↔6], 14 [(24, 27–28), 5↔6]; sin cumplir: 11 [(20, 21–23), ancho 3], 15 [(28–32, 31), largo 5; es el 7↔6 de e202], 24 [(42–47, 11–14)], 25 [(42–46, 22–23), largo 5].
- Niveles: zona 2 → 0, zona 1 → 1, zona 3 → 2; zonas 4 y 5 → 0, zona 6 → 1; el resto 0. El paso de largo 2 da 4 peldaños de visor, no 5.
- Solo p214 conserva el hash base; billboards 0,5–5,4 % sin rojo; ninguna escena tiene el paso de e202, así que el héroe de e202 no se movió (zona 5, yaw 0).

## 3. Lo que verificó [R]
VERIFICADO: sobre el mapa viejo (683 × 933, 16 px por tile) las cajas de los pasos de [CC] caen donde dice (`scratchpad/f2ref/cc4a_pasos_sobre_mapa.png`):
- El paso 15 es exactamente el hueco de ≈ 1 tile entre las dos pilastras del salón sur (x 496–512, y 448–528): el paso de e202. Mide 1 × 5 tiles.
- El paso 14 es la abertura de ≈ 1,5 tiles entre el tramo de pilastras de arriba y el muro de abajo, en el borde oeste de la sala norte (G1).
- El 11 es la boca de 3 tiles del corredor central en la sala media; el 24 y el 25 son las bocas del salón sur hacia las salas de abajo.
A ojo, sin verificar contra una toma: la zona 6 es G1; el paso 14 sería el lugar de las dos escaleras del dragón; y la regla orienta bien ambos pasos (G1 más alta que la sala del oeste y que el salón sur), como en el remake.
Lectura: el plano SÍ trae la información del paso; la regla de plano la encuentra (con el umbral corregido) y sin leer utilería, que es lo que pedía A124.

## 4. Errores de [R] en el prompt 4a (propios)
1. Z1 estaba mal formulada: el piso es una sola componente conexa; [CC] tuvo que reinterpretarla.
2. El límite de largo ≤ 4 contradecía mi propia medida en v261 (≈ 71 px = 4,4 tiles): dejé fuera el paso para el que escribí la regla.
3. R2 exigía una «distancia mínima al héroe que ya use el visor» sin comprobar que existiera. La condición de PARADA funcionó, pero debí buscarlo yo en el repo antes de escribir el prompt (lectura permitida).
4. El criterio (1) «hash sin rojo = base» chocaba con Z3 (el relieve cambia el hash).
Costó una corrida de ≈ 38 min con el rojo sin medir. Lección: antes de pegar un prompt, comprobar que cada condición, umbral y criterio existe y es coherente con las demás reglas.

## 5. v1 y prompt 4b (para pegar si [U] aprueba)
Cambios declarados (ajustes de [R] tras ver el 4a; el de largo es un ajuste a posteriori sobre e202: n = 1 caso, aunque coincide con la medida del plano):
- Z1 = definición de [CC]; Z2 ancho ≤ 2 y largo ≤ 5; Z3 sin imponer 5 peldaños (se informan); R2 con constante de prototipo `MIN_DIST_H = 2` (2 H en X y Z; suposición de [R], fuera de `src/`); criterio (1) corregido; e202 con el héroe en la zona norte sobre el eje del paso 15, 2–3 tiles al norte de su boca; prueba P ejecutada de verdad; verde medido con el buffer de selección en todas las escenas.
- R1–R3 sin cambio y ahora sí se ejecutan. Una sola pasada.
`claude/stage_m6_paso4b_go.md` (copia entregada a [U]).
Qué no prueba: sigue siendo el piso de desarrollo, no la prueba ciega; la composición la juzga [U]; las cifras del rojo y `MIN_DIST_H` son suposiciones.

## 6. Pendiente
- [U]: aprobar los dos ajustes (largo ≤ 5 y `MIN_DIST_H = 2`) y pegar el 4b; opcional: adjuntar `p4a.zip` o sus hojas de e202 y n143 si quiere mi lectura de ellas.
- D1 (¿el rojo cuenta?) sigue sin decidirse.
- Observación del informe: el checkout principal de [CC] (`/home/user/EvoDun-Landmaker`) está en `b6cba88`, rama `stage-poi-first` (PR #91), no en `main`; no afecta a la copia desechable.

► A127 · R1.3 · paso 4a: con los parámetros de v0 la regla de plano halla 4 pasos y ninguno es el de e202 (largo 5 > 4); [CC] paró en R2 (el visor no tiene distancia mínima al héroe) y el rojo no se ejecutó; verificado sobre el mapa viejo que el paso 15 de [CC] es el hueco entre las pilastras de e202 (1 × 5 tiles)
► A128 · R1.3 · errores de [R] en el prompt 4a: Z1 vacía (el piso es una sola componente), largo ≤ 4 contra su propia medida (≈ 4,4), R2 con una distancia mínima inexistente sin comprobarla, criterio (1) incoherente con Z3; lección: comprobar en el repo y entre sí cada condición antes de pegar un prompt
► A129 · R1.3 · lectura a ojo de [R]: el paso 14 de [CC] (borde oeste de la sala norte) sería el lugar de las dos escaleras del dragón y la regla orienta bien ambos pasos (G1 más alta que sus vecinas); sin verificar contra una toma; el plano trae la información del paso (A124)
