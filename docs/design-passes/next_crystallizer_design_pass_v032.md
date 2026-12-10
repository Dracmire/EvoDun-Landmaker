<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v32.md | created_at: 2026-10-30T03:23:17.701187Z -->

# Design pass v32 — Paso A: mapa RPG viejo (DQ III) vs nuestro DAC, puntos ciegos

Scripts desechables: `compare_dac.py`, `compare_dac2.py` (resultados en `conv/compare_dac.json`, `conv/compare_dac2.json`). Mismas métricas del piloto sobre la máscara caminable. DQ III: castillo (ruta escaleras→rey), cueva (escaleras→cámara inferior), torre (escaleras→jefe). DAC: tres cadenas de 5 salas del K1 (nodos 0–4, 9–13, 30–34; la 20–24 falló por un índice, no se rehízo).

## Resultados (VERIFICADO: medidos sobre las máscaras)
| Métrica | DQ castillo | DQ cueva | DQ torre | DAC cadenas |
|---|---|---|---|---|
| ancho local mediano (tiles) | 3 (máx 24) | 2 (máx 18) | 4 (máx 10) | 25–44 (máx 66–95) |
| distancia a muro ≤5 (% del caminable) | 100 | 100 | 100 | 38–57 |
| ruta: distancia mediana a muro | 4 | 1 | 1 | 5.7–12 |
| pantalla SNES 16×14: fracción caminable (mediana, en ruta) | 0.52 | 0.31 | 0.44 | 0.88–1.00 |
| ruta: tramo recto mediano (celdas) | 26 | 2 | 11 | 1–2 |
| ruta: % en tramos ≥5 | 100 | 90 | 100 | 58–62 |
| rasgos autorados a ≤3 de la ruta, por 100 celdas de ruta | 7.4 | 4.3 | 41.7 | — (solo eventos estructurales: 3.5–6.4) |
| clases de rasgo distintas | 7 | 5 | 3 | 0 (solo tipo de sala Cake/Asc/Dio) |
| % caminable en el bbox | 39 | 30 | 28 | 36–68 |

Por tipo de sala DAC (ancho local mediano): Asc 8–16; Cake 13–24; Dio 22–37. DQ: pasillos 2–4, sala grande 7–24.

## Puntos ciegos (lectura; B1–B7 salen de la tabla, la explicación de cada uno es hipótesis)
- **B1 Sin unidad de escala del personaje**: el DAC no define cuántas celdas ocupa un héroe. En unidades de héroe, con la expansión del remake (castillo ×2.4, torre ×1.9, cueva ×1.9) el ancho mediano DQ queda en ≈7.2 / 7.6 / 3.8 anchos de héroe; el DAC en ≈36–63 (si la celda DAC = 1/0.7 héroes, supuesto de los mocks). Es 4–15× más ancho que un hub 2D-HD. NO verificado: puede ser intencional si la celda DAC es de grilla táctica; se necesita definir la unidad.
- **B2 Sin recinto**: toda ruta DQ va a ≤5 celdas de un muro; la DAC solo 26–46 % del tiempo. El DAC es campo abierto; el 2D-HD es bolsillo cerrado con backdrop (en los mocks el cierre lo pone el conversor, no el generador).
- **B3 Sin contenido autorado**: DQ pone puertas, escaleras, luces, props, parterres, agua, NPC (3–7 clases; 4–42 rasgos por 100 celdas de ruta). El DAC solo tiene eventos estructurales (cambios de sala, dioramas) y ninguna clase de rasgo. Es el hueco que L5 y la re-población tienen que llenar.
- **B4 Sin geometría axial/intencional de ruta**: rutas DQ = pocas patas rectas largas (castillo 26, torre 11; cueva 2 pero 90 % en tramos ≥5); rutas DAC = diagonales/curvas por celdas (mediana 1–2). La ruta DQ es una cadena de patas con intención; la DAC, un trazo orgánico.
- **B5 Sin semántica de dirección de vista**: DQ distingue norte (cara de muro, alta) y sur (corona, baja): lo conserva el conversor. DAC no distingue lados; el backdrop obligatorio y el borde sur bajo tienen que decidirse por el rol y la cámara.
- **B6 Roles de espacio sin contraste de escala**: DQ mezcla pasillos 2–4, salas ~7–24 y puertas; el DAC tiene tipos (Cake/Asc/Dio) pero casi del mismo orden (mediana 20–24, salvo Asc), y no están ligados a hub/ruta/umbral/bolsillo, que es el eje del factor de expansión (v27).
- **B7 Sin muro como espesor/puerta**: en DQ las salas se conectan por puertas en muros; en el DAC por adyacencia abierta o rampas. No hay puerta (umbral) como elemento.

## Qué implica para el plan
- El generador debe emitir un MAPA 0 con: escala de héroe, recinto (muros/backdrop), roles hub/ruta/umbral/bolsillo con tamaños contrastados, patas rectas de ruta, y clases de rasgo. DAC puede aportar la topología (cadena de bolsillos), no la geometría.
- Estas métricas pasan a ser **objetivos medibles del contrato** (ancho local por rol, % ruta ≤5 de muro, fracción caminable por pantalla, rasgos por 100 celdas, longitud de pata recta).

## No verificado
- Comparación con una sola ruta por mapa DQ y 3 cadenas DAC; la cadena 20–24 no corrió.
- Métricas de pantalla SNES miden mapas completos, no la vista que ve el jugador.
- Que lo que falta al DAC sea un defecto y no una decisión de diseño para SRPG táctico.
