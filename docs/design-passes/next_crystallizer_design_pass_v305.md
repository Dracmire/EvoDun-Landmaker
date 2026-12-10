<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v305.md | created_at: 2026-11-16T01:42:23.186180Z -->

# next_crystallizer_design_pass_v305 — pase de JUICIO sobre las tomas existentes (sin construcción nueva) y cierre de la medida de horizonte/bandas — [R], 2026-11-15

Continúa v304. Marcas de esta nota: A266–A276, T39. Siguiente ID libre: **A277 / T40**. Siguen SIN guardar en el Estado: A249–A276, T32–T39 ([U] no ha dicho «guardar»).


> **FE DE ERRATAS 2 (23:55, tras la revisión de [U] de las 22:58; el texto de abajo queda como se escribió y lo superado va marcado).** [U] preguntó si el brief usaba 3 terrazas / ≤ 2 subterrazas, 20°, la exageración y demás parámetros según lo descubierto, y si el héroe estaba emparejado con DQ3. Revisado: (a) el brief v1 SÍ llevaba terraces 3, subs 2 y 20° (base FIN de v304); (b) **la hoja `J_juicio_anclas.png` usaba F1 (terraces 5 / subs 3 / terH 1,3, fuera de los límites de [U]) y la envié rotulada «FIN» por error mío**; (c) en ninguna hoja el héroe estaba emparejado con las tomas (en la caminata v304 los pies derivan por el cuadro y en k0 quedan cortados en el borde inferior; en 0202 están a ≈ 0,52 de altura y en 0137 a ≈ 0,76); (d) `vScale` y `exag` quedaron en 1,0 en toda la matriz v304 y no se declararon; (e) el brief v1 no pedía el mapa cenital (Cam 5), ni emparejar al héroe, ni las tomas DQ3, definía «bloqueados» de forma ambigua y tenía mal el criterio de W (ver A275). El brief v2 corrige todo. El juicio de §3 se rehizo con FIN y héroe emparejado (§3.4); §3.1–3.3 quedan SUPERADOS donde lo indica §3.4.

## 1. Qué pidió [U] (22:36)
«A – ok, pero no quiero construcción nueva; toma las tomas que tienes y haz un pase de juicio solamente; trata de darle este trabajo [de construir] a CC y dedícate a juzgar y evaluar mejor; esta medida termínala tú.» Se tradujo en: (1) no renderizo nada nuevo; (2) la opción A (bajar la altura de los bloqueados, T37) queda escrita como brief para CC: `claude/stage_dac_paso1_go.md`; (3) yo juzgo las tomas existentes con una rúbrica congelada antes de ver nada de CC (`r2/RUBRICA_juicio_v305.md`, sha256 `b9ac61e3…a402`; con la enmienda 1 de las 23:55: `72390cc0…c8f462`); (4) yo cierro la medida de horizonte/bandas.

## 2. Material juzgado (solo tomas ya existentes)
`sheets304/J_juicio_anclas.png` (DQ3 0202 | V2 desierto, 9,5/10 según [U] | DAC 65 F1 | DAC 84 F1), `A_84_renders`, `A_65_renders`, `B_terreno`, `E_caminata_84/65`, `D_diorama`. Cifras de V2 tomadas de v302 (R1 0, Z1 0,50, G 0,304, W p95 3,002 H, pilares 3,85–5,05 H).

## 3. Juicio (visual; cada punto dice de qué toma sale)
**3.1 [SUPERADO PARCIALMENTE por 3.4: se hizo sobre F1 y con el héroe sin emparejar] Lo que 0202 y V2 comparten y DAC no tiene es composición, no horizonte ni oscuridad ni cámara.**
- J1 · eje legible: en 0202 y V2 el ojo recorre un camino hasta un destino que se distingue por forma (escalera/plinto). En DAC 84 y 65 el camino se disuelve en terreno de contorno y la meta se distingue solo por tinte.
- J2 · volúmenes de encuadre: 0202 y V2 tienen masas verticales a ambos lados del eje que enmarcan la vista. En DAC los bloqueados son un borde continuo bajo/medio, no volúmenes en pares. Las Asc walls dan un encuadre débil en 84.
- J3 · suelo plano con relieve concentrado: en 0202 y V2 el suelo es plano y el relieve vive en una o dos escaleras. En DAC hay escalones de contorno por toda la sala; los anillos Cake (65) empeoran esto; `terraces` 3 lo aplana (65: 55 → 22 niveles) pero no crea eje ni encuadre.

