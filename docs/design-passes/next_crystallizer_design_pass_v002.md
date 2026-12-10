<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v2.md | created_at: 2026-10-29T04:43:05.222533Z -->

# Siguiente cristalizador: pase de diseño v2 (2026-10-29)

Reemplaza la recomendación de la v1 (`claude/next_crystallizer_design_pass.md`), que suponía construir el HD-2D desde terrazas horizontales.

## 0. Marco (palabras del usuario, 01:41)
- La lista original buscaba varias formas de cristalizar isométrico: 1 y 2 son un éxito, 3 está en discusión, 4 es parecido a 1 sin su éxito, 5 se desechó, 6 lo propuso el revisor para atacar la macroforma.
- Las tres raíces generativas son numeric world, semantic landmark y semantic macroform; cada cristalizador debería pasar por las tres, numeric world es la más simple. Landmark (el "numeric world evolucionado") se probó muy poco; macroform salió apenas.
- Macroform sin 3D necesita ilusión isométrica o mapas de altura con varios pisos en un solo mapa, que es el problema real de los mapas grandes; Snake Mountain era un mapa de 2 km y su versión reducida no le hace justicia.
- Quiere algo que vaya de la mano con semantic landmark. Dos opciones:
  - A: un HD-2D que use al menos 3 semantic landmarks para definir un solo mapa, parecido a la cadena de rooms de DAC. HD-2D no es una técnica sino varias (combate, ciudad / zona de interés, overworld, dungeon...). Y el enfoque horizontal (por pisos) es el equivocado: HD-2D es construir verticalidad; las imágenes de puntos de interés suelen ser una construcción por nodos o grafo con altura encima.
  - B: un cristalizador nuevo, dado por él o sugerido por el revisor, con juegos validados gráficamente y que encaje con una de las tres raíces.

## 1. Opción A: grafo primero, verticalidad después
### Precedente validado
- Unexplored (Ludomotion): primero un grafo (rejilla 5x5 de nodos que nunca se mueven, solo se anotan; un ciclo grande de inicio a meta como columna vertebral; ciclos menores, callejones, cerraduras y llaves como símbolos que se resuelven después), y recién después se incrusta en el espacio (la rejilla se duplica para pasillos y se expande 5x a tiles). Unexplored 2 usa herramientas similares. Fuente: Boris the Brave, "Dungeon Generation in Unexplored" (2021). Ese artículo no trata la altura: el paso vertical NO tiene precedente procedural verificado.
- Sea of Stars / Octopath (HD-2D): composición vertical de plataformas, escaleras y pasarelas vista desde una cámara 3/4 fija. Observación del revisor, no verificada; hasta donde sé son escenarios hechos a mano, no generados.

### Encaje con semantic landmark
- Las relaciones semánticas son, por naturaleza, aristas de un grafo: "el Shrine domina el Pier" es una relación entre dos nodos con una restricción vertical. Un mapa de altura las lleva mal; un grafo las lleva directo.
- Sujetos -> nodos landmark. Relaciones -> aristas con restricción (OVERLOOKS: nivel mayor + línea de vista; NEAR lago: nivel mínimo + 1; ON TOP: misma base, sub-nivel). Elementos predefinidos -> reglas base (lo más bajo es agua).
- El numeric world queda como contexto: da el terreno de fondo, el agua y dónde caben los footprints.

### Pipeline propuesto (borrador)
1. Frase semántica con al menos 3 sujetos (ej.: "el Shrine domina el Pier junto al lago; un Faro vigila la entrada").
2. Grafo de la cadena: estaca -> nodos intermedios -> landmarks -> metas, al estilo cadena de DAC (y ciclos opcionales al estilo Unexplored).
3. Niveles: cada nodo recibe un nivel resolviendo las restricciones de las relaciones (orden topológico de "más alto que", con el numeric world como base).
4. Conectores verticales según el salto de nivel: 0 = camino o puente, 1 = escalera, 2 o más = escala, ascensor o rampa en espiral. Aquí reaparecen los room types de DAC como roles: Cake = nodo conector vertical, Ascensión = nodo encerrado de paso, Diorama = nodo mirador (a menudo el landmark).
5. Incrustación en 2D: posiciones de los nodos (rejilla anotada tipo Unexplored, o sobre el terreno del numeric world). Se permite SUPERPOSICIÓN en capas (un puente sobre un camino): esto da varios pisos en un mismo mapa de forma limitada, que es justo lo que el mapa de altura no puede.
6. Cristalización para cámara 3/4 fija: plataformas extruidas con caras frontales altas (la verticalidad se ve en las caras), pasarelas y escaleras; salida = contrato de piezas (body / wrapper) con recuento.

