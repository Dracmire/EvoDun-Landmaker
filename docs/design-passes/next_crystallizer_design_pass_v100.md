<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v100.md | created_at: 2026-11-03T05:02:02.025471Z -->

# v100 — Revisión del paso 0 de S2a (informe de CC)

Origen: [U] usuario, [R] yo, [Repo] código, [CC] medido por CC. Prompt resultante: `claude/stage_m3_s2a_go.md`.

## VERIFICADO por mí [Repo]
- `origin/stage-s1b` (532c195) existe y NO está en `main` (7baecb2). No pude ver los PR: mi sesión no tiene acceso a la API de GitHub. Doy por buena la afirmación de CC de que no abrió el PR. Mi error: en v97 y en mi respuesta di por hecho que el PR de S1b existiría tras el verify; no lo había comprobado.
- `tools/ui/test_stage_ui.js:19,51`: T1 compara el hash de `levelH` (`Math.round(v × 1e6)`) de `dac_stage` con el de `real_chain5` neutral. Con terH 4 `levelH` escala ×4 y T1 falla: hay que pasarlo a invarianza de escala (levelH / terH).
- `P` por defecto: `terH 1, subs 3, subH 0.22, climb 2, stairStyle 1 (rampa), rampDepth 2`.

## [CC] medido, no re-verificado por mí
- Con terH ∈ {1, 2, 4, 6}: roomMap (mapa completo y ventana), nowalk (659 tiles, 22.64 %), regiones, escaleras y cobertura idénticos; solo escalan las alturas (relieve de la ventana 1.22 / 2.44 / 4.88 / 7.32 H). Frame mediana 40–43 ms.
- Cambio de tilesPerH con la casilla activada = `invalidate(true)`, ≈ 0.92–1.02 s headless (×2.4–4.6 en la máquina del usuario, según S1).
- Fugas nuevas: 7 banderas de `O` sin restaurar (nowalk, gateMarks, rampLines, veil, border, markers, edgeWarn) y `P.terH` / `P.subH` sin restaurar en ningún ejemplo.
- Escaleras (para S3): rampa (`stairStyle` 1) con profundidad fija `rampDepth` y sin peldaños, líneas transversales `round(|salto|/0.3)` entre 2 y 10; peldaños (`stairStyle` 0) con `tread × subH` y tope 6, dependen de `subH`. Con `E.subHeight` y climb 2 el tope es 0.222·terH: 0.3 no se alcanza sin subir `subs + climb − 0.5`.

## Mis puntos
- **Restauración: B para todo** (CC recomendó A para O y B para terH/subH). A reiniciaría en modo 2 los toggles manuales de 7 banderas; el usuario pidió que el modo 3 no afecte a los otros. B es un solo mecanismo. Riesgos: no volver a guardar al pulsar `dac_stage` dentro de la sesión; cubrir todas las salidas (ejemplo, selector de modo, manifiesto).
- **Sin control "Terraza en H"** [U: solo la escala del héroe]; la constante `TERRAZA_H = 2` queda en `E.stage`; calibración manual con la casilla desactivada.
- **T1 de S1 se rompe** con terH 4 (ver arriba).
- **Rampas a terH 4:** pendiente 2:1 frente a 0.5:1 hoy (aritmética desde los valores por defecto, NO vista en imagen). Las sub-terrazas pasan de 0.11 H a 0.44 H. Pedir capturas antes de decidir si `rampDepth` se deriva en S2a o en S3.
- Relieve de la ventana a TERRAZA_H = 2 H: 4.88 H ≈ 69 % del alto del panel (7.1 H a heroFrac 0.14) [R, cálculo].

## Decisiones respondidas a CC
1. S1b: verify + PR primero; S2a apilada en `stage-s2a` sobre `stage-s1b`, rebase tras el merge.
2. B para todo. 3. Sin control. 4. Sí: sliders con los valores derivados; reactivar pisa lo manual.
