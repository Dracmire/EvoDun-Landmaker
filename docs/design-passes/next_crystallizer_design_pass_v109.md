<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v109.md | created_at: 2026-11-03T19:45:38.144972Z -->

# v109 — Fix de test de S1b revisado; bloqueo del push de S2a (3-nov, 16:44)

## Estado según CC [CC], no reproducido por mí salvo lo marcado
- S1b: commit solo-test `276a94b` en `origin/stage-s1b` (sobre 532c195). `test_modes_ui.js`: 264 PASS, 0 FAIL. `node` (38 scripts) pasa en los dos worktrees. En curso: `regress` de S1b y `ui` de S2a. Después: `verifier` y PR de S1b.
- S2a: rebasada en local sobre 276a94b (`git diff 421fd7f HEAD` solo toca el mismo fichero de test). Sin subir: exige `--force-with-lease` y el sistema lo denegó como destructivo.
- S3 a–d: sin empezar (por orden, después de los dos PR). El script de rotación de ventanas (3a) ya está escrito.

## VERIFICADO por mí (leí el diff de `origin/stage-s1b`)
`git diff 532c195 origin/stage-s1b --stat`: solo `tools/ui/test_modes_ui.js`, 4+/4−. Cumple las condiciones de v103:
1. Misma expectativa; `before` no predeterminado (tinte y bordes encendidos, contorno = isoOut / OFF en diorama y caso límite), capturado justo antes de `setInputFiles` (4 iteraciones y caso límite).
2. `setDisp` escribe `O[k] = want[k]` y `el.checked = want[k]` (el checkbox está deshabilitado en el modo 1).
3. El `setMode('terrain')` y el clic en `images` van antes de fijar el estado, en las 4 iteraciones y en el caso límite.
4. Commit único y solo de test.
NO VERIFICADO: que pase (264/0 es de CC).

## VERIFICADO: estado de las ramas en origin
- `stage-s2a` sigue en 421fd7f, base 532c195 (la versión revisada en v102). `stage-s1b` = 276a94b.

## Opciones para subir S2a [R]
- A. `git push --force-with-lease=stage-s2a:421fd7f origin stage-s2a`: rama limpia, pero reescribe los hashes revisados en v102 (7b5739b, 421fd7f) y el sistema lo denegó; requiere autorización explícita del usuario.
- B (recomendada). Subir la rama rebasada con nombre nuevo (`stage-s2a-r1`), push normal, y abrir de ahí el PR apilado (base `stage-s1b`). `stage-s2a` queda como estaba (421fd7f, la revisada); sin operación destructiva ni permiso especial. Coste: una rama obsoleta que el usuario puede borrar después.
- C (descartada). No rebasar y abrir el PR con base `stage-s1b`: GitHub mostraría solo los 2 commits de S2a, pero el árbol verificado no sería el de la cabeza del PR.

## Decisión pendiente [U]
A o B. Orden sin cambios: PR S1b → PR S2a → bordes → S3.
