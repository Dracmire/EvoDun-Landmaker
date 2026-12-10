<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v6.md | created_at: 2026-10-29T06:01:05.685465Z -->

# HD-2D zona de interés: pase v6, referentes side-scroller (2026-10-29)

Sigue a `claude/next_crystallizer_design_pass_v5.md`.

## 1. Respuestas del usuario (02:58)
1. Una sola superficie por casilla, sin superposición en la v1: confirmado. Razón: HD-2D es famoso por convertir mapas viejos de RPG (básicamente planos) a este estilo.
2. Probar la hipótesis con un mock, y mostrarlo (hecho abajo; ver limitación).
3. Conectores (puentes, pasos) como piezas puestas a mano / sobre bordes elegidos: confirmado. Los RPG viejos tenían terreno generativo, pero los puentes y pasos se colocaban a mano.
4. Tamaño de zona y altura de nivel: "depende del juego". Se deja como parámetro (el mock usa 32x32 y 1,3 tiles por nivel; la regla del usuario 2 tiles = 1 personaje sugiere probar 2 tiles por nivel).

## 2. Teoría del usuario
Todas las mecánicas de diseño que usamos son para mapas planos u horizontales (isométrico en el mejor caso). Usar como referente un side-scroller y preguntar cómo construye la verticalidad. Estamos diseñando 2D en un plano 3D, así que la línea de vista es crítica.

## 3. Referentes (VERIFICADO en las fuentes)
- **Spelunky** (tinysubversions.com/spelunkyGen): rejilla 4x4 de rooms; la ruta de solución empieza arriba y avanza izquierda / derecha / abajo con probabilidades fijas; bajar exige que la room actual tenga salida inferior (tipo 2), y la room de abajo debe aceptar la entrada (tipo 2 o 3). La verticalidad es una propiedad de los TIPOS de room (qué salidas garantizan), no del terreno.
- **Dead Cells** (Game Developer, "hybrid approach"): grafo conceptual por bioma (entrada, salida, salas especiales, combate / exploración entre medias); cada nodo se llena con una room hecha a mano de un pool que cumpla sus requisitos (nº de entradas, tipo). Las plataformas vienen de las plantillas hechas a mano. El artículo no trata alcance de salto ni escaleras / pozos.
- **Representación de plataformas** (arXiv 1804.09153, marco de diseño asistido para plataformas 2D): grafo dirigido; nodo = plataforma; arista = "se puede saltar de A a B", dirigida porque la vuelta puede no existir; tipos de salto: trivial, simple, caída, reentrante (doble salto); alcanzabilidad calculada con trayectorias de salto.
- **Odin Sphere** (Game Developer, Siliconera): cada stage es un plano 2D "circular" conectado en ambos extremos; los stages se enlazan por puntos de salida / entrada en un mapa; la salida se abre al derrotar a los enemigos; fondos pre-renderizados. Las fuentes NO describen verticalidad ni capas de profundidad.
- **Dungeon Fighter Online** (Wikipedia): pantallas 2D; inspirado en Golden Axe / Double Dragon. Las fuentes NO describen carril de profundidad ni estructura de rooms.
- **Dragon's Crown** (Digital Trends): 18 stages, vuelta a un pueblo entre stages. Las fuentes NO describen movimiento en profundidad ni capas.

## 4. NO verificado
- Cómo Vanillaware o Neople construyen la verticalidad y el carril de profundidad de sus stages (ninguna fuente consultada lo dice). Que tengan carril de profundidad es conocimiento mío, no confirmado aquí.
- Que existan técnicas procedurales publicadas para ese tipo de stage.

