<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v301.md | created_at: 2026-11-15T06:27:45.616367Z -->

# Design pass v301 — «¿puede el método reproducir 2 habitaciones?»: receta M6 aplicada a una sala DQ3 (desierto) y a una DAC (84), con bandas, estricta (2026-11-15, tras el mensaje de las 02:46)

Etiquetas: [U] usuario · [R] revisor (yo) · [CC] informe de CC · [Ref] captura de referencia (tercero; solo local) · [Repo] código del repo (solo lectura, `e882c5c`).
Sin imágenes de remakes en esta nota ni en el Proyecto: solo números. Las hojas comparativas (toma | V1 | V1b | V2) quedaron en el scratchpad y se enviaron solo a [U].

## 1. Qué pidió [U] (02:46)
«Haz un pase de re-chequeo y revisión y otro de verificación. ¿Puede este método reproducir 2 habitaciones? Una sala DQ3 (no la del trono ni la torre del soñador), la segunda una DAC; genera una versión con esta receta con análisis de bandas y todo, sé estricto. No puedes ignorar ninguna parte de la técnica; si faltó algo, puedes usarlo y añadirlo.»

## 2. Re-chequeo y verificación del análisis previo (hecho antes)
`ANALISIS_pases_M6_metodologia.md` corregido (§11: 10 correcciones de la revisión) y subido al Proyecto. Este pase no depende de ese análisis: los números de abajo se midieron aquí.

## 3. Método de este pase (todo en el scratchpad; repo solo lectura)
- Visor de trabajo = copia byte-idéntica del repo. Hash de `src/ tools/ data/ index.html`: `eddaee2972fe87fb…da31e` = hash del checkout (`e882c5c`, limpio), al inicio y al final. Nada de `src/` tocado.
- Packs ajenos por inyección en tiempo de ejecución (`window.EVO_THRONE_PNG` + campos del ejemplo `throne_aliahan`); validado: el trono integrado inyectado da el mismo hash que el integrado (R20).
- Criterios congelados con hash ANTES de correr (`CRITERIOS_pase_v301.md`, §4 sala 1, §5 sala 2) y 4 enmiendas con hora que no tocan el cuerpo: (1) meta `poi` en V1 porque sin ella `orient` elige yaw 180; (2) bandas operativas en filas de pantalla relativas al hotspot (u = px del héroe); (3) V1b = V1 con `planes` apagado, solo como medida; (4) «transitable» = definición de los módulos del Stage (`!block && !void && region >= 0 && !nowalk`) tras un error de arnés mío (ver §7).
- Cámara: Cam 6 (FOV 30°, pitch 25°) a 1280 × 720; Cam 5 = preset `top` + 9° (89°) para el contraste con el dato.
- Elementos de la receta aplicados (CORREGIDO, A244: las «bandas A191» se aplicaron solo como tabla y con la definición operativa de la Enmienda 2, no con la de [U]): Paso 0 y paradas, criterios antes de correr, INPUT DE TOMA (solo números, sala 1), hotspot, bandas (definición operativa), bordes, «ver por encima», lecturas objetivas del repo, calibración Cam 6, Cam 5 contra el dato, hashes ×2, una variable por pasada, alarma D1, caminata, registro de errores y NO probado. Añadidos por mí: validación del arnés (R20), JSON de toma solo con números, caminata.

## 4. Sala 1 — desierto DQ3 (pasillo con esfinges), mapa viejo + toma [Ref]
Mapa viejo leído a mano por [R] (rejilla de 4 × 4 viewer-tiles por tile viejo); toma = números leídos por [R] (`photo_readings_desert.json`, sha `d5638022…`). V1 = reglas por defecto (orient, planes, props) sobre la rejilla; V1b = V1 con `planes` apagado (medida); V2 = V1 informada por la toma (heroFrac, volúmenes de pilares, esfinges, escalera y muro con alturas de la toma).

