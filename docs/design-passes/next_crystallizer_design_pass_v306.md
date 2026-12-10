<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v306.md | created_at: 2026-11-16T03:17:06.750607Z -->

# next_crystallizer_design_pass_v306 — Paso 1a ejecutado por CC (muros de `planes` a la mitad) y juicio de [R] contra la rúbrica congelada — [R], 2026-11-16

Continúa v305. Marcas de esta nota: A278–A281, T40. Siguiente ID libre: **A282 / T41**. Siguen SIN guardar en el Estado: A249–A281, T32–T40 ([U] no ha dicho «guardar»).

## 1. Qué se hizo
Brief `claude/stage_dac_paso1_go.md` v2.1 → CC en su copia `/tmp/dac1a` (base e882c5c; una línea: `HYP.wallH` y `HYP.colH` 3 → 1,5 en `src/planes.js`). P0 paró una vez por un dígito mal copiado por mí en el hash de la máscara de 84 (errata mía, corregida en v2.1). Informe y zip `dac1a.zip` recibidos de [U]: 6 hojas + `dac1a_medidas.txt`; sin paradas.

## 2. Lo medido por CC (verificado contra sus tablas, no re-medido por [R])
Máscara transitable, niveles transitables, camino y meta IDÉNTICOS antes y después (84: 339 tiles, 5 niveles; 65: 775 tiles, 8 niveles). R1 máx 0,4524 H igual. W p95: 84 3,181 → 1,681 H; 65 3,452 → 1,952 H (Δ −1,500 H en ambas: la derivación de [R] se cumple); W máx 84 3,633 → 2,133, 65 3,452 → 1,952; cuentas de muro/columna/frente sin cambio (84: 65/15/64; 65: 87/19/97). Pitch 20. Pies del héroe en el [fx, fy] pedido (error ≤ 0,003 por píxeles). Dos corridas con el mismo hash de imagen. Altura del héroe en pantalla 0,0955 (serie A; toma 0202 ≈ 0,072–0,077) y 0,128 (serie B; toma 0137 ≈ 0,119–0,128), sin corregir.

## 3. Juicio de [R] (rúbrica `r2/RUBRICA_juicio_v305.md` + enmienda 1; calificaciones: `r2/CALIF_ANTES_v305.md`, ANTES firmadas con sha256 `38fa9388…25cc` ANTES de abrir las hojas DESPUÉS)
| | J1 eje | J2 encuadre | J3 suelo |
|---|---|---|---|
| 84 ANTES → DESPUÉS (serie A, n/9) | parcial 3 → parcial 3 | parcial 5 → AUSENTE ≤ 1 | parcial 3 → parcial 3 |
| 65 ANTES → DESPUÉS | parcial 5 → parcial 5 (borde) | parcial 5 → AUSENTE ≤ 2 | ausente → ausente |
| 84 k8 vs 0137 | presente → presente | presente → parcial | presente → presente |
| 65 k8 vs 0137 | presente → presente | parcial → ausente | parcial → parcial |
Ningún J sube de categoría; J2 baja en ambas salas. La predicción de [R] (J1/J2/J3 no cambian; J2 puede empeorar) NO queda falsada por la rúbrica. [FE DE ERRATAS 01:10: la segunda condición de falsación («que [U] puntúe el DESPUÉS ≥ 8/10») queda RETIRADA: la puntuación del usuario no entra en el juicio, ya lo había decidido [U]; ver enmienda 2 de la rúbrica.] Casos de borde declarados: 84 J1 y J3, 65 J1.
Cenital (Cam 5): en 84 y 65 el suelo transitable es una mancha ancha y el camino la cruza serpenteando; en planta no hay eje ni franja legible, con muros altos o bajos.
Observación fuera de rúbrica: los muros a la mitad dejan ver el terreno de detrás (meseta, terrazas blancas, cielo con bloques flotantes): más profundidad visible, como en 0137, pero es terreno sin terminar y la sala se lee como diorama flotante.

## 4. NO verificado
Juicios visuales míos (n = 9 posiciones por sala en serie A, 3 en serie B; categorías con casos de borde). No re-medí las cifras de CC (coinciden con las predichas y con el criterio de [R]). Solo 2 salas, solo ×0,5, harness de CC. No se pide puntuación a [U] (enmienda 2).

## 5. Marcas
► A278 · R1 · Paso 1a ejecutado por CC sin paradas: máscara, niveles, camino y meta idénticos; W p95 −1,500 H en 84 (3,181 → 1,681) y 65 (3,452 → 1,952): la variable hizo lo previsto y el criterio de [R] se cumple
► A279 · R1 · Juicio con la rúbrica congelada: ningún J sube de categoría; J2 baja de parcial a ausente en 84 y 65 (muros ≈ 1,5–2 alturas de héroe en vez de ≥ 3); J1 y J3 no cambian; la predicción de [R] no queda falsada por la rúbrica
► A280 · R1 · Los muros a la mitad dejan ver terreno detrás (más profundidad, como 0137) pero sin terminar: la sala pasa a leerse como diorama flotante; no es ganancia de composición
► A281 · R1 · El cenital muestra que el camino cruza una mancha ancha de suelo sin eje legible en planta: el hueco con 0202/V2 (J1/J2) no depende de la altura de los muros, depende de composición
◇ T40 · idea · con los muros bajos, `stageBorder` Quebrada o Island podría cerrar lo que se ve detrás (terreno sin terminar); sin probar

## 6. Entregables
`claude/stage_dac_paso1_go.md` (v2.1), esta nota. Scratchpad de [R]: `r2/CALIF_ANTES_v305.md` (+ `CALIF_ANTES_v305.sha256`, `CALIF_v305_completa.sha256`), recortes `cc1a/ANTES_*`, `cc1a/DESPUES_*`. Zip de CC en `cc1a/` (hojas con tomas DQ3: fuera del repo).
