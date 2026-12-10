<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v304.md | created_at: 2026-11-15T23:43:53.776777Z -->

# next_crystallizer_design_pass_v304 — DAC 84 y 65 a 20° con los features de tipo de cuarto ENCENDIDOS; horizonte y bandas medidos — [R], 2026-11-15

Continúa v303 (A249–A259 y T32–T36 siguen SIN guardar en el Estado: [U] no ha dicho «guardar»). Marcas de esta nota: A260–A265, T37–T38. Siguiente ID libre: **A266 / T39**.

> **FE DE ERRATAS (añadida en v305, 2026-11-15 ~23:00; el resto del texto queda como se escribió).** (a) **A261 queda RETIRADA**: el clasificador DARK (max canal < 85) depende de la paleta; aplicado a DQ3 da 72–84 % «oscuro» en MID/FAR, igual que DAC, así que no distingue nada (ver A266 en v305). (b) **Los números de Diorama D1 (Pocket) NO son válidos**: en D1 la máscara de suelo salió vacía (plano gris sin props ni máscara de suelo); la fila D0/D1 y la caminata D1 no se pueden leer como medidas (ver A272 en v305). (c) Los umbrales P2–P4 de pasa/falla y la lectura de bandas por contenido quedan RETIRADOS como criterio; HZ queda solo como distribución a lo largo del camino. (d) Las marcas A260–A265 y T37–T38 siguen SIN guardar en el Estado.

## 1. Qué pidió [U] (20:16) y cómo se tradujo
1 → pitch 20° (Cam 6 + pitchOff −5). 2 → salas 84 (Ascension) y 65 (Cake). 3 → `subs` ≤ 2 (1 = prueba de topología), `terraces` ≤ 3. 4 → features de tipo de cuarto (Asc walls, Cake rings, Pocket) ENCENDIDOS. 5 → medir horizonte y bandas.
Criterios congelados ANTES de la matriz: `r2/CRITERIOS_pase_v304.md`, sha256 al congelar `f47eeae4…c315` (`CRITERIOS_v304.sha256`); enmiendas A1–A8 solo añadidas (hash final `dc2b1d19…64f3`, `CRITERIOS_v304_con_enmiendas.sha256`).

## 2. Hecho que cambia la lectura de v302/v303 (ya informado)
Al cargar una sala con `stageSetRooms` los tres features quedan en OFF aunque `dacAuto` esté en true; alternar `dacAuto` no los enciende. Todas las pasadas anteriores se renderizaron SIN Asc walls / Cake rings / Pocket. Encendidos por su casilla, la máscara transitable en coordenadas del mapa es IDÉNTICA (84: 283, 65: 715, 68: 134, mismo hash); lo que cambia es el render y, en Cake, los niveles (24 → 43).

## 3. Medidas nuevas (resumen; definiciones completas en los criterios)
Máscaras por diferencia de píxeles con/sin tinte (props OFF): M_walk (suelo transitable), M_top (cualquier cara superior), resto LIT/DARK (umbral max canal < 85). HZ_own (tramo continuo, huecos ≤ 0,25 u), HZ_glimpse (huecos ≤ 1,5 u), HZ_top (igual sobre M_top), A_g (distancia en H a esa fila, plano de los pies). Bandas: altura, % M_walk / top-solo / LIT / DARK, % de filas con cara superior en columna ancha, distancia p10–p90.
Referencias DQ3 manuales (±10 px, `sheets304/dq3_bands_ref.png`): 0202 HZ ≈ 0,41; 0137 HZ_own ≈ 0,19 y HZ_glimpse ≈ 0,35. Umbrales: derivación mía, no ley.

## 4. Resultados (35 renders, 0 errores de página, IoU Cam 5 ≥ 0,9899 en todos, ida y vuelta de estado verdadera en todos)
Tabla completa: `r2/out304/tabla_v304.txt` / `tabla_v304.json`. Extracto (P2 = HZ_glimpse ∈ [0,25; 0,60]; P3 = HZ_own ≥ 0,15; P4 = A_g ≥ 10 H; H3 = R1 ≤ 0,5 H; H7 = M3a cerrado):

