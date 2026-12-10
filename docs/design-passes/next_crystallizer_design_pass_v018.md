<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v18.md | created_at: 2026-10-29T10:12:37.283239Z -->

# Cristalizador HD-2D — pasada v18: hub estricto + Dioramas con pocket y tipo (mock V)

Pedido (06:49): (a) ser ESTRICTO con el footprint del mapa viejo en el hub (muros derivados del footprint como en Z y X; solo las salas de la cadena son terreno; los muros son "otra cosa"); (b) varios mocks: un hub no-Diorama con el centro crítico (fuente tipo Octopath) y Dioramas con pocket + tipo ("el tratamiento que le dimos"); (c) el flow depende de la composición (2 salidas = flow claro; Diorama completo = punto de interés propio; no-Diorama = el centro).

Throwaway: nada de esto entra al repo. Datos = pipeline real del viewer (EvoDun-Landmaker main 88a621d) ejecutado headless en Node, escena Balanced (terrazas 3, roomsMinCore 100, rRadius 5, minPlateau 120), stake [200,62], sub-objetivo [122,201], fin [47,75]. K1 = con sub-objetivo, K0 = sin.

## Imágenes (izquierda: mapa viejo visto desde arriba; derecha: traducción HD-2D, cámara pitch 30 / fov 30 / yaw 0)
- V1_hub_estricto_sala61.png
- V2_diorama_mirador_sala20.png
- V3_diorama_quebrada_sala66.png
- V4_diorama_cima_sala7.png
- V5_diorama_arena_sala53.png
- V6_diorama_isla_sala66.png
(Las PNG las tiene el usuario en el chat; la carpeta Drive solo recibe scripts y este README porque no puedo subir binarios.)

## VERIFICADO (ejecutado con datos reales)
1. **Hub = sala 61** (Ascension, 350 tiles). En K1 la cadena la visita dos veces: `…58>66>61>65>61>47…` (llega por el este desde 66, rama al sur a 65 —sub-objetivo— y vuelve, sigue al oeste a 47). Gates reales por vecino: 66 = 16 caras, 65 = 11, 47 = 8 (+4 caras abiertas sin gate); **58 (norte) = 0 gates y 25 caras bloqueantes (roomKind 1)**.
2. **Ninguna sala de la cadena tiene más de 3 vecinos conectados por gate** (K1: 64, 61, 21 y 20 tienen 3; K0: máximo 2). Un hub de "4 o 6 caminos" NO existe en la cadena actual: lo máximo real es una T de 3 salidas. Hub = sala visitada más de una vez (rama de sub-objetivo): 61 (2 visitas), 64 (4 visitas) en K1.
3. **Muros derivados del footprint (V1)**: terreno = solo tiles de salas de la cadena, con sus alturas reales. Cara de borde que bloquea (`S.roomKind` = 1) → muro fino sobre la cara (122 entradas de cara en el hub, contando por ambos lados los bordes entre salas; es el mismo concepto que `ascWalls` del repo). Cara con gate o abierta → puerta/camino. Tiles fuera de la cadena → masa de muro por dirección (antes de la columna de terreno = fondo alto, entre = lateral, después = frente bajo), la misma regla que en las secciones Z y X. Ya no hay 4 paredes puestas a mano.
4. **Centro crítico**: fuente en el centroide de la plaza, emblema en el suelo, 3 caminos (E, S, O) convergen en ella, el héroe está delante de la fuente; el norte (58) queda cerrado por muro con estatua. Planos: delante = camino y árboles (desenfoque), medio = plaza, fondo = muro + casas + niebla.
5. **Pasabilidad por la regla vieja** (BFS sobre tiles de cadena, cruzar un borde de sala solo si no es roomKind 1 o es gate): desde el centro del hub se llega a las salas [32, 35, 47, 51, 53, 58, 61, 62, 65, 66] dentro de la ventana; 58 solo rodeando, nunca directo (0 caras abiertas). Los muros salen de la misma regla de caras, así que son coherentes por construcción.
6. **Dioramas = plan real del corredor (D32), no inventado**: Mirador sala 20 (K0, corredor, 2 puentes, huella 484, hito en el eje del fondo); Quebrada sala 66 (K1, lateral, 1 puente, huella 534, `free.dir` [1,0]); Cima sala 7 (K1, hoja, 1 puente); Arena sala 53 (K1, corredor, 2 puentes, huella 191); Isla sala 66 (K0, **forzada** con `dioForce`: el planificador elige Mirador para esa sala en K0 y Quebrada en K1; Isla solo sale con rango Low).
7. **Método de orientación**: el plan NO se puede rotar a posteriori (el corte de cámara del bolsillo y el hito del Mirador dependen de `DIO_REF_YAW` / `pocketYaw`). El mock rota el mapa en pasos de 90° y RE-PLANIFICA con la cámara girada: Arena k=2 → yaw 180, Isla k=2 → yaw 180, Quebrada k=3 → yaw 90; tras re-planificar, k no cambia. Mirador y Cima k=0. Regla de rotación usada: Mirador = como planificado; Quebrada = lado de caída hacia la cámara (composición tipo sección X: muro al fondo, caída al frente); Cima = entrada→cumbre hacia el fondo (tipo Z); Arena e Isla = entrada→salida hacia el fondo (flow claro con 2 puentes).
8. Con la rotación sin re-planificar la Arena quedaba con el borde alto hacia la cámara (se vio en una primera pasada); con re-plan, el lado de cámara queda cortado como diseñó D29.

## NO VERIFICADO
- Calidad visual: props y texturas son placeholders; el cuenco de la Arena se lee como ladera marrón, no como anfiteatro; la Cima tiene poco contraste entre terrazas.
- Quebrada: aquí la entrada es por el fondo (por el lado de los muros) y el jugador camina hacia la cámara hasta el borde. La alternativa (caída al fondo, camino hacia la pantalla) no se probó; con muros del lado de la cámara el bolsillo tapa la huella.
- Pasabilidad en juego: solo se verificó la regla de caras, no un recorrido real dentro de Unity.
- `T.DIO_REF_YAW` es una constante global en el repo: yaw por sala exigiría pasarlo como parámetro del item (cambio de CC). En el mock lo muto por ejecución.
- Hub con 4–6 salidas: requeriría puertas a salas fuera de la cadena (cerradas/decorativas) o ampliar la cadena; no está decidido.
- Cámara dinámica (Y/Z por escena), rendimiento y diseño de props definitivos: no tocados.

## Decisiones que necesito del usuario
1. Hub: ¿aceptamos que el máximo real son 3 salidas (T), o se diseñan salidas decorativas/cerradas hacia salas fuera de cadena para llegar a 4?
2. Quebrada: ¿caída al frente (como la sección X aprobada) o al fondo?
3. Regla de dirección automática: entrada→salida (o entrada→meta) hacia el fondo, con re-plan por yaw de 90°. ¿Confirmas?
4. Pilares: descartados en V (los muros finos/masas reemplazan columnas); el pedido sobre antorchas se mantiene.

## Reproducir (scripts en esta carpeta de Drive)
`scene.js` (setup/plan del repo headless), `dumpd2.js <tag> <yaw>` (JSON de un Diorama), `dumpf.js` (caras de borde, gates y bloqueos de la cadena), `hd.py` (motor de render: painter + billboards + tilt-shift), `mockV_hub.py`, `mockV_dio.py <tags…>`. Requiere el clone del repo en /home/claude/evodun-landmaker; salida en la carpeta de trabajo.
