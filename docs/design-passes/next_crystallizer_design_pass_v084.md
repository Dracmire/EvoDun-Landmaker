<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v84.md | created_at: 2026-10-31T18:33:59.735286Z -->

# v84 (31-oct-2026) — H5: escala medida de la ventana DAC contra los rangos de referencia

Rangos de referencia [Ref v32, v35, v37–v46]: ruta 3.5–4 H; claros/hubs 7–16 H (v46: hub 16×13, pocket 13×11, ruta 3.6); elementos verticales L5 3–6 H.
Medición [R, `gen_window` SEL, bosque, DS = 3, 1 unidad de la ventana = 1 H = 4.88 celdas; diámetro inscrito por distancia al borde]: cadena de 6 salas.

| Sala | Área (H²) | Diám. inscrito (H) | Caja (H) |
| 32 | 11.6 | 3.3 | 5.5×3.7 |
| 35 | 22.7 | 4.3 | 6.8×4.5 |
| 47 | 55.9 | 4.8 | 8.0×12.7 |
| 61 | 35.0 | 5.5 | 5.9×7.8 |
| 66 | 56.6 | 6.6 | 8.8×8.8 |
| 65 | 97.7 | 9.3 | 11.7×10.9 |
Puertas (8): diámetro inscrito local 2.9–3.5 H (el radio de la zona de puerta es 1.5 H por mi código, 3.0 H de ancho).
Muro de fondo: 2.4 H sobre el piso (el rango 3–6 H es para pilares L5, que aquí no hay).

Lectura [R]:
- Rutas/puertas: 3.0–3.5 H, ligeramente bajo 3.5–4 H. Arreglo simple: radio de puerta 1.8 H (3.6 H).
- Claros: solo 1 de 6 salas entra en el rango de hub (7–16 H); el resto mide 3.3–6.6 H, más bien ruta ancha o bolsillo. Con DS = 2 (×1.5) los diámetros pasan a 5.0 / 6.5 / 7.2 / 8.3 / 9.9 / 14.0 H y 5 de 6 entran en hub, pero las puertas pasarían a 4.5 H (sobre el rango).
- Conclusión: una sola escala DS no cumple rutas y claros a la vez. Hipótesis [R]: escala por rol (v35: K 1.5–2.5 según rol, medido en DQ3): ensanchar las salas (DS ≈ 2) y fijar el ancho de ruta/puerta en 3.6 H por separado, que es "ensanchar lo caminable, no lo decorativo". Sin probar.
- Limitaciones: n = 1 ventana de 6 salas; roles (hub, ruta, bolsillo) no están etiquetados en el generador, así que no sé cuáles deberían ser hub; el eje medial incluye ramas espurias (por eso no uso sus percentiles).
