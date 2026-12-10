<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v182.md | created_at: 2026-11-09T08:14:57.762556Z -->

# Design pass v182 — Paso 0 de Forest (informe de CC) revisado por mí (2026-11-09, ~05:40)

Etiquetas: [U] usuario · [R] revisor (yo) · [Ref] material de referencia · [Repo] código/docs en el repo · [CC] informe de CC.

## 1. Qué pasó
- [Repo] #81 (M4a) mergeado por [U]: main = `ac23cdf`. Estado vigente decía «listo para mergear»: se corrige en el próximo «guardar».
- [CC] entregó el Paso 0 de M4c sobre Forest (solo informe, variante B, Cam 6 pitch 25°): torre de 10,88 H, ningún camino llega a la puerta, `planes` pone un muro de 3 H, candidatos E (46,31), O (32,31), B1 (11,37), B3 (13,19), reparto M4c-a/b/c, dudas F1–F4 y la receta de alturas (G).
- [R] revisé los titulares contra los datos del repo (clon en `ac23cdf`) y con una sonda en el visor headless (ventanas [1], [1,4], [1,4,6] de Forest B). NO re-medí la tabla C (M3a, M4, M5b, M8b por candidato): sus cifras son de CC, sin verificar.

## 2. Verificación de los titulares [R]
| Afirmación de CC | Resultado | Cómo |
|---|---|---|
| Torre 10,88 H en B | CONFIRMADA, pero es DATO de la variante B, no un error de CC | README de `forest_plains/annotated/`: tabla congelada de `tools/test_forest_roles.js`: B = valle 0, talud 2, mesetas 4 / 6, torre 10,88 H; A = 3,33 H. B amplifica el relieve ≈ ×7,5 y arrastra la torre |
| Ningún camino llega a la puerta | CONFIRMADA | `path.png` (44 tiles viejos): el más cercano a la puerta (19,10) está a 8,2 tiles = 8,2 H; al POI A (19,12), a 7,1. En el overlay del mapa viejo el sendero (puntos blancos) baja por el oeste y no toca la torre: el mapa viejo NO dibuja camino a la puerta (el remake sí: 17.17) |
| `planes` pone un muro de 3 H «a todo el ancho del valle (70 tiles)» | CORREGIDA: son 70 TILES de muro (no 70 de ancho), en las filas 22-33 y las columnas 5-36 (≈ 32 de ancho), sobre el borde norte del valle | Sonda: ventana [1,4] → `wall` 70, `floorHigh` 5,76 unidades = 2,88 H (la plataforma de la puerta), techo = 2,88 + 3 = 5,88 H (los 109 tiles son de la ventana [1] sola) |
| Plataforma de la puerta 2,88 H | CONFIRMADA (sonda: `floorHigh` 5,76 / `tilesPerH` 2) | |

## 3. Hallazgo nuevo: la torre de B es ≈ 2,4 veces más alta que la fachada del remake [R]
En `Shrine of Plains - 17.17.png` el héroe mide ≈ 70 px; la puerta ≈ 130 px (≈ 1,9 H) y la fachada llega al borde de arriba del encuadre a ≈ 230 px sobre el suelo (≈ 3,3 H, ±15 %, a ojo). La variante A da 3,33 H de torre. La B da 10,88 − 2,88 = 8 H sobre la plataforma de la puerta: taparía todo el fondo con un muro. Lectura [R]: la amplificación de B se hizo para el relieve (valle / talud / meseta) y no debía arrastrar la torre.

## 4. Respuestas a las dudas de CC [R]
- **F1 clase del oclusor:** por ROL de zona (valle, talud, meseta), no por pack. Ya decidido.
- **F2 ancho de la cinta:** el ancho de DISEÑO, 1,5 H (remake 1,2–1,7 H), centrado en `props.path` y recortado a lo caminable; NO `min(3,5 H, ruta)`. Es un parámetro `ribbonW` (H).
- **F3 torre 10,88 H:** propongo variante B′ = B con la torre a ≈ 3,5 H sobre la plataforma de su puerta (dato de `derive_roles.py`, el relieve del valle / talud / meseta intacto). Necesita el visto bueno de [U] (toca una variante ya elegida).
- **F4 guía sin camino a la puerta:** NO se toca `path.png` (registra los senderos del mapa viejo). La cinta sale de `props.path`, que en la última zona de la ventana termina en el POI A, 2 tiles al sur de la puerta. Para la toma 1 el héroe empieza en el talud este (última zona), no en el valle.

