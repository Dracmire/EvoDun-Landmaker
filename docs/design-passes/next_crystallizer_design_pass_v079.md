<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v79.md | created_at: 2026-10-31T08:15:49.348135Z -->

# v79 (31-oct-2026) — Prueba de landmark en dos objetos

[U] 05:14: prueba el de 2 objetos; aún no hay pruebas de que sirva.

Mock `lm_two.py` -> `sheet_landmark_two.png`: Cam 6, héroe 14 %, torre de 4 H. Lejos (11 / 8 / 6 H): billboard `towerT` (integrado: paleta, barritas, tapa y bandera), con la altura máxima que cabe en el cuadro (0.8 / 1.5 / 1.9 H, margen 10 %). Cerca (4 / 3 / 2 H): volumen de 4 H con bandera, antorchas y cartel de base.

Resultados [R, a ojo + cálculo]:
1. Lectura cercana: funciona. El fragmento (base con detalle y volumen cortado por el borde) se lee bien y tiene dónde interactuar.
2. Lectura lejana: no funciona para un landmark ALTO. El billboard cabe en el cuadro solo si se reduce a 0.8–1.9 H; se lee como un pilar bajo, no como un hito. La razón es de encuadre: a escala de héroe de 14 % y 11 H de distancia solo hay ~5 % del alto del cuadro sobre la base.
3. El cambio de billboard (1.9 H, con tapa) a volumen (4 H cortado) a 6→4 H es un salto grande de silueta.
4. Conclusión: el mecanismo de dos objetos resuelve la lectura cercana pero no la lejana de un landmark alto. Hipótesis [R] sin probar: la lectura lejana funciona con siluetas anchas y bajas (castillo, mansión, ruina) y no con altas.
5. Con v78: fisheye descartado; bend suave ayuda poco para la altura.

Pendiente: probar un landmark ancho y bajo con el mismo esquema; decidir con el usuario si los landmarks altos aceptan lectura de lejos solo como silueta cortada.
