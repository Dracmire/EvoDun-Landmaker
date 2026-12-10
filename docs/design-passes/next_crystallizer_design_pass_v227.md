<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v227.md | created_at: 2026-11-11T08:39:45.645117Z -->

# Design pass v227 — A-OK completo definido, DAC dentro de M4, Paso 0 de M6 propuesto (2026-11-11, ~05:50)

Etiquetas: [U] usuario · [R] revisor (yo) · [Ref] material de referencia · [Repo] código o docs en el repo.

## 1. Decisiones de [U] (05:37)
1. **A-OK completo = Capacidad ✓ + M6 + M4.** Quedan FUERA del A-OK: M5 (guardar y recargar) y el aspecto (T15). M5 sigue en el MVP como comodidad. [U]
2. **PLANTILLA de escena dorada aprobada** (v0 → v1, sin cambios de contenido): `claude/PLANTILLA_escena_dorada_modo3.md`. Las decisiones D-a…D-l del §8 son las del trono y se piden de nuevo por escena. [U]
3. Ancla y reglas numeradas de la Brújula: sin tocar. Esta definición del A-OK es coherente con el Ancla (prueba Capacidad y Generación) y no la modifica.

Capacidad ✓ se apoya en el A-OK de [U] sobre Forest (toma 1) y en el A-OK parcial del trono (11 nov, 04:37). Según mis notas, la toma 1 de Forest sigue siendo una excepción a la regla de billboards (≈ 65 %): [U] la aceptó; no se rehace salvo que lo pida.

## 2. La parte DAC [R]
**VERIFICADO** (notas v172, v173, v175 y v181 del Project): M4a (#81, mergeado `ac23cdf`) midió las salas de DAC 14, 44 y 31, cada una como ventana de una sala, contra la tabla `BANDS`. Según v175 las tres pasan orientación, planos, cierre del vacío (M3a cerrado) y escala del héroe (M5a 0,138–0,139, por construcción); la meta cae en cuadro en 44 y 31. Los rasgos 7 y 8 no aplican a DAC.
**INFERIDO** (no medido hoy): esas lecturas siguen valiendo, porque #89 y #90 dejaron idénticos a `main` los 22 estados `m2` y las imágenes de `regress` fuera del trono (solo T13).
**NO VERIFICADO**:
- Si las salas de DAC traen niveles propios o salen planas.
- Si las herramientas del trono (volúmenes, cintas de alfombra, sliders) mejoran o empeoran las salas de DAC.
- La guía del camino y el ritmo de props en pares (v175 §4, puntos 1 y 2: «entran») no se hicieron para DAC: M4c quedó superado por las tomas doradas.

**Papel de DAC en el A-OK:** segunda fuente (regla 7), sin remake de par. Su juez son las bandas y el ojo de [U] (control de fallas, v180), no un parecido con DQ3. DAC no es fuente de M6: M6 es sobre mapa viejo sin anotar.
**Trabajo que queda en M4 para DAC** (barato): volver a correr `tools/ui/m4_pair.js` sobre `main` (≈ 15 s en v173) para tener la tabla vigente; mirar una toma de las salas 14 y 44 con las herramientas del trono; escribir la lista de fallas si la hay (el gate admite «tabla o lista de fallas», MVP §0).

## 3. «¿El trono como generador?» — aclaración [R]
No. El trono NO se convierte en generador ni se toca: sigue cerrado. Lo que propongo es un **Paso 0 de M6, solo informe, en una copia**:
- (a) Tomar MAPA 1 sin la anotación de relieve (alturas / terrazas, zona NAVE, volúmenes, excepción de `planes`, cintas, props), solo con las clases de tile (suelo, muro, pilar, alfombra), que es lo que daría un mapa viejo. Correr las reglas actuales. La diferencia con el trono aceptado es la **lista de trabajo de M6**, medida y no opinada.
- (b) Inventariar los mapas viejos del repo (`old/`, rips de Paco) y elegir UNO de tipo distinto (cueva, torre o exterior con agua) como **prueba ciega**.
- Regla: el trono sirve para ENCONTRAR huecos; el otro mapa sirve para VALIDAR. No se ajustan reglas al segundo hasta correrlo una vez sin tocarlas. Si no, M6 copiaría el trono y no generalizaría (alarma A12 de la plantilla).
- Límite: MAPA 1 se leyó a mano de la mitad SFC del par; no es una imagen cruda. La clasificación imagen → tiles (semilla: el clasificador de color de Aurhea, M3b) es un subproblema aparte; el Paso 0 informa si hace falta.
Estado: propuesto, NO pegado a CC, pendiente del go de [U].

## 4. Abierto
- [U]: go al Paso 0 de M6 (§3).
- Heredado: ratificar el criterio de oclusión del 35 %; prompt docs-only de `CLAUDE.md` (#89 + #90); quitar el enlace de sesión del cuerpo de #90 (repo público); borrar ramas `stage-throne-volumes` y `stage-throne-dress`; política de la línea de atribución en commits y PR; Ancla v2 y sus 7 sugerencias; M2d, T02, T05/T11, T13, T14.

► A072 · R1.3 · A-OK completo = Capacidad ✓ + M6 + M4 (par + salas de DAC), sin M5 ni aspecto [U]; plantilla v1 aprobada; DAC ya medida en M4a (sin fuente remake)
