<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v299.md | created_at: 2026-11-15T04:25:24.512114Z -->

# Design pass v299 — [U] rechaza la propuesta del contrato de reglas y pide re-analizar: ¿dónde estamos? ¿necesitamos esto? (2026-11-15, tras el mensaje de las 01:22)

Etiquetas: [U] usuario · [R] revisor (yo) · [CC] informe de CC · [Repo] código en el repo (solo lectura).

## 1. Qué llegó (01:22)
[U]: «nada de lo que dices lleva a un avance, solo le darías nuevas reglas a CC para volver a ver las mismas habitaciones. Re-analiza: ¿dónde estamos?, reflexiona, ¿necesitamos esto?». Se retira la propuesta de v298 §5 (contrato de reglas v1 + prueba en 0204 y 0202 + filtro de fidelidad). No hay prompt nuevo para CC.

## 2. ¿Dónde estamos? (releído Ancla v1 y Estado vigente del doc de estado; el Estado vigente está desfasado: último guardado A188)
- Origen: el visor es la casa de los cristalizadores; el modo 3 (Stage) debe mostrar un mapa del juego en 2D-HD. Ancla de [U]: dos mapas (mapa viejo con la lógica; mapa nuevo = traducción visual). Criterio de terminado del Ancla v1: Capacidad (cubos y datos a mano) + Generación (las mismas reglas, sobre un mapa viejo sin anotar y sobre un mapa nuevo sin assets, sin fallas; prueba ciega).
- Capacidad ✓ (sala del trono). Desde el 4h: 5 de 8 escenas ≥ 9,5 (notas de [U]) con terreno dado a mano → el visor no es el cuello de botella [VERIFICADO con las notas de [U]].
- Falta M6 (producir ese terreno por reglas). El 5a midió [VERIFICADO]: el mapa viejo de Najimi no trae en píxeles niveles (0,93–0,97 misma clase), plinto (0,12–0,14), escaleras laterales (0,16–0,67) ni parapetos (0,08–0,50); y el remake no sigue su trazado (B y C no registran; F parece fundir dos salas [hipótesis, a ojo]).

## 3. Lectura de [R]
- Lo hecho desde el 4c pule datos a mano o mide reglas contra un juez no fiel. La propuesta de v298 §5 era el mismo bucle («reglas nuevas → ver las mismas salas»). Error de [R]: arrastré el «mapa viejo SIN anotar» del Ancla sin preguntar si EvoDun lo necesita.
- Idea [R] (NO VERIFICADO): en EvoDun el «mapa viejo» no es un PNG externo: sale del generador (rooms, terrazas, puertas / rampas, landmarks con footprint; memoria: «el mapa viejo ya lleva los landmarks»). Ese mapa SÍ sabe qué es escalera, nivel y parapeto. Adivinar relieve desde píxeles es un problema que el juego no tendrá; en el remake de DQ3 ese relieve lo puso un artista (problema inverso mal determinado).
- Contra (honesto): sin «sin anotar» se pierde la afirmación «sirve con cualquier mapa viejo de cualquier juego». No está probado que sea imposible (las reglas ciegas del 3g se rechazaron, no hubo otro intento limpio). Decisión de [U]; el Ancla no se toca sin su aprobación.
- Lo que sí quedó de la serie: techo del visor medido, Cam 5 cenital con superposición del mapa (comprobación objetiva), lectura de héroe / ventanas, `tilesPerH` / `vScale` / `exag` calibrados, hotspot y bandas; las 8 escenas a mano y las listas de arreglos de v296 §1 (pendientes con nombre).

## 4. Opciones propuestas (sin decidir)
1. Recomendada: cerrar el rastro «remake de Najimi» como resultado medido (nada se borra) y que [R] lea el repo (solo lectura, 1 página, sin código) para decir qué datos de relieve ya entrega el generador / DAC / Forest al modo 3; con eso, proponer un Norte nuevo (Ancla v2, solo con aprobación de [U]).
2. Mantener la línea: prueba ciega en el piso 3 con criterios congelados (varios ciclos con CC; el piso 3 comparte el riesgo de juez no fiel, NO VERIFICADO; prueba generalidad que EvoDun quizá no usa).
3. Pausar el modo 3 como «Capacidad ✓» y pasar a otro cristalizador pendiente (deja M6 abierto).

## 5. Pendiente
- [U]: elegir 1, 2 o 3 (o corregir el diagnóstico). PRs #91 y #92 siguen abiertos hasta que [R] avise.
- «guardar»: Registro guardado hasta A188; A189–A231, T27 y T28 pendientes. BRUJULA y MVP sin cambios hasta que [U] decida.

► A231 · R1.3 · re-análisis pedido por [U]: lo hecho desde el 4c pule datos a mano o mide reglas contra un juez no fiel, y el 5a mostró que el mapa viejo de Najimi no trae el relieve en píxeles; [R] retira la propuesta del contrato de reglas v1 y de la prueba en 0204 / 0202 y recomienda cerrar el rastro del remake de Najimi como resultado medido y revisar qué relieve ya entrega el generador al modo 3 (propuesta, sin decidir)
◇ T28 · [R] el «mapa viejo» de EvoDun sale del generador con capa lógica (niveles, rampas, landmarks): traducir ESE mapa en vez de PNG externos sin anotar; implicaría Ancla v2 (NO VERIFICADO que el generador exponga esos datos al modo 3)