## 5. Tomas doradas [R]
- Toma 1 (acceso a la puerta, refs 17.17 y 16.29): ventana [valle, talud este], héroe en el talud este; la puerta y la cinta (`props.path` → POI A) en cuadro. E y O de CC (valle, 9-11 tiles al sur de la plataforma) quedan como variantes: entre el héroe y la puerta hay un escalón de 2 H.
- Toma 2 (camino entre árboles sin meta, ref 17.01): B1 (11,37) está cerrada pero va de este a oeste; B3 (13,19) va de norte a sur pero con 33,7 % de fondo abierto (cifras de CC). Decide la toma dorada al ponerlas a mano; no se elige por la lectura.

## 6. Receta de alturas: dónde [R]
- `vScale`: punto ÚNICO en `src/render.js:78` (`relTo`, `hp = hh - hF`), que alimenta `p`, `unp` (97) y `depth` (101) de `makePersp`. Un parámetro opcional `view.vScale` (ausente o 1 = mismos hashes). Toca código compartido: `regress` obligatorio y `dist` / `index.html` se regeneran.
- `exag`: no hay punto único en la proyección (cambia el DATO): función pura `E.stage.exag(h)` aplicada en `planes`, `border`, `volumes`, `objects` y `stage.derive`; neutra = 1.
- Sliders: `e('vScale', …)` y `e('exag', …)` en `src/controls.js` (grupo «3 Stage», junto a `heroFrac`, línea 135), la lista `main` del modo 3 en `src/modes.js`, estado `st.stage.vScale` / `st.stage.exag` (sesión de ventana, como `heroFrac`).
- Pendiente de decisión de forma: si la cinta y los decals pasan por `objects.js` + ≈ 6 líneas guardadas de `ui.js`, o por un módulo `src/frame.js` puro (120–160 líneas, cambio de `MODULES` en `build.py`).

## 7. Preguntas a [U]
1. ¿B′ (torre ≈ 3,5 H sobre su plataforma, relieve del resto de B intacto)?
2. ¿Pasamos al kit de la toma dorada (sliders + capas puestas a mano como DATO sobre 2 tomas)? Si dices que sí, escribo el prompt para CC.

## 8. Marcas
► A013 · R1.1 · la torre de 10,88 H es dato de la variante B (README congelado) y mide ≈ 2,4 veces la fachada del remake (≈ 3,3 H en 17.17); propuesta B′ con la torre a ≈ 3,5 H sobre su plataforma.
► A014 · R1.2 · ni `path.png` ni el mapa viejo tienen camino a la puerta (8,2 H); la cinta sale de `props.path`, que termina en el POI A cuando el héroe está en la última zona (el talud este).
► A015 · R1.2 · el muro de `planes` son 70 tiles (≈ 32 de ancho, filas 22-33) a 5,88 H (3 H sobre la plataforma de 2,88 H), no 70 de ancho (corrige la lectura de CC).
► A016 · R1.3 · `vScale` tiene punto único (`render.js:78`, `relTo`, que alimenta `p` / `unp` / `depth`) y neutro = mismos hashes; `exag` es una función pura por sitio de dato.

## 9. Respuesta de [U] (05:19) y prompt siguiente
- [U] aprobó B′ («ok, pero no me das contexto») y el kit de la toma dorada («ok»). El contexto de B′ (A da 3,33 H, B da 8 H sobre la plataforma, el remake ≈ 3,3 H) se le dio en la respuesta siguiente.
- [U] repegó el informe de CC del Paso 0 (el mismo que revisé arriba). Datos de CC aprovechables: existe una tinta por tile para máscaras con rol (`render.js:325`, `:358-362`, `O.masks`) pero `masks` no está en `DISPLAY_KEYS`; un billboard cuya base cae fuera del panel NO se dibuja (`objects.js:58-72`), así que un oclusor recortado por el borde de abajo exige un cambio en `objects.js` (PR de las capas, no de este).
- Reparto de [R]: el kit va en DOS PR. PR «ALTURA» (`claude/stage_m3_m4c_heights_go.md`, rama `stage-m4c-heights`): commit 1 = B′ (datos), commit 2 = los dos sliders (`vScale` en `render.js:78`, `exag` por sitio de pieza, neutros). PR «CAPAS» (después, con lo medido): capas a mano como DATO sobre 2 tomas + el script de la toma emparejada.

► A017 · R1.1/R1.3 · [U] aprueba B′ y el kit; el kit se reparte en PR ALTURA (B′ + sliders neutros) y PR CAPAS (a mano, 2 tomas); prompt de ALTURA listo (`claude/stage_m3_m4c_heights_go.md`).

