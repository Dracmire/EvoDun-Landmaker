<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v195.md | created_at: 2026-11-10T06:27:22.956396Z -->

# Design pass v195 — la toma 2 (sala del trono) RECHAZADA por [U]: billboards vistiendo un mundo sin sala (2026-11-10, ~03:35)

Etiquetas: [U] usuario · [R] revisor (yo) · [Repo] código/docs en el repo · [CC] informe de CC.

## 1. Qué dijo [U] (03:24)
- #85 mergeado. Revisó la toma dorada 2: «esto no es aceptable, lo que hiciste aquí es "vestir" el 3D con varios billboards… no prueba nada: si este fuera un 2D-HD, en el momento que el personaje se mueva todo se va al carajo, ¿no?». La sala del trono es buena justo porque tiene pilares y columnas 3D que dan perspectiva y otros aplanadores; lo que se ve son planos 2D puestos en perspectiva, fondo y primer plano son billboards, «no es exportable y falla». Los del bosque funcionan porque la escena mantiene 3D suficiente; aquí hay «2 bandas horizontales». «Convertiste el viewer en cualquier cosa menos 2D-HD. Esto está mal, es un camino erróneo y no merece la pena.»

## 2. Prueba de caminata [R] (≈ 3 min; `probe_walk.js`, árbol `fdb9246` = `main`)
- Movía `st.hero` y redibujaba (el mismo panel 1280 × 644). Sala del trono, 6 posiciones (inicio, norte 4, norte 8, este 8, oeste 8, sur 4): se rompe. Las dos masas grises P (billboards `always` a (26,2 / 48,8; 53,5)) quedan ancladas en el MAPA y al caminar aparecen como losas a media sala; al este y al sur asoma el vacío azul del borde del mapa; al oeste asoma el terreno verde con escalones del bosque; la alfombra y las dos bandas del suelo son tarjetas verticales que no se comportan como un suelo; al norte la sala no tiene fondo real (el muro rojo es otra tarjeta). `drawn` 26-28 de 28.
- Toma 1 (puerta del santuario), 6 posiciones (inicio, oeste 6, oeste 12, sur 4, este 3, norte 3): AGUANTA. El terreno 3D (acantilados, escalones, rampa) sostiene la escena y los billboards (fachada, puerta, árboles, farol) solo la decoran; sin vacío ni losas flotantes. Confirma lo que dice [U].
- Matiz técnico: los billboards NO siguen la cámara (están en coordenadas del mapa); por eso el fallo se ve como piezas a media sala, no como un fondo pegado a la pantalla. La conclusión de [U] es la misma: son tarjetas planas en un mundo que no tiene sala.

## 3. Causa y errores míos
- Causa: el relleno del valle de Forest B′ es suelo plano y caminable, SIN celdas bloqueadas; el mecanismo de geometría real que sí existe (S4b, `src/volumes.js`: prismas rectangulares con techo plano sobre tiles YA bloqueados; sigue la proyección, ocluye, entra al pick buffer) no tenía dónde ponerse, y el ejemplo declaró `volumes: []`. Columnas, muros y fondo pasaron a billboards y el suelo faltante a dos bandas.
- Mi error: acepté la toma «como prueba de capacidad» (v191) juzgando UN fotograma contra la captura (héroe, luma, alfombra) y llamé «huecos que no importan» al suelo falso (22 % inferior) y a los triángulos oscuros, que eran justo el problema. Un fotograma se puede igualar pintando. Faltaba la prueba «mueve al héroe» y la pregunta «qué de esta escena es geometría y qué es tarjeta». Mi veredicto de v191 («la toma 2 pasa») QUEDA RETIRADO. Tampoco avisé de que mi prompt v2 (fuente «Flat») se pisó con la entrega de CC: lo que llegó fue el prompt v1.

## 4. Propuesta [R] (pendiente de [U]; nada ejecutado)
1. La sala del trono como MAPA, no como pintura: una fuente mínima («Flat» del v2, pero con celdas bloqueadas): suelo 0 H caminable, muros perimetrales y columnas como celdas BLOQUEADAS, estrado a +0,5 H como altura de terreno; muros y columnas como volúmenes reales (S4b); la alfombra como cinta sobre las celdas del suelo; billboards solo para personajes, candelabros y estandartes pequeños. Límite conocido de S4b: solo prismas rectangulares con techo plano (sin capiteles ni piezas colgantes: eso sería atrezo en billboard).
2. Criterio de aceptación de una toma dorada, propuesto (cambia el Ancla / BRÚJULA: requiere aprobación de [U]): (a) el encuadre coincide con la captura; (b) PRUEBA DE CAMINATA: mover al héroe 4-8 tiles en 4 direcciones sin vacío, terreno ajeno ni losas a media sala; (c) PRESUPUESTO DE BILLBOARDS: suelo, muros, columnas y fondo son geometría (terreno o volúmenes), nunca billboard; el billboard es para personajes, vegetación y atrezo.
3. `golden_throne` en `main`: rotularlo «experimento descartado (billboards)» o quitarlo, para que nadie lo lea como validado.

## 5. Pendientes
- [U]: aprobar o corregir la ruta del punto 4 (sala como mapa + volúmenes) y qué hacer con `golden_throne`; el cambio de Ancla de v189 y el criterio del punto 4.2 al pedir «commit»; las 7 sugerencias de Ancla; «guardar» (A013-A034 sin pasar al Estado vigente); repo público → privado (T02); tercera imagen de la toma 1.
- Siguen: Pages #82 fallido; M5; M6 reducido; M2d; sincronía de docs; pasada de cierre completa (la corro yo).

► A034 · R1.1 · Toma 2 (trono, billboards) RECHAZADA por [U] y confirmada por mi prueba de caminata (se rompe al mover al héroe: losas a media sala, vacío, terreno ajeno; la toma 1 aguanta porque el terreno 3D sostiene la escena); mi veredicto de v191 queda retirado; ruta propuesta: sala como mapa con celdas bloqueadas + volúmenes S4b, y criterio de toma dorada con prueba de caminata y presupuesto de billboards.
