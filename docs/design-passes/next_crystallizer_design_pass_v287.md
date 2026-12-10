<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v287.md | created_at: 2026-11-14T16:25:53.029926Z -->

# Design pass v287 — [U] define «plano» (hotspot y bandas), propone 2 cámaras, rojo estructural deducido y «4 → 5» (2026-11-14, tras el mensaje de las 13:23)

Etiquetas: [U] usuario · [R] revisor (yo) · [CC] informe de CC · [Repo] código en el repo (solo lectura, copia en 2c4eb33; la base de CC es otra).

## 1. Qué llegó (13:23), resumido con fidelidad
1. **«Plano» = banda + solape, pero con propósito.** Cada sala tiene un propósito y, por tanto, un área de pantalla que es su *hotspot* (normalmente donde hay un POI, como un tesoro, o el área más grande enmarcada). La gran diferencia del remake: pone todas las salas en el mismo plano, así que con la cámara se ven las salas sobre el eje de la cámara; sumado a los efectos difuminados, cumple «show, don't tell». Antes y después del hotspot se dibujan bandas. En 0202 el hotspot es pequeño (el área sobre la escalera y entre los pilares, o la escalera misma, que enmarca a propósito): la banda de la escalera es el POI, la de arriba es la escalera, la de abajo es el piso g0; pero la sala continúa al fondo (eje Z), y ahí hay otra banda con la 2.ª escalera. Las bandas posteriores «parecen más lejanas» y están difuminadas (nosotros no difuminamos), pero tienen propósitos propios. Como el personaje se mueve, cada banda es potencialmente un encuadre: la cámara siempre ve más que la sala exacta, y cerca de un borde se ven las otras salas. Las salas de Najimi son pequeñas para que siempre se vea lo que viene después; para dar perspectiva se usan trucos de profundidad.
2. **Dos cámaras.** Una principal (la que da la toma, la vista actual) y una de maqueteo solo top-down, para que CC compare contra el mapa sin el sesgo de la perspectiva («para él la perspectiva solo estorba en el maqueteo»).
3. **Rojo estructural: debe deducirse.** El rojo nace de perspectivas obstruibles: si se entiende dónde están los muros y las zonas «duras», el resto es calcular la proyección de la altura; sobre el mapa real hay X proyecciones posibles y, al comparar con la cámara, solo 1 o 2 funcionan.
4. **«4 héroes»:** lo dijo a ojo; «puede ser 5».
5. **Borrado de copias temporales:** pregunta por qué insisto, si no las necesito y por qué están aquí y no en el repo.

## 2. Lectura de [R]
VERIFICADO (copia 2c4eb33, `src/ui.js:12–18`, `src/modes.js:8, 79`, `src/ui.js:354, 748`):
- El banco de cámaras del visor ya incluye la Cam 5 «Top 80° (ortográfica, yaw 0)»; el modo 3 (Stage) lista las 7 cámaras; el cabeceo se limita a 15–89° (con el desvío de arrastre ±15 se llega a 89°). Es decir, la cámara de maqueteo existe en la copia revisada (casi cenital; 80°, no 90°). NO VERIFICADO: que la base de CC (e882c5c) sea igual, que la ventana del Stage y el héroe se dibujen bien en la Cam 5 y que 80° baste (a 80° una altura h se desplaza ≈ 0,17 h en pantalla).
- La Cam 6 declara yaw 0 en el banco; cada ejemplo puede fijar otro (el ejemplo `dac_stage` declara 180).
HIPÓTESIS de [R] (sin probar):
- **Plano medible.** Con yaw fijo, una banda de pantalla corresponde a un intervalo de Z del mapa, es decir, una franja de filas de la planta. Esa es la razón por la que la cámara de maqueteo sirve: las bandas se miden en la planta (en tiles) y no en píxeles con perspectiva.
- **Por qué faltan planos.** Los planos que [U] da como ausentes (A175: 0149 planos 3–5, 0143 planos 2–4, 0202 la 2.ª escalera lateral, 0206 la muralla y las antorchas) podrían ser bandas tras el hotspot que viven fuera de la sala del héroe: el 4e y el 4e-2 reparan una sala por pase y cada sala queda como una isla. Se prueba en el inventario marcando, por banda, «dentro de la sala» o «en la sala siguiente».
- **Reparto de trabajo de las dos cámaras.** La planta (Cam de maqueteo) comprueba huellas y posiciones en tiles contra el mapa 4F (la «disposición» del método DQ3 del Ancla) sin perspectiva; la principal comprueba la composición contra la toma (lo que juzga [U]). La planta NO ve alturas: estas siguen saliendo de la cámara principal ((aparente ÷ vScale)^(1/exag)).
- **Rojo deducido.** Formulación de [R] de lo que dice [U]: una zona dura es candidata a obstructor (rojo) si su proyección cae sobre el hotspot o una banda; entre las alturas candidatas (clases discretas) se queda la que concuerda con la toma. Es el cálculo de altura aparente que hoy se hace a mano por pilar. Abierto: tamaño del espacio de hipótesis (hay que acotar las alturas a un conjunto discreto).
- **«4 → 5».** Coincide con la medida de [CC]: 5,0 integrantes entre los 2 pilares de la escalera (rango ≈ 4,1–6,4). El objetivo de I pasa a 5 (±1). El render dio 4,4 con el sprite de la toma (≈ −12 %; causa no medida).
- **Borrado.** Mis copias son borrador de trabajo en el contenedor de la sesión (se recicla por inactividad): las notas viven en el Proyecto, el repo es de solo lectura para [R] por reglas de [U], y los fotogramas del remake no deben ir al repo. No hacen falta para seguir (salvo las hojas de `p4e2` mientras no se miren todas). Se retira «borrar copias» de los pendientes; no se vuelve a preguntar.

