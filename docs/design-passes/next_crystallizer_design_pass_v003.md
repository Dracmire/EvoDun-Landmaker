<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v3.md | created_at: 2026-10-29T05:19:05.264823Z -->

# Opción A: landmarks -> zonas -> grafo -> verticalidad. Pase de diseño v3 (2026-10-29)

Sigue a `claude/next_crystallizer_design_pass_v2.md`. El usuario eligió A (02:17) y pidió seguir con el diseño, revisar el scope y usar dos artículos de Boris the Brave.

## 1. ¿Nos salimos del scope?
- **Dentro:** el proyecto se centra en los mecanismos de creación (numeric world, semantic landmark, semantic macroform) y en cristalizadores como ejemplos trabajados; el usuario dijo que cada cristalizador debería pasar por las tres raíces y que landmark es la menos probada. El visor sigue siendo herramienta de prueba; nada va a Unity.
- **Expansión real (hay que acotarla):** hasta ahora la regla era "la fuente de datos no importa, el objetivo es cristalizar" y "el semantic pass se corre fuera del repo, probablemente con un LLM, después de los cristalizadores". Este plan mete generación en el visor (colocación de landmarks, fusión con el numeric world, watershed, gramática). Para que no se desborde:
  - Sin LLM: la frase -> reglas se traduce a mano como datos (3 landmarks, 3 relaciones fijas).
  - Colocación simple (coordenadas fijas o una búsqueda sencilla), no MAP-Elites.
  - Gramática mínima: un puñado de reglas con símbolos no terminales escritas a mano, no un motor tipo PhantomGrammar / Ludoscope (Unexplored tiene unas 5.000 reglas).
  - Un mapa, una cámara, un mock plano en el visor.
- **Riesgo de scope más grande:** la verticalidad con capas superpuestas pide un renderizador nuevo (el actual dibuja terrazas desde un mapa de altura). Ver decisión 1.

## 2. El pipeline del usuario, con notas del revisor
1. **Landmarks:** 3, de 5x5 o 10x10 por defecto, con 3 alturas en un mapa de 256x256. Cada uno con body, influence (cambio de altura alrededor), boundary / rechazo (ningún otro landmark dentro), inner radius o footprint, y una zona de cimientos aplanada alrededor. Todo modifica los valores del numeric world; un slider amplifica o reduce el impacto.
   - Nota: las 3 alturas deben ser coherentes con las relaciones (si el Shrine domina el Pier, el Shrine va más alto y con línea de vista).
2. **Numeric world:** Perlin + fusión con lo tallado por los landmarks, como en el GDD de semantic landmark; luego cuantización.
3. **Zonas por watershed.**
   - Nota: en 256x256 el watershed daba 15-16 zonas (6-8 si deben caber incursiones). Para una cadena tipo DAC hacen falta nodos de tamaño room. Propuesta: subdividir las zonas con una **rejilla de Voronoi con jitter** (un sitio aleatorio por cuadro de una rejilla fija, por ejemplo 16x16 cuadros de 16 tiles). Es la versión orgánica de la rejilla 5x5 de Unexplored: nodos que nunca se mueven, solo se anotan.
   - Sobre el segundo artículo: demuestra que, para calcular una celda de forma perezosa en un diagrama infinito, hacen falta 36 vecinos y no 25 (5x5). En nuestro caso el mapa es finito y se calcula entero, así que esa sutileza no nos afecta; lo útil es la idea de la rejilla con jitter.
4. **Dos matrices** (como el usuario propone):
   - M1 = terreno duro y segmentación (alturas, ids de zona / celda).
   - M2 = concepto y conectividad (grafo de nodos anotados con símbolos).
5. **Símbolos no terminales (estilo PhantomGrammar, sin los cyclic dungeons salvo uno, ver P7):** Stake, Goal, Landmark(Shrine / Pier / tercero), Approach, Climb, Descend, Overlook, Crossing, Gate, Rest. Reglas pequeñas los reescriben sobre la cadena y luego se resuelven en piezas concretas.
6. **Conectadas o no:** se decide qué zonas / celdas forman la cadena de recorrido; las demás se aplanan (como el gris de DAC); la cadena se cuantiza en 1 y 2 terrazas (más las alturas de los landmarks).
7. Resultado: un terreno interesante pero casi plano, con pocas terrazas y conectado. Ahí empieza la verticalidad.

