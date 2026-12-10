<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v39.md | created_at: 2026-10-30T07:24:03.873468Z -->

# Design pass v39 — 7 capturas de Octopath con cambios de profundidad (30-oct 04:22)

Entrada (usuario): capturas de Octopath con cambios de profundidad; los NPC son más pequeños al fondo. Lectura a ojo sobre cuadrícula, ±20–30 % (los sprites lejanos son pequeños y borrosos). n = 2 cuadros para la cámara (4 y 3), 4 para el desenfoque.

## 1. Escala de sprites con la profundidad (perspectiva real)
Cuadro 4 (plaza adoquinada), alto del sprite vs fila de los pies (px de la imagen original, alto 387): (259, 50), (203, 39), (125, 19), (37, 12). Un sprite al 10 % del alto del cuadro mide ≈ 0.24 del de la fila al 67 %; uno al 32 % mide ≈ 0.38.
Comparación con el modelo pinhole (tamaño ∝ sin α / cos δ), mismas filas (0.32 vs 0.67 del alto):
| Cámara | razón de tamaño |
|---|---|
| Octopath (medido, cuadro 4) | ≈ 0.38 |
| Cam 6 (FOV 30, pitch 25) | 0.67 |
| Candidata A (FOV 40, pitch 40) | 0.74 |
| FOV 40, pitch 15 | 0.36 |
| FOV 40, pitch 20 | 0.48 |
Ajuste lineal tamaño-vs-fila: horizonte en filas −3 % a +11 % del alto del cuadro (cuadro 4) y ≈ 32 % (cuadro 3, 2 puntos lejanos, muy ruidoso). Lectura PRELIMINAR: Octopath ≈ pitch 15–20° con FOV vertical ~40, coherente con "20° hacia abajo, FOV 35–45" del tutorial (v33 T1) SI ese FOV es vertical. Contrasta con el remake de DQ3: horizonte en −0.66 del alto y pitch 40–53° (v29). Los dos juegos HD-2D NO comparten cámara.
Consecuencias: (a) la perspectiva real es obligatoria (las ortográficas Cam 1–5 y 7 no reducen sprites lejanos); (b) Cam 6 (pitch 25) está cerca de Octopath, no de DQ3; la Cam 8 de v34 (pitch 40) solo tendría sentido para imitar a DQ3; (c) el pitch bajo muestra más profundidad por pantalla, lo que explica las islas en el eje Z de Octopath.
NO verificado: FOV vertical vs horizontal, sprites de tamaño distinto por personaje, solo 1–2 cuadros útiles.

## 2. Estructura en profundidad (lectura visual)
- Cuadros 2, 3, 6, 7: niveles en el eje Z conectados por escaleras al fondo (plaza alta tras la baja, terraza de mansión, bancos de río en terrazas con muros de piedra), cada uno con su borde de piedra contrastado (R14). Desniveles de ≈ 1.5–2 H por tramo (a ojo), mayores que los 1–3 peldaños de DQ3.
- Cuadro 1: claro pequeño en primer plano con agua y puente al fondo (isla + pocket).
- Cuadro 5: plaza con verja y fachada iluminada al fondo, lámparas flanqueando el eje; primer plano muy borroso.

## 3. Desenfoque (a ojo, n = 4: cuadros 3, 4, 5, 7)
Banda nítida ≈ 40–75 % del alto del cuadro; el desenfoque crece hacia arriba (fondo) y hacia abajo (primer plano), más fuerte en el fondo; objetos de primer plano (verjas, carteles, farolas) y lejanos (techos) borrosos. Dato para la capa de render (v33 T7).

## Pendiente
Medir más cuadros de Octopath con héroes a distintas profundidades antes de fijar pitch; decidir objetivo de estilo (DQ3 remake ≈ 40° vs Octopath ≈ 15–20°); decidir si Cam 8 hace falta.
