<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v276.md | created_at: 2026-11-12T22:44:45.525226Z -->

# Design pass v276 — veredicto de [U] sobre las hojas del 4d; las 4 herramientas; 4d-2 v3 (2026-11-12, ~20:10)

Etiquetas: [U] usuario · [R] revisor (yo) · [CC] informe de CC · [Repo] código en el repo (solo lectura).

## 1. Qué llegó (19:42)
[U] miró las hojas del 4d (con la medida corregida de v275) y escribió, en sus palabras:
- 0204 y 0214: V1 es mejor «porque se ve la cima de los pilares y parapeto como en el remake»; quizá, si cambian algunos tamaños, deben cambiar.
- «Todas las tomas no ganan lo que deberían»: implica que [CC] solo juega con la exageración y la exageración no cambia la cámara.
- Sobre el diseño de [R]: 4 parámetros: exageración, escala vertical, stage unit, hero share. Hero share y stage unit manejan el zoom y la relación héroe-escenario; como la cámara está fija, la escala vertical puede cambiar también el ángulo, «y eso es muy bueno».
- 0149 necesita V0 «a menos que tengan reaul» (lectura de [R], sin confirmar: «a menos que tengan [alturas] reales»); 0206 necesita V2 porque sus paredes son bajas.
- «Diría que V1 es suficiente, pero añadiría que [CC] no está usando las 4 herramientas.»
No dijo nada de 0137, 0143, 0156 ni 0202 (lectura de [R]: V1 «suficiente» las cubre; sin confirmar).

## 2. VERIFICADO por [R]
- **Quién diseñó la rejilla.** La rejilla del 4d (V0, V1 y V2 con `vScale` 1; solo V3 con `vScale` 1,6) la fijó [R] en el prompt (separé `vScale` de `exag` para no subir los peldaños); [CC] no eligió jugar solo con `exag`.
- **Qué hace cada herramienta** [Repo: `stage.js`, `controls.js`]: `heroFrac` fija la escala en el pivote (zoom); `tilesPerH` es la unidad H en tiles (por defecto 2; RANGE 1,5–4), que fija el tamaño horizontal del mundo respecto del héroe; `vScale` multiplica TODAS las alturas (terreno incluido) en la proyección (`hp = (feet − hF) × vScale` en `screenPan`); `exag` solo eleva piezas por encima de 1 H (hH^e) y no toca terreno, peldaños ni héroe.
- **`vScale` ≈ cambio de ángulo.** Con la cámara fija, escalar las alturas por s equivale (proyección ortográfica, aritmética de [R], NO verificada en el visor) a un pitch con tan p' = tan 25° ÷ s: 1,0 → 25,0°; 1,15 → 22,1°; 1,25 → 20,5°; 1,3 → 19,7°; 1,4 → 18,4°; 1,6 → 16,2°. [U] tenía razón. Aviso: `vScale` también sube peldaños y niveles (0,355 H → ≈ 0,44 H con 1,25).
- **Pitch medido en las tomas** (4d, ±5°): ≈ 28° (0143) y ≈ 25° (0206) en los dos hexagramas completos, ≈ 18° en uno cortado (0137); mi estimación a ojo de v272 era ≈ 20°. La medida no apoya por sí sola un ángulo más plano que 25°; el efecto de `vScale` es de «sensación» y lo juzga [U].
- **`exag` y datos reales.** `exag` y `vScale` compensan que el terreno del 4c (alturas puestas a mano por [CC], no medidas) quede bajo; en la prueba del Ancla las alturas las ponen las reglas, de modo que un `exag`/`vScale` global sería un parámetro de la regla. Que 149 pida V0 y 206 V2 apunta a alturas de datos (4e), no a un `exag` por escena.

## 3. Plan: 4d-2 v3 (`claude/stage_m6_paso4d2_go.md`, sustituye al de v275; no se pegó)
- Roles separados de las 4 herramientas: `heroFrac` calibrado por escena (D1, con la medida cabeza–pies); `exag` y `vScale` en rejilla V0 (1;1), V1 (1;1,3), V2 (1;1,6), S1 (1,25;1,0: solo ángulo), S2 (1,25;1,3: ángulo y piezas); `tilesPerH` medido y propuesto, no aplicado (D4b: q = razón render ÷ toma de distancias en alturas de héroe; propuesta = `tilesPerH` × q; mediana global).
- Se descarta V3 (1,6;1,6). Hojas de 6 paneles: toma | V0 | V1 | V2 | S1 | S2. Resto igual que v275 (D0, D1, D2, D4 pilares, D5 lados, D6 minimapa).
- Con S1 vs V0 [U] ve el efecto del ángulo solo; con S2 vs V1, el ángulo sumado a la altura de piezas.

## 4. Pendiente
- [U]: confirmar la lectura de «reaul» y de las escenas no comentadas; pegar el 4d-2 (versión de este mensaje).
- Después: 4e (datos, orden de v272 §6), `heroAt` por puntos de referencia, y decidir `tilesPerH` (4d-3). «guardar»: el documento de estado sigue en A108/T19.

► A156 · R1.3 · veredicto de [U] sobre las hojas del 4d: 0204 y 0214 → V1 (se ven las cimas de pilares y parapeto como en el remake); 0149 → V0 («a menos que tengan reaul», lectura: salvo alturas reales); 0206 → V2 (paredes bajas); «V1 es suficiente» como base; [CC] no usa las 4 herramientas
► A157 · R1.3 · las 4 herramientas: `heroFrac` (zoom) y `tilesPerH` (relación héroe-mundo) fijan la escala; `vScale` multiplica todas las alturas y con cámara fija equivale (ortográfica, sin verificar) a tan(pitch') = tan 25° ÷ s (1,25 → ≈ 20,5°; 1,6 → ≈ 16,2°); `exag` solo sube piezas y no cambia la vista; la rejilla del 4d solo movía `exag` por diseño de [R], no por elección de [CC]; pitch medido en tomas ≈ 25–28° (2 hexagramas), no apoya por sí solo un ángulo más plano
► A158 · R1.3 · 4d-2 v3: `heroFrac` calibrado por escena + rejilla V0 (1;1), V1 (1;1,3), V2 (1;1,6), S1 (1,25;1), S2 (1,25;1,3) + `tilesPerH` medido y propuesto sin aplicar (q = razón render ÷ toma; propuesta = `tilesPerH` × q)
