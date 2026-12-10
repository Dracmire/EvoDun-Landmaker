<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v290.md | created_at: 2026-11-14T21:01:47.142475Z -->

# Design pass v290 — veredictos de [U] sobre las hojas del 4f, hotspot redefinido, islas con bordes correctos y la 2.ª cámara (2026-11-14, tras el mensaje de las 17:58)

Etiquetas: [U] usuario · [R] revisor (yo) · [CC] informe de CC · [Repo] código en el repo (solo lectura).

## 1. Qué llegó (17:58): veredictos de [U], resumidos con fidelidad
Las notas son sobre la composición de cada hoja del 4f (datos del 4e-2) con sus bandas y su hotspot.
- **0137 — 6/10 («al menos»).** [CC] insiste en algo que la imagen no muestra: la toma tiene la estatua del dragón y su base en la banda 1, la escalera lateral izquierda en la banda 2 y la baranda en la banda 3; sigue sin arreglarlo. El hotspot es la colocación del héroe por diseño: debe estar en el pentagrama de la banda 2, y CC lo dibujó sobre el fondo; por naturaleza un hotspot es una zona transitable. La banda 4 es una vista en perspectiva de otra sala (todo el dungeon está conectado); como no la dibujó, «está bien» para su lógica autocontenida. En resumen: estatua mal puesta, escalera ausente, hotspot equivocado; proporciones y todo lo demás bien.
- **0149 — 8,5/10.** Mejor: el área de flujo está bien definida, la relación héroe / escena es buena, y el muro del fondo es una mejora porque por fin reconoce el fondo de la toma como sólido. Detalles: (a) los pilares del primer plano se ven llegar hasta abajo, y eso importa porque la escena tiene allí una baranda como raíz de los pilares (un escalón sobre lo intransitable): el encuadre probablemente va más alto, para que no se vea la base de los pilares; (b) los pilares de la toma son más delgados (≈ 1 héroe de ancho); el fondo sirve para separar el espacio en la lógica autocontenida, pero lo real debe mostrar la sala de atrás; (c) el hotspot está bien pero es siempre una zona transitable: un paso a la derecha y uno hacia el fondo, y debe contener el cofre rojo (el POI). «Está a un paso de su lógica autocontenida.»
- **0143 — 2/10.** No cambió nada; está mal: la escalera mira al héroe; el camino de flujo completo es escalera → héroe → lado izquierdo de la sala, y el centro de ese camino es el hotspot. «Como está tan mal, no sé cómo criticarlo.»
- **0156 — 8/10.** Las bandas y el hotspot están bien; le faltan piezas como composición pero es sólida.
- **0202 — 8/10.** El hotspot es posiblemente bueno; lo subiría al centro de la escalera, pero «no es una máquina de precisión», así que hotspot y bandas funcionan. La escena sigue teniendo dos escaleras laterales y una estatua en vez de escalera – estatua – escalera.
- **0206 — 5/10.** Mal: el hotspot es el pentagrama / hexagrama central del suelo (llamativo), porque la escalera está al fondo; normalmente los hotspots son relativamente centrales salvo que haya un POI (en 0202 el hotspot es la escalera porque la imagen la encuadra al centro). La composición está mal: las murallas son tan altas que no se ve más allá, y la escalera central está flanqueada por pilares, que aquí quedan separados.
- **0204 — 10/10, «debería ser AOK».** El hotspot está mal: la dirección de la sala está alineada con el hotspot, aquí el centro entre los pilares; la escalera es solo una banda de fondo posterior. El héroe fluye por el centro y el hotspot se asienta alrededor, en el pasillo que forman los pilares.
- **0214 — sin comentario.**
- Media de las 7 puntuadas: 6,8 (calculada por [R]: 6 + 2 + 8,5 + 8 + 8 + 10 + 5 = 47,5; 47,5 ÷ 7).
- **Islas.** [U]: «no me molesta que CC quiera generar islas para no tener que intuir el resto de las habitaciones, pero entonces necesita dejar las murallas y parapetos igualmente con la visibilidad propia; si no, en vez de generar una isla se convierte en simplemente una habitación distinta, es como aumentar el zoom y hacer un mugshot, no sirve por principio; si lo va a aislar, entonces los bordes tienen que ser correctos».
- **2.ª cámara.** «Claramente no aplicó la 2.ª cámara.»

