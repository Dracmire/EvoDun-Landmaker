<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v286.md | created_at: 2026-11-14T15:48:40.974056Z -->

# Design pass v286 — «guardar» (A109–A188 y T20–T26 pasan al documento de estado), hojas del 4e-2 vistas por [R] y propuesta de rama paralela para T26 (2026-11-14, tras el mensaje de las 12:38)

Etiquetas: [U] usuario · [R] revisor (yo) · [CC] informe de CC · [Repo] código en el repo (solo lectura, copia en 2c4eb33; la base de CC es otra).

## 1. Qué llegó (12:38)
- `p4e2.zip` adjunto (hojas del 4e-2 de [CC]: 8 de escena, 7 de sala, medidas). Contienen fotogramas del remake: no van al repo ni al Proyecto.
- «guardar».
- Pregunta de [U]: ¿no sería bueno abrir una rama nueva de CC para probar la teoría nueva (T26, planos HD-2D), «así podemos recibir ambos y comparar»?

## 2. «guardar» (hecho)
Documento de estado (Claude Docs, rev 150):
- Registro: filas A109–A188 (80 filas, más nuevas arriba; Estado clasificado de forma conservadora: «validado» solo donde [U] dijo/aprobó o hay medida/verificación; «hipótesis» en lo demás; «descartado» / «en parte» donde [R] retractó).
- Tangentes: T20–T26 con su destino.
- Estado vigente reescrito: Entrega actual, Rama activa, Último avance guardado = A188, Última tangente = T26, Siguiente paso, Actualizado = «S4 · 2026-11-14 (guardar)».
- NO tocados (son de «commit»): Ancla, Preguntas abiertas, Bitácora.
- Una cosa que el Estado vigente tenía vieja: decía «Último avance A108 / T19»; ahora dice A188 / T26.

## 3. Hojas del 4e-2 vistas por [R] (4 de 15: 0214, 0202, 0206, 0156; juzga [U])
VERIFICADO a la vista (lectura de [R]; sin medir):
- 0214: en «después» no hay escalera ni pilares (regresión confirmada; ya en A187).
- 0202: casi igual que el 4e. Los 2 pilares siguen saliendo del marco por arriba (en la toma se ven las cabezas de los búhos); la baranda del fondo está más lejos; aparecen peldaños laterales cortados en el borde izquierdo; la escalera central no cambió; el suelo es liso (sin hexagrama ni estatua).
- 0206 (sala K): ya hay escalera central y una habitación (suelo y pared del fondo) detrás de ella, como en la toma; los volúmenes laterales siguen siendo muy anchos y llegan al borde superior (en la toma la muralla lateral queda más baja que los pilares, que son finos).
- 0156 (sala B): solo la baranda este (en L); sin baranda oeste; los pilares cercanos siguen saliendo del marco por arriba.
NO VERIFICADO: las otras 11 hojas (0137, 0143, 0149, 0204, medidas, salas A, B, C, F, I, J, K) no las he mirado.

## 4. Respuesta a la pregunta de [U]: rama paralela para T26
Recomendación de [R] (hipótesis, sin probar): sí, con 4 condiciones.
1. **Misma base.** La rama de prueba debe partir del estado del 4e-2 (datos de las 8 escenas y cámara congelada); si no, no es comparable con la línea del 4e-3. NO VERIFICADO si CC puede bifurcar su sesión: el prototipo es una copia desechable fuera del repo; una sesión nueva desde `main` no tiene los datos del 4e-2.
2. **Definición de «plano».** Banda de pantalla + rol + solape con el plano siguiente. Pendiente de [U] (2 preguntas de v284). El M2 del 4e-2 falló en medirlos, así que el primer paso de la rama sería un inventario sin cambiar datos: mapear las listas de [U] (0149: 5, 0143: 5, 0202: 6, 0206: 7) a bandas numeradas sobre la hoja, presente / parcial / ausente.
3. **Prueba falsable.** Escena: 0149 (las faltas que dice [U] son solo planos 3–5, lo demás «bueno»: aísla la variable); 0202 como segunda. A = datos del 4e-2; B = A + planos ausentes; C = A + exageración de obstructores sin planos nuevos (palanca `exag`, no `vScale`); D opcional = B + desenfoque en imagen (L3, sin tocar `src/`). Predicción: B > C ≥ A; si C ≥ B, los planos no son lo principal. [U] ordena a ciegas (etiquetas mezcladas).
4. **Líneas separadas.** La línea 4e-3 (reparar lo que falla) y la de T26 no comparten ediciones; cada hoja lleva su etiqueta. Coste para [U]: dos juegos de hojas que juzgar.
Con el Ancla: no cambia (la composición por planos ya es el criterio de «se parece», A175). La rama sigue siendo diagnóstico (terreno dado por el remake). ID propuesto: R1.4 (lo decide [U]; no se crea hasta que lo confirme). No se ha escrito ningún prompt.

## 5. Pendiente
- [U]: juzgar `p4e2.zip`; las 2 preguntas de v284; confirmar el «4» (par de la escalera, toma 5,0); decidir la rama de T26 (alcance, ID, si CC puede bifurcar); PRs #92 / #91; si borro mis copias temporales (`/home/claude/map_work`, scratchpad `p4e2_view`, `/home/claude/_up283`: rechazado antes; no se borra sin permiso).
- «commit» (Preguntas abiertas y Bitácora siguen en A108).

► A189 · R1.3 · hojas del 4e-2 vistas por [R] (4 de 15: 0214, 0202, 0206, 0156; juzga [U]): 0214 sin escalera ni pilares en «después»; 0202 casi igual que el 4e (pilares salen del marco por arriba, peldaños laterales cortados a la izquierda, suelo liso); 0206 ya tiene escalera y habitación detrás, pero los volúmenes laterales siguen anchos y altos (en la toma la muralla es más baja que el pilar); 0156 solo con la baranda este y pilares que salen del marco
► A190 · R1.3 · propuesta de [R] sobre la rama paralela de T26 (hipótesis, sin probar): sí si parte de la misma base 4e-2 (NO VERIFICADO si CC puede bifurcar), con un primer paso de inventario de planos sin tocar datos y la prueba A / B / C (/ D) en 0149 con orden ciego de [U]; predicción B > C ≥ A; ID propuesto R1.4, decide [U]
