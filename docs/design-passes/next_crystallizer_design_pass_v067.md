<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v67.md | created_at: 2026-10-31T05:13:04.930140Z -->

# v67 — Prueba de carriles de profundidad (H8)

Script `lanes.py` (scratchpad rpg16; usa gen_window.py SEL plano y forest4.py; 3 héroes extra en carriles -6 / 0 / +6 H en profundidad más el héroe central; variante con postes de ~3.5 H en los carriles). Hojas: `sheet_lanes_dac.png`, `sheet_lanes_forest.png`.

## Medido (fórmula de la cámara, no del render)
Escala en pantalla de un héroe en carril lejano / medio / cercano (±6 H de profundidad):
| Cámara y encuadre | lejos | medio | cerca | cerca/lejos |
|---|---|---|---|---|
| Cam 6 (pitch 25, FOV 30), héroe = 12 % del alto | 0.72 | 1.00 | 1.63 | **2.26** |
| Cam 6, encuadre del mapa (héroe = 3 %) | 0.91 | 1.00 | 1.11 | **1.21** |
| pitch 40 / FOV 40, héroe = 11 % | 0.68 | 1.00 | 1.92 | **2.85** |
Referencia a ojo de las capturas del usuario: 1.4–2.5.

## Lectura a ojo (n = 1 por mapa, NO verificado)
- **La cámara del visor sí tiene perspectiva; el encuadre la anula.** A encuadre de mapa, los carriles apenas cambian (1.21): es la sensación "casi ortográfica" que describió el usuario [U]. A encuadre de héroe (la forma de las capturas HD-2D), el carril lejano se ve claramente más lejos y pequeño y el cercano más grande (2.26). Es una decisión de composición del modo, no de la cámara.
- Los postes por carril (des-aplanadores mínimos) hacen visible la profundidad aun a encuadre de mapa: marcan la fuga y dan referencia de altura constante. Apoya la hipótesis H8 depende de H10 [R].
- Los árboles de fondo (masa de copa) ya aportan algo de esta lectura en Forest; en la ventana DAC, con el borde de roca, el fondo es una pared sin escala conocida.
- Falla: el héroe de carril cercano queda cortado/abajo en algunas tomas; los postes son troncos lisos sin gramática retro.

## Consecuencias para el diseño [R]
1. **El cristalizador debe declarar un encuadre por sección** (distancia de cámara a escala de héroe) y no solo la geometría; si no, el visor encuadra el mapa entero y se pierde H8.
2. **Cada sección necesita carriles con contenido distinto** (frente: fragmento cercano; medio: caminable; fondo: silueta completa del landmark), que es H3 + H8 + H10 juntos.
3. Los des-aplanadores son lo que hace legible la perspectiva: pasan de "decoración" a requisito.