## 2. Lectura de [R]
VERIFICADO: la planta del 4f es un esquema dibujado por script desde los datos (no el render del visor); en 0156 la planta dibuja muros azules alrededor de la sala y el render no muestra muro del fondo (a la vista en la hoja): uno de los dos está mal y solo un render desde arriba lo diría.
Errores de [R] que explican parte de lo que ve [U]:
1. El hotspot del prompt del 4f («donde hay un POI o el área más grande enmarcada») es el de [R]; [U] lo define como zona transitable y alineada con el flujo. CC aplicó mi definición.
2. [R] puso la banda vacía de arriba como defecto principal (A199 / A200) y propuso el 4g A / B / C / D para rellenarla; [U] dice que, con los bordes correctos, esa banda no dibujada es aceptable. El 4g así planteado queda sin objeto como primera prueba.
3. [R] descartó la Cam 5 (A200) porque el esquema del script «basta»; es un error: el esquema muestra clases del dato, no lo que dibuja el visor (caso 0156), y la 2.ª cámara de [U] es una vista real desde arriba junto a la principal.
HIPÓTESIS de [R] (sin probar):
- La planta sirve también como canal con [U]: en planta se ve sin perspectiva si «la escalera mira al héroe» o el camino de flujo, que es justo lo que [U] no sabe criticar en 0143 sobre la vista en perspectiva.
- Las 7 notas dan la línea base para la prueba de T26: 0204 (10), 0149 (8,5), 0156 (8) y 0202 (8) son las escenas donde medir el efecto de planos o exageración, no las de 2 y 5.
- 0137 y 0202 son el mismo dato (F, 2 posiciones del héroe): la estatua y la escalera mal puestas explican 6 y 8; lo que [U] pide para F está en bandas de la hoja 0137 (estatua y base: banda 1; escalera lateral izquierda: banda 2; baranda: banda 3).

## 3. Propuesta para el 4g (sin prompt escrito; espera a [U])
Una pasada de CC (sesión actual; sin bifurcar):
1. 2.ª cámara real: el render del visor desde arriba (Cam 5; si no sirve en su base, PARA y lo dice; no la sustituye por un esquema) junto a la principal; el esquema solo como superposición (cuadrícula, huella, hotspot).
2. Hotspot por escena según [U] (zona transitable, central salvo POI que contiene, alineado con el flujo): 0137 el pentagrama de la banda 2; 0143 el centro del camino escalera → héroe → izquierda; 0149 un paso a la derecha y uno al fondo, con el cofre; 0156 como está; 0202 el centro de la escalera; 0204 el eje del pasillo entre los pilares; 0206 el pentagrama central; 0214 sin cambio (sin juicio).
3. Auditoría de bordes (nueva regla de las islas): por borde visible, tipo (muro, parapeto, baranda, escalera, vacío), altura en toma y en render, y si se ve por encima o tapa.
4. Reparaciones solo donde [U] las dijo: 0137/0202 (F: estatua y base en la banda 1, escalera lateral izquierda en la banda 2, baranda en la banda 3, y escalera – estatua – escalera en 0202); 0206 (murallas más bajas para ver más allá, pilares junto a la escalera central); 0149 (encuadre más alto sin ver la base de los pilares, pilares ≈ 1 héroe de ancho, cofre en el hotspot; es un cambio de cámara pedido por [U] solo en esta escena). 0204 y 0156 no se tocan. 0143: sin reparar todavía; CC dibuja en planta lo que entiende de la toma (escalera, héroe, lado izquierdo, flecha de flujo) y [U] lo corrige sobre la planta.
5. Informe: cada punto HECHO / NO HECHO.
Después: probar T26 (planos o `exag`) sobre las escenas ≥ 8 y decidir la bifurcación.

## 4. Pendiente
- [U]: confirmar el 4g (o cambiarlo); 0214 (sin juicio); si «escalera – estatua – escalera» en 0202 significa la estatua en medio de dos escaleras; en 0149 qué hacer con el cofre (¿se dibuja?); #91 / #92 solo cuando se bifurque.
- «guardar»: el Registro está guardado hasta A188; A189–A204 y T27 pendientes.

► A201 · R1.3 · veredictos de [U] sobre las hojas del 4f (composición sobre el dato del 4e-2): 0204 10/10 (con el hotspot mal), 0149 8,5, 0156 8, 0202 8, 0137 6, 0206 5, 0143 2; 0214 sin comentario; media de las 7 = 6,8 (calculada); el detalle por escena está en la nota v290
► A202 · R1.3 · [U] corrige el hotspot: es SIEMPRE una zona transitable (la colocación del héroe por diseño), relativamente central salvo que haya un POI (que contiene) y alineada con la dirección del flujo de la sala; no es un elemento del fondo: 0137 el pentagrama de la banda 2, 0143 el centro del camino escalera → héroe → izquierda, 0149 un paso a la derecha y uno al fondo con el cofre rojo, 0202 el centro de la escalera, 0204 el eje del pasillo entre los pilares, 0206 el pentagrama central; el hotspot del prompt 4f («POI o área más grande enmarcada») era de [R]
► A203 · R1.3 · [U]: las islas valen (la banda 4 de 0137, una vista en perspectiva de otra sala, no dibujada «está bien» para la lógica autocontenida) pero los bordes (murallas, parapetos) deben conservar su visibilidad propia; si no, es «una habitación distinta», como un zoom tipo mugshot; «si lo va a aislar, los bordes tienen que ser correctos»; la banda alta vacía deja de ser el defecto principal (corrige A199 / A200 de [R]) y la prueba A / B / C / D de relleno del 4g pierde su objeto como primera prueba
► A204 · R1.3 · [U]: CC «claramente no aplicó la 2.ª cámara»; [R] lo constata (la planta del 4f es un esquema de script, no el render del visor; M4 sin hacer; en 0156 la planta dibuja muros y el render no muestra muro del fondo) y retira su descarte de la Cam 5: la 2.ª cámara es el render real desde arriba junto a la principal, con el esquema solo como superposición, y sirve también para que [U] corrija la disposición en planta (caso 0143)
