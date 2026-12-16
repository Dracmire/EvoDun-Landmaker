# Stage 3 · ajuste de T por sala contra el juez DQ3: (σ, θ) medidos, no estimados · go para CC · borrador 2026-12-15

Autor: [R]. **Borrador para la aprobación de [U]: no se lanza sin su go.** Base: `main` con #179, #180 y #181 ya mergeados (da el hash).

## Origen
[U], 2026-12-15 23:15, sobre el mapa de pasos: *«2 ese hagamoslo ahora»* (el paso 2: ajustar (σ, θ) de cada sala contra el juez). Su pregunta de fondo, 03:21: *«como "oh! esta sala era fuga 1.2, o estas son 2 fugas pero con X tilt"»*, *«esto es un problema de percepcion de niveles»*. Su objeción del 13-dic (22:03), que sigue vigente: elegir el mejor ajuste de cada toma es tomar el mejor ajuste por construcción y solo vale con evidencia alta; de ahí las tres guardas de 4g del README de fugas.

## Un hecho nuevo, verificado por [R] en Python (5000 puntos, 1.4e-14)
Las T con el MISMO foco se componen sumando `k`: **`T_{k2}(T_{k1}(X)) = T_{k1+k2}(X)`**, y `T_{−k}` es la inversa de `T_k`. Consecuencias que este go usa:
1. Cam 6 es `ortho(25°) ∘ T_{k6}` con `k6 = (cos 25°, sin 25°) / D`, `D = 19.2374 H`: en polares σ6 = 1, θ6 = 25°.
2. Una T del visor bajo Cam 6 da la efectiva `k_eff = k6 + k` (suma de vectores, no de σ ni de θ por separado). Bajo una cámara ortográfica, `k_eff = k`.
3. Por eso lo que se ajusta contra un juez es **`k_eff` = (σ_eff, θ_eff)**: la propiedad de la sala en el marco de la escena, independiente de qué cámara la dibuja. Lo que se declara para el visor es `k = k_eff − k_cámara`.
4. `σ < 0` más allá de la cancelación de la cámara es perspectiva inversa (Bourke: P > 0 perspectiva, P = 0 ortográfica, P < 0 inversa). Es el mismo parámetro.
Lectura: `fugas = 1 + tan θ_eff / tan φ` (φ = pitch de la cámara de la celda, 25°); distancia efectiva `D_eff = 19.2374 / σ_eff` H.

## Parte 1 · Medir (Python en `tools/fugas/`, sin tocar el visor)
Reusa lo que ya hay: `vp.py` (segmentos LSD y `vp.score`, 2.5°, peso = largo), `sets.py` (las tomas y las máscaras), `lambda_E.py` (la métrica E sobre la celda fija de la Cam 6: pitch 25, FOV 30, nada ajustado por toma), `lambda_todos.py` (las tres guardas), `distance.py` y `resultados/distancia_juez.json` (el prior de distancia: D de 17 a 30 H según el FOV, o sea σ entre 0.64 y 1.14).
1. **`tools/fugas/coord_tk.py`**: la clase `TK(σ, θ)` = `ortho(φ) ∘ T_k`, validada contra `E.xf` (JS) con los puntos de `resultados/golden_tlam.json` y los números de `tools/test_xf.js` (≤ 1e-9 px). Incluye la propiedad de grupo. Informativo: qué (σ, θ) reproduce mejor a `TL(λ)` de `coord_t1.py` (no tienen por qué coincidir: T_λ fija pivote y horizonte, T no).
2. **E sobre (σ_eff, θ_eff)** en lugar de λ: rejilla σ ∈ [0.3, 2.0] paso 0.1, θ ∈ [0°, 45°] paso 2.5°, las 13 tomas (DQ3 3F 7, OT2 6; Najimi y trono como columnas extra si no cuesta). Por toma, en JSON: la superficie E completa, el óptimo, `fugas`, `D_eff`.
3. **Las guardas de 4g, ahora en 2D**: bootstrap de segmentos (200) → región 5-95 % del óptimo; mitad ciega (100 repeticiones); **una-toma-fuera** (el (σ, θ) único que es mejor para las otras 6 de DQ3, aplicado a la que queda fuera, contra el defecto σ = 1, θ = 25°). Lo que dice si sirve para otra toma es la tercera.
4. **Identificabilidad** (nueva): por toma, ¿el óptimo es un punto, una cresta o una meseta? Reporta el rango de E en la rejilla y la correlación σ-θ a lo largo de la cresta. Una toma con rango de E < 5 puntos (como `ot2_03` y `dun0058` en 4g) NO identifica parámetros: se dice y NO se declara. Reporta también el óptimo restringido al prior de distancia (σ 0.64-1.14) y si cambia.
5. **Prueba de recuperación** (la que falta para confiar en el método): con `tools/fugas/mocks/render_mocks.py` renderiza salas nuestras con (σ_eff, θ_eff) CONOCIDOS, por ejemplo (1, 25°), (0.8, 12°), (1.3, 25°), (1, 0°), corre el mismo ajuste sin decirle el valor y reporta el error de recuperación y si hay cresta. Si el ajuste no recupera lo conocido, los números sobre el juez no valen: PARA y dilo.
6. **Sensibilidad al pitch del juez**: repite con φ = 27° (lo que dieron los decales) y reporta cuánto se mueven (σ, θ).
Repetir en el informe, sin suavizar, los límites de 4g: la celda es la Cam 6 y cada toma del juez tiene su propio pitch y FOV (el número mezcla fugas con diferencia de cámara); una toma por sala; Y16 (0.52 en λ) viene de una toma con el héroe arriba de la escalera y no justifica un valor propio; la inclinación de verticales de Y10, Y11 y X0 está contaminada por aristas de suelo (solo h24, X3, X5 y OT2 03, 09, 20 son confiables por inclinación). Los fotogramas de terceros NO van al repo: las hojas que los lleven solo a `tools/ui/out/` (ignorada por git); lo que se commitea son números, tablas y renders nuestros.

