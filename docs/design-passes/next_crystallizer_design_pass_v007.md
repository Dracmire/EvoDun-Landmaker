<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v7.md | created_at: 2026-10-29T06:37:39.942948Z -->

# HD-2D zona de interés: pase v7, mock B (perfil primero) y cámara baja tipo BEU (2026-10-29)

Sigue a `claude/next_crystallizer_design_pass_v6.md`.

## 1. Respuestas del usuario (03:34)
1. Intentar el mock B (perfil primero): hecho.
2. Correr con niveles de 2 tiles (1 personaje): hecho (1 nivel = 50 px = alto de un personaje en el mock).
3. Tamaño de zona y altura de nivel como parámetros: ok (solo mock).
Idea nueva: verlo más armado, comparable a metroidvania / beat 'em up (BEU), donde hay vertical y suelo; siguiendo Dragon's Crown, el fondo pasa a ser Z, h(x,y) pasa a ser función de la profundidad y las terrazas son "bolsillos de profundidad", z(x,y).

## 2. Mock B (hecho; scratchpad, desechable: `mock3.py`)
Cadena definida primero (alturas solo de los 3 landmarks + tipo de conector): Start(1) -> Pier(1) -puente-> Landing(1) -escalera-> Tower(2) -escala-> Shrine(4). Después se embebe en 32x32: río de lado a lado (el puente es el único cruce), mesetas con borde ruidoso, colinas decorativas del numeric world fuera de la cadena. Los conectores se eligen sobre bordes que pertenezcan a la plataforma de la cadena (primera versión elegía bordes de cavidades inalcanzables: error mío, corregido).
Se renderiza el MISMO dato con dos cámaras: 3/4 (20 px por fila) y baja tipo BEU (6 px por fila).
Resultados (5 semillas; cifras del mock, no del visor):
- Ruta andable en las 5 (47 a 53 celdas) con los 3 tipos de conector.
- Visibilidad de las celdas de la ruta (>= 60 % visible): 1 celda marcada por semilla en ambas cámaras, en el puente; probable artefacto de medición (el buffer no dibuja las tablas del puente). NO verificado.
- Celdas de tierra con >= 60 % visible: cámara 3/4, 91 a 94 %; cámara baja, 84 a 92 %.
- Centro de cada landmark: 0,92 (3/4) y 0,83 (baja).
Lectura (mía, de las imágenes):
- Lee como un escenario armado: río con puente, plataforma de Tower con escalera, acantilado alto del Shrine con escala.
- Con la cámara baja las caras de acantilado se vuelven muros enormes y las SUPERFICIES de las mesetas altas se reducen a franjas finas (la parte de arriba del Shrine casi no se lee). La profundidad útil de un nivel alto es de pocas filas.
- Con un nivel = 1 personaje, 3 niveles de salto (Shrine 4 vs suelo 1) son un muro de 3 personajes.

## 3. La idea z(x,y)
- Cuando la cámara baja, la posición en pantalla y = y*S - h*HL se parece a -h*HL y la fila y solo decide quién tapa a quién. Es decir, con cámara baja el mismo h(x,y) YA se lee como capas de profundidad: no hace falta otro modelo de datos para esa lectura.
- Lo que SÍ cambia es el criterio de selección: la oclusión entre capas y el ancho útil de cada bolsillo.
- Una interpretación distinta (b): el escenario es una banda delgada (x largo, pocas filas de profundidad) y las terrazas son recesos o "bolsillos" de esa banda a la misma altura de caminata, con la verticalidad como salto o escala. Esto es lo que recuerdo de los BEU (NO verificado: ninguna fuente consultada lo describe).

## 4. Preguntas para el usuario
1. ¿Z(x,y) es (a) la lectura de cámara baja del mismo dato, o (b) un escenario en banda con bolsillos de profundidad? (si es (b), el siguiente mock es una banda de 64 x 8 con la cadena como escenario)
2. Con nivel = 1 personaje los muros de 3 niveles son enormes: ¿cuántos niveles de salto máximo por conector (hoy: escalera 1, escala 2)?