| Criterio | V1 | V1b | V2 |
|---|---|---|---|
| S1-A M5a ∈ [0,087; 0,107] | 0,0976 PASA | 0,0976 PASA | 0,0976 PASA |
| S1-B fx 0,51 ± 0,05 / fy 0,60 ± 0,05 | 0,510 / 0,603 PASA | igual PASA | igual PASA |
| S1-C M5b ∈ [2,96; 4,94] H | 4,00 PASA | 4,00 PASA | 4,00 PASA |
| S1-D fondo cerrado (M3a) | abierto 0,193 FALLA | abierto 0,193 FALLA | cerrado (−0,043) PASA |
| S1-E ≥ 4 de 5 elementos E1–E5 | 1,0 de 5 FALLA | 1,0 de 5 FALLA | 3,0 de 5 FALLA |
| S1-F alturas aparentes E1/E2/E3 ± 25 % | n/a | n/a | PASA (circular: alturas elegidas desde la toma) |
| S1-G Cam 5 vs rejilla vieja ≤ 0,5 tile viejo | 0,18 PASA (28 pts; 12 fuera de la ventana sin medir) | 0,18 PASA (igual) | 0,054 PASA (14 pts; 3 no medibles, 1 fuera) |
| S1-H hashes ×2 | iguales | iguales | iguales |
| S1-I D1: 0 billboards propios; 9 fotogramas máx/mediana ≤ 2,5; camino visible ≥ 85 % | 1,78; 97,8 % PASA | — | 1,23; 97,8 % PASA |

Lecturas de elementos (regla de la Enmienda 2, 0 / 0,5 / 1): V1 = E1 0,5 (pilares 0,27–0,31 del panel vs 0,58) + E2 0,5 (estatuas 0,08 vs 0,22) + E3 0 + E4 0 + E5 0. V2 = E1 1 (0,49–0,52) + E2/E2b 0,5 (3 filas por lado vs 6) + E3 1 (0,34–0,39) + E4 0,5 (escalera en filas 53–139 vs 0–47 de la toma) + E5 0 (sin bordillo). V1 declara 36 pilares (rejilla vieja) y 4 estatuas; 12 pilares caen fuera de la ventana (huella + 24 tiles de margen) y no se dibujan; en la toma son 2 pórticos en primer plano.
Parecido con la toma en V2: solo masas (camino claro central, pilares altos a los lados, escalera al fondo); sin arena, esfinges con detalle, sombras ni textura.

## 5. Sala 2 — DAC 84 (Ascension), reglas por defecto del repo, sin toma
Estado declarado: ejemplo `dac_stage` sin tocar, ventana = sala 84, orient/planes/props ON, volumes/objects OFF, héroe por defecto (192,5; 92,5). Huella 283 tiles transitables (429 sin las capas `region`/`nowalk`), ventana 77 × 72, yaw 270 (Hub: «parte más baja → más alta»), meta (49,5; 35,5) h 9,76.

| Criterio | Medido | Resultado |
|---|---|---|
| S2-A M5a ∈ [0,08; 0,17] | 0,1378 | PASA |
| S2-A M3a fondo cerrado | cerrado (fila −0,055) | PASA |
| S2-A M4 meta en cuadro | fx 0,485 / fy 0,124 | PASA |
| S2-A M5b banda DQ3 [3,5; 4] H (INFO en DAC) | 10,95 H (8,50 H con la definición estricta) | FALLA de banda · INFO |
| S2-A M1 plataformas banda DQ3 [1; 3] (INFO en DAC) | 5 | FALLA de banda · INFO |
| S2-B bandas con vertical o cambio de nivel ≥ 3 de 4 | FG (lámparas, 5 niveles transitables), HS (18 niveles, 58 % de relieve alto), MID (landmark, 3 lámparas); FAR queda fuera del panel (héroe grande: r0 − 4,5 u < 0) | PASA (3 de 4) |
| S2-C hotspot | transitable; 1,24 tiles del centroide (4,96 % de la extensión 25); a 0,16 tiles del eje | PASA |
| S2-D bordes ≥ 90 % con vecino igual o más alto | 107 / 124 = 0,863 (atrás 31/33, lado 51/58, frente 25/33; atrás+lado 82/91 = 0,901 solo diagnóstico) | FALLA |
| S2-E Cam 5 IoU ≥ 0,95 | bruto 0,934; excluyendo los billboards del visor (3,2 % del panel + héroe) 0,991 | FALLA por el criterio congelado |
| S2-F hashes ×2 | los 5 hashes (Cam 6, Cam 6 sin props, Cam 5, Cam 5 con regiones, sin props) iguales; el resto del JSON igual | PASA |
| S2-F D1 | 0 billboards propios; props del visor 9 lámparas + landmark = 3,2 % del panel | PASA |
| S2-F caminata | 9 posiciones sobre el camino de props; máx/mediana 1,36; los dos primeros fotogramas casi iguales (0,3) porque la cámara está recortada contra la caja de la ventana | PASA |