## 5. Lectura del revisor sobre los referentes
- En los side-scrollers la verticalidad es un **grafo de plataformas con aristas dirigidas definidas por el movimiento** (salto, caída, escala), y los trozos de nivel son **plantillas a mano** elegidas por el grafo (Dead Cells) o **tipos de room con salidas garantizadas** (Spelunky). No hay un campo de altura natural debajo.
- En un HD-2D de caminata no hay salto: las aristas son escaleras, escalas, rampas y puentes. Es el grafo de plataformas que ya usa el mock, con una diferencia: las aristas no tienen física, tienen tipo de conector.
- La línea de vista cambia de naturaleza. En un side-scroller con cámara ortogonal al plano, todo lo que está en el plano se ve por construcción. En HD-2D con cámara 3/4 aparece un eje de profundidad y por tanto oclusión: un terreno alto delante tapa la ruta detrás. Hay que MEDIRLA (buffer de visibilidad) y usarla para elegir entre candidatos, no para empujar alturas.

## 6. Mock 2 (hecho; semilla 3, tres más probadas)
Sobre el terrazado del mock 1: ruta andable celda por celda (estaca -> Pier -> Tower -> Shrine) sobre las aristas elegidas, perfil lateral "desenrollado" de la ruta (lectura side-scroller), buffer de visibilidad (por celda, fracción visible de su cara superior desde la cámara 3/4), y línea de vista entre landmarks sobre el mapa de altura.
Resultados (4 semillas; cifras del mock, no del visor):
- Ruta andable encontrada en las 4 (45 a 91 celdas, solo escaleras).
- Celdas de la ruta con menos del 60 % visible: 4 % en la semilla 3 (2 celdas, al pie de una escalera que baja hacia el norte, escondida tras su meseta); 0 % en las otras tres.
- Línea de vista Shrine -> Pier: cumplida en las 4. Shrine -> Tower: cumplida en 3 de 4 (falla en la semilla 11).
- Límite: los niveles son bajos (1,3 tiles) y las mesetas grandes, así que la oclusión casi no muerde. NO está probado con acantilados altos (2 tiles por nivel o más): estimación, hay que correr el mock con esa altura.
- Límite de la hipótesis 2 del v5: el mock NO usa rooms DAC (Cake / Ascensión / Diorama); no puedo probar esa hipótesis sin el código de DAC. Solo prueba "grafo de plataformas + conectores + visibilidad".

## 7. Opciones para el siguiente paso
A. Seguir terreno-primero (como el mock): numeric world cuantizado, plataformas, cadena, conectores sobre bordes. Funciona y es coherente con el pipeline del usuario, pero se parece al cristalizador 1.
B. Perfil-primero (lectura side-scroller): primero un grafo de plataformas con aristas tipadas a lo largo de la cadena (landmarks con sus 3 alturas), después embeberlo en 2D con el numeric world alrededor. Riesgo: las alturas del perfil son decisión nuestra; solo aceptable si salen únicamente de las alturas de los landmarks y de los tipos de conector, sin inventar relieve.
C. Kit de piezas verticales a mano (estilo Dead Cells / RPG viejos): escaleras, escalas, puentes, pasos y pequeños tramos con muros como plantillas con huella y alturas; el grafo elige cuál colocar en cada borde.
Recomendación del revisor (estimación): A + C como v1 (terreno natural + kit de conectores a mano elegidos por el grafo), y un mock de B para ver si da composiciones más legibles que A.

## 8. Decisiones del usuario
1. ¿A + C como v1, y un mock de B para comparar?
2. ¿Corro el mock con niveles de 2 tiles (1 personaje) para ver si la oclusión muerde?
3. ¿Dejo "tamaño de zona" y "altura de nivel" como parámetros con esos valores por defecto?

Fuentes: https://tinysubversions.com/spelunkyGen ; https://www.gamedeveloper.com/design/building-the-level-design-of-a-procedurally-generated-metroidvania-a-hybrid-approach- ; https://arxiv.org/pdf/1804.09153 ; https://www.gamedeveloper.com/design/design-analysis-odin-sphere---small-team-big-game ; https://www.siliconera.com/odin-sphere-more-than-just-a-pretty-picture/ ; https://en.wikipedia.org/wiki/Dungeon_Fighter_Online ; https://digitaltrends.com/game-reviews/dragons-crown-review
