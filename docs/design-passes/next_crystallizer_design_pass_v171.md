<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v171.md | created_at: 2026-11-09T00:43:37.034955Z -->

# Design pass v171 — Revisión del commit 3 de M3b (el agua fuera de `planes`), #79 mergeado, M3 cerrado y Paso 0 de M4 (2026-11-08, ~22:30)

Etiquetas: [U] usuario · [R] revisor (yo) · [Ref] material de referencia · [Repo] código/docs en el repo · [CC] informe de CC.

## 1. Qué pasó
- [U] 21:37 pegó el informe de CC del commit 3 (071eef1, rama `stage-m3b`). Sin instrucción nueva.
- El PR #79 ya estaba MERGEADO por [U] (merge 94b673b sobre main 276d8f6), con el commit 3 dentro. Mi revisión fue sobre main 94b673b; nada bloqueaba. M3 queda cerrado: M3a Forest (#74), M3c meta desde POI (#75), M3b Aurhea (#79).

## 2. Qué verifiqué
VERIFICADO por mí [Repo, árbol de `origin/main` 94b673b; 276d8f6 como base]:
- Diff del commit 3 (`git numstat`): `src/planes.js` +5 −4, `tools/test_aurhea_planes.js` +40, `CLAUDE.md` +1 −1, README `03-stage` +8 −1 (con «Heights, why not 0 / 1 / 1.5 H» y «Para polish»), `dist/viewer.html` regenerado (`build.py` sobre el árbol no cambia nada más; las líneas de CC coinciden con `git diff --numstat`). Regla: en `classify`, después de `eligible`, un tile de `S.water` suma a `counts.water` y se salta; el gancho `E.planesTest.waterEligible` (`waterOk`) devuelve el comportamiento de antes. Sin agua, `S.water` es de ceros: sin efecto.
- Hashes de canvas `m2_hashes.js`, 276d8f6 contra 94b673b: 22 claves, 0 diferencias, 0 errores de página.
- Nodo, PASS: `test_aurhea_planes` 5, `test_aurhea_roles` 14, `test_planes` 13, `test_stage_border` 28, `test_stage_cam` 60, `test_props` 17, `test_orient` 23, `test_forest_roles` 27, `test_stage_zones` 15, `test_controls` 113, `test_modes` 6 modos, `test_dist_modules` 8. UI, PASS: `test_aurhea_ui` 7, `test_stage_planes_ui` 14, `test_forest_ui` 23, `test_stage_window_ui` 22.
- La tabla antes / ahora de CC: idéntica a `node tools/test_aurhea_planes.js --dump` (ahora: muro 0, columnas 13 / 2 / 2 / 14 / 12, 1 nivel añadido, 0 agua movida; antes: muro 0 / 4 / 4 / 0 / 0, columnas 15 / 6 / 6 / 16 / 16, 2 / 3 / 3 / 2 / 2 niveles, 2 / 10 / 10 / 2 / 4 tiles de agua movidos; agua del anillo dejada fuera 120 / 210 / 210 / 120 / 136).
- Capturas: mi prototipo de la regla (una línea en `classify`, hecho antes del pedido) genera las 10 capturas de `m3b_shots.js`; las 10 son byte a byte iguales a las del commit 3 de CC (`cmp`), y las 5 «apagado» iguales a las del PR antes del commit 3. En las «encendido» el lago queda limpio y las columnas caen en las orillas.
NO VERIFICADO (cifras de CC que no repetí): sus segundos de pared (todos de la tabla, incluido `m3b_shots` 17 s) y su decisión de no correr `regress` ni `test_modes_ui`. Esa decisión la juzgo bien: `planes.js` solo lo usa el modo 3 (excepción «solo modo 3» de `CLAUDE.md`) y los 22 hashes lo respaldan.

## 3. Decisiones [R]
1. #79 aceptado y cerrado; no queda nada abierto de M3b salvo lo anotado: alturas A / B de Forest se deciden en M4; `terraces: 1` vs slider (polish); la banda oscura de arriba (encuadre, M4).
2. Siguiente paso del plan: M4 (toma emparejada) con un Paso 0 de solo informe (`stage_m3_m4_step0_go.md`): lecturas M1 / M3a / M4 / M5a / M5b / M8b de v85 y v89 (bandas copiadas al pedido porque CC no lee el Project), tres pares (Aurhea ↔ `pond_peninsula`, Forest A / B contra sus capturas, dos salas de DAC contra bandas), tolerancia ±25 % con una sola captura [R, a confirmar], herramienta mínima propuesta (función pura de lecturas en nodo + `tools/ui/m4_pair.js`, sin panel nuevo).
3. M2d (retirar las listas a mano y la excepción muerta de `test_modes_ui`) y la pasada completa de cierre de M2 siguen pendientes, después de M4 [R]; el orden del plan (M3 → M4 → M5 → M6) no cambia.
4. Sincronización de las copias del repo (`MVP.md`, `BRUJULA.md`) al cierre de M3: PR de docs mío (autorizado por [U] 12:04), copia literal de los archivos del Project en v171.
- Lectura rápida [R] foto contra visor (no medida, para contrastar en M4): la foto muestra la península como un montículo que se afina hacia el grupo, agua delante y a los lados, orilla lejana con borde de roca y pasto detrás; el visor muestra una franja de tierra con cara vertical al sur, un monolito de meta que la foto no tiene, orilla lejana sin borde y una banda oscura arriba (la cuña fuera del recorte). M3a (fondo cerrado) fallará por esa banda; es la primera cosa que el juez medirá.

## 4. Abierto
- [U]: pegar `stage_m3_m4_step0_go.md` a CC; veto o visto bueno a la decisión 3 (M2d después de M4).
- Después del Paso 0: pedido de construcción de M4 (decisiones [U]: tolerancia, héroe de la fila, ventana del par), M5, M6 (Paso 0 primero; semilla = `derive_roles.py` de Aurhea), M2d, pasada completa de cierre de M2 (no corrida).
- Pulido anotado: slider de terrazas vs ejemplo con 1, adyacencia de salas de DAC en la lista, reordenar con subir / bajar, el centro de sala de la meseta N, el corte del signo (−11,5°), la banda oscura de arriba.
- Pendiente de [U]: repo público → privado (sigue público); GitHub Pages (sin respuesta); `stage-p2` al pulido; A vs B de alturas (Forest, en M4).