**3.2 Corrección de mi A267 (la altura del muro no discrimina).** Dije en el chat que el muro de DAC era «5× demasiado alto» frente a lo tolerable (≤ 6 H). Los números de V2 lo desmienten: V2 (9,5/10) tiene W p95 3,0 H y pilares de 3,85 H en adelante; la DAC FIN da W p95 3,18 H (84) y 3,45 H (65). Un muro de ~3 H no es lo que separa a V2 de DAC. La premisa de la opción A («bajar la masa de los bloqueados») queda debilitada por mi propia evidencia. Se ejecuta igual porque [U] la eligió, es de una variable, cuesta poco, y la ejecuta CC; pero mi predicción queda registrada (§6).

**3.3 Features de tipo de cuarto.** Asc walls: encuadre débil, sin efecto en el eje. Cake rings: añaden escalones de contorno, contra J3. Pocket (68): no juzgable, ver A272.


**3.4 Juicio rehecho: marco FIN (3/2/0,95, 20°, Asc walls / Cake rings, cakeCut quadrant) y héroe emparejado con `heroScreen`** (hoja `sheets304/J3_emparejado_heroScreen.png`; n = 2 posiciones por sala, visual, de [R]; sondas `r2/probe305_hs.js`, `r2/out305/`).
- Inicio del camino (k0, pies en [0,51; 0,52]) contra 0202: el héroe queda a media altura, como en 0202. Delante hay un campo llano y ancho con 3–5 lámparas pequeñas y un landmark lejano; el camino no se lee como franja. No hay masa vertical cerca de la cámara (en 0202 dos pilares suben hasta el borde superior a ambos lados del eje). El muro oscuro continuo y las columnas rodean por tres lados, pero a distancia, no en pares junto al eje. J1 ausente/parcial; J2 parcial; J3 parcial (84: suelo casi plano con un escalón y una escalera; 65: plano con escalones de contorno a la derecha).
- Final del camino (último k, pies en [0,61; 0,76]) contra 0137: el destino SÍ se lee por forma — un landmark de 3 H con dos lámparas en 84; en 65 además escalera y plinto claros — con el muro como telón. J1 presente/parcial-presente. Lo que falta frente a 0137: profundidad visible más allá del muro (0137 deja ver una ventana luminosa y otra sala detrás; en DAC el muro es opaco) y una balaustrada baja (≈ 1,2 H, a ojo, n = 1) cerca del héroe.
- **Conclusión corregida:** la distancia a DQ3 es MENOR que la dicha en A269 (el destino legible y el telón ya existen al final del camino). Lo que falta, en orden: (1) masa vertical en primer plano a ambos lados del eje al inicio (0202), (2) profundidad visible más allá del muro (0137), (3) el eje del camino leído como franja. Un muro continuo de 3 H funciona como telón; no es evidente que bajarlo ayude (puede dejar ver el vacío u otras salas). Mi predicción de §6 se mantiene.
- Calificación base provisional (rúbrica, enmienda 1): J1 parcial, J2 parcial, J3 parcial en 84 y 65.

## 4. Cierre de la medida de horizonte y bandas (la termino yo)
- **HZ como distribución a lo largo del camino** (9 posiciones, medianas del instrumento v304, solo F0 y FIN): HZ_glimpse 84 → F0 0,217, FIN 0,201; 65 → F0 0,287, FIN 0,331. Mínimos 0,106 en todas (últimas posiciones: se mira al muro); máximos 0,6–0,8. HZ_glimpse ≥ 0,25 en 4/9 (84, F0 y FIN) y 6/9 (65, F0 y FIN). Referencias DQ3 (a ojo, ±10 px, n = 2): 0,35–0,41; V2 G 0,304.
- **Lectura:** 65 FIN queda en el rango de referencia (mediana 0,331); 84 queda por debajo (≈ 0,20). Pero HZ NO separa lo bueno de lo malo: V2 (9,5/10) tiene G 0,304, a la altura de 65 FIN, que no se ve como V2. HZ es una medida real y válida (se reproduce, hash×2) y NO el discriminador principal.
- **Retirado:** el contenido de bandas por clasificador DARK/LIT (A261 → A266); los umbrales P2–P4 como pasa/falla; H7 (M3a cerrado) como criterio, queda como observación (falla a 20° salvo 65 con Quebrada).
- **Estado de la medida:** CERRADA. Instrumento y datos en `r2/pass304.js`, `r2/out304/`. No hay más medición pendiente de [R] sobre esto.

## 5. Errores propios corregidos en este pase
A261 (masa oscura como causa) retirada; A267 (muro «5× alto») corregida (A268); la selección FIN por conteo de criterios produjo la sala más plana, no la mejor compuesta (no se había puesto al lado de V2/0202 hasta ahora); los números de D1 (Pocket) se presentaron como válidos con la máscara de suelo vacía.

