<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v194.md | created_at: 2026-11-10T06:13:12.197429Z -->

# Design pass v194 — delta de #85 revisado y listo para mergear (2026-11-10, ~03:55)

Etiquetas: [U] usuario · [R] revisor (yo) · [Repo] código/docs en el repo · [CC] informe de CC.

## 1. Qué llegó
- [CC] aplicó el delta pedido en v193 sobre #85: commit `7875084` (2 commits en total, 3 archivos, +172 / −37, borrador, mergeable limpio). Su informe: CLAUDE.md reconciliado (4 puntos pedidos + 5 líneas más que seguían ordenando lo viejo, entre ellas la última viñeta de «How to work with the user»); guarda en `part_regress` (a: genera el caché de mapas si falta y falla si no puede; b: `TOTAL` debe igualar las imágenes planeadas); caso (g) en el test; el caso (e) dice «needs a git repo» en vez de NaN. Segundos de CC: `test_verify_sample` 1,1 s (11 PASS), `test_verify_select` 93,7 s (22 PASS), `--list` 0,1 s, una corrida real `--sample 1/4:2` 192 s PASS (3 bloques, 30 de 365 imágenes, 0 diferencias). CC NO ejercitó las ramas de fallo de la guarda.

## 2. Verificación independiente [R] (≈ 6 min)
- CLAUDE.md: leí las 18 líneas cambiadas. Quedan consistentes: el regress COMPLETO solo en el CLOSING PASS; por PR `regress --sample 1/4` solo con código compartido; `test_modes_ui` y `test_modes_leak_ui` al cierre, con una excepción marcada como propuesta del revisor (si el diff cambia la LÓGICA del registro de modos, no si solo añade datos de ejemplos); los módulos propios del modo 3 y la viñeta de «How to work with the user» ya no ordenan regress completo ni batería. Las 5 líneas extra caen dentro de lo pedido («reconcilia»), sin cambiar política.
- Rama de fallo (a), ejecutada por mí: sin `tools/ui/.cache` y con `gen_maps.py` reemplazado por `sys.exit(1)`, `verify.sh regress --sample 1/4:3` termina en 0 s con FAIL y el mensaje «the maps cache … is missing and python3 tools/ui/gen_maps.py failed … nothing was compared»; sin worktree colgando.
- Rama de fallo (b), ejecutada por mí: con el conteo de un bloque subido en 1 en una copia (sin tocar el PR), `--sample 1/4:3` dio FAIL con exit 1 y la cifra «30 de 31 imágenes: un script de render se cayó (¿caché de mapas?)» (167 s). En esa misma corrida el caché faltaba y la guarda (a) lo generó sola: la rama de éxito de (a) también funcionó.
- Test: 11 PASS en un checkout git; fuera de git, el caso (e) FALLA con el mensaje claro «needs a git repo» (diseñado así).
- `--list`: completa 22 bloques y 365 imágenes; K = 0..3: 138 / 99 / 30 / 30.
- NO reejecutado por mí: pasada completa con el script nuevo (la cierra la pasada de cierre) ni `test_verify_select` (CC: 22 PASS, 93,7 s: no es «rápido»; no lo toqué).

## 3. Veredicto [R]
- #85 listo para mergear: el muestreo funciona (K = 0 de CC, K = 3 y K = 2 por separado), las reglas de CLAUDE.md ya no se contradicen y la guarda impide el PASS parcial (probada por mí en sus dos ramas de fallo).
- Decisión de [U] al mergear: aceptar o quitar la excepción de `test_modes_ui` por PR cuando cambie la lógica del registro de modos. Recomendación [R]: dejarla (cubre el único caso en que `test_modes_ui` mira lo que cambia).
- El PR sigue en borrador: hay que marcarlo «Ready for review» antes de mergear.

## 4. Pendientes
- [U]: marcar #85 listo y mergearlo; decidir la toma 3 (cueva con escaleras, otro interior oscuro); aprobar o editar el cambio de Ancla de v189 al pedir «commit»; las 7 sugerencias de Ancla; «guardar» (A013-A033 sin pasar al Estado vigente); repo público → privado (T02); tercera imagen de la toma 1.
- Tras mergear #85: el siguiente PR de mecanismo usa el carril rápido ≤ 10 min; la pasada de cierre completa (con la guarda) la corro yo cuando todo esté listo.
- Siguen: Pages #82 fallido; M5; M6 reducido; M2d; sincronía de docs.

► A033 · R1.1 · Delta de #85 (`7875084`) revisado y probado por [R] en sus dos ramas de fallo (sin caché y `gen_maps.py` roto: FAIL en 0 s; conteo planeado + 1: FAIL «30 de 31 imágenes», exit 1); CLAUDE.md sin reglas contradictorias; #85 listo para mergear (decide [U] la excepción de `test_modes_ui`).
