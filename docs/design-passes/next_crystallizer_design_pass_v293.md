<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v293.md | created_at: 2026-11-15T01:14:56.421251Z -->

# Design pass v293 — veredictos de [U] sobre el 4g, recortes del mapa del remake, F y 0143 «desde cero» y cambio de método (2026-11-14, tras el mensaje de las 22:07)

Etiquetas: [U] usuario · [R] revisor (yo) · [CC] informe de CC · [Repo] código en el repo (solo lectura).

## 1. Qué llegó (22:07), resumido con fidelidad
Tres recortes del mapa del remake (F = 0137 + 0202; 0143; 0156) y estos veredictos:
- **0137 — 9/10** («el resto está bien»): el lado izquierdo está mal. Según el mapa, las paredes café oscuro tienen 2 salidas laterales a la izquierda, ambas dentro de los bordes de la habitación. [U]: «CC no es capaz de obtener información correcta y expresarla»; «¿no podía comparar su mapa tomado cenital con el mapa del remake?»; «esto ya es mucho esfuerzo para algo que depende de una opinión muy parcial». Pide hacer la escena «desde 0». 0202 comparte el dato de F y no se calificó aparte.
- **0143 — 2/10**: «parte de cero, CC está viciado»; el flujo va de derecha a izquierda por el centro de la habitación, con el héroe perfectamente en el hexagrama (POI y hotspot); la escalera está alineada con el flujo (no al fondo ni en la esquina). Banda central completa: Muro ← espacio ← hexagrama / héroe ← espacio ← escalera en dirección X, todo en la misma banda.
- **0149 — 10/10**, **0204 — AOK (10)**.
- **0156 — 8/10**: faltan parapetos o muros bajos entre pilares (se ven en el mapa en café oscuro); los pilares existen: 2 en la banda 5 con una pared sólida (falta la pared del fondo), 2 en la banda 4 (codos posteriores de la cruz), 2 en la banda 3 (codos anteriores), 2 en la banda 2 (donde está el héroe, al comienzo del corredor); la banda 1 es un espacio vacío.
- **0206 — 9/10** (todas las bandas, héroe, hotspot y topología correctos): los muros son más altos que el piso de B1, B3 y B4, y B4 se ve por perspectiva porque se extiende más hacia atrás (Z); CC elevó el suelo de B4 por encima de la pared, lo que mata la perspectiva; detalle.
- **0214 — 9/10**: igual que 0206 (o hay un hueco entre el muro y el 2.º suelo; [U] no está seguro).
- «Avísame cuando deba cerrar los PR.»
- Medias (calculadas por [R]): 57 ÷ 7 = 8,1 con 0137 9, 0143 2, 0149 10, 0156 8, 0204 10, 0206 9, 0214 9; las mismas 7 escenas valían 6,1 en el 4f (42,5 ÷ 7): sube ≈ 2,1 (calculado).

## 2. Lectura de [R] de los recortes (mi lectura, ±1,5 tiles; dibujada en `lectura_mapa_R.png`)
Escala: 1 tile ≈ 2,85 px del recorte original, deducida de TRES cotas de F del dato de CC que coinciden con el mapa (separación de pilares-búho 11 tiles contra 125 px / 11,4; escalera 8 contra ≈ 100 px; baranda 40 contra el ancho de la sala 470 px).
- **F:** sala interior ≈ 41 × 46,5 tiles; baranda del N con 4 postes; muro del O con 4 cabezas de muro que forman 2 salidas (escaleras E1 y E2, centros a v ≈ 8 y v ≈ 36), muro continuo entre ellas con la estatua (v ≈ 22); pentagrama en v ≈ 7,5 y hexagrama en v ≈ 35, ambos en u ≈ 19,3 (eje de la escalera central); muro del S con la escalera central entre 2 pilares-búho. «Escalera – estatua – escalera» = a lo largo del muro izquierdo de N a S; cuadra con las bandas de 0137 (estatua y plinto en la banda 1 porque el héroe está al N, escalera lateral en la banda 2, baranda en la 3) y de 0202 (escalera 1.ª banda 3, estatua banda 4, 2.ª escalera banda 5).
- **Dato de F de CC (4g) contra el mapa:** interior de 40 × 27 tiles (baranda y = 11, fondo y = 38; calculado de su Cam 5) contra ≈ 41 × 46,5 del mapa: la profundidad queda en ≈ 0,58; la escalera «de arriba» de CC (y 7–10) cae al N de la baranda, fuera de la sala; el centro de la escalera central de CC queda ≈ 4,5 tiles al E del eje del hexagrama. HIPÓTESIS de [R]: la proyección inversa de la toma comprime Z (el dato salió de la toma, no del mapa).
- **0143:** contorno escalonado (bloque N, cuerpo con el borde O en dos peldaños, bahía SE) con un pasillo al E donde está la escalera; hexagrama a ≈ 33 tiles del muro O en el eje del flujo (escala SUPUESTA igual a F; sin confirmar).
- **0156:** corredor de ≈ 13,6 tiles de ancho; 8 pilares en 4 profundidades (v ≈ 1,3; 16,8; 36; 51) a ± 2,6 del borde del corredor; muros finos entre pilares consecutivos en ambos lados (de v 1,3 a 16,8 y de 36 a 51), ninguno en los brazos E-O (v 16,8–36).
- El «M4 no viable a esa escala» de A199 se retira para estas salas: los recortes de [U] sí permiten la comparación.

