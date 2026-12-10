<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v308.md | created_at: 2026-11-16T04:29:40.849007Z -->

# next_crystallizer_design_pass_v308 — Pasos 1b (parada) y 1c (`stageBorder`): verificación, juicio y lo que queda — [R], 2026-11-16

Continúa v307. Marcas de esta nota: A287–A293, T42. Siguiente ID libre: **A294 / T43**. Siguen SIN guardar en el Estado: A249–A293, T32–T42 ([U] no ha dicho «guardar»).
Material: `dac1b.zip` (solo `dac1b_medidas.txt`: parada) y `dac1c.zip` (6 hojas + `dac1c_medidas.txt`) de CC; base e882c5c. Las hojas del 1c llevan tomas DQ3: fuera del repo.

## 1. Paso 1b: PARADA ACEPTADA y verificada por mí
CC aplicó la regla tal cual y paró antes de renderizar: 84 coloca 3 de 8, 65 coloca 1 de 8 (mínimo 4). No relajo la regla después de ver el resultado (sería mover el umbral con los datos delante).
Verificación independiente: escribí una sonda propia (`r2/probe308_rays.js`, mismo estado base de 3 H, misma regla: dirección local, perpendicular, pasos de 0,5 tile) y obtengo EXACTAMENTE las mismas distancias al primer bloqueado no vacío que CC en los 16 rayos:
| sala | k1 (+ / −) | k2 | k3 | k4 |
|---|---|---|---|---|
| 84 | 4,0 / 15 | 5,0 / 16,5 | 5,5 / 12 | 8,5 / 14 |
| 65 | 2,5 / 32 | 9,0 / 9,0 | 21 / 9,5 | 13,5 / 17,5 |
(límite de la regla: 8 tiles; en 65 dos rayos quedan a 9,0 y uno en 84 a 8,5.) Coincide también el desplazamiento de ventana (84: ox 129, oy 33; 65: ox 67, oy 56): la meta que CC imprime en local (75,5; 58,5) y (55,5; 59,5) es la de mis valores en mapa (204,5; 91,5) y (122,5; 115,5).
Lectura: el suelo transitable de DAC es una mancha ancha; el bloqueado más cercano al camino está a 3–7 tiles en 84 y 2,8–12 en 65 (CC, «más cercano en cualquier dirección»), casi siempre de UN solo lado; el lado opuesto queda a 9–32 tiles. `volumes` (S4b) solo levanta sobre tiles YA bloqueados, así que no puede formar un par simétrico junto al eje sin cambiar la máscara transitable (que es terreno, no capa visual). La palanca «volúmenes» del J2 no aplica a estas dos salas con esa regla. Era el riesgo que dejé en el «NO verificado» de v307; se cumplió.

## 2. Paso 1c: medidas de CC (leídas por mí)
Invariantes (84 y 65, off / quebrada / isla): máscara (hashes `0f426aec…` y `70d9b3a1…`), niveles transitables (5 y 8), camino, meta, R1 máx 0,4524 H, W p95 y W máx idénticos. Base `after` reproducida (W p95 1,681 H en 84, 1,952 H en 65). Pies del héroe: error máx 2,2e-16. Dos corridas con el mismo hash: 6 de 6. Tiles que movió el borde: quebrada 11 450 (84) y 16 489 (65); isla 7 313 y 11 765 (con 237 y 313 de agua).
% de cuadro VACÍO (definición de CC: píxeles sin superficie opaca en el render de ids del visor; el visor no da su propio %):
| | off | quebrada | isla |
|---|---|---|---|
| 84 serie A (media, mín–máx) | 17,7 (12,8–23,6) | 11,4 (8,1–15,8) | 17,5 (12,8–23,2) |
| 84 serie B | 27,0 (25,8–27,8) | 18,0 (17,4–18,4) | 26,5 (25,3–27,1) |
| 65 serie A | 12,4 (10,2–16,4) | 10,6 (9,0–12,7) | 12,0 (9,9–15,2) |
| 65 serie B | 17,3 (15,8–18,9) | 13,1 (12,1–14,5) | 16,5 (15,4–17,4) |
Diferencias quebrada − off (puntos): 84 serie A −4,7 a −8,0; serie B −8,4 a −9,6. 65 serie A −0,8 a −3,7; serie B −3,7 a −4,4. Isla − off: de −1,5 a +0,2 (ruido). Con quebrada el vacío NO llega a 0 en ninguna posición (8,1–18,4 %).

