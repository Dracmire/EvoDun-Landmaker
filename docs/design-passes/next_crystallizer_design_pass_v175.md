<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v175.md | created_at: 2026-11-09T02:33:34.653747Z -->

# Design pass v175 — Revisión de rumbo: cámara, encuadre y cómo vamos (2026-11-08, ~23:55)

Etiquetas: [U] usuario · [R] revisor (yo) · [Ref] material de referencia · [Repo] código/docs en el repo · [CC] informe de CC.

## 1. Qué dijo [U] (23:30)
- v174 tiene un error: la perspectiva del castillo sale del ENCUADRE: siempre hay un muro guía, con fondo y primer plano, y nunca se está perdido en la textura; en el bosque lo hacen los props. Los dos pilares del lago de Aurhea son mi reacción natural a «buscar perspectiva» sin encontrarla. La puesta en escena de los billboards es composición para que se mezclen con el nivel y con su posición.
- «¿Podemos obtener esa perspectiva con nuestro setup actual?» y «hagamos una revisión: necesito saber cómo vamos».
- Cámara: no sabe por qué se revisa de nuevo; ¿está mala?; ya hice varios mockups de este mismo nivel: ¿por qué no comparo con ellos?

## 2. Cámara: no se reabre [R]
- Decisión vigente [U]: Cam 6 (pitch 25 / FOV 30), Cam 8 postergada (v34, v43, v63, v73, v81). v73 y v81 la respaldan para salas (fondo poblado sobre el héroe, regla de una cabeza, encuadre a escala de héroe 12–14 %).
- Mis mocks del mismo nivel ya decían lo que redescubrí con el barrido de v173: v34 («Cam 6 queda 7° bajo lo medido»), v42 y v44 («con pitch 40 / FOV 40 la composición se parece mucho más a la captura; Cam 6 deja el estanque deformado en profundidad»; evidencia a favor de Cam 8, no decisión). No debí tratarlo como hallazgo nuevo ni proponer `stagePitch`.
- Se RETIRA M4b-2 (`stagePitch`). M8b contra Cam 6 queda INFO (consecuencia conocida y aceptada de la cámara decidida); el barrido de picado de v173 queda como nota de referencia, sin arreglo.
- Lo que sí traían esos mocks, y el visor no tiene: península ancha (6 H en la base → 2 H en la punta; v41, v42; receta P3a adoptada [U]), masa de fondo densa (520 árboles), arbustos de estrato medio, orilla suave, oclusores de primer plano en las dos esquinas inferiores. M4b-1 (ancho de ruta) es esa receta P3a, no un hallazgo. [Ref] regla 2 de la brújula: el juez es la foto / el remake, no un mock; los mocks son receta.

## 3. Qué falla en v174 [R]
- Mandé la utilería al pulido: su COLOCACIÓN («dónde va») es composición y entra en el alcance de la regla 6; solo la apariencia es pulido.
- Dije que no hay columnas sueltas en DQ3: en el Short no las vi, pero el corpus (C2, C6; capturas del salón de antorchas) y mi mock T de las salas 14 y 44 sí las tienen flanqueando el eje Z. Lo que está mal es una columna en la orilla de un lago: la regla SIDE de `planes` reparte columnas en cualquier anillo de borde.
- Los «postes» finos con etiqueta («lamp 1.2 H») son marcadores de ranura de utilería (v51), no decoración; los bloques oscuros altos son columnas de `planes`; la torre gris es la meta.

