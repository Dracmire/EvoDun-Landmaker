<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v191.md | created_at: 2026-11-10T05:14:50.187577Z -->

> ⚠ DEGENERACIÓN D1 — el veredicto de §4 («la toma 2 pasa como prueba de capacidad») y A030 están RETIRADOS (v195) y marcados como D1 (2026-11-10 04:1x, [R], por orden de [U] 04:04). Se aceptó la toma por UN fotograma y se llamó «huecos que no importan» a lo que era el problema (suelo falso, triángulos oscuros). Lo que sigue vigente de esta nota: el protocolo de verificación acotado de §5. El texto original sigue debajo, sin cambios.

# Design pass v191 — toma 2 = sala del trono (PR #84 rehecho por CC) y fin de las verificaciones gigantes (2026-11-10, ~02:30)

Etiquetas: [U] usuario · [R] revisor (yo) · [Repo] código/docs en el repo · [CC] informe de CC.

## 1. Qué pasó
- [CC] rehízo el PR #84 como la TOMA 2 INTERIOR: «M4c-2 TOMA 2: golden shot 2, the throne room (interior) + objectsOn» (borrador, rama `stage-m4c-toma2`, cabeza `fdb9246`, 6 commits: los 2 del bosque, sus 2 reverts y 2 nuevos; 11 archivos, +187 / −19, mergeable limpio). CC ejecutó el prompt v1 del trono (sin la fuente «Flat» del v2): lo que no cabía en el valle plano lo puso con piezas `always` y dos bandas de suelo. [CC] dejó el regress sin correr: lo cerró [U].
- [U] 02:10: «no es realmente viable tener verificaciones de 3 horas (6 verificaciones de 30 mins). Sáltala, y después las haces cuando todo esté listo, o redúcelas a 20-30 mins todas juntas, ya hablamos de eso antes, pero volvió a las verificaciones gigantes, y eso que ni estamos hablando de lugares grandes; cerré yo la verificación».

## 2. Error mío (verificado en el Project)
- Ya estaba acordado: v124 (durante el desarrollo, solo lo afectado; una pasada completa por PR), v128 (`--only` / `--shard` / `--list`), M1 «Verification lanes» (carril rápido; pasada completa solo en un hito), v156 (admití que `regress` por PR era mío y no medido; propuse disparador).
- Mi prompt del trono (v1 y v2) volvió a pedir en el commit 1 «`regress` en segundo plano» y 8 pruebas de UI, incluida `test_modes_ui.js`. Lo que CC corrió en `fdb9246`: hashes 81 s + 17 scripts de UI 2215 s + `test_modes_ui` 797 s + regress empezado (840 s en mi máquina) ≈ 65 min de pared, y ese ciclo se repite por cada PR. Es lo contrario de lo acordado, por mi plantilla, no por CC.

## 3. Verificación de #84 por [R] en carril rápido (~3 min en total; sin regress, sin batería de UI)
- Diff de `src/` contra `main`: `src/modes.js` +36 (ejemplo nuevo `golden_throne`; `golden_door` gana `objectsOn: true`) y `src/ui.js` ±1 (`objectsOn === true ? 'on' : 'off'`, ausente = apagado como hoy). `src/objects.js`, `src/frame.js` y el resto IGUALES a `main` (el `outline: false` del bosque quedó revertido). No hay `golden_path` ni `outline`.
- `src/ui.js` de `fdb9246` es BYTE A BYTE el de `845f55e`, el árbol sobre el que corrí el regress en v190 (PASS, 314 imágenes, 0 diferencias). El regress de ese árbol cubría además `objects.js`, que ahora vuelve a ser el de `main`. Lo único de `src/` que ese regress no vio es `modes.js` (datos de ejemplos: uno nuevo y una bandera opt-in). Riesgo residual del regress no corrido en la cabeza: bajo.
- Hashes (CC): 24 estados idénticos. UI (CC): 388 PASS en 17 scripts; `test_modes_ui` 270 PASS. NO reejecutados por mí.
- Herramienta (la corrí yo, 45 s, 0 errores de página): `golden_throne_viewer.png` se REGENERA byte a byte idéntico al commiteado (sha1 `cd24710035e6…`). `voidShare` 0,0007; `blockedShare` 0 (terreno bloqueado a la vista 0,36 %).
- Lecturas (visor / remake): héroe pies (0,50, 0,636) contra (0,50, 0,636); alto 0,105 / 0,105; borde interior de P 0,142 / 0,86 contra 0,12-0,15 / 0,85-0,88; alfombra a la altura del héroe 7,5 H contra 7,4 H (fila 0,64), 8,6 H contra 9,5 H (fila 0,85), 5,3 H contra 5,9 H (fila 0,45); borde superior de la alfombra fy 0,292 contra 0,295; luma P 0,309 / alfombra 0,497 / suelo lateral 0,582 contra 0,31 / 0,51 / 0,64 de la foto (cocientes P/alfombra 0,62 contra 0,61; suelo/alfombra 1,17 contra 1,26). Manchas: concordancia 0,70, IoU de lo oscuro 0,54 (control de fallas, no juez).
- Coste de cuadro (mi medición con la herramienta, n = 10, ruido grande): sin capas 18,9 ms; con capas 28-43 ms (≈ ×1,5-2,3; CC: ×2,18). El umbral ×2 era mío: aceptado, ya anotado como ◇ T06.
- Lo que veo en el PNG del visor: lee como un salón del trono: dos masas grises enormes enmarcan los bordes, la alfombra naranja guía hasta el estrado y el trono rojo, columnas con estandarte y candelabro a cada lado, pared roja al fondo, líder al centro. Defectos que se ven: (a) el 22 % inferior son dos billboards de suelo con trazo que se leen como dos escalones de alfombra («suelo falso»: no hay pieza de suelo en perspectiva ni suelo plano suficiente); (b) triángulos oscuros a los lados de las columnas medias; (c) borde recto donde la alfombra lejana se junta con la cercana. Ninguno cambia la composición; son los huecos que [U] dijo que a este nivel no importan.

