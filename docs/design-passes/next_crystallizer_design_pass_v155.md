<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v155.md | created_at: 2026-11-07T20:42:43.290203Z -->

# Design pass v155 — M1 cerrado de verdad + decisión C del par (2026-11-07, ~17:45)

Etiquetas: [U] usuario · [R] revisor (yo) · [Ref] material de referencia · [Repo] código/docs en main · [CC] informe de CC.

## 1. Qué pidió [U]
- «Estoy de acuerdo con C» (par de M3). [U] 17:37
- «¿te saltaste M1?» [U] 17:37

## 2. Respuesta a «¿te saltaste M1?»: sí, en la práctica
M1 (carril rápido) es proceso, no código. Yo lo escribí solo como un párrafo dentro de mis pedidos a CC y nunca lo cerré como paso ni lo hice cumplir. El repo lo contradice.

VERIFICADO [Repo, origin/main ae4f121, leído 17:4x]:
- `CLAUDE.md:404`: «Before reporting a task as done, run the `verifier` subagent (or `tools/verify.sh` …)».
- `CLAUDE.md:208` describe el subagente `verifier` y `.claude/agents/verifier.md` dice en su descripción «Use before reporting any task as done». Son DOS fuentes que empujan a la pasada completa.
- `tools/verify.sh` ya tiene `--only`, `--shard`, `--list`, `--expect`. `--only` no afecta a `regress`, `zbuf` ni `shots` (regress corre siempre completo).
- `tools/verify_weights.txt`: viene de la pasada de #61 con 4 procesos simultáneos (el propio archivo dice que infla los tests de navegador), 81 scripts, suma serie 8659 s; no tiene los `test_stage_*_ui` nuevos (orient, planes, props, landmark, volumes). Scripts más lentos en esa medida: `test_cull_ui` 1254 s, `test_window_session_ui` 1191 s, `test_sliced_ui` 1119 s, `test_modes_ui` 883 s.
- PR #71 (`stage-m0-refs`, f94f1e8) NO está en main; por eso `MVP.md` y `BRUJULA.md` aún no existen en main.

NO VERIFICADO: cuánto tarda hoy `regress` suelto o un `--only` típico (nadie lo midió con un proceso a la vez). No hay cifra prometida; M1 la mide.

Consecuencia: el pedido M2a+b ya decía «carril rápido», pero CC podía volver a la pasada completa por `CLAUDE.md`. Además un punto del plan era demasiado grueso: «código compartido = pasada completa» dejaba a M2b (toca `ui.js` y `modes.js`) en el carril lento. Se afina: código compartido = se suman los tests de ese código y de sus consumidores con `--only`.

## 3. Decisión C [U] 17:37 (registrada)
- M3a: Forest como primera corrida técnica (ya tiene la zonificación v53); se juzga por rasgos, no por el lugar (CC en M0: el mapa del remake es más grande y sus salidas no coinciden).
- M3b: Aurhea's Fountain ↔ `r_20261030_050039_pond_peninsula` como juez real del mismo lugar y prueba del pocket C7 (agua alrededor del POI).
- Gate de M4 con n = 2 mapas viejos + 2 salas de DAC.
- Pendiente [U]: confirmar con su conocimiento del juego que Aurhea's Fountain y pond_peninsula son el mismo lugar. [R] lo vio por imágenes (lago con franja de tierra desde el sur, foto de pantalla): NO VERIFICADO.

## 4. Cambios en los documentos
- `MVP_viewer_2dhd.md`: M1 pasa a «PR de docs en `CLAUDE.md`» con criterio de hecho; M3 dividido en M3a/M3b; §5 afina código compartido y anota que `regress` no admite `--only`; gate n = 2 + 2.
- `BRUJULA_modo3.md`: revisión v155, filas M1 y M3, carril de verificación afinado, entrada en el registro de decisiones.
- Nuevos pedidos: `stage_m3_m1_go.md` (PR de docs: sección «Verification lanes», líneas 404 y 208, descripción de `verifier.md`, tabla de tiempos medidos) y `stage_m3_m2ab_go.md` actualizado (precedencia sobre las dos líneas del verifier, lista explícita de tests afectados, informe de segundos por comando).

## 5. Orden propuesto
1. [U] mergea #71 (docs, verificado en v151/v152) para que MVP/BRUJULA existan en main.
2. Pedido M1 a CC (corto; solo mide y escribe docs).
3. Pedido M2a+b a CC; no espera el merge de M1 (no se tocan los mismos archivos).
4. M2c (selector) y M2d (retirar listas a mano, último) después.
5. M3a y M3b necesitan PNG con roles anotados de Forest y de Aurhea: quién los anota está sin decidir.

## 6. Abierto
- NO VERIFICADO: repo público o privado (riesgo de copyright de las capturas del remake); alcance de Pages.
- Pulido: qué hacer con `stage-p2` (rama viva, sin revisar, R7).
- Aurhea ↔ pond_peninsula (arriba).
- Quién anota los roles de Forest y Aurhea (a mano en un editor de imágenes, o con ayuda de CC desde el mapa viejo).
- Las rutas `claude/...` dentro de la copia `MVP.md` del repo: corregir con un delta de docs cuando se mergee #71.
