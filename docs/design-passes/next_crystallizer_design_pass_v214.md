<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v214.md | created_at: 2026-11-11T00:14:47.770308Z -->

# Design pass v214 — Las 4 páginas de Luminati leídas con el navegador integrado; confirman la nota (v213) y precisan interiores, tope de 3 % y mutación; nada cambia en el Commit 2 (2026-11-10, ~21:15)

Etiquetas: [U] usuario · [R] revisor (yo) · [CC] informe de CC · [Lum] páginas de `lumina` leídas por mí · [Nota] la nota `hd2d_luminati_assembly.md` (PR #88) · [Ref] medido por nosotros · [Repo] código del repo nuestro.

## 1. Pedido de [U] (20:42) y qué leí
[U] dio las direcciones de GitLab del repo `stubborn-hug/lumina` y pidió un commit del registro (hecho: A013–A052 y T04–T11 en el documento de estado; ver abajo). Con la herramienta de lectura las páginas salían como cascarón vacío (JavaScript); con el navegador integrado sí se leen (en su versión `raw`, con el permiso de [U] para `gitlab.com`).

| Página | Cuánto leí |
|---|---|
| `docs/design/LEVEL_DESIGN_GUIDE.md` | entera (857 líneas: §0 a §18) |
| `docs/design/VISUAL_DESIGN.md` | entera (cámara, post-proceso, luz, UI) |
| `docs/design/levels/sample-hamlet.md` | entera (nivel de ejemplo de 28 × 22 tiles) |
| `docs/architecture/RENDER_PIPELINE.md` | solo §1 (cuadro general), §3 (composición de la escena) y §8.3 (círculo de confusión); las demás 9 secciones (shaders, sombras, luz, PostFX, editor) son del motor de render y no tocan el modo 3 |
NO leí el código de `lumina`, ni `LEVEL_FORMAT.md`, ni los otros niveles; no ejecuté el motor. Todo lo que sigue es lo que dicen sus documentos, no lo que hace su código.

## 2. Lo que la nota decía y las páginas confirman [Lum]
| Afirmación de la nota (v213 §3) | Lo que dicen las páginas |
|---|---|
| Cámara FOV 28°, inclinación 32°, héroe ≈ 1/10 del alto | Confirmado (VISUAL §6: fov 28°, pitch 32°, distancia 30; «los personajes miden alrededor de una décima parte de la pantalla»). Por nivel: `environment.camera.pitch` (10–80°) y `distance` (8–80). |
| 39–40° en terreno alto «para que los techos borrosos de abajo no llenen el cuadro» | Confirmado (`environment.highGround { minY, pitch }`: Emberfall 39° sobre y 3,2; Starfall y Brightwater 40°). |
| Oclusión: sombra = altura / tan(inclinación) | Confirmado y con cifras propias: techo de una planta (aleros a 3,5 u) tapa ≈ 5,6–6 u al norte (3,5 / tan 32° = 5,6). |
| Tope de camino oculto tras techos 3 % | Confirmado, con un matiz (§3.2): es una ADVERTENCIA del generador (Starfall 2,5 %, 46 de 1876 tiles de camino); `--strict` la vuelve error. |
| Primer plano escaso (40–60 % = defecto) | Confirmado (revisión de Emberfall: árboles y cabaña de primer plano llenando 40–60 % del cuadro en Amberleaf Grove; la cabaña se movió). |
| Anillo de tiles no caminables, «ninguna vista muestra el fin del mundo» | Confirmado (`T` de bosque como borde, `border: 'forest'`, `outerScenery`). |
| Generadores deterministas, validador de caminata / rutas / cámara | Confirmado (RNG con semilla, nunca `Math.random()`; `--check` byte a byte; BFS de caminata en cuadrícula de 0,25 u; rutas ≤ 1,5 × recta + 3). |
| Mutación: de 9 roturas que pasaban a rechazar 43 de 44 | Confirmado, con un matiz (§3.3). |

## 3. Lo que añaden o precisan [Lum]
1. **Interiores = niveles aparte, con cámara más cerca, no con otra inclinación** (GUIDE §17). Un interior es un nivel propio de ≈ 16 × 12 tiles, sin `border` ni `outerScenery`, con su hora fija (`environment.clock: false` + `timeOfDay`), «acerca la cámara (`camera.distance` ≈ 20)» contra 30 del exterior, e iluminado con objetos de luz. El pitch no cambia. Para nosotros: la escala interior se resuelve con encuadre (`heroFrac`, `tilesPerH`), como ya hace el trono por datos, y la cámara de interiores (T05 / T11) es una pregunta nuestra: Luminati no la respalda ni la contradice (no tiene interiores de sala del trono; el suyo es un exterior de aldea y sus interiores son cuartos pequeños).
2. **El 3 % es advertencia, la regla dura es cero para objetivos** (GUIDE §2, §14). Ningún NPC, punto de diálogo, frente de puerta, cartel, pozo ni fogata puede quedar tapado por un techo: eso es ERROR del generador. El 3 % se mide solo sobre tiles de CAMINO. Traducción a la pasada de cierre: (a) camino = alfombra, estrado, pasillo y plataforma de entrada: medir % oculto y advertir sobre 3 %; (b) objetivos = trono, águila / emblema y la figura del héroe en cada posición de la prueba de caminata: cero tapados.
3. **La mutación sobrevivió solo en un equivalente** (GUIDE §14): de 44 roturas, el validador rechazó 43 y la que pasó es un escalón de un nivel que se camina sin escalera, o sea, un mutante equivalente (no una falla). Para nuestra prueba por mutación: cada mutante debe fallar o declararse equivalente con su razón; no basta «N de M».
4. **Corredores de visión con medidas** (GUIDE §2): al sur de cada cosa que la cámara debe ver se reserva un rectángulo sin troncos: aldeano ancho 3 × fondo 9, frente de puerta 2,5 × 8,5, pozo / fogata / cartel 2 × 4,5 (tiles de Luminati). Aparte, `clearCrowns()` rechaza copas que tapen ≥ 25 % de un objetivo (error si ≥ 50 %). Para el trono: corredor libre al sur del trono y de la alfombra; los pilares quedan A LOS LADOS, no delante («las hileras de casas funcionan cuando cada una queda al lado, no detrás, de las puertas de la hilera de abajo»): es lo que ya hace la nave ancha.
5. **Borde del mapa**: el anillo de árboles de borde no lleva árboles en las 3 filas más cercanas a la cámara (taparían el prado del sur) y deja la mitad de intentos en las 3 de arriba; sin corredores de un tile entre tiles de borde (quedan bolsillos inalcanzables); un camino no termina en una pared invisible (termina en una valla visible). Para el trono: nada alto en las filas más cercanas a la cámara salvo los pilares declarados; el cierre del fondo es una pared visible, no un corte.
6. **La silueta de rayos X es su red de seguridad**: cuando un techo o una copa tapa al jugador, su motor dibuja una silueta lila a través del obstáculo (`renderOrder` 60, escribe profundidad); la guía dice «tratar la silueta como red de seguridad, no como herramienta de diseño». Nuestro visor no la modela y no la necesita para el criterio de oclusión; en Unity es una pieza de shader / stencil (◇ T12).
7. **Escalas, derivadas por mí [R], no medidas en su motor**: PPU 16; adulto de 27 px ≈ 1,7 u (su «H»). Nivel de altura 0,5 u ≈ 0,29 H; el paso caminable es 1 nivel (≤ 0,55 u), 2 niveles ya es acantilado; «bajo ≈ 1,5 u se lee como un bulto a 30 unidades» (muros decorativos a 1,5–2 u ≈ 0,9–1,2 H; menhires de 2,5–3 u ≈ 1,5–1,8 H); aleros de una casa 3,5 u ≈ 2 H, con segundo piso 5,5 u ≈ 3,2 H. Nuestro estrado (2 × 0,23 H, A045) queda en el orden de su escalón y nuestros pilares de 3 / 4 / 5 H quedan por encima de su cosa más alta (≈ 3,2 H) porque el pilar del remake sale cortado por el borde del cuadro [Ref]: coherente con su regla de primer plano escaso (pocos, grandes, cortados), no con su escala de aldea.
8. **Ejemplo mínimo**: `sample-hamlet` es la prueba de que el formato es simple (un carácter por tile para el rol de suelo + un nivel de altura por tile + objetos + ambiente: nuestro pack `zone` / `elevation` / `path` / `poi`) y reconoce su propio límite: su script solo comprueba `normalizeLevel` y `validateLevel`, «sin caminata ni cámara», y avisa de que hay que recorrerlo a mano. Nuestro Commit 1 ya tiene caminata con hashes.
9. **Look fuera del visor**: DoF con banda nítida (focusRange 6, tiltCenter 0,5, tiltWidth 0,3), bloom, grade, fog que empieza a 23 u de la cámara, luz de 24 h. Todo eso cae en el lado Unity del Ancla (T03).

## 4. Qué cambia para el Commit 2 (en manos de [CC])
Nada. El pedido ya cumple lo que las páginas piden: pilares a los lados, camino libre, cierre del fondo en geometría, oclusión relajada solo para pilares y declarada. Para mi pasada de cierre se suman a v213 §5: mutantes con «falla o equivalente declarado» (§3.3), tope 3 % como advertencia sobre camino y cero sobre objetivos (§3.2), filas más cercanas a la cámara sin volumen alto salvo pilares (§3.5).

## 5. Estado del commit en el documento de estado (hecho en este turno)
Registro A013–A052 (40 filas, más reciente arriba, A012 y anteriores intactas), Tangentes T04–T11, Estado vigente reescrito (A052 / T11 / S2 · 2026-11-10), Mapa de ramas (R1.2 → activa), Preguntas abiertas (siguiente paso y 7 ítems nuevos), Bitácora S1 y S2. Cambio de Ancla v2: PROPUESTO como ítem de Preguntas abiertas, sin aplicar; el Ancla v1 y sus 7 sugerencias pendientes no se tocaron.

## 6. Tangente
◇ T12 · Silueta de rayos X del héroe como pieza de Unity (la red de seguridad de Luminati cuando un pilar o techo tapa al héroe): fuera del visor y del criterio de oclusión; entra con T03 (preset de URP).

## 7. Pendientes de [U]
PR #88 (mergear o descartar; ahora la nota de Luminati puede enlazarse a las páginas reales); addendum opcional de v213 §6 para CC; torre del soñador y clip; subida continua al estrado; cambio de Ancla propuesto y las 7 sugerencias; T02; M5; M6; M2d; el permiso de `gitlab.com` en el navegador integrado quedó concedido «hasta que lo quites en Ajustes».

► A053 · R1.2 · Las 4 páginas de Luminati confirman lo que decía la nota (cámara 28° / 32°, héroe ≈ 1/10, camino oculto ≤ 3 %, primer plano escaso, borde sin fin del mundo) y precisan que el 3 % es advertencia y los objetivos cuentan cero, que sus interiores son niveles aparte con la cámara más cerca (30 → 20) y no con otro pitch, y que su mutación 43 de 44 deja solo un equivalente; nada cambia en el Commit 2.