Reparación de una variable: NO APLICABLE. Los 124 pares de S2-D son contra tiles de la propia sala (anillo `nowalk`, alturas naturales del dato), 17 más bajos (hoyos de 2,24 = 1 terraza); ninguno es de `planes`, y ninguna variable de las reglas actúa sobre ellos; la única reparación sería editar el dato (inventar) o cambiar el criterio (no permitido). El fallo de S2-E es de medida (billboards encima del tinte), no del render.

## 6. Verificación
- Hash del visor de trabajo = hash del repo al final (`eddaee29…31e`); `git status` limpio en `e882c5c`.
- Hashes ×2: V1, V1b, V2 y DAC 84, iguales (Cam 6 y Cam 5).
- Páginas sin errores (0 errores de consola en todas las corridas).

## 7. Errores míos y NO probado
- Error de arnés (corregido, Enmienda 4): la corrida 1 contó «transitable» como `!block` (429 tiles) → IoU 0,62 y bordes mal; el repo usa `region` y `nowalk` (283). Cambió una definición, ningún umbral.
- Hallazgo: `walkableAt` de `stage_readings.js` [Repo] usa la definición suelta; M5b en DAC 84 = 10,95 H (suelto) vs 8,50 H (estricto).
- NO probado: la prueba del Ancla (generación sobre un mapa nuevo no usado para afinar); la rejilla de la sala 1 la leí yo del mismo dibujo (circular en S1-G); la toma la vi antes de V2 (circular en S1-F y en E1/E3); pitch 25° vs 33–35° de la toma; dinteles, sombras, texturas, esfinges lejanas; prueba ciega C12 (todavía no hecha); en DAC no hay toma → ninguna afirmación de parecido; el resultado no se generaliza a otras salas DAC ni a otras salas DQ3.

## 8. Respuesta a [U]
La receta se ejecutó y se midió en 2 salas, pero NO completa (corregido por A244; el texto original decía «se ejecuta completa»: sobreafirmaba). En la DQ3 (desierto) reproduce cámara, escala y ruta, pero no el aspecto: 1,0 de 5 elementos solo con el mapa viejo, 3,0 de 5 con la toma y todavía FALLA (≥ 4). En la DAC 84 las reglas por defecto dan una escena coherente (planos, escalera, lámparas, meta en cuadro) y pasan 4 de 6 criterios; fallan S2-D (0,863) y S2-E bruto (0,934; causa en la medida).

## 9. Pendiente
- [U]: decir si el criterio S2-D debe separar «anillo del dato» de «planos» (propuesta, no aplicada); «guardar» / «commit» (guardado el 2026-11-15 12:50: Registro hasta A248 y Tangentes hasta T31; Estado vigente reescrito).
- No se tocó el Ancla.

