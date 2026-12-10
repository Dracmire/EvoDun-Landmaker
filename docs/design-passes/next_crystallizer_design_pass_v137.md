<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v137.md | created_at: 2026-11-06T05:14:19.684531Z -->

# v137 — revisión de #64 (S4c, landmark en transición) (2026-11-06)

Base: origin/main 02d3154; PR #64 cabeza 09ed943 (1 commit, merge limpio). Revisado en copias de trabajo propias (`git archive`), sin tocar el repo.

## VERIFICADO por mí
- Node: `test_landmark` 15/15, `test_fields` 72/72, `test_dist_modules` 8/8, `test_modes` (6 modos), `test_controls` (108 entradas), `test_objects` 8/8.
- UI: `test_stage_landmark_ui` 23/23 (incluye 5 mutaciones que fallan donde deben y la tabla), `test_stage_objects_ui` 31/31 (con el cambio 9→10).
- `python3 tools/build.py` reproduce byte a byte `dist/viewer.html`, `index.html` y `docs/`.
- Objetos APAGADOS = píxeles idénticos a main: 49 de 49 estados (3 bordes off/island/quebrada × volúmenes apagado/encendido × 7 posiciones del héroe, más modo 1, `x4_stage`, `diorama31_stage` y la vuelta a apagado). Con objetos encendidos solo cambian las 4 posiciones junto al landmark (esperado); `start`, `far` y `r5w` son idénticas (el landmark no se dibuja allí).
- Fórmula: en los 4 tiles documentados (42.5,126.5), (47.5,126.5), (50.5,129.5), (51.5,134.5) con tilesPerH 2 / 2.5 / 3 el alto del landmark en H coincide con `landmarkH(d)` (d = tiles / tilesPerH); los números de CC (123 / 164 / 242 / 298 px; cima y 108 / 98 / 57 / 43; margen 0.141 / 0.128 / 0.074 / 0.056) se reproducen en el rayo exacto.
- Mover el héroe y encender/apagar no reconstruyen S ni S.cache (test (5), con la mutación `rebuildOnMove`).
- «Next room» ×5 deja al héroe en (45.5, 132.5), índice de sala 5 (el README dice la verdad).
- Piezas de detalle: giran bien con el yaw (la de «frente» siempre más cerca, las laterales a igual profundidad) en yaw 180 / 0 / 90 / 270.

## HALLAZGOS [R]
1. **Obligatorio — el letrero (pieza `banner` 0.6 H) del detalle de base queda con la base oculta y se dibuja igual.** En `dac_stage` el landmark está en el borde de la terraza alta (nivel 9.76); los tiles (54,135) y (55,134) están 0.88 más bajos, y el tile (55,132) (nivel 9.76) está 2 tiles más cerca de la cámara. Con el detector `ownGround` de S4a la base del letrero NO está en su tile en la imagen en **40 de 40** posiciones del héroe (sala 5, d < 4.2 H) donde el detalle es visible (alfa > 0.05); los 2 faroles sí (0 de 40 fallan). Las piezas solo heredan la visibilidad del landmark, no tienen la suya, así que el letrero se pinta por encima del terreno (en `s4c_base_detail_3H.png` su bandera tapa la etiqueta «landmark»). Es la regla de S4a («una base que no está en su tile en la imagen no se dibuja») no aplicada a las piezas.
2. Recomendado (mismo commit): offsets del detalle en H, no en tiles. El torre mide 1.2 H de ancho = 2.4 tiles (tilesPerH 2) / 3.6 tiles (tilesPerH 3); los faroles a ±1 tile quedan DENTRO de la silueta (en la captura se ven delante del cuerpo, no flanqueándolo) y al subir tilesPerH quedan más adentro. En H (±0.5 H) el píxel a tilesPerH 2 no cambia.
3. Menor: a d = 4 H el alfa es 2.4e-30 (error de punto flotante) y aun así se arman y pintan las 3 piezas; un umbral (alfa < 0.004 → 0) lo evita.
4. Menor: en `RULES` del test de S4a, `kind !== 'landmark'` es correcto (ningún umbral relajado; solo cambian los contadores 9→10); mejor aún: para el landmark validar con `E.checkLandmark(q)` en vez de saltarse la comprobación. `hH: 3` sería un campo falso (el alto sale de los parámetros).
5. Documentación: la afirmación «la cima queda dentro del cuadro a toda distancia» vale para el rayo de la tabla. En tiles reales de la sala 5 (muestreé 1 de cada 3, 54 tiles, 38 con base visible, tilesPerH 2): ninguna cima fuera del cuadro, margen mínimo 0.051 (héroe (50.5,130.5), d 3.54 H, cima en y 39 de 767). Con tilesPerH 3 en el tile (50.5,129.5) el margen es 0.039. Los márgenes 0.074 / 0.056 de la tabla no son el mínimo.
6. Nota para S6 (no bloquea): márgenes por debajo de la hipótesis de v80 (0.08–0.11); la cima sigue dentro. Candidatos a calibrar: hNear 3 → ~2.6 o heroFrac.

## NO VERIFICADO
- La pasada completa (`ui` ×2 shards, `regress`, `node`, `zbuf`) y los 8 FAIL de base: confío en el informe de CC; yo corrí solo lo afectado.
- La afirmación de que el eje x≈45 no sirve y de que solo 6 de 40 tiles candidatos ven la base a 8 H: no repetí el barrido.
- Solo vi 1 de las 6 capturas (`s4c_base_detail_3H.png`); las otras las verifiqué por cifras.
- Que a tilesPerH 2.5/3 los faroles queden dentro de la silueta es aritmético, no renderizado.

## Veredicto
No mergear todavía: 1 ajuste obligatorio (hallazgo 1) y 4 menores en el mismo commit. Reejecutar solo lo que toca el diff (`test_landmark`, `test_stage_landmark_ui`, `test_stage_objects_ui`, `test_dist_modules`, rebuild de dist/docs).

## Mensaje a CC
(ver la respuesta al usuario; el texto va pegado allí y se aplica sobre la rama del PR #64)

## Siguiente
Tras el ajuste y el merge de #64: S5 (el tratamiento JSON hace efectivas las claves `viewer.stage.*`), S6 (calibración con pares: hFar/hNear/dFar/dNear, tabla DETAIL, TERRACE_H/tilesPerH/border TH; cuidado con el desplazamiento subpíxel de `fitSc`), S2b.

## Pulido abierto (sin cambios desde v136)
`fitSc` dependiente de la extensión de S (S6); `winExit` con `S = null`; checkbox con manifest `objects:'on'`; trazo del héroe vs. objetos; `--shard` sin sufijo en `--out`; bash ≥ 4; refrescar pesos de verify; lectura de `d` en la línea de info; prueba de visibilidad propia de las piezas de base (ahora = hallazgo 1).
