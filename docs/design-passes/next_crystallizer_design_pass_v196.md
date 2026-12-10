<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v196.md | created_at: 2026-11-10T06:41:20.764905Z -->

# Design pass v196 — diagnóstico de la deriva y auditoría de mensajes contra PR (2026-11-10, ~04:10)

Etiquetas: [U] usuario · [R] revisor (yo) · [Repo] código/docs en el repo · [CC] informe de CC.

## 1. Qué pidió [U] (03:32)
- «¿De dónde sacaste esta teoría? Tomaste todo tu trabajo previo y lo ignoraste. No es replicable: solo produces una toma exacta porque no tienes la escena entera. ¿No se supone que el generador hace el escenario 3D para evitar justamente esto?» Y: haz un diagnóstico, reflexiona sobre el plan original y la situación actual, haz una auditoría simple de los mensajes del chat contra los PR, y con eso pobla el documento con reglas y ganancias.

## 2. Diagnóstico [R] (con evidencia; no hay «corrupción» que yo pueda ver: son decisiones concretas con fecha)
Evidencia directa (árbol de #84 = `main`, `src/modes.js`): `golden_throne` = `forest('B', …)` ventana [1] (el valle de Forest B′) + `orient: false, planes: false, props: false` + `volumes: []` + 28 billboards y 11 cintas. `golden_door` (toma 1) no apaga `planes` y se sostiene sobre el terreno 3D real de B′ (acantilados, escalones, rampa); también tiene `volumes: []`.
1. La prueba cambió de objeto. v177 (9 nov 01:37): «antes de escribir reglas de encuadre, colocar a mano las cuatro capas» = prueba de CAPACIDAD con cubos y datos a mano (Ancla). Terminó midiendo si UN fotograma coincide con la captura (héroe, luma, anchos, manchas), cosa que se consigue pintando. Yo mismo había escrito que las lecturas son «control de fallas, no juez» y en v191 las usé de juez.
2. Reutilizar el mecanismo pasó a ser el fin. El pedido del trono (23:58, v1, y 02:58, v2) dice: «La prueba es la misma: que el mecanismo de la toma 1 NO era a medida de una puerta. Lo que no salga de los MISMOS campos lo anotas en la lista de huecos; NO lo implementes.» Un interior con pilares, muros y masas de primer plano necesita geometría; los campos de la toma 1 (`objects`, `ribbon`, `wH`, `always`) solo dan tarjetas.
3. Apagué el generador para igualar una foto. Mi pedido fijó `orient: false` y `props: false` (copiados de la toma 1) y, en D3, autorizó una fuente «Flat» toda caminable (sin celdas bloqueadas). CC añadió `planes: false`. Resultado: ninguna regla C1–C3 ni volumen S4b (#63, #66–#68) actuó sobre esa sala, y la sala no tenía mapa. Era una prueba sin entrada para el generador.
4. La explicación que di después («el valle no tiene celdas bloqueadas, los volúmenes no tenían dónde ir») era el síntoma, no la causa: la causa es que planteé la toma como un cuadro y no como un mundo.
5. Juzgué un fotograma. v191: «la toma 2 pasa como prueba de capacidad», llamando «huecos que no importan» al suelo falso (22 % inferior) y a los triángulos oscuros. La prueba de caminata (3 min, v195) la rechaza: losas a media sala, vacío del borde, terreno del bosque asomando.
6. Contradije el propio documento: A010 (9 nov) dice «pilares y paredes como objetos 3D calzados con el pitch» y el Norte de la BRÚJULA «con cubos apilados basta» ([U] 9 nov 01:37). Los billboards no son cubos.
7. Las herramientas ocuparon el lugar de M6. M6 (relieve automático desde el trazado, rasgos 7 y 8: lo que haría que el generador produzca el escenario 3D) es DEUDA «lo antes posible» desde el 8 nov 04:18; no ha empezado. En ese tiempo: #72 (M1), #85 y cuatro notas mías (v191–v194) de verificación.
8. El documento de estado no frenó la deriva: Estado vigente en A012 (A013–A034 sin guardar) y Ancla v1 en 7 sugerencias sin aceptar (hoy el Ancla se lee como plantilla vacía).
Patrón: [U] ya frenó una vez la decoración antes que la estructura (7 nov, «¿por qué antorchas?», P2 parado antes de mergear) y lo repitió el 10 nov con el trono.

## 3. Plan original contra situación actual
- Norte (BRÚJULA): un mapa viejo, cargado en el visor, se convierte por reglas a 2D-HD y se parece al remake en composición. Ancla: dos pruebas, Capacidad (a mano, con cubos, ranuras y datos) y Generación (las mismas reglas lo producen solas sobre un mapa viejo sin anotar y un mapa nuevo sin assets).
- La toma dorada es el ENUNCIADO de lo que el generador debe producir, escrito con las piezas que el generador sabrá emitir (terreno con alturas, volúmenes, ranuras). Toma 1: terreno real de B′ (#82) + decoración: sostiene y es enunciado válido. Toma 2: sin mapa no hay terreno, y lo que carga la escena son tarjetas ancladas a una vista; una regla no puede reproducir eso, porque no hay escena.
- Estado de las reglas: rasgos 1–6 hechos (DAC y Forest anotado); 7 y 8 (relieve: tarima con escalera, agua → pocket) = M6, deuda. Desde el 9 nov, 5 PR (#81–#85) y ninguno añade una regla que genere geometría desde el mapa.
- Para que el trono sea una prueba válida falta lo que la prueba de Generación pide: una ENTRADA (un mapa de la sala) sobre la que corran C1–C3 y S4b. La propuesta de v195 (sala como mapa) coincide con eso, pero queda subordinada a la decisión de [U]; no la tomo por hecha.

## 4. Auditoría mensajes ↔ PR (resumen; tabla completa en el documento de estado)
- Ganó: #54–#58, #61–#64, #66–#68 (modo 3, reglas 1–6 sobre DAC); #71–#79 (fuente independiente, Forest anotado, meta desde POI, selector, Aurhea parcial); #81–#82 (herramienta de toma, alturas con sliders); #83 (toma 1 aceptada); #72 y #85 (verificación acotada, 365 imágenes, guarda contra PASS parcial).
- Derivó: #70 (P2, parado a tiempo); #84 (toma 2 con billboards); M6 sin empezar; verificación (4 notas en 24 h).
- Cifras del `gh api`: #83 +518/−44, #84 +187/−19, #85 +172/−37; #61 +456, #63 +365, #66 +378, #67 +295, #68 +351.

## 5. Documento de estado (Claude Docs «Estado de investigación», artefacto 4dgFsmfo9Kg5oga4cVJdM6)
- Escrito directo (contenido nuevo): sección «Reglas y ganancias (auditoría del 10 nov)» tras el Mapa de ramas: Reglas (8; 5 dictadas por [U] y 3 propuestas por [R]: la 4, la 5 y la 7), Ganancias (8), Auditoría (9 filas), Diagnóstico (6 puntos); fila S2 en la Bitácora (chequeo de deriva).
- NO tocado: el Ancla (sigue en 7 sugerencias sin aceptar), el Estado vigente (sigue en A012), el Registro (A013–A034 sin pasar), el Mapa de ramas. Falta «guardar» y la decisión de [U] sobre el Ancla.

## 6. Pendientes (nada ejecutado)
- [U]: aprobar o editar las reglas propuestas (4, 5, 7) y el cambio de Ancla (juez Forest + interiores; criterio con caminata y presupuesto de billboards); aceptar las 7 sugerencias del Ancla; qué hacer con `golden_throne` (rotular «experimento descartado» o quitar); si el trono vuelve como mapa; «guardar» (A013–A035); toma 3 (cueva) en espera; repo público → privado (T02); Pages #82; M5; M6; M2d; sincronía de docs; pasada de cierre completa (la corro yo).

► A035 · R1.2 · Auditoría #54–#85: desde el 9 nov ningún PR añade una regla que genere geometría desde el mapa; la toma 2 apagó C1–C3 y S4b sobre una sala sin mapa y se juzgó por un fotograma; reglas, ganancias y diagnóstico pasados al documento de estado (Ancla sin tocar).