| corrida | terr/subs/terH | tiles | HZ_own | HZ_gl | HZ_top | A_g H | R1 | P2 | P3 | P4 | H3 | H7 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 84 F0 (sin feature) | 5/3/1,3 | 283 | 0,25 | 0,25 | 0,26 | 10,6 | 0,48 | P | P | P | P | F |
| 84 F1 (Asc walls) | 5/3/1,3 | 283 | 0,25 | 0,25 | 0,26 | 10,6 | 0,48 | P | P | P | P | F |
| 84 T1c subs 2 | 5/2/0,95 | 283 | 0,24 | 0,24 | 0,26 | 10,2 | 0,45 | F | P | P | P | F |
| 84 T2c subs 1 | 5/1/0,7 | 283 | 0,23 | 0,23 | 0,24 | 9,5 | 0,47 | F | P | F | P | F |
| 84 T3c subs 2 + terr 3 | 3/2/0,95 | 339 | 0,21 | 0,21 | 0,23 | 8,4 | 0,45 | F | P | F | P | F |
| 84 T4c subs 1 + terr 3 | 3/1/0,7 | 339 | 0,20 | 0,20 | 0,21 | 7,7 | 0,47 | F | P | F | P | F |
| 84 FIN (T3c + ascHeight 0,75) | 3/2/0,95 | 339 | 0,21 | 0,21 | 0,23 | 8,4 | 0,45 | F | P | F | P | F |
| 65 F0 | 5/3/1,3 | 715 | 0,18 | 0,38 | 0,39 | 21,5 | 0,48 | P | P | P | P | F |
| 65 F1 (Cake rings) | 5/3/1,3 | 715 | 0,13 | 0,38 | 0,39 | 21,5 | 0,76 | P | F | P | F | F |
| 65 T1c subs 2 | 5/2/0,8 | 715 | 0,12 | 0,33 | 0,35 | 17,1 | 0,44 | P | F | P | P | F |
| 65 T2c subs 1 | 5/1/0,65 | 715 | 0,18 | 0,32 | 0,34 | 15,9 | 0,43 | P | P | P | P | F |
| 65 T3c subs 2 + terr 3 | 3/2/0,95 | 775 | 0,14 | 0,31 | 0,32 | 14,6 | 0,45 | P | F | P | P | F |
| 65 T4c subs 1 + terr 3 | 3/1/0,7 | 775 | 0,13 | 0,30 | 0,31 | 13,8 | 0,47 | P | F | P | P | F |
| 65 FIN (T3c + cakeCut quadrant) | 3/2/0,95 | 775 | 0,14 | 0,31 | 0,32 | 14,6 | 0,45 | P | F | P | P | F |
| 65 FINq (+ stageBorder Quebrada, extra) | 3/2/0,95 | 775 | 0,14 | 0,31 | 0,32 | 14,6 | 0,45 | P | F | P | P | **P** |
| 68 D0 / D1 (Diorama, extra; D1 INVÁLIDO, ver fe de erratas) | 5/3/1,3 | 134 | 0,18 / 0,11 | 0,18 / 0,11 | — | 4,8 / 3,4 | 0,19 | F | P/F | F | P | F |

P1 (pitch 20,0°), P5, H1, H2, H4, H9: PASA en todas. K3 (dos tomas): PASA en 65 (38 × 32 tiles = 25,3 × 21,3 H), FALLA en 84 (16,7–18,7 × 14 H) y 68. P6 (feature realmente puesto): PASA en todas las corridas con feature (diferencia de píxeles 19 % en 84-F1, 11 % en 65-F1, 90 % en el Pocket de 68; 2 % en 65-FIN, 4 % en 84-FIN).
Caminata de 9 posiciones (F0, FIN por sala y D1): H1 (M5a 0,099–0,166) y H2 (Z1 ≥ 0,398) PASAN en las 9, meta en cuadro en las 9; M3a abierto en las 9 de todas. hash×2 idénticos (hash6, hash5 y hash de máscara) en F0, FIN (ambas salas) y D1.
Selección FIN (regla de §6 con A7): terreno T3c en ambas salas; perilla 84 = `ascHeight` 0,75, 65 = `cakeCut` quadrant.

