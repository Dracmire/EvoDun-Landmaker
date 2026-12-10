# Design passes (chronological log)

One file per design pass of the research on the crystallizers, copied from the docs
`claude/next_crystallizer_design_pass_vN.md` of the "EvoDun" Project on claude.ai, which was
at its size cap. They are a single chronological log (the numbers are the order in which the
passes were written) and most of them mix several crystallizers, so they are kept in ONE
folder instead of being split per crystallizer; the per-crystallizer decisions live in
`docs/crystallizers/`.

Notes:

- Each file starts with an HTML comment giving its original path and `created_at`; the rest is
  the text of the doc.
- v63-v66 are not here on purpose: those numbers belong to the `hd2d_*` docs of the Project,
  which are a different series and were not moved.
- The copies were transcribed by hand from the Project reads (checked by file size and by the
  number of docs per batch, not byte by byte), so treat a quote as a pointer to the original.
- Historical record: not code, not a source of truth for the current design (that is `CLAUDE.md`
  and `docs/crystallizers/`).

306 docs, v2 to v311.

| Pass | Created | Title |
|---|---|---|
| [v2](next_crystallizer_design_pass_v002.md) | 2026-10-29 | Siguiente cristalizador: pase de diseño v2 (2026-10-29) |
| [v3](next_crystallizer_design_pass_v003.md) | 2026-10-29 | Opción A: landmarks -> zonas -> grafo -> verticalidad. Pase de diseño v3 (2026-10-29) |
| [v4](next_crystallizer_design_pass_v004.md) | 2026-10-29 | Opción A: un "numeric world vertical". Pase de diseño v4 (2026-10-29) |
| [v5](next_crystallizer_design_pass_v005.md) | 2026-10-29 | HD-2D zona de interés: pase de diseño v5 (2026-10-29) |
| [v6](next_crystallizer_design_pass_v006.md) | 2026-10-29 | HD-2D zona de interés: pase v6, referentes side-scroller (2026-10-29) |
| [v7](next_crystallizer_design_pass_v007.md) | 2026-10-29 | HD-2D zona de interés: pase v7, mock B (perfil primero) y cámara baja tipo BEU (2026-10-29) |
| [v8](next_crystallizer_design_pass_v008.md) | 2026-10-29 | HD-2D zona de interés: pase v8, z(x,y) y dos mocks (2026-10-29) |
| [v9](next_crystallizer_design_pass_v009.md) | 2026-10-29 | HD-2D zona de interés: v9, los mocks anteriores no sirven (2026-10-29 04:02) |
| [v10](next_crystallizer_design_pass_v010.md) | 2026-10-29 | HD-2D zona de interés: v10, tres lecturas del campo x seis cámaras (2026-10-29 04:34) |
| [v11](next_crystallizer_design_pass_v011.md) | 2026-10-29 | HD-2D zona de interés: v11, dos mapas (2026-10-29 04:46) |
| [v12](next_crystallizer_design_pass_v012.md) | 2026-10-29 | HD-2D zona de interés: v12, mapa viejo desde el numeric world (2026-10-29 04:54) |
| [v13](next_crystallizer_design_pass_v013.md) | 2026-10-29 | HD-2D zona de interés: v13, HD-2D = piso plano + billboards; repos revisados (2026-10-29 05:07) |
| [v14](next_crystallizer_design_pass_v014.md) | 2026-10-29 | HD-2D zona de interés: v14, mock S (traductor) + retrospectiva (2026-10-29) |
| [v15](next_crystallizer_design_pass_v015.md) | 2026-10-29 | HD-2D zona de interés: v15, crítica del usuario al mock S (2026-10-29 05:56) |
| [v16](next_crystallizer_design_pass_v016.md) | 2026-10-29 | HD-2D zona de interés: v16, mock T: DAC desde arriba como mapa viejo -> secciones Z / X / Hub (2026-10-29) |
| [v17](next_crystallizer_design_pass_v017.md) | 2026-10-29 | HD-2D zona de interés: v17, feedback del mock T y Hub corregido (mock U) (2026-10-29 06:37) |
| [v18](next_crystallizer_design_pass_v018.md) | 2026-10-29 | Cristalizador HD-2D — pasada v18: hub estricto + Dioramas con pocket y tipo (mock V) |
| [v19](next_crystallizer_design_pass_v019.md) | 2026-10-29 | Cristalizador HD-2D — pasada v19: cadena completa (mock W) + revisión ácida |
| [v20](next_crystallizer_design_pass_v020.md) | 2026-10-29 | Cristalizador HD-2D — pasada v20: corrección de rumbo (el mapa viejo no es DAC) + cadena en direcciones |
| [v21](next_crystallizer_design_pass_v021.md) | 2026-10-29 | Cristalizador HD-2D — pasada v21: MAPA 0 → concepto → MAPA 1, primera cadena mínima (K0) |
| [v22](next_crystallizer_design_pass_v022.md) | 2026-10-29 | Cristalizador HD-2D — pasada v22: lección del "framing total" + cadena continua de 5 (mock Y) |
| [v23](next_crystallizer_design_pass_v023.md) | 2026-10-29 | Cristalizador HD-2D — pasada v23: reflexión (sin mocks). Por qué quedamos en tierra de nadie |
| [v24](next_crystallizer_design_pass_v024.md) | 2026-10-29 | Cristalizador HD-2D — pasada v24: corpus primero (mapas RPG 16-bit), DAC aparcado. Reflexión + plan |
| [v25](next_crystallizer_design_pass_v025.md) | 2026-10-29 | Design pass v25 — Fase 2: conversor MAPA 0 → 2D-HD (mocks desechables) |
| [v26](next_crystallizer_design_pass_v026.md) | 2026-10-29 | Design pass v26 — Descompresión del terreno (K): el espacio del personaje |
| [v27](next_crystallizer_design_pass_v027.md) | 2026-10-30 | Design pass v27 — Factor de expansión por tipo de sala + capa de altura (L5) |
| [v28](next_crystallizer_design_pass_v028.md) | 2026-10-30 | Design pass v28 — Registro de hallazgos + fórmula de expansión del usuario |
| [v29](next_crystallizer_design_pass_v029.md) | 2026-10-30 | Design pass v29 — Pitch del remake por punto de fuga (con FOV aportado por el usuario) |
| [v30](next_crystallizer_design_pass_v030.md) | 2026-10-30 | Design pass v30 — ¿Podemos reproducir 2D-HD? Reflexión y plan |
| [v31](next_crystallizer_design_pass_v031.md) | 2026-10-30 | Design pass v31 — Plan actualizado (aportes del usuario 30-oct 00:18) |
| [v32](next_crystallizer_design_pass_v032.md) | 2026-10-30 | Design pass v32 — Paso A: mapa RPG viejo (DQ III) vs nuestro DAC, puntos ciegos |
| [v33](next_crystallizer_design_pass_v033.md) | 2026-10-30 | Design pass v33 — tutorial HD-2D (transcript) + primeras capturas de referentes (30-oct 01:42) |
| [v34](next_crystallizer_design_pass_v034.md) | 2026-10-30 | Design pass v34 — la cámara es del cristalizador: revisión del banco existente (30-oct 01:55) |
| [v35](next_crystallizer_design_pass_v035.md) | 2026-10-30 | Design pass v35 — kit + ensamblador por ranuras (diseño en papel, 30-oct 03:01) |
| [v36](next_crystallizer_design_pass_v036.md) | 2026-10-30 | Design pass v36 — pipeline del usuario por temas y capas + evaluación (30-oct 03:56) |
| [v37](next_crystallizer_design_pass_v037.md) | 2026-10-30 | Design pass v37 — profundidad por islas en el eje de cámara + capturas de bosque y caverna (30-oct 04:10) |
| [v38](next_crystallizer_design_pass_v038.md) | 2026-10-30 | Design pass v38 — terreno visible por pantalla (Cam 6) y medidas en H de las 6 capturas bosque/caverna (30-oct 04:40) |
| [v39](next_crystallizer_design_pass_v039.md) | 2026-10-30 | Design pass v39 — 7 capturas de Octopath con cambios de profundidad (30-oct 04:22) |
| [v40](next_crystallizer_design_pass_v040.md) | 2026-10-30 | Design pass v40 — medidas de los 4 mapas Remix (lote 2) en tiles viejos (30-oct 04:30) |
| [v41](next_crystallizer_design_pass_v041.md) | 2026-10-30 | v41 — Primera prueba a ciegas: Aurheas (bosque) con Cam 6 |
| [v42](next_crystallizer_design_pass_v042.md) | 2026-10-30 | v42 — Aurheas v2: kit de bosque aplicado (orilla suave, península, agua, parches, arbustos) |
| [v43](next_crystallizer_design_pass_v043.md) | 2026-10-30 | v43 — Prueba a ciegas 2: Elven Village (bosque cerrado) |
| [v44](next_crystallizer_design_pass_v044.md) | 2026-10-30 | v44 — Aurheas v3: cierre de la prueba (sin reflejos ni efectos de agua) |
| [v45](next_crystallizer_design_pass_v045.md) | 2026-10-30 | v45 — Reflexión tras Aurheas: qué es la "descompresión" y qué se aprendió |
| [v46](next_crystallizer_design_pass_v046.md) | 2026-10-30 | v46 — Cadena de cuartos de bosque, pases 0–4 (primera prueba de punta a punta, escala de héroe) |
| [v47](next_crystallizer_design_pass_v047.md) | 2026-10-30 | v47 — Reflexión: recetas, cadena exitosa y por qué falla la altura |
| [v48](next_crystallizer_design_pass_v048.md) | 2026-10-30 | v48 — Test de mapas de altura sobre la cadena R2 (simple / idea del usuario / adhoc) + errata de unidades |
| [v49](next_crystallizer_design_pass_v049.md) | 2026-10-30 | v49 — Correcciones del usuario sobre la altura, Aurheas con altura real, y Forest en 3 pasos |
| [v50](next_crystallizer_design_pass_v050.md) | 2026-10-30 | v50 — Aurheas: altura hacia abajo + referencia Shrine of the Plains |
| [v51](next_crystallizer_design_pass_v051.md) | 2026-10-30 | v51 — Viabilidad: Octopath vs DQ3 HD-2D vs nuestro cristalizador |
| [v52](next_crystallizer_design_pass_v052.md) | 2026-10-30 | v52 — Dos adiciones del usuario + Forest con relieve de bordes (Shrine of the Plains) |
| [v53](next_crystallizer_design_pass_v053.md) | 2026-10-30 | v53 — Zooning del remake como segmentador del mapa viejo |
| [v54](next_crystallizer_design_pass_v054.md) | 2026-10-30 | v54 — Primera prueba de la receta sobre un MAPA 0 GENERADO (DAC del repo) |
| [v55](next_crystallizer_design_pass_v055.md) | 2026-10-30 | v55 — Reglas de borde: la original (Diorama y las otras del repo) probadas sobre la ventana generada y comparadas con... |
| [v56](next_crystallizer_design_pass_v056.md) | 2026-10-30 | Pase de diseño del cristalizador v56 — bordes con los tipos de Diorama (sin pocket) |
| [v57](next_crystallizer_design_pass_v057.md) | 2026-10-30 | Pase de diseño del cristalizador v57 — bordes de Diorama sobre el mapa viejo (Forest) |
| [v58](next_crystallizer_design_pass_v058.md) | 2026-10-30 | Pase de diseño del cristalizador v58 — los bordes de Diorama según el TEMA (cueva y mar) |
| [v59](next_crystallizer_design_pass_v059.md) | 2026-10-30 | Pase de diseño del cristalizador v59 — Quebrada y Mirador de medio cuerpo (bosque) |
| [v60](next_crystallizer_design_pass_v060.md) | 2026-10-30 | Pase de diseño del cristalizador v60 — selector de borde por dirección (Z / X / Hub) y estado del plan |
| [v61](next_crystallizer_design_pass_v061.md) | 2026-10-30 | Pase de diseño del cristalizador v61 — primer paso hacia el MVP: el selector de v60 sobre Forest |
| [v62](next_crystallizer_design_pass_v062.md) | 2026-10-31 | Pase de diseño del cristalizador v62 — runner MVP: un solo módulo de bordes para mapa viejo y mapa generado |
| [v67](next_crystallizer_design_pass_v067.md) | 2026-10-31 | v67 — Prueba de carriles de profundidad (H8) |
| [v68](next_crystallizer_design_pass_v068.md) | 2026-10-31 | v68 — Perspectiva: qué se sabe de las cámaras HD-2D y barrido de FOV |
| [v69](next_crystallizer_design_pass_v069.md) | 2026-10-31 | v69 — Plano frontal / plano trasero alrededor del héroe (lectura de 2 capturas DQ3 HD-2D) |
| [v70](next_crystallizer_design_pass_v070.md) | 2026-10-31 | v70 — Cámara que sigue al héroe (recentrado) + sprites a escala constante |
| [v71](next_crystallizer_design_pass_v071.md) | 2026-10-31 | v71 — Correcciones: héroe pegado como billboard de pantalla; el frontplane puede tener objetos altos |
| [v72](next_crystallizer_design_pass_v072.md) | 2026-10-31 | v72 — El FOV real sale de la regla "un adulto cercano mide como máximo una cabeza más" |
| [v73](next_crystallizer_design_pass_v073.md) | 2026-10-31 | Pase de diseño del cristalizador — v73 (31-oct-2026) |
| [v74](next_crystallizer_design_pass_v074.md) | 2026-10-31 | Pase de diseño del cristalizador — v74 (31-oct-2026) |
| [v75](next_crystallizer_design_pass_v075.md) | 2026-10-31 | Pase de diseño del cristalizador — v75 (31-oct-2026) |
| [v76](next_crystallizer_design_pass_v076.md) | 2026-10-31 | v76 (31-oct-2026) — Corrección: el problema del pilar billboard es de integración, no de altura ni de clase |
| [v77](next_crystallizer_design_pass_v077.md) | 2026-10-31 | v77 (31-oct-2026) — Landmark con dos lecturas: escala de mundo vs escala de héroe |
| [v78](next_crystallizer_design_pass_v078.md) | 2026-10-31 | v78 (31-oct-2026) — Deformación de cámara y landmark en dos objetos |
| [v79](next_crystallizer_design_pass_v079.md) | 2026-10-31 | v79 (31-oct-2026) — Prueba de landmark en dos objetos |
| [v80](next_crystallizer_design_pass_v080.md) | 2026-10-31 | v80 (31-oct-2026) — Landmark dentro de una sala: la perspectiva tiene límites |
| [v81](next_crystallizer_design_pass_v081.md) | 2026-10-31 | v81 (31-oct-2026) — Comparación de cámaras con landmark en transición; bend con horizonte compensado |
| [v82](next_crystallizer_design_pass_v082.md) | 2026-10-31 | v82 (31-oct-2026) — Bend con la toma 1 igualada a Cam 6: no aporta |
| [v83](next_crystallizer_design_pass_v083.md) | 2026-10-31 | v83 (31-oct-2026) — Cierre del landmark por ahora y evaluación H1–H10 |
| [v84](next_crystallizer_design_pass_v084.md) | 2026-10-31 | v84 (31-oct-2026) — H5: escala medida de la ventana DAC contra los rangos de referencia |
| [v85](next_crystallizer_design_pass_v085.md) | 2026-10-31 | v85 (31-oct-2026) — Cascada de medición: de 10 criterios a mediciones comparables |
| [v86](next_crystallizer_design_pass_v086.md) | 2026-10-31 | v86 (31-oct-2026) — Reflexión: ¿dejar los mocks y pasar al viewer, o reajustar el diseño? |
| [v87](next_crystallizer_design_pass_v087.md) | 2026-10-31 | v87 (31-oct-2026) — Decisiones y teoría de niveles por fuente |
| [v88](next_crystallizer_design_pass_v088.md) | 2026-10-31 | Design pass v88 — Último mock: escenarios (sala del trono + caverna) con el contrato vigente |
| [v89](next_crystallizer_design_pass_v089.md) | 2026-11-02 | v89 (01-nov-2026) — Stage del repo vs documento técnico, spec del modo 3 y secuencia de PRs |
| [v90](next_crystallizer_design_pass_v090.md) | 2026-11-02 | v90 (02-nov-2026) — ¿El modo 3 de v89 se integra con el viewer actual? |
| [v91](next_crystallizer_design_pass_v091.md) | 2026-11-02 | v91 (02-nov-2026) — Lectura del viewer en GitHub: cómo entra el 2D-HD como modo 3 sin romper 1 y 2 |
| [v92](next_crystallizer_design_pass_v092.md) | 2026-11-02 | v92 (02-nov-2026) — Revisión del plan del paso 0 de S1 (CC) y "go" |
| [v93](next_crystallizer_design_pass_v093.md) | 2026-11-02 | v93 (02-nov-2026) — Revisión del avance de S1 (CC, 04:25) |
| [v94](next_crystallizer_design_pass_v094.md) | 2026-11-02 | v94 (02-nov-2026) — Revisión de PR #53 (PR G) y PR #54 (S1) con el código |
| [v95](next_crystallizer_design_pass_v095.md) | 2026-11-02 | v95 (02-nov-2026) — Revisión de la cabeza fb8bfac de S1 (#54) |
| [v96](next_crystallizer_design_pass_v096.md) | 2026-11-03 | v96 (02-nov-2026 22:02) — Estado: #53 mergeado, #54 rebasado y verde, S1b sin empezar |
| [v97](next_crystallizer_design_pass_v097.md) | 2026-11-03 | v97 (02-nov-2026 23:16) — Revisión de S1b (stage-s1b, 532c195) |
| [v98](next_crystallizer_design_pass_v098.md) | 2026-11-03 | v98 — Contexto de los tres prerrequisitos de S2 (bordes) |
| [v99](next_crystallizer_design_pass_v099.md) | 2026-11-03 | v99 — Decisiones del usuario sobre los prerrequisitos de S2; S2 se parte en S2a y S2 |
| [v100](next_crystallizer_design_pass_v100.md) | 2026-11-03 | v100 — Revisión del paso 0 de S2a (informe de CC) |
| [v101](next_crystallizer_design_pass_v101.md) | 2026-11-03 | v101 — Informe de implementación de S2a (revisión parcial: la rama no está en origin) |
| [v102](next_crystallizer_design_pass_v102.md) | 2026-11-03 | v102 — Revisión de S2a (stage-s2a, 421fd7f) |
| [v103](next_crystallizer_design_pass_v103.md) | 2026-11-03 | v103 — Verificación completa de S1b (532c195): 2 FAIL en test_modes_ui.js |
| [v104](next_crystallizer_design_pass_v104.md) | 2026-11-03 | v104 — Orden de los próximos PR: bordes antes que S3 |
| [v105](next_crystallizer_design_pass_v105.md) | 2026-11-03 | v105 — Aclaración sobre rampas entre terrazas (no son bordes) y la opción Cake |
| [v106](next_crystallizer_design_pass_v106.md) | 2026-11-03 | v106 — Peldaños vs rampa propia: visibilidad a Cam 6 (3-nov) |
| [v107](next_crystallizer_design_pass_v107.md) | 2026-11-03 | v107 — Prompt del PASO 0 de S3 (3-nov) |
| [v108](next_crystallizer_design_pass_v108.md) | 2026-11-03 | v108 — Informe de CC del PASO 0 de S3 y mi revisión (3-nov) |
| [v109](next_crystallizer_design_pass_v109.md) | 2026-11-03 | v109 — Fix de test de S1b revisado; bloqueo del push de S2a (3-nov, 16:44) |
| [v110](next_crystallizer_design_pass_v110.md) | 2026-11-03 | v110 — S2a: 4 FAIL en test_modes_ui.js (modo 3) y fix de test aprobado (3-nov, 18:32) |
| [v111](next_crystallizer_design_pass_v111.md) | 2026-11-03 | v111 — PR #56 (S2a) abierto; hallazgos del `verifier` (3-nov, 19:37) |
| [v112](next_crystallizer_design_pass_v112.md) | 2026-11-04 | v112 — Test de fuga de S1b vs vista limpia de S2a (3-nov, 21:00) |
| [v113](next_crystallizer_design_pass_v113.md) | 2026-11-04 | v113 — PR #56 (S2a) listo para mergear (3-nov, 21:48) |
| [v114](next_crystallizer_design_pass_v114.md) | 2026-11-04 | v114 — Prompt del PASO 0 de S2 (bordes) (3-nov, 22:29) |
| [v115](next_crystallizer_design_pass_v115.md) | 2026-11-04 | next_crystallizer_design_pass_v115 — revisión del informe CC "S2 bordes, STEP 0" (3-nov-2026) |
| [v116](next_crystallizer_design_pass_v116.md) | 2026-11-04 | next_crystallizer_design_pass_v116 — revisión de S3 a–d y de las 3 preguntas de S2 (3-nov-2026) |
| [v117](next_crystallizer_design_pass_v117.md) | 2026-11-04 | next_crystallizer_design_pass_v117 — S3: 14 FAIL en test_stage_ui.js (4-nov-2026) |
| [v118](next_crystallizer_design_pass_v118.md) | 2026-11-04 | next_crystallizer_design_pass_v118 — revisión del PR #57 (S3) (4-nov-2026) |
| [v119](next_crystallizer_design_pass_v119.md) | 2026-11-04 | next_crystallizer_design_pass_v119 — revisión del arreglo de la fuga de yaw, PR #57 (4-nov-2026) |
| [v120](next_crystallizer_design_pass_v120.md) | 2026-11-04 | next_crystallizer_design_pass_v120 — #57 mergeado; explicación de la semántica del borde (4-nov-2026) |
| [v121](next_crystallizer_design_pass_v121.md) | 2026-11-04 | next_crystallizer_design_pass_v121 — decisión: semántica (a) para el borde (4-nov-2026) |
| [v122](next_crystallizer_design_pass_v122.md) | 2026-11-04 | next_crystallizer_design_pass_v122 — revisión del PR #58 (S2: bordes ISLA + QUEBRADA) (4-nov-2026) |
| [v123](next_crystallizer_design_pass_v123.md) | 2026-11-05 | next_crystallizer_design_pass_v123 — PR #58 (S2), revisión final (4-nov-2026) |
| [v124](next_crystallizer_design_pass_v124.md) | 2026-11-05 | next_crystallizer_design_pass_v124 — cadencia de verificación (5-nov-2026) |
| [v125](next_crystallizer_design_pass_v125.md) | 2026-11-05 | next_crystallizer_design_pass_v125 — PR #59 (polish-1), revisión parcial; la "rampa patch" no existe (5-nov-2026) |
| [v126](next_crystallizer_design_pass_v126.md) | 2026-11-05 | next_crystallizer_design_pass_v126 — explicación del orden S4 → S5 → S6 → S2b (5-nov-2026) |
| [v127](next_crystallizer_design_pass_v127.md) | 2026-11-05 | next_crystallizer_design_pass_v127 — PR #59 listo para mergear; STEP 0 de S4 (5-nov-2026) |
| [v128](next_crystallizer_design_pass_v128.md) | 2026-11-05 | next_crystallizer_design_pass_v128 — modificación de verify.sh antes de S4 (5-nov-2026) |
| [v129](next_crystallizer_design_pass_v129.md) | 2026-11-05 | next_crystallizer_design_pass_v129 — PR #60 (verify-timing), revisión (5-nov-2026) |
| [v130](next_crystallizer_design_pass_v130.md) | 2026-11-05 | next_crystallizer_design_pass_v130 — PASO 0 de S4: revisión y GO de S4a (5-nov-2026) |
| [v131](next_crystallizer_design_pass_v131.md) | 2026-11-05 | v131 — Revisión PR #61 (S4a objetos) + hallazgo dist/viewer.html (2026-11-05) |
| [v132](next_crystallizer_design_pass_v132.md) | 2026-11-05 | v132 — Revisión del arreglo de dist en #61 (aeeaa5f) + GO verify-shard-balance (2026-11-05) |
| [v133](next_crystallizer_design_pass_v133.md) | 2026-11-05 | v133 — Revisión de #62 (verify-shard-balance) + propuesta y GO de S4b (2026-11-05) |
| [v134](next_crystallizer_design_pass_v134.md) | 2026-11-06 | v134 — Revisión de PR #63 (S4b volúmenes) (2026-11-05) |
| [v135](next_crystallizer_design_pass_v135.md) | 2026-11-06 | v135 — Revisión del ajuste de #63 (787ce46) y veredicto de merge (2026-11-05) |
| [v136](next_crystallizer_design_pass_v136.md) | 2026-11-06 | v136 — #63 mergeado; diseño y GO de S4c (landmark en transición) (2026-11-05) |
| [v137](next_crystallizer_design_pass_v137.md) | 2026-11-06 | v137 — revisión de #64 (S4c, landmark en transición) (2026-11-06) |
| [v138](next_crystallizer_design_pass_v138.md) | 2026-11-06 | v138 — Reflexión: cuánto se desvió el modo 3 del plan original (2026-11-06) |
| [v139](next_crystallizer_design_pass_v139.md) | 2026-11-06 | v139 — Brújula del modo 3 y GO del spike «mock T en el visor» (2026-11-06) |
| [v140](next_crystallizer_design_pass_v140.md) | 2026-11-06 | v140 — #64 ajuste 921d2cc verificado (2026-11-06) |
| [v141](next_crystallizer_design_pass_v141.md) | 2026-11-06 | v141 — Resultado del paso 0 (spike mock T, PR #65 @7685ecc) (2026-11-06) |
| [v142](next_crystallizer_design_pass_v142.md) | 2026-11-06 | v142 — Core primero, polish después; GO de C1 (2026-11-06) |
| [v143](next_crystallizer_design_pass_v143.md) | 2026-11-06 | v143 — Revisión de C1 (#66) y GO de C2 (2026-11-06) |
| [v144](next_crystallizer_design_pass_v144.md) | 2026-11-06 | v144 — Revisión de C2 (#67) y GO de C3 (2026-11-06) |
| [v145](next_crystallizer_design_pass_v145.md) | 2026-11-07 | v145 — Revisión de C3 (#68): grueso completo; plan de pulido y GO de P1 (2026-11-07) |
| [v146](next_crystallizer_design_pass_v146.md) | 2026-11-07 | v146 — Revisión de P1 (#69) y GO de P2 (2026-11-07) |
| [v147](next_crystallizer_design_pass_v147.md) | 2026-11-07 | v147 — Reflexión: ¿por qué estamos afinando antorchas? (2026-11-07) |
| [v148](next_crystallizer_design_pass_v148.md) | 2026-11-07 | v148 — Reflexión con el material: mapas viejos primero, el visor como casa, verificación liviana (2026-11-07) |
| [v149](next_crystallizer_design_pass_v149.md) | 2026-11-07 | v149 — Consolidación, MVP y pulido del viewer 2D-HD (2026-11-07) |
| [v150](next_crystallizer_design_pass_v150.md) | 2026-11-07 | Pase de diseño v150 (2026-11-07 14:29) |
| [v151](next_crystallizer_design_pass_v151.md) | 2026-11-07 | Pase de diseño v151 (2026-11-07 15:25) |
| [v152](next_crystallizer_design_pass_v152.md) | 2026-11-07 | Pase de diseño v152 (2026-11-07 15:42) |
| [v153](next_crystallizer_design_pass_v153.md) | 2026-11-07 | Pase de diseño v153 (2026-11-07 15:51) |
| [v154](next_crystallizer_design_pass_v154.md) | 2026-11-07 | Pase de diseño v154 (2026-11-07 17:32) |
| [v155](next_crystallizer_design_pass_v155.md) | 2026-11-07 | Design pass v155 — M1 cerrado de verdad + decisión C del par (2026-11-07, ~17:45) |
| [v156](next_crystallizer_design_pass_v156.md) | 2026-11-07 | Design pass v156 — revisión de M1 (PR #72) y el carril rápido que todavía no era rápido (2026-11-07, ~19:30) |
| [v157](next_crystallizer_design_pass_v157.md) | 2026-11-08 | Design pass v157 — revisión de M2a+M2b (PR #73) y Delta M1 aprobado (2026-11-07, ~22:40) |
| [v158](next_crystallizer_design_pass_v158.md) | 2026-11-08 | Design pass v158 — delta de M1 revisado, Paso 0 de M3a revisado y la zonificación v53 reproducida (2026-11-07, ~23:15) |
| [v159](next_crystallizer_design_pass_v159.md) | 2026-11-08 | Design pass v159 — #72 y #73 mergeados; M3a no arrancó (2026-11-07, ~23:50) |
| [v160](next_crystallizer_design_pass_v160.md) | 2026-11-08 | Design pass v160 — Revisión del PR #74 (M3a, commit 1) y respuesta a las 3 dudas de CC (2026-11-08, ~01:00) |
| [v161](next_crystallizer_design_pass_v161.md) | 2026-11-08 | Design pass v161 — Revisión del PR #74 completo (M3a entregado) y hallazgo «las reglas no leen `poi`» (2026-11-08, ~0... |
| [v162](next_crystallizer_design_pass_v162.md) | 2026-11-08 | Design pass v162 — Paso 0 «meta desde POI» revisado y pedido de construcción M3c (2026-11-08, ~03:30) |
| [v163](next_crystallizer_design_pass_v163.md) | 2026-11-08 | Design pass v163 — Revisión del PR #75 (M3c entregado) y siguiente paso (2026-11-08, ~04:00) |
| [v164](next_crystallizer_design_pass_v164.md) | 2026-11-08 | Design pass v164 — #75 mergeado, Aurhea confirmado, alcance de M3 explicado, repo público (2026-11-08, ~04:30) |
| [v165](next_crystallizer_design_pass_v165.md) | 2026-11-08 | Design pass v165 — Decisión A aceptada y deuda «M6: relieve automático» (2026-11-08, ~04:25) |
| [v166](next_crystallizer_design_pass_v166.md) | 2026-11-08 | Design pass v166 — Revisión del PR #76 (signo canónico) y del Paso 0 de M2c; PR de docs #77 (2026-11-08, ~12:40) |
| [v167](next_crystallizer_design_pass_v167.md) | 2026-11-08 | Design pass v167 — Revisión del PR #78 (M2c, lista «Window») y Paso 0 de M3b (Aurhea) (2026-11-08, ~14:10) |
| [v168](next_crystallizer_design_pass_v168.md) | 2026-11-08 | Design pass v168 — Paso 0 de M3b (Aurhea's Fountain) revisado y pedido de construcción (2026-11-08, ~14:50) |
| [v169](next_crystallizer_design_pass_v169.md) | 2026-11-08 | Design pass v169 — Parada de CC en la rejilla de M3b: yo estaba equivocado, decisión A (2026-11-08, ~15:05) |
| [v170](next_crystallizer_design_pass_v170.md) | 2026-11-08 | Design pass v170 — Revisión del PR #79 (M3b, Aurhea's Fountain) y pedido del commit 3 (el agua fuera de `planes`) (20... |
| [v171](next_crystallizer_design_pass_v171.md) | 2026-11-09 | Design pass v171 — Revisión del commit 3 de M3b (el agua fuera de `planes`), #79 mergeado, M3 cerrado y Paso 0 de M4... |
| [v172](next_crystallizer_design_pass_v172.md) | 2026-11-09 | Design pass v172 — Paso 0 de M4 (toma emparejada) revisado y pedido de construcción M4a (2026-11-08, ~23:00) |
| [v173](next_crystallizer_design_pass_v173.md) | 2026-11-09 | Design pass v173 — Revisión del PR #81 (M4a, la toma emparejada) y corrección del hallazgo K (2026-11-08, ~23:30) |
| [v174](next_crystallizer_design_pass_v174.md) | 2026-11-09 | Design pass v174 — El Short de DQ3 HD-2D (props y perspectiva) y qué son los «postes» del visor (2026-11-08, ~23:40) |
| [v175](next_crystallizer_design_pass_v175.md) | 2026-11-09 | Design pass v175 — Revisión de rumbo: cámara, encuadre y cómo vamos (2026-11-08, ~23:55) |
| [v176](next_crystallizer_design_pass_v176.md) | 2026-11-09 | Design pass v176 — Análisis del encuadre («Marco», M4c): qué hace el remake, qué tiene el visor y qué falta (2026-11-... |
| [v177](next_crystallizer_design_pass_v177.md) | 2026-11-09 | Design pass v177 — Forest (Shrine of the Plains) reemplaza a Aurhea como escenario juez; muestras del video; toma dor... |
| [v178](next_crystallizer_design_pass_v178.md) | 2026-11-09 | Design pass v178 — Las 7 capturas de Forest: ubicación, lecturas y correcciones a v177 (2026-11-09, ~04:00) |
| [v179](next_crystallizer_design_pass_v179.md) | 2026-11-09 | Design pass v179 — Ancla en palabras de [U], correcciones y primer llenado del documento de estado (2026-11-09, ~04:00) |
| [v180](next_crystallizer_design_pass_v180.md) | 2026-11-09 | Design pass v180 — El Ancla es una maqueta 2D-HD general; receta de alturas de [U]; Forest B (2026-11-09, ~04:30) |
| [v181](next_crystallizer_design_pass_v181.md) | 2026-11-09 | Design pass v181 — Commit 3 de #81 (M4a) verificado; los sliders de altura (2026-11-09, ~05:00) |
| [v182](next_crystallizer_design_pass_v182.md) | 2026-11-09 | Design pass v182 — Paso 0 de Forest (informe de CC) revisado por mí (2026-11-09, ~05:40) |
| [v183](next_crystallizer_design_pass_v183.md) | 2026-11-09 | Design pass v183 — PR #82 «ALTURA» (M4c-0) verificado por mí (2026-11-09, ~14:50) |
| [v184](next_crystallizer_design_pass_v184.md) | 2026-11-09 | Design pass v184 — cierre de #82 «ALTURA»: exención de `exag` y explicación de `route3` (2026-11-09, ~15:40) |
| [v185](next_crystallizer_design_pass_v185.md) | 2026-11-09 | Design pass v185 — #82 mergeado y prompt del PR «CAPAS» (toma dorada 1) (2026-11-09, ~15:45) |
| [v186](next_crystallizer_design_pass_v186.md) | 2026-11-09 | Design pass v186 — revisión del PR #83 «CAPAS» (toma dorada 1) y pedido de cierre (2026-11-09, ~20:25) |
| [v187](next_crystallizer_design_pass_v187.md) | 2026-11-10 | Design pass v187 — revisión de los commits 3 y 4 del PR #83 (cierre de la toma dorada 1) (2026-11-09, ~23:40) |
| [v188](next_crystallizer_design_pass_v188.md) | 2026-11-10 | Design pass v188 — #83 mergeado, «no veo la toma dorada» y prompt de la toma 2 (2026-11-09, ~23:55) |
| [v189](next_crystallizer_design_pass_v189.md) | 2026-11-10 | Design pass v189 — toma 1 aceptada por [U]; la toma 2 pasa a ser un INTERIOR (sala del trono) (2026-11-09, ~23:58) |
| [v190](next_crystallizer_design_pass_v190.md) | 2026-11-10 | Design pass v190 — PR #84 (toma del bosque) verificado por [R]; el valle de B′ no alcanza para la sala del trono; pro... |
| [v191](next_crystallizer_design_pass_v191.md) | 2026-11-10 | > ⚠ DEGENERACIÓN D1 — el veredicto de §4 («la toma 2 pasa como prueba de capacidad») y A030 están RETIRADOS (v195) y... |
| [v192](next_crystallizer_design_pass_v192.md) | 2026-11-10 | Design pass v192 — #84 mergeado; regress post-merge; mecánica de verificación ligera (`--sample`) (2026-11-10, ~02:30) |
| [v193](next_crystallizer_design_pass_v193.md) | 2026-11-10 | Design pass v193 — revisión de #85 (`regress --sample`), corrección de mi regress de #84 y delta (2026-11-10, ~03:40) |
| [v194](next_crystallizer_design_pass_v194.md) | 2026-11-10 | Design pass v194 — delta de #85 revisado y listo para mergear (2026-11-10, ~03:55) |
| [v195](next_crystallizer_design_pass_v195.md) | 2026-11-10 | Design pass v195 — la toma 2 (sala del trono) RECHAZADA por [U]: billboards vistiendo un mundo sin sala (2026-11-10,... |
| [v196](next_crystallizer_design_pass_v196.md) | 2026-11-10 | Design pass v196 — diagnóstico de la deriva y auditoría de mensajes contra PR (2026-11-10, ~04:10) |
| [v197](next_crystallizer_design_pass_v197.md) | 2026-11-10 | Design pass v197 — el 3D que funcionaba se descartó: registro, medición de billboards y regla del 30 % (2026-11-10, ~... |
| [v198](next_crystallizer_design_pass_v198.md) | 2026-11-10 | Design pass v198 — Degeneración D1 aislada y marcada, alarmas internas, reglas 10–11 y análisis de movimiento del cli... |
| [v199](next_crystallizer_design_pass_v199.md) | 2026-11-10 | Design pass v199 — PR #86 (cuarentena D1) revisado y verificado por [R] (2026-11-10, ~05:10) |
| [v200](next_crystallizer_design_pass_v200.md) | 2026-11-10 | Design pass v200 — delta de #86 verificado: listo para mergear (2026-11-10, ~05:25) |
| [v201](next_crystallizer_design_pass_v201.md) | 2026-11-10 | Design pass v201 — plan del trono como MUNDO desde el MAPA 0 (propuesta, nada ejecutado) (2026-11-10, ~15:50) |
| [v202](next_crystallizer_design_pass_v202.md) | 2026-11-10 | Design pass v202 — decisiones D-a…D-d del usuario, #86 mergeado y hallazgo de la fuente real de la sala (2026-11-10,... |
| [v203](next_crystallizer_design_pass_v203.md) | 2026-11-10 | Design pass v203 — clip DQ3 de Aliahan leído: referencia de movimiento de la sala del trono (2026-11-10, ~16:50) |
| [v204](next_crystallizer_design_pass_v204.md) | 2026-11-10 | Design pass v204 — Paso 0 de CC leído: el rip NO es la sala del par, el emblema no se ve en el par, la ventana pasa a... |
| [v205](next_crystallizer_design_pass_v205.md) | 2026-11-10 | Design pass v205 — D-e, D-f, D-g explicados; la ventaja de la franja no está medida para esta sala (2026-11-10, ~17:00) |
| [v206](next_crystallizer_design_pass_v206.md) | 2026-11-10 | Design pass v206 — Paso 0b y delta de CC leídos: la franja queda medida, la escala se explica por `tilesPerH`, faltan... |
| [v207](next_crystallizer_design_pass_v207.md) | 2026-11-10 | Design pass v207 — D-e se invierte (nave ancha), D-f explicado, D-g resuelto por [U], D-i explicado (2026-11-10, ~17:25) |
| [v208](next_crystallizer_design_pass_v208.md) | 2026-11-10 | Design pass v208 — [U] cierra D-e, D-f, D-g y D-i con «procede»; pedido del Commit 1 del trono (2026-11-10, ~17:40) |
| [v209](next_crystallizer_design_pass_v209.md) | 2026-11-10 | Design pass v209 — tutorial HD-2D de Cobra Code revisado con el video; documento de metodología en el repo (2026-11-1... |
| [v210](next_crystallizer_design_pass_v210.md) | 2026-11-10 | Design pass v210 — PR #87 (Commit 1 del trono: el mundo de la sala) revisado: sirve; falta un delta de datos para la... |
| [v211](next_crystallizer_design_pass_v211.md) | 2026-11-10 | Design pass v211 — delta 318ad03 del PR #87 (zona única, `heroFrac` 0,11) revisado: cumple lo pedido; el fondo se ve... |
| [v212](next_crystallizer_design_pass_v212.md) | 2026-11-10 | Design pass v212 — #87 mergeado, D-k y D-l cerradas; pedido del Commit 2 del trono (pilares y cierre del fondo) (2026... |
| [v213](next_crystallizer_design_pass_v213.md) | 2026-11-10 | Design pass v213 — Investigación 2D-HD de [U] leída (Cobra Code + Luminati / `lumina`); corrijo mi cifra del vacío de... |
| [v214](next_crystallizer_design_pass_v214.md) | 2026-11-11 | Design pass v214 — Las 4 páginas de Luminati leídas con el navegador integrado; confirman la nota (v213) y precisan i... |
| [v215](next_crystallizer_design_pass_v215.md) | 2026-11-11 | Design pass v215 — PR #89 (Commit 2 del trono: la escenografía como geometría) revisado: el fondo cierra y los hashes... |
| [v216](next_crystallizer_design_pass_v216.md) | 2026-11-11 | Design pass v216 — Delta 8f0d053 del PR #89 (excepción única sobre `planes.js`) revisado: cumple; sobreviven 2 mutant... |
| [v217](next_crystallizer_design_pass_v217.md) | 2026-11-11 | Design pass v217 — «commit» del documento de estado hecho (A053–A057, T12–T13); pedido del Commit 3 del trono (solo d... |
| [v218](next_crystallizer_design_pass_v218.md) | 2026-11-11 | Design pass v218 — revisión independiente del PR #90 (Commit 3 del trono: la vestimenta, solo datos) (2026-11-11, ~01... |
| [v219](next_crystallizer_design_pass_v219.md) | 2026-11-11 | Design pass v219 — pregunta de [U]: «¿merge #89?» y «¿por qué hay una plataforma verde sobre la alfombra que rompe la... |
| [v220](next_crystallizer_design_pass_v220.md) | 2026-11-11 | Design pass v220 — [U] cuestiona la fidelidad de la sala: «reproducir el trono de Aliahan, mapa viejo simétrico»; aud... |
| [v221](next_crystallizer_design_pass_v221.md) | 2026-11-11 | Design pass v221 — [U] exige la lectura correcta: «con la cámara no se ve en línea recta con esa losa; el resultado f... |
| [v222](next_crystallizer_design_pass_v222.md) | 2026-11-11 | Design pass v222 — [U]: «la caminata de la puerta al rey, fotograma por fotograma, no concilia; se ve bien pero más b... |
| [v223](next_crystallizer_design_pass_v223.md) | 2026-11-11 | Design pass v223 — [U] pasa el informe de CC del commit `14615c2` (delta2) y pide revisarlo antes de pegar la adenda... |
| [v224](next_crystallizer_design_pass_v224.md) | 2026-11-11 | Design pass v224 — [U] pregunta «¿qué hago con #90?» y pasa el informe del commit `83fba6b` (2026-11-11, ~03:57) |
| [v225](next_crystallizer_design_pass_v225.md) | 2026-11-11 | Design pass v225 — #90 mergeado; A-OK parcial de [U]; «commit» del documento de estado; la sala del trono se cierra (... |
| [v226](next_crystallizer_design_pass_v226.md) | 2026-11-11 | Design pass v226 — reflexión sobre la sala del trono: qué aprendimos y por qué mejoró (2026-11-11, ~05:10) |
| [v227](next_crystallizer_design_pass_v227.md) | 2026-11-11 | Design pass v227 — A-OK completo definido, DAC dentro de M4, Paso 0 de M6 propuesto (2026-11-11, ~05:50) |
| [v228](next_crystallizer_design_pass_v228.md) | 2026-11-11 | Design pass v228 — DAC aparcado, go a M6 y pedido del Paso 0 (2026-11-11, ~06:00) |
| [v229](next_crystallizer_design_pass_v229.md) | 2026-11-11 | Design pass v229 — Revisión del Paso 0 de M6 (informe de CC, 11 nov ~13:30) |
| [v230](next_crystallizer_design_pass_v230.md) | 2026-11-11 | Design pass v230 — Método de M6 replanteado por [U]: topología → cerramiento → verticalidad → POI (2026-11-11, ~14:20) |
| [v231](next_crystallizer_design_pass_v231.md) | 2026-11-11 | Design pass v231 — Sombras como calcomanías, pase estructura / prop, POI primero y Paso 1 de M6 (2026-11-11, ~14:40) |
| [v232](next_crystallizer_design_pass_v232.md) | 2026-11-11 | Design pass v232 — Revisión del PR #91 («POI primero») y la atribución en GitHub (2026-11-11, ~15:20) |
| [v233](next_crystallizer_design_pass_v233.md) | 2026-11-11 | Design pass v233 — Revisión del Paso 1 de M6 (trono reconstruido desde el original) (2026-11-11, ~16:50) |
| [v234](next_crystallizer_design_pass_v234.md) | 2026-11-11 | Design pass v234 — Revisión del Paso 1b de M6 (luz, cerramiento, pilares) (2026-11-11, ~17:10) |
| [v235](next_crystallizer_design_pass_v235.md) | 2026-11-12 | Design pass v235 — Mapa ciego identificado (Torre de Najimi) y decisión sobre la tarima del POI (2026-11-11, ~21:30) |
| [v236](next_crystallizer_design_pass_v236.md) | 2026-11-12 | Design pass v236 — Tomas del remake del piso 2 y correspondencia con el hack (2026-11-11, ~21:50) |
| [v237](next_crystallizer_design_pass_v237.md) | 2026-11-12 | Design pass v237 — Recorte del piso 2 en el repo (PR #92) y Paso 2 apuntando a su ruta (2026-11-11, ~21:45) |
| [v238](next_crystallizer_design_pass_v238.md) | 2026-11-12 | Design pass v238 — Revisión del Paso 2, Parte A (ablación del POI, tarima, S4b con 6 H); la Parte B no corrió (2026-1... |
| [v239](next_crystallizer_design_pass_v239.md) | 2026-11-12 | Design pass v239 — Revisión del Paso 2, Parte B (Najimi, piso 2, a ciegas) (2026-11-11, 22:25) |
| [v240](next_crystallizer_design_pass_v240.md) | 2026-11-12 | Design pass v240 — Reparos de [U] al Paso 3a: tomas al repo, prompt reescrito, galerías en X y fondo (2026-11-11, 22:45) |
| [v241](next_crystallizer_design_pass_v241.md) | 2026-11-12 | Design pass v241 — Revisión del Paso 3a (comparación contra el remake, Najimi piso 2) (2026-11-11, 23:10) |
| [v242](next_crystallizer_design_pass_v242.md) | 2026-11-12 | Design pass v242 — Aclaración de [U]: Najimi es composición de primer plano y fondo; el 3b se retira (2026-11-11, 23:55) |
| [v243](next_crystallizer_design_pass_v243.md) | 2026-11-12 | Design pass v243 — Dungeon ≠ sala de trono; lectura de 1:49 mostrada a [U] (2026-11-12, 00:10) |
| [v244](next_crystallizer_design_pass_v244.md) | 2026-11-12 | Design pass v244 — La escena es azul + verde; el rojo es overlay (2026-11-12, 00:55) |
| [v245](next_crystallizer_design_pass_v245.md) | 2026-11-12 | Design pass v245 — Suelo plano primero, overlays de borde después; 3b reescrito (2026-11-12, 01:25) |
| [v246](next_crystallizer_design_pass_v246.md) | 2026-11-12 | Design pass v246 — Informe de CC del Paso 3b y revisión de [R] (2026-11-12, 01:45) |
| [v247](next_crystallizer_design_pass_v247.md) | 2026-11-12 | Design pass v247 — Informe de CC del Paso 3c (tránsito) y revisión de [R] (2026-11-12, 02:20) |
| [v248](next_crystallizer_design_pass_v248.md) | 2026-11-12 | Design pass v248 — Informe de CC del Paso 3d y revisión de [R] (2026-11-12, 02:40) |
| [v249](next_crystallizer_design_pass_v249.md) | 2026-11-12 | Design pass v249 — Informe de CC del Paso 3e (la sombra es suelo) y revisión de [R] (2026-11-12, 03:05) |
| [v250](next_crystallizer_design_pass_v250.md) | 2026-11-12 | Design pass v250 — D1 respondida; dónde están las hojas; prompt del 3f (2026-11-12, 02:45) |
| [v251](next_crystallizer_design_pass_v251.md) | 2026-11-12 | Design pass v251 — hojas p3e vistas; veredicto del verde; ajuste del prompt 3f (2026-11-12, 07:50) |
| [v252](next_crystallizer_design_pass_v252.md) | 2026-11-12 | Design pass v252 — informe de CC del Paso 3f (el borde, intento 7) revisado por [R] (2026-11-12, 08:40) |
| [v253](next_crystallizer_design_pass_v253.md) | 2026-11-12 | Design pass v253 — decisión de [U] sobre el héroe tapado; aclaración de la pregunta del rojo (2026-11-12, 09:15) |
| [v254](next_crystallizer_design_pass_v254.md) | 2026-11-12 | Design pass v254 — hojas p3f vistas; prompt 3g (el marco) (2026-11-12, 09:50) |
| [v255](next_crystallizer_design_pass_v255.md) | 2026-11-12 | Design pass v255 — informe de CC del Paso 3g (el marco) revisado por [R] (2026-11-12, 10:15) |
| [v256](next_crystallizer_design_pass_v256.md) | 2026-11-12 | Design pass v256 — [U] rechaza las hojas del 3g; contaminación del protocolo ciego (2026-11-12, 10:20) |
| [v257](next_crystallizer_design_pass_v257.md) | 2026-11-12 | Design pass v257 — corrección de rumbo: zonas primero, el rojo solo decora bordes (2026-11-12, 10:45) |
| [v258](next_crystallizer_design_pass_v258.md) | 2026-11-12 | Design pass v258 — «commit» de la corrección de rumbo; la prueba ciega se reestructura (2026-11-12, ~11:10) |
| [v259](next_crystallizer_design_pass_v259.md) | 2026-11-12 | Design pass v259 — respuesta de [U] a las tres confirmaciones de v258: el rojo no es clase, piso 3 confirmado, Ancla... |
| [v260](next_crystallizer_design_pass_v260.md) | 2026-11-12 | Design pass v260 — el modelo de escena pasa a Metodología; el criterio del Ancla va como sugerencia; el rojo tiene un... |
| [v261](next_crystallizer_design_pass_v261.md) | 2026-11-12 | Design pass v261 — topología de e202 (piso 2): zonas G0 / T / G1, escalera en el paso y tótems como overlay (2026-11-... |
| [v262](next_crystallizer_design_pass_v262.md) | 2026-11-12 | Design pass v262 — [U] verifica la lectura de e202: dragón = pared maciza, escaleras laterales con baranda, el remake... |
| [v263](next_crystallizer_design_pass_v263.md) | 2026-11-12 | Design pass v263 — fotogramas de [U]: el grupo cruza por la escalera norte del dragón; v2 corregida (v3); fuente de v... |
| [v264](next_crystallizer_design_pass_v264.md) | 2026-11-12 | Design pass v264 — el dragón: base azul + estatua roja; desenfoque del fondo y FOV (hipótesis de [U]); cómo seguir (2... |
| [v265](next_crystallizer_design_pass_v265.md) | 2026-11-12 | Design pass v265 — «detente y reflexiona»: qué prueba lleva a HD-2D; el diagnóstico de [U] (2026-11-12, ~13:20) |
| [v266](next_crystallizer_design_pass_v266.md) | 2026-11-12 | Design pass v266 — «procede»: reglas v0 de plano y prompt 4a para CC (2026-11-12, ~13:40) |
| [v267](next_crystallizer_design_pass_v267.md) | 2026-11-12 | Design pass v267 — informe de CC del paso 4a: la regla de plano halla el paso de e202 con largo 5; errores de [R] en... |
| [v268](next_crystallizer_design_pass_v268.md) | 2026-11-12 | Design pass v268 — lectura de [R] de las hojas del 4a; qué falta en las hojas; 4b ampliado (2026-11-12, ~15:10) |
| [v269](next_crystallizer_design_pass_v269.md) | 2026-11-12 | Design pass v269 — veredicto de [U] sobre el 4a; contexto de los dos ajustes del 4b; D1; pase 4c con el terreno del r... |
| [v270](next_crystallizer_design_pass_v270.md) | 2026-11-12 | Design pass v270 — [U] aporta el mapa completo del remake (4F); 4c actualizado; orden de ejecución; estado de los PR... |
| [v271](next_crystallizer_design_pass_v271.md) | 2026-11-12 | Design pass v271 — informe y hojas del 4c de [CC]: terreno del remake dado a mano en 7 habitaciones; lectura de [R];... |
| [v272](next_crystallizer_design_pass_v272.md) | 2026-11-12 | Design pass v272 — crítica de [U] a los renders del 4c; plan: 4d = solo cámara, 4e = reparar datos (2026-11-12, ~18:30) |
| [v273](next_crystallizer_design_pass_v273.md) | 2026-11-12 | Design pass v273 — [U]: «más que la cámara, es la verticalidad»; tomas = recortes de YouTube; 4d versión 2 (2026-11-1... |
| [v274](next_crystallizer_design_pass_v274.md) | 2026-11-12 | Design pass v274 — informe del 4d v2 de [CC]; diagnóstico del sesgo de escala del héroe; pantalla completa medida; 4d... |
| [v275](next_crystallizer_design_pass_v275.md) | 2026-11-12 | Design pass v275 — [R] lee las hojas del 4d: el criterio (2) era un error de medida de [CC]; retractaciones de [R]; 4... |
| [v276](next_crystallizer_design_pass_v276.md) | 2026-11-12 | Design pass v276 — veredicto de [U] sobre las hojas del 4d; las 4 herramientas; 4d-2 v3 (2026-11-12, ~20:10) |
| [v277](next_crystallizer_design_pass_v277.md) | 2026-11-14 | Design pass v277 — informe y hojas del 4d-2 de [CC]; lectura de [R] (2026-11-13, entre 22:09 y 22:47) |
| [v278](next_crystallizer_design_pass_v278.md) | 2026-11-14 | Design pass v278 — veredicto de [U] sobre la rejilla del 4d-2 (V0, V1, V2, S1, S2) (2026-11-13, 22:47) |
| [v279](next_crystallizer_design_pass_v279.md) | 2026-11-14 | Design pass v279 — «procede»: cámara congelada y prompt del 4e (reparar datos) (2026-11-13, 23:14) |
| [v280](next_crystallizer_design_pass_v280.md) | 2026-11-14 | Design pass v280 — informe del 4e de [CC] (reparar datos con la cámara congelada); lectura de [R] sin las hojas (2026... |
| [v281](next_crystallizer_design_pass_v281.md) | 2026-11-14 | Design pass v281 — [R] mide y mira las hojas del 4e (`p4e.zip`) (2026-11-14, 00:32 en adelante) |
| [v282](next_crystallizer_design_pass_v282.md) | 2026-11-14 | Design pass v282 — crítica de [U] escena a escena al 4e (composición por planos de profundidad) (2026-11-14, 01:48) |
| [v283](next_crystallizer_design_pass_v283.md) | 2026-11-14 | Design pass v283 — mapa 4F anotado por [U], idea HD-2D aparcada (T26), prompt 4e-2 escrito (2026-11-14, tras el mensa... |
| [v284](next_crystallizer_design_pass_v284.md) | 2026-11-14 | Design pass v284 — aclaraciones de [U] (206, pasillo de 4), prompt 4e-2 corregido y análisis de T26 (idea HD-2D) (202... |
| [v285](next_crystallizer_design_pass_v285.md) | 2026-11-14 | Design pass v285 — informe del 4e-2 de CC (solo texto) y lectura de [R] (2026-11-14, tras el mensaje de las 12:28) |
| [v286](next_crystallizer_design_pass_v286.md) | 2026-11-14 | Design pass v286 — «guardar» (A109–A188 y T20–T26 pasan al documento de estado), hojas del 4e-2 vistas por [R] y prop... |
| [v287](next_crystallizer_design_pass_v287.md) | 2026-11-14 | Design pass v287 — [U] define «plano» (hotspot y bandas), propone 2 cámaras, rojo estructural deducido y «4 → 5» (202... |
| [v288](next_crystallizer_design_pass_v288.md) | 2026-11-14 | Design pass v288 — [U] acepta el paso 0 (prompt 4f), alpha / beta y estado de los PR (2026-11-14, tras el mensaje de... |
| [v289](next_crystallizer_design_pass_v289.md) | 2026-11-14 | Design pass v289 — informe del 4f de CC (planta y bandas) y lectura crítica de [R]; recomendación sobre la herramient... |
| [v290](next_crystallizer_design_pass_v290.md) | 2026-11-14 | Design pass v290 — veredictos de [U] sobre las hojas del 4f, hotspot redefinido, islas con bordes correctos y la 2.ª... |
| [v291](next_crystallizer_design_pass_v291.md) | 2026-11-14 | Design pass v291 — [U] confirma el 4g, responde las 4 preguntas y juzga 0214; prompt 4g escrito (2026-11-14, tras el... |
| [v292](next_crystallizer_design_pass_v292.md) | 2026-11-14 | Design pass v292 — informe del 4g de CC (Cam 5 real, hotspots, bordes, reparaciones) y lectura de [R] (2026-11-14, tr... |
| [v293](next_crystallizer_design_pass_v293.md) | 2026-11-15 | Design pass v293 — veredictos de [U] sobre el 4g, recortes del mapa del remake, F y 0143 «desde cero» y cambio de mét... |
| [v294](next_crystallizer_design_pass_v294.md) | 2026-11-15 | Design pass v294 — [U] responde a las preguntas del 4h: F (guardrail sólido, escalera–estatua–escalera contigua, calc... |
| [v295](next_crystallizer_design_pass_v295.md) | 2026-11-15 | Design pass v295 — informe del 4h leído, 0143 en PARADA (probable falso positivo de [R]) y profundidad del mapa contr... |
| [v296](next_crystallizer_design_pass_v296.md) | 2026-11-15 | Design pass v296 — veredictos de [U] sobre el 4h y su pregunta de rumbo: ¿este ejercicio nos acerca al Ancla? (2026-1... |
| [v297](next_crystallizer_design_pass_v297.md) | 2026-11-15 | Design pass v297 — [U] acepta cortar el pulido; prompt 5a (diff de reglas) (2026-11-15, tras el mensaje de las 00:46) |
| [v298](next_crystallizer_design_pass_v298.md) | 2026-11-15 | Design pass v298 — informe del 5a (diff de reglas) leído: qué trae el mapa viejo y qué no; Najimi piso 2 como juez (2... |
| [v299](next_crystallizer_design_pass_v299.md) | 2026-11-15 | Design pass v299 — [U] rechaza la propuesta del contrato de reglas y pide re-analizar: ¿dónde estamos? ¿necesitamos e... |
| [v300](next_crystallizer_design_pass_v300.md) | 2026-11-15 | Design pass v300 — [U] elige la opción 1; criterio «lo que depende de mis lecturas no es constructivo»; lectura del r... |
| [v301](next_crystallizer_design_pass_v301.md) | 2026-11-15 | Design pass v301 — «¿puede el método reproducir 2 habitaciones?»: receta M6 aplicada a una sala DQ3 (desierto) y a un... |
| [v302](next_crystallizer_design_pass_v302.md) | 2026-11-15 | Design pass v302 — DAC 84 rehecha MANIPULANDO LOS CONTROLES del visor (2026-11-15, tras el mensaje de [U] de las 12:42) |
| [v303](next_crystallizer_design_pass_v303.md) | 2026-11-15 | Design pass v303 — DAC 84 tras las 5 críticas de [U] (cámara, escala, horizonte, terrazas, «no parece DAC») (2026-11-... |
| [v304](next_crystallizer_design_pass_v304.md) | 2026-11-15 | next_crystallizer_design_pass_v304 — DAC 84 y 65 a 20° con los features de tipo de cuarto ENCENDIDOS; horizonte y ban... |
| [v305](next_crystallizer_design_pass_v305.md) | 2026-11-16 | next_crystallizer_design_pass_v305 — pase de JUICIO sobre las tomas existentes (sin construcción nueva) y cierre de l... |
| [v306](next_crystallizer_design_pass_v306.md) | 2026-11-16 | next_crystallizer_design_pass_v306 — Paso 1a ejecutado por CC (muros de `planes` a la mitad) y juicio de [R] contra l... |
| [v307](next_crystallizer_design_pass_v307.md) | 2026-11-16 | next_crystallizer_design_pass_v307 — reflexión sobre el juicio, ¿composición defendible hoy?, y GO de los Pasos 1b y... |
| [v308](next_crystallizer_design_pass_v308.md) | 2026-11-16 | next_crystallizer_design_pass_v308 — Pasos 1b (parada) y 1c (`stageBorder`): verificación, juicio y lo que queda — [R... |
| [v309](next_crystallizer_design_pass_v309.md) | 2026-11-16 | next_crystallizer_design_pass_v309 — Cuentas del S5, tu idea T26 y el dato de la Torre del Soñador, T42 diseñado como... |
| [v310](next_crystallizer_design_pass_v310.md) | 2026-11-16 | next_crystallizer_design_pass_v310 — T42: juicio completo del cierre de DAC — [R], 2026-11-16 |
| [v311](next_crystallizer_design_pass_v311.md) | 2026-11-16 | next_crystallizer_design_pass_v311 — T26 definida y congelada; calibración del juez preparada (P0/P1) — [R], 2026-11-... |
