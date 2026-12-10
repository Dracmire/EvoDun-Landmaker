<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v291.md | created_at: 2026-11-14T21:20:30.386926Z -->

# Design pass v291 — [U] confirma el 4g, responde las 4 preguntas y juzga 0214; prompt 4g escrito (2026-11-14, tras el mensaje de las 18:17)

Etiquetas: [U] usuario · [R] revisor (yo) · [CC] informe de CC · [Repo] código en el repo (solo lectura).

## 1. Qué llegó (18:17)
- «1 – ok»: [U] confirma el 4g de v290 §3 (una pasada en el CC actual, sin bifurcar).
- «2 – sí, correcto»: en 0202, «escalera – estatua – escalera» = la estatua ENTRE las dos escaleras (con las bandas (3) (4) (5) de su lista: 1.ª escalera → línea de la estatua → 2.ª escalera, sobre el eje de la cámara; lectura de [R] de la secuencia en Z).
- «3 – se deja el hotspot sobre su zona; ojo, el hotspot va en la línea de la dirección de la habitación»: en 0149 el cofre no se dibuja; el hotspot cubre su zona y va sobre la línea de la dirección de la sala (regla nueva para TODOS los hotspots).
- «4 – 214 es un gran fallo»: CC creó UNA pared de izquierda a derecha que ignora la escalera de la izquierda; el hotspot quedó sobre la pared. Rescatable: se ve hacia el otro lado de la muralla; el ángulo y la posición de la muralla son correctos, pero es muy ancha. En simple: falta la escalera, pared más delgada, recalcular el hotspot. Planos de [U]: (1) primer plano, parte del pasillo debajo del héroe; (2) pasillo por donde transita el héroe; 1 y 2 son un pasillo juntos; (3) escalera + muro; (4) pasillo hacia Z; (5) a la izquierda se ve una escalera y a la derecha, por encima del muro; el plano 5 es básicamente un vistazo más allá del muro. Nota 3/10.
- «avísame cuando deba cerrar los PR»: [R] avisa; hoy NO hace falta (solo antes de bifurcar).
- Media de las 8 puntuadas: 50,5 ÷ 8 = 6,3 (calculada por [R]: 47,5 de las 7 anteriores + 3).

## 2. Lectura de [R]
- 0214 era la escena sin juicio y resulta la peor del 4f; las 4 notas de 8 o más son 0204, 0149, 0156 y 0202, que siguen siendo las candidatas de T26.
- El fallo de 0214 es de la misma familia que la regla de las islas: el borde (muro) está en su sitio y ángulo pero con grosor mal, y falta un elemento (escalera) que rompe la línea del muro; la auditoría de bordes de P4 lo mide (altura aparente, «se ve por encima», qué hay detrás).
- 0214 y 0206 comparten frontera (G/H?, NO VERIFICADO); las reparaciones de una pueden tocar a la otra: el prompt exige que 0143, 0156 y 0204 no cambien de hash y pide declarar los cambios de datos por escena.
- Interpretación de [R] sin confirmar: «línea de la dirección de la habitación» = el eje de flujo del héroe; el prompt pide a CC dibujarla por escena y exige el centro del hotspot a ≤ 1 tile de ella («propuesta de CC» donde [U] no la dio). [U] corrige sobre la planta.

## 3. Prompt 4g (`claude/stage_m6_paso4g_go.md`)
- Corre en el CC actual; SÍ cambia datos (solo en la copia desechable, nada en el repo).
- Orden: P0 hashes del 4e-2 (8/8) → P1 PUERTA: Cam 5 real con la ventana del Stage, el héroe y el encuadre que supera la sala (PARA antes de reparar si no pasa; no se sustituye por un esquema) → P2 0143 sin reparar: lectura de CC en planta (escalera, héroe, lado izquierdo, flujo, hotspot) para que [U] corrija → P3 hotspot por escena en tiles (transitable en el dato, a ≤ 1 tile de la línea de flujo, «de [U]» / «propuesta de CC») → P4 auditoría de bordes de las 8 escenas (tipo, tiles, altura aparente toma / render, altura de dato, «se ve por encima», qué hay detrás, «coincide») → P5 reparaciones: F (0137 + 0202), 0214, 0206, 0149 (0156 y 0204 sin cambio de datos; 0143 sin reparar) → P6 verificación (hash después, diff de datos, tabla P4 «después», M6 de los obstructores, M5 actualizado en lo reparado).
- Criterios definidos antes: hash sin cambio en 0143, 0156 y 0204; Cam 5 real en 8/8 o PARADA; cada ítem de P5 HECHO / NO HECHO con evidencia medida; sin «se parece».
- Cámara principal congelada, salvo el encuadre de 0149 (pedido de [U]) declarado.
- Hojas `p4g_<id>.png` (toma | antes | después | Cam 5 real con superposición) y `p4g_medidas.png`; `p4g.zip` con los fotogramas del remake: NO al repo ni al Proyecto.
- Siguiente tras el informe: [U] juzga las hojas y corrige 0143 en planta; después T26 (planos o `exag`) en las escenas ≥ 8 y la decisión de bifurcar (ahí se cierran #91 y #92).

## 4. Pendiente
- [U]: pegar el 4g en CC (adjunto `dq3_-_map_wit_locations.png`); juzgar las hojas; corregir 0143 en planta; cerrar #91 y #92 solo cuando [R] avise.
- «guardar»: el Registro está guardado hasta A188; A189–A207 y T27 pendientes.

► A205 · R1.3 · [U] juzga 0214: 3/10 (el peor del 4f): una sola pared de izquierda a derecha que ignora la escalera de la izquierda, hotspot sobre la pared; rescatable: se ve al otro lado de la muralla y su ángulo y posición son correctos; falta la escalera, la pared es demasiado ancha, el hotspot se recalcula; planos 1–5 de [U] en la nota v291; media de las 8 puntuadas = 6,3 (calculada)
► A206 · R1.3 · [U] confirma el 4g y responde: la estatua va ENTRE las dos escaleras en 0202; en 0149 el cofre no se dibuja y el hotspot cubre su zona; REGLA NUEVA: todo hotspot va sobre la línea de la dirección de la habitación (el eje de flujo), además de transitable y central salvo POI
► A207 · R1.3 · prompt 4g escrito (`claude/stage_m6_paso4g_go.md`): puerta de la Cam 5 real, 0143 en planta sin reparar, hotspot por escena, auditoría de bordes de las 8 y reparaciones de F, 0214, 0206 y 0149 con hash sin cambio en 0143 / 0156 / 0204; sin bifurcar todavía (los PR #91 y #92 se cierran cuando [R] avise)
