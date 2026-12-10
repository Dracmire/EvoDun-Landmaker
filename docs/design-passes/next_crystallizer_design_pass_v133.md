<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v133.md | created_at: 2026-11-05T22:05:34.395213Z -->

# v133 — Revisión de #62 (verify-shard-balance) + propuesta y GO de S4b (2026-11-05)

Base: origin/main 8c10e66 (#61 mergeado por el usuario).

## #62: veredicto
Recomendación: mergear. Sin hallazgos que bloqueen.

## VERIFICADO [R] (copia propia de la rama pr62, e25e415)
- Diff: `CLAUDE.md` (1 línea), `tools/verify.sh`, `tools/test_verify_select.js`, `tools/verify_weights.txt` (nuevo). Nada en `src/`, `dist/`, `data/`.
- Sin `--shard`: `--list` (completo, `ui`, `node`, `--only *stage*`, `regress`) idéntico al de main.
- Con `VERIFY_WEIGHTS=/nonexistent`: el reparto por `--shard` coincide con el posicional de main en las 18 combinaciones (n = 2, 3, 4; ui y node).
- Con pesos: partición exacta (39 scripts ui, 43 node; sin repetidos) para n = 2, 3, 4. Sumas estimadas: ui n=2 3946 / 3949 s; n=3 2630 / 2636 / 2629 s; n=4 ≈1975 s cada uno. Node n=3: `test_diocorr.js` (378 s) solo en un shard; es el tope inevitable.
- `verify_weights.txt`: 81 líneas de datos, sin duplicados, todos los nombres existen.
- `node tools/test_verify_select.js` 22/22 (67 s), con mutaciones `tieHighestShard` e `ignoreWeights`.
- Los dos puntos que marca el verifier: (1) checks posicionales (b)/(b2) corren con `VERIFY_WEIGHTS` inexistente, mismas expectativas: aceptable; (2) se perdió la mutación `shardOffByOne`: aceptable, un índice mal puesto rompería la partición exacta (a).

## NO VERIFICADO / riesgos
- Beneficio en tiempo de pared: se verá en la próxima pasada completa.
- Los pesos son tiempos con 4 procesos a la vez de una pasada con reparto posicional; el desequilibrio real puede diferir (p. ej. `test_window_session_ui` pasa de ~420 s solo a 1191 s). Refrescar `verify_weights.txt` con la primera pasada balanceada.
- `verify.sh` pasa a usar `declare -A` (bash >= 4); main no lo usaba. En macOS con bash 3.2 de sistema fallaría el script entero, no solo `--shard`. CC corre en Linux (bash 5.2). Solo conviene dejar escrito el requisito.

## S4b: decisiones propuestas [R] (el usuario aprueba o cambia)
1. Geometría real vía niveles (mecanismo de border.js), no dibujo 2D.
2. Visual only; solo tiles S.block=1, no void, no agua.
3. Altura en H desde el suelo caminable más cercano; rejilla relativa 0.25 H; independiente de tilesPerH.
4. Invariante: un volumen nunca oculta una tile caminable visible sin él (estimación mía: sombra ≈ 2.1 × h tiles detrás).
5. Margen de 2 tiles a transiciones.
6. Lista declarada `volumes {x, y, w, d, hH}` en dac_stage.
7. Interruptor `volumes` propio, reconstruye S (como el borde), orden shape → border → volumes.
GO en `claude/stage_m3_s4b_go.md`.

## Orden
1. Usuario mergea #62 (puede ser antes o después de lanzar S4b).
2. Usuario aprueba/cambia 1–7 de S4b → pegar GO a CC.
3. Luego S4c (landmark en transición), S5, S6, S2b.

## Menores abiertos
Checkbox de objetos con manifest `objects:'on'`; trazo del héroe constante vs. objetos escalado; `--shard` sin sufijo en `--out`; requisito bash >= 4.
