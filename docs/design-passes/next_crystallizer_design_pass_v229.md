<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v229.md | created_at: 2026-11-11T16:32:54.778530Z -->

# Design pass v229 — Revisión del Paso 0 de M6 (informe de CC, 11 nov ~13:30)

Etiquetas: [U] usuario · [R] revisor (yo) · [Ref] material de referencia · [Repo] código o docs en el repo (main `e882c5c`) · [CC] informe de CC.

## 1. Qué entregó CC [CC]
Paso 0 de solo lectura (≈ 30 min; nada en el repo ni en ramas; capturas propias en `tools/ui/out/m6/`, ignorada). Respuestas a las 6 preguntas de `claude/stage_m6_paso0_go.md`. Resumen:
- **PARADA:** ninguna regla de `src/` crea o cambia niveles caminables desde el trazado; las únicas fuentes de altura caminable son el rol `elevation` y las escaleras talladas en las puertas. `border.js`, `planes.js` y `volumes.js` solo mueven tiles bloqueados (`insertLevels`); `pocket.js` es de DAC (capa de salas, tipo Diorama).
- **PARADA:** el relieve del trono no se deduce del mapa viejo. En la mitad SFC solo hay dos pistas: la línea roja del escalón del estrado y el reborde en L de la banda norte. Los 3 escalones de la alfombra no tienen marca. Reproducirlos exige una tabla escrita para el trono (copiarlo).
- **Contradicción declarada:** el visor SÍ acepta un PNG crudo (`ui.js` 595-598: una sola imagen = `elevation` por el canal V), pero convierte brillo en altura, sin clases.
- **Ablación (variante PLANA del trono, 8 posiciones):** vacío 0 / 0 %; alfombra visible igual o mejor (p. ej. 90,1 / 90,3 en (17,18)); peor tile igual o mejor (27,1 → 10,7 % en el trono). Se pierde solo: los niveles caminables (6 → 1: estrado y 5 contrahuellas), pilares `Q` 6,05 → 5 H y muro norte 9,05 → 8 H. No cambian: muros laterales, frente de `planes`, ventana, yaw, 8 candelabros.
- **Rejilla / clases:** el método de Aurhea aprende la rejilla en Forest, Aurhea, aldea élfica y Rimuldar; falla en castillo, cueva y torre (fondo negro / cielo repetidos). En el fotograma reescalado del trono la escala no se detecta (FFT 34,8, desfase 22,75, real 27,06). k-means sobre la firma del tile acierta 89,4 % (k = 5) y 95,3 % (k = 8) en el trono; falla en los 6 pilares (el sprite está medio tile desplazado), en 11 tiles de alfombra con oro y en el trono.
- **Candidatos a mapa ciego:** elven_village (rebordes de acantilado en terrazas, una escalera, estanque, recinto del trono), rimuldar (foso y un islote con edificio), castle_scenario (otro salón del trono; rejilla no aprendida), cave y tower (rejilla no aprendida). Ninguno con par de remake encontrado.
- **Contrato:** (a) script por mapa con función común, (b) script genérico en `tools/`, (c) módulo JS en el visor. Solo (c) cumple «cargado en el visor»; coste alto (k-means, etiquetado de piezas y transformadas de distancia a JS). Recomendación de CC para el Paso 1: probar la regla genérica «cada reborde visible = un subnivel» sobre elven_village.

## 2. Qué verifiqué [R]
VERIFICADO:
- Las lecturas de la línea base coinciden con las mías de v223/v224 (90,1 / 91,2 / 88,4 / 87,1 / 92,6 % de alfombra y 21,7 / 15,3 / 23,7 / 25,5 / 12,4 % de peor tile en (17,18), (17,13), (17,21), (17,23), (17,8)).
- Las referencias de código: `ui.js` 595-598 (una imagen → `elevation`), `insertLevels` en `border.js:50`, `planes.js:59` y `volumes.js:43`, `pocket.js:226` (tipo Diorama), `orient.js:29-33` (con POI el eje es entrada → POI; sin POI cae a otras ramas), `GREY_B` de Forest.
- Forest: las zonas salen de un k-means del mapa del REMAKE deformado con 11 puntos de control (`forest_plains/annotated/derive_roles.py`); el mapa viejo apenas interviene. (Corrección menor: `GREY_B` tiene 5 niveles distintos, 20 / 33 / 45 / 57 / 68; el 45 se repite en dos clases; CC contó 6.)
- A ojo, sobre los originales: en la mitad SFC del trono se ven la línea roja a media alfombra y el reborde verde en L con el suelo de la banda norte de textura distinta; no hay ninguna marca en las contrahuellas. En elven_village se ven los rebordes de acantilado marrones, una escalera junto al muro del recinto, el estanque y el recinto con alfombra roja.
NO VERIFICADO por mí: los números de la variante PLANA (no reconstruí la copia), la precisión de k-means, los valores de rejilla y la tabla de candidatos fuera de elven_village. NO visto: `accepted_vs_flat_axis18.png` (está en la carpeta ignorada de CC).

