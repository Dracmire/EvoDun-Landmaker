<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v106.md | created_at: 2026-11-03T16:23:18.131668Z -->

# v106 — Peldaños vs rampa propia: visibilidad a Cam 6 (3-nov)

## Entrada del usuario [U]
- No quiere el sistema completo Cake Room ni Ascension Room. Sí permite reutilizar SOLO la pieza "peldaños": usar una parte de un sistema no es usar el sistema.
- Dos opciones: (1) usar los peldaños, (2) generar una rampa propia. La rampa vieja (carveStairs estilo rampa) es "inapropiada en general".
- Sigue vigente [U]: las escaleras entre terrazas son cortas y anchas (las largas ocupan mucho espacio y no van con el terreno).

## Corrección mía (v104 estaba mal)
En v104 escribí que los peldaños horizontales de una escalera que sube hacia la cámara "sí se ven". Falso cuando el tramo es corto y empinado.

## Comprobación numérica [R], VERIFICADO (ejecutada)
Perfil lateral (profundidad × altura), rayos paralelos, pitch 25°, centro del cuadro. Escalera que SUBE hacia la cámara: alzada r, avance por peldaño d (en tiles).
- Regla: cada peldaño inferior muestra max(0, d − 2.146·r) de su huella. Se ve algo solo si r/d < tan 25° = 0.466 (igual que la rampa).
- Las contrahuellas miran hacia atrás (lejos de la cámara); el borde del peldaño de arriba tapa el de abajo.
| r | d | r/d | visible de cada huella inferior |
|---|---|---|---|
| 0.67 | 0.5 | 1.34 | 0 % |
| 0.67 | 1.0 | 0.67 | 0 % |
| 0.67 | 1.43 | 0.47 | 0 % |
| 0.67 | 2.0 | 0.34 | 28 % |
| 0.67 | 3.0 | 0.22 | 52 % |
| 0.33 | 1.0 | 0.33 | 30 % |
Siempre se ve el peldaño más alto (el más cercano a la cámara).

## Qué implica con las medidas del usuario [R, aritmética sobre [U]]
Medida del usuario: 6 peldaños por terraza de 1, ≈ 0.15–0.2 de la terraza cada uno (o 3 × 0.3).
- Terraza 2 H = 4 tiles (default S2a, tilesPerH 2): r ≈ 0.6–0.8 tiles → cada huella necesita d ≥ 1.3–1.7 tiles → escalera de 8–10 tiles. Es la escalera larga que el usuario descartó.
- Terraza de 1 tile (legado terH 1): r ≈ 0.15–0.2 → d ≥ 0.32–0.43 → ≈ 2–2.6 tiles de largo: cabe.
- Conclusión: el problema es la altura de terraza respecto al avance (pendiente global T/L < 0.466 ⇒ L > 2.146·T), no el estilo peldaño/rampa.

## Lo que NO está verificado
- Perspectiva FOV 30: el ángulo del rayo varía en el cuadro (≈ 10°–40°); la comprobación usa el centro con rayos paralelos.
- Orientación "sube alejándose de la cámara" (contrahuellas hacia la cámara, se ven) y lateral (sin oclusión por profundidad): razonado, no ejecutado. Coincide con las referencias (Octopath: escaleras al fondo, nivel alto detrás — v39, v14 R5).
- Cuál de las dos opciones (peldaños / rampa propia) se lee mejor: sin medir.

## Palancas de visibilidad (la forma no las cambia)
a) orientación del tramo (alejándose de la cámara o lateral → siempre legible); b) terrazas más bajas; c) cámara con más pitch (Cam 3, 40°: tan = 0.84); d) tramos largos (descartado [U]); e) elemento estilizado legible (el "peldaño" como placeholder, no como superficie real).

## Decisión pendiente / propuesta [R]
S3 PASO 0 (solo medir, sin implementar): comparar A) peldaños sueltos (`stairStyle 0` / pieza de peldaños de Cake) vs B) rampa propia, cada uno en 3 orientaciones (alejándose, lateral, hacia la cámara), a Cam 6 y Cam 3, con las medidas del usuario. Criterio: legible a Cam 6 + héroe puede caminarlo. Orden sin cambios: PR S1b → PR S2a → bordes (S2) → S3.
