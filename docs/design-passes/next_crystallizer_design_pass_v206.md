<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v206.md | created_at: 2026-11-10T20:00:09.109621Z -->

# Design pass v206 — Paso 0b y delta de CC leídos: la franja queda medida, la escala se explica por `tilesPerH`, faltan 4 decisiones (2026-11-10, ~17:05)

Etiquetas: [U] usuario · [R] revisor (yo) · [CC] informe de CC · [Repo] código/imágenes del repo.

## 1. Qué trajo [CC] (Paso 0b + delta; sondas desechables en `/tmp/q/thr`, repo en 82367fc sin cambios, headless ±30 %)
Sin PARADAS de tu lista (no tocó `shape.js`, `rooms.js`, `planes.js`, `props.js`, `orient.js`, `contract.js` ni cámaras; no apagó ninguna regla). Dos puntos de código compartido para decidir (§4).

| # | Pregunta | Resultado de [CC] |
|---|---|---|
| 1 | Escala y lente | Corrige su Paso 0: «subir `heroFrac` a 0,25» era falso. El héroe del remake mide 0,72 tiles viejos → `tilesPerH` ≈ 1,44 (el control llega a 1,5). Remake: 11,1 tiles de ancho en la fila de los pies, 16,7 arriba, ≈ 11 de profundidad. Cam 6: con `tilesPerH` 2 → 12,5 / 24,1 / 15; con 1,5 → 9,4 / 17,9 / 11. `heroFrac` no es la causa. Queda un resto de lente: razón ancho-arriba / ancho-pies 1,9 en Cam 6 contra 1,5 en el remake. Una pared de fondo cierra la parte alta, pero los laterales piden escenografía. Vacío en la maqueta MAPA 1: 2,4–4,1 %. |
| 2 | Escalones | Estrado: 2 escalones de ≈ 0,23 H. Alfombra: 3 contrahuellas (no 2) de ≈ 0,16 H. Visor hoy: 0,44 H. Vía sin código: `subs: 8` en el ejemplo → 0,21 H (`subs` 6 → 0,27; 12 → 0,15). Faltan dos cosas: el control de `subs` muestra 6 como máximo (`setParam` guarda 8); el límite de subida sin escalera sigue en 2 subniveles (0,42 H). Alternativa exacta (0,20 H): `stageUnits` apagado con `subH` 0,4, pero `ui.js:197` lo fuerza a encendido. |
| 3 | Pilares y muros en la franja | Pilares 3, 4 y 5 H: 0 tiles con pérdida > 25 % (de 154–266); peor caso 7,6 % (yaw 0) / 0 % (yaw 180). Muro de 4 H junto a la franja: 0; peor 8,4 % / 2,6 %. Héroe a ±3 tiles del eje da lo mismo (la cámara se «tapona» al borde de la ventana). Parapeto sur a 4 H: el cuadro no enseña ninguna baldosa caminable (se asumió ≈ 0,8 H). 3, 4 y 5 H dan la misma cifra pese a roofs distintos (3,42 / 4,42 / 5,42 H): no aisló el motivo. |
| 4 | Altura de anclaje `z` | Unas 4 líneas en `draw` de `src/objects.js`; con `z = 0` por defecto ningún hash cambia; el orden de profundidad no cambia (los volúmenes se pintan antes: no tapan el disco; solo importa `ownGround`). Emblema medido en el par: disco de ≈ 2,4 H, borde inferior a ≈ 0,6 H de la base del muro, centro a ≈ 1,8 H (± 0,4), cortado arriba. ≈ 1,9 % de pantalla si se ve entero. |
| 5 | MAPA 1 | Rejilla 17 × 17 tiles viejos (34 × 34 de visor). MEDIDO: interior 15,4; alfombra 6,7 → 7; pilares a ±5,5 del eje y a 2,1 del muro, filas cada 4,3; peldaño del estrado en la fila ≈ 3,5; parapeto desde la fila 10,15 con 3 filas de espesor y arco de 1,6. SUPUESTO: filas absolutas de pilares, extremo norte, muro de fondo, alturas de muros y parapeto. Ventana 82 tiles viejos = 328 de visor (franja 42, estrado 28, entrada 12); fuera de la ventana: suelo lateral 60, muros 127, banda norte 14, pilares 6. Zonas: `[ENT, CARPET]`, estrado y franja unidos en una zona (→ `Hub` yaw 0 hacia el trono); con el estrado aparte → `X` yaw 270 (la cámara mira de lado). Pendiente suyo: la zona de entrada salió con 20 tiles descartados y un trozo de 2 × 2. |
| 6 (delta) | Nave ancha con la disposición del par | A (franja): 0 tiles perdidos (3 H y 5 H, 6 posiciones). B (nave ancha caminable, 6 pilares en celdas bloqueadas): 50, 64, 42, 55, 23, 17 tiles con pérdida > 25 % con 3 H y 50, 64, 55, 55, 23, 17 con 5 H; peor caso 100 %; están en el suelo lateral entre cada pilar y el muro (x 2–7 y x 29–33, y 4–18). Cuadro del héroe en el eje A contra B: 21,6 % de píxeles distintos (sin atribuir). Caminables: 328 (A) contra 1084 (B). |

Otro punto de [CC]: `pre` (suavizado previo, defecto 1) NO se puede fijar desde un ejemplo; con `pre` 1 un muro de 4 H pegado al suelo rompe la huella (perdió 2 de 12 filas de la franja y partió la zona de entrada); con `pre` 0 queda limpio. `applyScenario` solo fija terrazas, `subs` y escaleras: fijar `pre` pide una línea en `src/ui.js`. Todas las medidas del delta se tomaron con `pre` 0, parapeto sur ≈ 0,8 H, `terraces` 2, `subs` 8.

