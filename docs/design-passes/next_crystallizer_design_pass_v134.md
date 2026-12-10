<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v134.md | created_at: 2026-11-06T00:38:37.919795Z -->

# v134 — Revisión de PR #63 (S4b volúmenes) (2026-11-05)

Base: origin/main 0b875bc (#61 y #62 mergeados). PR #63 head 0e94b73 (2 commits), merge limpio.

## Veredicto
Código, cableado, pruebas y apagado-idéntico correctos. Un ajuste de criterio de oclusión + documentación antes de mergear (sin tocar `src/`).

## VERIFICADO [R] (copia propia de la rama pr63)
- Diff: `src/volumes.js` (47 líneas), `ui.js`, `controls.js`, `fields.js`, `modes.js`, `build.py` (MODULES + volumes), `index.html`, `dist`, docs, 3 pruebas, tool de shots y 8 PNG. Sin cambios en `border.js`, `render.js`, `backdrop.js`.
- node: `test_volumes` 18/18, `test_fields` 72/72, `test_dist_modules` 8/8, `test_modes`, `test_controls` (108), `test_stage_border` 28/28, `test_objects` 8/8, `test_verify_select` 22/22.
- UI: `test_stage_volumes_ui` 33/33 (2 min 49 s en mi equipo de 2 núcleos). Reconstrucción al encender: 1012 ms headless.
- Apagado idéntico a main (hash de `canvas` en 8 estados: terreno por defecto, dac_stage inicio / flanco lejano / isla / quebrada / objetos, x4_stage, diorama31_stage): idéntico en todos.
- Capturas flank_off / flank_on: la columna aparece, mismo encuadre.
- Lectura de código: huella intacta (nunca se mueve una tile con S.block=0), reglas de omisión con motivo, orden shape → border → volumes, reconstrucción por cambio de `tilesPerH`.

## MEDIDO por mí (sonda propia, pick buffer, Cam 6 yaw 180, objetos ON; 21 posiciones = las 11 de CC + 10 tiles caminables repartidas uniformemente)
1. Recuento bruto (tile con ≥200 px): 7521 tile-vistas; con borde off 352 pierden algún píxel, 20 pierden ≥5 %, ninguna ≥50 %; peor 22.9 %. Isla: 120 / 20 / 0, peor 26.1 %. Quebrada: 81 / 8 / 0, peor 23 %. Tiles <200 px desaparecidas del todo: 203 / 87 / 61 (rebanadas de borde de panel).
2. Atribuyendo la pérdida SOLO a píxeles que en 'on' pertenecen a una tile elevada por un volumen (oclusión real): 31 tiles pierden >2 %, 16 >5 %, 7 >10 %, ninguna >25 %; peor 16.9 % (tile (34,133), héroe (24.5,133.5), vecina lateral del volumen 4 en (30,132)). Es oclusión lateral parcial por perspectiva: «nunca oculta» no es literal; el umbral de CC (perder ≥50 %) no la ve.
3. Causa del «ruido» que CC atribuye al antialiasing: al encender volúmenes `view().zoom` pasa de 5.9744 a 5.9810 y `view().fitSc` de 8.9867 a 8.9768 (el producto es el mismo: escala efectiva y tamaño del héroe iguales; desplazamiento <1 px). ~3.2k px por posición cambian sin intervenir ningún volumen. Sale de que el ajuste de cámara depende de la extensión de S.
4. Otras cámaras del modo 3 (yaw del preset persp): yaw 0: 396 de 3788 tiles (≥200 px) pierden ≥50 % (159 desaparecen); yaw 90: 21 de 4404; yaw 270: 44 de 4482. Informativo: el modo 3 deja elegir esas cámaras.

## NO VERIFICADO
- La pasada completa de CC (node 868 s, regress 1099 s 365 imágenes 0 diferencias, zbuf 35 PASS, ui 3885 / 3706 s con solo los 8 FAIL conocidos): reportada por CC y por el verifier; yo solo comprobé el subconjunto de arriba.
- Los 8 FAIL conocidos no se corrieron contra origin/main (el argumento de CC: `backdrop.js`, `render.js` y los dos tests no cambian; los conteos coinciden con los de antes).
- Si `fitSc` cambia también con isla / quebrada: no medido.

## Sobre la brecha latente de CC (winExit sin rehacer S)
Mismo patrón que el borde de S2: `winExit` reinicia el estado sin tocar `S`; los llamadores reconstruyen. Los ejemplos del modo 3 no tienen «Your images» (esos están en otros modos), así que no hay camino. Pulido bajo: `winExit` podría poner `S = null` si `S.stageBorder` o `S.stageVolumes`.

## Ajuste pedido a CC (en #63, sin tocar src/)
a) Prueba: pérdida atribuida a volumen, umbral 25 %, imprimir la peor (tile, héroe, %, volumen) y los conteos >2 % y >5 %; las 11 posiciones + 10 deterministas. b) Reescribir «nunca oculta» en README / comentarios / controls por la formulación medida + límites (otras cámaras, zoom/fitSc ~0.1 %). c) Solo informar: de dónde sale `fitSc`, si cambia con borde. d) Rerun mínimo (no pasada completa, no verifier nuevo).

## Cadencia (pasada de #63)
ui 3885 s / 3706 s (antes 5049 / 2846), total ≈ 3974 s (antes 5068). El reparto por pesos funcionó; no refrescar pesos todavía.

## Siguiente
Tras el ajuste y el merge de #63: S4c (landmark en transición; tamaño en H que cambia con la distancia, billboard escalado en draw, volumen estático pequeño para el detalle de base). Después S5, S6 (encuadre independiente del vestido: `fitSc` desde la huella), S2b.

## Pulido abierto
`fitSc` dependiente de la extensión de S (S6); `winExit` con `S = null`; checkbox con manifest `objects:'on'`; trazo del héroe vs. objetos; `--shard` sin sufijo en `--out`; requisito bash >= 4.
