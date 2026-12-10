<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v105.md | created_at: 2026-11-03T16:13:46.033634Z -->

# v105 — Aclaración sobre rampas entre terrazas (no son bordes) y la opción Cake

Origen: [U] usuario, [R] yo, [Repo] código.

## Aclaración [U, 3-nov]
- Las escaleras / rampas entre terrazas son cortas y anchas porque representan una subida; sin esa regla el sistema genera escaleras de varios tiles de largo que no van con el terreno u ocupan mucho espacio. Por eso `rampDepth` es fijo y corto (comentario "user's decision" en `shape.js:582`). Este motivo se mantiene: ninguna solución de S3 debe alargar las rampas.
- El usuario no ve el problema de la rampa oculta y pregunta si Cake serviría como subida más natural.

## Mi respuesta [R]
- El tema es de **rampas entre niveles (transiciones, S3)**, no de bordes (S2). Los bordes no se ven afectados.
- El efecto: con terrazas de 2 H la rampa corta y ancha tiene una inclinación de 1.12 (≈ 48°) y Cam 6 mira desde 25°; una superficie que sube hacia la cámara con más inclinación que el ángulo de la cámara queda de espaldas y se ve solo la muesca en el acantilado. Es un efecto de la rampa "lisa" de este visor (superficie sin peldaños) combinada con la altura de la terraza, no un defecto del diseño corto y ancho. Importa para la comparación por tomas emparejadas (S6) y para la lectura por ojo; no importa para la geometría ni para Unity (arte y transitabilidad son de Unity [U 31-oct]).
- No bloquea S2 ni S2a. Queda como límite documentado hasta S3.
- **Cake** [Repo, v55]: anillos de 1 tile (3), cada uno sube 0.3 terH, con un lado cortado hacia la cámara; el DAC lo usa cuando la ruta cambia de terraza dentro de una sala. Sería una subida gradual y visible. Pero [U 29-oct, v89 C5 y R5]: en el modo 3 "Cake rings y muros de Ascensión no pasan al mapa nuevo". Reabrir esa decisión sería del usuario. NO VERIFICADO si Cake sustituye la rampa entre salas o solo la subida dentro de la sala (la línea de información del visor indica que la ruta cambia de terraza "only on the ramps between rooms, never inside a room" cuando no hay Cake por ruta).

## Opciones para S3 (a decidir después de los bordes)
1. Dejarlo como está (límite documentado).
2. Probar `stairStyle` 0 (peldaños) en `dac_stage`.
3. Reabrir Cake en el modo 3.
4. Alargar la rampa: descartada por [U].
Primero un paso 0 de solo lectura con capturas de las opciones 2 y 3.
