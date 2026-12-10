<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v157.md | created_at: 2026-11-08T01:27:56.881854Z -->

# Design pass v157 — revisión de M2a+M2b (PR #73) y Delta M1 aprobado (2026-11-07, ~22:40)

Etiquetas: [U] usuario · [R] revisor (yo) · [Repo] código/docs en main o en el PR · [CC] informe de CC.

## 1. Qué llegó
- [U] 22:25: «voy con el prompt del Delta M1» (acepta la propuesta de v156: `regress` como disparador).
- Informe de CC de M2a+M2b: PR #73 en borrador (`stage-m2`, sale de main 21c9ca1, 6 commits, último 33f9147).

## 2. Verificado por mí [Repo, pr/73]
- 29 archivos, +336/−44. Código: `src/stage.js` (`zoneMap`, `zoneTable`, `buildZones`), `orient.js`, `planes.js`, `props.js` (lectura del mapa por `E.stage.zoneMap`), `src/ui.js` (26 líneas: `stageZonesInit`, `stageSetWindow`, gancho tras `E.shape`, reentrada tras cargar, `orientRoom`), `src/modes.js` (ejemplo «Your images» solo en el modo 3), `docs/modes.md` regenerado, `dist/viewer.html` reconstruido (convención del repo: #69 también lo cambió).
- Sin PNG de fixture en el repo (el fixture sale de `tools/ui/gen_maps.py`). 8 capturas del fixture sintético en `docs/crystallizers/03-stage/shots/m2/` (~2,4 MB).
- Merge de #72 + #73: limpio. Merge de `stage-p2` + #73: conflictos en `CLAUDE.md`, `dist/viewer.html` (se regenera), `docs/crystallizers/03-stage/README.md` y `src/ui.js` (el único con código). Esperado; va al pase de pulido.
- 6 cambios a tests existentes (los que CC lista): todos consecuencia directa del diseño (el modo 3 gana el ejemplo «Your images»). El #5 cambia la ruta de la mutación `skipStageStateEnd` (ahora un manifiesto con `viewer.mode: terrain`: la carga que se queda en el modo 3 ya reentra a la ventana y reescribe el estado, así que la fuga solo se ve al salir del modo). Lo acepto: sigue detectando la fuga. El verifier lo marcaría como «posible ocultamiento de síntoma»; no lo es, pero queda anotado.
- Capturas vistas [R]: zona 1 muestra el escenario con las reglas del modo 3 sobre una fuente PNG (pared de fondo, columnas laterales, frente bajo, farolas por el eje, meta al fondo, escaleras); zona 2 muestra el racimo alto del estanque (lo reportó CC); la vista desde arriba marca en rojo la isla de 25 tiles descartada.

NO VERIFICADO por mí [CC]: todas las cifras de tiempo, la tabla de 21 hashes, «todo pasa». No corrí los tests (86 min).
NO VERIFICADO además: que el flujo funcione con un mapa viejo real (solo hay fixture sintético).

## 3. Verificación de M2: 86 min, no es rápido
CC reporta 5147 s (86 min). El conjunto mínimo de una pasada sería 25 + 650 + 680 + 835 + 886 + 36 ≈ 3100 s (52 min en serie). Causas:
- Un comando a la vez (lo pedí yo para medir; ya no hace falta).
- Tests de 11–15 min repetidos por aserciones previsibles: el ejemplo nuevo del modo 3 rompe las que dicen «el modo 3 no tiene Your images» (`test_modes`, `test_modes_ui`, `test_window_session_ui`); un `git grep` previo las habría corregido antes de lanzar lo lento.
- La regla de disparadores sí exige regress + `test_modes_ui` + `test_window_session_ui` para M2b (toca `ui.js` y `modes.js`).
Reglas nuevas (BRUJULA y MVP §5 actualizados): tests lentos en paralelo y en segundo plano (la pasada de #61 corrió 4 procesos a la vez y pasó); `git grep` de los tests que afirman sobre lo que se cambia, y se corrigen primero; tras corregir, re-correr solo ese test. Estimación (orden de magnitud, NO medida): un PR con código compartido en paralelo ≈ lo que tarda su test más lento, unos 15–20 min.

## 4. Una rareza que no es de M2 y hay que diagnosticar (solo lectura)
Con `dac_stage` los interruptores orient / planes / props arrancan encendidos y objects / volumes apagados [Repo ui.js:159]. En la sala 17 el canvas con objects + volumes encendidos es idéntico al de objects apagados (hash 4078c9729651), aunque la lista tiene una pancarta y dos faroles dentro de esa sala (`modes.js:69`, junto al arranque del héroe). En la sala 5 sí cambia (el landmark). Es igual antes y después de M2, así que no es de este PR. NO VERIFICADO el motivo: candidatos = la cámara orientada los deja fuera de cuadro, un filtro, o el clic del test no aplicó el cambio. Si los objetos no se ven con la orientación encendida, afecta a lo que ve el usuario. Va como diagnóstico de lectura en el próximo pedido a CC.

## 5. Dudas de CC y mi respuesta
- Estanque (void dentro de la zona recibe columnas): pulido, ya anotado por CC («saltar el void que no está en el borde exterior de la huella»).
- Pilares: la puerta ocupa toda la franja de 20 tiles, 0 pilares; propiedad del fixture, no de la regla.
- Sin rol `zone`: mensaje «assign the zone role», no entra a ventana; correcto.
- Rebase de P2: tocó una línea de `orientRoom`; el conflicto con `stage-p2` está medido arriba.
- Tests de UI de zonas necesitan `python3 tools/ui/gen_maps.py`: aceptable; que el pedido siguiente lo deje en el README de tests.

## 6. Propuesta de orden (pendiente de [U]; la regla 3 de la brújula exige su decisión)
M2c (selector de cualquier sala o zona) y M2d (retirar las listas a mano) son comodidad; la fuente PNG ya funciona con el hook `stageSetWindow`. Lo que más riesgo tiene es M3a: cómo sale un PNG con roles (elevación y zona) de un mapa viejo. Propongo hacer ANTES un Paso 0 de lectura sobre Forest (qué necesita, cómo derivar elevación y zonas de la imagen del mapa viejo, qué tendría que anotar [U] y cuánto), junto con el diagnóstico de la sección 4, y dejar M2c y M2d para después. Alternativa: seguir el orden del plan (M2c primero).

## 7. Abierto
Aurhea ↔ pond_peninsula (confirmar [U]); quién anota los roles de Forest y Aurhea; repo público o privado; `MVP.md` / `BRUJULA.md` del repo desfasadas respecto al Project; P2 en el pulido; merge de #72 (con el delta) y #73 por [U].
