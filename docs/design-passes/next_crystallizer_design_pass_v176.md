<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v176.md | created_at: 2026-11-09T03:30:00.766269Z -->

# Design pass v176 — Análisis del encuadre («Marco», M4c): qué hace el remake, qué tiene el visor y qué falta (2026-11-09, ~01:00)

Etiquetas: [U] usuario · [R] revisor (yo) · [Ref] material de referencia · [Repo] código/docs en el repo · [CC] informe de CC.

## 1. Qué dijo [U] (00:22) y respuestas
- «1 — no veo por qué cambiarla a menos que digas que necesitas la otra cámara para ajustar el encuadre». **Respuesta [R]: NO la necesito.** Cam 6 se queda (pitch 25 / FOV 30). Lo que el encuadre pide (guía, masa de fondo, oclusores) se coloca igual con cualquier picado; la cifra está en la sección 2.
- «2 — necesitamos análisis». Es este documento. No abre ningún PR: el paso «Marco» (M4c) sigue pendiente de [U]; el Paso 0 (solo informe) queda listo en `stage_m3_m4c_step0_go.md`.

## 2. ¿Hace falta otra cámara para cerrar el fondo? Medido [R]
Toma del juez de Aurhea (héroe en fx 0,5 / fy 0,59, yaw 0), sonda mía sobre `makeCam` y el mismo código de `stage_readings.js` (reproduce el barrido de v173: banda abierta 26,7 % a 25° y 5,5 % a 40°). Pregunta: ¿cuánta masa vertical hace falta para que su cima llegue a la fila 0 del cuadro?

| | Cam 6 (25°) | 40° (solo INFO) |
|---|---|---|
| Borde lejano de la rejilla (a 20,5 tiles = 10,2 H del héroe), fila de su base | 0,267 del alto | 0,055 |
| **Masa necesaria ahí para cerrar M3a** | **3,06 H** (6,1 tiles) | 0,68 H |
| Orilla lejana del lago (a 10,5 tiles = 5,25 H del héroe), fila de su base | 0,463 | 0,325 |
| Masa necesaria en la orilla lejana para llegar al borde de arriba | 4,24 H | 3,30 H |

Lectura: con Cam 6 el cierre cuesta una masa de ≈ 3 H en el borde de la rejilla (o ≈ 4 H sobre la orilla), no un cambio de cámara. 3 H es, por casualidad de la hipótesis, la `wallH` de `planes` (3 H); lo que `planes` no hace en Aurhea es ponerla en el borde de la rejilla (su anillo es de 8 tiles alrededor de la huella de la sala y la pared es de 2 tiles de fondo). Lo que sí cuesta Cam 6, y ya estaba aceptado (v175): la orilla lejana queda en el 46 % de la altura del cuadro (M8b 0,38 H contra 1,7 H de la foto), así que el lago se ve más corto y más cerca del héroe. Eso es una consecuencia de la cámara decidida [U], no se arregla con encuadre.

## 3. Análisis del remake: las cuatro capas [Ref]
Material: 17 capturas de juego de `refs/dq3/remake/` (el mapa del santuario no cuenta) y el Short de YouTube de v174. A OJO, sin medir píxeles: n = 17 capturas elegidas por [U] (son las bonitas, no una muestra al azar), así que sirven para describir un patrón, no para estimar frecuencias.

Capas (de cerca a lejos): **P** primer plano (recorte en las esquinas, a veces desenfocado) · **G** guía (muro, alfombra, camino de otro color, hilera de props) · **R** ruta y meta · **F** fondo cerrado (nunca se ve el vacío).

| Captura | P | G | R (ancho de ruta a ojo) | F |
|---|---|---|---|---|
| salón del trono azul | débil (borde de alfombra) | alfombra con greca + pareja de braseros | trono; ≈ 4–5 H | cortinas y paneles |
| salón del trono naranja | pilares recortados abajo, arañas arriba | alfombra con ornamento + parejas de velas / estandartes | trono; ≈ 4–5 H | cortinas, estandartes |
| sala de antorchas (hall_torch_rows) | columnas enormes arriba, braseros grandes abajo | suelo ornamental + 2 hileras de antorchas (≈ 8 parejas visibles) | fondo del pasillo; ≈ 4 H | cerrado |
| jardín / puente | arbustos en las dos esquinas de abajo + postes de valla | anillo de piedra + puente + parejas de postes | puente; ≈ 4 H | agua y árboles |
| cueva torre de roca | espinas de roca en esquinas | cornisa iluminada | torre | roca / oscuridad |
| cripta calaveras | muros laterales | escalera + pareja de calaveras | luz al fondo | cerrado |
| cueva escaleras (2) | rocas oscuras grandes arriba y abajo | escalera alumbrada | — | roca |
| cueva sendero antorcha | roca abajo | diagonal alumbrada | — | roca |
| bosque sendero babosa (+ diálogo) | arbusto grande abajo-izquierda | camino de pasto claro con ribete de follaje | babosa; ≈ 3,5 H | follaje cierra arriba |
| árboles morados | troncos y copas | hilera del grupo (débil) | — | copas |
| bosque orbe | frondas desenfocadas abajo | rayos de luz + flores | orbe | cerrado |
| llanura A / B / C | **masa de follaje gigante y desenfocada, 25–40 % del cuadro** | bifurcación de camino de tierra | roca, barril como acentos; ≈ 3–4 H | masa de árboles arriba |
| estanque / península | orilla de pasto abajo (desenfocada) | la península con el grupo en columna | orilla lejana con cascada; ≈ 3,6 H (medido en v173) | labio de la orilla lejana + árboles |

