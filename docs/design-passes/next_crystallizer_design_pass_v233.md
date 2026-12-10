<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v233.md | created_at: 2026-11-11T19:18:08.933199Z -->

# Design pass v233 — Revisión del Paso 1 de M6 (trono reconstruido desde el original) (2026-11-11, ~16:50)

Etiquetas: [U] usuario · [R] revisor (yo) · [Ref] material de referencia · [Repo] código o docs en el repo (main `e882c5c`) · [CC] informe de CC.

## 1. Qué entregó CC [CC]
Prototipo en copia desechable (nada en el repo, sin commit ni PR; sin pie de atribución que declarar). Entradas permitidas: mitad SFC del par, escala 27,06 px/tile, ficha. Palabra de honor sobre MAPA 1 (ya lo conocía del Paso 0); salida congelada con hashes ANTES de comparar. Resultado: huella (k-means k=8 sin tabla), alfombra, entrada, estrado (1 terraza + 1 subterraza), POI y 4 de 6 pilares salen del original. Tres PARADAS: (1) luz no medible («voto 2–2»), (2) cerramiento no sale del trazado (vacío 12,4 % en el estrado, 15 % en el trono, 20,3 % en la caminata), (3) peor tile 42,6 % / 40,5 % en (9,18) / (25,18). Billboards 2,6–4,1 %. Tres instancias de verticalidad: cifras idénticas. 9 huecos para el Paso 2. Dice que mi hipótesis «solo difieren los peldaños» es falsa.

