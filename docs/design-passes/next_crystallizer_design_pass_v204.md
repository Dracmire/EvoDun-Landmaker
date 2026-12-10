<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v204.md | created_at: 2026-11-10T19:29:31.741322Z -->

# Design pass v204 — Paso 0 de CC leído: el rip NO es la sala del par, el emblema no se ve en el par, la ventana pasa a ser una franja (2026-11-10, ~16:40)

Etiquetas: [U] usuario · [R] revisor (yo) · [CC] informe de CC · [Repo] código/imágenes del repo · [Ref] visto en una referencia.
Hora real al escribir: 16:30 (las horas «16:5x» de v203 eran estimaciones y estaban adelantadas).

## 1. Qué trajo [CC] (Paso 0 v3, solo lectura; sondas desechables, nada en el repo; HEAD 82367fc)
- P1 (PARADA): el rip `old/castle_scenario.png` no es la sala del par. P2 (PARADA): el emblema del par no sirve como control de aceptación y el mecanismo no puede expresar un emblema en la cara del muro.
- 9 respuestas con cifras (resumen en §3) y recomendación: MAPA 0 corregido (no el rip), zona central = franja larga a lo largo de la alfombra, laterales = escenografía a nivel del suelo con los pilares en celdas bloqueadas.
- No pudo medir: el extremo norte de la sala SFC (el par es un solo cuadro con el trono en el borde), el estado real de los setos, la altura real de pilares y muro, un volumen de borde mayor que los pilares.

## 2. Lo que verifiqué yo [R] (imágenes y código del repo; a ojo, material de terceros: no se copia)
| | Mitad SFC del par `192049` | Rip `castle_scenario` (panel derecho) |
|---|---|---|
| Suelo | púrpura | azul oscuro |
| Alfombra | ≈ 6,7 tiles (43 % del interior, ≈ 15–16 tiles) | 3 tiles el tramo largo, ≈ 5 en la zona del trono |
| Pilares | 3 filas por lado, separadas ≈ 4,3 tiles, a ≈ 2,2 tiles del muro | 3 por lado en una sola columna, a ≈ 7–8 tiles del muro |
| Jardines con seto | ninguno | 4 |
| Cortina roja con emblema arqueado | no | sí |
- Coincide con CC en todo: P1 queda CONFIRMADO. Además `index.md` ya decía que los rips de `old/` son «del remix de Paco» (otra versión del juego, no el SFC del par). Mi ► A041 («la sala ya tiene su mapa viejo real en el repo») estaba EQUIVOCADO en ese hecho: lo corrijo aquí y anoté la corrección en v202, v203, BRÚJULA, MVP y el análisis del clip (sin borrar filas).
- La mitad SFC del par es el único mapa viejo limpio posible de ESTA sala: un solo cuadro, con el trono en el borde de arriba y el parapeto de entrada con arco abajo. Del frente del estrado al parapeto hay ≈ 6,7 tiles y de lo alto visible al parapeto ≈ 10: las posiciones «a 11 tiles del estrado» del Paso 0 venían del rip (39 tiles de alto) y no existen en esta sala (CC: el MAPA 0 admite ≈ 7).
- P2 CONFIRMADO: en la mitad remake del par el emblema del muro del fondo (arriba, centrado, entre dos estandartes) sale cortado por el borde del cuadro; se ve la mitad de abajo de un disco en relieve y no se distingue un águila. El águila SÍ se leyó en el clip (v203: asoma por arriba cuando el trono baja a y ≈ 0,33), pero esa lectura es mía, a ojo. La captura azul (`throne_room_blue`) trae águilas doradas claras en los paneles, pero es otra sala.
- Héroe en la mitad remake del par: ≈ 0,12 del alto del cuadro y en ≈ (0,52, 0,62): coincide con el 11,6 % de CC y con ≈ 0,10 del clip (el clip pone al héroe más arriba: ≈ 0,47–0,59).
- Código [Repo, origin/main 82367fc]: `src/stage.js` 17 (`TERRACE_H = 2`, `SUB_RATIO = 0.22`) y `src/controls.js` 145 (terH = 2 × tiles por H, subH = 0.22 × terH) → subterraza 0,44 H, 3 subniveles (0 / 0,44 / 0,88 H): confirma 3. `src/volumes.js` cabecera: el criterio de oclusión «no lo hace cumplir este módulo» y se mide a yaw 180 (con yaw 0, 90, 270 los volúmenes pueden tapar tiles); README de S4b línea 83: «the front pillars that would cut the frame stay out and the hero occlusion is Unity's». Confirma 4: «criterio, no mecanismo».
- NO reproduje: las cifras de las sondas (0 contra 21 / 55 tiles, ms, picado ≈ 27°, huella). Quedan como medidas de [CC]; la pasada de cierre de este tramo las vuelve a medir yo.

