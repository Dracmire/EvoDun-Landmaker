<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v163.md | created_at: 2026-11-08T06:44:05.750121Z -->

# Design pass v163 — Revisión del PR #75 (M3c entregado) y siguiente paso (2026-11-08, ~04:00)

Etiquetas: [U] usuario · [R] revisor (yo) · [Ref] material de referencia · [Repo] código/docs en el PR · [CC] informe de CC.

## 1. Qué pasó
- [U] 03:41 pegó el informe de CC de M3c: PR #75 en borrador sobre main 268c732 (el #74 ya estaba mergeado), dos commits (c630688 datos, 862effd regla). Cinco dudas.

## 2. Qué verifiqué
VERIFICADO por mí [Repo, `pr/75` 862effd, árbol extraído sin tocar el repo]:
- Diff: `src/stage.js` +13 (`poiGoal`, `POI_MIN`), `orient.js` +2, `props.js` +2; `ui.js`, `modes.js`, `shape.js` y `fields.js` intactos. `data/packs.js` y `dist/viewer.html` regenerados.
- `poiGoal` (stage.js): devuelve null sin `S.fields.poi`; entre los tiles caminables de la huella de la zona con `poi >= 0,5` elige el de mayor valor (empate: el más cercano al centroide de los empatados). `orient.js`: solo `k === rooms.length - 1` y sin `T.noPoi`; eje entrada (o parte baja) → meta. `props.js`: solo `!both && o.last`, con la comprobación de que el camino desde el inicio llega; si no llega, cae a la regla de hoy.
- Tests de nodo corridos por mí: `test_orient` 19, `test_props` 17, `test_forest_roles` 25, `test_stage_zones` 9, `test_fields` 72: PASS.
- Hashes de canvas (`tools/ui/m2_hashes.js` con `EVO_ROOT`, main 268c732 contra el árbol del PR): 22 claves, 0 diferencias.
- Capturas antes/después (comparación píxel a píxel): idénticas en las ventanas de control, [valle], [meseta N] y [valle, talud este, meseta N]; también en [valle, talud este] con el héroe en el valle. Cambian solo [talud este] y [valle, talud este] con el héroe en la última zona (la zona 6): la cámara pasa de giro 0 a 90 y el landmark va a (38, 24).

NO VERIFICADO: las cifras de la tabla (3) de CC al detalle (metas y ejes de cada ventana), las mediciones del punto (7) (0 de 9 salas de DAC y 1 de 22 zonas de Forest en la rama degenerada), los segundos de pared (≈ 5 min en total según CC).

## 3. Decisiones [R]
1. Zona 6 de B al 21,2 % en [1, 6], [6] y [1, 6, 4]: INFO, no parada (variante amplificada; la A queda en 7,4 %; no se afina nada).
2. Tile de meta = esquina por índice: aceptado. Solo la última zona usa POI; el POI de una zona intermedia queda para cuando M3b lo pida.
3. Commit 3 en el mismo PR: signo canónico del eje degenerado (|axis[1]| < 0,2 → x ≥ 0; si no, y ≥ 0), con gancho `noCanon`. Solo cambia el valle A de Forest (giro 90 → 270, el que tenía antes del cambio de datos). Umbral 0,2 = hipótesis [R].
4. Frase de `CLAUDE.md` aceptada (+ una frase sobre el signo canónico).
5. Siguiente paso: Paso 0 de M2c (selector de zonas). Motivo: las ventanas nuevas solo se alcanzan por el gancho `stageSetWindow`; [U] no puede mirarlas en el visor.

## 4. Cambios en los documentos
`BRUJULA_modo3.md` (registro, revisión v163), `MVP_viewer_2dhd.md` (nota v163). Nuevo pedido: `stage_m3_poi_goal_c3_go.md` (commit 3 + Paso 0 de M2c).

## 5. Abierto
- [U]: merge del PR #75 cuando CC suba el commit 3; mirar las capturas antes/después; elegir A o B se pospone a M4.
- Aurhea ↔ `pond_peninsula` (M3b), quién anota los roles de Aurhea (la receta de Forest no sirve tal cual: no hay mapa de zonas del remake).
- Lo de siempre: alcance de M3, repo público o privado, sincronizar `MVP.md`/`BRUJULA.md` del repo (y la tabla de tiempos de `CLAUDE.md`: regress 940 s, modes_ui 741, window_session 854 con 4 en paralelo; M3c ≈ 5 min), pasada completa de cierre de M2 (faltan M2c y M2d), `stage-p2` al pulido.
