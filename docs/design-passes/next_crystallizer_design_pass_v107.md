<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v107.md | created_at: 2026-11-03T16:39:46.955861Z -->

# v107 — Prompt del PASO 0 de S3 (3-nov)

## Entrada [U]
"ok, prompt" a la propuesta de v106 (PASO 0 comparativo: peldaños vs rampa propia).

## Hechos del código leídos para el prompt [Repo], VERIFICADO (leído, no ejecutado)
- `carveStairs` estilo peldaños (`stairStyle 0`, shape.js:560–719): cada huella es 1 tile de profundidad (`col(0,k)` por tile), `MAX_TREADS = 6`, alzada máxima por huella = `tread × subHeight` (reach); los niveles intermedios entre terrazas se insertan como "bridge levels".
- Cake: `cakeStep` 0.3 terH, `cakeLayers` 3, `cakePer` 1 tile (roomtypes.js:23). 3 × 0.3 coincide con la "versión simple" del usuario (3 peldaños de 0.3 por terraza) [R, inferencia].
- Cam 3 = ortográfica, pitch 50 (tan = 1.19), no pitch 40. Cam 6 = perspectiva FOV 30, pitch 25 (tan = 0.466). Las capturas `s2a_ramp_cam3_*` son Cam 3.
- "Peldaños" del usuario es ambiguo entre `stairStyle 0` y la pieza de Cake: el PASO 0 mide ambas (A1, A2).

## Lo que el prompt pide medir
A. orientación de las transiciones reales (hacia la cámara / alejándose / lateral) y cuántas conexiones del árbol tienen al menos un pase no "hacia la cámara": es el dato que decide si una regla de orientación basta.
B. verificar mi regla de visibilidad con la cámara real (perspectiva, 3 filas de pantalla).
C. candidatos A1 (stairStyle 0), A2 (peldaños de Cake sueltos), B (rampa propia: contrato de datos, B1 elegir pase por orientación, B2 elemento estilizado, solo datos).
D. pie del héroe sobre cada tramo. E. capturas Cam 6 y Cam 3 × 3 orientaciones. F. tabla de decisión.

## Supuesto abierto (para el usuario)
Cámara fija en el modo 3. Una regla de orientación solo vale si el juego no rota la cámara. NO VERIFICADO; el prompt pide a CC que diga qué asume el repo.

## Hipótesis mía [R], NO VERIFICADA
A terH 4, ningún tramo de huellas de 1 tile que suba hacia la cámara se verá a Cam 6; a terH 1–2 sí cabrían. Lo mide A/C.

Archivo del prompt: `claude/stage_m3_s3_prompt.md`.
