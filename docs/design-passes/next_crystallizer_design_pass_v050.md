<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v50.md | created_at: 2026-10-30T17:23:19.040270Z -->

# v50 — Aurheas: altura hacia abajo + referencia Shrine of the Plains

## Corrección del usuario [U]
- El montículo de Aurheas es casi plano; su "altura real" es un problema de TEXTURADO, no de altura (v49 corregía hacia arriba: error).
- La altura real de Aurheas está en que el estanque tiene un borde que indica PROFUNDIDAD. Corrección hacia ABAJO: el agua deja espacio a un borde/pared; si no, es una playa de estanque, no un estanque profundo.
- El render de Forest no se había visto (solo los mapas); la torre sin detalle es aceptable porque aún no hay props.
- El remake de "Forest" es **Shrine of the Plains** (3 capturas + mapa de área). Nueva referencia base.

## Implementación (aurheas2.py, backup aurheas2_v4.py)
- DOME_H 0.35 -> 0.08 H (montículo casi plano; el volumen va por sombreado/textura).
- WDEPTH = agua a -0.35 H (probado 0.15 / 0.35 / 0.6); minface 0.15 celdas.
- Caras de celdas de tierra a <=2.2*SF del agua pintadas tierra (EARTH mezclado .8) = pared del estanque.
- Agua junto a la pared oscurecida (sombra de la pared sobre el agua, 1.3*SF) = pista de profundidad, no efecto.
- Resultado: con -0.35 y -0.6 H se lee estanque hundido; con -0.15 sigue leyéndose playa. [R, a ojo, n=1]
- Regla candidata: nivel de agua >= 0.35 H bajo la orilla + pared de tierra + sombra de pared. [R]

## Shrine of the Plains (observado en capturas, NO VERIFICADO con medición)
- Senderos de tierra irregulares con borde difuso hacia el pasto, sin escalones.
- Cortes de tierra (taludes marrones) al borde del bosque: relieve en forma de pared baja, no rampa.
- Rocas lisas grandes, arbustos, flores sueltas, barril = props; copas grandes desenfocadas en primer plano.
- Mapa: caminos que se cruzan en plaza central, santuario rectangular al norte, bosque oscuro en borde.

## Pendiente
- Rehacer el mapa Forest con Shrine of the Plains como referencia (pasos: viejo -> nuevo con bordes -> alturas).
- Registrar R1b (Aurheas v5) en hd2d_recipes.md y filas v49/v50 en hd2d_attempts_log.md.
- Expansión pasillo x1.5 / hub x2-2.2 en la cadena R2 (no hecho).
