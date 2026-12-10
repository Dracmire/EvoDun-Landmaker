<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v302.md | created_at: 2026-11-15T16:16:36.649349Z -->

# Design pass v302 — DAC 84 rehecha MANIPULANDO LOS CONTROLES del visor (2026-11-15, tras el mensaje de [U] de las 12:42)

Etiquetas: [U] usuario · [R] revisor (yo) · [CC] informe de CC · [Repo] código del repo (solo lectura, `e882c5c`). Sin imágenes de remakes en esta nota ni en el Proyecto: solo números. Las hojas (render DAC, bandas dibujadas, caminata, Cam 5) quedaron en el scratchpad y se enviaron solo a [U].

## 1. Qué pidió [U] (12:42)
V1 ≈ 7/10 y V2 ≈ 9,5/10 del desierto (AOK; solo la inclinación del camino no es correcta): NO se rehace. La DAC 84 es «un buen mundo cúbico 3D» pero 1/10 como HD-2D: escalones muy grandes, sin horizonte LOCAL dentro de la sala, faltan alturas más bajas y más distancia dentro de la misma sala; en 2D-HD el horizonte, las bandas y la profundidad son la norma: 25 %–40 % de la vista dedicada a ver más adelante. Pide: «re-intenta con DAC pero manipula los controles esta vez».

## 2. Método (todo en el scratchpad; repo solo lectura)
- Visor de trabajo = copia byte-idéntica del repo; hash de `src/ tools/ data/ index.html` `eddaee2972fe87fb` en el visor de trabajo y en el checkout (`e882c5c`, limpio), medido al final. Nada de `src/` tocado.
- Inventario de controles reales del panel Stage (DOM, 2026-11-15): `tilesPerH` 1,5–4; `heroFrac` 0,08–0,25; `vScale` 0,8–1,6; `exag` 1–2 (solo exagera); «Measures in H» (apagado deja libres `terH` 0,4–10 tiles y `subH` 0,05–0,5); border; frame; objects / volumes / orient / planes / props; Cam 1–7; arrastre vertical (pitch −15…+15) y con Shift (paneo). `heroScreen` NO es control del panel (lo declara el ejemplo): no se usó.
- Los controles se aplican por la UI real (deslizador con input + change; casilla; arrastre real del ratón para el pitch). Un control por pase, acumulativo; cada pase ×2 (hash del render igual).
- Criterios congelados ANTES de correr (`CRITERIOS_pase_v302.md`, sha256 en `CRITERIOS_v302.sha256`): H1 M5a ∈ [0,08; 0,17]; H2 Z1 ≥ 0,25 (Z1 = parte del alto del panel por encima de la banda HS); H3 peldaño máximo entre tiles transitables R1 ≤ 0,5 H; H4 muro W p95 ≤ 6,0 H; H5 tramo continuo de suelo transitable visible por encima de los pies del héroe ≥ 25 % del alto; H6 las 4 bandas en pantalla y FAR ≥ 10 % del alto; H7 M3a cerrado y M4 en cuadro; H8 forma intacta; H9 Cam 5 IoU ≥ 0,95 sin billboards; H10 hashes ×2 + caminata de 9 posiciones con H1 y H2 en las 9.
- Control del instrumento (A249): medido antes sobre V2 del desierto (referencia 9,5/10) y sobre la DAC por defecto. Tres enmiendas ANTES de cualquier pase con controles cambiados (E1: la cota superior de Z1 era invento mío, V2 da Z1 = 0,50; E2: R2 no discrimina, V2 da 3,47 H hacia tiles bloqueados fuera de la huella; E3: W no veía los muros de planes en DAC porque el anillo `nowalk` queda entre el suelo y el muro). Después, registro del plan, y cuatro correcciones propias (C1–C4, §7). Horas válidas: 15:59:07Z congelado · 16:02:10Z + E1–E3 · 16:06:16Z registro · 16:12:05Z C1–C3 · 16:12:11Z C4.
- Referencias externas de los umbrales: peldaños de la escalera de V2 0,3 / 0,6 / 0,9 H; alfombra del trono 1,05 H; muro de V2 3,0 H, pilares altos 3,85–5,05 H, verticales M10 3–6 H; banda M5a 0,08–0,17 (repo).

