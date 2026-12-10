<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v57.md | created_at: 2026-10-30T20:37:23.189851Z -->

# Pase de diseño del cristalizador v57 — bordes de Diorama sobre el mapa viejo (Forest)

Continuación de v56. Mismo bloque de perfiles (ISLA, ARENA, CIMA, QUEB) aplicado a Forest con el tipo elegido por la zona del zooning (v53) del borde más cercano: valle y senderos = Low (ISLA), talud oscuro = Mid (ARENA), mesetas = High (QUEB; variante CIMA). Huella = rectángulo 26×23 del mapa viejo; fuera = masa de bosque. terH 0.8 H, anillo 1/3 H. Código: `forest4.py`, `forest4_try.py` (copia de forest3 con bloque BORDER). Hoja: `sheet_forest4_all.png` (filas: sin borde, rango, cima, arena, quebrada; columnas: NO Cam 6, N pitch 40, general).

## Lectura a ojo (n = 1 mapa, NO verificado)
- En un bosque cerrado el borde queda **casi todo oculto por la masa de copa** y los oclusores: el perfil se lee solo donde el terreno se asoma entre troncos.
- Donde se asoma, ARENA y QUEBRADA salen como **listones horizontales de tierra** (peldaños de 0.2 H pintados como cara de tierra): se lee "empalizada/terraza", no roca ni talud natural. Hace falta textura de transición en la cara (ya señalado por [U] para escalones sobre pasto).
- CIMA hace bajar el suelo y, con árboles apoyados en el terreno, **aparece cielo** detrás de la huella (los árboles de fondo bajan con el terreno). Para un bosque cerrado no sirve tal cual: hay que anclar la masa de copa a la altura de la huella.
- ISLA en NO asoma solo un parche de agua; con el tema bosque el foso no tiene sentido narrativo en el borde exterior.
- Conclusión provisoria: los tipos Diorama como borde exterior dependen del TEMA (P0): en bosque cerrado el recinto lo da la copa y el perfil casi no se ve; en cueva/acantilado/isla abierta sí aportarían. Coincide con la nota v55 de que T (estratos) y L (suave) eran los más usables.

## Fallas / pendiente
- Cara de los peldaños sin textura de transición; árboles de fondo siguen la altura del terreno (cielo con CIMA); NO hay marco de puertas ni separación exterior/interior (en Forest no aplica: el exterior es el borde del mapa).
- Falta probar el borde sobre un tema donde el recinto sea roca (cueva) o agua (isla abierta), y con el rango real por zona vs. la hipótesis de alturas por zona (0.6 / 0.3 / 0).
