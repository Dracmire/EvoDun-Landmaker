<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v249.md | created_at: 2026-11-12T05:03:50.034269Z -->

# Design pass v249 — Informe de CC del Paso 3e (la sombra es suelo) y revisión de [R] (2026-11-12, 03:05)

Etiquetas: [U] usuario · [R] revisor (yo) · [Repo] código o docs en el repo · [CC] informe de CC.
Nota: [U] pegó el informe de CC sin decir nada; se entiende que dio el OK a tocar R2 solo en sombras (el 3e se pegó).

## 1. Informe de CC del Paso 3e (intento 6) [CC]
Copia limpia de `main` (e882c5c); sin `src/`; sin repo ni ramas; sin pie de atribución. ~35 min. V4 queda provisional (`zones.png` `2e1dbd0e…`).
- Regla de sombra (una sola, medida; plantilla de suelo = mediana pixel a pixel de los 438 tiles de suelo de R2): correlación de textura con la plantilla ≥ 0,611 (punto medio del mayor intervalo vacío entre los 1418 tiles no transitables: 0,379 … 0,843); razón de luminancia < 0,98 (el suelo transitable tiene ≥ 0,98); cromaticidad ≤ 0,06 (máximo de candidatos 0,044). Sin listas de tiles.
- 84 tiles pasan de muro a suelo: 15 sombras de columna (tiles 31 y 33 de las filas 36 / 40 / 44 y la franja de la col 29, filas 35–45) y 69 sombras de muro o pilastra; 0 dudosos. Tres niveles de sombra: razón 0,72 (64 tiles), 0,70 (10), 0,86 (10). Falsos positivos 0 (vistos sobre el recorte; hoja `p3e_sombras.png`).
- El «paso» 7↔6 del 3c (filas 30–32, col 31) era una franja de sombra: con las sombras como suelo es suelo común y la regla de paso queda sin función en este mapa.
- R3 como en el 3c (huella exacta del sprite, 2×2 del visor); las 2 antorchas siguen leídas como columnas (error de la Parte B).
- Pack V5: `zones.png` `094cf153…`; `manifest.json` `f5bf7a4b…` (cambia `maxnode`); `path.png` `be1c17e5…`; `height.png` `eba9ba32…` sin cambio. Transitable 2380 tiles del visor.
- H pasa de 10 a 9 salas (la erosión ya no parte las franjas de sombra): 1→1, 2/3/6→2 (salón este, una sola sala), 4→3, 5→4, 7→5, 8→6, 9→7, 10→9. El brazo noroeste de la sala norte (toma 0143) pasa a ser la sala 8 y queda fuera de la ruta.
- Ruta global plaza → meta: existe, 105 tiles del visor (52,5 viejos); ruta ∩ sprites de columna = ∅ (0 de 6 tiles de sprite dorado y 0 de 4 de pilastras leídas como columnas); salas 1 → 2 → 5 → 7 → 9; pasa por la col vieja 29 (franja entre el muro y la primera fila de columnas) de la fila 34 a la 46 (la fila 45 solo tiene 29–32 de suelo).
- V2 sobre V5 (ventana por ruta), `dir / yaw / why` antes → después: c156, m206, x149 (sala 7) Z 0 entry → exit [5,7,9] yaw 0; n137 (9) Hub 0 → X 270 entry → POI goal; e202 (5) Z 0 → Hub 0 entry → exit [2,5,7]; h204 (2) X 90 → Z 0 entry → exit [1,2,5]; p214 igual; n143 (8) pierde el flujo (sala fuera de la ruta; ventana [8], degenerado Hub 90). Cambian las 8 imágenes (hashes en el informe).
- Lecturas con el rojo apagado, V4+V2 → V5 → V5+V2 (remake): x149 verde 29,4 → 47,6 → 34,4 (34–38), azul 36,8, orientación X (X); c156 33,4 → 40,1 → 38,9 (48), azul 31,2 (17), sala (Z); n143 25 → 36,9 → 38,3 (43), azul 55,5 (35), sala (sala); e202 23,9 → 25,2 → 25,2 (42), azul 40,8 (13), sala (sala); m206 / h204 / p214 sin capas. Billboards ≤ 4,9 %. Continuidad 1. Escaleras 0. Posición del héroe 0,35–0,56 (x149: 0,35; remake ~0,8).
- Héroe (a mano en el 3a; ajustado al tile transitable más cercano, distancia 0): n143 (12,17) alta; n137 (12,27) baja; c156 (16,22) alta; m206 (24,22) media; x149 (10,22) baja; e202 (29,31) media; h204 (37,31) media; p214 (47,18) baja. e202 queda en la sala 5 nueva (7 vieja), en la garganta de 1 tile viejo al norte del paso; el minimapa de 0202 pone la flecha mirando al sur, sobre el grupo de 4 puntos de las columnas, al norte del paso (±1 tile; no confirmado). No se parece a la terraza del remake (~18 H).
- Diferencias: el paso era sombra (sin clasificar); H 10 → 9 y n143 fuera de la ruta (b); héroe de e202 en corredor (b: falta una regla de posición); 2 antorchas como columnas (c); col 29 como ruta (sin clasificar: ¿se camina allí?); escaleras (a), fondo (e), cofres (c), colores (d).
- PARADAS: ninguna. NO probó: caminatas, la col 29 en el juego, reparar n143, lecturas con remake para m206 / h204 / p214.

