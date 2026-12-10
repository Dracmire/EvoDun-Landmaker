<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v169.md | created_at: 2026-11-08T17:38:39.440231Z -->

# Design pass v169 — Parada de CC en la rejilla de M3b: yo estaba equivocado, decisión A (2026-11-08, ~15:05)

Etiquetas: [U] usuario · [R] revisor (yo) · [Ref] material de referencia · [Repo] código/docs en el repo · [CC] informe de CC.

## 1. Qué pasó
- [CC] empezó M3b (rama local `stage-m3b` desde main 276d8f6, sin commits) y PARÓ antes del commit 1, como pedí: su segunda señal no confirmaba mi rejilla (8, 14). Ofreció A: (0, 0) del recorte, 24 × 22 sin tiras, o B: (8, 14) ignorando la señal.

## 2. Qué verifiqué
VERIFICADO por mí [Ref, `aurheas_fountain.png`, recorte x 8–391, y 8–359]:
- Cambios de color por columna y fila plegados módulo 16: sin pico claro (razón máx / media 1,09 en ambos ejes). No sirve como señal.
- Bloques de 16 × 16 DISTINTOS en cada uno de los 256 desfases (solo tiles enteros): (0, 0) → 85 distintos entre 528 tiles (fracción 0,161), el bloque más común (el pasto) aparece 150 veces, 491 tiles tienen un gemelo idéntico. El segundo mejor desfase (0, 1) tiene 0,286; la mediana de los 256 es 0,478 (razón mejor / mediana 0,34). Mi (8, 14): 221 distintos entre 483 (0,458), 328 con gemelo, cerca de la mediana.
- Con bloques de 8 × 8 también gana (0, 0) (177 distintos entre 2112).
- Conclusión: es un mapa de tiles de 16 px de 24 × 22 exactos con el origen del recorte como rejilla; las flores y los troncos de CC coinciden. Mi medida de «tiles mezclados» de agua estaba equivocada: el contorno del lago está dibujado con piezas de sub-tile y arrastraba el mínimo. CC tenía razón.

NO VERIFICADO: las cifras de flores (29 sprites, x ≡ 2) y troncos (26; x0 ≡ 7 en 17; base y ≡ 14 en 22) de CC.

## 3. Decisión [R]
- A: rejilla (0, 0) del recorte, 24 × 22 tiles, sin tiras. El script de M3b APRENDE la rejilla por repetición de bloques (`assert`: fracción de distintos < 0,5 × la mediana y el segundo mejor ≥ 1,5 × el mejor); flores y troncos como comprobación informativa. Agua: tile con ≥ 40 % de azul (umbral escrito). Lo demás del pedido no cambia (parada tras el commit 2 para medir `planes` con agua).
- M6: la repetición de bloques es una forma genérica de aprender la rejilla de un mapa viejo cualquiera; entra en la semilla.
- Proceso: mi regla «segunda señal obligatoria antes de construir» funcionó; sin la parada de CC el commit 1 habría usado una rejilla mala.

## 4. Abierto
- [U]: pegar a CC la respuesta corta (rejilla A) y seguir; el pedido `stage_m3_m3b_go.md` del Project ya lleva la corrección.
- Igual que en v168 (parada tras el commit 2, regla del agua en `planes`, M4, M2d, cierre de M2, repo público → privado, deuda M6).
