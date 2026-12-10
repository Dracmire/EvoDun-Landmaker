<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v5.md | created_at: 2026-10-29T05:49:20.055307Z -->

# HD-2D zona de interés: pase de diseño v5 (2026-10-29)

Reemplaza la v4 (`claude/next_crystallizer_design_pass_v4.md`), RECHAZADA por el usuario: un campo de densidad 3D D(x,y,z) lleva a burbujas 3D, y eso significa que ya no estamos en HD-2D. Se descarta. Tampoco se retoma la v3 (reglas de altura asignadas a mano).

## 1. Qué es HD-2D en lo vertical (comparación con DQ III HD-2D / Octopath)
VERIFICADO (fuentes abajo):
- Sprites 2D de pixel art colocados en un mundo 3D; los fondos están hechos en 3D (Unreal Engine 4); post-proceso tilt-shift, profundidad de campo, bloom, niebla.
- En Octopath II la cámara es fija durante el viaje y los destinos caben en una pantalla; hay acceso por escalas, canoas y barcos.
NO VERIFICADO (las fuentes no lo dicen; es observación del revisor sobre las imágenes de esos juegos):
- Que la altura sea una sola superficie por casilla (mesetas con caras de acantilado hacia la cámara, escaleras, escalas, puentes), sin salientes ni cuevas apiladas.
- Cómo construyen los escenarios (tile-grid + altura, o modelado a mano). Ninguna fuente consultada lo describe.
Conclusión de alcance: el HD-2D que buscamos es "un mapa de altura cuantizado, vista 3/4, con conectores". No hay un solo (x,y) con dos suelos. La superposición (puente sobre camino) queda fuera de la v1.

## 2. Qué cambia en el diseño
- Se elimina todo volumen 3D. La verticalidad es una secuencia de terrazas (2D) unidas por conectores.
- Las alturas vienen del numeric world cuantizado + el cuerpo/cimientos de cada landmark (como en el pipeline del usuario). Única intervención permitida: eliminar una plataforma o zona en favor de otra, y aplanar lo que no está en la cadena.
- "Construir la verticalidad" = elegir qué bordes de terraza se vuelven transitables y poner un conector en cada uno:
  - |salto| = 1: escalera; = 2: escala; >= 3: no transitable (acantilado); agua entre plataformas del mismo nivel: puente.
  - El conector es una pieza puesta sobre el borde; no modifica alturas.
- Hipótesis del revisor (no probada): las rooms de DAC ya son este vocabulario vertical (Cake = anillo de escaleras, Ascension = subida encerrada, Diorama = mirador), así que la cadena DAC sobre el mapa terrazado podría llevar el cambio de nivel en vez de inventar una teoría vertical nueva.

## 3. Pipeline del mock (hecho)
1. Numeric world 2D (ruido suavizado) + lago.
2. 3 landmarks a mano (Pier nivel 1, Tower nivel 2, Shrine nivel 3), cada uno con footprint y radio de influencia (mezcla del campo hacia su altura, con slider de impacto).
3. Cuantización a 4 niveles (0 = agua), filtro de mayoría, eliminación de componentes pequeños.
4. Plataformas = componentes conexas del mismo nivel.
5. Aristas tipadas (escalera / escala / puente) entre plataformas adyacentes.
6. Cadena: estaca -> Pier -> Tower -> Shrine con Dijkstra sobre el grafo de plataformas.
7. Plataformas fuera de la cadena y de nivel > 1 se bajan al nivel base ("aplanar el resto").
8. Un conector por arista elegida; se prefiere la cara visible desde la cámara.
Archivos del mock (desechables, scratchpad): `mock.py` y las imágenes `mock_seed3_view34.png`, `mock_seed3_plan.png`, `mock_seed11_view34.png`.

## 4. Lo que muestra el mock (honesto, mirando las imágenes)
- Se lee como HD-2D plano con terrazas: caras de acantilado a cámara, escaleras en la cara frontal, sprite de escala. La cadena se encuentra siempre (4 semillas probadas: ruta encontrada).
- Pero se parece demasiado al cristalizador 1 (terrazas): mesetas grandes y blobby, un solo escalón entre niveles, sin estrechamientos, sin muros que encuadren, sin escalas ni puentes en las semillas vistas (solo escaleras).
- Una conexión puede quedar en la parte trasera de una meseta y ser invisible desde la cámara (semilla 3: una marcada en naranja). La oclusión es un criterio de selección real.
- Falta lo que le da carácter a un mapa HD-2D de zona de interés: composición a escala de personaje (caminos estrechos, rampas largas, puentes, tramos con muros). Eso es lo que hacen las rooms de DAC.

## 5. Decisiones del usuario
1. ¿Confirmas el alcance: una sola superficie por casilla (sin superposición en la v1)?
2. ¿Probamos la hipótesis: la cadena de rooms DAC sobre el terrazado lleva la verticalidad?
3. ¿Conectores permitidos como piezas sobre bordes (escalera, escala, puente) sin modificar alturas?
4. ¿Tamaño de la zona de interés (el mock usa 32x32 de las 256x256) y altura de un nivel (el mock usa 1.3 tiles)?

## 6. No verificado
- Cómo construyen terrenos DQ III HD-2D / Octopath (fuentes silenciosas).
- Que el mock represente su aspecto real; es un mock plano de colores sin arte.
- Que las rooms de DAC sirvan como vocabulario vertical (hipótesis).

Fuentes: https://en.wikipedia.org/wiki/HD-2D ; https://www.unrealengine.com/developer-interviews/octopath-traveler-ii-builds-a-bigger-bolder-world-in-its-stunning-hd-2d-style