## 3. Instrumento sobre las referencias
| | V2 desierto (9,5/10) | DAC 84 por defecto (1/10) |
|---|---|---|
| R1 peldaño máx | 0 (camino plano) | 1,12 H (3,7 × el de V2) |
| Z1 | 0,50 | 0,356 |
| G tramo continuo | 0,304 | 0,146 |
| W p95 | 3,002 H (= su muro declarado de 3,0 H) | 5,00 H |
| FAR en pantalla | sí (0,21 del alto) | no |
| M5a | 0,0976 | 0,1378 |

## 4. Resultado por pase
| Pase | Controles (acumulados) | H1 M5a | H2 Z1 | H3 R1 máx | H4 W p95 | H5 G (G con huecos 0,25 u) | H6 FAR | H7 M3a / M4 | H9 IoU sin billboards | hash ×2 |
|---|---|---|---|---|---|---|---|---|---|---|
| P0 | por defecto (tilesPerH 2, heroFrac 0,14, vScale 1, Measures in H ON) | 0.1378 PASA | 0.356 PASA | 1.120 H FALLA | 5.00 H PASA | 0.146 FALLA | fuera FALLA | cerrado / en cuadro PASA | 0.9910 PASA (crudo 0.934) | 1d6b2a2a = |
| P1 | + tilesPerH 3 | 0.1397 PASA | 0.366 PASA | 1.120 H FALLA | 5.00 H PASA | 0.147 FALLA | fuera FALLA | ABIERTO / en cuadro FALLA | 0.9919 PASA (crudo 0.894) | be47da12 = |
| P2 | + Measures in H OFF, terH 3 tiles (1,0 H) | 0.1397 PASA | 0.366 PASA | 0.556 H FALLA | 4.00 H PASA | 0.170 FALLA | fuera FALLA | ABIERTO / en cuadro FALLA | 0.9918 PASA (crudo 0.894) | fab1d113 = |
| P3 | + heroFrac 0,10 | 0.1114 PASA | 0.494 PASA | 0.556 H FALLA | 4.00 H PASA | 0.144 FALLA | 0.161 PASA | ABIERTO / en cuadro FALLA | 0.9918 PASA (crudo 0.894) | faa0dc79 = |
| P4 | + pitch +9° (34°) | 0.0960 PASA | 0.522 PASA | 0.556 H FALLA | 4.00 H PASA | 0.145 FALLA | 0.239 PASA | ABIERTO / en cuadro FALLA | 0.9918 PASA (crudo 0.894) | e2e77f0c = |
| Q1 | tilesPerH 2,5 | 0.1378 PASA | 0.356 PASA | 1.120 H FALLA | 5.00 H PASA | 0.146 FALLA (0.247) | fuera FALLA | cerrado / en cuadro PASA | 0.9908 PASA (crudo 0.919) | 978deb61 = |
| Q2 | Q1 + Measures in H OFF, terH 2,2 tiles (0,88 H) | 0.1378 PASA | 0.356 PASA | 0.489 H PASA | 3.88 H PASA | 0.175 FALLA (0.296) | fuera FALLA | ABIERTO / en cuadro FALLA | 0.9917 PASA (crudo 0.919) | a2fd2dfd = |
| Q3 | Q2 + heroFrac 0,10 | 0.1055 PASA | 0.448 PASA | 0.489 H PASA | 3.88 H PASA | 0.143 FALLA (0.245) | 0.133 PASA | ABIERTO / en cuadro FALLA | 0.9917 PASA (crudo 0.919) | c161ec02 = |
| Q4 | Q3 + pitch +9° (34°) | 0.0889 PASA | 0.469 PASA | 0.489 H PASA | 3.88 H PASA | 0.142 FALLA (0.255) | 0.206 PASA | ABIERTO / en cuadro FALLA | 0.9917 PASA (crudo 0.919) | 9de29267 = |
| Q5 | Q4 + margen de ventana 48 | 0.0889 PASA | 0.469 PASA | 0.489 H PASA | 3.88 H PASA | 0.142 FALLA (0.255) | 0.206 PASA | cerrado / en cuadro PASA | 0.9917 PASA (crudo 0.919) | 3b537a46 = |
| Qb4 | rama alterna: tilesPerH 2, Measures in H OFF, terH 1,8 (0,9 H), heroFrac 0,10, pitch +9° | 0.0823 PASA | 0.411 PASA | 0.500 H PASA | 3.90 H PASA | 0.151 FALLA (0.267) | 0.167 PASA | cerrado / en cuadro PASA | 0.9917 PASA (crudo 0.934) | 444e5cc8 = |

