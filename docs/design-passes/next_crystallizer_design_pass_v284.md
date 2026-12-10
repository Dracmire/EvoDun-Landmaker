<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v284.md | created_at: 2026-11-14T05:50:24.379103Z -->

# Design pass v284 — aclaraciones de [U] (206, pasillo de 4), prompt 4e-2 corregido y análisis de T26 (idea HD-2D) (2026-11-14, tras el mensaje de las 02:47)

Etiquetas: [U] usuario · [R] revisor (yo) · [CC] informe de CC · [Repo] código en el repo (solo lectura, copia en el commit 2c4eb33; `main` reportado antes como e882c5c).

## 1. Qué llegó (02:47)
1. El segundo «204» del mapa, abajo a la izquierda, es en realidad **206** (error de tipeo).
2. El pasillo se mide en **personajes caminando a la vez, uno al lado del otro**: «los 2 pilares y el pasillo en general aguantan 4 héroes caminando lado a lado»; los tiles y los personajes guardan una relación, también en el remake.
3. Pide: el prompt corregido y, después, analizar la idea aparcada (T26).

## 2. Prompt 4e-2 corregido (`claude/stage_m6_paso4e2_go.md`)
- Rótulo 206 confirmado; se aclara que 206 y 214 caen en el salón inferior pero [U] las trata como salas distintas (la frontera la saca CC de tomas + mapa; si no queda clara, no repara esa sala, sin parada global).
- Pasillo de I: criterio = capacidad de lado a lado = ancho libre entre pilares enfrentados ÷ ancho de un integrante; objetivo 4. CC mide en la toma el ancho del sprite y el ancho libre de cada par (los 2 de la escalera y los de las filas). Referencia calculada por [R]: `HERO_W` = 0,4 H (copia 2c4eb33; NO verificado en la base de CC) → 4 de lado = 1,6 H ≈ 2,4 tiles a `tilesPerH` 1,5. Si la toma da otra cifra, reporta ambas, sin forzar. Nueva medida (g) y criterio (5) ajustado.
- La discrepancia de v283 (a ojo, pilares cercanos de 0204 a ≈ 8–17 anchos) queda abierta: puede ser que el «4» sea el pasillo interior o los 2 pilares de la escalera, o que el ancho del sprite en la toma sea mayor que el marcador; la resuelve la medida de CC.

## 3. Análisis de T26 (la idea de [U]) — lectura de [R]
### 3.1 La idea, formulada para poder probarla
HD-2D no es «3D con más detalle»: es profundidad **organizada en planos** (bandas con solapes parciales) sobre geometría con altura real; los efectos (desenfoque, fisheye) van encima de planos construidos, no en su lugar. Tres capas (propuesta de [R], no de [U]):
- **L1 · geometría** (altura real, perspectiva): profundidad continua, un gradiente. Lo da el 3D.
- **L2 · planos** (fondos falsos, obstrucciones parciales, primer plano y fondo construidos, varios planos por sala): profundidad discreta, la gramática de 16 bits.
- **L3 · exageración y atmósfera** (fake horizon, isometría como framing, desenfoque o fisheye de los planos extremos, más altura aparente).
Lo que dice [U] equivale a: L1 sola = «3D con profundidad y nada más» (el mock viejo); L3 sin L1 no funciona («solo efectos no logra expresarlo»). Falta decir qué le exige L3 a L2: ahí está la hipótesis.
En el mock viejo (lo que [R] ve a ojo): un tronco de perspectiva continuo con una sola franja (la alfombra) que recorre toda la imagen; columnas a los lados, sin horizonte, sin fondo detrás de la pared del fondo, sin obstructor en primer plano. Es coherente con el diagnóstico de [U].

### 3.2 Qué respalda la idea en lo que ya existe (VERIFICADO con datos del proyecto)
- A175: [U] juzga cada toma por planos, y sus fallos del 4e son planos ausentes (0149 planos 3–5; 0143 planos 2–4; 0202 la 2.ª escalera lateral; 0206 muralla y antorchas; 0156 pilares, pasillo y barandas), no posiciones en píxeles: explica por qué las medidas de [R] (cobertura, q) fallaron (A178).
- 4d-2: en las 5 escenas con veredicto, al menos una de las 2 variantes aceptadas por [U] lleva exageración (exag > 1 o `vScale` > 1.0); en 4 de 5 lo son las dos (149 es la única que admite V0). Es una correlación con un confundente: `vScale` 1,25 también aplana el pitch aparente.
- v259: el rojo no es una clase del mapa sino un overlay que se define después de resolver verde y azul, y «algunas obstrucciones son solo decorativas (fake height)». T26 añade lo contrario: otra parte del rojo es ESTRUCTURAL para la profundidad. Distinción nueva: rojo de profundidad (forma un plano que solapa al siguiente) frente a rojo decorativo.

