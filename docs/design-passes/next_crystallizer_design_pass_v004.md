<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v4.md | created_at: 2026-10-29T05:37:24.497725Z -->

# Opción A: un "numeric world vertical". Pase de diseño v4 (2026-10-29)

Sigue a `claude/next_crystallizer_design_pass_v3.md`. Correcciones del usuario (02:36):
1. Landmarks colocados a mano. Única regla integrada: A* debe conectar todos los landmarks respetando bordes y gates (no todas las zonas se conectan). Distancia mínima entre landmarks (rejection radius).
2. Sin MAP-Elites, sin LLM. PhantomGrammar mínima, pero con sustitución (buscar y reemplazar en el grafo).
3. Rejilla de Voronoi con jitter sí, respetando los bordes entre zonas.
4. Mis reglas de verticalidad (v3) están mal: varias cambian el numeric world artificialmente, y eso no se hace. Se permite eliminar una room o zona en favor de otra; no se permite influir alturas a mano, porque se pierde la naturalidad.
5. Falta lo central: reglas para CONSTRUIR la verticalidad. Para lo horizontal tenemos dos matrices y una serie de operaciones (el numeric world); para lo vertical, nada parecido. Alternativa: usar el numeric world para la verticalidad. "Este problema de construcción es el drama."

## 1. La idea: el numeric world en 3D
Hoy el numeric world es un campo 2D h(x, y) interpretado como plano con alturas. Propuesta: generalizarlo a un campo de densidad 3D, como hacen los terrenos de vóxeles con salientes:

    D(x, y, z) = h(x, y) - z + A * ruido3D(x, y, z)

- Sólido donde D > 0, aire donde D <= 0.
- Con **A = 0** el resultado es exactamente el mapa de altura de hoy (columna sólida hasta h). Es una generalización estricta: nada de lo actual se rompe.
- Con **A > 0** aparecen, de forma natural, cornisas, salientes, arcos, huecos bajo terreno y plataformas a varias alturas en un mismo (x, y). Nadie empuja alturas a mano: la verticalidad sale del campo.
- Un solo slider (A) controla cuánta verticalidad natural hay. Con un factor por altura (por ejemplo, más A cerca de acantilados) se puede guiar sin tocar valores puntuales.
- Los landmarks tallan en D igual que hoy tallan en h: body sólido, footprint y cimientos aplanados, influence alrededor, con el slider de impacto.
- Bonus: es lo que la macroforma necesitaba. Las varias capas de Snake Mountain (montaña, serpiente, base, cuevas) se combinan en un D por unión / resta, en lugar de aplastarse en una altura.

## 2. Las operaciones verticales (el análogo de las operaciones horizontales)
| Horizontal (hoy) | Vertical (propuesta) |
|---|---|
| Campo h(x, y) | Campo D(x, y, z) |
| Cuantizar en terrazas | Cuantizar z en niveles (unidad = micro escalón; terraza = grupo de niveles) |
| Celda de terreno | Celda caminable: sólida en z, con aire de z+1 a z+k (k = altura del personaje: 2 tiles = 1 personaje) |
| Watershed -> zonas | Componentes conexas de celdas caminables al mismo nivel (salto <= micro escalón) -> PLATAFORMAS; zonas = grupos de plataformas separados por bordes |
| Voronoi con jitter dentro de zonas | Igual, recortado por los bordes de plataforma / zona |
| M1 terreno duro + segmentación | M1 = vóxeles sólido/aire + id de plataforma |
| M2 concepto + conectividad | M2 = grafo de plataformas con aristas TIPADAS por geometría detectada (abajo) |

Aristas candidatas, detectadas en el campo (no inventadas):
- **paso:** misma plataforma o salto <= micro escalón.
- **caída:** salto grande hacia abajo, un solo sentido.
- **escalera candidata:** plataformas adyacentes con salto de 1-2 niveles.
- **escala candidata:** salto de 2 o más niveles con cara vertical entre ambas.
- **puente candidato:** mismo nivel, hueco corto con aire debajo.
- **superposición:** una plataforma sobre el (x, y) de otra (aparece sola si A > 0).

