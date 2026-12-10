<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v58.md | created_at: 2026-10-30T21:08:20.645275Z -->

# Pase de diseño del cristalizador v58 — los bordes de Diorama según el TEMA (cueva y mar)

Continuación de v56/v57: el borde de Diorama depende del tema (P0). Mismos perfiles (ISLA, ARENA, CIMA, QUEB, RANK) sobre la ventana generada de 6 cuartos, con terH 0.8 H, cambiando solo el recinto exterior: **cueva** = tras el perfil sube una masa de roca (+1.5 H, color roca, sin árboles); **mar** = lo que queda bajo −0.2 H es agua hundida (−0.5 H). Código: `gen_window.py` (THEME, SEA; respaldo `gen_window_v3.py`), `gen_border5.py`. Hoja: `sheet_theme_all.png` (filas: cueva RANK, cueva QUEB plano, mar RANK, mar CIMA plano, mar QUEB plano; columnas hero / general / pitch 40).

## Lectura a ojo (n = 1 ventana, NO verificado)
- **Cueva:** QUEBRADA lee como cañón/pared de cueva con piso interior; RANK da pared trasera + foso de agua (Isla) + rampa de arena: legible como recinto de roca. La masa elevada tapa algo de fondo, pero a diferencia del bosque el borde ES el recinto.
- **Mar:** CIMA es el tipo más claro: la huella lee como isla-meseta con costa acantilada, y los separadores internos quedan como ensenadas. QUEBRADA = muro + caída al mar. RANK mezcla playa-foso (Isla), bordes verdes elevados (Arena) y cabo (Quebrada): es el que más se parece a una costa natural variada.
- Contraste con bosque (v57): el mismo perfil que desaparecía bajo la copa se lee bien cuando el recinto es roca o agua. **El tipo de borde depende del tema**, como el usuario ya sostenía (mecánicas agnósticas al tema pero con expresión por tema).
- Persiste el listoneado de las caras (peldaños de 0.2 H con cara continua): falta textura de transición por pieza (contrato de textura).

## Pendiente
Separar borde exterior de separadores internos (hoy los separadores también reciben foso/ensenada); hito del Mirador y marco de puertas; probar con alturas por rango reales del mapa viejo; fusionar R4 y filas v54–v58 en recetas y registro; definir la relación terH/H con el usuario.
