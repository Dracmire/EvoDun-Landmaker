<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v242.md | created_at: 2026-11-12T02:55:23.226735Z -->

# Design pass v242 — Aclaración de [U]: Najimi es composición de primer plano y fondo; el 3b se retira (2026-11-11, 23:55)

Etiquetas: [U] usuario · [R] revisor (yo) · [Repo] código o docs en el repo (main `e882c5c`) · [CC] informe de CC.

## 1. Qué dijo [U] (23:37 y 23:52) [U]
- Mis opciones de política de yaw (a) «como hoy» y (b) «norte fijo» le parecen atroces; mis etiquetas A / B / C del prompt y mi explicación de lo básico (X, Z, yaw) fueron evasiva o mofa: no se acepta. Regla de trabajo: si algo le parece obvio, [R] PREGUNTA, no le explica lo que se lleva haciendo desde el prompt 1.
- Este piso es una composición que depende de PRIMER PLANO y FONDO. Hay un flujo y la cámara va en su mismo sentido (tipo Z) o perpendicular (tipo X). El encuadre casi obliga a que las ventanas y las vistas estén en los tipos X; los Z son más bien corredores.
- A diferencia del castillo, este dungeon TIENE objetos cerca de la cámara, y son obstáculos de encuadre a propósito, para dar sensación de encierro.
- Caso más complejo: la captura «2026-11-11 234659» (1:49, `rv_f2_0149`, la galería en X): el primer plano es más presente y opaca el fondo; una mala lectura puede confundir los dos.
- Advierte de un «problema de arrastre» si se hace como yo dije (yaw fijo + muro por la cara): muchas tomas son composiciones de primer plano agresivo.
- Adjunta 3 imágenes: (1) corredor en X con balaustrada baja en primer plano, pilar grande a la derecha, fondo con muro, enredadera y antorcha; (2) corredor Z con canal de agua a la izquierda y parapeto grande en primer plano a la derecha; (3) la de 1:49. NO dijo de qué piso son (1) y (2); no se han subido al repo.

## 2. Lectura [R] (a confirmar con [U])
- El criterio «línea de visión ≤ 35 % en los `path`» es del trono (no hay nada cerca de la cámara). Aquí el primer plano tapa por diseño: no sirve tal cual. Referencia propuesta: lo que tapa el primer plano en las propias tomas del remake (que el héroe y el camino no queden tapados del todo; el tope lo fija el remake, no el trono).
- La regla `planes` (C2, CLAUDE.md) BAJA el lado cercano a la cámara (FRONT) para que no tape. En esta torre el lado cercano debe EXISTIR como primer plano (balaustrada, pilares, vigas, arcos) sin tapar al héroe: hueco de regla nuevo, clase (b) / (c), a medir en el 3b revisado.
- El sentido de la cámara debe salir del FLUJO (la ficha dice: entrada por la plaza del sur, avance hacia el norte), dándole a `orient` la entrada (ventana ordenada por flujo: plaza → … → sala de la toma, de modo que use la rama «entrada → salida» o «entrada → parte alta»), no de un norte fijo (b) ni del desempate arbitrario (a). Sigue vigente lo verificado en v241: en una sala plana sin puertas ni POI el sentido sale del signo canónico y ≥ 0 (cámara al sur).
- Lectura de capas en 1:49 propuesta por [R]: PRIMER PLANO = la viga, los pilares y el arco (pasan por delante y por encima del grupo); FONDO = la barandilla lejana con la linterna y el cielo.
- El 3b (`claude/stage_m6_paso3b_go.md`) queda RETIRADO: su variable 1 era el norte fijo (b) y su variable 2 una altura de muro única; ninguna toca el primer plano. No se ha pegado a CC.

## 3. Plan
- [U] confirma la lectura de 1:49 y el plan (criterio por el remake, sentido por flujo, lectura de capas toma por toma). Después: v243 con el 3b reescrito.

► A087 · R1.3 · [U]: Najimi es una composición de primer plano (objetos cerca de la cámara que estorban a propósito) y fondo, con tipos X para las vistas y Z para los corredores; por tanto el criterio de línea de visión ≤ 35 % del trono no aplica, el sentido de la cámara debe salir del flujo de la ficha y `planes` (que baja el lado cercano) va al revés de lo que hace el remake
