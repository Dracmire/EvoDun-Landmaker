<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v170.md | created_at: 2026-11-08T20:01:11.411469Z -->

# Design pass v170 — Revisión del PR #79 (M3b, Aurhea's Fountain) y pedido del commit 3 (el agua fuera de `planes`) (2026-11-08, ~18:00)

Etiquetas: [U] usuario · [R] revisor (yo) · [Ref] material de referencia · [Repo] código/docs en el repo · [CC] informe de CC.

## 1. Qué pasó
- [U] 16:49 pegó el informe de CC de M3b: PR #79 en borrador (`stage-m3b`, 3 commits sobre main 276d8f6: 46a081b datos y script, 53ceab3 fuente integrada y ejemplo, a47b12f capturas). CC paró donde se le pidió (sin regla de agua) y trajo cuatro dudas: alturas, `terraces: 1`, regla del agua, script de análisis.
- No hubo instrucción nueva del usuario más allá de pegar el informe; las decisiones de abajo son [R] y [U] puede vetarlas.

## 2. Qué verifiqué
VERIFICADO por mí [Repo, árbol extraído de `origin/stage-m3b` a47b12f; main 276d8f6]:
- Hashes de canvas `m2_hashes.js` (`EVO_ROOT`), main contra el PR: 22 claves, 0 diferencias, 0 errores de página.
- Node, PASS: `test_aurhea_roles` 14, `test_forest_roles` 27, `test_stage_zones` 15, `test_orient` 23, `test_modes` 6 modos, `test_controls` 113, `test_dist_modules` 8. UI, PASS: `test_aurhea_ui` 7, `test_forest_ui` 23, `test_stage_window_ui` 22, `test_stage_zones_ui` 12.
- `derive_roles.py --check` (python -I, numpy 2.5, Pillow 12): CHECK OK. Rejilla (0, 0), fracción de bloques distintos 0,161 / 0,286 (en (0, 1)) / 0,478 (mediana), 0,458 en (8, 14); clases 75 / 11 / 16 / 29 / 169 / 228 (suman 528); zonas 192 / 64 / 73 / 120 / 4 tiles viejos (×4 = 768 / 256 / 292 / 480 / 16 px).
- Diff de `src/` (12 líneas): `ui.js` +9 (`aurheaPack`: decodifica los 5 PNG por el mismo camino que Forest y pone `pack.masks.water`; `packFromRoles` y «Your images» sin tocar), `modes.js` +2 −1 (fuente y ejemplo `aurhea`), `build.py` +1 −1. `stage.js`, `planes.js`, `orient.js`, `props.js`, `fields.js`, `shape.js` intactos. Líneas medidas con `git diff --numstat`: derive_roles.py 198, README de datos 50, test_aurhea_roles 75, test_aurhea_ui 27, m3b_shots 28. La tabla de CC (190 / 60 / 120 / 55 / 38) no coincide.
- Capturas: `pen_planes_on` muestra pilares oscuros DENTRO del lago con la tapa azul del agua encima; `pen_planes_off` el lago limpio con la península como una franja de tierra y el monolito de la meta. La banda oscura de arriba es la cuña fuera del recorte (encuadre, M4), igual con Planes encendido y apagado.
- Alturas: repliqué la medición de CC con un sondeo propio sobre `E.shape` (mismo P que el test). Con `pre` 1 y el pack tal cual: terrazas 1, subs 5 da 0 / 0,308 / 0,923 H (igual que CC). Variante solo de DATOS (gris de la tierra 30 → 40 y quitar `elevRange` del pack para que el rango sea el de después del pre-suavizado): 0 / 0,923 / 1,231 H con 5 sub-terrazas y 0 / 1,067 / 1,333 H con 6; pero los 2 px de la punta de la península bajan al nivel del agua (histograma de la península: 0,000 ×2, 1,231 ×14), la huella descarta 2 de 16 (12,5 %) y la meta cae de (22, 20) a (22, 21). Con `terH` 4, `subH` 0,88 y `climb` 2 el escalón de sub-terraza es 0,267–0,44 H, así que 1,5 H dentro de una terraza no se alcanza.
- Regla del agua en `planes`: copia mía con una línea en `classify` (el agua no es elegible), sin tocar nada más. Resultado con las 10 vistas de CC (`m3b_shots.js`): [península] héroe en la península, muro 0, columnas 2, 1 nivel añadido (CC midió 3); [sur, península] héroe en el sur, columnas 13; tras «Siguiente sala», 2; [sur] 14; [norte] 12; sin errores de página. En las capturas el lago queda limpio y las columnas caen en las orillas. Hashes `m2_hashes.js` de mi copia contra main: 22 claves, 0 diferencias. Nodo: `test_planes` 13, `test_stage_border` 28, `test_stage_cam` 60, `test_props` 17 PASS. Es un prototipo en mi scratchpad; NO está en el repo.

NO VERIFICADO (cifras de CC que no repetí): `regress` 365 imágenes / 0 diferencias (1079 s), `test_modes_ui` 269 PASS (893 s), `test_modes_leak_ui` + `test_window_session_ui` 36 PASS (1505 s; con cuatro corridas en paralelo, 2 núcleos); la medición de `planes` con agua por casos (16 tiles de BACK con 4 a 3,92 H; 194 de SIDE con 6 pilares; 2 y 4 tiles a 3,00 H en las otras ventanas) la vi solo en capturas y por mi prototipo, no con el mismo script. No repetí `regress` (necesita el árbol git y tarda ~20 min).

## 3. Decisiones [R] sobre las dudas de CC (ver `stage_m3_m3b_c3_go.md`)
1. Alturas: se acepta 0 / 0,31 / 0,92 H como hipótesis [R] marcada. La variante de datos que sí se acerca (0 / 0,92 / 1,23) rompe la punta por el pre-suavizado, así que no. Las palancas reales (`pre`, `subH`, `terH` como claves del ejemplo) son código compartido aditivo; se deciden en M4 si la foto lo pide. Lección para M6: a ×2 una península de 1 tile viejo son 2 px y el pre-suavizado se la come.
2. `terraces: 1` (slider con mínimo 2): se queda, sin tocar el slider; nota en «Para polish».
3. Regla del agua: SÍ, commit 3: el agua nunca se clasifica en `planes` (no BACK, SIDE ni FRONT), gancho de prueba para la mutación y contador `counts.water`. Solo modo 3: carril rápido, sin `regress`; 22 hashes, 0 diferencias; para y dice si algún hash cambia.
4. El script de análisis no va al repo: lo sustituye el test del commit 3.
- Pendiente de decisión [U]: nada nuevo; el commit 3 es de mi lado ([R]). El A vs B de alturas sigue para M4.

## 4. Abierto
- [U]: pegar `stage_m3_m3b_c3_go.md` a CC; mergear #79 cuando el commit 3 esté revisado (el usuario mergea).
- Después: M4 (toma emparejada; alturas A vs B), M5, M6 (Paso 0 primero; semilla = `derive_roles.py` de Aurhea), M2d (+ quitar la excepción muerta de `test_modes_ui`), pasada completa de cierre de M2 (no corrida), sincronizar `MVP.md` y `BRUJULA.md` del repo al cierre de M2 y de M3 (hoy el repo está en v166, el Project en v170).
- Pulido anotado: slider de terrazas vs ejemplo con 1, adyacencia de salas de DAC en la lista, reordenar con subir/bajar, el centro de sala de la meseta N, el corte del signo (−11,5°), la banda oscura de arriba (encuadre de M4).
- Pendiente de [U]: repo público → privado (sigue público); GitHub Pages (sin respuesta); `stage-p2` al pulido.
