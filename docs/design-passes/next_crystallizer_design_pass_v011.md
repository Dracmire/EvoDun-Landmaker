<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v11.md | created_at: 2026-10-29T07:47:27.940398Z -->

# HD-2D zona de interés: v11, dos mapas (2026-10-29 04:46)

Sigue a `claude/next_crystallizer_design_pass_v10.md`. Catálogo de referencias: `claude/hd2d_reference_captures.md`.

## Propuesta del usuario
Usar la lectura 1 (plano caminable plano), pero con DOS mapas:
1. Mapa "viejo": un mapa RPG a la antigua; debe poder convertirse al formato nuevo; si no se puede, no funciona.
2. Las pruebas de lógica ocurren sobre el mapa viejo (colisión simple, porque en realidad se juega ahí).
3. El mapa nuevo es la interfaz visual: traduce el viejo a 2D-HD.
Razón: un punto de apoyo para no descarrilar.

## Evaluación del revisor
A favor (coincide con lo que se ve en las capturas y con lo ya dicho del juego):
- El suelo caminable de las capturas es plano, con desniveles de 1 a 2 peldaños; la altura es decorativa y las plataformas altas/bajas son una división falsa unida por escaleras. El mapa viejo lo expresa tal cual.
- Es horizontal y ya lo sabe hacer DAC (cadena de rooms, puertas); el cristalizador sería "DAC + traductor". Hipótesis, sin probar.
- Da una prueba objetiva: la convertibilidad.
En contra / riesgos:
- Un mapa plano no expresa capas superpuestas (puente sobre camino): queda fuera de la v1, como ya se acordó.
- El aspecto HD-2D (fachadas de fondo, caras de acantilado, primer plano que enmarca) vive todo en el traductor; ahí está el riesgo real y hay que probarlo con mocks.
- El mapa del mundo de Wandering Sword tiene relieve suave: si hay que cubrir ese estilo, el traductor necesita interpolar, no solo cuantizar.

## Prueba de convertibilidad (propuesta)
Vocabulario del mapa viejo (borrador): suelo, muro, agua, escalera (puerta entre zonas), puente, huella de landmark, zona (id).
1. Total: toda combinación del mapa viejo tiene regla de traducción.
2. Lógica conservada: para cada par de casillas adyacentes, pasable en el viejo si y solo si es pasable en la escena nueva.
3. Legibilidad: la ruta y los landmarks se ven desde la cámara (medido con buffer de visibilidad).
4. Pruebas de mutación: romper una regla de traducción debe hacer fallar alguna prueba.

## Mock siguiente (propuesto; sin construir)
32x32: mapa viejo (casillas planas, 3 landmarks, zonas, escaleras en las puertas) a la izquierda; a la derecha la escena traducida con cámara en perspectiva de 40 grados, fachadas/acantilados de fondo, peldaños en las puertas, primer plano borroso. Con la comprobación de pasabilidad en ambos.

## Decisiones
1. ¿Se mantiene la regla de 2 tiles = 1 personaje en el mapa viejo (casilla = 1 tile)?
2. ¿Las capturas: nada en el repo público (solo el catálogo)? ¿O las ponemos en un lugar privado?
3. ¿Hago el mock de los dos mapas?
