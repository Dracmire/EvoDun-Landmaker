<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v156.md | created_at: 2026-11-07T22:24:05.535243Z -->

# Design pass v156 — revisión de M1 (PR #72) y el carril rápido que todavía no era rápido (2026-11-07, ~19:30)

Etiquetas: [U] usuario · [R] revisor (yo) · [Repo] código/docs en main · [CC] informe de CC.

## 1. Qué llegó
Informe de CC sobre M1: PR #72 en borrador (`stage-m1-lanes`, 89c4e3a). [U] 19:22.

## 2. Verificado por mí [Repo, origin/main 21c9ca1 y pr/72]
- #71 está mergeado (21c9ca1, 17:48 -03); `docs/crystallizers/03-stage/MVP.md` existe en main.
- PR #72 = 2 archivos, +22/−3: `CLAUDE.md` y `.claude/agents/verifier.md`. Coincide con el informe de CC.
- `CLAUDE.md`: sección nueva «Verification lanes» (con tabla de tiempos), descripción del subagente (línea 208) limitada a la pasada completa, y la línea final de «How to work with the user» ya no manda el verifier por PR. `verifier.md`: solo la frase final de la descripción.

NO VERIFICADO por mí [CC]: todas las cifras de tiempo (no tengo acceso a su entorno ni a `/tmp/evo-verify`).

## 3. Errores míos
- El pedido de M1 decía «si pasa de 10 minutos, no fuerces» sin pedir segundo plano. Resultado: 3 de 4 mediciones quedaron «no medido».
- Puse `regress` en cada PR sin haberlo medido. Los datos de CC muestran que es lo más caro del carril: el carril rápido no era rápido.

## 4. Órdenes de magnitud [CC; NO medidos en aislamiento]
- nodo del modo 3 (10 scripts): 25 s (esta sí medida, 1 proceso).
- UI del modo 3: 8 de 9 scripts en 428 s; `test_stage_volumes_ui` ~193 s (de shards en paralelo, no en el repo).
- `test_modes_ui`: 763 s (shards en paralelo); suelto superó 580 s.
- `regress`: > 600 s suelto; único dato 1033 s en un log del 2026-11-05 (concurrencia desconocida).
- Pasada completa (log 2026-11-05, concurrencia desconocida): ui 7705 s, regress 1033 s, zbuf 102 s.
Con `regress` + UI del modo 3 + `test_modes_ui` el PR típico queda en 30–40 min en serie. No es rápido.

## 5. Propuesta (pendiente de [U])
`regress` pasa de «cada PR» a DISPARADOR:
- Se corre solo si el diff toca código compartido con los modos 1, 2 o 4 (lista cerrada que deriva CC), y en la pasada completa.
- PR que solo toca módulos del modo 3 (border, objects, volumes, orient, planes, props, stage): tests afectados + capturas + tabla de hashes de canvas antes/después de los ejemplos con interruptores apagados (modos 1, 2, ejemplos del modo 3). Sin regress.
- Tabla «módulo → tests afectados» en `CLAUDE.md` (hace usable `--only`).
- Los tests lentos se lanzan en segundo plano con sondeo.
- Tabla de tiempos: no se mide aparte; se completa con los segundos que reporte cada PR.
Estimación (orden de magnitud, no medida): PR solo-modo-3 = minutos (nodo 25 s + los UI del módulo tocado); PR de código compartido = suma `regress` en segundo plano.

Riesgo residual: un PR solo-modo-3 que cambie píxeles de los modos 1 o 2 sin estar en la lista lo detectan la tabla de hashes del propio PR o la pasada semanal. La lista de código compartido es hipótesis hasta que CC la derive y yo la revise.

Descartado por ahora: medir regress, UI y modes_ui en segundo plano (~40 min de sesión de CC, no cambia la regla); `--only` para bloques de regress y un `--affected` calculado del diff (código: diseño aparte, post-MVP).

## 6. M2 no cambia
M2a toca `ui.js` (código compartido) y M2b toca `ui.js` y `modes.js`: ya piden regress y `test_modes_ui`, y con la regla nueva seguirían pidiéndolos.

## 7. Abierto
- `MVP.md` y `BRUJULA.md` del repo (de M0) están desfasadas respecto a las del Project: faltan decisión C, M3a/M3b, M1 como PR de docs y §5 afinado. Mientras tanto CC recibe las decisiones inline en cada pedido. Opciones: [U] resube los dos .md al cerrar M2, o un delta de CC con texto literal mío.
- Aurhea ↔ pond_peninsula (confirmar [U]); quién anota roles de Forest y Aurhea; repo público o privado; P2 en el pulido.
