<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v98.md | created_at: 2026-11-03T02:55:04.842486Z -->

# v98 — Contexto de los tres prerrequisitos de S2 (bordes)

Origen: el usuario pidió explicar los tres puntos que dejé abiertos en la revisión de S1b. Sin código. Origen de cada idea: [U] usuario, [R] yo, [Ref] medido en referencia, [Repo] código.
Estado del repo al escribir: main 7baecb2 (#53 y #54 mergeados), S1b en `stage-s1b` sin PR, S2 sin empezar.

## Punto 1 — Vista limpia en el modo 3

VERIFICADO [Repo + captura S1 sala 17]:
- El modo 3 reutiliza el pipeline común. Banderas de depuración activas por defecto (`O` en `src/ui.js:5`): `roomBorders`, `nowalk`, `gateMarks`, `outlines`, `gradient`, `rampLines`, `features`, `markers`, `veil`, `border`; `edgeWarn` solo dibuja si hay problemas de borde.
- `controls.js:126`: `roomBorders` = caras bloqueantes en naranja, transiciones abiertas y de camino de árbol en verde. `render.js:360`: `nowalk` = tono `rgba(48,40,84,0.36)` sobre terreno aislado y márgenes de muros.
- En la captura de la sala 17 (Cam 6) las líneas naranjas y los parches oscuros dominan la imagen; el relieve del borde queda debajo.
NO VERIFICADO: cuáles de esas banderas molestan en las demás salas de la ventana.

Opciones: A) el ejemplo `dac_stage` declara el estado de pantalla (banderas de depuración apagadas), sin control nuevo; B) A + un checkbox "Depuración" en el modo 3; C) no tocar y limpiar solo en la herramienta de tomas de S6.
Recomendación [R]: A. Los checkboxes de Shared Passes siguen funcionando. Los ejemplos legacy del modo 3 no cambian. Aceptación: regress 0 diferencias en los modos 1, 2, 4, 5, 6 y en los dos ejemplos legacy; `dac_stage` cambia por diseño (línea base nueva); con todas las banderas encendidas a mano, píxeles idénticos a main.

## Punto 2 — terH y tilesPerH en H

VERIFICADO [Repo]:
- `tilesPerH` = 2 (convención [U] "un personaje mide 2 tiles"). `P.terH` = 1.0 en tiles. Escalón de terraza en H = terH / tilesPerH = 0.5 H (la captura lo muestra en el encabezado: "terrace step 0.50 H").
- 5 terrazas = 4 escalones = 2 H de relieve total. La toma de la sala 17 dice "3 terraces" en la ventana → 2 escalones = 1 H (cálculo mío desde el encabezado).
- `T.dioProfile` (viewer) expresa alturas en múltiplos de `terH` (p. ej. `{island: 0, cima: 1.5, arena: -1.2, quebrada: 1.0, mirador: 1.0} * terH` es el desplazamiento de la huella respecto al aterrizaje). `borders.py` v62 también usa múltiplos de TH, con TH en H (0.4 por defecto, 0.8 probado).
- Consecuencia: la misma regla "muro trasero de Quebrada = +1.5 terH" da 0.75 H con terH del viewer (0.5 H por terH), 0.6 H con TH 0.4 y 1.2 H con TH 0.8.
[Ref] Octopath (v84): muro de fondo 2.4 H, verticales 3–6 H. v27: escalones de 0.3 con pitch 40 casi no se leen sin borde contrastado.
[R, a ojo, n = 1] v56: Arena a 0.4 H sale como listones; a 0.8 H mejora; Quebrada legible a 0.8 H.
NO VERIFICADO: ningún valor de terH en H está medido contra una referencia. 0.8 H es hipótesis. Las alturas de rol 0 / 0.4 / 0.8 H del v54 también.

Opciones: 1) los bordes de S2 declaran sus alturas en H en el módulo nuevo (sin pasar por terH); terH queda como está y S6 calibra; 2) mantener múltiplos de terH y subir terH en el ejemplo del modo 3 (≈ 1.6 tiles = 0.8 H por escalón); 3) medir antes en referencias (es el gate de S6).
Recomendación [R]: 1. Coherente con C9 ("portar en H, no en tiles") y evita que el borde dependa de dos parámetros. Prueba con mutación: cambiar `tilesPerH` no cambia ninguna altura de borde en H.
Pregunta al usuario: ¿escalar la conversión terraza→H cuenta como "alterar la altura de la fuente" [U 29-oct]? Con 1) no hace falta decidirlo.
CC debe informar en el paso 0: tamaño de las 6 salas de la ventana en H con tilesPerH 2, 2.5 y 3 (relación sala/héroe; referencia de claros 7–11 tiles [Ref v54]).

## Punto 3 — Lista única de tipos de borde

| Fuente | Contenido | Qué es en realidad |
|---|---|---|
| Doc técnico (mío) | ISLA, ARENA, CIMA, QUEB, MIRA, RANK, T, L | 5 perfiles + 1 regla de selección (RANK) + 1 técnica de muro (T, estratos t3, `wallc.js`) + 1 borde informal sustituido (L = Isla, v56) |
| Viewer `T.dioProfile` [Repo, verificado] | island, cima, arena, quebrada, mirador | 5 perfiles de Diorama; operan sobre `it` con pocket, puentes y aterrizajes (D31/D32) |
| `borders.py` v62 [Repo del proyecto] | ISLA, ARENA, CIMA, QUEB, QHALF, MHALF | 4 perfiles completos + 2 variantes de medio cuerpo [U v59]; MIRA completo ya no está; RANK y el selector por dirección viven en los adaptadores |

Lista propuesta [R]: 5 perfiles (island, cima, arena, quebrada, mirador) + 2 variantes de medio cuerpo (quebrada½, mirador½) [U v59]. RANK y el selector Z/X/Hub son selectores, no tipos. T es una técnica de muro (pase de muros t3 ya existente), no un tipo de borde. L se retira. Restricción [U]: Quebrada y Mirador no van a un Hub.
Nombres canónicos: los del viewer [Repo]. El documento se adapta.
Riesgo: los mismos nombres tienen implementaciones distintas (el viewer define dz de la huella respecto al aterrizaje con pocket; borders.py define el perfil del borde respecto a la huella, sin pocket). NO VERIFICADO que coincidan numéricamente; no son comparables directamente.
Decisión de diseño pendiente: el modo 3 no tiene Pocket (R3: etapa a resolución de tile común a Box/A/B), así que S2 portaría `profiles(dr, nv, TH)` de borders.py a JS en H, y `T.dioProfile` queda intacto (R7).
Orden de portado [R, a ojo]: ISLA y QUEB primero (las que se leyeron mejor en v56–v59); CIMA y MIRA se leían casi invisibles desde pitch 40 / FOV 40. NO VERIFICADO si con Cam 6 (pitch 25, FOV 30) se leen mejor; probarlo en S2.

## Decisiones que necesito del usuario
1. Vista limpia: A, B o C.
2. Alturas de borde: opción 1, 2 o 3.
3. Lista única: ¿5 + 2 variantes, con RANK y selector aparte, T fuera y L retirado?
Con las tres respuestas escribo el bloque paso 0 de S2 para CC.