Resultado [R]: las cuatro capas aparecen en 15–16 de 17. Lo que más se repite:
1. **La guía es SIEMPRE un cambio de material que dibuja la ruta** (alfombra, grecas, pasto claro contra oscuro, tierra), de 3–5 H de ancho. Los props flanquean esa línea en parejas que se achican con la profundidad (antorchas, velas, postes, braseros); en el bosque el ribete de follaje hace de pareja.
2. **El primer plano no es decorado: es recorte.** Siempre hay algo grande, cortado por el borde inferior o superior, en una o las dos esquinas de abajo (pilar, brasero, arbusto, masa de follaje, roca). En exteriores es orgánico y desenfocado.
3. **El fondo siempre está poblado hasta el borde de arriba** (cortinas, copas, roca, labio de orilla más árboles).
4. La meta o el acento (trono, torre, orbe, roca, cascada) está en el eje, al final de la guía.

## 4. Mis propios mocks contra el visor [R]
(`mockT_Z_room14.png` y `mockT_X_room44.png` del Project; mis mocks v41–v44 de Aurhea; captura actual del visor en `shots/m4/`.) Rige la regla 2 de la brújula: el juez es la toma emparejada, no el mock; el mock es receta.

| Capa | Mock T (sala 14) | Visor hoy: sala 14 | Visor hoy: Aurhea (juez) | Remake |
|---|---|---|---|---|
| G línea guía | alfombra roja con línea amarilla que sigue la ruta hasta la meta | **nada: la ruta (`props.js` `path`) es dato, no se dibuja** | nada | cambio de material, 3–5 H |
| Parejas de props | parejas de antorchas que se achican | **existen** (`props.js`: lámpara 1,2 H, 1 H a cada lado, cada 4 filas) pero son marcadores con etiqueta sobre un suelo terraceado de un solo color: se leen sueltas | 2 lámparas cerca de la meta | parejas |
| Lateral | columnas con barritas (v76) | bloques oscuros lisos de 3 H (`planes` SIDE) | 2 bloques lisos **sobre la orilla** | columnas / follaje |
| P oclusor | una columna recortada en el borde izquierdo | ninguno a propósito; las columnas SIDE caen donde caen | las 2 columnas de la orilla **hacen de oclusor sin querer, en las dos esquinas de abajo** | recorte grande, orgánico en exteriores |
| F fondo | pared de fondo + meta dorada | pared de fondo de `planes` (3 H) ✅ | **nada: 26,7 % vacío** | cerrado |
| Meta | panel dorado al final | fuera de cuadro en la 14 (M4: distancia, no encuadre) | monolito gris en cuadro | acento |

Dos cosas que me enseña la comparación:
- **Los pilares de Aurhea tenían la POSICIÓN correcta y el OBJETO equivocado.** En el estanque del remake el primer plano también ocupa abajo (la orilla de pasto, cortada y desenfocada por el borde inferior), y en el bosque y la llanura es follaje; no es una columna. La regla de ranura («algo alto recortado en las esquinas del primer plano») se conserva; lo que cambia es la clase de pieza según el tema (sala: pilar; exterior: follaje o roca). Decidir la clase por tema es utilería: queda congelada (v51) con marcadores de ranura; la ranura sí es composición.
- **El ritmo de parejas YA existe y mi v175 se equivocó al decir que faltaba.** Lo que falta de mi mock T es (a) la línea guía dibujada, (b) que las parejas se lean como parejas (hoy están sobre terrazas de varias alturas y con etiqueta), (c) la apariencia de las columnas (pulido).