## Parte 2 · Declarar (un PR pequeño sobre el visor; T sigue apagada por defecto)
- **Contrato nuevo, aditivo**: `xfByRoom { id: { eff: { sigma, theta } } }`, valores EFECTIVOS (`k_eff`). El visor resta la `k` de la cámara que dibuja (`E.xf.sub`: Cam 6 → `k6`; cámaras ortográficas → 0) y aplica la diferencia. El `sigma` / `theta` actuales de `xfByRoom` no cambian (declaran la T del visor tal cual). Si la diferencia sale con σ negativo o θ fuera de 0-90°, extiende la validación de ese campo (solo datos de ejemplo, no el manifiesto) y dilo.
- **Quién lo declara**: `maqueta_5f_lectura` y `nivel_5f_alturas`, las 20 salas. Las que tienen toma y identifican parámetros llevan el valor ajustado (`origen: toma`); las otras llevan la mediana de su rol entre las ajustadas, marcada `origen: rol` y dicha como SUPUESTO (como `lambda_por_sala.json`); las que no se identifican no llevan valor propio.
- La línea de info de T dice de dónde viene cada valor («ajustado a la toma» / «mediana del rol, supuesto»).

## Pruebas
(a) `TK` = `E.xf` ≤ 1e-9 px sobre el golden; (b) la propiedad de grupo en Python y como NUEVA comprobación (j) de `tools/test_xf.js` (`T_{k2}∘T_{k1} = T_{k1+k2}` ≤ 1e-12, 5000 puntos); (c) con `xfByRoom.eff` el visor reproduce `ortho(25°) ∘ T_{k_eff}` a ≤ 1e-9 px para las 7 salas, bajo Cam 6 (restando `k6`) y bajo una ortográfica de pitch 25; (d) el ajuste es reproducible (semillas fijas, `--check` regenera el JSON bit a bit); (e) la recuperación de la Parte 1.5; (f) con T apagada, las tablas de hashes (`m2_hashes`, `s3_hashes`), Cam 1-9 y `regress --sample 1/4` idénticas a `main`. **Mutaciones con nombre** que deben poner rojo: restar `k_cámara` con el signo contrario; sumar σ y θ por separado en vez de vectores; ignorar `eff`; usar el pitch del juez en vez del de la celda en la lectura de fugas.

## Reporta, en este orden
(1) La tabla por sala: toma, (σ_eff, θ_eff), `fugas`, `D_eff`, región 5-95 %, identifica sí / no, una-toma-fuera, origen. (2) La prueba de recuperación. (3) Qué cambió en código compartido (la Parte 2 toca `src/ui.js`, `src/modes.js`, `src/fields.js` solo si hace falta, `docs/pack-format.md`). (4) Hojas nuestras: por sala, T apagada | T con el valor ajustado | T con σ 1, θ = cámara (≈ Cam 6); y aparte, solo en `tools/ui/out/xf_fit/`, `juez | T apagada | T ajustada`. (5) Compuertas, hashes, segundos y qué no corrió. Sin veredicto: decide [U] mirando.

## Condiciones duras
Viewer general intocable salvo lo propio del modo 3 detrás de `stageOn()`; `render.js` sin cambios; Stage 3 solo DAC3; la maqueta, el vessel y Stage 5 sin cambios (hashes iguales a `main`); nada de efectos; no cambies expectativas ni umbrales ni datos congelados; PR abierto, SIN merge; commits como Dracmire sin firmas de Claude. Si una prueba falla dos veces tras un arreglo, PARA y di si el fallo está en el código o en la prueba.

## Fuera de alcance
Otras bases A (Stage 5 como entrada), la lente y la tercera fuga (siguiente go, ver `tipos_de_fugas.md`), el pase HD-2D sobre P, las alturas y las barandas de la maqueta, cualquier arreglo del trono o de los billboards.

## Alarma de tendencias ([R])
1. ¿Se generó algo con el modelo? Sí: una tabla de parámetros ajustados con prueba de recuperación. 2. ¿Copio una toma de referencia? No, se mide y no se reproduce. 3. ¿Decide una métrica mía? Reusa E de 4f/4g, que [U] ya vio; lo nuevo es la identificabilidad, que solo puede quitar valores, no agregarlos. 4. ¿Depende de que [U] lea hojas? Sí, y la tabla de números va primero. 5. ¿Trucos sueltos? No: una sola T con la propiedad de grupo. 6. ¿Hago trabajo de CC? No: solo verifiqué la propiedad de grupo en Python.