► A236 · R1.3 · el arnés (visor de trabajo byte-idéntico al repo, packs inyectados en tiempo de ejecución sin tocar `src/`) reproduce el trono integrado con hash idéntico y da hashes iguales ×2 en V1, V1b, V2 y DAC 84: la receta se puede correr sobre cualquier pack sin tocar el repo
► A237 · R1.3 · sala 1 (desierto DQ3, mapa viejo leído a mano): con calibración la cámara del visor coincide con la toma en escala y ruta (M5a 0,0976 vs 0,097; M5b 4,00 vs 3,95 H; los bordes del camino de la toma se proyectan a 36,2 / 44,1 del mapa viejo)
► A238 · R1.3 · sala 1 solo con el mapa viejo y las reglas por defecto (V1): salen camino y bloques, el fondo queda abierto (M3a 0,19) y solo 1,0 de 5 elementos E1–E5; `planes` (muro de fondo) no sirve para un campo abierto (V1b sin planes puntúa igual)
► A239 · R1.3 · sala 1, V2 informada por la toma: cierra el fondo y sube a 3,0 de 5 (< 4 exigidos, FALLA); las alturas coinciden por construcción (circular); esfinges laterales, filas lejanas, escalera del final y bordillo no salen del mapa viejo
► A240 · R1.3 · sala 2 (DAC 84, sin toma, reglas por defecto): PASA S2-A (M5a 0,1378, M3a, meta en cuadro), S2-B (3 de 4 bandas, FAR fuera del panel), S2-C y S2-F (hashes ×2, 0 billboards propios, props 3,2 % del panel, caminata máx/mediana 1,36); FALLA S2-D (0,863) y S2-E bruto (0,934; 0,991 sin billboards)
► A241 · R1.3 · causa de S2-D en DAC 84: los 124 pares son contra tiles de la propia sala (anillo `nowalk`, alturas del dato; 17 más bajos, hoyo de 2,24); ninguno es de `planes` y ninguna variable de las reglas actúa sobre ellos: no hay reparación de una variable sin editar el dato
► A242 · R1.3 · `walkableAt` de `stage_readings.js` ignora `region` y `nowalk` (orient / planes / props sí): en DAC 84 son 429 vs 283 tiles y M5b da 10,95 H (suelto) vs 8,50 H (estricto), ambas fuera de la banda DQ3 3,5–4 (INFO en DAC)
► A243 · R1.3 · «¿puede el método reproducir 2 habitaciones?»: la receta se ejecuta completa y medible en una DQ3 y una DAC; NO reproduce el aspecto de la toma DQ3 (1,0 → 3,0 de 5, FALLA) y en DAC no hay toma para afirmarlo; la escena DAC por defecto es coherente
◇ T30 · reglas `planes` y margen de ventana para campos abiertos (la ventana deja fuera 12 de los 36 pilares de V1; sin POI `orient` elige yaw 180): candidata para CC, no seguida
◇ T31 · el criterio S2-D mezcla el borde exterior (planes) con el anillo interior `nowalk` del dato: separar ambos en el próximo pase, no seguida

## 10. Fe de erratas (2026-11-15, tras la crítica de [U] de las 03:41)
- A243 y §8 decían «se ejecuta completa»: no es cierto. V2 cambió varias variables a la vez; S1-A / B / C pasan por calibración con la toma; las bandas se aplicaron como tablas con la definición operativa de la Enmienda 2 y no guiaron decisiones; no se aplicó la definición de [U] (A191).
- Registrado como A244 (A243 se conserva tal cual, nada se borra). A245 se emitió en la respuesta a [U] de las 03:41 y su texto no se conservó.
- [U] 12:42: V1 ≈ 7/10 y V2 ≈ 9,5/10 (único error: inclinación del camino); la DAC 84 vale 1/10 como HD-2D (A246–A248); la medida de [R] y la nota de [U] no coinciden.

► A244 · R1.3 · corrección de A243 por [R] (A243 se conserva tal cual): «la receta se ejecuta completa» sobreafirmaba; V2 cambió varias variables a la vez (no es una reparación de una variable); S1-A / B / C pasan por calibración con la toma; las bandas se aplicaron solo como tablas y con la definición operativa de la Enmienda 2, no con la de [U] (A191), y no guiaron ninguna decisión
