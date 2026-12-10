<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v135.md | created_at: 2026-11-06T01:38:02.409977Z -->

# v135 — Revisión del ajuste de #63 (787ce46) y veredicto de merge (2026-11-05)

Base: origin/main 0b875bc. PR #63 head 787ce46 (3 commits). Merge limpio con main (sin cambios en main desde la revisión anterior).

## Veredicto
Mergear #63. El ajuste pedido en v134 está hecho y coincide con mis mediciones.

## VERIFICADO [R] (copia propia de 787ce46)
- El commit `787ce46` toca 8 archivos: `CLAUDE.md`, `dist/viewer.html`, `docs/controls.md`, README del stage, `src/controls.js`, `src/modes.js`, `src/volumes.js` (solo comentarios y texto de ayuda: lo leí línea por línea) y `tools/ui/test_stage_volumes_ui.js`. Sin lógica nueva en `src/`.
- Reconstrucción con `python3 tools/build.py`: `dist/viewer.html`, `index.html`, `docs/controls.md`, `docs/modes.md` y `data/packs.js` salen idénticos a lo commiteado.
- node: `test_volumes` 18/18, `test_fields` 72/72, `test_dist_modules` 8/8, `test_modes` (6 modos), `test_controls` (108 entradas).
- UI: `test_stage_volumes_ui` 33/33 (3 min 42 s en mi equipo de 2 núcleos).
- Oclusión (criterio nuevo: píxeles de una tile caminable que pasan a una tile elevada por un volumen; umbral 25 %; 21 posiciones): borde off 7460 tiles, peor 16.9 % (tile (34,133), héroe (24.5,133.5), volumen índice 3 = el 4.º), 21 >2 %, 11 >5 %, 0 >25 %; isla 7338, 16 / 9 / 0; quebrada 7467, 8 / 6 / 0. Mi sonda independiente dio el mismo peor caso (16.9 %, misma tile).
- Otras cámaras (medido, no exigido, 11 posiciones): yaw 0: 419 tiles >25 % (peor 100 %); yaw 90: 27 (93.4 %); yaw 270: 45 (99.4 %).
- Mutación `hideWalkable`: sigue fallando (100 %, 184 tiles >25 %).
- Sin frases obsoletas: el único «never hides» que queda en el repo es el del backdrop de Floors.
- (c) `fitSc` [R, sonda propia]: base 8.9867 / zoom 5.9744 (producto 53.69, nivel más alto 16.88); volúmenes 8.9768 / 5.981 (más alto 18); isla = base; objetos = base; quebrada 8.966 / 5.9882 (nivel más bajo −2.32); quebrada + volúmenes 8.9557 / 5.9951. El producto es 53.69 en todos los casos. Coincide con lo informado por CC.

## NO VERIFICADO
- La pasada completa de #63 (regress / zbuf / ui completo) sigue siendo la que reportó CC antes del ajuste; el ajuste solo toca un test, comentarios y docs.

## Orden
1. Usuario marca «Ready for review» y mergea #63.
2. Preparo S4c (landmark en transición) con decisiones para aprobar.
3. Luego S5, S6 (con el insumo de `fitSc`), S2b.

## Pulido abierto
`fitSc` dependiente de la extensión de S (S6: ajustar desde la huella o compensar el desplazamiento <1 px en los pares de píxeles); `winExit` con `S = null`; checkbox con manifest `objects:'on'`; trazo del héroe vs. objetos; `--shard` sin sufijo en `--out`; requisito bash >= 4.