### 3.3 Qué implica (lecturas de [R]; sin probar)
- **Los planos pasan a ser dato de primera clase.** Hoy son una lista escrita por [U]; para que sirvan de regla y de criterio medido hay que definir «plano»: banda de pantalla + rol ∈ {obstructor, franja transitable, hueco que revela profundidad, línea de escalera, baranda/parapeto, fondo} + el solape con el plano siguiente. Las listas de [U] mezclan banda de pantalla y profundidad: eso hay que ordenarlo. El 4e-2 ya mide presente / parcial / ausente por plano.
- **Las técnicas de [U] viven en tres sitios.** Datos: obstrucciones parciales, fondos falsos, varios planos por sala. Cámara: fake horizon (pitch / `vScale`), isometría como framing (`heroScreen`, `heroFrac`, yaw, variante S1/S2). Post-proceso: desenfoque o fisheye de primer plano y fondo. El 4d mostró que el encuadre solo ya cambia mucho el resultado: la cámara es parte de la gramática y una regla tendría que producirla, no solo el terreno.
- **El visor ya tiene dos palancas de exageración con alcance distinto** (VERIFICADO en 4d-2/4e): `exag` solo agranda muros, volúmenes y objetos; `vScale` multiplica TODAS las alturas, escaleras incluidas (la de 0206 ≈ 2× la toma, a ojo ±0,06). La idea de [U] pide exagerar la arquitectura que forma planos, no las superficies de caminar: `exag` (o una palanca nueva solo para obstructores) y no `vScale`. Además, dato ≠ altura mostrada: debe ser una transformación declarada (el error de I en el 4e).
- **L3 de post-proceso no existe todavía**: en la copia revisada (2c4eb33) no hay desenfoque ni profundidad de campo en el render del Stage (solo desenfoques de terreno en la generación). NO VERIFICADO en `main`. Por la regla «núcleo primero, pulido después», L1 y L2 son núcleo y L3 es pulido.
- **Con el Ancla:** «se parece» = composición por planos, así que el éxito de las reglas sería conservar la cadena de planos del mapa viejo. El mapa viejo del proyecto llega como imagen (no como datos con bits de prioridad): la cadena de planos tendría que inferirse del trazado (columnas, caras de muro, parapetos). NO VERIFICADO qué contiene el dato del viejo en la prueba ciega.

### 3.4 Riesgos y lo que no se sabe
- «Plano» sin definición operativa aceptada por [U] (§3.3).
- Muestra pequeña y juzgada a mano: 7 tomas del piso 2; los planos los lista [U].
- El remake compone cada toma a mano; una regla quizá dé terreno + cámara genérica: el techo es desconocido.
- «Más exagerado» puede pedir escala por plano (el primer plano más grande), que no es ni `exag` ni `vScale`.
- La correlación del 4d-2 no separa exageración de pitch.

### 3.5 Prueba mínima propuesta (decide [U]; sin ejecutar)
Tras el 4e-2, en una escena que [U] vea casi terminada (0202 o 0149): A = datos del 4e-2; B = A + los planos que falten de su lista; C = A + exageración de obstructores sin planos nuevos. [U] ordena cuál «se lee HD-2D». La idea predice B > C ≥ A y es falsable: si C ≥ B, los planos no son lo principal. El 4e-2 ya hace A → B por sala; el coste extra es C y el orden de [U].

## 4. Pendiente
- [U]: ¿«plano» = banda de pantalla + rol + solape es una definición útil o falta algo?; ¿el rojo estructural lo marcas tú al leer o debe deducirse?; pegar el 4e-2 a [CC] con el mapa 4F original y el anotado.
- [U]: PRs #92 / #91; «guardar» (documento de estado en A108 / T19; A109–A184 y T20–T26 solo en notas); borrar o no mis copias temporales (`/home/claude/map_work`, con recortes del remake: [U] rechazó el borrado y no se hizo).

► A182 · R1.3 · [U]: el segundo «204» del mapa (abajo a la izquierda) es 206; el pasillo se mide en personajes caminando lado a lado y «los 2 pilares y el pasillo en general» aguantan 4; el 4e-2 se corrige con ese criterio (capacidad = ancho libre ÷ ancho de integrante; referencia calculada de [R], con `HERO_W` = 0,4 H de la copia 2c4eb33 sin verificar en `main`: 4 de lado = 1,6 H ≈ 2,4 tiles) y CC lo mide en la toma
► A183 · R1.3 · análisis de T26: [R] formula la idea en 3 capas (L1 geometría continua, L2 planos discretos con solapes, L3 exageración/atmósfera); respaldo en lo existente: A175 y los fallos del 4e son planos ausentes, en las 5 escenas del 4d-2 una de las 2 variantes aceptadas lleva exageración (4 de 5, ambas), y el rojo de v259 es overlay de obstrucción «en parte decorativo» (T26 lo divide en rojo de profundidad / decorativo); sin probar
► A184 · R1.3 · del análisis de T26: el visor tiene 2 palancas de exageración con alcance distinto (`exag`: muros/volúmenes/objetos; `vScale`: todas las alturas, escaleras ≈ 2×) y la idea pide exagerar la arquitectura, no la superficie de caminar; no hay desenfoque ni DoF en el render del Stage en la copia revisada (2c4eb33; NO VERIFICADO en `main`), así que L3 de post-proceso no existe todavía
