<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v202.md | created_at: 2026-11-10T18:44:46.241768Z -->

# Design pass v202 — decisiones D-a…D-d del usuario, #86 mergeado y hallazgo de la fuente real de la sala (2026-11-10, ~16:10)

> ⚠ Corrección (v204, 16:30): el punto 3 de §2 y el ► A041 están equivocados en un hecho: `old/castle_scenario.png` NO es la sala del par (es otra versión, rip del remix de Paco; comparación en v204 §2). El resto (decisiones de [U], el par, la captura naranja = otra sala) sigue valiendo. Esta nota no se reescribe: el Registro no pierde filas.

Etiquetas: [U] usuario · [R] revisor (yo) · [Repo] código/docs/imágenes del repo · [CC] informe de CC · [Ref] visto en una referencia.

## 1. Qué decidió [U] (15:40)
- D-a: «MAPA 0 correcto; busqué a propósito la misma sala; la prueba es el águila en el fondo». Eligió, de las 3 imágenes con tronos, la que venía comparada con el remake en la misma imagen (cree que es Aliahan).
- D-b: «reproducir todo, como dices» → las columnas de primer plano que cortan el cuadro se reproducen (volúmenes en celdas bloqueadas del borde lateral, fuera de los pasillos).
- D-c: usar el clip («el que entregué es de DQ3»); si se designa otra sala dorada, hace falta otro clip; propone la «torre del soñador» como el otro interior.
- D-d: sí, `orient`, `planes` y `props` (y `volumes`) encendidos.
- «#86 está mergeado» [Repo, verificado]: `main` = `82367fc` (merge de `df30021`, 15:40 hora local). La cuarentena de D1 queda cerrada en el repo.
- «procede»: Paso 0 de solo lectura listo para pegar (v2).

## 2. Lo que encontré al abrir las imágenes [R] (a ojo; imágenes del repo, material de terceros: no se copian)
1. **El par es `pairs/p_20261029_192049_throne_room_orig_remake.png`** (1342 × 376; izquierda SFC, derecha remake). En el remake: muro de ladrillo con el ÁGUILA (emblema) arriba al centro, entre estandartes; estatuas de armadura a los lados del estrado; estrado de dos escalones con el rey; candelabros; dos masas/columnas grandes que cortan el cuadro a izquierda y derecha; macetas con flores en los bordes; la alfombra roja sube por escalones desde el primer plano.
2. **La captura naranja de D1 (`remake/r_20261029_054537_throne_room_orange.png`) es OTRA sala** (suelo beige, lámparas colgantes, alfombra naranja, séquito de 5). No tiene mapa viejo ni águila: coincide con el comentario de #84 «No verified old map for this room» y explica que D1 no tuviera mapa de origen. La referencia del remake para el trono rehecho es la MITAD DERECHA del par.
3. **El mapa viejo real ya está en el repo**: `old/castle_scenario.png` (741 × 660, rip de Paco, 16 px por tile; panel derecho x ≈ 290–692, y ≈ 18–640 ≈ 25 × 39 tiles, a ojo). Es un SALÓN EN CRUZ: alcoba del trono arriba (trono, cortina roja, emblema arqueado encima = el águila), alfombra larga con 4 medallones, 3 filas de pilares por lado, 4 jardines con seto y losa central, alas laterales con antorchas, pasillo de entrada abajo. El MAPA 0 de v88 (18 × 12, a mano) es una lectura simplificada (2 filas de pilares por lado, sin jardines): vale por la disposición axial, pero la fuente primaria debe ser el rip (es además la forma natural de la prueba de Generación: un mapa viejo cargado). D-a queda registrado como «misma sala, disposición correcta»; la elección rip contra MAPA 0 la informa el Paso 0 y la decide [U].
4. **El clip es de DQ2.** El título del video (página de YouTube, medido el 10 nov a las 04:40) es «DRAGON Quest 2 HD-2D Remake True Ending Part 2/2» (TheGameOverShow). Leo «el que entregué es de DQ3» como la IMAGEN del trono, y «usar el clip» como decisión de que el clip siga siendo la referencia de movimiento (método: paralaje por profundidad, sala axial en capas, masas cortadas por el borde, muro del fondo que entra al acercarse). La composición de ESTA sala sale del par (un solo fotograma). Si [U] tiene un clip del salón de Aliahan en DQ3 HD-2D, sustituye al de DQ2 como referencia de movimiento. A confirmar por [U].
5. **Torre del soñador (propuesta [U] para el otro interior):** el repo tiene otra torre, `old/tower_scenario.png` + `pairs/p_20261029_192214_tower_hall_orig_remake.png` (sala de torre del escondite de Robbin 'Ood). No sé si es la que [U] llama «del soñador»: si lo es, ya hay mapa viejo y par y falta el clip; si no, faltan los tres. Sin código hasta cerrar el trono.

## 3. Cambios al plan v201 (se aplican en el Paso 0 v2, `claude/stage_m3_trono_paso0_go.md`)
- Fuente: rip real primero (zonas = alcoba, nave norte, nave sur, jardines, pasillo; ventana de zonas del modo 3), MAPA 0 solo comparación. La huella crece (25 × 39 tiles viejos ≈ 50 × 78 del visor; con ventana alcoba + nave bastante menos): el Paso 0 mide el coste.
- Referencia del remake: mitad derecha del par; la captura naranja queda fuera.
- Pregunta nueva (9): el águila (marca de identidad y control de aceptación): cómo se expresa y cuánto suma al presupuesto de billboards.
- Aceptación (§4 de v201) añade: el águila sobre el trono, centrada en el eje, entra al cuadro cuando el héroe se acerca al estrado (en la referencia de movimiento el muro del fondo entra por traslación); su cota se lee del par, no se inventa.
- D-b y D-d pasan al pedido como decisiones del usuario (columnas de primer plano reproducidas; generador encendido, sin apagarlo en silencio).

## 4. Documentos
- Pedido v2 (propuesto, NO pegado): `claude/stage_m3_trono_paso0_go.md` (sustituye a la v1, que no traía el rip ni la pregunta del águila; el resumen de la v1 está en v201 §5). BRÚJULA y MVP con fila / nota v202; `ANALISIS_movimiento_trono_dq2.md` con la decisión de [U] sobre el clip. Documento de estado, Ancla y Registro: sin tocar (A013–A041 sin guardar).

## 5. Pendientes de [U] (nada ejecutado)
- Pegar el Paso 0 v2 a CC.
- Confirmar: (1) rip como fuente en vez de MAPA 0; (2) clip de DQ2 como método (o aportar uno de DQ3 / Aliahan); (3) «águila» = marca de identidad y control de aceptación; (4) la torre del soñador (¿es `tower_scenario`?).
- 7 sugerencias del Ancla y el cambio de Ancla propuesto (juez: Forest + interiores; hoy los interiores serían Aliahan y la torre); «guardar» (A013–A041); T02; Pages #82; M5; M6; M2d; pasada de cierre completa (la corro yo).

► A041 · R1.2 · La sala del trono ya tiene su mapa viejo real en el repo (`old/castle_scenario.png`: salón en cruz, 3 filas de pilares por lado, 4 jardines, alcoba con el águila), distinto del MAPA 0 de v88; su remake es la mitad derecha del par `192049` (la captura naranja de D1 es otra sala); el clip sigue siendo solo de método (es DQ2).
