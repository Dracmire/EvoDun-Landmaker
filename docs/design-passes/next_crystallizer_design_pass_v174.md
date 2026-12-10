<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v174.md | created_at: 2026-11-09T02:05:24.088140Z -->

# Design pass v174 — El Short de DQ3 HD-2D (props y perspectiva) y qué son los «postes» del visor (2026-11-08, ~23:40)

Etiquetas: [U] usuario · [R] revisor (yo) · [Ref] material de referencia · [Repo] código/docs en el repo.

## 1. Qué pasó
- [U] 23:02: no sabe qué son los «postes» que pone el visor en la escena. Pasó el Short `youtube.com/shorts/nNPeRr9uSco` (canal NoisyPixelNews, «Dragon Quest III HD-2D Remake Final Preview», 57 s): se ve cómo se mueve el personaje y cómo se ven los props; el visor no se mueve, pero eso debería dar perspectiva.
- Cómo lo revisé: navegador integrado, saltos a distintos tiempos y copia de los fotogramas a un lienzo ampliado. El vídeo es de 480 × 854 y la tira de juego mide ≈ 480 × 270, así que es baja resolución. NADA se guardó ni va al repo (material de tercero).

## 2. Qué son los «postes» [Repo, visor, ejemplo Aurhea con Planes encendido]
Son tres cosas distintas:
1. Bloques oscuros altos en las orillas: las COLUMNAS de `planes` (regla SIDE, 3 H de alto; los «verticales» M10 de v67, la idea Octopath de dar profundidad con elementos verticales). Salen en la orilla porque la regla las reparte en el anillo del borde.
2. Postes finos con una bola amarilla: faroles / antorchas de `props.js`, puestos como marcadores de escala y de profundidad (v73).
3. La torre gris con tapa: la META (POI, M3c), de 3 H.

## 3. Lo que muestra el Short [Ref, a ojo, n = 1 vídeo; sin medir picado ni FOV]
- 0–20 s (interior de castillo, pasarelas y puente de piedra): héroe ≈ 11–14 % del alto de la tira. Lo vertical está integrado en la arquitectura: muros con pilastras, barandillas de madera, una cara de piedra tallada en un pilar, banderas y antorchas pegadas al muro. NO hay columnas sueltas.
- 24–34 s (sendero de bosque, el grupo de 4 en fila): camino de tierra ancho y curvo (a ojo bastante más ancho que 3,5 H en el tramo cercano), props ORGÁNICOS de tamaños variados que se superponen en capas (roca grande, más ancha que alta, de ≈ 2–3 H; arbustos y árboles en racimos; un barril; flores); primer plano y fondo desenfocados (tilt-shift). Sin postes.
- El picado del bosque se ve alto, a ojo ≥ 40°: es coherente con el barrido de v173 (35–45° para la foto del estanque), pero NO es una medida.
- 35–47 s: muro de castillo con ventanas iluminadas y combates; 49–57 s: logo.

## 4. Lectura [R]
La perspectiva del remake sale de: (1) picado alto, (2) props orgánicos de tamaño variado superpuestos en capas, (3) desenfoque de primer plano y de fondo, (4) verticales pegadas a muros. Los postes sueltos del visor (columnas de `planes` y faroles) no tienen equivalente en este material.

## 5. Propuesta [R] (pendiente de [U]; no cambia M4a ni M4b)
- Pulido anotado: «Props: paleta orgánica (roca, arbusto, barril) y columnas de `planes` solo adosadas a muro»; los faroles quedan como marcadores de medida (INFO), no como decoración.
- El picado alto (M4b-2, `stagePitch`) y el ancho de ruta (M4b-1) siguen siendo lo que más acerca el visor a la foto.
- Límites: un solo vídeo, mezcla escenas de lugares distintos, baja resolución; no se midió nada con script.