## 3. Propuesta: paso 0 común (sin cambiar datos; sin prompt escrito hasta que [U] lo confirme)
Para cada una de las 8 escenas, en la sesión actual de CC (tiene el estado 4e-2; no hace falta bifurcar porque no modifica datos):
1. Hoja doble: cámara principal + planta (Cam 5 u otra de maqueteo) con la cuadrícula en tiles, el héroe y la huella del encuadre.
2. Comparar huellas y posiciones con el mapa 4F en tiles (disposición).
3. Inventario de planos: hotspot, bandas numeradas (intervalo de Z), rol de cada una y «dentro de la sala / en la sala siguiente»; presente / parcial / ausente.
4. Dar las alturas de los obstructores como proyección candidata frente a la toma (para el rojo deducido).
La bifurcación de CC solo hace falta cuando una línea empiece a cambiar datos (4e-3 reparar, o la prueba B / C de T26).

## 4. Pendiente
- [U]: confirmar si escribo el paso 0 (y si lo corre la sesión actual de CC); confirmar mi lectura de las bandas de 0202 (¿«arriba» = la terraza sobre la escalera?); juzgar `p4e2.zip`; PRs #92 / #91.
- Cambio de visor (no se sigue): cámara cenital pura (90°) con cuadrícula en tiles y huella del encuadre de la Cam 6 superpuesta, solo si la Cam 5 no basta (T27).
- «commit» sigue en A108 para Preguntas abiertas y Bitácora; el Registro está guardado hasta A188.

► A191 · R1.3 · [U] define «plano»: cada sala tiene un hotspot (el POI o el área más grande enmarcada); las bandas se dibujan antes y después del hotspot sobre el eje de la cámara; el remake pone todas las salas en el mismo plano, así que el eje atraviesa varias y el fondo se ve difuminado («show, don't tell»); en 0202 la banda de la escalera es el POI y la del fondo lleva la 2.ª escalera; el héroe se mueve, así que cada banda es un posible encuadre y las salas de Najimi son pequeñas para que se vea la siguiente
► A192 · R1.3 · [U] propone 2 cámaras: la principal (la toma) y una de maqueteo solo top-down para que CC compare contra el mapa sin sesgo de perspectiva; en la copia 2c4eb33 del visor ya existe la Cam 5 (ortográfica, pitch 80°, yaw 0) y el modo 3 la lista (NO VERIFICADO en la base de CC ni su uso con el Stage)
► A193 · R1.3 · [U]: el rojo estructural se deduce (nace de perspectivas obstruibles: conocidos muros y zonas duras, se calcula la proyección de la altura; de las proyecciones posibles del mapa, comparando con la cámara solo 1 o 2 sirven)
► A194 · R1.3 · [U]: el «4 héroes» era a ojo, «puede ser 5»: coincide con la medida de [CC] (5,0 entre los 2 pilares de la escalera); el objetivo de I pasa a 5; el render dio 4,4 con el sprite de la toma (≈ −12 %, causa no medida)
► A195 · R1.3 · hipótesis de [R] (sin probar): los planos ausentes de A175 son bandas tras el hotspot que viven en la sala siguiente (cada sala reparada como isla); el inventario debe marcar «dentro de la sala / en la sala siguiente»; con yaw fijo una banda es un intervalo de Z del mapa, medible en la planta
◇ T27 · cámara cenital pura (90°) con cuadrícula en tiles y la huella del encuadre de la Cam 6 superpuesta, solo si la Cam 5 (80°) no basta; es un cambio de visor, fuera de la rama (no se sigue)
