<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v61.md | created_at: 2026-10-30T22:26:11.958606Z -->

# Pase de diseño del cristalizador v61 — primer paso hacia el MVP: el selector de v60 sobre Forest

Se llevó el selector por dirección al mapa viejo (Forest) con el mismo perfil de bordes que la ventana DAC (forest4.py: QHALF/MHALF + árboles de fondo omitidos en el lado abierto; respaldo forest4_v1.py; script forest4_sel.py; hoja `sheet_forest_sel.png`).

Asignación por zona del zooning [R, sin regla de POI del usuario]: valle y senderos y talud = Hub → ARENA; mesetas NO y SO (un solo borde abierto) = X/Z → QUEBRADA de medio cuerpo; meseta N con la torre (POI al fondo) = MIRADOR de medio cuerpo (provisorio: la torre hace de hito).

Lectura a ojo (NO verificado): la Quebrada del NO muestra el cañón con orilla opuesta; el lado abierto del Mirador deja cielo y llano detrás de la meseta N; Arena del valle casi no se ve bajo la copa. Se mantienen las fallas: caras listoneadas, un solo mapa, asignación a mano.

NO es todavía el MVP: siguen siendo dos scripts (forest4.py, gen_window.py) con la misma regla duplicada. Falta el runner único con contrato de datos común (zonas con nivel, dirección, puertas, POI, tema) y la regla del POI del usuario.