## 3. Errores de [R] y del método
- A209: elogié que «se ve el suelo y la escalera más allá de las murallas» en 0206 y 0214; [U] indica que el suelo de B4 está elevado sobre la pared y mata la perspectiva (el «ver por encima» debe salir de la perspectiva, no de elevar el suelo).
- El prompt 4g dio a CC el hotspot / mapa como contexto, pero no le puso la comparación cenital-mapa como criterio; CC no la hizo y [U] la echó en falta.
- Preferí corregir a CC con veredictos de [U] sobre hojas; la causa de fondo (CC percibe mal el mapa) no se atacaba. Cambio de método (§4).

## 4. Decisión de [R] y prompt 4h (`claude/stage_m6_paso4h_go.md`)
- La percepción del mapa pasa a [R]: la especificación en tiles va escrita en el prompt y dibujada en `lectura_mapa_R.png` para que [U] la confirme de un vistazo; CC solo codifica, sin reinterpretar, y verifica con la superposición del mapa sobre su Cam 5 real (Δ ≤ 1,5 tiles por elemento).
- Contenido: P0 hashes del 4g; P1 F desde cero; P2 0143 desde cero; P3 0156 con 8 pilares + parapetos + pared del fondo; P4 suelos de 0206 y 0214 (sin elevar B4; fracción visible por proyección); P5 superposición mapa-cenital; P6 sin cambios en 0149 y 0204; P7 informe y hojas.
- Sin bifurcar: una bifurcación de CC probablemente hereda el historial (NO VERIFICADO); los PR #91 y #92 siguen abiertos hasta que [R] avise (T26).

## 5. Pendiente
- [U]: confirmar o corregir el dibujo (`lectura_mapa_R.png`): en F, las 2 escaleras en el muro O, estatua entre ellas, hexagrama y pentagrama; el rectángulo oscuro fuera del muro O (¿no es salida?); que los 3 recortes están al mismo zoom (para la escala de 0143 y 0156); 0143: muro O ← hexagrama ← escalera E; 0156: parapetos y pared del fondo; pegar el 4h en CC con los 3 recortes y el dibujo.
- «guardar»: el Registro está guardado hasta A188; A189–A216 y T27 pendientes.

► A213 · R1.3 · [U] juzga las hojas del 4g: 0149 10/10, 0204 10, 0206 9, 0214 9, 0137 9 (lado izquierdo mal; 0202 comparte dato y no se calificó aparte), 0156 8, 0143 2; media de las 7 = 8,1 (57 ÷ 7, calculada) contra 6,1 de las mismas 7 en el 4f (42,5 ÷ 7, calculada)
► A214 · R1.3 · F según el mapa: las «2 salidas laterales a la izquierda» son 2 escaleras en el muro O (centros a v ≈ 8 y ≈ 36 del recorte) y la estatua va entre ellas (v ≈ 22): «escalera – estatua – escalera» es a lo largo del muro izquierdo y cuadra con las bandas de 0137 y 0202; el dato de F de CC no coincide con el mapa (27 × 40 tiles interiores contra ≈ 46,5 × 41, calculada a 2,85 px por tile, escala deducida de 3 cotas de CC); CC no comparó su cenital con el mapa (el «M4 no viable» de A199 se retira para estas salas)
► A215 · R1.3 · [U]: 0143 desde cero (flujo E → O por el centro, héroe exactamente sobre el hexagrama = POI = hotspot, escalera en el E sobre el eje); 0156: faltan parapetos entre pilares, pared del fondo sólida (8 pilares, 2 por banda 2–5, banda 1 vacía); 0206 / 0214: el suelo de B4 elevado sobre la pared anula la perspectiva (el muro debe ser más alto que los suelos y B4 verse por Z); [R] lo elogió en A209: error de [R]
► A216 · R1.3 · decisión de método: la percepción del mapa pasa a [R] (especificación en tiles + lectura dibujada) y CC solo codifica y verifica con la superposición mapa-cenital (Δ ≤ 1,5 tiles); prompt 4h escrito; [U] solo confirma el dibujo; los PR #91 y #92 siguen abiertos