H8 (forma intacta) PASA en todos: 283 tiles transitables, camino de 37 tiles con la misma cabeza y cola, meta en (49,5; 35,5) del mapa (tile 2744, terraza 2), 24 niveles. En Q5 el margen de ventana pasa la ventana de 77×72 a 125×120 (los índices cambian) y el hash de la máscara en COORDENADAS DE MAPA es el mismo que el de P0 y Q4 (`d3362c85…`). Lo único que cambia es la altura de la meta (9,76 → 5,38 tiles en Q4), que es lo que el control debe cambiar.
G con huecos de 0,25 u (columna G25u) se añadió al script DESPUÉS de P0–P4: P1–P4 no la tienen. El veredicto de H5 usa la definición congelada (huecos ≤ 6 px).

## 5. Qué hizo cada control (efecto medido, un control por pase)
- `tilesPerH` 3 (P1): no bajó nada de lo pedido (R1 1,12 H igual) y abrió M3a (el borde de la ventana entra en cuadro). Con 2,5 (Q1) M3a sigue cerrado mientras las terrazas son altas; al bajarlas (Q2) se abre; con 2 (Qb4) queda cerrado.
- «Measures in H» OFF + `terH` (P2 / Q2): baja el peldaño máximo de 1,12 H a 0,556 H (terH 3 tiles a tilesPerH 3) y a 0,489 H (terH 2,2 tiles a tilesPerH 2,5; 8 pares de peldaño = 0,556 × terH en H, 97 pares de 0,20–0,22 H del `subH`). Es el control que arregla los «escalones muy grandes». W p95 también baja (5,0 → 3,9 H).
- `heroFrac` 0,10 (P3 / Q3): pone la banda FAR en pantalla (de «fuera» a 0,13–0,16 del alto) y sube Z1 a 0,45–0,49.
- Pitch +9° (P4 / Q4): sube Z1 ~0,02 y mete niveles en FAR (0 → 6 niveles distintos); M5a baja a 0,089 (cerca del mínimo de la banda DQ3).
- Margen de ventana 48 (Q5; control de terreno, fuera del plan, probado al ver el choque de M3a): ventana 125×120, M3a cerrado y forma idéntica. M3a mide solo la columna del héroe: en el render aún se ve el borde de la ventana arriba a la derecha.
- H5 (G) no lo mueve ningún control en la posición por defecto (0,14–0,17): el tramo continuo lo cortan los contrahuellas de la escalera que el héroe tiene delante y un escalón de terraza (franjas de 8–14 px). Con huecos de 0,25 u el valor sería 0,26 (Q5: 0,255).

## 6. Caminata de 9 posiciones del camino de props (H10)
| | base P0 | Q5 | Qb4 |
|---|---|---|---|
| M5a (min–max) | 0,138–0,182 (k0 FALLA > 0,17) | 0,099–0,126 PASA | 0,099–0,124 PASA |
| Z1 (min–max) | 0,356–0,588 | 0,393–0,716 PASA | 0,393–0,687 PASA |
| meta en cuadro | 9/9 | 9/9 | 9/9 |
| M3a cerrado | 5/9 | 9/9 | 6/9 |
| G ≥ 0,25 (def. congelada) | 1/9 | 1/9 | 2/9 |
| hashes ×2 | — | iguales | iguales |
Para la caminata se usa el recurso del arnés `setHero` (follow = true, conserva el pitch arrastrado): el arrastre del pitch apaga `follow` en la UI, y el interruptor de follow pone pitchOff a 0 (`ui.js`); no es un camino de la UI.

## 7. Errores y correcciones propias de este pase
- P1 (tilesPerH 3) fue una mala elección mía: no mejoró nada y rompió M3a. Se reporta tal cual (la serie Q repite el control con otro valor, permitido una vez por el plan).
- Escribí que con Measures in H apagado los planos no seguirían a tilesPerH: era una inferencia de `ui.js` sin medir; medido (`probe_planes.js`) es FALSO (los planos siguen a tilesPerH). Corregido en C1.
- Dos encabezados de CRITERIOS traían horas escritas a ojo (16:2x): erróneas; corregido en C4.
- Mi chequeo de H8 era demasiado estricto (comparaba también la altura de la meta); corregido en C2.
- El criterio G (H5) falla y NO se reformuló; G25u / Gfar son INFO añadida después.