## 3. Resumen de las 9 respuestas de [CC] (cifras suyas)
1. Fuente: vía (a) pack de PNG de roles (`ui.js` 54–70 y 1229–1230, `modes.js` 225, `tools/build.py`, `data/packs.js`, un `derive_roles.py` nuevo); código compartido → `regress --sample 1/4`; solo datos, no cambia píxeles de otros ejemplos. Vía (b) «Your images» funciona sin tocar código (sirve para estudiar, no como ejemplo del repo).
2. Bloqueadas: muros = terreno de otra zona (`higher`, no hacen falta volúmenes); pilares sueltos = zona fuera de la ventana (6 pilares de 4 tiles: 24/24 colocados); un hueco `void` no sirve; setos con agujero necesitan 4 rectángulos; `margin` no muerde si los pilares están a ≥ 2 tiles de escaleras.
3. Tarimas: estrado de 2 escalones = 0,88 H dentro de UNA terraza (si pasa de una terraza el visor talla escaleras); el contrahuella del remake mide ≈ 0,15–0,3 H, así que el visor sube 1,5–3×.
4. Oclusión (héroe en el eje, yaw 0): pilares 3 H sobre nave caminable → 21 tiles (héroe a 3) / 55 (a 11) con pérdida > 25 %; solo jardines 0,5 H → 7 / 21; FRANJA de alfombra como ventana + pilares 3 H en celdas laterales bloqueadas → 0 / 0 (peor 0,4 % y 6,9 %).
5. Generador (encendido): franja `[ENT, STRIP, ALC]` → STRIP `Z yaw 0`, ALC `Hub yaw 0` con meta en el trono, ENT `Hub yaw 180`; el yaw depende de cómo se corten las zonas (nave partida N/S → yaw malo; zona central larga a lo largo de la alfombra → bien).
6. Cámara: picado del remake ≈ 27° (± 4) contra 25° de Cam 6; héroe ≈ 11,6 % del cuadro.
7. Huella (franja, `heroFrac` 0,14), medida sobre la sala del RIP (25 tiles viejos de ancho, no la del par: no vale tal cual para el MAPA 1): héroe a 3 tiles viejos → el cuadro cubre x 0–49 e y 12–42 en tiles del visor (2 por tile viejo); vacío solo en esquinas inferiores (2,7–3,9 %). Aviso de [CC]: el visor enseña mucho más sala que el remake (≈ 12 tiles viejos de profundidad); «habría que subir `heroFrac` hacia 0,25».
8. Coste (estimación): draw ≈ 410–510 ms como Forest; volúmenes +460–550 ms una vez; cintas ≈ ×2,2 el test de visibilidad (por analogía con #84); billboards con todo visible ≈ 15 % (< 30 %).
9. Águila: PARADA (ver §4.5); como mucho una tarjeta `banner` al pie del muro, ≈ 6 % de pantalla.

## 4. Qué cambia en el plan
1. Fuente: la sala se lee A MANO desde la mitad SFC del par («MAPA 1»), no del rip ni del MAPA 0 de v88 tal cual: interior ≈ 15–16 tiles, alfombra 7, 3 filas de pilares cada ≈ 4,3 a ≈ 2,2 del muro, sin jardines, parapeto con arco, estrado de dos niveles (alfombra con 2 contrahuellas y luego el estrado del trono); el extremo norte, del clip. Es prueba de CAPACIDAD; para la de GENERACIÓN no hay mapa viejo limpio de esta sala.
2. Ventana = FRANJA de la alfombra; el suelo lateral y los pilares son escenografía a nivel del suelo, visibles pero NO caminables. Es lo único que cumple el criterio S4b (0 tiles perdidos contra 21–55) y se alinea con D-b (pilares como volúmenes) y D-d (generador encendido). Costo: el héroe no pisa el suelo púrpura lateral (en el SFC sí era caminable).
3. Hay una contradicción en el informe de [CC] que hay que resolver antes de fijar la escala: el héroe mide ≈ 11,6 % en el remake y 0,14 en el visor, es decir, el visor ya lo dibuja MÁS GRANDE, y aun así «enseña mucho más sala»; subir `heroFrac` a 0,25 no reproduce el remake. Hipótesis [R], sin medir: Cam 6 (FOV 30°, picado 25°) ve a lo lejos mucho más ancho que la cámara del remake (lente más larga). Se mide en el Paso 0b.
4. Estrado: 0,88 H contra ≈ 0,3–0,6 H del remake (2 escalones de 0,15–0,3 H): el visor lo sube 1,5–3×. A medir en el Paso 0b (¿se puede declarar un `subH` menor en el ejemplo sin tocar código?).
5. Águila: el mecanismo no da emblema en la cara del muro (billboards anclados al suelo, la cinta solo pinta caras superiores). Por la regla de paradas NO se anota como hueco: es una decisión de [U] (D-g). El control de aceptación se apoya en el clip, no en el par.
6. Se cumple lo previsto: PARADAS de CC no tocan `shape.js`, `rooms.js`, `planes.js`, `props.js`, `orient.js`, `contract.js` ni cámaras de los modos 1–2, y no hizo falta apagar ninguna regla.

## 5. Decisiones para [U]
- D-e (qué se camina): (A) franja caminable + escenografía lateral [recomendación de [CC] y [R]: único caso con 0 tiles perdidos]; (B) nave ancha con pilares como volúmenes (rompe S4b: 21–55 tiles); (C) nave ancha con pilares como billboards (rompe «pilares = geometría» y el tope de 30 %).
- D-f (fuente): MAPA 1 a mano desde la mitad SFC del par, en lugar del rip y del MAPA 0. ¿Confirmas?
- D-g (águila): (a) control = el clip y en el visor se acepta una tarjeta `banner` al pie del muro (≈ 6 %), declarada como degradación; (b) pedirle a [CC] el costo de una altura de anclaje en los billboards (S4a, `objects.js`: no toca ninguna parte vedada, pero sí código compartido) y decidir con el dato; (c) dejar el águila fuera. [R] recomienda (b) y, si es caro, (a).
- D-h: Paso 0b (solo lectura, `claude/stage_m3_trono_paso0b_go.md`): huella del remake contra Cam 6 al mismo `heroFrac`, alto de contrahuellas, pilares de 4–5 H en la franja, costo de la altura de anclaje y el MAPA 1 medido. ¿Lo pegas?

## 6. Pendientes de [U] (nada ejecutado)
- Decidir D-e, D-f, D-g y pegar (o no) el Paso 0b; la torre del soñador (¿`tower_scenario` / par `192214`?) y su clip; subida continua al estrado (clip, resto del video o capturas tuyas); 7 sugerencias del Ancla y el cambio de Ancla propuesto; «guardar» (A013–A043); T02; Pages #82; M5; M6; M2d; pasada de cierre completa (la corro yo).

## 7. Documentos
- Este plan es la nota. Pedido propuesto, NO pegado: `claude/stage_m3_trono_paso0b_go.md`. El Paso 0 v3 queda HECHO (no volver a pegar). BRÚJULA y MVP con fila / nota v204 y las correcciones anotadas.

► A043 · R1.2 · El rip `castle_scenario` NO es la sala del par (suelo azul, alfombra de 3–5 tiles, jardines, cortina, pilares a ≈ 7–8 tiles del muro contra ≈ 2,2 y alfombra de ≈ 6,7 en la mitad SFC) y el emblema del par sale cortado, así que la sala solo tiene mapa a mano (MAPA 1) y la ventana debe ser una franja de alfombra con escenografía lateral para que los pilares no tapen tiles (0 contra 21–55 perdidos, medida de CC).
◇ T09 · El rip `castle_scenario` (remix de Paco: cortina roja con emblema arqueado, jardines, suelo azul) quizá se empareje con la captura `throne_room_blue` (cortinas rojas, águilas doradas) y dé un interior con mapa viejo REAL para la prueba de Generación; hipótesis sin verificar (la alfombra del rip es roja y la del remake azul).
