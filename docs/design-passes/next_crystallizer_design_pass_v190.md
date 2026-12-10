<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v190.md | created_at: 2026-11-10T04:33:31.119128Z -->

# Design pass v190 — PR #84 (toma del bosque) verificado por [R]; el valle de B′ no alcanza para la sala del trono; prompt v2 (2026-11-10, ~01:25)

Etiquetas: [U] usuario · [R] revisor (yo) · [Repo] código/docs en el repo · [CC] informe de CC.

## 1. Qué pasó
- CC ejecutó el prompt del BOSQUE (captura 17.01) antes de recibir el de la sala del trono. Resultado: PR #84 «M4c-2 TOMA 2: golden shot 2 (winding path) + outline / objectsOn» (borrador, rama `stage-m4c-toma2`, 2 commits `9e60285` y `845f55e`, 13 archivos, +200 / −35, mergeable limpio). [U] lo trajo a las 01:04 como «el resultado de la toma 2 previa».
- CC reportó una condición de paro cumplida (coste de cuadro ×2,15 con las capas, umbral mío ×2), entregó igual y dejó la decisión a [U]. El regress (`tools/verify.sh regress`) lo dejó sin terminar; las suites de nodo y las UI sí.

## 2. Verificación independiente [R] (árbol del PR en un worktree; main = `76f0df4`)
- Diff de código: `src/objects.js` (+ `outline: false`, una sola función `sk()` que sustituye a `ctx.stroke()`; ausente = igual), `src/ui.js` (+ `objectsOn`), `src/modes.js` (`golden_door` declara `objectsOn: true`; ejemplo nuevo `golden_path`, ventana [valle], héroe (32,5; 39,5), 43 piezas y 4 cintas), herramienta parametrizada (`--shot door|path`), pruebas nuevas. El único cambio de expectativa es la aserción de `test_golden_ui.js` «apagado al abrir» que yo autoricé (pasa a ENCENDIDO al abrir y APAGADO tras el clic).
- Hashes: los 22 de `m2_hashes` y `forest_a` / `forest_b` IDÉNTICOS entre `main` y el PR (main 39 + 44 s; PR 86 + 91 s con el regress en paralelo).
- Pruebas: `test_objects` 23 PASS (1 s), `test_frame`, `test_stage_golden`, `test_stage_heroscreen` exit 0; UI `test_golden_ui` 14 PASS (22 s), `test_golden_path_ui` 10 PASS (18 s).
- Herramienta (47 s cada toma): `golden_door_viewer.png` con sha1 `453cbd588883…` igual que en `main`; lecturas de la toma 2 del bosque reproducidas: `voidShare` 0 en total y por cuartos; `blockedShare` 2,26 % (0,05 / 3,32 / 5,57 / 0,12 %); en la toma 1 6,07 % (8,68 / 11,54 / 3,88 / 0,19 %: la meseta y la torre detrás de la fachada, que su control no veía); concordancia 0,62 e IoU de oscuras 0,443 (toma 1: 0,603 / 0,423, como en #83). Todo coincide con el informe de CC.
- Coste de cuadro, medido con la propia herramienta (n pequeño, ruido grande): toma del bosque 17,2 → 40,7 ms (×2,37); toma 1 20,8 → 34,2 ms (×1,64) (CC: 15,9 → 34,2 y 23,2 → 36,0). La cinta sola no cambia nada (40,5 vs 40,7): el coste es el render de pick de la prueba de visibilidad (S4a). VEREDICTO [R]: ACEPTADO. El umbral ×2 era mío y arbitrario; ≈ 35-40 ms por redibujo completo en Chromium sin GPU es razonable para un visor de desarrollo. Mejora opcional ◇ T06.
- Regress (`tools/verify.sh regress`, lo corrí yo en un worktree del PR contra `origin/main`, 841 s con otros procesos en paralelo): PASS, 314 imágenes comparadas, 0 diferencias inesperadas y 0 esperadas. Con esto el PR cumple la regla de código compartido.

## 3. Lo que veo en el lado a lado de la toma del bosque (17.01)
- Se parece: la masa densa de la derecha con su tronco oscuro, la masa oscura de abajo a la izquierda, el camino que baja ancho y se parte alrededor de la isla con su roca, el peñasco y la vasija abajo a la derecha, sin vacío.
- No se parece (cifras de CC y mi lectura visual): una banda olivácea horizontal arriba a la izquierda (la «ladera» de color de meseta) que el remake no tiene (ahí hay follaje oscuro y talud); la franja escalonada del terreno encima de la salida del camino; el camino sale por la izquierda a fy 0,60 (remake 0,40-0,47); la masa derecha baja a fy ≈ 0,8 (remake 0,87); el ancho del camino en la fila 0,60 es 3,81 H frente a 2,4 H. No se afina: [U] descartó el bosque como «toma 2» y los detalles no importan a este nivel.
- Dudas de CC que comparto: el control de manchas depende de la mediana de cada imagen (con dos verdes casi iguales, «oscuro» es arbitrario); la fila 0,45 del camino no es comparable; mi lectura (2,5 H) y la suya (3,5 H) del ancho en la fila 0,76 difieren por el borde en sombra y quedan las dos en el JSON; el commit 1 no tuvo verificación propia (la mía cubre hashes y UI sobre el árbol final).

## 4. Huecos del mecanismo que reporta CC (8, sin implementar; entrada para la sala del trono y las reglas de después)
1. Una cinta se pinta antes que todas las piezas: un camino no puede pasar por encima de una masa. 2. Una cinta tiene un solo ancho (el ensanche = cintas solapadas). 3. La cinta sigue los tiles del terreno: sobre relleno escalonado sale escalonada; no hay cinta «en el aire». 4. No hay pieza de suelo (un parche plano en perspectiva). 5. Las masas son elipses o postes: sin silueta irregular. 6. Sin degradado ni dos valores dentro de una pieza. 7. El orden de pintura es solo por `y` del mapa (para un tronco entre dos masas hubo que partir la masa). 8. El coste del cuadro con capas es el render de pick, aunque todas las piezas sean `always`.

## 5. Hallazgo nuevo [R]: el valle de Forest B′ no alcanza para la sala del trono
- Mapa del ejemplo `golden_path` (ventana [valle]): el suelo plano (0 H) mide ≈ 16 filas (y 29-45) × ≈ 40 columnas (x 12-51); arriba hay escalones y mesetas.
- Cuenta mía (±30 %), a partir de las cifras de CC: en la toma del bosque, 9,5 tiles de suelo plano al norte del héroe ocupaban 0,24 del alto del cuadro; para la sala del trono con Cam 6 y el héroe a 0,10 hacen falta ≈ 27 tiles de profundidad (≈ 15 al norte hasta el estrado, ≈ 12 al sur) y ≈ 40-45 de ancho. No cabe en el valle (16 × 40).
- Consecuencia: prompt v2 del trono (`stage_m3_m4c_toma2_trono_go.md`, reemplaza al de las 23:58): parte de #84 mergeado; PASO 0 = estudio del rectángulo plano más grande de cada fuente del modo 3; si ninguna alcanza, AUTORIZA UNA fuente «Flat» mínima (hoja en blanco 0 H, ≈ 80 × 80, sin arte; solo declararla, neutra por defecto; si exige más, PARA); quita `outline: false` y `objectsOn` (ya vienen en #84) y la herramienta solo gana la entrada `throne`; renombra el ejemplo de #84 a «Golden shot 1b · Winding path (forest)» dentro del PR del trono (así no hace falta otra ronda sobre #84); pide la huella del cuadro en tiles, el picado de la captura frente a Cam 6, la lectura de contraste y la lista de huecos (qué se repite de la lista de #84 y qué es nuevo de un interior).

## 6. Destino propuesto de #84 (decide [U])
- Recomendación [R]: mergear #84 tal cual (mecanismo neutro + un ejemplo exterior extra con su prueba) cuando el regress dé 0 diferencias; su etiqueta se renombra en el PR del trono. Alternativa: cerrarlo y rescatar solo el commit 1 en el PR del trono (más trabajo de CC, pierde los datos del bosque).

## 7. Pendientes
- [U]: decidir el destino de #84; pegar el prompt v2 del trono a CC; la tercera imagen de la toma 1 (qué activó); aprobar o editar el cambio de Ancla propuesto en v189 al pedir «commit»; las 7 sugerencias de Ancla anteriores; «guardar» (A013-A029 sin pasar al Estado vigente); repo público → privado (T02).
- Despliegue de Pages de #82 fallido (causa sin investigar).
- ◇ T06 · optimizar el render de pick de las piezas (saltarlo o cachearlo cuando todas son `always` o la cámara no cambia); ≈ +20 ms por cuadro.

► A029 · R1.1 · PR #84 verificado por [R] (hashes idénticos, suites PASS, lecturas reproducidas; coste de cuadro ×1,6-2,4 aceptado); hallazgo: el valle plano de Forest B′ (≈ 16 × 40) no alcanza para la sala del trono (≈ 27 × 40-45 con Cam 6): prompt v2 con estudio de suelos planos y fuente «Flat» mínima autorizada si ninguno alcanza.
