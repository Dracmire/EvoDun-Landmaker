<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v94.md | created_at: 2026-11-02T17:20:32.235766Z -->

# v94 (02-nov-2026) — Revisión de PR #53 (PR G) y PR #54 (S1) con el código

Pregunta [U] 14:18: "¿es lo mismo?". El texto pegado repite tal cual el informe de las 04:25 hasta "Sigue corriendo la parte ui de PR G…". Lo nuevo empieza en "Abro PR G…":
- PR G abierto como #53 (node 37/37, ui 1221, regress 353 / 0, zbuf 35);
- tiempos sin carga;
- S1 abierto como #54;
- regress de S1 con 2 diferencias, explicadas por la fuga.

El bloque REVIEW 1 (v93) no llegó a pegarse, pero el código cubre casi todos sus puntos (detalle abajo).

## Leído [Repo, VERIFICADO], `origin/stage-s1` ba17fbe contra `dac-v2-pr-g`
- 27 archivos, +772/−49:
  - `src/stage.js` (90 líneas);
  - `render.js`: `view.focus` opcional, sin bucle de ajuste con foco; héroe al final de `drawOverlays`, fuera del pick;
  - `ui.js`: héroe, seguimiento, rueda, teclas, readout;
  - `modes.js`: `dac_stage` por defecto, legacy etiquetados;
  - `fields.js`, docs y tests.
- Entre b0eb3b4 y ba17fbe solo cambia `tools/ui/regress_modes.js`. Por eso valen node, ui y zbuf de b0eb3b4; solo falta repetir la parte regress.
- Cobertura de REVIEW 1:
  1. Tamaño del héroe: `test_stage_cam.js` (2 paneles × tilesPerH 2/3 × heroFrac 0.10/0.14/0.17; centro ±1 px; altura ±2 %; D = dist) y `test_stage_ui.js` a dpr 1 y 2. La mutación 3 está nombrada, con el héroe en clamp cercano. ✓
  2. Sin salto al suspender: rueda = un factor exacto alrededor del mismo foco; arrastre de órbita conserva el pivote; arrastre de pan parte de la vista actual. ✓
  3. Rueda: tope 16 cuando zoom > 4, si no 4; mínimo 0.5. **Defecto**: si se aleja por debajo de 4, el tope vuelve a 4 y ya no se recupera el zoom de seguimiento con la rueda. Tampoco hay chequeo del tope.
  4. Limitación 22 en CLAUDE.md y nota del Pocket en el propósito del modo y en el README. ✓
  5. `test_modes_ui.js`: un caso de botón (+2 líneas). Un botón que no cambia nada cae en `same` y el chequeo existente falla; no hace falta otra mutación. ✓
  6. Capturas con leyenda. Las revisé yo (abajo).

## Hallazgo [R]: S1 cambia lo que ve el usuario en un camino real
Camino: modo 2 → modo 3 → Diorama 31 (legacy).
- En main, el legacy hereda tint y outline del modo 2.
- En S1, `dac_stage` (primer ejemplo del modo 3) los apaga y el legacy los ve apagados.

Es la fuga (limitación 22), no el render. Con la regresión en sesión nueva deja de verse. Hay que decirlo en #54 y arreglar la fuga en un PR pequeño aparte: cada ejemplo fuera del modo 2 fija `typeTint`, `dioOutline` y `roomBorders` a sus valores por defecto. Afecta también a los ejemplos con salas de los modos 1 y 4 (NO VERIFICADO que se vea en ellos).

## Revisión visual [R] (room 17, room 27, room 10, CLAMP)
- Readout correcto y legible: "hero 13.8 % of the panel" = 0.14 × 0.984, near 1.39, far 0.60, celda, sala, following/CLAMP. Héroe en el centro y a escala.
- CLAMP izquierdo en el borde oeste del mapa: el héroe se aparta a la izquierda, a la derecha queda el escenario y a la izquierda el vacío del mapa. Es lo esperado.
- La ventana abarca 3 de 5 terrazas (el info dice "3 terraces, 9 levels in the slice"). Con terH 1 y tilesPerH 2, el relieve de la ventana es ≈ 1 H: se lee como una llanura con bordillos. Confirma que la calibración de terH en H es lo primero que la toma va a pedir.
- Los overlays de depuración dominan el cuadro: bordes de sala naranjas, borde de slice amarillo y el tono "no caminable" por tile, en cuadros (limitación 13). Para juzgar bordes en S2 hará falta una vista limpia en el modo 3.
- Todavía no hay nada 2D-HD. Es lo esperado: S1 es solo cámara, unidades y héroe.

## Tiempos (CC, headless; usuario ×2.4–4.6)
- Frame a zoom de héroe: 43 ms de mediana y 118 ms el peor; en la máquina del usuario, ≈ 100–200 y 280–540 ms.
- Entrada al modo 3: ≈ 2.1 s (5–10 s en la del usuario).
- Primer B en frío: 520 ms (1.2–2.4 s en la del usuario).
- Sin tareas largas del navegador al mover el héroe.
- Aceptable para la herramienta; ningún paso se acerca al diálogo de "página no responde".

## Decisiones (recomendación [R])
1. No repetir el verify completo: solo `verify.sh regress` sobre ba17fbe.
2. La fuga se arregla en un PR aparte (S1b) después de S1 y antes de S2. Después, `regress_modes` quita la excepción de sesión nueva.
3. Corregir el tope de la rueda dentro de S1 (cambio chico): recordar el zoom de seguimiento y usar como tope max(4, 2 × ese zoom), con un chequeo.
4. Aprobado el caso de botón de `test_modes_ui`. Aceptados los hooks `E.stageTest` (precedente: `E.camStats`, `E.camConstFacing`).
5. Orden: el usuario mergea #53; CC retargetea y rebasea #54 sobre main y corre node + regress; el usuario revisa y mergea #54. Luego S1b y luego el paso 0 de S2.

## Para S2 (nota, no se envía todavía)
- Vista limpia en el modo 3: bordes de sala, borde de slice y tono no caminable apagados por defecto, como opción; con todo apagado, píxeles idénticos.
- Calibración de terH en H (y tilesPerH) antes de juzgar bordes, o al menos un preset de escala para mirar.
- Reconciliar las tres listas de tipos de borde (C8 de v89) antes del paso 0 de S2.
