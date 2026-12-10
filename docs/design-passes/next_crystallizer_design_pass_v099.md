<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v99.md | created_at: 2026-11-03T04:26:41.464693Z -->

# v99 — Decisiones del usuario sobre los prerrequisitos de S2; S2 se parte en S2a y S2

Origen: [U] usuario, [R] yo, [Ref] medido en referencia, [Repo] código. Respuestas del usuario a v98 (3-nov).

## Decisiones [U]
1. Vista limpia = **A**. Las ayudas son depuración del sistema numérico (un pase de gradientes encuentra dónde no se puede caminar y crea el parche de no-walk). Se pueden apagar sin afectar a los otros modos. Necesarios: el outline y las funciones de "time skip". Los muros con extrusión son opcionales. El pase de UX/overlay se hace al final.
2. Los valores de terH en H del v56 eran a ojo, no medidos. Medidas del usuario [Ref usuario]: un escalón de escalera = 6 por una terraza de 1 (0.15–0.2 cada uno, la mejor medición) o 3 × 0.3 (versión simple). La terraza parte en 1 en Terrain; en la práctica 3–6 (mt) por terraza en DAC o Terrain. Solo modo 3. Propuesta del usuario: casilla "medidas en H"; se ocultan las variantes dependientes y solo queda la escala del héroe; lo demás se ajusta solo; si el usuario ajusta más, no es problema del modo; a lo más un botón de restablecer.
3. No recuerda T, L ni RANK. Procede mi recomendación (5 perfiles + 2 variantes de medio cuerpo; RANK y selector aparte; T fuera; L retirado). Si los ve y los quiere, van en otro PR.

## Hallazgos verificados [Repo, main 7baecb2]
- `ui.js:829`: el frame en rebanadas (`O.sliced`) no corre con héroe (`!O.hero`) ni con cámara en perspectiva (`v.kind !== 'persp'`). En el modo 3 no hay "time skip" activo hoy. NO VERIFICADO a qué función se refería el usuario con "time skip".
- S1b restaura solo `typeTint`, `dioOutline` y `roomBorders` al salir del modo 2. Si `dac_stage` apaga otras banderas (`nowalk`, `gateMarks`, `rampLines`, `veil`, `border`, `markers`), esas quedarían apagadas al pasar a otro modo: nueva fuga del tipo de la limitación 22. La restauración debe cubrir todas las banderas tocadas y la prueba de fuga debe extenderse.
- `stage.js` `walkable`: el héroe no consulta `S.nowalk` (solo `S.block` y `pocketRole` 2, 4). Ocultar el tono no cambia el movimiento del héroe.
- `shape.js:75`: `E.subHeight = min(subH, terH / (subs + climb − 0.5))`; `hOf = terBase + (fine % subs) × subHeight`. `subH` es una altura absoluta en tiles (0.22 por defecto), no escala con terH. Con terH 4 las sub-terrazas quedarían casi planas si no se escalan.
- Tope de `subHeight` con terH 1: subs 3 → 0.222 (climb 2), 0.286 (climb 1); subs 6 → 0.133 (climb 2), 0.154 (climb 1), 0.182 (climb 0). Si el "escalón" de la medición del usuario fuera la sub-terraza, las medidas 6 × 0.15–0.2 y 3 × 0.3 no salen con climb 2.
- `shape.js:412`: la regla de escalera con `climb` se cuenta en niveles de sub-terraza, no en altura. NO VERIFICADO si el "no caminable por pendiente" (S.nowalk) depende de terH.
- NO VERIFICADO si el "escalón" del usuario es el de escalera/rampa (S3) o la sub-terraza (`subs`/`subH`).

## Lectura mía [R]
- La casilla "medidas en H" = mi opción 1 de v98 extendida a los parámetros de terreno del modo 3. Cuatro piezas: casilla activada por defecto en ejemplos con ventana; con ella, terH y subH se derivan de constantes en H y `tilesPerH`; sin ella, los controles actuales; botón de restablecer.
- Terraza inicial = 2 H (4 tiles a `tilesPerH` 2). Supuesto mío: los 3–6 del usuario son tiles del slider `terH` (1 tile = 1 m), es decir 1.5–3 H. [Ref Octopath v84] muro de fondo 2.4 H. HIPÓTESIS, no medida; S6 calibra. A la escala por defecto (heroFrac 0.14, panel ≈ 7.1 H) una pared de 2 H ocupa ≈ 28 % del alto del panel.
- Riesgos que CC debe medir antes del GO: (1) cambio del nº de salas, nowalk o regiones al subir terH; (2) coste de recalcular alturas al cambiar `tilesPerH`; (3) parámetros de altura absoluta que no escalan.
- Los escalones de escalera medidos por el usuario son entrada de S3 (transiciones), no de S2.

## Qué son T, L y RANK (para el usuario)
- **T** = pase de muros "estratos t3" (técnica C, `wallPass: 't3'`, `src/wallc.js`): bandas de bloques por estratos (contrafuerte 0.20 / escalón 0.55 / hueco 0.25, K = 3 por terraza, profundidad 0.35·H) construidas sobre el piso bajo frente a cada pared; look de Unexplored 2. Ya está en el viewer (modo 4, Wall pass). Es un acabado de muro, no un tipo de borde. v55: el mejor muro continuo sobre la ventana generada [R, a ojo, n = 1].
- **L** = lago natural informal mío (v55); era una Isla sin nombre; la sustituyó ISLA en v56.
- **RANK** = regla de rango (v56): el tipo de borde de cada cuarto sale de su nivel; el más bajo = Isla, el más alto = Quebrada (1 puerta) o Mirador (≥ 2 puertas), el resto = Arena, con transiciones suavizadas. Corresponde a `T.dioRank` / `T.dioType` del viewer (`roomtypes.js:573`). Es un selector, no un tipo. Hay otro selector por dirección Z / X / Hub [U v60].
- Las láminas de v55/v56 (`sheet_border_T.png`, `sheet_dio_all.png`) no están en el proyecto.

## Plan de PR
- **S2a** (nuevo, pequeño): vista limpia + "medidas en H" + restauración completa de banderas + prueba de fuga. Solo `dac_stage`.
- **S2**: bordes en H (ISLA y QUEB primero), por `claude/stage_m3_s2a_prompt.md` → después S2.
- S3 recibe las medidas de escalones.
