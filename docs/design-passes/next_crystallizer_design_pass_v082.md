<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v82.md | created_at: 2026-10-31T17:02:16.344714Z -->

# v82 (31-oct-2026) — Bend con la toma 1 igualada a Cam 6: no aporta

[U] 14:00: mi compensación de v81 estaba mal: Cam 6 + otro pitch deja ver más fondo sobre el muro. Cam 6 es el default; el bend debe reproducir la misma imagen que Cam 6 neutra al menos en la primera toma, y después no se ajusta más; el personaje se acerca al landmark.

Retracto: en v81 bajé el pitch al subir el bend (dirección equivocada) y cambié el encuadre; la mejora que vi venía de la cámara, no del bend.

Prueba [R] `lm_match.py` -> `sheet_landmark_match.png`: para cada bend se resuelve el pitch que deja la cima del muro del fondo (z = 38, 2 H) en la misma fila que Cam 6 neutra en la toma 1 (héroe a 8 H). Resultado: bend 0.008 → pitch 31.0; 0.012 → 33.9; 0.02 → 39.7 (el bend exige mirar más al piso, no menos). Luego la cámara no se toca y el héroe avanza (8 / 6 / 4 / 2 H). Landmark de 3 H con transición de altura.

Medido (fracción del alto del cuadro): 
| cámara | toma 8 H: cima / base / alto | toma 2 H: cima / base / alto |
| Cam 6 | 0.10 / 0.24 / 0.13 | 0.09 / 0.45 / 0.36 |
| bend .008 | 0.08 / 0.21 / 0.13 | 0.07 / 0.43 / 0.36 |
| bend .012 | 0.06 / 0.19 / 0.13 | 0.07 / 0.42 / 0.35 |
| bend .02 | 0.04 / 0.16 / 0.13 | 0.06 / 0.40 / 0.34 |
Con el horizonte igualado, el alto aparente del landmark es el mismo y la cima queda más cerca del borde superior que en Cam 6 (0.04–0.08 vs 0.10). El bend no mejora la lectura lejana; la acerca al muro. Además el pitch mayor muestra más piso.

Conclusión [R]: descartar el bend como mecanismo del landmark. El que funciona es la transición de altura (v80, variante C), sin deformar y sin salir de Cam 6. El parámetro `bend` en el archivo de tratamiento queda descartado salvo uso dramático por escena.
