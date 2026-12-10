<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v254.md | created_at: 2026-11-12T12:23:37.076799Z -->

# Design pass v254 — hojas p3f vistas; prompt 3g (el marco) (2026-11-12, 09:50)

Etiquetas: [U] usuario · [R] revisor (yo) · [Repo] código o docs en el repo · [CC] informe de CC.

## 1. Qué dijo [U] (09:21) [U]
- Adjuntó `p3f.zip` (9 hojas `p3f_*` + 9 `p3e_*`; sin las escenas sueltas que CC mencionó).
- Sobre el héroe tapado: usualmente, cuando hay obstáculos grandes o que dejan mucho tiempo al héroe fuera de cámara, se añade oclusión o algo similar para ver al héroe o su silueta; en el video de DQ3 no había mucho de eso (algo de oclusión sí) y en estas tomas no se ve.

## 2. Lectura visual de [R] sobre las hojas p3f (a ojo)
- Se parece al remake: n143 con ventana [8] (banda roja inferior como la de 0143) y h204 (dos bloques a cada lado del pasillo, como los pilares de 0204).
- No se parece: c156 (un pilar alto a la izquierda y cajas pequeñas arriba frente a los dos pilares grandes del remake), e202 (tres grupos de cajas bajas en medio del salón; el remake tiene dos tótems altos y balcones abajo), x149 (dos cajas a los lados y un pilar alto arriba a la derecha; el remake tiene tres pilares, viga y arco), n137, n143L y p214 (cajas bajas en medio del verde con suelo delante).
- m206: banda de 12 tiles de lado a lado abajo; la toma 0206 del remake (sin capas leídas) muestra suelo hasta el borde inferior, sin nada así. m206 es la única escena que «cumple» (verde 0,70 justo en el umbral) y su rojo es esa banda.
- Hipótesis de [R] (sin verificar): las piezas «de borde cercano» que flotan en medio del verde están en el corte de la ventana (CC cuenta «fuera de la ventana» como borde), no en un borde real.
- Forma: cajas bajas (~1,2 H) y anchas; el remake tiene pilares altos (≥ 3 H) hasta el borde de pantalla y vigas; faltan las vigas.

## 3. Decisiones [U]
- A102 se mantiene: el rojo puede tapar al héroe; sin exclusión ni transparencia. La silueta u oclusión del héroe es un recurso de diseño de niveles, no visto en el DQ3 del video: queda como idea aparte (T19).
- Pendiente: el sí / no de [U] a la prueba de regla de marco (pilares y vigas por el borde, sin pilastra en el mapa viejo). [R] preparó el 3g con esa prueba; [U] decide si lo pega.

## 4. Prompt 3g [R]
`claude/stage_m6_paso3g_go.md`: tres variables en orden: A borde real (calculado sobre el piso completo, sin contar el corte de la ventana; sin exclusión por héroe), B pilares de marco (s, h, w medidos en el remake; misma regla para todo el piso), C viga. Más aclaraciones del 3f (cuál hash no coincide con el 3e; fila n143; piezas por tipo; relación entre `/tmp/m6n/wtC` y el checkout; `git status`; banda de m206). Hojas `p3g_*` por zip.

## 5. Pendiente
- [U] pega (o no) el 3g.
- Abiertos: posición del héroe en e202; escaleras como micro-terrazas; K = 4 / 5↔9; azul alto; tamaño mínimo de ventana.

► A103 · R1.3 · Hojas p3f vistas: el rojo del 3f solo se parece al remake en n143 (banda inferior) y h204 (pilares a ambos lados del pasillo); en el resto son cajas bajas en medio del verde, y m206 «cumple» solo por una banda de 12 tiles que el remake no muestra
◇ T19 · silueta u oclusión del héroe tras overlays grandes (recurso habitual de 16 bits; poco visto en el DQ3 del video): diseño de niveles, no ahora
