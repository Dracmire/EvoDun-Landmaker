<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v74.md | created_at: 2026-10-31T07:10:38.047650Z -->

# Pase de diseño del cristalizador — v74 (31-oct-2026)
## Frontplane / backplane con Cam 6 (pitch 25 / FOV 30), héroe al 14 %

Cámara cerrada [U]: Stage = Cam 6; el resto queda como polish (30/25 variante "DQ3", 25/35 límite "Octopath", 40/30 descartada).

Prueba [R]: ventana DAC con alturas reales (FLAT=False), 4 puntos libres de la ruta de camara a fondo, héroe centrado y pegado al final; 3 pilares de 2.3 H en primer plano (script `fb_pass.py`, lámina `sheet_fb_B_frontplane.png`, sin objetos: `sheet_fb_A_sin.png`).

Resultados:
- Backplane: el muro/relieve del fondo sube sobre el héroe y se ve en los 4 puntos; con pitch 25 hay fondo en todos [Ref: coincide con captures de Octopath/DQ3 con fondo poblado].
- Frontplane: pilares de 2.3 H hacia la cámara se leen sin tapar al héroe, que se dibuja encima (la oclusión real es de Unity). Dosel de árboles en primer plano (4.º punto) también deja al héroe legible.
- El héroe queda en (0.50, 0.50); solo en el borde del mapa se descentra (0.55), como Zelda.
- Primer intento con 'post' (0.8 unidades) salió como palito: los objetos altos deben declararse con altura en H.

No verificado: ningún criterio de altura máxima del relieve por paso (¿≈1 cabeza?) sigue sin confirmar; solo se probó en bosque.
Siguiente: H9 (máscara de luz/sombra), H10 (des-aplanadores).