## 3. Construcción = detección + selección + conectores
- **Detección:** lo de arriba. Todo sale de D.
- **Selección** (la operación que el usuario permite): A* desde la estaca por los 3 landmarks sobre las aristas candidatas, respetando bordes y gates. Lo que no queda en la cadena se descarta (se rellena o se aplana como fondo, igual que el gris de DAC). Si no hay ruta, se elige otra zona; si no existe ninguna, se cambia la semilla (no se fuerza el terreno).
- **Gramática con sustitución (mínima):** reescribe la cadena elegida con símbolos no terminales y luego los resuelve. Ejemplos:
  - arista con salto +1/+2 en la ruta -> Climb; Climb -> escalera (salto <= 2) | escala (salto mayor).
  - puente candidato en la ruta -> Crossing -> puente.
  - arista que cruza un borde de zona -> Gate.
  - nodo landmark con relación OVERLOOKS hacia otro -> exige línea de vista; si falla, se sustituye la plataforma del landmark por otra candidata de su zona (no se cambia la altura).
  - superposición en la ruta -> Overpass / Underpass.
- **Conectores construidos:** escaleras, escalas y puentes son piezas puestas sobre aristas elegidas; no modifican D. Supuesto a confirmar: que construir un conector no cuenta como "influir artificialmente".

## 4. Qué queda de las reglas de la v3
- Fuera (cambiaban alturas): P1, P3, P4 como reglas de asignación.
- Se quedan como CRITERIOS de selección o filtro, no como operaciones: P5 "ver antes de llegar" (puntúa cadenas candidatas), P6 legibilidad desde la cámara (descarta plataformas tapadas), P8 vocabulario (son los tipos de arista), P9 escala (unidad de cuantización y de altura libre).
- P7 (superposición) ya no se diseña: aparece cuando el campo la produce.

## 5. Alternativas consideradas
- **Campo de sección a lo largo de la ruta (s, z):** barato y controlable, pero es una extrusión artificial (un solo perfil por posición de la ruta). Descartado.
- **Varias capas de altura apiladas (estilo macroforma):** N mapas 2D, cada uno su numeric world; más barato de dibujar que D. Queda como plan B si D sale demasiado "cavernoso" o caro.
- **Campo D (recomendado):** natural, generaliza lo actual, sirve también para la macroforma.

## 6. Riesgos
- El ruido 3D tiende a formas de burbuja (estilo Minecraft); para que se lea como acantilados y cornisas HD-2D hace falta A pequeño, cuantización fuerte en niveles y quizá ruido anisotrópico (más estirado en horizontal). Solo se sabe con mocks.
- Coste: 256 x 256 x 32 niveles = unos 2 millones de celdas: manejable para generar (estimación); el dibujo con capas pide otro renderizador. El cristalizador 6 ya dibuja vóxeles: hay que preguntarle a CC si se puede reutilizar.
- A* puede no encontrar ruta por los 3 landmarks con un campo natural: se resuelve eligiendo otras zonas o cambiando la semilla, nunca forzando.

## 7. Decisiones del usuario
1. ¿Aceptas D(x, y, z) = h - z + A·ruido3D como "numeric world vertical", con A = 0 igual a lo de hoy?
2. ¿Escaleras, escalas y puentes construidos sobre aristas elegidas cuentan como permitidos (no tocan el terreno)?
3. Unidades: ¿nivel = micro escalón y altura libre = 2 tiles (1 personaje)?
4. Si A* no conecta los 3 landmarks: ¿elegir otras zonas y, si no, nueva semilla?
5. ¿Pregunto a CC si el renderizador de vóxeles del 6 se puede reutilizar?

## 8. Siguiente paso
Mock desechable del revisor: D con 3 o 4 valores de A sobre un 256 x 256 con 3 landmarks; mostrar plataformas detectadas, aristas candidatas y una cadena elegida por A*, en corte y en vista 3/4. Eso responde si la verticalidad natural se lee como HD-2D antes de diseñar más.

## 9. No verificado
- Que D produzca formas legibles como HD-2D (solo con mocks).
- Que el renderizador del 6 sirva.
- Costes: estimaciones del revisor.