## 2. Revisión de [R]
VERIFICADO (con el texto del informe y con `zoom_columnas.png` de v248):
- Aritmética: (0,379 + 0,843) / 2 = 0,611; 64 + 10 + 10 = 84; 15 + 69 = 84.
- Incoherencia menor: «15 sombras de columna» no cuadra con 6 tiles (3 filas × cols 31 y 33) + 11 tiles de la col 29 (filas 35–45) = 17.
- El zoom mostró la franja oscura de la col 29 a lo largo del muro y los tiles oscuros de las cols 31 y 33 en las filas de base: coherente con la regla.
NO VERIFICADO: los 84 tiles, los falsos positivos 0 (hoja de CC; [R] no la ve), hashes, BFS, H.
Lectura:
- El tránsito ya es válido: ruta de 105 tiles sin cruzar sprites. Confirma que el cuello de botella era R2 (sombra leída como muro); el «paso» del 3c era un síntoma del mismo error (la franja era sombra; el hueco físico entre los dos bloques de muro sigue existiendo, ahora como suelo común).
- El verde se acerca al remake: x149 34 % (34–38), n143 38 % (43), c156 39 % (48); e202 sigue lejos (25 % frente a 42 %). Orientación X correcta en x149 y «sala» correcta en n143 y e202; c156 no es Z.
- El azul está muy por encima del remake en c156 (31 frente a 17), n143 (55,5 frente a 35) y e202 (41 frente a 13): los muros planos del mapa viejo cuentan como azul y no hay borde. Es el paso siguiente (borde).
- n143 es una sala lateral sin salida (cofre): el flujo es entrar y volver, no atravesar. Con `orient` sin salida queda degenerado. Idea de [R]: en salas laterales, entrada → prop de cofre como POI.
- La posición del héroe en e202 queda sin resolver: (29,31) es el extremo norte de la garganta; la terraza del remake podría ser la sala de arriba (filas ~21–28); no se puede confirmar con el minimapa.
- El BFS usa la franja de la col 29 pegada al muro (camino más corto); no implica que sea el camino «real».
- D1 pasa a bloquear: el rojo del remake ocupa 27, 32, 35, 22 y 35 % de la pantalla en las 5 tomas (0149, 0153, 0156, 0143, 0202); si el rojo cuenta como billboards, D1 (≤ 30 %) salta en 3 de 5. Antes de construir el rojo hay que saber si D1 lo excluye.

## 3. Pendiente
- [U] mira las hojas `p3e_x149`, `p3e_n143`, `p3e_c156`, `p3e_e202` (en `tools/ui/out/m6/`, [R] no las ve) y dice si el verde se lee como el espacio crítico del remake.
- [U] responde D1 (recomendación [R]: se mide sin el rojo; D1 sigue valiendo para azul y verde).
- Paso siguiente propuesto por [R] (3f, sin escribir hasta esas respuestas): borde (lo que reemplaza a los muros del mapa viejo: azul lejano; rojo cercano y lateral; props de columnas / pilastras del mapa viejo como candidatos de pilares); salas laterales como n143 (entrada → cofre); luego la posición del héroe.

► A094 · R1.3 · [CC]+[R]: con la sombra leída como suelo el tránsito es válido (ruta plaza → meta de 105 tiles sin cruzar sprites, 84 tiles reclasificados sin falsos positivos según CC) y el verde se acerca al remake (x149 34 % frente a 34–38; n143 38 % frente a 43), mientras que el «paso» del 3c era un síntoma del mismo error; quedan el borde (el azul sube por los muros planos), la sala lateral de n143 fuera de la ruta y la posición del héroe en e202
