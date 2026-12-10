<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v68.md | created_at: 2026-10-31T05:22:07.403458Z -->

# v68 — Perspectiva: qué se sabe de las cámaras HD-2D y barrido de FOV

## Qué dicen las fuentes (buscado; NO VERIFICADO más allá de lo citado)
- Octopath Traveler usa **cámara fija**; en tácticos (Triangle Strategy) el mapa se rota 360° y hubo que hacerlo "observable desde todos lados" (Nintendo Everything). Octopath II dejó de usar solo ángulo cenital, con "variedad de cámaras" hechas con funciones 3D de Unreal en vez de eventos con script (Nintendo Life, My Nintendo News).
- HD-2D = sprites + entorno 3D completo + luz puntual con sombras + tilt-shift, DoF, bloom, niebla → aspecto "diorama" (Wikipedia). Tilt-shift hace estrecha la zona nítida; el desenfoque selectivo es lo que hace que una escena grande parezca maqueta (Wikipedia, tilt-shift).
- DQ3 HD-2D: sensación de aislamiento y escala. Una reseña japonesa (note.com) lo atribuye a que la vista se limita a lo que los héroes podrían ver ("si ves demasiado lejos, el mundo se siente pequeño"), a montañas que extienden un poco el alcance y a volar que revela horizonte y cielo.
- **Ninguna fuente que encontré da FOV, distancia ni ángulo de cámara.** (Octopath en Unreal: Siliconera, Unreal Engine y Nintendo Life no los publican; el tutorial de v33 sí daba FOV 35–45 pero es de tercera mano.) Los números hay que **medirlos** en capturas, no citarlos.

## Barrido de FOV con el héroe fijo al 12 % del alto (calculado + render)
La analogía del usuario ("mug shot") es exacta: para mantener el tamaño del héroe, un FOV mayor acerca la cámara y exagera la profundidad.
| pitch | FOV | distancia de cámara | cerca/lejos (carriles ±6 H) | fondo a 18 H / héroe |
|---|---|---|---|---|
| 25 | 20 | 21.4 H | 1.68 | 0.57 |
| 25 | 30 (Cam 6) | 14.1 H | 2.26 | 0.46 |
| 25 | 45 | 9.1 H | 3.96 | 0.36 |
| 25 | 60 | 6.5 H | 10.86 | 0.29 |
(pitch 40 da las mismas razones; solo cambia cuánto suelo y cuánto fondo se ve.) Hoja: `sheet_fov_all.png`.
Referencia a ojo de las capturas del usuario: carril cercano/lejano ≈ 1.4–3 → entre FOV 20 y FOV 45 a encuadre de héroe.

## Lectura (a ojo, n = 1)
- **FOV y distancia son una sola perilla** (dolly zoom): FOV 20 se lee casi plano; FOV 60 deforma (héroe cercano gigante, fondo diminuto). FOV 30–45 es el rango útil.
- **El pitch es otra perilla independiente**: pitch 25 muestra suelo + pared/fondo + horizonte (escena de diorama con fondo); pitch 40 muestra casi puro suelo, sin fondo → más "mapa", menos escena. Es lo que hace sentir la diferencia entre ver "la mansión de lejos" y "la reja de cerca".
- Con estas dos perillas el modo puede declarar un **estilo de cámara por sección** (no una cámara única).

## Otras formas de perspectiva además de carriles [R]
1. **Profundidad de campo / tilt-shift como pista de distancia**: banda nítida alrededor del héroe, desenfoque hacia fondo y primer plano; ya existe `tiltband` en el motor del mock y el visor tiene Cam 6.
2. **Visibilidad limitada (aislamiento DQ3)**: el cristalizador declara un alcance visible por sección (niebla/cierre a cierta distancia); en cuadros abiertos de montaña o vuelo, el alcance crece. Es lo que hace sentir aventura en vez de maqueta.
3. **Lectura LOD de landmark**: silueta completa a distancia, fragmento en primer plano (H10).
4. **Carriles con elementos verticales** (v67): la forma Octopath.
5. **Horizonte/fondo visible según pitch**: el cierre de fondo (pared, edificios) como parte de la composición, no solo borde.

## Consecuencias [R]
- Candidato para **Cam 8** [U pendiente]: la misma perspectiva pero con **FOV como parámetro** (30–45) y pitch 25–40 por sección. El visor hoy fija FOV 30 (`PERSP_FOV` en `src/render.js`).
- El cristalizador declara por sección: estilo de cámara (FOV, pitch), alcance visible y encuadre a escala de héroe.
- Para cerrar números: medir en las capturas del usuario las razones de tamaño entre carriles con objetos de altura conocida (faroles espaciados) y deducir el FOV aparente.
