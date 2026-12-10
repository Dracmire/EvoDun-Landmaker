<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v303.md | created_at: 2026-11-15T18:04:05.178771Z -->

# Design pass v303 — DAC 84 tras las 5 críticas de [U] (cámara, escala, horizonte, terrazas, «no parece DAC») (2026-11-15, escrita 15:04 hora local; criterios congelados 14:50 local = 17:50:13Z)

Etiquetas: [U] usuario · [R] revisor (yo) · [Repo] código en el repo (solo lectura, e882c5c).

## 1. Qué llegó (14:42)
[U] sobre Q5 (v302): «se ve mejor, pero…» (1) ¿cámara 6? «mucho más top down»; (2) la escala es distinta: 0137 y 0202 son UN room con 2 tomas y espacio para perderse en la perspectiva → «podrías tomar más muestras en una sola imagen, y eso no pasa en DAC»; (3) ¿existe el horizonte? se ve el room del lado (cumple el «glimpse»), pero el nivel de perspectiva no llega; superpuesto con DQ3, ángulos y horizonte son «más isométricos»; (4) «baja las sub-terrazas a 1 o 2 y las terrazas a 2 o 3»; (5) «este visor no parece DAC, parece terraza normal».

## 2. VERIFICADO
- **Q5 no era Cam 6 tal cual**: el JSON de Q5 (`out302/q5_c.json`) dice preset `stage` + `pitchOff` 9 = **34°**. El +9° lo añadí yo (P4/Q4), tomando de v301 «tomas ≈ 33–35°»; esa cifra venía del salón del trono (v29, otra escena, FOV supuesto). Error mío; [U] tenía razón.
- **Pitch de las tomas de ESTA sala** (por escorzo, recortes ×5): elipse interior del hexagrama de 0137 ≈ 360 × 140 px → 0,39 → **≈ 23°**; placa del hexagrama de 0137 y 0202 ≈ 0,39–0,41 → 23–24°; v272 ya había medido ≈ 20° (0206). ±5°, n = 2, tomas borrosas. Cam 6 = 25° cae dentro; 34° (sen = 0,56 vs 0,39) no.
- Cámara validada de las tomas en v269–v279: Cam 6 sin arrastre, `tilesPerH` 1,5, `heroFrac` 0,08–0,12.
- Entorno: `src/ tools/ data/ index.html` del visor de trabajo idénticos al checkout e882c5c (al inicio y al final); 0 errores de página.
- Criterios congelados `CRITERIOS_pase_v303.md` 17:50:13Z (sha256 `3385f3b0…42c5`), antes de correr; enmiendas A1–A3 añadidas después (sha256 `9a05d224…10f9`).

