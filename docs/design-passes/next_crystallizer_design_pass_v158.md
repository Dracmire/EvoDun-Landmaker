<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v158.md | created_at: 2026-11-08T01:46:30.137775Z -->

# Design pass v158 — delta de M1 revisado, Paso 0 de M3a revisado y la zonificación v53 reproducida (2026-11-07, ~23:15)

Etiquetas: [U] usuario · [R] revisor (yo) · [Ref] material de referencia · [Repo] código/docs en el repo · [CC] informe de CC.

## 1. Qué llegó
Informe de CC con (1) el delta de M1 en el PR #72 (d6bea67) y (2) el Paso 0 de M3a (solo lectura): diagnóstico de la sala 17 y lectura de Forest.

## 2. Delta de M1 (PR #72) — verificado [Repo, pr/72]
- 2 archivos, +48/−3: `CLAUDE.md` y `verifier.md`. La sección «Verification lanes» tiene: regress como DISPARADOR, lista cerrada de código compartido (derivada de `MODULES` en `tools/build.py` y de grep), módulos propios del modo 3, tabla módulo → tests, tests lentos en segundo plano, tabla de tiempos con «not measured».
- Hipótesis marcadas por CC: `floors`, `backdrop`, `volume` fuera de la lista (grep: solo los llama `ui.js` y entre ellos); algunos tests de la tabla «por nombre».
- Un ajuste que pido: la salvedad dice «the user decides» cuando un cambio en `ui.js` está guardado por `stageOn()` / `st.win` y la tabla de hashes OFF sale idéntica. Eso pone una decisión por PR en el usuario. Debe decidir el revisor ([R]) leyendo el diff, no el usuario. Mini-delta pedido a CC.
- El PR #72 y el #73 se mergean limpios entre sí (git merge-tree).

## 3. Paso 0 de M3a — lo que CC encontró y lo que corrijo
### A. Sala 17 (objetos que no cambian el canvas)
Causa [CC, medida con Playwright]: la lista `objects` de `dac_stage` se escribió para la yaw 180 del ejemplo; con «Orientation by room» la sala 17 usa yaw 0, un escalón de 4 H más cerca de la cámara tapa la zona, y la regla de visibilidad de S4a (`ownGround`, `objects.js:71`) los descarta. Con orient apagado sí cambian el canvas. No es un bug de código sino de datos. Decisión [R, default]: se deja como legado; M2d reemplaza las listas por reglas derivadas de las zonas.
### B. Forest
- CC: la imagen vieja es 681×368 (paleta de 45 colores); el mapa útil ocupa 416×368 = 26×23 tiles de 16 px (inferencia por dimensiones, no medición de la rejilla); sin agua ni desniveles; sin zonas naturales; sin elevación.
- CC dijo que la zonificación v53 «no está en el repo»: cierto, pero sí está en el Project (`hd2d_zoning_code.md`, `hd2d_recipes.md`, `hd2d_attempts_log.md`).
- VERIFICADO por mí (2026-11-07): la receta de v53 se reproduce con los archivos del repo. Los centros de color del k-means coinciden con los comentados en v53 (130,128,59; 148,142,64; 110,107,50; 79,77,38; 162,158,73); las componentes grandes salen con los mismos ids (1, 3, 29, 46) y tamaños (30787, 52299, 59913, 16422). Resultado en tiles viejos (26×23): valle 140, meseta NO 86, meseta SO 24, meseta N con la torre 142, talud / banda oscura 162, senderos 44. El script consolidado y la rejilla van en el pedido y los probé tal cual.
- Consecuencia: el hallazgo de M0 «el par no coincide del todo» no impide usar el mapa del remake: v53 lo usó como fuente de zonas, proyectado con thin-plate spline y 11 anclas (esquinas, torre, puerta, B, sendero sur). Las anclas caen donde deben en el mapa del remake (torre, puerta, arco B), vistas en la imagen [R].
- Las alturas por zona de v53 (valle y senderos 0, talud 0.3, mesetas 0.6, torre 3.5 H) son HIPÓTESIS [R] a ojo sobre capturas del remake; v52 ya anotaba que a 0.25–0.35 H la pared se lee sutil.
- Problema de unidades [R, NO verificado]: el visor mide terrazas de 2 H («Measures in H»), con sub-terrazas de 0.22 de terraza, así que el relieve de v53 (0.3 y 0.6 H) cae dentro de una terraza como 1–2 sub-pasos. Por eso el pedido pide dos variantes (A cercana a v53, B amplificada) y que CC reporte las alturas reales que quedan.
- Un riesgo conceptual que anoto: un mapa viejo no trae relieve. El relieve de M3a viene de v53 (zonas del remake + alturas supuestas), es decir, de anotación y no de una regla «relieve desde el trazado». Con M3 se prueban las reglas de render (rasgos 1–6) sobre un mapa viejo anotado, no la conversión automática del Norte. La regla «relieve desde el trazado» (rasgos 7 y 8: ribete → tarima, agua → pocket) sigue siendo post-MVP. Queda escrito en la brújula; la decisión de aceptar ese alcance es de [U].

## 4. Defaults [R] del pedido M3a (el usuario puede vetar)
Escala ×2 (H = 1 tile viejo = altura del héroe del SFC; 1:1 se revisa en M4 con la fracción del héroe); árboles bloqueados y sin sprite; alturas en dos variantes A/B; objetos de `dac_stage` como legado; fuente integrada para verlo en Pages sin subir archivos. Requiere #73 mergeado antes.

## 5. Lo que no verifiqué
Tiempos y «todo pasa» de CC; que las reglas del modo 3 se vean bien con alturas de Forest; que el cuantizador del visor dé ≥ 3 niveles en la variante A.

## 6. Abierto
Aurhea ↔ pond_peninsula (confirmar [U]); aceptar que M3 prueba reglas de render sobre un mapa anotado y no relieve automático (alcance); repo público o privado; merge de #72 (con mini-delta) y #73 por [U]; `MVP.md` / `BRUJULA.md` del repo desfasadas; M2c y M2d siguen pendientes (M2d reemplaza las listas a mano, incluida la yaw 180 de los objetos); pasada completa en el cierre de M2.
