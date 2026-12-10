<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v272.md | created_at: 2026-11-12T21:12:57.508986Z -->

# Design pass v272 — crítica de [U] a los renders del 4c; plan: 4d = solo cámara, 4e = reparar datos (2026-11-12, ~18:30)

Etiquetas: [U] usuario · [R] revisor (yo) · [CC] informe de CC · [Repo] docs/código en el repo.

## 1. Qué llegó (18:08)
Archivo `room_critique.txt` de [U] y la instrucción: «lee mis críticas y propón de nuevo; primer punto inmediato, arregla la cámara».

## 2. Crítica de [U] (resumen fiel; puntuaciones suyas)
- **0202:** buena toma de «un buen mapa incompleto»; el rojo del plano le parece sólido, no overlay (dudaba); la habitación no incluye sus 2 salidas laterales; usa más zoom y un héroe más grande que la toma; los pilares y la escalera tapan el resto, y así el encuadre funciona.
- **0137:** mejor; el pilar obstruye bien; buen encuadre (no hay oclusión); no deja espacio para la escalera del fondo (probablemente no la consideró parte del arreglo).
- **0202 + 0137:** la baranda del fondo es continua en el mapa pero en el encuadre de [CC] hay un hueco en medio; no existe en el remake (solo hay luz sobre la baranda en el medio); no genera ninguna de las 2 escaleras laterales; **6/10, mucho mejor que antes.**
- **0204: 7/10.** El encuadre falla: el mapa debería dar pilares más juntos y un pasillo por el medio; el espacio no es cuadrado sino más estrecho y rectangular; el mapa original quizá tenía 1 tile de ancho y se interpretó como una gran área central; [CC] es fiel al mapa (el acierto); falla la escala del héroe frente al zoom: con menos zoom se verían los pilares a ambos lados.
- **0143: 2/10.** Hay que rehacerla. Habitación vacía; falta la baranda visible en el remake, los pilares del fondo no se alinean, faltan otros parapetos; el personaje podría caminar por la banda hacia el fondo y pasar por detrás de la escalera; toma «casi un mug shot» que deja las perspectivas de lado. Duda si [CC] usó solo el mapa viejo.
- **0149: habitación 8/10.** Mejor de lo esperado; el encuadre no calza: zoom grande, «mug shot»; la toma muestra 3 pilares y 3 vanos, el render solo 1; el problema no es la habitación.
- **0156: 2/10.** Al menos 6 pilares, 2 barandas que miran a la cámara (eje Z) y una de perfil (eje X); no logró el encuadre ni el pasillo; «no supo dirección del room ni composición del room». Su croquis del pasillo, tal cual: dos pilares `|  |`, una `x` en medio, otros dos `|  |`, luego `-  -` y un `|` a la derecha.
- **0206: 8/10.** Sólido, simple; falta material; es un pasillo de izquierda a derecha y el zoom es demasiado grande para verlo bien; cumple por el zoom.
- **0214: 5/10.** Casi listo (un pasillo); el zoom pierde el elemento más significativo; el mapa no genera el pasillo detrás del muro, que se ve en el remake.
- **`p4c_room_H`:** mala asignación: esa toma (0206) corresponde a la sala al sur de esa parte del mapa (la plaza), no a H.
- **`p4c_room_I`:** mal armada: pilares sin alinear, espacios no respetados; por eso el generador no lo logra después.
Media de [R] contando 0202 y 0137 con 6 cada una: 44 / 8 = 5,5 (aritmética de [R], no una nota de [U]).

## 3. Respuesta de [R] a la duda sobre el rojo
VERIFICADO en el informe y las hojas del 4c: el rojo del 4c son masas sólidas (volúmenes con el pie en azul), sin billboards; la línea roja de la baranda del fondo es una masa baja, no un overlay.