## 3. Resultados (sala 84 salvo C65/C85; Cam 6; panel 1280 × 720; todos con hash ×2 iguales)
| Pase | Controles | K1 pitch | K2 A (H) | K3 caja (H) | M5a | Z1 | R1 máx | W p95 | G | FAR | M3a/M4 | H8 forma | IoU |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Q5 (v302) | 34° (arrastre +9°), tph 2,5 | 34 ✗ | – | – | 0,089 | 0,469 | 0,489 | 3,88 | 0,142 | 0,206 | cerrado/sí | ✓ | 0,9917 |
| V0 | Cam 6 tal cual, tph 2,5 | 25 ✓ | 6,5 ✗ | 10,0 × 8,4 ✗ | 0,106 ✓ | 0,448 ✓ | 0,489 ✓ | 3,88 ✓ | 0,143 ✗ | 0,133 ✓ | **abierto**/sí ✗ | ✓ | 0,9917 |
| V1 | V0 + pitch −5° | 20 ✓ | 7,3 ✗ | 10,0 × 8,4 ✗ | 0,122 ✓ | 0,432 ✓ | 0,489 ✓ | 3,88 ✓ | 0,144 ✗ | 0,072 ✗ | abierto/sí ✗ | ✓ | 0,9917 |
| V2 | V0 con tilesPerH 1,5 y terH 1,32 (0,88 H) | 25 ✓ | 9,8 ✗ (≈10) | 16,7 × 14,0 ✗ | 0,099 ✓ | 0,396 ✓ | 0,481 ✓ | 3,87 ✓ | 0,175 ✗ (0,29 con huecos) | 0,100 ✓ | cerrado/sí ✓ | **✓** (283, `d3362c85`, camino 37, meta igual) | 0,9917 |
| V3 | V2 + subs 2 | 25 ✓ | 10,5 ✓ | 16,7 × 14,0 ✗ | 0,099 | 0,396 | **0,619 ✗** | 3,87 | 0,206 ✗ | 0,100 | cerrado/sí | máscara igual, **meta +1 tile, camino 38 ✗** | 0,9919 |
| V4 | V3 + terraces 3 | 25 ✓ | 8,5 ✗ | 18,7 × 14,0 ✗ | 0,099 | 0,396 | 0,619 ✗ (R2 1,12) | 3,25 | 0,159 ✗ | 0,100 | cerrado/sí | **283→339 tiles ✗** | 0,9942 |
| V4b | V4 + terH 0,99 tiles | 25 ✓ | 8,3 ✗ | 18,7 × 14,0 ✗ | 0,099 | 0,396 | 0,476 ✓ | 3,19 | 0,159 ✗ | 0,100 | cerrado/sí | 339 tiles, meta (204,5; 91,5), camino 42 ✗ | 0,9932 |
| V5 | V2 + subs 1 + terraces 2 | 25 ✓ | 9,8 ✗ | 18,7 × 14,7 ✗ | 0,099 | 0,396 | 0,867 ✗ | 3,87 | 0,116 ✗ | 0,100 | cerrado/sí | 329 tiles ✗ | 0,9950 |
| V5b | V5 + terH 0,68 tiles | 25 ✓ | 8,5 ✗ | 18,7 × 14,7 ✗ | 0,099 | 0,396 | 0,467 ✓ | 3,47 | 0,116 ✗ (0,26) | 0,100 | cerrado/sí | 329 tiles, meta (193,5; 103,5) ✗ | 0,9948 |
| V6 | V2 + stageBorder Quebrada | = V2 | = V2 | = V2 | = V2 | = V2 | = V2 | = V2 | = V2 | = V2 | = V2 | ✓ intacta | 0,9923 |
| V7 | V2 + stageBorder Island | = V2 | = V2 | = V2 | = V2 | = V2 | = V2 | = V2 | = V2 | = V2 | = V2 | ✓ intacta | 0,9930 |
| C65 (Cake) | controles de V2 | 25 ✓ | **19,1 ✓** | **24,7 × 20,7 ✓** | 0,099 ✓ | 0,396 ✓ | 0,481 ✓ | 3,39 ✓ | 0,155 ✗ (Gfar 0,44) | 0,100 ✓ | cerrado/sí | n/a (715 tiles) | 0,9911 |
| C85 (Cake) | ídem | 25 ✓ | **12,8 ✓** | **30,0 × 22,7 ✓** | 0,099 ✓ | 0,396 ✓ | 0,481 ✓ | 3,19 ✓ | 0,124 ✗ (Gfar 0,35) | 0,100 ✓ | cerrado/sí | n/a (625 tiles) | 0,9892 |
Caminata de 9 posiciones sobre el camino (V0, V2, C65): H1 (0,099–0,144) y H2 (Z1 0,40–0,75) en las 9; meta en cuadro 9/9; M3a cerrado 9/9 en V2, 0/9 en V0, 7/9 en C65. Todas las hojas: `sheets303/A…D`.

## 4. Lectura [R]
- **Cámara**: Cam 6 sin arrastre (25°) está en el rango medido de las tomas; Q5 (34°) no. V1 (20°) también pasa K1 pero pierde FAR en panel (0,072) y deja M3a abierto.
- **Escala**: la sala 84 es una **Ascension** (tipo 3) y su caja transitable mide 25 × 21 tiles = **10,0 × 8,4 H a tph 2,5** (menos que un solo cuadro de héroe-follow: 17,8 × 10 H a heroFrac 0,10) y 16,7 × 14,0 H a tph 1,5 (el mínimo). Con el control `tilesPerH` NO alcanza la regla de «dos tomas» (K3). Entre las 17 salas de la ventana, solo las **Cake** (65, 83, 85, 79, 82) la alcanzan a tph 1,5; en C65 y C85 pasan K1–K3 y se ve suelo hasta 19 H / 13 H por delante. El tamaño real de la sala F de DQ3 en H NO está medido: K3 es mi lectura de «dos tomas».
- **Horizonte**: en la sala 84 el suelo transitable por delante llega a 6,5–10,5 H (DQ3 0202 ≈ 22 H por proyección inversa, ±40 %); H5 (G ≥ 0,25 continuo) falla en TODAS las variantes, incluidas las Cake (la escalera corta el tramo: 4,2 H continuo en C65, 0,44 con huecos).
- **subs / terraces** son parámetros de GENERACIÓN, no de aspecto: subs 2 mueve la meta 1 tile; terraces 3 cambia la forma (283 → 339 tiles); terraces 2 + subs 1 → 329 tiles y la meta se va (−9, +11). Además, menos sub-terrazas = peldaño más alto (R1 0,48 → 0,62–0,87 H): hay que bajar `terH` (0,99 / 0,68 tiles) para H3, y con terraces 2 / subs 1 el relieve se aplana mucho (V5b: meseta blanca sobre plano verde, 7 niveles). Visualmente V4b queda más limpio que V2; V5b pierde casi todo el relieve (juzga [U]).
- **«Parece DAC»**: sin medida. `stageBorder` es solo visual (números = V2); en la ventana de la sala 84 el efecto es pequeño. Los mocks T (hoja D) muestran sala aislada sobre fondo oscuro con camino/meta; el Stage dibuja el mundo coloreado por nivel con las salas vecinas visibles, que es lo que [U] lee como «terraza normal». No lo resolví.