### Una técnica de contexto primero
- HD-2D son varias técnicas; empezar por una sola. Recomendación: **zona de interés** (los landmarks SON puntos de interés), con el mapa como una cadena tipo DAC que los recorre.
- Combate (los mapas tácticos son simples), ciudad, overworld y dungeon quedan como técnicas posteriores del mismo cristalizador.

### Aceptación (borrador)
- Al menos 3 landmarks; cada relación cumplida y comprobada (la línea de vista del OVERLOOKS, el NEAR tocando agua).
- Transitable de la estaca a cada meta (grafo de caminata).
- Se lee desde la cámara fija: ninguna plataforma de la ruta queda tapada.
- Contrato de piezas con recuento.

### Riesgos
- El paso vertical procedural no tiene precedente verificado: es diseño nuestro.
- Se aleja del pipeline de mapa de altura (el usuario dice que el horizontal no funciona; el revisor está de acuerdo para HD-2D).
- Coste mayor que un modo nuevo sobre el renderizador actual: el visor dibuja terrazas desde un mapa de altura y aquí hay capas superpuestas (estimación, sin medir).

## 2. Opción B: cristalizadores validados
- **B1. Módulos 3D con Wave Function Collapse sobre vóxeles (Bad North).** Stålberg habló de usar WFC "for generating island dioramas from handcrafted tilesets" (80.lv). Encaja con numeric world (columnas de altura -> vóxeles -> módulos) y, sobre todo, con macroform: un volumen de vóxeles con varios pisos se cristaliza de forma nativa, y el volumen del 6 ya es vóxel. Townscaper suele citarse con una técnica parecida, no verificado aquí.
- **B2. Gramática de grafos (Unexplored).** Ya está dentro de la opción A como su primer paso.
- Lo que el revisor no recomienda: técnicas sin altura (Spelunky y similares por plantillas de sala), o escenarios HD-2D hechos a mano como si fueran una técnica procedural.

## 3. Comparación

| Criterio | A: grafo + verticalidad (HD-2D, zona de interés) | B1: módulos WFC sobre vóxeles |
|---|---|---|
| Raíz que ejercita | Semantic landmark (directo) | Numeric world y macroform |
| Precedente validado | Unexplored para el grafo; el paso vertical es nuevo | Bad North |
| Reutiliza DAC | Sí (cadena, roles de room) | Poco |
| Resuelve "varios pisos en un mapa" | En parte (capas superpuestas) | Sí (vóxeles) |
| Pide arte a mano | Un contrato de piezas | Un set de módulos a mano (WFC lo exige) |
| Riesgo | Medio-alto | Medio |

## 4. Recomendación
- **A, empezando por la técnica de zona de interés con 3 landmarks.** Es la que pide el usuario (semantic landmark), corrige el enfoque horizontal que no funcionaba, reutiliza la cadena y los roles de DAC, y el paso de grafo tiene precedente (Unexplored).
- **B1 queda como el candidato para la macroforma** más adelante, porque es el único de estos que maneja varios pisos de forma nativa; además podría servir de "piel" de módulos para las piezas de A.
- Primero mocks desechables del revisor (grafo -> niveles -> conectores -> vista 3/4) sobre un ejemplo de 3 landmarks; ningún prompt a CC hasta que el usuario elija.

## 5. Decisiones del usuario
1. ¿Empezamos por la técnica de zona de interés? ¿O prefieres otra (overworld, dungeon, combate)?
2. Los 3 landmarks y la frase: ¿Shrine + Pier + un tercero? ¿Cuál, y con qué relación?
3. Incrustación: ¿rejilla anotada tipo Unexplored (más controlable) o sobre el terreno del numeric world (más fiel al pipeline)?
4. ¿Se permiten capas superpuestas (puentes sobre caminos) desde la primera versión?
5. ¿Te sirve B1 como plan para la macroforma, o prefieres proponer tú otro cristalizador?

## 6. No verificado
- Cómo están construidos los escenarios de Sea of Stars / Octopath (supongo que a mano).
- Que Townscaper use WFC.
- Todos los costes y riesgos son estimaciones del revisor.

Fuentes: Boris the Brave, "Dungeon Generation in Unexplored" (https://www.boristhebrave.com/2021/04/10/dungeon-generation-in-unexplored/); 80.lv, "Using Wave Function Collapse Algorithm for Dioramas" (https://80.lv/articles/using-wave-function-collapse-algorithm-for-dioramas).