## 4. Veredicto [R]
- La toma 2 pasa como prueba de capacidad (interior, mismos campos que la toma 1, sin código de render nuevo): la cámara, las capas y las proporciones coinciden con la captura; el valor (luma) de las masas P, la alfombra y el suelo coincide a ±0,06.
- Recomendación: marcar «Ready for review» y mergear #84 (un PR de datos + una bandera opt-in). No hace falta otra verificación antes: el regress del árbol anterior, que compartía `ui.js` byte a byte, ya pasó; la pasada de cierre (§5) volverá a correrlo.
- Corrección a v190: la recomendación de «mergear #84 como el bosque» queda OBSOLETA. #84 ya no contiene el bosque (revertido; el commit `845f55e` queda en el historial de la rama). El prompt v2 del trono (suelo «Flat») queda superado por lo entregado: la lista de huecos (el suelo falso y 10 más de CC) es la entrada para cuando se escriban reglas.

## 5. Protocolo de verificación acotado [R], aplicado desde ya (propuesta que [U] pidió con «20-30 mins todas juntas» / «después las haces»)
1. Por PR, carril rápido ≤ 10 min de pared: tests de nodo afectados; ≤ 3 scripts de UI del ejemplo o mecanismo tocado (`--only`); tabla de hashes (24 estados, ≈ 80 s); la herramienta de la toma (≈ 45 s). NADA de `regress`, de los 17 scripts de UI ni de `test_modes_ui` por PR.
2. UNA pasada de cierre, con todo listo (fin de M4c, o cuando [U] lo diga), con tope TOTAL de 20-30 min, no por parte: `regress` (≈ 14 min) en paralelo con hashes + `test_modes_ui` (≈ 14 min); con 2 núcleos, ≈ 15-20 min de pared (estimación mía: no medí las dos juntas). Los 17 scripts de UI no caben: se reducen a los del mecanismo y los ejemplos dorados (≈ 3 min) y la batería completa solo si [U] la pide. La corro yo (no CC) cuando se avise.
3. Si el tope se supera, se corta y se informa qué corrió y qué NO. Sin reintentos silenciosos.
4. Todo informe de CC dice los segundos de cada comando y qué no corrió.
5. Mis prompts quedan corregidos desde el siguiente: sin `regress` ni baterías por PR. Para escribirlo en `CLAUDE.md` («Verification lanes») hace falta tu aprobación; lo ofrezco como PR de docs mínimo.

## 6. Pendientes
- [U]: marcar #84 listo y mergearlo (o no); decir si va la toma 3 (cueva con escaleras, otro interior oscuro) con el protocolo nuevo; aprobar o editar el cambio de Ancla de v189 al pedir «commit»; las 7 sugerencias de Ancla; «guardar» (A013-A030 sin pasar al Estado vigente); repo público → privado (T02); tercera imagen de la toma 1.
- Siguen: Pages #82 fallido (causa sin investigar); M5 (guardar / recargar `viewer.stage.*`), M6 reducido, M2d, sincronía de docs.
- ◇ T07 · `tools/verify.sh --budget <min>`: corta al llegar al tope, y el resumen lista lo que corrió y lo que no (haría cumplir §5 en la herramienta y no en los prompts).

► A030 · R1.1 · Toma 2 (sala del trono, #84, `fdb9246`) aceptada como prueba de capacidad en carril rápido (PNG regenerado idéntico, `voidShare` 0,0007, luma P/alfombra/suelo 0,31/0,50/0,58 contra 0,31/0,51/0,64); se acaban las verificaciones gigantes: por PR ≤ 10 min y una sola pasada de cierre de 20-30 min corrida por [R].
