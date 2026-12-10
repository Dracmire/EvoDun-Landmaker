<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v297.md | created_at: 2026-11-15T03:48:27.987256Z -->

# Design pass v297 — [U] acepta cortar el pulido; prompt 5a (diff de reglas) (2026-11-15, tras el mensaje de las 00:46)

Etiquetas: [U] usuario · [R] revisor (yo) · [CC] informe de CC · [Repo] código en el repo (solo lectura).

## 1. Qué llegó (00:46)
«Ok, sigamos tu recomendación»: se corta el pulido escena a escena (4c–4h) y se pasa al diff de reglas; después la prueba ciega del piso 3. Las listas de arreglos de 0206, 0214 y 0156 (v296 §1) quedan como pendientes con nombre, sin ejecutar.

## 2. Prompt 5a (`claude/stage_m6_paso5a_go.md`)
- Solo MIDE: no cambia reglas, parámetros, datos ni cámara; nada en el repo; sin adjuntos (para no repetir la parada del 4h).
- Salas de referencia (terreno a mano juzgado ≥ 9,5 por [U]): F (0137 + 0202), B (0156), C (0149), I (0204); fuera 0206, 0214, 0143.
- Orden: P0 base y pipeline ciego de los pasos 3 / 4a-4b (reproducir con 2 corridas; inventario de reglas con columna «INPUT DE TOMA») → P1 salida del pipeline por sala en tiles del mapa viejo → P2 registro del dato a mano con ≥ 3 anclas (residuo ≤ 3 tiles o PARADA en esa sala) → P3 diff por rasgo (huella, muros, parapetos, escaleras, pilares, niveles, plinto, hotspot / héroe, cierre) con recall y precisión → P4 pista en el mapa viejo por rasgo (clase bajo el rasgo y precisión de «clase → rasgo») → P5 hojas de 3 paneles sin fotogramas del remake → P6 tabla de huecos sin proponer reglas.
- Decisiones de diseño de [R]: la percepción de causas (regla fallida / pista ausente / el remake no sigue el trazado viejo) la hace [R] con las hojas, no [CC] (v293); el terreno a mano usado como referencia es el que [U] ya juzgó; la discrepancia de trazado entre el mapa viejo y el remake (v262) se declara en el registro y no se corrige moviendo datos.
- NO VERIFICADO: que el pipeline del Paso 3 siga corriendo en la copia de [CC] (el prompt lo comprueba en P0 y para si no).
- Después del informe, [R]: clasifica los huecos con las hojas, ordena las reglas faltantes por salas y tiles que arreglan, y propone la primera regla a probar y la prueba ciega del piso 3 con criterios congelados antes (sin escribir código).

## 3. Pendiente
- [U]: pegar el 5a en [CC] (sin adjuntos). Los PR #91 y #92 siguen abiertos hasta que [R] avise.
- «guardar»: Registro guardado hasta A188; A189–A227 y T27 pendientes.

► A227 · R1.3 · [U] acepta la recomendación: se corta el pulido escena a escena; prompt 5a (diff de reglas: pipeline ciego de los pasos 3 / 4 contra el terreno a mano en F, B, C e I; solo mide, sin adjuntos, con inventario de «INPUT DE TOMA») escrito; los arreglos de 0206, 0214 y 0156 quedan como pendientes con nombre
