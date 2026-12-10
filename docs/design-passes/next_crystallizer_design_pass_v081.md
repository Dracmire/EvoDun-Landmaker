<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v81.md | created_at: 2026-10-31T16:47:30.206613Z -->

# v81 (31-oct-2026) — Comparación de cámaras con landmark en transición; bend con horizonte compensado

[U] 13:45: procede con la cámara DQ3 y compara; a simple vista el bend necesita ajustar la cámara para que coincida el horizonte, si no, no se percibe su efecto sobre el landmark.

Mock `lm_cams.py` -> `sheet_landmark_cams.png`. Landmark 3 H con transición de altura (1.5 → 3 H entre 8 y 2 H, v80), héroe 14 %, distancias 8 / 6 / 4 / 2 H. Filas:
1. Cam 6 (25/30). 2. Octopath (25/35). 3. DQ3 (30/25) con fragmento tipo tienda (puesto + barril + cartel). 4. Cam 6 + bend 0.012 sin compensar. 5. Bend 0.012 con pitch 20. 6. Bend 0.02 con pitch 15.

Resultados [R, a ojo]:
- Cam 6 vs Octopath (25/35): casi iguales con el héroe fijo; 25/35 muestra algo más de capas en el fondo. A 8 H ambas dejan ver la tapa de la torre y la bandera apenas.
- DQ3 (30/25): mira más al piso; de lejos la torre se corta más arriba (a 8 H apenas asoma), pero de cerca el fragmento tipo tienda se lee muy bien (puesto rojo, barril, cartel) y el espacio de piso para interactuar es mayor.
- Bend sin compensar (fila 4): casi no se nota la diferencia con la fila 1. Confirma lo del usuario.
- Bend + pitch 20 (fila 5): aparecen capas de árboles y un poco de cielo; la torre se ve completa con bandera a 8 y 6 H; es la lectura lejana más fuerte con el suelo todavía dominante.
- Bend 0.02 + pitch 15 (fila 6): horizonte y cielo muy marcados; dramático, pero expone cielo y la torre queda pequeña; requiere una escena construida para mostrarlo.

Lectura [R, a confirmar]: la cámara depende del propósito de la sala, no hay una sola. Sala con landmark al fondo (eje Z): estilo Octopath, con bend 0.012 y pitch ~20. Sala de ítems/tienda o hub: estilo DQ3 (30/25), fragmento grande de cerca. Cam 6 sigue como base. Para que el bend se perciba hay que bajar el pitch junto con él (regla: pitch ≈ 25 − bend·500, a calibrar).
No probado: cómo cambia la regla de una cabeza con pitch 20 (cerca/héroe ≈ 1.42 según la tabla de v73, sobre el límite 1.32–1.40).