## 5. Hallazgos
- Los features SÍ se ven (hoja A): en 84 aparecen los muros bajos grises hacia la cámara (corte Zelda) y en 65 los anillos Cake alrededor del héroe; con `terraces` 3 los anillos casi desaparecen (niveles 55 → 22) y la sala queda plana (hoja B).
- El feature no mueve el horizonte: 84 HZ_glimpse 0,25 → 0,25; 65 0,38 → 0,38. En 65 los anillos cortan el suelo propio (HZ_own 0,18 → 0,13) y suben el peldaño (R1 0,48 → 0,76 H).
- Bandas por contenido: MID y FAR son mayormente DARK (84: 75 % / 74 %; 65: 42 % / 96 %): es la masa de roca de los tiles bloqueados (muros de hasta ≈ 3,9 H, W p95). El «horizonte» de DAC es su propio muro, no suelo ni arquitectura lejana como en 0202 (suelo hasta la fila 45 de 391). Las alturas de banda son las de DQ3 por construcción (FG 35 %, HS 25 %, MID 30 %, FAR 10 %); su contenido no.
- Depende de dónde esté el héroe: en la caminata HZ_glimpse recorre 0,11–0,80; cumple ≥ 0,25 en 4/9 posiciones (84) y 6/9 (65); en las 3 últimas posiciones de todas las corridas queda en 0,106 (solo el propio héroe). El punto de partida no es representativo.
- `terraces` 3 cambia la forma (84: 283 → 339 tiles y A_g 10,6 → 8,4 H; 65: 715 → 775). `subs` 2 con terraces 5 conserva la riqueza y pasa H3 con terH 0,95 / 0,8, pero viola «3 terrazas máximo».
- `ascGate` 3 no cambia el render en 84 (mismo hash que F1): control sin efecto en una sala sola. `ascHeight` y `cakeCut` sí cambian la imagen sin mover el horizonte.
- H7 (borde superior cerrado) FALLA en todas a 20°; `stageBorder` Quebrada lo cierra en 65 (FINq) y no en 84.

## 6. NO verificado
Referencias DQ3 medidas a ojo (±10 px, n = 2). DARK mezcla masa de roca y fondo (no se separan). A_g usa el plano de los pies (aprox.). Si «parece DAC»: sin criterio, lo juzga [U] con las hojas. La hipótesis del yaw por sala (T38) no está probada. Los umbrales P2–P4 son derivación mía.

## 7. Errores y desviaciones declaradas
Primer lanzamiento de la matriz falló por comillas del lanzador (se relanzó con un driver Python); `cakeCut` no es visible para Playwright (A5: valor + evento `change` por DOM); T1/T2 fallan P7 por diseño (A6); regla FIN enmendada antes de correrla (A7) porque el desempate literal elegía terraces 5; FINq es un extra (A8).

## 8. Marcas
► A260 · R1 · Con 20°, salas 84 y 65 y los features ENCENDIDOS por casilla la máscara transitable no cambia (283/715 tiles), el render sí (19 % / 11 % de píxeles), pero el horizonte no se mueve (HZ_glimpse 0,25 y 0,38 antes y después); en 65 los anillos Cake cortan el suelo propio (HZ_own 0,18 → 0,13) y suben el peldaño (R1 0,48 → 0,76 H)
► A261 [RETIRADA en v305 → A266] · R1 · Medida horizonte/bandas: MID y FAR de DAC son 42–96 % DARK (masa de roca de los bloqueados, hasta ≈ 3,9 H); el horizonte es su propio muro, no suelo lejano como en 0202
► A262 · R1 · El horizonte depende de la posición: en 9 posiciones HZ_glimpse 0,11–0,80, ≥ 0,25 solo en 4/9 (84) y 6/9 (65); las 3 últimas dan 0,106
► A263 · R1 · `terraces` 3 aplana la sala (65: 55 → 22 niveles, sin anillos visibles; 84: 283 → 339 tiles, A_g 10,6 → 8,4 H); `subs` 2 con terraces 5 conserva riqueza y pasa H3 con terH 0,8–0,95, pero rompe «3 terrazas máx»
► A264 · R1 · `ascGate` 3 no cambia el render en 84 (mismo hash que F1); `ascHeight` y `cakeCut` cambian la imagen sin mover el horizonte
► A265 · R1 · H7 falla en todas a 20° (borde superior abierto); `stageBorder` Quebrada lo cierra en 65 y no en 84
◇ T37 · idea · la masa DARK de los bloqueados domina MID/FAR: probar bajar su altura (exag / altura de bloqueados) o separarla del vacío, antes de seguir con perillas (sin probar)
◇ T38 · idea · hipótesis: el yaw por sala (`stageOrient`) deja al héroe mirando un muro al final del camino (HZ 0,106 en las últimas 3 posiciones); medir con `#t-stageOrient` apagado (sin probar)

## 9. Entregables (scratchpad)
`sheets304/`: `A_84_renders.png`, `A_84_clases.png`, `A_65_renders.png`, `A_65_clases.png`, `B_terreno.png`, `C_perillas.png`, `D_diorama.png`, `E_caminata_84.png`, `E_caminata_65.png`, `dq3_bands_ref.png`. Instrumento `r2/pass304.js` (+ `runmatrix.py`, `summ304.py`, `sheets304.py`), datos `r2/out304/`.
