<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v10.md | created_at: 2026-10-29T07:35:20.237625Z -->

# HD-2D zona de interés: v10, tres lecturas del campo x seis cámaras (2026-10-29 04:34)

Sigue a `claude/next_crystallizer_design_pass_v9.md`.

## Planteo del usuario (04:31)
El h(x,y) del numeric world es en realidad Y(x,Z): coordenadas acostadas. El mismo campo se puede leer como y(x,z), z(x,y) o x(z,y).
- z(x,y): la profundidad es la salida; se lee como sidescroll tipo Hollow Knight, con galerías más o menos profundas; los bordes son las superficies de apoyo.
- y(x,z) / x(z,y): más parecidos a 2D-HD: te mueves hacia el fondo (z) y los lados (x) sin ganar altura; terreno plano, como los viejos mapas de RPG con la quebrada que sube por la pantalla (solo caminas en Y). En 2D-HD ese Y pasa a ser Z y subir la quebrada es trabajo de profundidad.
Pidió probar las otras combinaciones y un "tilt" (como el isométrico) aplicado a esas coordenadas: 6 mocks de 32x32.

## Mock Q (scratchpad: mockQ.py, semilla 8; imagen `mockQ_6_lecturas_y_tilt.png`)
Mismo campo 2D (3 landmarks: Pier 1, Tower 2, Shrine 4) ensamblado de tres modos y visto con cámara "natural" y con tilt:
1. y(x,z): plano caminable plano; altura DECORATIVA derivada del orden de profundidad de cada zona (16 zonas; más lejos = más alto).
2. z(x,y): x,y de pantalla; el campo es la profundidad (sólido por detrás de la superficie).
3. x(z,y): x es la salida; dominio (z,y).
Observaciones (de las imágenes; sin métricas):
- Lectura 1 se parece a un mapa HD-2D con una cuesta hacia el fondo; el ruido por celda deja columnas y losas muy picadas.
- Lecturas 2 y 3, vista natural: parecen un mapa plano coloreado; sin sombreado ni parallax la profundidad es invisible.
- Lecturas 2 y 3, con tilt: aparecen galerías escalonadas y los landmarks quedan como bolsillos hundidos (el Shrine, el más profundo, es el bolsillo más hondo). Es lo más cercano a "bolsillos" de lo hecho hasta ahora.
- Las lecturas 2 y 3 son la misma estructura con otra orientación (transposición).
- Falta: caminabilidad, ruta, conectores, perspectiva real en 2 y 3, y comparar con una captura de DQ III / Octopath.

## NO verificado
- Que 2 / 3 sirvan para el overworld (no hay ruta ni conectores en esos mocks).
- Cualquier comparación con capturas reales (el revisor no puede verlas).

## Decisiones
1. ¿Qué lectura sigue? Hipótesis del revisor: la 1 para el plano caminable y la 2 (con tilt) para generar bolsillos / acantilados de fondo.
2. Pegar una captura de referencia para calibrar la perspectiva.
