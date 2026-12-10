<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v189.md | created_at: 2026-11-10T02:58:16.494417Z -->

# Design pass v189 — toma 1 aceptada por [U]; la toma 2 pasa a ser un INTERIOR (sala del trono) (2026-11-09, ~23:58)

Etiquetas: [U] usuario · [R] revisor (yo) · [Repo] código/docs en el repo · [CC] informe de CC.

## 1. Qué dijo [U]
- 23:48: mandó 4 imágenes: el ejemplo `golden_door` recién abierto (objetos apagados: solo terreno y el borde del mapa a la derecha), el ejemplo con «Stage objects» encendido, una tercera configuración (rejilla de tiles, zonas de color, 406 muros en vez de 513, cámara más girada; no sé qué activó) y la captura 17.17. Pidió mi opinión.
- Mi lectura [R] (A027): composición de R (puerta, farol, fachada), F (copa y tronco) y G (camino) en su sitio; héroe a 0,12 como en el remake; sin vacío. Reservas: el seto de abajo a la derecha son elipses con borde apiladas (cubre casi un cuarto del cuadro), los tres escalones del terreno de B′ delante de la puerta (el remake es plano), columnas casi negras a la izquierda, cuatro óvalos verdes sobre el camino que no existen en el remake, y el remake muestra cuatro personajes (◇ T04).
- 23:52, DECISIONES de [U]: (1) la toma 1 está bien como toma dorada 1; los detalles no importan a este nivel, la composición resulta. (2) El ≈ 80 % de Dragon Quest ocurre en INTERIORES (cavernas, castillos y similares: su pan de cada día); los bosques son lo menor y no tienen tanto contraste entre primer plano y fondo para el encuadre. La toma dorada 2 TIENE QUE SER en otro ambiente.

## 2. Consecuencias [R]
- Se retira mi propuesta de re-aplicar `outline: false` a `golden_door` (commit 3): [U] dijo que los detalles no importan. `golden_door` no se toca salvo el estado de arranque del interruptor (`objectsOn`, ver §4).
- El prompt del bosque (17.01) queda DESCARTADO (sigue en el Proyecto, con una línea de encabezado que lo dice). `outline: false` ya no entra en el pedido: si una masa lo pide, va a la lista de huecos.
- El rumbo cambia en un punto del Ancla / Brújula: el escenario juez era Forest (exterior). Propuesta para el «commit» (NO aplicada al Ancla, necesita aprobación de [U]): Forest queda como toma 1 cerrada y el juez de la maqueta pasa a incluir interiores (toma 2: sala del trono; toma 3 candidata: cueva).

## 3. Elección de la escena [R] (capturas del remake que ya están en el repo, vistas una por una)
| Candidata | Tamaño | Contraste primer plano / fondo | Picado (a ojo) | Notas |
|---|---|---|---|---|
| Sala del trono, alfombra naranja (`r_20261029_054537_throne_room_orange`) | 1278 × 643 (≈ 2:1, como la toma 1), sin barra ni minimapa | Alto: masas de piedra gris enormes en los dos bordes (luma ≈ 0,31) contra alfombra (≈ 0,49) y suelo crema (≈ 0,64), trono al fondo, muro rojo | ≈ 35-40° ±8° | ELEGIDA. Castillo. Sin par de mapa viejo verificado (el rip del castillo NO es esta sala): terreno de relleno |
| Sala roja con columnas y antorchas (`r_20261029_054600_hall_torch_rows`) | 1132 × 620, limpia | Muy alto (columnas en los bordes, hileras de antorchas) | visiblemente más picada (≈ 50-60°) | Choca con Cam 6; queda para cuando [U] decida otra cámara |
| Cámara de la torre, remake del par (`p_..._192214_tower_hall`) | ≈ 671 × 387 con subtítulos y marcas | Alto (pilas de piedra enormes en las esquinas) | ≈ 30-35° | Tiene el par del mapa viejo (`tower_scenario`), pero es un fotograma de un video de terceros de baja resolución |
| Cueva con escalera (`r_20261029_214820`, `r_20261030_033931`) | 538 × 302 y 853 × 472, con minimapa | Muy alto (rocas oscuras en los bordes, centro iluminado) | ≈ 35° | Toma 3 candidata (cueva); baja resolución, sin par verificado |
Lecturas a ojo, sin medir. La más decisiva: el picado de la sala del trono (baldosas ≈ 0,6 de alto sobre ancho cerca del grupo) frente a los 25° de Cam 6. Se lo pido a CC como lectura y NO se cambia la cámara: «Cam 6 se queda salvo que necesites otra para el encuadre» es de [U] (00:22); si CC concluye que es imposible, para.

## 4. Prompt `stage_m3_m4c_toma2_trono_go.md` (enviado)
- D1 `objectsOn: true` del ejemplo (ausente = apagado); se AUTORIZA cambiar UNA aserción de `test_golden_ui.js`; cualquier otra expectativa que cambie: PARA.
- D2 herramienta parametrizada `--shot door|throne`, `door` byte a byte igual.
- D3 suelo: valle plano de B′ como relleno, sin tocar sus datos; huella del cuadro en tiles calculada por CC.
- D4 cámara: Cam 6 se queda; CC mide el picado de la captura y reporta qué composición se pierde.
- Lectura nueva de CONTRASTE (lo que [U] pide de esta toma): luma media en cinco cajas (P izquierda, P derecha, alfombra, suelo lateral, franja de arriba) y sus cocientes P/alfombra, suelo/alfombra, arriba/alfombra, con las mías del remake (0,64 / 1,30 / 0,69) para contrastar; más `voidShare` y `blockedShare`.
- Lista de huecos esperada: pieza suspendida (araña), suelo de baldosas, alfombra con motivo, estrado como suelo elevado, brillo de velas, degradado de profundidad.
- Mi lectura de la captura (fracciones, ±15 %): héroe pies ≈ (0,50, 0,64), alto ≈ 0,10; alfombra ≈ 7 H en la fila del héroe, borde superior fy ≈ 0,295; estrado x 0,41-0,58, fy 0,28-0,44; masas P x 0-0,14 y 0,86-1,0 desde fy 0,30; columnas medias con base en fy ≈ 0,64; muro del fondo fy 0-0,20.

## 5. Pendientes y dudas abiertas
- [U]: la tercera imagen (¿qué activó?); aprobar o editar el cambio de Ancla propuesto en §2 cuando pidas «commit»; las 7 sugerencias de Ancla anteriores; «guardar» (A013-A028 sin pasar al Estado vigente); repo público → privado (T02).
- Despliegue de Pages de #82 fallido (causa sin investigar).
- ◇ T04 figuras de grupo (4 personajes) como pieza `always`. ◇ T05 cámara de interiores: las salas (trono ≈ 35-40°, sala roja ≈ 50-60°) están tomadas más picadas que Cam 6; decidir con [U], cuando la toma 2 reporte lo que se pierde, si hace falta un preset de interior (Cam 8 estaba postergada).

► A028 · R1.1 · [U] acepta la toma 1 y pide la toma 2 en INTERIOR (80 % de DQ es interior; el bosque no da contraste primer plano / fondo); elegida la sala del trono (054537) y escrito su prompt, con lectura de contraste P / alfombra / suelo como control nuevo.
