<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v136.md | created_at: 2026-11-06T02:03:59.259056Z -->

# v136 — #63 mergeado; diseño y GO de S4c (landmark en transición) (2026-11-05)

Base: origin/main 02d3154 (#63 mergeado por el usuario; incluye #61, #62).

## Origen de S4c [Ref/U/R]
- v79 [R]: el mecanismo de dos objetos resuelve la lectura cercana, no la lejana de un landmark alto (a 14 % y 11 H de distancia solo cabe ~5 % del alto del cuadro sobre la base).
- v80 [U + R, mock `lm_room.py`]: variante C = transición de altura aparente con smoothstep entre d_far 8 H y d_near 2 H: 1.5 → 1.9 → 2.6 → 3.0 H; cima dentro del cuadro siempre (0.08–0.11) con tapa visible; antorchas y cartel de base entran a ≤ 4 H. Hipótesis de sala 8 / 2 H «sin medir».
- v83 [U]: mecanismo cerrado por ahora; bend y fisheye descartados.
- v76 [U]: billboard hereda paleta, barritas, contorno y niebla del tema.
- S4 PASO 0 [CC]: escalar en el dibujo 0.086 ms por 40 billboards vs. reconstruir la forma 0.97–2.16 s: la altura variable va en el dibujo, no en S. 431 px sobre los pies del héroe (≈ 4.08 H).

## Medido por mí en main 02d3154 (sonda en página, dac_stage)
- `stageRooms` = [17, 10, 20, 27, 6, 5]; yaw 180; tilesPerH 2; héroe inicial (61.5, 117.5).
- 4 transiciones (escaleras) con bottom → top: (61,117)→(61,121), (76,122)→(76,125), (18,132)→(18,136), (76,134)→(76,137) [coordenadas de mapa].
- `S.region` no distingue salas (una sola región con 2251 tiles caminables): la ubicación por sala la resuelve CC con la tabla de salas, no yo. NO VERIFICADO si la sala 5 admite una base visible a 8 H dentro de la propia sala.

## Decisiones propuestas [R] (el usuario aprueba o cambia)
1. Landmark = `kind: 'landmark'` de la lista `objects`; mismo interruptor.
2. h(d) = hFar + (hNear − hFar)·smoothstep(clamp((dFar − d)/(dFar − dNear))); d = distancia en el suelo héroe–base en H; por defecto 1.5 / 3 H, 8 / 2 H (hipótesis de v80).
3. Se escala en el dibujo; S y S.cache no cambian al mover el héroe ni al encender.
4. Detalle de base a d ≤ 4 H: 2 faroles de 1.2 H a ±1 tile y un cartel de 0.6 H; alfa smoothstep 4 → 3 H; tabla de hipótesis en objects.js; sin volumen nuevo.
5. Colocación: al fondo de la última sala de la cadena (sala 5), caminable, reglas de S4a, base visible a 8 / 6 / 4 / 2 H dentro de la sala; CC informa coordenadas.
6. Silueta cortada permitida; CC mide y publica la tabla d → px y margen de la cima (primera medición real de la hipótesis de v80).
7. Parámetros en el manifiesto, validados, inertes (S5).
GO en `claude/stage_m3_s4c_go.md`.

## Pulido abierto
`fitSc` dependiente de la extensión de S (S6); `winExit` con `S = null`; checkbox con manifest `objects:'on'`; trazo del héroe vs. objetos; `--shard` sin sufijo en `--out`; requisito bash >= 4; refrescar pesos de verify con la pasada de #63.

## Siguiente
Tras la aprobación: pegar el GO a CC. Luego S5 (tratamiento JSON: hace efectivas las claves `viewer.stage.*`), S6 (calibración con pares de pantallas), S2b.