## 3. Juicio del 1c (rúbrica literal; calificación firmada ANTES de esta comparación: `r2/CALIF_1c_v308.md`, sha256 `ea4ce8f5f1512d84c7dc2161bef8bf0101a7c41059be39f4e2f94447cccffcd8`)
Línea de comparación «off» = DESPUÉS del 1a (muros de 1,5 H), ya firmado en v306.
| sala | valor | J1 eje | J2 encuadre | J3 suelo |
|---|---|---|---|---|
| 84 | off | parcial 3/9 | ausente ≤1/9 | parcial 3/9 |
| 84 | quebrada | parcial 3/9 | **parcial 3–4/9 (sube)** | parcial 3/9 |
| 84 | isla | parcial 3/9 | ausente | parcial 3/9 |
| 65 | off | parcial 5/9 (borde) | ausente ≤2/9 | ausente |
| 65 | quebrada | parcial 5/9 | **parcial 3–4/9 (sube)** | ausente |
| 65 | isla | parcial 5/9 | ausente | ausente |
Serie B (secundaria): sin cambios en ningún J con ningún valor. Cenital: el borde no toca suelo ni camino; en planta sigue sin haber eje (quebrada lo rodea de acantilados grises; isla, de agua).
**Por qué la subida de J2 no es una ganancia de encuadre.** La masa alta que cuenta es en su mayor parte la CARA DE CAÍDA bajo el borde del suelo (el terreno de fuera baja y los muros/columnas de `planes` quedan con la cara visible más larga) y, en 65, columnas grises de la frontera. Lo que sobresale por encima del suelo del héroe es lo mismo que en off. La rúbrica congelada dice «masa vertical clara (≥ ~3 alturas de héroe) a ambos lados del eje» y no distingue; por eso el resultado FORMAL es «J2 sube a parcial» y lo registro así. Pero leído por intención (masa que se eleva, como los pilares de 0202) no hay subida. Vacío en mi rúbrica → ENMIENDA 3 (vigente desde el paso siguiente; sha256 de la rúbrica con enmienda 3: `997c73bd…2cf0`).
Observación fuera de rúbrica (no puntúa): quebrada rellena el vacío con un telón gris-pardo liso sin estructura (en 84 sustituye también a la meseta blanca del fondo); el cuadro queda más «lleno» y menos «cielo con bloques flotantes», pero la sala se lee como un pedestal sobre un acantilado.

## 4. Predicciones de v307 contra lo medido
- 1c · «el % de vacío baja con quebrada respecto de off en 65»: CONFIRMADA (12 de 12 posiciones, −0,8 a −4,4 puntos).
- 1c · «en la 84 el efecto es pequeño»: FALSA (es mayor en 84, −4,7 a −9,6, que en 65). No estaba en la cláusula de falsación, pero fue mi error de extrapolar de v304 (muros de 3 H, donde quebrada solo cerraba el borde superior de 65); con muros de 1,5 H el vacío de 84 es mayor y el borde lo cubre más.
- 1c · «ningún J cambia de categoría con ningún valor» (cláusula de falsación): FALSADA formalmente por quebrada (J2 ausente → parcial en las dos salas). Por la lectura por intención, no hay subida real. Lo declaro tal cual: la predicción estaba mal escrita para este caso porque la rúbrica no distinguía caída de elevación.
- 1b · «≥ 6 de 8 colocados»: no se cumplió (3 y 1); según lo fijado, no concluyente; la predicción de J2 con volúmenes queda SIN probar, no confirmada ni falsada.
- Nota de método: el archivo `PREDICCION_1bc_v307.md` cita las calificaciones de la base de 3 H; para el 1c la comparación correcta es contra «off» (muros 1,5 H), que es la que usé.

