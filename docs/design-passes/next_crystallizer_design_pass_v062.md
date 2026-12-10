<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v62.md | created_at: 2026-10-31T00:21:34.997768Z -->

# Pase de diseño del cristalizador v62 — runner MVP: un solo módulo de bordes para mapa viejo y mapa generado

Refactor [R]: los perfiles de borde (ISLA, ARENA, CIMA, QUEB, QHALF, MHALF) salen de gen_window.py y forest4.py a un módulo único `borders.py` (`profiles(dr, nv, TH)` + `compose(...)`). Los dos adaptadores —mapa viejo con zooning (forest4.py, zona → tipo) y ventana DAC generada (gen_window.py MODE 'SEL', dirección → tipo)— llaman al mismo código. `run_mvp.py` corre ambos y produce `sheet_mvp.png`. Código: `claude/hd2d_borders_module_code.md`.

VERIFICADO (ejecutado): la clasificación de la ventana DAC es idéntica a v60 (66, 65, 61 Hub/Arena; 47 y 32 X/Quebrada; 35 Z/Mirador) tras el refactor; ambos mapas renderizan con el mismo módulo.
A ojo (NO verificado): el mapa generado muestra cañón/pared legible; el mapa viejo (Forest) deja el borde casi oculto bajo la copa, salvo en el NO. Las dos láminas no son comparables en detalle: mapa viejo y generado tienen escala y densidad distintas.

Alcance del MVP (v51) — estado: (1) vestido congelado ✔; (2) Forest cerrado: zooning + borde ✔, héroe/oclusión y landmark torre sin modelo ✘; (3) receta sobre mapa generado ✔ (ventana, separadores, bordes, selector); (4) un tema pasa sobre mapa viejo Y generado: ✔ para el tema bosque con bordes, a ojo y n = 1 por mapa.
Faltan: contrato de datos explícito (hoy los adaptadores arman a mano zona/dirección), regla del POI del usuario, textura de cara, relación terH/H, oclusión del héroe, segundo tema (cueva/mar) por el mismo runner.