Nota sobre mi texto de v228: «el visor no tiene vía para un mapa viejo crudo» era fuerte; el cuerpo de la nota decía bien que una imagen suelta se lee como `elevation`. Lo exacto: la vía existe pero no clasifica.

## 3. Hallazgos [R]
1. **La mayor parte de la mejora visual del trono no depende del relieve caminable.** La ablación conserva muros, pilares, frente de `planes`, yaw y candelabros; lo único que se pierde del relieve es el estrado y las contrahuellas (0–1,05 H). Las sondas de oclusión y vacío no ven el relieve: el plano puntúa igual o mejor. Hipótesis [R], no medida visualmente: el grueso de lo que [U] vio mejorar sale de las CLASES (muro, pilar, suelo, alfombra) más las reglas de verticalidad, no de la altura caminable. Falta que [U] mire la hoja plano contra aceptado.
2. **M6 se parte en dos, con pesos distintos:** M6a, clases → roles (zonas, bloqueados, `path`, `poi`) de forma genérica; y M6b, relieve por pistas visibles (reborde = subnivel), solo donde la imagen lo muestra y plano donde no.
3. **El POI es un hueco que el Paso 0 no cubrió:** sin POI `orient` pierde su eje de entrada → meta, y `props` pierde el objetivo. M6a tiene que deducirlo (¿fin de la banda de `path`, el sprite del rey o la punta de la península?) o la regla se queda sin meta.
4. **Dónde vive el contrato:** (c) es el único que cumple el Norte al pie de la letra, pero su coste es alto y las reglas aún se mueven. Propuesta [R]: prototipar en (b) un script genérico en `tools/`, y portar a JS solo cuando las reglas se estabilicen. Interpretar si el A-OK acepta (b) es decisión de [U]; el texto del Ancla no se toca.
5. **Los mapas ciegos no tienen par de remake:** el parecido se juzga contra el original y el ojo de [U]; el gate M4 sigue sobre los pares de Forest y Aurhea. ◇ T16 en el Registro de tangentes: no existe un juez de composición reproducible; hoy las sondas miden fallas, no parecido.

## 4. Decisiones que se piden a [U]
- D-M6-a: ¿partimos M6 en M6a (clases → roles) y M6b (relieve por pistas)? Defecto [R]: sí.
- D-M6-b: ¿el A-OK acepta un script genérico que produzca el pack, dejando el JS dentro del visor para después? Defecto [R]: sí.
- D-M6-c: mapa ciego = elven_village (rasgo 7), con rimuldar como segundo para el agua (rasgo 8). Defecto [R]: sí.
- Mirar la hoja `tools/ui/out/m6/accepted_vs_flat_axis18.png` y decir si el trono PLANO es aceptable como composición (decide cuánto pesa M6b).
Con «ok» a los tres, el Paso 1 es un prototipo en una copia desechable (grid + k-means + zonas + POI en elven_village y en las fuentes ya anotadas, medido contra ellas) y la regla «reborde = subnivel» como experimento aparte.

► A074 · R1.3 · Ablación: el trono plano conserva muros, pilares y verticalidad y puntúa igual o mejor en oclusión; solo se pierden estrado y contrahuellas (hand-written, sin pista en el original salvo 2 de 5); M6 se parte en clases → roles (M6a) y relieve por pistas (M6b)
◇ T16 · no hay un juez de composición reproducible; las sondas miden fallas, no parecido
