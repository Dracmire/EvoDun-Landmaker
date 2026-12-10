<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v122.md | created_at: 2026-11-04T23:18:51.166795Z -->

# next_crystallizer_design_pass_v122 — revisión del PR #58 (S2: bordes ISLA + QUEBRADA) (4-nov-2026)

PR #58, 6 commits, head 798a6d7, sobre main c705e38. Diff leído por mí (refs/pull/58/head); módulo `src/border.js` leído entero; sondas en una copia desechable del árbol del PR; tests nuevos ejecutados por mí. Capturas de CC vistas (`docs/crystallizers/03-stage/shots/s2_*`).

## VERIFICADO por mí
- `border.js` implementa lo acordado: semántica (a) con `datum` aislado (`S.levelH[S.fine[nearFp[i]]]`), cierre K=4, rejilla RELATIVA 0.25·TH (offset floor + suma al datum, altura absoluta sin redondear), TH 0.8 H por perfil en una tabla extensible, `nv = normal exterior · (sen yaw, cos yaw)` con `opts.yaw = baseYaw()`. Los perfiles coinciden con la referencia: ISLA −0.7·TH hasta 6 anillos; QUEBRADA +1.5·TH (muro, 2 anillos) y −4.5·TH (caída, 3 anillos).
- Sonda en dac_stage (yaw 180): huella intacta (hash idéntico, 2911 tiles caminables idénticas con borde on/off). ISLA +32 niveles, 7840 tiles; QUEBRADA +62 niveles, 9084 tiles (cifras de CC reproducidas).
- Fugas: el borde termina a Off con la salida por selector de modo, ejemplo legacy, carga de imágenes con manifiesto (modo 2 Cam 6) y carga de imágenes sola.
- `node tools/test_stage_border.js`: 28 PASS. `tools/ui/test_stage_border_ui.js`: 15 PASS (ejecutados por mí). `tools/test_border.js` idéntico a main (no aparece en el diff).
- Capturas (yaw 180): QUEBRADA lee bien (muro detrás, caída hacia el espectador), es decir, el lado hacia la cámara sigue el yaw real.

## NO VERIFICADO por mí
- ui completo 1382 PASS, regress 365/0, zbuf 35, test_window_session_ui.js ampliado.
- Tiempos (arranque en frío 1.2 → 2.4 / 3.0 s; frame mediano +33–60 %): headless, no reproducidos.
- Saltos > 0.5 H (690 / 756) y totales (1344 → 751 / 809).

## HALLAZGOS
1. (Bug menor, VERIFICADO con sonda) Pulsar `dac_stage` otra vez desde dentro de la ventana con un borde activo deja el estado en Off, sin borde en la forma, pero el desplegable `#stageBorder` sigue mostrando "Island". Causa: ese camino (`toWindow`) no llama a `winExit` y `syncStageUI()` no sincroniza el select. Ningún test lo cubre. Arreglo: sincronizar el select con `st.stage.border` en `syncStageUI()` + test.
2. (Observación, VERIFICADO con sonda) QUEBRADA produce alturas por debajo de 0: nivel mínimo −2.32 tiles (≈ −1.16 H a tilesPerH 2); con el borde apagado el mínimo es 0. La caída −3.6 H parte de un datum bajo en el lado cámara. Se dibuja sin errores en la captura. A decidir: aceptar y documentar, o limitar al suelo de la ventana.
3. (Observación visual, de las capturas de CC) ISLA: las placas exteriores son polígonos grandes con bordes rectos a 45° [R: por el barrido de 8 vecinos]; algunas placas exteriores, más altas que la huella cercana, tapan zonas bajas vistas desde la cámara. Es inherente a (a), ya aprobado; Unity decide la oclusión [U].
4. (Nota, VERIFICADO leyendo `borderOn` y con la sonda) `viewer.stage.border` se guarda y se restaura como valor, pero al cargar no tiene efecto: la carga cierra la sesión de ventana y el borde exige ventana. Igual que el yaw. Decisión para S5.
5. (Pre-existente, no del PR) Cargar imágenes + un manifiesto sintético con `viewer.mode: 'stage'` sin `rooms` lanza `Cannot read properties of undefined (reading '30013')` y deja el visor ocupado. Ocurre igual en el árbol de #57 (31b2fec). [R: el readout de Stage lee `S.roomMap[i]` sin capa de rooms.] Un manifiesto guardado por la app dentro de la ventana lleva `rooms: true`. A la lista de polish.

## Recomendación
- Pedir a CC el arreglo de 1 (pequeño) y documentar 2 y 4. Después, mergear.
- Polish acumulado: patch por escalones (S3b); `viewer.stage.yaw` y `viewer.stage.border` con efecto al cargar (S5); eje fijo de `preferFill`; bordes rectos de las placas de ISLA (distancia euclídea); crash 5.
- Siguiente (a decidir por el usuario): S2b (ARENA, CIMA, QUEBRADA½, MIRADOR½; 90–120 niveles cada uno, frames de 200–275 ms medidos por CC en el paso 0) frente a S4 / S5 / S6.

Siguiente nota: v123.