## 8. NO verificado / límites
- Que esto sea HD-2D: lo juzga [U] sobre las hojas (A248: los instrumentos no equivalen a su juicio). Las cifras solo dicen qué cambió.
- H5 no se cumple; no se probó la rampa en vez de escalera (`stairStyle`), ni `vScale` 0,8 (el plan solo lo permitía si H4 fallaba, y H4 pasa), ni `heroScreen`.
- Los muros de `planes` siguen altos (Wmax 4,27–4,3 H; las columnas oscuras de la izquierda): ningún control del panel los baja.
- El héroe queda pequeño (M5a 0,089 en Q5; 0,082 en Qb4, en el mínimo de la banda; las tomas de DQ3 miden 0,097–0,116).
- Un solo hotspot (héroe por defecto) para las cifras por pase; la caminata es de Q5, Qb4 y la base (no de P1–P4, Q1–Q4).
- Marcas ► / ◇ de abajo no están en el doc de estado: se pasan con «guardar».

## 9. Marcas (IDs correlativos desde A249 / T32)
► A249 · R1.3 · el instrumento v302 cuadra con la nota de [U]: en V2 (9,5/10) da R1 0, Z1 0,50, G 0,30 y W 3,0 H (= su muro); en la DAC por defecto da R1 1,12 H (3,7 × el peldaño de V2), G 0,15 y FAR fuera de pantalla; costó tres enmiendas previas a cualquier pase (cota de Z1 mía, R2 no discrimina, W no veía los muros de planes)
► A250 · R1.3 · con controles reales del visor y sin tocar `src/`, la DAC 84 (283 tiles, misma máscara en coordenadas de mapa, mismo camino y meta, hashes ×2) pasa de R1 1,12 a 0,49 H (Measures in H OFF + terH 2,2 tiles), de FAR fuera de pantalla a 0,21 del alto (heroFrac 0,10) y a Z1 0,47 (pitch +9°): cumple H1–H4 y H6–H9 y falla solo H5
► A251 · R1.3 · «más distancia» y «fondo cerrado» chocan en esta ventana: tilesPerH 3 abre M3a desde P1; con 2,5 solo sigue cerrado mientras las terrazas son altas; lo resuelven tilesPerH 2 (Qb4) o el margen de ventana 48 (Q5, ventana 125×120, forma idéntica, M3a cerrado en las 9 posiciones); M3a mide solo la columna del héroe (en el render aún se ve borde de ventana arriba a la derecha)
► A252 · R1.3 · H5 (suelo continuo ≥ 25 % del alto) no lo mueve ningún control en la posición por defecto (0,14–0,17; con huecos de 0,25 u daría 0,26): lo cortan los contrahuellas de la escalera que el héroe tiene delante; en la caminata solo k0 llega a 0,33 (1 de 9, como la base); los controles no cambian la geometría de la escalera
► A253 · R1.3 · caminata de 9 posiciones (Q5): M5a 0,099–0,126 y Z1 0,39–0,72 dentro de H1 y H2 en las 9, meta en cuadro 9/9, M3a cerrado 9/9, hashes ×2 iguales; la base fallaba H1 en k0 (M5a 0,182) y tenía M3a abierto desde k5
► A254 · R1.3 · «pasa el instrumento» sigue sin significar «HD-2D» (A248): el juicio es de [U]; errores míos de este pase: P1 tilesPerH 3 rompió M3a sin mejorar nada, afirmé sin medir que los planos no seguirían a tilesPerH (falso, medido), horas escritas a ojo y un chequeo H8 demasiado estricto; corregidos en CRITERIOS v302 (C1–C4)
◇ T32 · los contrahuellas de la escalera cortan el suelo continuo (H5): probar `stairStyle` = rampa (control de terreno, sin probar) como rama aparte; no seguida
◇ T33 · los muros de `planes` (3 H sobre el suelo más alto) dejan W p95 3,9 H y las columnas oscuras laterales; ningún control del panel los baja (`exag` solo exagera): candidata para CC, no seguida
◇ T34 · el arrastre de pitch apaga `follow` (el interruptor de follow pone pitchOff a 0): un pitch calibrado por escena necesita un campo del ejemplo o un preset; candidata para CC, no seguida