## 10. CC paró en el commit 1 de ALTURA (05:52) y mi decisión
- [CC] La torre de B no baja de 10,88 H con 6 terrazas: el visor cuantiza con el rango GLOBAL, el tile más alto (la torre) cae siempre en la última terraza (10 H con 6) y sin ella los demás grises se mueven. Ensayó B1 (torre a 70), B2 (torre a 60), B3 (4 terrazas: torre 6,88 H) y B4 (un pico de 2 × 2 tiles; truco, descartado).
- [R] Decisión: `forest_b` a 4 terrazas (sub-terrazas 3), grises re-derivados para conservar 0 / 2 / 4 / 6 H y la plataforma de 2,88 H; la torre queda en 6,88 H (4,0 H sobre la plataforma, algo sobre los ≈ 3,5 H pedidos y los ≈ 3,3 H de la captura 17.17; los sliders y la toma dorada lo afinan). El aviso «no cambies las terrazas» era mío, no de [U]. CC debe MEDIR que 4 terrazas da 0 / 2 / 4 / 6 y 2,88 a la vez (su B3 era una estimación) y parar si no. Mensaje de seguimiento: `claude/stage_m3_m4c_heights_c1b_go.md`.

► A018 · R1.1 · el visor cuantiza con el rango global, así que la cima del dato cae siempre en la última terraza: bajar la torre de Forest B exige 4 terrazas (torre 6,88 H); `vScale` / `exag` no bajan una pieza sola.

## 11. CC paró otra vez (06:00) y mi decisión
- [CC] Medido con 4 terrazas (91 juegos de grises, torre entre 60 y 72): el relieve 0 / 2 / 4 / 6 se conserva con los grises 20 / 33 / 45 / 57 y la torre en 66-69 (usar 68; con 70 se pierde), torre 6,88 H; pero la plataforma de la puerta sale en 4,00 H en TODOS (no 2,88): el 2,88 de B era efecto del pre-suavizado contra la torre de 10,88 H.
- [R] Acepto 4,00 H (opción 1); la condición «plataforma 2,88 H» era mía. El muro sobre la puerta queda en 2,88 H (≈ 3,3 H en 17.17: −13 %, dentro de mi lectura ±15 %). Riesgo anotado: un posible escalón de ≈ 2 H entre el POI A (meta, 2 H en B) y la plataforma de la puerta; CC solo lo informa, lo resuelve la toma dorada / PR CAPAS. Mensaje: `claude/stage_m3_m4c_heights_c1c_go.md`.

► A019 · R1.1 · con 4 terrazas la plataforma de la puerta sale en 4,00 H (no 2,88): el 2,88 era pre-suavizado contra la torre de 10,88 H; el muro sobre la puerta queda en 2,88 H, cerca de ≈ 3,3 H del remake; riesgo: escalón de ≈ 2 H entre el POI A y la puerta.

## 12. CC hizo el commit 1 local (`0696e0d`) y preguntó por una expectativa (12:45)
- [CC] B′ = 4 terrazas / 3 sub-terrazas, grises 20 / 33 / 45 / 57, torre 68; alturas valle / talud / mesetas / SW = 0 / 2 / 4 / 6 H (iguales), torre 10,88 → 6,88, tile frente a la puerta 2,88 → 4,00. Tests: `test_forest_roles` 27 PASS, `test_forest_ui` 23 PASS (totales `forest_b` control 328 → 320, route 40 → 42, route3 246 → 243), `test_modes`, `test_controls`, `test_dist_modules` PASS. Falla `test_stage_zones` en una cifra no listada: la media de la zona de la torre 229,64 → 202,49.
- [R] VERIFICADO: 229,64 → 202,49 es exactamente el efecto mecánico (45 de 156 tiles de la zona, 24 de gris × 1000 / 255). AUTORIZADO. Mensaje: `claude/stage_m3_m4c_heights_c1d_go.md`.
- [CC] La columna de la puerta al POI (px 38-41): torre 6,88 (filas 18-20), 6,00 (21), 4,00 (22, delante de la puerta), 2,00 (23), POI A 2,00 (24-26), 0,88 (27), 0,44 (28), valle 0. Tres saltos de 2 H seguidos sin rampa; las filas 21-23 fuera de la huella: la puerta no se alcanza caminando.
- [R] CORRIGE A019: los 2,88 H del muro eran sobre la plataforma de 4,00 H, no sobre el héroe. Desde la meta (2,0 H) la puerta queda a +4 H y la cima de la torre a +4,88 H, no a ≈ 3,3 H como el remake (donde la puerta está a nivel del héroe). B′ arregla la altura total de la torre pero NO el acceso a la puerta. Lo acepto como provisional: el santuario de la toma dorada va a mano (volúmenes / capas) y la torre del terreno es de relleno; el commit 1 queda separable. Si las capturas del commit 2 muestran que estorba, se rehace (p. ej. terreno sin torre, santuario por volúmenes).

► A020 · R1.1 · B′ deja el POI A a 2,0 H y la puerta a 6,0 H (+4 H sobre la meta) con tres saltos de 2 H seguidos sin rampa: corrige A019 (los 2,88 H eran sobre la plataforma de 4,00 H, no sobre el héroe); el santuario de la toma dorada irá a mano y el commit 1 queda separable.
