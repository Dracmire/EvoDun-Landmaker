<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v128.md | created_at: 2026-11-05T15:00:02.015479Z -->

# next_crystallizer_design_pass_v128 — modificación de verify.sh antes de S4 (5-nov-2026)

[U] 11:58: "sí, antes del prompt dame una modificación para verify" (respuesta a mi oferta de un PR de herramientas, v127).

## Decisión
- Orden: mergear #59 → GO verify-timing (`claude/verify_timing_go.md`) → STEP 0 de S4 (`claude/stage_m3_s4_prompt.md`, solo lectura; se puede pegar en cuanto CC abra el PR de verify-timing).

## Alcance del PR de verify-timing [R]
- Solo tools/ y docs de uso. Segundos por script (node, ui, zbuf; bloques de regress), `--only`, `--shard i/n`, `--list`, 5 más lentos en el resumen. Sin flags, comportamiento de hoy más los segundos.
- Marca SUBSET en las cifras cuando hay --only o --shard, para que un subconjunto no se lea como pasada completa.
- Prueba rápida sin Chromium: `tools/test_verify_select.js` con `verify.sh --list`.
- Verificación de ese PR: sin regress ni zbuf (el diff no toca src/); node entera una vez; un `verifier`.

## Base leída por mí (VERIFICADO)
- `tools/verify.sh` en origin/main: 166 líneas; `part_node`/`part_ui`/`part_zbuf` en bucles de `node` sin tiempo por script; `part_regress` con una secuencia de renders y `cmp_pass`; resumen en Python que lee `<parte>.result` y `<parte>.time` y marca FAIL si alguna parte falla.
- NO verificado: quién más lee las cabeceras `== <file> (exit N, ...)` de los logs (se lo pido a CC con grep).

## Pedido a CC en el mismo GO
- `nproc` de su máquina, `.time` por parte de la última pasada y evidencia (o "no sé") de por qué murió la pasada anterior de #59.

Siguiente nota: v129.