## 2. Qué verifiqué [R] (≈ 20 min, sin ejecutar nada de CC: sus archivos están en su entorno)
VERIFICADO:
- **Luz (corrige la PARADA 1).** Medí el brillo medio en la imagen SFC ×3 (cajas elegidas a ojo, 4 pilares): franja a la DERECHA de la base del pilar ≈ 52–55, franja a la izquierda ≈ 69–70, igual al suelo (≈ 69–70). En los 4 pilares, oeste y este, la sombra cae a la derecha (+x), un manchón de ≈ 1 tile. La banda oscura que hay al pie del muro OESTE (x ≈ 340–410 en la imagen ×3) también cae a la derecha; CC votó con esa banda, no con el pilar. Límite: 4 pilares y cajas a ojo.
- **Alfa de la cinta (confirma lo de CC).** `frame.js:25` usa el mismo color para relleno y trazo (`lineWidth 0.7`) en cada tile: con alfa las juntas se pintan dos veces y salen más oscuras (lo predije en v231; CC lo vio dibujado).
- **Cerramiento (corrige el enfoque de la PARADA 2).** No es un hueco nuevo: el README del trono (§«Closing walls») ya documenta que el muro de terreno (3,47 H) deja vacío el borde superior (cámara a 25°) y cómo se halló la altura: barrido de H con el vacío medido en el canvas dibujado (4 H deja 2–4 %, 6 H cierra siete posiciones, 8 H también los extremos x = 5 / 29). Esa búsqueda se puede automatizar con volúmenes que ya existen, sin tocar el motor. [R] propuesta, no probada.
- **Pilares.** README del trono: pilares a ±5,5 del eje, MEDIDO; la rejilla los pone en ±5 (columnas 3 y 13). CC midió ±5,54 desde el original sin tabla: coincide. Pero el informe se contradice sobre el desfase: en (a) CC está en ±5,54 frente a ±5 (medio tile viejo = 1 tile de visor MÁS LEJOS del eje, hacia el muro) y en la PARADA 3 dice «medio tile más hacia el eje». La aritmética favorece «más lejos del eje».
- **PARADA 3, cifras del aceptado** (de mi corrida de `test_throne_world_ui` en el PR #91, línea de visión, tiles `path` con ≥ 200 px): (9,18) peor 21,6 %, (25,18) peor 22,6 %; carpeta S4b: 17,1 % y 18,2 %. CC da 42,6 % y 40,5 %. Es casi el doble. Pero el 35 % se afirma en el trono aceptado solo en el eje (5 posiciones); en (9,18) y (25,18) el trono aceptado reporta, y el criterio duro es el de 25 % para los tiles `path` (no para el suelo lateral junto a pilares, eximido).
NO VERIFICADO: todas las cifras de CC de las tablas (a)–(e); qué tiles son el «peor tile» de CC (¿`path` o cualquiera?); la causa (desfase de pilares) de la PARADA 3; que el barrido de H funcione sin 8 H conocido.
Cosa del original que vi en la imagen: el muro sur con arco y alfombra que sale (y ≈ 820–1000 en la ×3). CC «abre la entrada al sur»; el aceptado la cierra con una fila de `W` bajada por `planes`. NO verifiqué por qué el aceptado la cierra (el README dice que el parapeto ocluía la alfombra con la cámara al sur).

## 3. Mi hipótesis, falsa [R]
Dije que solo diferirían los peldaños de la alfombra. Era falsa: además hay cerramiento, dos pilares `Q` cortados, desfase de pilares, fila del trono, entrada y bordes del estrado. Lo reconozco; el Paso 1 hizo su trabajo como búsqueda de huecos.

## 4. Huecos reclasificados (los 9 de CC)
| # | Hueco de CC | Qué es | Salida |
|---|---|---|---|
| 1 | Altura del cerramiento (T2) | Ya medido en el README; automatizable (barrido de H, vacío 0 %) | Paso 1b |
| 2 | Sentido de la luz | Medible (ver §2); CC falló por la banda del muro | Paso 1b |
| 3 | Cuadros cortados | Real: el norte se supuso; los `Q` no se detectan | Paso 1b (plantilla) y Paso 2 |
| 4 | Elementos de medio tile | Decisión: autoría a resolución de visor (CC ya lo hizo) | Hecho |
| 5 | Nº de escalones con una sola línea | Una línea = un escalón (pista visible); alturas SUPUESTAS | Regla ya acordada |
| 6 | Personajes y medallones | Props, fuera del A-OK | Aparcado |
| 7 | Juntas de la cinta con alfa | Sombra con color OPACO más oscuro que el suelo (sin alfa) o cambio de motor (una ruta por cinta) | Opaco en 1b; motor = decisión de [U] después |
| 8 | Escala de la rejilla como parámetro | Se entregó como parámetro; en un mapa ciego hay que obtenerla (idea [R] no verificada: del tamaño del sprite del héroe, que el SFC dibuja igual siempre) | Paso 2 |
| 9 | Fase vertical heurística | Depende de la escala (8) | Paso 2 |

## 5. Plan
- **Paso 1b** (`claude/stage_m6_paso1b_go.md`, ≤ 40 min, misma copia desechable): luz medida, cerramiento por barrido de H, aislar la PARADA 3 (¿qué tile?, ¿±5 la baja a ≈ 22 %?), plantilla de pilar para los `Q`.
- Luego el Paso 2 (dungeon, mapa ciego de verdad): faltan el mapa viejo y los minutos de la torre del soñador.
- Decisión de [U] pendiente: sí al Paso 1b antes del Paso 2, o ir directo al Paso 2 con los huecos 1–3 abiertos. Recomiendo el Paso 1b: los tres huecos los necesitará cualquier mapa.

## 6. Abierto
- [U]: pegar el Paso 1b (o decidir saltarlo); limpieza de atribución (pedido en v232); mergear #91; decir qué mapa y qué tomas son la torre del soñador.
- Heredado: ratificar el criterio de oclusión (35 % en línea de visión del eje; 25 % carpeta S4b); prompt docs-only de `CLAUDE.md`; ramas `stage-throne-volumes` y `stage-throne-dress`; Ancla v2 y sus 7 sugerencias; M2d, T02, T05/T11, T13, T14; T17 (expansión horizontal); DAC aparcado.

► A078 · R1.3 · Paso 1 de M6: del original solo salen huella, alfombra, entrada, estrado, POI y pilares (±5,54, igual al ±5,5 medido del README); la luz sí se mide (sombra a la derecha en los 4 pilares, ≈ −15 niveles), el cerramiento es un barrido de H ya medido en el README, y mi hipótesis «solo difieren los peldaños» era falsa
