<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v197.md | created_at: 2026-11-10T06:53:30.883953Z -->

# Design pass v197 — el 3D que funcionaba se descartó: registro, medición de billboards y regla del 30 % (2026-11-10, ~04:15)

Etiquetas: [U] usuario · [R] revisor (yo) · [Repo] código/docs en el repo · [CC] informe de CC.

## 1. Qué dijo [U] (03:49)
- Mi diagnóstico de v196 es equivocado: para el bosque había 7 capturas que dan perspectiva; con solo «bloques 2D» (billboards) esto se vuelve otra cosa, un 2D fácil en lugar del 3D. [U] ya advirtió varias veces que no se generan pilares solo con billboards, habló de los pilares y de cómo ganar altura sobre el 2D. Hay un salto de lógica de lo que se hizo (XY) a lo que se hizo ahora (ZZ) que descarta lo aprendido; la toma del bosque combinaba 3D y billboards y aquí el 3D queda oculto por completo; ¿no rompe esto 3 reglas de composición?
- NUEVA REGLA DICTADA: «queda estrictamente prohibido usar billboards que cubran más del 30 % de la pantalla».

## 2. Registro del Project (lo que [U] ya había dicho o yo ya había hecho)
- v13 (29 oct): [U] planteó HD-2D como «piso plano + billboards» (pilares «2D parados»). Superado dos días después.
- v75 (31 oct 04:31): [U] separa billboard puro (banderas, trono del rey) de objeto 3D genuino; el volumen se hace «subiendo celdas del terreno», sin primitivas nuevas.
- v76 (31 oct 04:49): [U] observa que el pilar billboard integra peor que el volumen. Mi regla revisada de v76 («lo duro/arquitectónico PUEDE ser billboard integrado», marcada «a confirmar») aflojó la advertencia: es mía, no de [U].
- v25 / v88 (octubre): mock T y mock de escenarios: el TRONO se resolvió con MAPA 0 a mano desde la captura SFC (18×12 tiles, `claude/hd2d_scen_code.md`, `scen_mock.py`), des-cizallado (pilar = base + altura), tarimas por nivel, pilares en VOLUMEN 3D, muro de fondo 3,4 H; solo banderas, estatuas, braseros, trono y NPC eran billboards.
- v180 / A010 (9 nov): receta de alturas de [U]: bloques a altura casi constante por nivel; pilares y paredes como objetos 3D calzados con el pitch.
- #84 (10 nov): `golden_throne` con el comentario «No verified old map for this room» (src/modes.js:256) aunque el MAPA 0 de v88 existía en el Project; valle plano de Forest B′ + tarjetas.
Conclusión: el salto de lógica es real y verificable: v88 (mapa + volúmenes) → #84 (valle plano + tarjetas). En el registro NO hay una decisión mía de abandonar el 3D: ocurrió como efecto de la regla «mismos campos» del pedido, de la fuente «Flat» sin celdas bloqueadas y de no preguntar. Es una omisión, no una decisión razonada. Corrijo mi v196: no era solo «falta de mapa»; había mapa, y las advertencias de [U] y mis propios mocks ya decían qué hacer.

## 3. Medición de billboards (probe propio, `probe_cover.js`, árbol de #84 = `main`, panel 1280 × 644)
Método: cuatro renders por ejemplo con `st.stage.objects`, `objectList` y `ribbonList`: (A) sin objetos, (B) solo billboards, (C) solo cintas, (D) ambos. Cobertura = fracción de píxeles que cambian respecto de A (umbral 3/255 por canal).
| Ejemplo | Billboards | Cintas | Billboards + cintas | Billboards sobre vacío | Billboards sobre terreno visible | Terreno visible tras billboards | Terreno visible tras ambos |
|---|---|---|---|---|---|---|---|
| golden_door (toma 1) | 64,8 % | 12,3 % | 75,7 % | 16,1 % | 48,7 % | 35,2 % | 24,3 % |
| golden_throne (toma 2) | 81,4 % | 31,0 % | 99,6 % | 6,7 % | 74,7 % | 18,6 % | 0,4 % |
- Ambas tomas superan el tope de 30 %, también la toma 1 aceptada: mi frase «la toma 1 aguanta porque los billboards solo la decoran» valía para la prueba de caminata, no para el presupuesto de cobertura. Aun descontando lo que tapa vacío, 48,7 % y 74,7 %.
- Límites: mide píxeles que cambian al quitar los billboards (no la superficie de sus sprites sin oclusión); un billboard del mismo color que el terreno bajo él no cuenta. No se midió otra posición del héroe ni otro panel. Las cintas (decals sobre el suelo) se informan aparte porque [U] habló de billboards; falta que [U] diga si cuentan.

## 4. Las «3 reglas de composición» (lectura mía; [U] confirma o corrige)
Rasgo 2 (planos: fondo alto / frente bajo): suelo y fondo del trono son tarjetas y dos bandas. Rasgo 3 (cierre: el vacío nunca se ve): al caminar asoma el vacío del borde del mapa. Rasgo 4 (marco lateral: pilares y columnas): son tarjetas, no geometría. La prueba de caminata de v195 mostró los tres fallos.

## 5. Documento de estado (artefacto 4dgFsmfo9Kg5oga4cVJdM6), solo contenido nuevo o mío
- Regla 9 (dictada, tope de 30 %) con la medición; Ganancias 6 corregida (toma 1 excede la regla 9); fila de «29–31 oct» en la auditoría; punto nuevo del diagnóstico («Se descartó el 3D que ya funcionaba»). Ancla, Estado vigente y Registro: sin tocar.

## 6. Pendientes (nada ejecutado)
- [U]: ¿las 3 reglas son 2, 3 y 4?; ¿las cintas cuentan para el 30 %?; qué hacer con la toma 1 (65 %): rehacerla bajo el tope o aceptarla como excepción documentada; el trono como MAPA 0 de v88 + volúmenes (propuesta [R], subordinada a [U]); `golden_throne` (rotular o quitar). Si [U] quiere, pedido a CC: lectura `billboardShare` en `tools/ui/m4c_golden.js` con tope 30 % como fallo, y el trono sobre el MAPA 0 de v88.
- Sin cambios: el Ancla v1 en 7 sugerencias; «guardar» (A013–A036); toma 3 en espera; T02; Pages #82; M5; M6; M2d; pasada de cierre completa.

► A036 · R1.2 · Regla dictada: billboards ≤ 30 % de la pantalla. Medido: 65 % en la toma 1 y 81 % en la toma 2 (terreno 3D visible 24 % y 0,4 %); el trono ya estaba resuelto en v88 como MAPA 0 + volúmenes 3D y #84 lo ignoró: el salto de lógica es verificable.
