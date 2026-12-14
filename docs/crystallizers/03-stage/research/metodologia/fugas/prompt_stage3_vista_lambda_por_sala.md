# Prompt para CC: Stage 3, vista T_λ por sala (14 de diciembre de 2026)

Se pega tal cual en CC, con el go adjunto (`go_stage3_vista_lambda_por_sala.md`, copia del que está en el proyecto EvoDun como `claude/stage3_vista_hd2d_lambda_por_sala_go.md`). No se lanza sin el visto bueno de [U].

```
Lee y ejecuta el go adjunto: stage3_vista_hd2d_lambda_por_sala_go.md
(también está en el proyecto EvoDun como claude/stage3_vista_hd2d_lambda_por_sala_go.md).

Resumen de lo que pide:
- Parte 1 (se construye): una cámara nueva en el modo 3 (Stage), id `lam`,
  etiqueta provisional "Cam HD-2D". Es la conversión T_λ aprobada: un clon de la
  rama de perspectiva de makePersp, en src/s3/lamcam.js (E.s3.lamCam). El λ sale
  de la sala del héroe: lo declarado por el ejemplo (lambdaByRoom), si no la tabla
  por rol de E.orient (Z 0.76, X 0.79, Hub 0.81), si no 0.75. El cambio de sala es
  un corte, sin fundido. Al elegirla, heroFrac pasa a 0.097. tilesPerH no cambia.
- La referencia numérica es la rama docs/fugas-topologia, commit 3ec6abef
  (resultados/golden_tlam.json, tools/fugas/coord_t1.py). Hay que reproducirla a
  ≤ 1e-6 px, y con λ = 1 debe coincidir con Cam 6. No mergees esa rama.
- Entrega una hoja de 3 paneles por sala (17, 20, 27, 6, 5): plano 2D (Cam 5),
  2.5D (Stage 5, Cam 9, sin pase de profundidad) y la vista nueva, con el mismo héroe.
- Parte 2: solo un informe en el chat, sin construir nada. Cómo se expresaría en
  Stage 3 "un nivel más del juego", la tabla de escalas (Stage 3 usa 2 tiles por H,
  la maqueta 4) y opciones con una recomendada. Decide Eduardo.

REGLAS DURAS
1. Viewer general intocable (regla de Eduardo, 2026-12-14): no lo cambies. Se copia
   (clon en src/s3/) para hacer la versión de Stage 3. Un cambio en código
   compartido solo vale si añade una propiedad genérica, aditiva y opcional que
   cualquier stage pueda usar (por ejemplo, una cámara registrada por id con su
   propia fábrica). Nada de un `if` del modo 3 ni parches a la medida de `lam`.
   Si no cabe así, PARA y dime. El PR lleva una tabla "qué cambió en código
   compartido".
2. Antes de escribir, lee cómo el renderer del modo 3 usa la cámara (cam.p, unp,
   depth, nrm, panFor, view.focus, heroScreenPan, clamp, pickTile, objects) y
   reporta en 5 líneas si hay proyección copiada a mano fuera de cam.p. Si la hay,
   PARA.
3. Stage 3 usa solo DAC3 (src/s3/). La maqueta, el vessel y Stage 5 no se tocan.
   Sin efectos ni nada añadido a la escena: solo la proyección y la elección del λ.
4. Cam 1-9 y la tabla de hashes de canvas idénticas a origin/main. Corre
   test_cams, test_modes, test_controls, test_stage_cam, las pruebas nuevas y
   `regress --sample 1/4` en segundo plano. Reporta los segundos de cada comando y
   lo que no corrió.
5. Si una prueba falla dos veces tras un arreglo, PARA y di si el fallo está en
   el código o en la prueba. No cambies expectativas ni umbrales sin avisar.
6. Commits como Dracmire, sin firmas de Claude. Rama desde main, PR abierto y SIN
   merge. Imágenes de terceros solo a tools/ui/out/ (ignorada por git).
7. Reporta en este orden: lectura del renderer y tabla de código compartido, hojas
   y diferencia Cam 6 vs vista nueva, compuertas, informe de la Parte 2. Sin
   veredicto: Eduardo decide mirando.
```
