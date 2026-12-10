<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v168.md | created_at: 2026-11-08T17:23:23.034821Z -->

# Design pass v168 — Paso 0 de M3b (Aurhea's Fountain) revisado y pedido de construcción (2026-11-08, ~14:50)

Etiquetas: [U] usuario · [R] revisor (yo) · [Ref] material de referencia · [Repo] código/docs en el repo · [CC] informe de CC.

## 1. Qué pasó
- [U] 14:19 pegó el informe del Paso 0 de M3b de CC (solo lectura; scripts de análisis en el scratchpad de CC, no en el repo). #78 (M2c) ya estaba mergeado (main 276d8f6; lo comprobé con `git fetch`). No hubo veto al orden (M3b antes de M2d).

## 2. Qué verifiqué
VERIFICADO por mí [Ref/Repo, `origin/main` 276d8f6]:
- El archivo del mapa viejo del Project/scratchpad es idéntico al del repo (`cmp`). Mapa en x 8–391, y 8–359 (384 × 352 px = 24 × 22 tiles de 16 px), rótulo gris desde la fila 372, 21 colores distintos en el mapa, 16 853 px azules = 65,8 tiles. CC tenía razón; mis «25 × 22» y «56 tiles» de antes eran una medida a ojo y quedan retiradas.
- Código: `fields.js:200` (`packFromRoles` devuelve `masks: {}`; `path`, `vegetation` y `poi` van a `fields`), `shape.js` (`S.water = masks.water || ceros`; `S.block = agua || void`), `stage.js` (`walkable` = `!S.block` y sin pocket 2/4), `planes.js` (solo se clasifican los tiles NO caminables: el agua es elegible para BACK, SIDE y FRONT; FRONT solo baja lo que está por encima del suelo más bajo). `O.features` está encendido por defecto: el agua se dibuja azul (overlay 0,95) sin tocar nada.
- Hallazgo propio sobre la rejilla: con solo tiles enteros dentro del mapa, la mejor rejilla de 16 px (menos tiles «mezclados» de agua) está en (x ≡ 0, y ≡ 6) mod 16 en coordenadas de la imagen, es decir (8, 14) respecto al origen del mapa: 0,0123 contra 0,0209 de la rejilla (8, 8) de CC y 0,0211 de la mediana. El mapa está desplazado medio tile en x y 6 px en y; (8, 8) parte cada tile. Con la buena salen 23 × 21 tiles enteros (483) y tiras parciales de borde que se descartan.

NO VERIFICADO: los conteos por clase de CC (228 / 169 / 75 / 29 / 16 / 11; suman 528 = 24 × 22 y son con la rejilla que ahora descarto); los tamaños de zona (tiles ×1 → ×2); las alturas y el orden BFS (CC dice que no corrió el visor); qué hace `planes` con el agua (nadie lo ha medido).

## 3. Decisiones [R] (ver `stage_m3_m3b_go.md`; [U] puede vetarlas)
1. Rejilla: la que minimiza los tiles mezclados, APRENDIDA por el script (búsqueda 16 × 16, solo tiles enteros), comprobada con una segunda señal (rocas o flores); `assert` mínimo < 0,7 × mediana. Es lo que M6 necesita.
2. Rocas de borde = tierra caminable; ancho de la península lo da el color.
3. Zonas por sectores con reglas geométricas escritas (península, norte, oeste, este, pradera sur); la senda es el rol `path`, no una zona; fundir trozos < 10 tiles ×2.
4. Árbol y arbusto: una clase, no bloqueada; el pack lleva solo `elevation`, `zone`, `path`, `poi` y el agua.
5. Agua como DATO del pack (opción 1 de CC; la 2, `pocket.js`, y la 3, `island`, descartadas: el pocket construye un entorno y aquí el lago ya está en el trazado); fuente integrada `aurhea` que fija `pack.masks.water`; `packFromRoles` y «Your images» no se tocan (R7). Elevación del agua baja pero > 0 (≤ 0 es void).
6. Alturas [hipótesis, una variante, se calibran en M4]: agua 0, tierra 1, península 1,5 H; H = 1 tile viejo = 2 tiles del visor.
7. PARADA tras el commit 2: medir `planes` con agua (BACK elevaría el lago hasta un muro de 3 H; riesgo real) antes de escribir ninguna regla. Si hace falta, commit 3 pedido aparte.
8. `regress` y los tres UI lentos UNA vez al final del commit 2 (el ejemplo nuevo toca `modes.js`; la excepción de «solo modo 3» no aplica).
- Sobre el riesgo del yaw que señala CC: con la ventana [pradera sur, península] el eje de la última zona va del portón de entrada al POI (regla de M3c), sin pasar por la rama degenerada; solo la península sola sin entrada va «parte baja → POI». No hay motivo para temer el corte del signo en este caso.

## 4. Abierto
- [U]: pegar `stage_m3_m3b_go.md` a CC; veto o visto bueno a las decisiones 1–8.
- Después de la parada: decidir la regla del agua en `planes` (commit 3) o que no hace falta; luego revisar el PR de M3b, M4 (toma emparejada) y, por mi propuesta, M2d y la pasada completa de cierre de M2.
- Pendiente de [U]: repo público → privado (sigue público); A vs B de alturas en M4; `stage-p2` al pulido; deuda M6 (el script de rejilla y color de M3b es su semilla); las copias del repo de `MVP.md` / `BRUJULA.md` se sincronizan al cierre de M2 y de M3.
