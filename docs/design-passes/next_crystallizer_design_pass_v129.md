<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v129.md | created_at: 2026-11-05T15:30:43.451813Z -->

# next_crystallizer_design_pass_v129 — PR #60 (verify-timing), revisión (5-nov-2026)

Estado: #59 (polish-1) mergeado por el usuario; origin/main = 5dbb29a. PR #60 abierto por CC, sin mergear, cabeza 9a94658 (1 commit).

## VERIFICADO por mí
- El diff toca 4 ficheros: `tools/verify.sh`, `tools/test_verify_select.js` (nuevo), `CLAUDE.md` (+4/−?), `.claude/agents/verifier.md` (+2). Ni `src/` ni `dist/`.
- Leí el diff de verify.sh completo: sin flags `PARTS` sigue siendo node ui regress zbuf; `ALL_node` y `ALL_ui` usan los mismos globs y excepciones que antes; `--list` sale antes de crear el directorio de salida; `--only`/`--shard` sin parte nombrada = `node ui`; sin coincidencias, exit 2; marca `SUBSET (..., k de N scripts)` y `"subset": true` en summary.json; los segundos van en las cabeceras del log, en `<parte>.scripts` y en los 5 "slowest" del resumen.
- Ejecuté en un árbol limpio de #60: `bash -n tools/verify.sh` OK; `node tools/test_verify_select.js` → 17 PASS, 0 FAIL en 5 s, con sus 5 mutaciones (shardOffByOne, onlyIgnored, noExit2, uiKeepsZbuf, subsetMarkerOff) fallando donde deben. El test saca sus expectativas del listado de directorios, no de verify.sh, y cada mutación cambia de verdad el script (lanza error si no).
- Listas por defecto con `--list`: node 41 (los 40 de main + el test nuevo), ui 38 (iguales a main sin test_ramp_ui y test_asc_ui), zbuf 3 especificaciones, regress "whole part".
- `.claude/agents/verifier.md`: la frase añadida refuerza la regla ("un SUBSET se informa como subconjunto, nunca como pasada completa"); no relaja nada. Aceptable.

## NO VERIFICADO por mí (cifras de CC)
- Corrida real `verify.sh ui --only test_pick_ui.js`: 26 PASS, 2 FAIL, 199 s; parte node entera, 41 scripts PASS, 769 s (lentos: test_diocorr.js 400 s, test_pocket.js 84 s, test_chainkey.js 53 s, test_roomtypes.js 37 s, test_walls_c.js 36 s).
- El informe del `verifier`.

## Nota opcional (no bloquea)
- Dos shards en paralelo sin `--out` distinto comparten el directorio por defecto (`/tmp/evo-verify/<fecha>`) y se pisan los logs y los `.result`. Está documentado que hay que dar `--out` distinto; una línea (sufijo `-shard<i>of<n>` en el directorio por defecto cuando hay --shard y no hay --out) lo evitaría. Para el próximo toque a verify.sh.

## Datos de la máquina de CC (informe de CC)
- `nproc` 4 (la mía, 2). Pasada de #59: node 673 s, ui 7705 s, regress 1033 s, zbuf 102 s.
- La pasada que murió en silencio: CC no sabe por qué (lanzada con `setsid nohup`; el log se detuvo en 29 de ~39 scripts; coincidió con detener el monitor). Mi hipótesis del `nohup` queda sin demostrar.
- Con `nproc` 4, `ui` en 2 shards paralelos es viable; `test_diocorr.js` (400 s en node) domina esa parte.

## Recomendación
- Mergear #60 (lo hace el usuario). Luego pegar el STEP 0 de S4 (`claude/stage_m3_s4_prompt.md`).

Siguiente nota: v130.
