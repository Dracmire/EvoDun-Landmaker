<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v117.md | created_at: 2026-11-04T04:54:34.321070Z -->

# next_crystallizer_design_pass_v117 — S3: 14 FAIL en test_stage_ui.js (4-nov-2026)

Contexto: CC verifica la rama stage-s3 (S3 = yaw 180 + escalones A1 + rampPreferFill en dac_stage). node 39/0 FAIL; ui 1318 PASS / 14 FAIL, todos en `test_stage_ui.js`; regress y zbuf en curso al escribir esto. CC se paró antes de tocar tests de S1/S2a y pidió OK.

NO VERIFICADO por mí: la rama `stage-s3` no está subida a origin (fetch hecho el 4-nov), así que no he visto ni el diff ni `test_stage_s3_ui.js`. Todo lo que sigue sale del log de CC.

## Los 14 fallos (diagnóstico de CC)
- T1 + T2 (2): terreno de dac_stage = real_chain5 del modo 2. Los peldaños A1 añaden niveles de puente (15 → 23) y T2 ve 11 tiles distintas entre ventana y mapa completo (9 tallados solo en la ventana, 2 solo en el mapa). Con rampas coincidían.
- 12 de cámara y héroe: asumen yaw 0. A yaw 180 el lado cercano es el norte, L/R se intercambian, las flechas se invierten, y el héroe de la sala 17 cae en el clamp de lado cercano a tilesPerH 3 (heroFrac 0.1 y 0.14, dpr 1 y 2).

## Mi lectura [R]
- Son consecuencias de decisiones aprobadas (yaw 180, A1), no bugs de código. Dos matices:
  1. "Héroe centrado" falla porque el arranque de la sala 17 queda dentro del clamp cercano a tilesPerH 3. Es un efecto visible, no solo de test. Margen N de la ventana = 24 tiles (`shape.js:126`).
  2. T2 no es solo un test: "ventana = mapa completo" era la garantía de que la ventana es un recorte fiel del mundo. Con escalones, 2–3 transiciones eligen otro paso en la ventana.
- Propuesta de CC (aprobada con condiciones): `st.stage.yaw = 0` fijo en test_stage_ui.js para los 12; T1/T2 comparados con el estilo de transición del modo 2 (stairStyle 1, tread 2, rampPreferFill off).
- Condiciones: (1) los 12 comportamientos con contraparte a yaw 180 en test_stage_s3_ui.js, con expectativas derivadas del yaw; (2) T1/T2 con una mutación deliberada cada uno para comprobar que siguen mordiendo (lección de v113); (3) test S3 que fije que ventana y mapa solo difieren en huellas de peldaños (11 tiles documentados); (4) capturas y datos del arranque a yaw 180 en tilesPerH 2 y 3; (5) causa de las 2–3 transiciones distintas (lectura).

## Decisión del usuario
- D4: aceptar que la ventana difiera del mapa completo en 2–3 transiciones (11 tiles) con peldaños. Recomendación [R]: aceptar y documentar (la ventana es la cristalización de la incursión). Contra: la slice es parte del mundo.

Siguiente nota: v118.