## 3. Teoría de verticalidad (borrador para discutir)
Principios. Cada uno debería poder comprobarse en el visor.

- **P1. La altura es relacional.** Se asigna a nodos y aristas de M2 y solo después se escribe en M1. Fuentes, de más a menos fuerte: relaciones de landmarks (duras), símbolos de la gramática (blandas), numeric world (solo textura dentro de un nodo).
- **P2. Pocos niveles, contraste fuerte.** Presupuesto: base (agua / lo más bajo), 1-2 terrazas y las 3 alturas de landmark. Una sola cima por mapa.
- **P3. Los cambios de altura viven en las aristas, nunca dentro de un nodo.** Cada arista de la cadena lleva un salto (0, ±1, ±2 o más), y el conector concreto sale del salto: 0 = camino o puente, 1 = escalera o rampa, 2 o más = escala o espiral. Coincide con lo que el usuario ya decía: las transiciones de terraza son bordes con un punto de estrangulamiento que se vuelve puerta; y con el rol de Cake en DAC.
- **P4. La ruta tiene una curva de elevación.** De la estaca a la meta final, un perfil diseñado (por ejemplo: acercamiento bajo -> subida -> cima con revelación -> bajada hacia la meta o la salida). La gramática elige la forma entre unas pocas plantillas.
- **P5. Ver antes de llegar.** Cada landmark es visible desde algún punto más bajo y anterior de la ruta (revelación), y cada punto alto mira hacia atrás sobre lo ya recorrido. Se comprueba con línea de vista, generalizando la regla OVERLOOKS.
- **P6. Subir alejándose de la cámara.** Con cámara 3/4 fija, el terreno alto va hacia el fondo para que las caras de acantilado miren a la cámara y ninguna cara alta de delante tape la ruta. Excepción deliberada: siluetas de primer plano fuera de la ruta (encuadre tipo Hades).
- **P7. La superposición es la recompensa.** Un lugar donde la ruta pasa por encima o por debajo de sí misma (puente sobre un camino bajo, pasarela sobre una plaza). Necesita un ciclo en el grafo (aquí sí sirve una idea de los cyclic dungeons) y una segunda capa en ese (x, y). Como máximo 1-2 por mapa, o se pospone (decisión 1).
- **P8. Vocabulario vertical cerrado y tipado:** acantilado, cornisa o caída (de un solo sentido), escalera, rampa, escala o trepada, puente, paso elevado, mirador, cuenca. Cada uno con su huella y su pieza del contrato de arte.
- **P9. Escala del personaje.** Los niveles se miden en alturas de personaje (2 tiles = 1 personaje); una escalera salva 1 nivel, las escalas 2 o más; el micro escalón trepable sigue la regla del usuario (de 1 a 2 o 3, no a 4).

Pregunta abierta de la teoría: ¿el nodo se extruye entero como meseta (con micro-relieve del numeric world dentro) o se parte en plataformas? Propuesta del revisor para la v1: meseta entera por nodo; los landmarks llevan su propio body con su altura.

## 4. Decisiones del usuario
1. ¿Superposición (P7) en la v1, o una v1 sin capas que el renderizador actual pueda dibujar?
2. ¿Subdividir las zonas del watershed con la rejilla de Voronoi con jitter (nodos tamaño room) o usar las zonas tal cual?
3. Curvas de elevación (P4): ¿te sirve la idea de unas pocas plantillas? ¿Cuáles?
4. El tercer landmark y su relación.
5. ¿Te parecen bien P1-P9 como teoría base? ¿Falta o sobra algo?

## 5. Siguiente paso propuesto
Mocks desechables del revisor, en dos etapas: (a) pasos 1-6 hasta la cadena plana conectada sobre 256x256 con 3 landmarks; (b) el pase de verticalidad con P1-P6 (y P7 si se decide). Sin prompt a CC hasta que el usuario apruebe.

## 6. No verificado
- Si el visor ya tiene watershed / zonas reutilizables (hay que preguntárselo a CC).
- Que la rejilla con jitter dé nodos de tamaño adecuado para una cadena tipo DAC.
- Todo lo de P1-P9 es propuesta del revisor, sin probar.

Fuentes: https://www.boristhebrave.com/2021/04/10/dungeon-generation-in-unexplored/ ; https://www.boristhebrave.com/2026/09/26/minimal-neighborhoods-for-evaluating-jittered-voronoi-grids/