## 4. ¿Podemos obtener esa perspectiva con el setup actual? [R]
- Salas (DAC 14, 44, 31): la ESTRUCTURA sí (eje hacia la meta, muro de fondo, columnas laterales, meta al fondo; M3a «cerrado» y M5a pasan en las tres, meta en cuadro en 44 y 31). Lo que hacía legible mi mock T no está: (1) una línea guía del camino (la alfombra), (2) ritmo de props en pares a lo largo del camino que se achican con la distancia, (3) columnas con textura de barritas (v76). (1) y (2) son colocación sobre datos que ya existen (ruta y ranuras): entran. (3) es apariencia: pulido.
- Exteriores (Aurhea, Forest): NO. `planes` ignora el agua a propósito (commit 3 de M3b) y no existe ninguna regla de marco orgánico: ni masa de fondo, ni props de borde, ni oclusores de primer plano. Por eso la toma del juez falla en cierre de fondo (M3a 26,7 %) y ancho de ruta (M5b 0,98 H contra 3,6 H); el héroe, la posición y los niveles pasan.

## 5. Cómo vamos (rasgos de la brújula, con la evidencia de M4a)
| Rasgo | Salas de DAC | Mapa viejo (Aurhea) |
|---|---|---|
| 1 Orientación | ✅ | ✅ (héroe en el punto de la foto) |
| 2 Planos fondo / frente | ✅ | n/a (el agua no se clasifica) |
| 3 Cierre del vacío | ✅ M3a cerrado en las 3 | ❌ abierto 26,7 % |
| 4 Marco lateral | ✅ columnas; sin guía ni ritmo de props | ❌ columnas en la orilla; sin marco orgánico |
| 5 Meta al fondo | ✅ (2 de 3 en cuadro) | ✅ en cuadro |
| 6 Escala del héroe | ✅ M5a 0,138–0,139 (por construcción) | ✅ 0,152 contra 0,14 ± 25 % |
| 7 Ribete → tarima, 8 agua → pocket | — | ⚠ deuda M6 |
| Utilería (C8) | congelada (v51): solo ranuras | igual |
Hecho y mergeado: M0, M1, M2a–c, M3a, M3b, M3c, signo canónico, sincronización de docs. En revisión: #81 (M4a, la toma emparejada; commit 3 pedido). Pendiente: M4b-1 (ancho de ruta), M5 (guardar y recargar), M6 (deuda), M2d, pasada completa de cierre de M2, sincronización de docs.
Lectura [R]: el visor ya sabe orientar y apilar planos (la parte de arquitectura); aún no sabe encuadrar un exterior. El Norte tiene tres capas pendientes sobre mapa viejo: ruta ancha (P3a), marco y cierre orgánicos, y relieve automático (M6).

## 6. Propuesta [R], pendiente de [U] (reinterpreta los rasgos 3 y 4: regla 3 de la brújula)
Paso «Marco» (M4c), después de M4b-1 y antes de M5, con un Paso 0 de SOLO informe: (a) salas: línea guía del camino y ritmo de props en pares sobre la ruta; (b) exteriores: masa de fondo que cierre M3a, props de borde a lo largo de la ruta y la orilla, dos oclusores de primer plano en las esquinas inferiores; (c) sin columnas de `planes` en orillas de agua. Solo COLOCACIÓN con piezas de bajo detalle (no se afina apariencia); se juzga con la toma emparejada, y mi mock T y mis mocks v41–v44 son la receta.

## 7. Abierto
- [U]: confirmar que Cam 6 se queda (se retira `stagePitch`); abrir o no el paso «Marco» (M4c) antes de M5; pegar `stage_m3_m4a_c3_go.md` a CC (sigue válido: no pide nada de picado); mergear #81 tras el commit 3; capturas A / B / C de Forest; repo público → privado; GitHub Pages.

## Fe de erratas (v176, 2026-11-09)
- §4, salas, punto (2): «ritmo de props en pares» NO falta: `props.js` ya coloca parejas de lámparas (1 H a cada lado de la ruta, una cada 4 filas). Lo que falta de mi mock T es la línea guía dibujada y que las parejas se lean como parejas (hoy son marcadores con etiqueta sobre un suelo terraceado). Ver v176 §4 y §5.
- La cámara: confirmado por [U] (00:22) que Cam 6 se queda; v176 §2 da la cifra del cierre con Cam 6.
