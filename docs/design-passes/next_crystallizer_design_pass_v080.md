<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v80.md | created_at: 2026-10-31T08:46:45.113783Z -->

# v80 (31-oct-2026) — Landmark dentro de una sala: la perspectiva tiene límites

[U] 05:45: la perspectiva no es infinita; debe quedar dentro de un framing; en una habitación hay un máximo que permite la cámara. Octopath mira hacia el fondo y necesita capas de profundidad más serias; DQ3 mira hacia abajo, así que de cerca su landmark es como una tienda de ítems y de lejos es la vista de la torre. La torre no se encoge del todo ni se agranda hasta el primer plano: hay una transición entre ambos. Dentro de una sala hay un máximo para el fragmento.

Mock [R] `lm_room.py` -> `sheet_landmark_room.png`: Cam 6, héroe 14 %, landmark de 3 H, sala con distancia máxima 8 H y mínima 2 H (hipótesis de sala, no medida). Tres variantes a 8 / 6 / 4 / 2 H:
- A real: la cima sale del cuadro a 8 y 6 H (cima en −0.04 y −0.01 del alto); a 4 y 2 H entra.
- B bend 0.012 (rolling log): la cima queda dentro del cuadro en todas las distancias (0.03–0.09), a 8 H justo en el borde; asoma un poco de cielo.
- C transición de altura (smoothstep entre 8 y 2 H: 1.5 → 1.9 → 2.6 → 3.0 H): cima dentro del cuadro siempre (0.08–0.11), con tapa visible, crecimiento continuo sin salto; antorchas y cartel de base entran a ≤ 4 H.

Conclusión [R]: dentro de una sala la lectura lejana sí funciona; C es la más limpia y no requiere shader (un parámetro de altura por distancia); B sirve de ayuda y su riesgo de desincronización se reduce al estar acotado a una sala.

Especificación de landmark propuesta [R, a confirmar]: `d_far` (máximo de la sala), `d_near` (máximo del fragmento), `H_far` (altura aparente de lejos, ~1.5 H), `H_full`, curva smoothstep, y detalle de base que entra a ≤ d_near·2. Estos parámetros dependen de la cámara: Octopath (pitch 25 / FOV 35, mira al fondo) pide más capas de profundidad; DQ3 (pitch 30 / FOV 25, mira al piso) hace que el fragmento cercano sea tipo tienda. No probado.
