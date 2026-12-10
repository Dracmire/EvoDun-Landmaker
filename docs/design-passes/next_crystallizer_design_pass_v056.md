<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v56.md | created_at: 2026-10-30T20:14:16.501083Z -->

# Pase de diseño del cristalizador v56 — bordes con los tipos de Diorama (sin pocket)

Origen: el usuario aclaró (17:09) que las "reglas de borde" son el tratamiento de los Dioramas (cima, quebrada, arena, isla, mirador; cada una con versión alta y baja; mecánicas agnósticas al tema). Sin pocket, el resultado es solo el borde y el framing. Pidió probar eso Y lo que ya mostré (T / L).

## Qué se hizo [R]
Portar los perfiles de `T.dioProfile` (src/roomtypes.js, D31/D32) como bordes sobre la ventana generada (DAC → 6 cuartos 66,65,61,47,35,32), con la huella = unión de cuartos y el "pocket" = todo lo no libre. Perfiles RELATIVOS a la huella, snap hacia abajo a 0.25 terH, anillo = 1 tile DAC = 1/3 H (DS=3), terH = 0.4 H (hipótesis; probado 0.4 y 0.8).
- ISLA (Low): agua plana a −0.7 terH, anillo de 6; fuera, nivel de huella.
- ARENA (Mid): borde sube +2.5 terH en 6 anillos; corte bajo del lado cámara (+0.3).
- CIMA (High, flanco abrazador D32): desciende de la huella al suelo (3 terH en 5 anillos), sin corte de cámara.
- QUEBRADA (High, 1 puerta): muro detrás +1.5 terH en 2 anillos; caída en el lado de la cámara en 3 anillos hasta suelo −1.5.
- MIRADOR (High, ≥2 puertas): plataforma +1 terH sobre el llano, sin muros; hito no implementado.
- RANK: tipo por cuarto según su nivel (más bajo = Isla, más alto = Quebrada o Mirador según nº de puertas, resto = Arena), offsets suavizados entre tipos.
Código: `claude/hd2d_gen_code_borders.md`. Hojas: `sheet_dio_all.png`, `sheet_dio_2.png`.

## Lectura a ojo (n = 1 ventana, NO verificado)
- **ISLA** es la que mejor enmarca: foso de agua legible a escala héroe, sin props; funciona como borde y también como separador interno.
- **QUEBRADA** con terH 0.8 H: pared trasera con caras reales y caída frontal; la más legible como acantilado.
- **ARENA** a 0.4 H sale como listones finos (peldaños de 0.1 H ≈ medio celda); a 0.8 H mejora pero sigue "escalera".
- **CIMA y MIRADOR** casi no se ven desde la cámara alta: el descenso queda detrás del borde de la huella. Como borde exterior no aportan framing en esta toma (su valor sería en silueta desde abajo).
- **RANK** funciona mecánicamente; las transiciones entre tipos en los cambios de cuarto se notan (escalera de arena junto a agua).
- Comparado con lo mío anterior: T (estratos t3) sigue siendo el mejor muro; ISLA es el mejor "borde blando" y reemplaza a L (mi lago era una Isla informal).

## Limitaciones
- Los separadores internos entre cuartos también reciben el perfil (foso en medio de la ventana): hay que separar borde exterior de separador interior.
- terH = 0.4 H es mío; el repo no da relación con H.
- Sin marco de puertas (frame mask) ni hito del Mirador; sin ascenso para decidir Cima (regla A del repo).
- Ventana FLAT para aislar; RANK usa alturas por rol que también son hipótesis (0 / 0.4 / 0.8 H).

## Siguiente
Decidir con el usuario: ¿ISLA + QUEBRADA como pareja baja/alta por defecto? Separar exterior/interior; repetir sobre mapa viejo (Forest zooning) donde el rank sale de las zonas (valle = Low, meseta = High); ajustar terH; añadir hito de Mirador y marco de puertas.