## 5. Qué hay y qué falta en el visor [Repo]
- Hay: `props.js` (ruta por el eje de la sala, parejas de antorchas, meta, pilares de puerta), `objects.js` (billboards; clases `banner`, `lamp`, `shrub`, `pillar`, `landmark`), `planes.js` (pared de fondo 3 H, columnas SIDE 3 H cada 3 filas, rebaje FRONT; el agua nunca se clasifica desde M3b).
- Falta, en orden de lo medible:
  1. **Fondo fuera de las salas** (Aurhea, Forest): masa ≥ 3,1 H en el borde de la rejilla (o ≥ 4,2 H sobre la orilla lejana). Lectura que ya existe: M3a. Rasgo 3.
  2. **Línea guía dibujada** sobre la ruta (3,5 H de ancho si la ruta lo permite). Lectura nueva a definir (propongo G1). Rasgo 4 / guía.
  3. **Props de borde orgánicos** (`shrub` ya existe como clase; nada lo coloca) con la misma regla de parejas que las antorchas.
  4. **Oclusores de primer plano**: dos ranuras en las esquinas de abajo del cuadro (propongo O1).
  5. Que `planes` no ponga columnas en orillas de agua (hoy las pone: son las 2 de la toma del juez).
- NO es encuadre (queda fuera, pulido o su propio paso): apariencia de las clases (colores, etiquetas, barritas), desenfoque de profundidad, niebla, M4 (meta en cuadro: es distancia), M8b / orilla lejana (cámara), M5b de Aurhea (ancho de ruta: M4b-1, receta P3a).

## 6. Propuesta [R] para M4c «Marco» (pendiente de [U]; reinterpreta los rasgos 3 y 4: regla 3)
Principio: solo COLOCACIÓN sobre datos que ya existen (`S`, `path`, ranuras), con piezas de las clases actuales; no se afina apariencia (regla 6); cada PR dice qué rasgo avanza (regla 1); el juez es la toma emparejada (regla 2).

| Sub-paso | Qué hace | Rasgo | Lectura (hipótesis [R]) | Cuánto |
|---|---|---|---|---|
| **Paso 0** | solo informe de CC: inventario, reproducir mis cifras, medir en las 3 salas y en Aurhea, proponer el reparto | — | — | 0 código |
| M4c-a Fondo | masa de fondo en el borde de la rejilla (y/o orilla lejana) para exteriores; sin columnas de `planes` en agua | 3 | M3a «cerrado» en la toma del juez de Aurhea (hoy 26,7 %) | pequeño; el que tiene prueba clara |
| M4c-b Guía y parejas | dibujar la ruta como cinta de suelo (ancho = min(3,5 H, ancho de la ruta)); parejas simétricas en la misma fila; props de borde (`shrub`) en exteriores con el mismo ritmo | 4 | G1: la cinta cubre ≥ 80 % de las filas de la ruta dentro del cuadro; ancho 3–5 H cuando la ruta lo permite | mediano (el suelo: ¿hay gancho de decal?) |
| M4c-c Primer plano | 2 oclusores (uno por esquina de abajo, 2–3 H, recortados por el borde) por toma, con clase por tema (`pillar` en sala, `shrub` grande en exterior) | 4 | O1: ≥ 1 oclusor cuya proyección toca la banda inferior (≥ 70 % del alto) en cada esquina exterior (< 25 % o > 75 % del ancho) y no tapa al héroe | mediano; riesgo de tapar al héroe |
Orden recomendado: commit 3 de #81 → **Paso 0 de M4c** → M4b-1 (ancho de ruta, parámetro de `derive_roles.py`) → M4c-a → M4c-b → M4c-c → M5. M4c-a y M4b-1 son independientes y los dos cierran el juez de Aurhea.

Riesgos que el Paso 0 debe despejar: (1) los oclusores están anclados al mundo y la cámara sigue al héroe: ¿se pueden poner por regla de ritmo (alternando lados cada N filas) en vez de «en la esquina»?, (2) ¿un billboard de 3–4 H dibuja bien detrás / delante del terreno y del héroe en el orden actual?, (3) ¿hay un gancho para dibujar un decal de suelo sin tocar `render.js` compartido con los modos 1 y 2?, (4) ¿cambia algún hash de `dist` / `regress`?

## 7. Correcciones
- v175 §4 (punto 2): «ritmo de props en pares» NO falta; ya existe en `props.js`. Lo que falta es la guía dibujada y que las parejas se lean (§4 de este documento). Nota añadida al final de v175.
- v175 §2: «el barrido de picado de v173 queda como nota»: confirmado; el cierre de M3a con Cam 6 se resuelve con masa (§2), no con picado.

## 8. Abierto
- [U]: ¿abrimos M4c con el Paso 0 de solo informe? (el prompt está listo; no toca nada). ¿De acuerdo en que «Marco» reinterpreta los rasgos 3 y 4 como colocación? Pegar `stage_m3_m4a_c3_go.md` a CC (sigue pendiente); mergear #81 tras el commit 3; capturas A / B / C de Forest en el mapa viejo (opcional); A vs B de alturas; repo público → privado; GitHub Pages.
- Fotos y composiciones con material de terceros: no van al repo (las hojas de contacto de este análisis quedan en el scratchpad).