## 5. Errores propios
1. +9° de pitch (sin respaldo en estas tomas). 2. tilesPerH 2,5 en Q5, elegido para cerrar M3a, achicó la sala a 10 × 8 H sin que yo midiera la caja contra el cuadro. 3. K3 (escrito antes de correr) falló en todas las variantes de la sala 84: es un hallazgo, no un fallo del criterio, pero su umbral es mío y no está medido contra DQ3. 4. V4b/V5b y la rama C son pases fuera del orden congelado (A1, A2). 5. No probé Cam 4 (ortográfica 28°) ni Cam 1 para la lectura «más isométrico» de [U].

## 6. NO verificado
Parecido con DQ3 en perspectiva/horizonte (solo medidas parciales: pitch por escorzo n = 2, A por proyección inversa con FOV supuesto); el tamaño de la sala F de DQ3 en H; la superposición que sugirió [U] (no la hice); que Cam 6 FOV 30 sea el de la toma; la identidad DAC; la sala 84 con 2–3 salas en la ventana (`stageSetRooms`); cualquier generalización a otras salas.

## 7. Marcas
► A255 · R1 · Q5 usó Cam 6 + arrastre +9° (34°), error mío; las tomas 0137/0202 miden ≈ 23° por escorzo del hexagrama (±5°, n = 2; v272 ≈ 20°); Cam 6 tal cual (25°) cae en el rango
► A256 · R1 · Con Cam 6 tal cual y tilesPerH 1,5 (V2) la sala 84 pasa K1, H1–H4, H6, H7, H9 y mantiene la forma (283 tiles, mismo hash), pero falla K2 (A 9,8 H), K3 (16,7 × 14,0 H vs 20 × 17,8) y H5 (G 0,175)
► A257 · R1 · La sala 84 es Ascension y mide 10,0 × 8,4 H a tph 2,5: menos que un cuadro; ni con tph 1,5 alcanza «dos tomas»; solo las Cake (65, 83, 85, 79, 82) la alcanzan, y C65/C85 pasan K1–K3 (A 19,1 / 12,8 H)
► A258 · R1 · `subs` y `terraces` cambian la generación (meta +1 tile con subs 2; 283→339 tiles con terraces 3; 329 con terraces 2) y suben el peldaño (R1 hasta 0,87 H): hay que compensar con `terH`
► A259 · R1 · `stageBorder` (Quebrada/Island) es solo visual (cifras idénticas a V2) y con poco efecto en la ventana de 84: no resuelve «parece terraza normal», que sigue sin medida
◇ T35 · idea · «parece DAC» pide su propia medida: los mocks T son sala aislada sobre fondo oscuro con camino y meta; el Stage muestra el mundo coloreado con vecinos; candidato: % del panel con terreno fuera de la sala
◇ T36 · idea · ventana de 2–3 salas encadenadas (`stageSetRooms([a, b, c])`) como alternativa a una sala Cake grande para K3, conservando el camino DAC (sin probar)

## 8. Para decidir [U]
(a) ¿Cam 6 sin arrastre (25°) o 20°? (b) ¿Escala: seguir con la sala 84 (Ascension, pequeña) o una Cake (65/85) o una ventana de varias salas? (c) ¿terraces/subs: aceptas que cambien la forma de la sala (V4b) o quieres la forma de 84 intacta (solo subs 2 = V3, que además necesitaría bajar terH; esa combinación no se corrió)? (d) ¿Probar Cam 4 (ortográfica 28°) por la lectura «más isométrico»? (e) ¿Qué rasgo hace que algo «parezca DAC» para ti (fondo oscuro, aislamiento, camino marcado, columnas laterales)?