## 5. Dónde estamos frente a la meta («composición defendible» = J1, J2, J3 presentes, ≥ 6/9 serie A, en las dos salas)
Hoy sigue sin cumplirse. Estado de lo probado, una variable cada vez: 1a muros de `planes` a 1,5 H → J2 baja (84 parcial → ausente; 65 parcial → ausente), J1 y J3 igual. 1b volúmenes → no aplica (parada). 1c borde → vacío baja (más en 84), J1/J3 igual, J2 solo «sube» por caídas (Enmienda 3). Ninguna palanca probada ha movido J1 ni J3.
Palancas que aplican y no se han probado (cada una una variable, sobre la base de muros 3 H y borde off, con la misma capa neutra de CC):
- J2: subir `planes` (`wallH` y `colH` de 3 a 5, con la referencia de 5 H de los pilares del trono del repo; el muro de 4,05 H dejaba 15,4 % de vacío y el de 8 H 0 %). Aplica porque las columnas ya están sobre el bloqueado cercano.
- J1: cinta `ribbon` (decal sobre los tiles del camino; solo visual; en el visor depende del interruptor `objects`; es una capa declarada, no derivada de la máscara: hay que decidir si cuenta como «regla» para la meta).
- J3: `terraces` 2 o `subs` 1 (cambian la forma de la sala; dentro de los límites que fijó [U]: máx. 3 terrazas y 2 subterrazas).
Mi recomendación: un solo brief para CC con tres brazos independientes sobre la misma base (J2 muros 5 H; J1 cinta; J3 `terraces` 2 y, aparte, `subs` 1), predicciones congeladas antes, para ahorrar viajes. No lo he escrito ni lanzado: es decisión de [U].

## 6. NO verificado
Que el % de vacío de CC (píxeles sin superficie opaca en el render de ids) coincida con lo que se ve como cielo/fondo plano (lo contrasté a ojo en las hojas, no por píxel). La magnitud exacta de la caída que mete el borde (CC la informa como «TH 0,8» sin definirla). Que «cuenta/no cuenta» de J2 en quebrada, k3 en ambas salas, sea robusto (borde; el resultado parcial se mantiene con 3 posiciones). Todo juicio es visual mío y con n = 9 posiciones, 2 salas, 2 emparejamientos; `heroFrac` no emparejado (render 0,0955 contra 0,072 de la toma 0202). Que los hashes de las hojas de CC correspondan a lo que se renderizó (solo vi los hashes de mis copias).

## 7. Marcas
► A287 · R1 · Parada del 1b aceptada y verificada con sonda propia: mis 16 rayos coinciden con los de CC (84: 4/15, 5/16,5, 5,5/12, 8,5/14; 65: 2,5/32, 9/9, 21/9,5, 13,5/17,5); 84 coloca 3/8 y 65 1/8; la regla no se relaja
► A288 · R1 · En las salas DAC el bloqueado más cercano al camino está a 3–12 tiles, casi siempre de un solo lado (opuesto a 9–32): `volumes` (S4b, solo sobre bloqueado) no puede formar un marco simétrico junto al eje sin cambiar la máscara; la palanca «volúmenes» del J2 no aplica a estas salas
► A289 · R1 · 1c: máscara, niveles, camino, meta, R1 y W idénticos con off/quebrada/isla; quebrada baja el % de vacío en las 24 posiciones (84 −4,7 a −9,6; 65 −0,8 a −4,4 puntos) sin llegar a 0 (8,1–18,4 %); isla no lo mueve (−1,5 a +0,2)
► A290 · R1 · Mi predicción «en la 84 el efecto de quebrada es pequeño» fue falsa: es mayor en 84 que en 65 (con muros de 1,5 H); extrapolé de v304 (muros de 3 H)
► A291 · R1 · Juicio 1c (literal, firmado sha ea4ce8f5…): J1 y J3 sin cambio con ningún valor; J2 «sube» ausente → parcial con quebrada en 84 y 65 por caras de caída del borde, no por masa que se eleve; isla no cambia nada; la predicción «ningún J cambia» queda falsada formalmente y sin ganancia de encuadre real
► A292 · R1 · Enmienda 3 a la rúbrica (sha256 997c73bd…2cf0): en J2 solo cuenta la masa que se eleva sobre el suelo transitable del héroe; las caídas bajo el borde del suelo no cuentan; vigente desde el paso siguiente, no retroactiva
► A293 · R1 · Ninguna palanca probada (muros bajos, volúmenes, borde) ha movido J1 ni J3 y ninguna ha subido J2 por masa real: la meta «composición defendible» sigue sin cumplirse; la única palanca de J2 que aplica y no se ha probado es subir los muros/columnas de `planes`
◇ T42 · idea · brief de tres brazos independientes sobre base 3 H y borde off: J2 `wallH`/`colH` 3→5; J1 cinta sobre el camino; J3 `terraces` 2 y `subs` 1 por separado; predicciones congeladas antes; sin escribir ni lanzar (T41 ya recogía J1/J3)

## 8. Entregables
Esta nota; `r2/CALIF_1c_v308.md` (+ `.sha256`), `r2/RUBRICA_juicio_v305.md` con Enmienda 3 (+ `RUBRICA_juicio_v305_con_enmienda3.sha256`), `r2/probe308_rays.js`.