## 2. Lo que verifiqué yo [R]
- Escala [imagen del repo, mitad remake del par `192049`]: la alfombra mide ≈ 460–495 px de ancho justo bajo los pies del héroe (cuadro de 671 px) → ≈ 66 px por tile viejo; el héroe mide ≈ 43,5 px → ≈ 0,66–0,72 tiles viejos: coincide con [CC]. Mi hipótesis de v204 §4.3 («es la lente») era solo parcial: la causa principal es la ESCALA (`tilesPerH`), y la lente deja un resto (razones de ancho arriba / abajo).
- Contrahuellas [imagen]: en la alfombra veo 3 peldaños (los bloques de piedra de los dos costados lo muestran: 3 capas), no 2; mi «2 contrahuellas» de v202 / v203 / Paso 0 estaba equivocado en el conteo.
- Código [Repo, origin/main 82367fc]: `src/ui.js:197` fuerza `st.stageUnits = true` al entrar a un ejemplo de ventana (confirma el punto 2); `src/ui.js:198` ya deja que un ejemplo fije `subs` (`sc.subs`), y no hay línea equivalente para `pre` (confirma que `pre` no se fija); `src/objects.js:80` calcula la base como `cam.p(x, y, feet)`, así que sumar `z` ahí es lo que dice [CC] (confirma 4); `controls.js:79` y `:85` describen `subs` y `pre`.
- NO reproduje las cifras de las sondas (21,6 %, 0 contra 17–64, ms, huellas, vacío). Quedan como medidas de [CC]; la pasada de cierre de este tramo las vuelve a medir yo.

## 3. Correcciones a mis propias notas
- v204 / v205: «A y B deberían verse iguales»: NO se confirma limpio (21,6 % de píxeles distintos, sin atribuir; puede ser el tono de «no caminable», el taponado de la cámara, o planes y props distintos en cada ventana). Lo seguro: cambia qué tiles se pisan (328 contra 1084). Se juzga mirando los dos cuadros cuando existan.
- v205 §2.4: la duda sobre la franja queda cerrada: con los pilares del par (a 2,1 tiles del muro) la nave ancha SÍ falla (17–64 tiles perdidos, peor 100 %: el pasillo entre cada pilar y el muro queda tapado). La conclusión de v204 se sostiene; mi cifra de «21–55» era de otra disposición.
- v204 §4.3 («contradicción» héroe 11,6 % contra 0,14): resuelta por [CC] (era un error suyo, ver fila 1).
- v204 §4.4: el estrado del remake NO es 0,3–0,6 H en total sino 2 × 0,23 ≈ 0,46 H, más 3 × 0,16 ≈ 0,48 H de alfombra.

## 4. Decisiones para [U] (si dices «procede» asumo mis recomendaciones)
- D-e (qué se camina): franja caminable. Ahora está medida con la disposición real del par.
- D-f (fuente): MAPA 1 a mano desde la mitad SFC del par (la maqueta de 17 × 17 de [CC] ya existe como sonda).
- D-g (águila): añadir `z` a los billboards (≈ 4 líneas en `src/objects.js`, código compartido; `z = 0` por defecto, ningún hash cambia). Es un DISCO a ≈ 1,8 H en el muro, no un águila: la forma no es representable; el control sigue siendo el clip. Alternativa: sin emblema.
- D-i (nuevo): permitir una línea en `src/ui.js` para que un ejemplo fije `pre` (mismo patrón que `subs`, línea 198); sin ella el muro de 4 H rompe la huella. Y en el ejemplo: `tilesPerH` 1,5, `subs` 8, `terraces` 2.
- Siguiente pedido (aún no escrito): Commit 1, la sala como pack de roles + ejemplo en el modo 3 (código compartido: `ui.js`, `modes.js`, `data/`; `regress --sample 1/4`), con caminata; luego pilares y muros; luego `z` y el disco; luego la tabla de movimiento.

## 5. Pendientes de [U] (nada ejecutado)
- Decidir D-e, D-f, D-g, D-i; la torre del soñador y su clip; subida continua al estrado (clip, resto del video o capturas tuyas); 7 sugerencias del Ancla y el cambio de Ancla propuesto; «guardar» (A013–A045); T02; Pages #82; M5; M6; M2d; pasada de cierre completa (la corro yo).
- Abiertos de [CC]: la zona de entrada con 20 tiles descartados y un trozo de 2 × 2; el motivo de que 3 / 4 / 5 H den la misma cifra; si el héroe sube hasta el trono sin escalera (la alfombra + el estrado suman ≈ 0,94 H y el límite sin escalera es 0,42 H: inferencia mía); parapeto sur ≈ 0,8 H supuesto.

► A045 · R1.2 · Con los pilares del par (a ≈ 2,1 tiles del muro) la nave ancha pierde 17–64 tiles caminables (peor caso 100 %) y la franja 0, el desajuste de escala se debe a `tilesPerH` (≈ 1,44 contra 2) y no a `heroFrac`, el estrado mide 2 × 0,23 H con 3 peldaños de alfombra de 0,16 H (`subs` 8 da 0,21 H) y un emblema con altura de anclaje cuesta ≈ 4 líneas en `objects.js`; falta decidir una línea compartida en `ui.js` (`pre`).
◇ T10 · El control `subs` del visor muestra 6 como máximo pero `setParam` guarda 8 sin recortar: inconsistencia de la interfaz; no se sigue.