## 4. VERIFICADO por [R] sobre las hojas del 4c (a vista, ±3 px; [CC] debe comprobarlo)
- El panel del render mide ≈ 610 × 384 px frente a ≈ 681 × 384 de la toma (relación ≈ 1,59 frente a ≈ 1,77): el render ve ≈ 10 % menos de ancho.
- El héroe del render (marcador rosa) mide 36–40 px de 384 (≈ 9–10 %); el líder de la toma mide ≈ 12–14 % en 0206 y menos en 0202 (más lejos). La escala del héroe en la toma depende de su profundidad; no es constante.
- Pies del héroe del render entre ≈ 56 % y 68 % del alto del panel (casi centrado a lo ancho).
- Yaw 0 en todas las escenas del 4c (informe: «yaw 0, `orient` y `planes` apagados»).
- NO VERIFICADO: qué `heroFrac` / `heroScreen` usó el 4c (el informe no lo dice); si el lienzo real del render es 1,59 o lo recortó la hoja.

## 5. Lo que ya trae el visor (VERIFICADO en `origin/main` = `e882c5c`, solo lectura)
Cam 6: FOV 30°, pitch 25°; `heroFrac` (por defecto 0,14, «la referencia de los pases de diseño»; rango 0,08–0,25); `heroScreen [fx, fy]` (fracciones del panel donde caen los PIES del héroe; «parámetro de composición de una toma»); `heroAt`; `vScale`; yaw por habitación (`orient`). Los golden shots (`golden_door`: `heroScreen [0.592, 0.768]`; `throne_aliahan`: `heroScreen [0.52, 0.62]`, `heroFrac 0.11`) ya los usan. Estimación de [R], a ojo: la elipse del hexagrama de 0206 da ≈ 20° de inclinación frente a los 25° de Cam 6 (solo se reporta).

## 6. Plan (propuesta de [R]; decide [U])
- **4d — solo cámara** (prompt `claude/stage_m6_paso4d_go.md`): declarar lo que usó el 4c; lienzo 16:9; medir por toma `heroFrac`, `heroScreen`, yaw y pitch; rerenderizar las 8 con el terreno del 4c SIN CAMBIOS (un solo cambio, para ver cuánto del fallo es la cámara); criterios medidos sobre el render.
- **4e — datos**, en el orden de la crítica: (1) F: baranda del fondo continua (sin hueco), las 2 escaleras laterales y espacio para la escalera del fondo; (2) I: pasillo central estrecho con los pilares alineados, según el mapa 4F; (3) A: rehacer desde 0143 y 0145 (baranda, banda hacia el fondo, pilares alineados, escalera); (4) B: ≥ 6 pilares, 2 barandas de frente y 1 de perfil, el pasillo de su croquis; (5) 0206 pasa a la plaza J (H queda sin tomas) y comprobar si 0214 es de J (entonces J ya no es «tuerta»); (6) 0214: el pasillo detrás del muro; (7) C se queda (8/10).
- Después: la regla de plano contra el terreno de referencia (opción de v271), con F e I ya reparadas.

## 7. Pendiente
- [U]: pegar el 4d; confirmar el orden 4d → 4e.
- «guardar»: el documento de estado sigue en A108/T19.

► A142 · R1.3 · crítica de [U] al 4c: 0202 + 0137 6/10 («mucho mejor que antes»; faltan las 2 escaleras laterales y sobra un hueco en la baranda del fondo), 0204 7/10, 0143 2/10, 0149 habitación 8/10, 0156 2/10, 0206 8/10, 0214 5/10; H mal asignada, I mal armada
► A143 · R1.3 · el fallo común es el encuadre («mug shot»): [R] midió en las hojas un panel de render más estrecho que la toma (≈ 1,59 frente a ≈ 1,77), héroe de ≈ 9–10 % del alto y pies casi centrados, yaw 0 en todas; el visor ya trae `heroFrac`, `heroScreen`, `heroAt` y yaw por habitación (golden shots)
► A144 · R1.3 · errores de datos señalados por [U]: hueco inexistente en la baranda del fondo de F, escaleras laterales y del fondo ausentes, pilares de I sin alinear y pasillo central ancho, A sin baranda ni parapetos, B con ≥ 6 pilares y 3 barandas ausentes, 0206 asignada a H (es la plaza), 0214 sin el pasillo tras el muro; el rojo del 4c son masas sólidas, no overlay
► A145 · R1.3 · plan de [R]: 4d = solo cámara con el terreno del 4c intacto, 4e = reparar datos en el orden de la crítica, luego regla de plano contra el terreno de referencia
