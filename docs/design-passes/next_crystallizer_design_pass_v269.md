<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v269.md | created_at: 2026-11-12T18:01:07.292825Z -->

# Design pass v269 — veredicto de [U] sobre el 4a; contexto de los dos ajustes del 4b; D1; pase 4c con el terreno del remake y varias tomas por habitación (2026-11-12, ~15:05)

Etiquetas: [U] usuario · [R] revisor (yo) · [CC] informe de CC · [Repo] docs en el repo (rama `docs/najimi-floor2-ref`, PR #92).

## 1. Qué dijo [U] (14:57)
- Pidió contexto de los dos ajustes del 4b (largo ≤ 5; `MIN_DIST_H = 2`): «largo < 5 no me suena».
- D1: «no creo que ninguna imagen que hayamos visto supere el número de billboards; incluso la más obstruida (el dragón y la escalera) no es más obstruida por los cambios de altura y masas sólidas».
- Veredicto sobre los renders del 4a: «mucho mejores que antes, el mejor batch», pero ≈ 50 % equivocado y ≈ 25 % muy equivocado. Por escena: 0214 no calza con la toma (y no sabe si con el mapa); 0206 el plano muestra una zona con un pasillo al fondo y el render no lo tiene; 0137 (la que trabajó [R]) tiene una salida hacia abajo que CC no hace, aunque ubica bien su posición general; 0202 no tiene la escalera al sur.
- Diagnóstico de [U]: CC no se da cuenta de que 0137 y 0202 son la misma habitación; está «tuerto». Propone: usar el mapa de piso que CC ya hizo, ubicar la habitación en él y leer 2 o 3 tomas para sacar los puntos de referencia (escaleras, dirección del tránsito).
- Pide un segundo pase con el mapa del remake: las zonas donde CC quiere crear espacio son equivocadas. Espera el prompt antes de pegarlo.

## 2. Contexto que [R] le dio (resumen)
- **Largo ≤ 5:** un «paso» es un tramo angosto de suelo entre dos zonas anchas. Ancho = tiles de lado a lado; largo = tiles en el sentido del tránsito. v0 usaba largo ≤ 4. El paso de e202 (el hueco entre las dos pilastras, que en el remake es la escalera central con los dos tótems) mide 5 de largo en el mapa viejo, así que v0 no lo halló. Subir el límite a 5 es un ajuste hecho mirando ese único caso (n = 1), sin razón independiente: por eso no suena bien, y [R] no lo defiende.
- **`MIN_DIST_H = 2`:** H es la altura del héroe. La regla del rojo (pilares y parapetos) pone piezas altas; el visor no tenía distancia mínima entre el héroe y una pieza roja y CC paró. [R] puso 2 H sin medida. VERIFICADO en el fotograma `u_hero_beside_dragon.png`: el héroe está pegado al plinto del dragón (pieza roja), a menos de 2 H; la cifra probablemente es demasiado grande. No se defiende; en 4c el rojo viene del remake y no hace falta.

## 3. Lectura de [R] del veredicto
- D1: tomada como «no es un criterio que muerda»: ninguna toma del remake vista supera el límite de billboards y la oclusión viene de masas sólidas y alturas. El rojo se modela como masa sólida con el pie en azul, sin billboards `always` (en v250 [U] ya había dicho «sin rojo»; esto lo aclara). Lectura de [R], a confirmar por [U]; el 4c informa los billboards sin umbral.
- Fallos por escena como clases de hueco (a clasificar por CC en 4c): 0206 = el plano trae un pasillo al fondo y el render cierra con muro (la regla no abre el fondo en la boca de un corredor); 0137 y 0202 = faltan las salidas/escaleras que la toma muestra (el plano viejo trae un solo paso donde el remake tiene dos); 0214 = sin lectura.
- El cambio de entrada (mapa viejo → terreno del remake) es la T20 de v263 («probar solo la mitad vestido con el mapa del remake como entrada»), ahora promovida a rama por decisión de [U]. NO sustituye la prueba del Ancla: el terreno queda dado en vez de derivado. Es un diagnóstico que separa dos preguntas: ¿se equivocaba el plano viejo? y ¿sabe el visor vestir un terreno correcto?
- Hallazgo del repo (VERIFICADO): el «mapa del remake» que existe es `rv_f2_minimaps_0143_0156_0202.png`, tres minimapas circulares (1304 × 420 en total) centrados en el héroe en 0143, 0156 y 0202. No hay mapa completo del remake en el repo. [U] puede aportar uno (pantalla de mapa del menú) si lo tiene.

## 4. Prompt 4c (`claude/stage_m6_paso4c_go.md`)
- P1 habitaciones (agrupar las 13 tomas, ubicar en el plano de CC; 0137 = 0202); P2 puntos de referencia leídos de todas las tomas de la habitación; P3 terreno como datos del visor, un archivo por habitación (mecanismo de la prueba de Capacidad del trono, PR #89); P4 render de las mismas 8 escenas con el héroe donde está en la toma; P5 tabla plano viejo ↔ remake (para fijar umbrales con datos).
- Criterios medidos: ≥ 2 tomas por habitación; 0137 y 0202 con el mismo dato; `src/` intacto; cada punto de referencia «dibujado / aproximado / no dibujado»; rojo sin billboards `always`; hash reproducible.
- Se entrega a [U] con `u_frames_dragon_room.zip` (3 fotogramas de [U] sin anotar, de la habitación del dragón). Las anotaciones de [R] (`topo_e202_v3.png`) no se pasan a CC: [R] las usa como oráculo al juzgar e202.
- 4b queda en pausa. Los dos ajustes (largo ≤ 5; `MIN_DIST_H`) quedan sin aprobar y sin uso; la tabla P5 dará datos para fijar el umbral de largo.
Qué no prueba el 4c: no es la prueba del Ancla ni la ciega (piso 3); el terreno lo lee CC de imágenes y [U] lo corrige en las hojas.

## 5. Pendiente
- [U]: pegar el 4c (con el zip de fotogramas); confirmar la lectura de D1; decir si tiene un mapa completo del remake del piso 2.
- Al llegar `p4c`: comprobar primero la tabla de habitaciones (0137 = 0202) y que héroe y cámara estén marcados; después los puntos de referencia contra las tomas.

► A132 · R1.3 · veredicto de [U] sobre el 4a: «el mejor batch», ≈ 50 % equivocado y ≈ 25 % muy equivocado; 0214 no calza, 0206 sin el pasillo del fondo, 0137 sin la salida hacia abajo (posición general bien), 0202 sin la escalera sur; CC no reconoce que 0137 y 0202 son la misma habitación («tuerto»)
► A133 · R1.3 · D1 según [U]: ninguna toma vista supera el límite de billboards, ni la más obstruida (dragón y escalera, cuya oclusión viene de masas sólidas y alturas); lectura de [R]: D1 no muerde y el rojo se hace como masa sólida con el pie en azul; los ajustes largo ≤ 5 (un caso) y `MIN_DIST_H = 2` (el héroe pasa pegado al dragón) no se defienden
► A134 · R1.3 · [U] pide un segundo pase con el terreno del remake y 2–3 tomas por habitación; [R] lo plantea como 4c (T20 promovida; diagnóstico de Capacidad, no la prueba del Ancla; 4b en pausa); el único «mapa del remake» del repo son 3 minimapas circulares (0143, 0156, 0202), no un mapa completo
