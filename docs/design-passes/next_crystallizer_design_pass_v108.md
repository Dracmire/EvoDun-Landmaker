<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v108.md | created_at: 2026-11-03T18:33:39.133164Z -->

# v108 — Informe de CC del PASO 0 de S3 y mi revisión (3-nov)

Origen: [CC] medido por CC (scratchpad de CC; no lo vi), [R] mío, [Repo] leído, [U] usuario.

## [CC] resultados principales (no los repetí todos)
- A. Orientación (Cam 6 yaw 0; "toward" = el extremo alto está al sur, hacia la cámara). Ventana `dac_stage`: 4 rampas, 4 toward (100 %); 19 pasos candidatos: 17 toward, 2 lateral. Mapa Balanced (88 salas): 48 rampas, 17 % toward / 38 % away / 46 % lateral. Mapa Default: 140 rampas, 23 / 28 / 49 %.
- Subida por transición: 0.56 terH siempre (terH − (K−1)·subH) = 2.24 tiles (1.12 H) a terH 4. Pendiente de la rampa vieja (fondo 2): 1.12 a terH 4.
- B. Trazado de rayos con la cámara real: mi regla se confirma (desviación máx 0.10; algo optimista). Falla en lateral con tramo `cut` (la terraza alta del flanco tapa la huella: 0–67 %) y en los risers laterales (33 % de canto). Away = 100 %.
- A1 (`stairStyle 0`): `tread` 1 → 3 contrahuellas de 0.19 terH, 2 huellas, fondo 2 tiles (tu "6 × 0.15–0.2"); `tread` 2 → 2 × 0.28, 1 huella (tu "3 × 0.3"). Los 48 pasos se colocan. Estrechamiento: rampa 5/48, `tread` 1 15/48, `tread` 2 10/48 (peldaños máx. 3 columnas; rampa 5).
- Legibilidad toward a Cam 6: 0 % con las tres variantes (rampa vieja, A1 `tread` 1, A1 `tread` 2). Cam 3 (pitch 50): 5 % / 37 % / 6 %.
- A2 (peldaños de Cake sueltos): no invocable sin Cake; solo `T.insertLevels` / `E.pocket.addLevels` serían aprovechables, con archivos compartidos (R7). Geometría = A1 `tread` 2 (0.30 vs 0.28). Sin hoja propia.
- B (rampa propia): contrato de datos = lo que ya tiene `rec`; `stage.js` solo lee `walkable` y `feetH = S.levelH[S.fine[i]]`. `rampDepth` 4 a terH 2: pendiente 0.28, 40 % visible; a terH 4 sigue en 0 %.
- Héroe: pie sobre la rampa vieja = nivel plano del tile; error medio 0.56 H, máx 0.84 H (hero = 1 H). Con A1 el error es 0.
- Pendiente de CC: aprobación del cambio de orden en `test_modes_ui.js` (S1b) sin responder; la verificación de S2a se perdió con el reinicio del contenedor.

## VERIFICADO por mí
- Ventana `dac_stage` (rama stage-s2a, terH 4): 4 rampas, las 4 con `rec.dir = (0, +1)` → toward. Coincide con CC. (Ejecutado en el visor; por mi lectura de `planRamp`, la dirección de subida es b − a en `cut` y en `fill`.)
- La regla de CC (`d ≥ 4.3·r` para ver el 50 %, 40 % visible con pendiente 0.28) coincide con la mía (`max(0, d − 2.146·r)/d`).
- `stageYaw` existe como campo del pack (base yaw de Cam 6, sin UI: ui.js:701–709, shape.js:282); `stage.move` y `clamp` reciben el yaw (stage.js:29, 55).

## NO VERIFICADO
- Porcentajes del mapa completo, tabla de rayos, conteos de estrechamiento, error de pies: sin reproducir. No vi las hojas de capturas.
- Que `stageYaw` 180 funcione de extremo a extremo en `dac_stage` (movimiento del héroe, clamp, pick, mapa).
- Inconsistencia menor en el informe de CC: 3 × 0.19 con d = 1 a terH 2 da "0 / 0.10 / 0.50" en una tabla y "0.19 / 0.52" (fila media / baja) en otra.

## Mi lectura [R]
1. Con el rango de terrazas del usuario (3–6 tiles) ninguna huella de 1 tile se ve hacia la cámara a Cam 6: con `tread` 1 haría falta terH < 2.45 tiles (< 1.2 H). El estilo (peldaño o rampa) no decide; decide la orientación.
2. CC probó "elegir el mejor pase por conexión" (B1): no sirve en la ventana (17 de 19 candidatos son toward). No probó rotar la ventana. Una rotación de 180° (`stageYaw` 180) convierte exactamente toward en away y lateral en lateral: en la ventana 4/4 toward pasarían a 4/4 away, y los acantilados que hoy dan la espalda pasarían a mirar a la cámara. No altera alturas ([U]: la altura viene de la fuente). Es una palanca barata si la cámara es fija. En el mapa completo no es universal (38 % away pasaría a 38 % toward): el mejor yaw es por ventana.
3. "terH 2 (tile = 1 H)" de CC equivale a tilesPerH 1 (fuera del rango del slider 1.5–4) o a terrazas de 1 H (por debajo de tus 3–6 m): no lo recomiendo.
4. A2 fuera: no aporta nada sobre A1 `tread` 2 y toca archivos compartidos.
5. La rampa propia no hace falta: A1 (solo parámetro, sin tocar `src/` compartido) reproduce tus medidas y deja el pie del héroe exacto.

## Recomendación para decidir
- Peldaños = A1, `stairStyle 0`, `tread` 1 (tu mejor medida; Cam 3 mejor que `tread` 2) con coste de estrechamiento 15/48.
- Orientación: medir `stageYaw` por ventana antes de aceptar que "toward" queda sin resolver. Residual toward → datos para Unity (B2), sin dibujar.
- Lateral: preferir `fill` sobre `cut` (empate hoy a favor de `cut`); cambio en `carveStairs` compartido → entrada opcional (R7).
- Orden sin cambios: PR S1b → PR S2a → bordes → S3.
