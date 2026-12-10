<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v131.md | created_at: 2026-11-05T19:48:57.233334Z -->

# v131 — Revisión PR #61 (S4a objetos) + hallazgo dist/viewer.html (2026-11-05)

## Veredicto
Código, pruebas y píxeles de #61 correctos. Hay un hueco **previo a #61 y que #61 repite**: `dist/viewer.html` se arma con una lista de módulos distinta de la de `index.html`, y ninguna prueba abre `dist`.

## VERIFICADO [R] (head bab2999, copia propia en scratch)
- node `test_objects` 8/8, `test_fields` 70/70, UI `test_stage_objects_ui` 31/31 (74 s).
- Objetos OFF: canvas idéntico a main (hash por `canvas.toDataURL()`, determinista).
- El switch no reconstruye `S` ni `S.cache`.
- Borde (island/quebrada) + objetos: 5/5 visibles dibujados, sin errores de página.
- Rutas de fuga (winExit/applyScenario/loadFiles/Reset): estado termina OFF.
- Código lee bien: misma convención de héroe `hpx = hH*tilesPerH*cam.sc*k`, visibilidad por `E.pickBuffer` + `ownGround`, una sola lista ordenada por `cam.ry` con el héroe.

## HALLAZGO dist [R, sonda en Chromium, file://]
| archivo | E.border | E.objects |
|---|---|---|
| main585/dist/viewer.html | ausente | ausente |
| pr61/dist/viewer.html | ausente | ausente |
| pr61/index.html (control) | presente | presente |

- Causa [Repo]: `tools/build.py` tiene DOS listas: la que arma `dist` (`png…stage,floors,backdrop,volume,controls,modes`, sin `border` ni `objects`) y la que genera `index.html` (con ambos). Se desincronizaron en S2 y volvieron a hacerlo en S4a.
- Efecto en dist: elegir un borde lanza `Cannot read properties of undefined (reading 'apply')`, lo atrapa el `try/catch` de ui.js:803 y lo muestra en `#msg`; cae a la forma sin borde. Objetos: el checkbox se marca y no se dibuja nada (`drawn: 0`). Sin error de página.
- Por qué escapó: todas las pruebas (`tools/ui/common.js`) abren `index.html`, nunca `dist`.
- NO VERIFICADO: si el usuario usa `dist/viewer.html` (README lo lista como salida de build).

## Decisión propuesta
Arreglo dentro de #61 (commit pequeño; #61 ya toca build.py y regenera dist):
1. build.py: UNA lista `MODULES` usada por `dist` e `index.html`.
2. Regenerar dist.
3. Prueba node nueva (sin navegador): cada `<script src="src/X.js">` de index.html aparece en `dist` con su contenido y en el mismo orden. Mutación: quitar `objects` de la lista → falla.
4. Re-ejecutar solo esa prueba + sonda del dist (el diff no toca render/shape/rooms): sin nueva pasada completa.

## Datos de cadencia (pasada #61)
Reloj 5068 s con 4 procesos; `ui --shard 1/2` 5049 s domina, `2/2` 2846 s → shards desbalanceados. Mejora futura: repartir por tiempos medidos (verify.sh ya los reporta). No bloquea.

## Menores anotados
- Manifest `objects:'on'` deja el checkbox marcado (CC lo reportó).
- Trazo del héroe constante (1.6) vs. trazo de objetos escalado.
- `--shard` sin sufijo por defecto en `--out`.

## Prompt para CC (copiable)
Ver respuesta en la conversación; resumen: unificar MODULES en build.py, regenerar dist, `tools/test_dist_modules.js` + mutación, rerun mínimo, push al mismo PR #61, sin mergear.

## Siguiente
Tras decidir #61: GO de S4b (volúmenes solo en tiles no caminables/exteriores, ≥2 tiles de transiciones) y S4c (landmark en transición). Luego S5 → S6 → S2b.
