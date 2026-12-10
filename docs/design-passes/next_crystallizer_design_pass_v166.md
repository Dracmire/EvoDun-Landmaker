<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v166.md | created_at: 2026-11-08T15:58:09.607890Z -->

# Design pass v166 — Revisión del PR #76 (signo canónico) y del Paso 0 de M2c; PR de docs #77 (2026-11-08, ~12:40)

Etiquetas: [U] usuario · [R] revisor (yo) · [Ref] material de referencia · [Repo] código/docs en el repo · [CC] informe de CC.

## 1. Qué pasó
- [CC] entregó #76 (`stage-m3-canon`, 1dcbd50, borrador, desde main 3254a02) y el informe de solo lectura del Paso 0 de M2c. [U] lo pegó 12:04 y añadió: sobre los archivos desactualizados (`MVP.md`, `BRUJULA.md` del repo), «puedes hacer un PR tú mismo».

## 2. Qué verifiqué
VERIFICADO por mí [Repo, árbol extraído de `origin/stage-m3-canon`, 1dcbd50]:
- `src/` cambia solo `orient.js` (+3 −3): `CANON = 0.2` y la rama degenerada con `canon = !T.noCanon && Math.abs(axis[1]) < CANON`; `dist/viewer.html` cambia 6 líneas; el resto son `CLAUDE.md`, README de `03-stage`, `test_orient.js`, `test_forest_roles.js`, `m3a_shots.js` y las capturas de `shots/m3c-canon/`.
- Node, en mi copia: `test_orient` 23, `test_forest_roles` 27, `test_stage_zones` 9, `test_props` 17, `test_planes` 13, todos PASS (26 s en total).
- Hashes de canvas, `m2_hashes.js` con `EVO_ROOT` (main 3254a02 contra el PR): 22 claves, 0 diferencias (38 s cada uno, en paralelo).
- Capturas: valle A antes (yaw 90) y después (yaw 270): la misma sala vista desde el lado opuesto; ninguna es «la correcta», la regla solo las vuelve estables.
- Líneas citadas por CC para el selector (`ui.js` 167, 613, 751-760, 804-808, 854; `modes.js` 80-82; `controls.js` 134-147; `app.html` 97/100; `zoneTable`/`adj` en `stage.js`) coinciden con main. `app.html` está en `src/app.html`.
- Repo: `gh api repos/Dracmire/EvoDun-Landmaker` → `private: false`, `visibility: public` (VERIFICADO, REST).

NO VERIFICADO: las cifras de segundos de CC (31, 101, 38 + 36, 15 s), las estimaciones de líneas de las opciones 1-4 y el costo de 12 salas de DAC.

## 3. Hallazgo [R] sobre #76: el corte del signo no desaparece, se mueve
Barrido de una franja llana girada de −60° a +60° (misma sala; regla nueva contra el gancho `noCanon`): con la regla nueva el eje y el yaw dan la vuelta entre −12° y −11° de inclinación (|axis[1]| = 0,2); antes lo hacían en 0°. Es inevitable para una recta (el signo de una dirección sin sentido siempre tiene un corte en algún ángulo). El valle A (eje [1, −0,03], ≈ −1,7°) queda a ~10° del corte: un margen, no una garantía. Sala de DAC: 0 de 9 en la rama degenerada. Decisión [R]: #76 aceptado; el corte queda como fragilidad conocida documentada (README, «Para polish»); la solución real sería una señal estable (POI, vecino de zona).

## 4. Decisiones [R] sobre el Paso 0 de M2c (ver `stage_m3_m2c_go.md`; [U] puede vetarlas)
1. Opción 2 (lista propia «Window»), no los chips: los chips muestran el id crudo y la ventana trabaja en k (en Forest el chip «6» es k = 4); guardan un Set y el modo 3 necesita el ORDEN de la ruta; condicionar el clic de los chips a `stageOn()` toca código de los modos 1, 2 y 4 (R7). Cuesta ~20 líneas más.
2. Zonas no vecinas: solo aviso, en la línea de ayuda de la propia lista (no en `#info`, que `m2_hashes.js` hashea). Se expone la adyacencia que `zoneTable` ya calcula.
3. Manifiesto de M5: ids CRUDOS de zona (en DAC, ids de sala); M2c no escribe la clave.
4. Tope `WIN_MAX = 12` [R, hipótesis] para que una ventana de 88 salas no cuelgue el visor.
5. Dos commits en un PR: zonas (modelo puro + lista) y luego salas de DAC. Verificación: M2c SÍ toca código compartido (ui, controls, modes, app.html): `regress` y los tres UI lentos UNA vez, al final, en paralelo y en segundo plano (~16 min).

## 5. PR de docs #77 (hecho por mí)
- Rama `docs-sync-v165` desde main 3254a02, borrador, 1 commit, 2 archivos (`docs/crystallizers/03-stage/MVP.md` y `BRUJULA.md`, +41 −14): trae las copias del repo (v151) al estado del Project (v166). Sin `src/`, `tools/`, `data/` ni `dist/`. Hecho con acceso de escritura que pedí a esta sesión (antes solo tenía lectura): el repo ya está en el alcance de la sesión con push.
- Nota de proceso: `gh` GraphQL sigue bloqueado; el PR se abrió por REST (`gh api -X POST …/pulls`).

## 6. Abierto
- [U]: mergear #76 (y #77 si le parece; #77 no cambia comportamiento); pegar `stage_m3_m2c_go.md` a CC (si #76 ya está mergeado, CC parte de main).
- Siguiente pedido mío, mientras CC hace M2c: M3b (Aurhea ↔ `pond_peninsula`, roles sacados del mapa viejo por script de color; POI en la punta de la península; alturas del agua y la orilla como hipótesis [R]; juez = toma emparejada contra la foto del remake). M3b toca `modes.js` (un ejemplo nuevo): se ramifica de main después del merge de M2c, o se rebasa.
- Pendiente de [U]: repo público → privado (confirmado público hoy; sin respuesta sobre GitHub Pages); pasada completa de cierre de M2 (tras M2d); A vs B de alturas en M4; `stage-p2` al pulido; deuda M6.
- Pulido anotado por CC: el centro de sala de la meseta N cae al pie de la rampa de la torre.