## 6. Predicción de [R] sobre el Paso 1a (registrada antes de ver nada de CC; rúbrica congelada)
J1, J2, J3 no cambian de categoría en ninguna sala (J2 puede empeorar). La sala se verá más abierta, no más parecida a 0202/V2. Mi predicción se FALSA si algún J sube de categoría tras el cambio o si [U] puntúa el DESPUÉS ≥ 8/10.

## 7. NO verificado
Las referencias DQ3 y las de V2 son pocas (n = 2 y n = 1). Los juicios J1–J3 son visuales míos, no medidos; [U] puede discrepar y manda. No sé si bajar los bloqueados mueve algo (eso lo prueba CC). La hipótesis del yaw por sala (T38) sigue sin probar. El Pocket (68) no se ha medido bien.

## 8. Marcas
► A266 · R1 · A261 retirada: el clasificador DARK da 72–84 % «oscuro» en MID/FAR también en DQ3, igual que en DAC; no distingue
► A267 · SUPERADA por A268
► A268 · R1 · La altura del muro no discrimina: V2 (9,5/10) tiene W p95 3,0 H y pilares de 3,85 H; DAC FIN da 3,18 H (84) y 3,45 H (65)
► A269 [REVISADA por A273] · R1 · Juicio sobre las tomas: lo que 0202 y V2 comparten y DAC no tiene es composición — eje camino→destino legible (J1), volúmenes de encuadre a ambos lados (J2), suelo plano con relieve concentrado en escaleras (J3) — no horizonte, ni oscuridad, ni cámara
► A270 [REVISADA por A273] · R1 · Asc walls = encuadre débil; Cake rings añaden escalones de contorno (contra J3); `terraces` 3 aplana pero no crea eje ni encuadre
► A271 · R1 · Medida CERRADA: HZ_glimpse válido como distribución (medianas 84: 0,20–0,22; 65: 0,29–0,33; refs 0,35–0,41; V2 0,30) y no es el discriminador; contenido de bandas y umbrales P2–P4 retirados
► A272 · R1 · Diorama D1: la máscara de suelo salió vacía, las medidas de D1 (y su caminata) NO son válidas
► A273 · R1 · El juicio de A269/A270 se hizo sobre F1 (terraces 5, subs 3), no FIN, y con el héroe sin emparejar; la hoja se envió rotulada «FIN» por error. Rehecho con FIN y `heroScreen` emparejado: el destino por forma y el telón ya existen al final del camino; faltan masa vertical en primer plano a ambos lados del eje (0202), profundidad más allá del muro (0137) y el eje legible como franja
► A274 · R1 · `heroScreen` ([fx, fy] de los pies) funciona en dac_stage 84 y 65 con frame hero: pies medidos en 0,510/0,520 y 0,610/0,760 en las 3 posiciones de cada sonda; pitch leído 20°; la altura del héroe en pantalla sale 0,0955 (colocación 0202; la toma tiene ≈ 0,072) y 0,128 (colocación 0137; la toma ≈ 0,128)
► A275 · R1 · Los «bloqueados» oscuros son las piezas de `planes` (`HYP.wallH` y `HYP.colH` = 3 H, sin control en el panel; `exag` las multiplica); bajarlas a la mitad baja W p95 ≈ 1,5 H, NO a la mitad, porque el techo se mide desde el suelo transitable más alto de la sala: el criterio «×0,5 ± 10 %» del brief v1 estaba mal (corregido en v2; la cifra de 1,5 H es derivación mía, sin probar)
► A276 · R1 · `vScale` y `exag` estuvieron en 1,0 en toda la matriz v304 sin declararlos; `exag` actúa justo sobre los muros que la prueba A baja (con 1,3 un muro de 3 H pasaría a ≈ 4,2 H) y `vScale` duplica el efecto del pitch de 20°; el brief v2 los declara en 1,0 y deja `exag` 1,3 (base de las escenas 4d) como decisión de [U]
◇ T39 · idea · capa de volúmenes de encuadre en pares sobre el eje + destino legible (escalera + plinto) para DAC, sin tocar el terreno (Paso 1b del brief; NO ejecutar sin aprobación de [U])

## 9. Entregables
`claude/stage_dac_paso1_go.md` (brief v2 para CC; Paso 1a decidido por [U], Paso 1b solo propuesta). `r2/RUBRICA_juicio_v305.md` (+ `.sha256`, `_con_enmienda1.sha256`). `sheets304/J_juicio_anclas.png` (OJO: paneles F1, no FIN) y `sheets304/J3_emparejado_heroScreen.png` (FIN, héroe emparejado; la buena). `r2/probe305_hs.js`, `r2/probe305_state.js`, `r2/out305/`. Esta nota; la v304 lleva fe de erratas (A261, D1).
