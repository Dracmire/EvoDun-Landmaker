<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v167.md | created_at: 2026-11-08T16:40:38.679149Z -->

# Design pass v167 — Revisión del PR #78 (M2c, lista «Window») y Paso 0 de M3b (Aurhea) (2026-11-08, ~14:10)

Etiquetas: [U] usuario · [R] revisor (yo) · [Ref] material de referencia · [Repo] código/docs en el repo · [CC] informe de CC.

## 1. Qué pasó
- [U] 13:34 pegó el informe de CC de M2c: PR #78 en borrador (`stage-m2c`, desde main 552714d, 2 commits: 8c0708e zonas, d060106 salas de DAC). #76 y #77 ya estaban mergeados.

## 2. Qué verifiqué
VERIFICADO por mí [Repo, árbol extraído de `origin/stage-m2c` d060106; main 552714d]:
- Diff de `src/`: `stage.js` +9 (`zoneTable` guarda `cnt` y `adj`; `zoneList`, `windowCheck`, `WIN_MAX = 12`), `ui.js` +32 −2 (lista `#stageWindow`, `winToggle`, `syncWindowList`, `stageSetRooms`), `controls.js` +1, `modes.js` ±1 (id en `main`), `app.html` +1 (CSS). Los manejadores de los chips no se tocaron.
- Hashes de canvas, `m2_hashes.js` con `EVO_ROOT` (main contra el PR): 22 claves, 0 diferencias, 0 errores de página.
- Node: `test_stage_zones` 15, `test_controls` 113 entradas, `test_modes` 6 modos, `test_dist_modules` 8, `test_orient` 23, `test_forest_roles` 27, todos PASS. UI: `test_stage_window_ui` 22, `test_forest_ui` 23, `test_stage_zones_ui` 12, todos PASS (87 s en mi copia, 2 núcleos).
- Sonda propia (`dac_stage`, añadir las salas 3 y 1 a la ventana, salir al modo 2): `sliceSel` y lienzo IGUALES que en main (whole true, rooms vacío, hash 3a9136e793a5).
- Capturas: Forest A con tres zonas marcadas en orden 1, 6, 4 (insignias 1, 2, 3) y el aviso «zones 1 and 6 are not neighbours» (valle → meseta N); `dac_stage` con las 88 salas y las 6 del `roomSet` marcadas, caja con scroll de 140 px.

NO VERIFICADO (cifras de CC que no repetí): `regress` 365 imágenes / 0 diferencias (1163 s), `test_modes_ui` 269 PASS (1007 s), leak + `test_controls_ui` 54 PASS (583 s), `test_window_session_ui` 30 PASS (1237 s), ventana de 12 salas de DAC en 1007 ms (todo con trabajos en paralelo). No repetí `regress` (necesita el árbol git y tarda ~20 min con 2 núcleos).

## 3. Decisiones [R] sobre las dudas de CC
1. Excepción con nombre en `test_modes_ui.js` para `stageWindow`: aceptada, pero con el commit 2 es código muerto (el ejemplo por defecto tiene 88 filas) y taparía una lista rota; la cubre `test_stage_window_ui` (f). Se quita en M2d.
2. «No vecinas» por pares consecutivos en el orden de marcado: aceptado; sin comprobación para DAC (pulido: adyacencia de la capa de salas).
3. Reordenar desmarcando y marcando: aceptado; subir/bajar o arrastrar, al pulido.

## 4. Orden del plan [R, propuesto]
- M3b (Aurhea) antes que M2d (retirar las listas a mano) y que la pasada completa de cierre de M2. Razón: es el primer juez real y la semilla de M6; M2d es comodidad. Regla 3 de la brújula: reordenar es decisión de [U]; lo dejé marcado como propuesta que puede vetar.
- PR de docs: las copias del repo vuelven a quedar atrás; se sincronizan al cierre de M2 y de M3, no por paso.

## 5. Paso 0 de M3b (ver `stage_m3_m3b_step0_go.md`)
Preguntas a CC (solo informe): (a) agua de punta a punta (`masks.water`, `S.water`, render, huella, reglas); (b) el pocket C7 y tres opciones (agua como dato / `pocket.js` / borde `island`); (c) el mapa viejo (401 × 513, mapa arriba y etiqueta del autor abajo que no entra en ningún dato), clasificador de color determinista y genérico (semilla de M6); (d) zonas, alturas como hipótesis, POI en la punta de la península, segunda fuente integrada; (e) qué mostraría el visor frente a la foto del remake; (f) costo y verificación; (g) riesgos.
Lo que vi en las dos imágenes [Ref]: mapa viejo = lago con una península de 2 tiles que entra desde el sur hasta la fila ~10, rocas en el borde del agua y de la península, árboles alrededor, camino de tierra al sur; remake (foto de pantalla) = el grupo sobre el montículo de la península, agua a ambos lados y al frente, orilla lejana con borde de roca. Medidas mías previas con umbral de color: 25 × 22 tiles, lago de 56 tiles.

## 6. Abierto
- [U]: mergear #78; veto o visto bueno al orden (M3b antes de M2d); pegar a CC `stage_m3_m3b_step0_go.md`.
- Pendiente de [U]: repo público → privado (sigue público); pasada completa de cierre de M2 (después de M2d); A vs B de alturas en M4; `stage-p2` al pulido; deuda M6.
- Pulido anotado: adyacencia de salas de DAC en la lista, reordenar con subir/bajar, el centro de sala de la meseta N al pie de la rampa, el corte del signo (−11,5°).
