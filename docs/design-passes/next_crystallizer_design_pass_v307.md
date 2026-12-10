<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v307.md | created_at: 2026-11-16T03:37:12.634393Z -->

# next_crystallizer_design_pass_v307 — reflexión sobre el juicio, ¿composición defendible hoy?, y GO de los Pasos 1b y 1c — [R], 2026-11-16

Continúa v306. Marcas de esta nota: A282–A286, T41. Siguiente ID libre: **A287 / T42**. Siguen SIN guardar en el Estado: A249–A286, T32–T41 ([U] no ha dicho «guardar»).

## 1. Qué dijo [U] (00:33)
CC hizo bien su trabajo y su capa de comparación neutra (dos tomas, 0202 y 0137, con el héroe emparejado) es buena. Pide: reflexionar y enfrentar la revisión para ver si lo que hay es una composición defendible; (1) recuerda que la puntuación del usuario destruye el juicio; (2) si lo faltante es lo que digo (el 1b), proceder: la prioridad es un juicio completo; (3) proceder con la otra prueba (T40, `stageBorder`).

## 2. ¿Es hoy una composición defendible? NO
Meta fijada con la rúbrica (enmienda 2): J1, J2 y J3 PRESENTES (≥ 6/9 en la serie A) en las dos salas.
| sala | J1 eje | J2 encuadre | J3 suelo | ¿cumple? |
|---|---|---|---|---|
| 84 (FIN, muros 3 H) | parcial | parcial | parcial | no |
| 65 (FIN, muros 3 H) | parcial (borde) | parcial | ausente | no |
Lo que SÍ hay y se defiende: el destino se lee por forma al final del camino (puerta de landmark con dos lámparas; en 65 además escalera y plinto), hay telón continuo detrás, el héroe va emparejado con las tomas y las medidas (máscara, niveles, camino, meta, W) son reproducibles por CC. Lo que NO: en planta el camino cruza una mancha ancha de suelo sin eje, no hay masa vertical junto al eje al inicio, el suelo tiene contornos escalonados (65, sobre todo). Esto es un terreno generado con un telón, no una toma compuesta. No lo defiendo como composición 2D-HD frente a 0202/0137.

## 3. Mis errores en este tramo (los enfrento)
(a) Pedí a [U] que puntuara el DESPUÉS y puse su nota como condición de falsación: contradice lo que ya había decidido (depender de sus lecturas no es constructivo). RETIRADO (enmienda 2); el juicio y la falsación son solo rúbrica y medidas de CC.
(b) Acepté la premisa «bajar los muros» sin leer lo que el repo ya sabía: en el ejemplo del trono (`src/modes.js`, COMMIT 2) los pilares miden 5 H y los muros de cierre 8 H; el muro de `planes` de 4,05 H dejaba 15,4 % del cuadro vacío y con 8 H quedaba en 0 %. Era previsible que bajar los muros a 1,5 H dejara ver el vacío y terreno sin terminar (A280 tiene ahora su causa). Habría evitado un paso.
(c) Mi propuesta del 1b («pares de volúmenes a ambos lados del eje») no era ejecutable tal cual: `src/volumes.js` solo levanta volúmenes sobre tiles YA bloqueados y omite los transitables; el suelo transitable de DAC es una mancha ancha. Rediseñado: pares sobre el bloqueado más cercano al camino (≤ 8 tiles), 5 H.
(d) Mi umbral «≥ 3 alturas de héroe» para J2 es derivación mía; el repo da 5 H para pilares. Lo dejo como está (la rúbrica ya estaba firmada) y lo declaro.

## 4. GO (brief `claude/stage_dac_paso1bc_go.md`)
- **1b** (J2, el faltante): `volumes` ON con una regla determinista, igual en 84 y 65: 4 pares (k = 1…4 del camino), cada lado = el primer tile bloqueado a ≤ 8 tiles perpendicular al camino, rectángulo ≤ 2×2, 5 H; terreno, máscara, camino y meta no cambian; base = muros de 3 H.
- **1c** (T40): `stageBorder` off / Quebrada / Isla sobre la base con muros de 1,5 H (donde el juicio vio el vacío); se mide el % de cuadro vacío.
- Predicciones fijadas antes de ver nada: `r2/PREDICCION_1bc_v307.md` (sha256 en `PREDICCION_1bc_v307.sha256`). Protocolo del juicio: primero se califican las hojas ANTES, se firman, y solo después se abren las DESPUÉS.

## 5. Mapa de palancas hacia el juicio completo
J2 → 1b (en curso). J1 (eje legible) → cinta `ribbon` sobre el camino (T41, sin probar). J3 (suelo plano) → `terraces` 2 / `subs` 1 (T41, sin probar; cambia la forma de la sala). Muros bajos (1a): sin ganancia de composición. Cada una, una variable, con la misma capa de comparación neutra.

## 6. NO verificado
Las predicciones de 1b/1c; que `volumes` se pueda encender por estado en el harness de CC; que haya bloqueados a ≤ 8 tiles del camino en ≥ 4 de 8 lados; que 5 H sea la altura que funciona en DAC (viene del trono, que es otro mapa); el umbral de J2 es mío.

## 7. Marcas
► A282 · R1 · Error de método mío: pedir la puntuación de [U] y usarla como condición de falsación contradice su regla; retirado (enmienda 2); el juicio es solo rúbrica y medidas de CC
► A283 · R1 · «Composición defendible» = J1, J2 y J3 presentes (≥ 6/9, serie A) en las dos salas; hoy ninguna lo cumple (84 parcial/parcial/parcial; 65 parcial/parcial/ausente): NO es defendible todavía
► A284 · R1 · El repo ya decía que bajar los muros expone el vacío: en el trono los muros de cierre llevan 8 H y los pilares 5 H, y el muro de `planes` de 4,05 H dejaba 15,4 % del cuadro vacío; debí leerlo antes de aceptar la premisa A
► A285 · R1 · Mi propuesta original del 1b no era ejecutable: S4b solo levanta volúmenes sobre tiles ya bloqueados; rediseñado como pares sobre el bloqueado más cercano al camino (≤ 8 tiles, 5 H) sin tocar el terreno
► A286 · R1 · La capa neutra de CC (tomas 0202 y 0137 con el héroe emparejado, ANTES/DESPUÉS) queda como estándar de todo pase de juicio; la calificación ANTES se firma antes de abrir las DESPUÉS
◇ T41 · idea · palancas restantes, cada una una variable aparte: cinta `ribbon` sobre el camino para J1; `terraces` 2 / `subs` 1 para J3 (cambia la forma de la sala); sin probar

## 8. Entregables
`claude/stage_dac_paso1bc_go.md`, esta nota, `r2/RUBRICA_juicio_v305.md` (+ enmienda 2, sha256 `45d7e0dc…80e8`), `r2/PREDICCION_1bc_v307.md`. v306 lleva fe de erratas (condición de falsación retirada).
