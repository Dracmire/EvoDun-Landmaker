<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v213.md | created_at: 2026-11-10T23:37:51.730942Z -->

# Design pass v213 — Investigación 2D-HD de [U] leída (Cobra Code + Luminati / `lumina`); corrijo mi cifra del vacío del estrado (15,7 %, no 9,18 %) (2026-11-10, ~20:40)

Etiquetas: [U] usuario · [R] revisor (yo) · [CC] informe de CC · [Tut] tutorial de Cobra Code · [Lum] documentación del repo `lumina` (según la nota) · [Ref] medido por nosotros · [Repo] código del repo.

## 1. Pedido de [U] (20:28)
«Lee la investigación que hice sobre 2D-HD, incluyendo un repo basado en Octopath Traveler.» También: [U] pegó a CC el pedido del Commit 2 del trono (`stage_m3_trono_c2_go.md`).

## 2. Qué leí y qué no
- Project: `hd2d_reference_captures.md` (11 capturas), v33, v39, v51, v68, v209.
- Rama `research-hd2d-octopath-method` (PR #88, borrador; cabeza `6e0257a`; 2 commits, solo docs), dos notas:
  1. `hd2d_octopath_method.md` (tutorial de Cobra Code; ya revisada en v209).
  2. `hd2d_luminati_assembly.md` (NUEVA para mí): cómo se ensambla un nivel en Luminati, «un motor 2.5D de pixel art para three.js inspirado en los HD-2D de Square Enix» (repo `gitlab.com/stubborn-hug/lumina`, un autor, MIT, creado el 2026-10-05, 5 commits). Es el «repo basado en Octopath» que supongo que [U] menciona; si es otro, pedir el enlace.
- NO VERIFICADO por mí: el GitLab no es accesible desde esta sesión (fuera de la lista permitida), así que de `lumina` solo tengo lo que resume la nota; la propia nota dice que leyó 6 documentos, no el código, no ejecutó el motor y no abrió ningún nivel.
- Colisión de números: la nota de Luminati se rotula «Nota de diseño: v211», pero mi v211 del Project es la revisión del delta de #87. No se pisó nada (mi v211 está intacto); la otra línea debería renumerar o citar por nombre.

## 3. Lo que dice Luminati, en lo que toca al modo 3 [Lum]
- Un nivel = dos rejillas (rol de suelo y altura) + leyenda de materiales + objetos + ambiente. Es nuestro pack (`zone` / `elevation` / `path` / `poi`) y `map1.txt` con otro formato; el acantilado sale solo de la diferencia de altura entre vecinos.
- Reparto geometría / sprite: suelo, escaleras, paredes, casas, muros, puentes = geometría; sprites solo personajes, copas de árbol y efectos. Es nuestra regla de composición (b).
- Composición como oclusión geométrica: suelo tapado detrás = altura / tan(inclinación); nada que el jugador deba ver o usar puede quedar en esa sombra; tope de camino oculto tras techos 3 % de los tiles de camino; corredores de visión libres hacia cada objetivo; primer plano escaso (árboles y cabaña al 40–60 % del cuadro fueron un defecto).
- Bordes: el área jugable va rodeada de tiles no caminables; «ninguna vista muestra el fin del mundo» (es nuestro rasgo 3, resuelto en los DATOS).
- Flujo: un solo dueño por nivel, generadores deterministas que se niegan a escribir si falla el validador (caminata, rutas ≤ 1,5 × la recta + 3, cámara); prueba por mutación (quitar puentes y escaleras a propósito: el validador pasó de dejar pasar 9 roturas a rechazar 43 de 44).
- Cámara [Lum]: FOV 28°, inclinación 32° (39–40° en terreno alto, «para que los techos borrosos de abajo no llenen el cuadro»), héroe ≈ una décima parte del alto.
- Límites que cuentan: solo exteriores de aldea (no hay regla de interior cerrado); cifras afinadas para 32°; un autor, un mes.

## 4. Qué implica para el Commit 2 (en manos de [CC] ahora) [R]
1. El criterio de oclusión relajado queda respaldado. Luminati restringe solo el camino y los objetivos (≤ 3 % de camino oculto, corredores libres), no el suelo lateral: es lo que pide mi Commit 2 (0 tiles de alfombra, estrado, pasillo y plataforma de entrada con pérdida > 25 %; el suelo lateral junto a los pilares puede perder más). En mi revisión mediré además la fracción de tiles de camino ocultos por posición y la compararé con su 3 %, sin cambiar el pedido.
2. Fórmula de sombra (comprobada: 3 / tan 32° = 4,8 H, igual que la nota). Con Cam 6 (25°) y `tilesPerH` 1,5 (1 H = 0,75 tiles viejos), por el rayo central:
   | Pilar | Suelo tapado detrás (25°) | en tiles viejos | (a 32°) |
   |---|---|---|---|
   | 3 H | 6,43 H | 4,8 | 4,8 H |
   | 4 H | 8,58 H | 6,4 | 6,4 H |
   | 5 H | 10,72 H | 8,0 | 8,0 H |
   Las filas de pilares están cada 4 tiles viejos: desde 4 H cada sombra llega a la fila siguiente, así que el suelo lateral queda tapado en franjas (lo que muestra el remake) y la alfombra, 2 tiles al interior de los pilares, no. Es predicción de rayo central (el FOV da rayos de 10° a 40° de inclinación en cuadro): la medición de [CC] manda.
3. CORRECCIÓN MÍA. El vacío visible sobre el estrado no es 9,18 % (v211, A050): mi cifra contaba solo el color superior del degradado de fondo (42 / 37 / 64) y el degradado baja hasta #171424. Medido con el degradado completo por fila (`E.BG_COLORS`, ±3 por canal), con el héroe en (17, 8) sobre el mismo árbol (318ad03 y `main` 8cac846 dan lo mismo) y sobre mi captura `img/pr87b/dais.png`: **15,68 %** (el 62,7 % del cuarto superior). En el trono (17, 6): 19,3 %. En eje a 3 y 6 tiles, entrada y pasillo: ≤ 0,02 %. La conclusión no cambia (hay que cerrar el fondo) pero el problema es mayor; la cifra de [CC] por buffer de selección sigue siendo otra cosa. [CC] usa `voidShare` del tooling (degradado por fila) en `m4c_golden.js`; mi pedido decía «color del vacío (42 / 37 / 64)»: imprecisión de mi texto (addendum en §6).
4. Barrido de pitch, solo medición (Cam 6 se queda; `st.pitchOff` en una copia mía, vacío dibujado con el héroe en (17, 8) / en el trono (17, 6)):
   | pitch | estrado | trono |
   |---|---|---|
   | 25 (Cam 6) | 15,68 % | 19,33 % |
   | 29 | 13,93 % | 18,41 % |
   | 33 | 12,12 % | 17,49 % |
   | 37 | 10,05 % | 16,04 % |
   Más inclinación baja el vacío pero NO lo cierra ni a 37°: el cierre es geometría (muro más alto o filas de muro en los datos), como pide el Commit 2. La nota de Luminati llega al mismo sitio por otra vía (anillo de tiles no caminables en los datos, §6.4), lo que respalda la vía (b) de mi pedido; [CC] elige con su medida.
5. Primer plano: las dos fuentes se oponen (Tutorial: se enmascara lo que tapa; Luminati: se diseña para que no tape y hay silueta de respaldo). Mi Commit 2 sigue la de Luminati para el camino y deja el enmascarado como pregunta para Unity (Q2 de la nota de Cobra Code). Su aviso de primer plano escaso (40–60 % = defecto) casa con el pilar del remake: pocos, grandes, cortados por el borde.
6. Escala interior. La sala del trono ya implementa su régimen interior por DATOS (`tilesPerH` 1,5 contra 2; `heroFrac` 0,11 del remake). El disparador en la puerta (héroe × 0,5 y cámara × 0,5, [Tut]) solo importa para una ventana que cruce de exterior a interior (patio de Aliahan → trono), que no está en los Commits 2–4. El héroe del remake ocupa 0,09–0,14 en todas las escenas medidas [Ref v179]: coherente con «el tamaño aparente no cambia, cambia el espacio».
7. Cámara. Cuatro fuentes, cuatro valores: 20° [Tut], 32° (39–40° en alto) [Lum], 33–35° en la captura del trono [Ref M4c-2], 15–20° en Octopath [Ref v39, n = 2], 40–53° en DQ3 [Ref v29]; Cam 6 = 25°. No hay «la» cámara 2D-HD; Cam 6 se queda (Ancla). La medición del punto 4 es la primera cifra concreta de lo que cuesta ese pitch en el trono.

## 5. Para la pasada de cierre (mía) [R]
- Prueba por mutación de nuestras pruebas del trono (quitar un escalón de la alfombra, cerrar el pasillo, bajar un pilar, mover un volumen sobre la alfombra) y comprobar que `test_throne_world_ui` falla; es la idea más barata y útil de Luminati.
- Fracción de camino oculto por posición (alfombra + estrado + pasillo + entrada) contra su 3 %.
- Pedido nuevo de [CC] solo si [U] lo aprueba: corredor de visión libre hacia el trono (carriles de 7 tiles viejos de ancho, la alfombra) como prueba automática junto al presupuesto de billboards (Commit 3).

## 6. Addendum de una línea para [CC] (opcional, [U] decide si lo pega)
«En el Commit 2 mide el fondo visible con el degradado de fondo por fila (`E.BG_COLORS`, ±4 por canal, como `voidShare` de `m4c_golden.js`), no con el color fijo 42 / 37 / 64; mi cifra anterior de 9,18 % estaba contada así y el valor real sobre el estrado es 15,7 %.»

## 7. Tangentes
◇ T11 · Pitch por sección (Cam 8): a 33° el vacío del estrado baja de 15,7 % a 12,1 % con las mismas paredes; fuera de rama mientras Cam 6 sea el Ancla.

## 8. Pendientes de [U]
PR #88 (la investigación, borrador): mergear como docs o descartar (recomiendo mergear: es investigación rotulada como no decisoria; que la otra línea renumere su «v211»); pegar o no el addendum de §6; la torre del soñador y su clip; subida continua al estrado; 7 sugerencias del Ancla y el cambio de Ancla propuesto; «guardar» (A013–A052); T02; Pages #82; M5; M6; M2d; pasada de cierre completa (la corro yo).

► A052 · R1.2 · Las notas de Cobra Code y Luminati respaldan geometría por bloques, el criterio de oclusión solo sobre el camino y cerrar el fondo en los datos, pero corrijo mi cifra: el vacío sobre el estrado es 15,7 % (degradado completo), y subir el pitch a 33–37° solo lo baja a 12,1–10,1 %, así que el cierre sigue siendo geometría (Commit 2).
