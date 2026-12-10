<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v132.md | created_at: 2026-11-05T21:01:10.312915Z -->

# v132 — Revisión del arreglo de dist en #61 (aeeaa5f) + GO verify-shard-balance (2026-11-05)

## Veredicto
Arreglo correcto. Recomendación: mergear #61. Sin pendientes que bloqueen.

## VERIFICADO [R] (copia propia de aeeaa5f, desde `git archive`)
- El commit toca 3 archivos: `tools/build.py` (+6/−2), `tools/test_dist_modules.js` (nuevo), `dist/viewer.html` (+122/−0). `index.html`, `docs/` y `data/` sin cambios respecto de bab2999.
- `MODULES` es una sola lista; `index.html` sale de `MODULES+['ui']`.
- `node tools/test_dist_modules.js` 8/8, incluidas 3 mutaciones (dropObjects, swapOrder, staleContent) que hacen fallar su comprobación.
- Reconstruí con `python3 tools/build.py`: `dist/viewer.html`, `index.html`, `docs/controls.md`, `docs/modes.md` y `data/packs.js` salen byte a byte idénticos a lo commiteado.
- Sonda por file:// en Chromium, `dac_stage` + borde isla + objetos ON: en `dist` y en `index.html` el resultado es el mismo: `E.border.apply` y `E.objects.draw` son funciones, `#msg` oculto, 5 de 9 dibujados, los píxeles cambian al activar objetos, sin errores de página.

## NO VERIFICADO
- No repetí la pasada completa (el diff del fix no toca render/shape/rooms).
- Si el usuario usa `dist/viewer.html`.
- Detalle menor: el encabezado de la prueba dice "(c) up to date with build.py" pero el chequeo permanente solo compara la lista MODULES con los scripts de index.html (y el contenido de los módulos en dist). Lo que no cubre es `app.html`/packs dentro de dist. Lo comprobé a mano con la reconstrucción. No requiere acción.

## Tiempos por shard (pasada #61, 4 procesos a la vez) [CC]
- 1/2: 5049 s (cull 1254, window_session 1191, modes 883, backdrop 608).
- 2/2: 2846 s (sliced 1119, chainkey_sliders 356).
- Reparto voraz por tiempo ≈ 3950 s por shard → ahorra ≈ 1100 s de reloj por pasada. [CC, estimado]
- Hoy `verify.sh` asigna por posición (`k mod n`).

## GO propuesto: verify-shard-balance (PR pequeño desde origin/main, no depende de #61)
Ver la respuesta en la conversación. Resumen: archivo `tools/verify_weights.txt` (`nombre<TAB>segundos`), `--shard i/n` pasa a voraz por peso (LPT, empate por nombre y por índice de shard), sin archivo de pesos = reparto actual exacto, `--list` muestra suma estimada por shard, pruebas en `test_verify_select.js` (partición exacta, equivalencia sin pesos, desequilibrio ≤10% con los pesos de #61, mutación).

## Orden
1. Usuario mergea #61 (CC queda libre).
2. Mientras tanto CC hace verify-shard-balance (no toca src/).
3. Con #61 en main: GO de S4b (volúmenes solo en tiles no caminables/exteriores, ≥2 tiles de transiciones). Luego S4c, S5, S6, S2b.

## Menores aún abiertos
Checkbox de objetos con manifest `objects:'on'`; trazo del héroe constante (1.6) vs. trazo de objetos escalado; `--shard` sin sufijo por defecto en `--out`.
