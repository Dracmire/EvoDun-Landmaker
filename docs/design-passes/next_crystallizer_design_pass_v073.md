<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v73.md | created_at: 2026-10-31T06:56:56.285994Z -->

# Pase de diseño del cristalizador — v73 (31-oct-2026)
## Escalas: candidatas vs Octopath vs DQ3

Etiquetas: [U] usuario · [R] mío · [Ref] medido en capturas · [Repo] ya en el repo.

## Qué se hizo
- Usé las 13 capturas ya en disco (Octopath o1–o7, DQ3 g1–g6, con rejilla) y medí a ojo, con zoom, alto de sprites y fila de los pies.
- Recalculé las cámaras candidatas con héroe al 14 % del alto (antes 12 %), con el modelo del motor: escala del billboard = f / profundidad del pie (sin acortamiento por pitch).
- Lámina: `sheet_cmp_refs.png` (3 Octopath, 3 DQ3, 6 candidatas con héroe azul y adultos naranjas cerca/lejos). Script: `compare_scales.py`.

## Datos de referencia [Ref] (error ±5 px por sprite; ±0.25 en las razones)
| Captura | Héroe/cuadro | Adulto cerca / héroe | Nota |
|---|---|---|---|
| Octopath o5 | ~13 % | ~1.55 | ajuste con 5 sprites; los sombreros contaminan |
| Octopath o7 | 10–13 % | ~1.34 | 3 sprites, filas .2–.98, ajuste consistente |
| Octopath o3 | ~14 % | ~1.9 | solo 2 puntos (NPC lejano vs grupo) |
| Octopath o4 | ~13 % | ~1.0 | grupo y NPC cercano con la misma altura (filas .68 y .80): ruido o poca perspectiva |
| DQ3 g5 | ~14 % | ~1.54 | NPC lejano vs grupo |
| DQ3 g4 | ~16 % | — | grupo en columna, sin gradiente medible |
| DQ3 g3 | ~17 % | — | cueva |
| DQ3 g1 / g2 | ~8 % | — | cueva ancha / cripta |
| DQ3 g6 | ~12 % | — | héroe en el borde del mapa |
- Héroe/cuadro: Octopath 10–14 %, DQ3 8–17 %. g1 y g3 son ambas cuevas y difieren (8 % vs 17 %): causa desconocida (zoom, escena o corte), no alcanza para afirmar "cámara por tema".
- Cerca/héroe: mediana ≈1.5, rango 1.0–1.9, solo 5 capturas útiles.
- Proporción de cabeza (3 sprites): Octopath 0.32–0.35, DQ3 ≈0.4 (con el pelo). Con la regla de "una cabeza", cerca/héroe ≤ 1.32–1.40 (antes supuse 1.25–1.33).

## Candidatas con héroe al 14 % [R]
| pitch/FOV | cerca (pie en .95) | lejos (pie en .2) | g = h(.85)/h(.5) | fila del horizonte |
|---|---|---|---|---|
| 25/30 (Cam 6) | 1.39 | 0.60 | 1.40 | −0.37 |
| 25/35 | 1.46 | 0.54 | 1.47 | −0.24 |
| 30/30 | 1.32 | 0.67 | 1.32 | −0.58 |
| 30/25 | 1.27 | 0.72 | 1.27 | −0.80 |
| 40/30 | 1.22 | 0.76 | 1.22 | −1.07 |
| 25/20 | 1.27 | 0.73 | 1.26 | −0.82 |
(cerca y lejos relativos al héroe; horizonte < 0 = sobre el borde superior del cuadro)

## Hallazgos
1. Las seis candidatas caen dentro del rango medido en las referencias (1.0–1.9); los números no separan a Cam 6 de 30/30. Se separan por vista: 40/30 casi no tiene perspectiva (1.22) y 25/20 pierde fondo; se descartan.
2. Cam 6 (25/30) cumple la regla de una cabeza con proporciones de DQ3 (1.39 ≤ 1.40) y se pasa por ~0.06 con las de Octopath (≤ 1.32–1.35). 30/30 cumple con ambas.
3. Las referencias muestran fondo poblado sobre el héroe (o3, o5, o7, g5, g6); eso pide pitch ≤ 30. g4 es la excepción (picado).
4. El valor de pitch/FOV de Cam 6 no hay que cambiarlo: lo que aplana el visor actual es el encuadre a escala de mapa (cerca/lejos 1.21 en [R] v67). Hay que seguir al héroe con encuadre a escala de héroe (12–14 %).

## Decisión propuesta [R], pendiente del ojo del usuario
- Stage = Cam 6 (pitch 25 / FOV 30) con seguimiento del héroe al 13–14 %.
- Cam 8 reservada como variante más calmada: pitch 30 / FOV 30 (cerca 1.32, lejos 0.67), válida con la regla de una cabeza en ambas proporciones.

## No verificado
- Mediciones a ojo sobre capturas borrosas y con rejilla; error de ±0.25 en las razones.
- Proporción de cabeza de nuestro propio sprite (desconocida).
- Que el 14 % sea el valor correcto: el rango observado es 8–17 %.
- Cómo se ve esto con un cristalizador real (la lámina usa la ventana DAC plana con bosque).

## Siguiente
- El usuario elige entre Cam 6 y 30/30 mirando la lámina.
- Pase frontplane/backplane, H9 (máscara de luz/sombra), H10 (des-aplanadores).
