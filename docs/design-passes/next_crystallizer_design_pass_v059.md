<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v59.md | created_at: 2026-10-30T21:20:10.411319Z -->

# Pase de diseño del cristalizador v59 — Quebrada y Mirador de medio cuerpo (bosque)

Corrección del usuario [U, v58]: Quebrada y Mirador sobresalían poco porque en el original se trataban de **medio cuerpo**: solo una mitad llevaba el perfil y la otra tenía bordes duros (agua, montaña). En bosque la otra mitad se llena con el **borde original mío** (masa de copa a nivel de huella). Además la Quebrada puede aplicarse a **la orilla opuesta**, para que la cara del acantilado se vea desde la cámara (solo cuando corresponda).

## Implementación [R] (gen_window.py, MODE 'QHALF' y 'MHALF'; respaldo gen_window_v4.py; scripts gen_border6/7.py)
- Peso de mitad wb = clip(−nv·2 + 0.25, 0, 1): 1 detrás de la huella, 0 hacia la cámara, transición en los lados. Offset = wb · perfil (la mitad cámara queda en 0 = bosque original).
- QUEBRADA media: interp(dr en anillos) [0→0, 3→−2.5 terH, 7→−2.5 terH, 9→+1 terH]: caída, lecho del cañón y orilla opuesta que sube; sin árboles de fondo en el cañón (dr < 10). terH 0.8 H.
- MIRADOR medio: la huella es plataforma +1 terH sobre el llano (cae en 2 anillos), sin muros, lado abierto sin árboles (dr < 16), hito de roca (~2.8 terH sobre la plataforma) a 9 anillos detrás de la huella en el eje central.

## Lectura a ojo (n = 1 ventana, NO verificado)
- QUEBRADA media: la orilla opuesta muestra su cara hacia la cámara, el recinto de bosque sigue legible en la otra mitad: mucho mejor que la Quebrada de cuerpo completo (v56), cuya caída frontal no se veía.
- MIRADOR medio: claro abierto al fondo con hito de roca visible; la mitad cámara sigue cerrada por el bosque. El hito es un bloque liso con tapa de pasto (modelo propio pendiente).
- Falla: caras listoneadas; sin marco de puertas; la transición entre mitades se ve algo abrupta en los costados.
- Hojas: `sheet_half_all.png`, `sheet_half_m2.png`.
