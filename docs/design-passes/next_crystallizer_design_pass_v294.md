<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v294.md | created_at: 2026-11-15T02:27:55.968772Z -->

# Design pass v294 — [U] responde a las preguntas del 4h: F (guardrail sólido, escalera–estatua–escalera contigua, calcomanías), escala, 0156 y 0143; prompt 4h ajustado (2026-11-14, tras el mensaje de las 23:25)

Etiquetas: [U] usuario · [R] revisor (yo) · [CC] informe de CC · [Repo] código en el repo (solo lectura).

## 1. Qué llegó (23:25), resumido con fidelidad
- **F:** en la imagen donde el héroe está cerca de la escalera del fondo, tras la banda de la escalera lateral viene la banda del guardrail del fondo; lo que hay después es una vista de la sala siguiente del mapa: con el mismo cono de visión de CC, la visión «sale» por encima del guardrail y da un vistazo de la sala siguiente al norte, sin acceso («show but can't reach»). Con la lógica de isla de CC, el guardrail como muro sólido se entiende mejor: no hay nada después. Las escaleras laterales son Escalera – Estatua – Escalera – Guardrail, sin separación entre escalera y estatua, y nada más allá del guardrail.
- **Pentagrama / hexagrama:** solo motivos o calcomanías del piso, en línea recta que cruza Escalera (sur) – toda la habitación – banda de la escalera del fondo – guardrail; son 2: una en la banda de arriba de la escalera sur, antes de bajar, y otra a la altura de la escalera del fondo, en el piso, justo antes del guardrail.
- «Si solo hacen el mapa cenital calzar con el mapa del remake, la topología se soluciona; originalmente CC lo tenía casi listo.»
- **Escala:** «creo que sí» (los recortes comparten zoom); puede que no todos sean recortes completos; salvo que el jugador cambie el zoom in-game, todo es constante; se puede comprobar comparando héroes de cada toma; si se refiere a la escena de CC, [U] no lo sabe (CC hizo sus tomas).
- **0156:** los pilares están más o menos bien y crean el pasillo del medio; faltan las otras partes que convierten el pasillo en cruz (aperturas al medio), que usan solo parapetos pequeños como guardrails, y falta el fondo.
- **0143:** necesita un overhaul completo: el piso es un cuadrado y solo los pilares del fondo enmarcan donde debería haber una ventana, que hoy es el fondo terminal pero no está puesta así; «no vale la pena usar esos datos».
- «¿Entrego H?»

## 2. Lectura de [R]
- El «escalera de arriba» del dato de F del 4g (y 7–10, al N de la baranda) y la franja al N eran la sala siguiente leída como parte de F: [CC] la dibujó como propia; [R] la había recogido en el prompt 4h como «escalera E1 dentro de la sala» (esa sí queda: E1 está al S de la baranda). Con [U], el borde N es un muro sólido y nada al N.
- Error de [R] en la especificación 4h v1: dejé tramos de muro de ≈ 7 tiles entre cada escalera y la estatua; [U] dice que no existe separación. Corregido: el PLINTO ocupa todo el tramo entre E1 y E2 (v 12,3–32) y el dragón va encima (5 × 7). Si el mapa muestra la estatua más corta, las escaleras lo dirán en el cenital (P5); [U] lo ve en la hoja.
- La escala del mapa: confirmación parcial de [U]; el prompt conserva la comprobación con una cota de CC en 0143 y 0156 (parada si difiere > 20 %).
- 0156: «solo faltan» = brazos E-O con parapetos pequeños en sus bordes y pared del fondo; los pilares se conservan; coincide con la especificación y añade los brazos.
- 0143: la ventana y sus 2 pilares forman el fondo terminal (N); la posición exacta la mide CC en la toma sobre el muro N del bloque N (u por reportar).

## 3. Respuesta: sí, entrega H (la versión reenviada `stage_m6_paso4h_go.md`, con el dibujo `lectura_mapa_R.png` actualizado)
Cambios en el prompt: baranda N = muro sólido y nada al N (se eliminan la escalera y la franja del 4g); secuencia contigua S→N escalera E2 – estatua (plinto continuo) – escalera E1 – baranda; calcomanías sin volumen sobre la columna u ≈ 19,3; 0156 con brazos E-O y parapetos pequeños; 0143 con ventana y 2 pilares al fondo y el dato anterior descartado entero; prioridad: que el cenital calce con el mapa.

## 4. Pendiente
- [U]: pegar el 4h en CC con los 3 recortes y `lectura_mapa_R.png`; después, juzgar las hojas (solo composición: la posición de muros y escaleras se verifica contra el mapa).
- «guardar»: el Registro está guardado hasta A188; A189–A219 y T27 pendientes.

► A217 · R1.3 · [U] corrige F: el guardrail del N es el borde (lo de más allá es la sala siguiente, «se ve pero no se alcanza»; en la lógica de isla = muro sólido y nada al N); secuencia contigua Escalera – Estatua – Escalera – Guardrail sin separación a lo largo del muro O; pentagrama y hexagrama = calcomanías del piso sobre la recta escalera sur – sala – escalera del fondo – guardrail; en el 4g CC dibujó una escalera al N de la baranda (la sala siguiente leída como propia)
► A218 · R1.3 · [U]: el zoom del mapa es constante salvo que el jugador lo cambie (confirmación parcial; los recortes pueden no ser completos); 0156 con pilares bien y faltan los brazos en cruz, parapetos pequeños y la pared del fondo; 0143 con overhaul completo (suelo cuadrado y ventana-fondo terminal mal puesta): el dato anterior no se usa; «si el cenital calza con el mapa del remake, la topología se soluciona»
► A219 · R1.3 · [R] ajusta el 4h: plinto continuo entre las escaleras (el dragón encima; la v1 de [R] dejaba tramos de ≈ 7 tiles de muro entre escalera y estatua), baranda sólida y nada al N, calcomanías, brazos de 0156, ventana de 0143; [U] puede entregar el 4h
