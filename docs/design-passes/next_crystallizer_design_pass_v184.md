<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v184.md | created_at: 2026-11-09T18:11:43.672418Z -->

# Design pass v184 — cierre de #82 «ALTURA»: exención de `exag` y explicación de `route3` (2026-11-09, ~15:40)

Etiquetas: [U] usuario · [R] revisor (yo) · [Repo] código/docs en el repo · [CC] informe de CC.

## 1. Qué pasó
- [U] aprobó la exención con nombre de `exag` (v183 §4) y CC corrió `stage_m3_m4c_heights_c2_go.md`.
- [CC] commit `1d13b05` (solo `tools/ui/test_modes_ui.js`, +13 −1): `EXEMPT.exag` + `EXEMPT_WHY`; `test_modes_ui` 270 PASS, 872 s; `test_stage_heights_ui` 12 PASS, 17 s. PR #82 pasó de borrador a «ready for review» (REST: `draft: false`, `mergeable_state: clean`, cabeza `1d13b05`, 48 ficheros, +469 −128). No mergeado.

## 2. Verificado por mí [R]
| Afirmación de CC | Resultado | Cómo |
|---|---|---|
| El commit solo toca el test | CONFIRMADO | `git diff d10fa4b 1d13b05 --stat`: 1 fichero, 13 inserciones, 1 borrado; `src/` intacto |
| La exención es una prueba, no un salto | CONFIRMADO | lee el diff: enciende `#t-stagePlanes`, mueve `#s-exag` 1,00 → 1,50, compara el canvas y restaura interruptor y slider; devuelve `true` solo si cambió. El `ok` usa `EXEMPT_WHY[id]` |
| La lista de expectativas de B y la explicación están en la descripción del PR | CONFIRMADO | cuerpo del PR por REST |
| `test_modes_ui` 270 PASS (872 s) | NO RE-EJECUTADO | cifra de CC; el cambio es de test, no de `src/` |
| Explicación de `route3`: «15 aristas en A y 0 en B′» | CIFRAS CONFIRMADAS, EXPLICACIÓN INCOMPLETA | ver §3 |

## 3. La explicación de `route3` [R]
Sonda propia sobre archivos de `main` y del PR (la ventana [valle, talud E, meseta N]; pares de tiles vecinos talud E ↔ meseta N dentro de la huella; BFS por el grafo de caminar desde el tile (46, 28)):
- Pares vecinos talud E ↔ meseta N: A 15 (todos a 0 H); **B de antes 15 (10 a 0,44 H, 4 a 0,88 H, 1 a 0)**; B′ **0**. CC comparó A con B′ y no dijo que la B de antes también los tenía.
- Mecanismo: en la B de antes la frontera talud / meseta N tenía tiles de niveles intermedios (pasos de sub-terraza) y la huella los conservaba. En B′ el salto es de una terraza entera sin nivel intermedio y la huella descarta los tiles de la frontera (`drops` de las zonas 4 y 6 cambian en `EXP`). El «saltos de 2 H sin rampa» de CC es una descripción correcta del resultado, no de la causa.
- Alcance: la ventana de seis zonas desde (46, 28) alcanza las mismas zonas en B de antes y en B′ (valle, meseta N, talud principal, talud E: 668 / 372 → 377 / 380 → 379 / 104 → 102 tiles); la meseta N sigue alcanzable por el talud principal. Lo que se pierde es solo la unión DIRECTA talud E → meseta N: en la ventana `route3` la meseta N queda como isla. La ventana de la toma dorada ([valle, talud E], con meta) no depende de ella.
- Lección para M6 (relieve automático): dos zonas con una terraza completa de diferencia y sin nivel intermedio no se tocan en la huella; las transiciones climbables hay que garantizarlas, no esperarlas de la cuantización.

## 4. Estado y siguiente
- #82 LISTO PARA MERGEAR por [U]. Nada bloquea; la imprecisión de §3 es de la descripción, no del código.
- PR «CAPAS» (toma dorada: capas puestas a mano como DATO en 2 tomas, script de toma emparejada) sale de `main` tras el merge; prompt pendiente.

► A022 · R1.1 · #82 listo para mergear (exención de `exag` verificada por lectura; `src/` intacto); `route3` en B′ pierde la unión directa talud E → meseta N porque la frontera ya no tiene niveles intermedios (la B de antes: 15 pares a 0,44 / 0,88 H; B′: 0), sin efecto en la ventana de la toma dorada.
