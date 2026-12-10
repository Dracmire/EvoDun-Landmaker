<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v118.md | created_at: 2026-11-04T06:40:01.041929Z -->

# next_crystallizer_design_pass_v118 — revisión del PR #57 (S3) (4-nov-2026)

PR #57, rama stage-s3, head 86cfed4 (3 commits: db45603 src+tests, 05bd3bc y 86cfed4 solo-test). Diff leído por mí contra main 136d3e2 (git fetch refs/pull/57/head). Sin acceso a la descripción del PR (la API de GitHub no está habilitada en mi sesión).

## VERIFICADO por mí
- Diff de src: `modes.js` (dac_stage: `yaw: 180`, `stairs: {style:0, tread:1, preferFill:true}`), `roomtypes.js` (`rampPreferFill` en CHAIN_KEY), `shape.js` (comparador de candidatos), `ui.js` (winEnter/winExit, applyScenario, baseYaw, viewer block).
- Comparador de `carveStairs`: con la entrada apagada y sin hooks de mutación es el mismo de main (`q.cols.length - p.cols.length || (p.mode === 'cut' ? -1 : 1)`). Con la entrada, el ancho manda y `fill` gana solo el empate; el eje x está fijo en el código (laterales a yaw 0/180).
- Sesión de ventana: guarda y restaura stairStyle, tread y rampPreferFill en cada salida (winExit).
- Requisito de S2 (nv respecto al yaw real de la cámara) documentado en 03-stage/README.

## HALLAZGO (VERIFICADO con sonda en copia desechable del árbol del PR)
Fuga del yaw 180 fuera de la ventana por la carga de manifiesto:
- `ui.js:205` (viewer block de loadFiles) conserva `yaw: st.stage.yaw`, y `baseYaw()` aplica `st.stage.yaw` a toda cámara perspectiva sin comprobar el modo.
- Sonda: estando en `dac_stage` (yaw 180), cargar imágenes + manifiesto con `viewer.mode = rooms` y cámara Cam 6 deja el modo 2 con `view().yaw = 180`. En main sería 0.
- Rompe R2 (los otros modos no lo notan) y el criterio de S2a: "cargar imágenes + manifiesto ya termina la sesión de ventana". Mismo tipo de fuga que S1b/S2a. Ningún test lo cubre: test_stage_s3_ui.js solo comenta "saving and loading does not change it" sin asertarlo, y test_window_session_ui.js (d) no mira el yaw.
- El comentario de winExit ("el yaw vive en st.stage, que cada applyScenario reinicia") es falso para el camino de carga, que no pasa por applyScenario.

Arreglo recomendado [R]: en el viewer block, `yaw: undefined` (la carga termina la sesión de ventana, como termina Display/unidades/escalones). Test: la carga de (d) también comprueba `st.stage.yaw === undefined` y la vista a yaw 0 con mutación nombrada; sustituir el comentario por una aserción. Como cambia src, repetir regress y zbuf.
Alternativa mayor: clave `viewer.stage.yaw` en el manifiesto (viaje de ida y vuelta fiel). Se pospone a S5 (JSON de tratamiento).

## Otros puntos (no bloquean)
- `preferFill` fija el eje x: vale para yaw 0/180. Si un ejemplo usa yaw 90/270 el eje lateral sería y. Anotarlo en la documentación.
- Arranque de la sala 17 a yaw 180: centrado a tilesPerH 2 y 2.5; a 3 queda 1.6 tiles más allá del clamp cercano, héroe 25 px bajo el centro (medido por CC). Aceptable (por defecto es 2); S6 / margen N de la ventana lo ajusta.
- Del `verifier`: T2 ya no vigila el valor por defecto con regla de cero diferencias (lo cubre el pin de 11 tiles); conteo de peldaños acepta 2 o 3; pick exige ≥ 4 clics. Aceptados.
- Pregunta pendiente a CC: los 9 tiles son una "rampa patch del slice". ¿Quedan rampas en la ventana con stairStyle 0 (patch / enlaces declarados)? ¿Cuántas y hacia dónde miran?

## Estado
- PR #57: NO mergear hasta el arreglo de la fuga.
- S2 (bordes) sigue esperando la decisión (a)/(b)/(a′).

Siguiente nota: v119.
