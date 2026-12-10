<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v265.md | created_at: 2026-11-12T15:56:48.432120Z -->

# Design pass v265 — «detente y reflexiona»: qué prueba lleva a HD-2D; el diagnóstico de [U] (2026-11-12, ~13:20)

Etiquetas: [U] usuario · [R] revisor (yo) · [CC] informe de CC · [Repo] docs en el repo (rama `docs/najimi-floor2-ref`, PR #92).

## 1. Qué dijo [U] (12:52)
- Propone pasar al mapa del remake como criterio; si no, «no tenemos juez de comparación» y el análisis de [R] es casi inútil, porque en el mapa viejo no hay relieves ni obstrucciones.
- Lo que hace falta es mostrarle tomas que comparen la vista del remake con el render de [R]; «ninguna toma desde que partimos hace eso».
- «No nos sirve seguir en el 2.º piso, no estamos avanzando.»
- Aporta el mapa ORIGINAL de este piso en 8 bits (copia: `scratchpad/f2ref/u_najimi_f2_8bit.png`, 224 × 288 px): suelo magenta, muro gris, letras D, 8, C, E. Es «el juicio más duro»: habría que derivar todos los efectos y las estructuras, todas uniformes, y es difícil saber si hay un pilar, un tótem o nada.
- «Detente y reflexiona: ¿qué prueba nos lleva a HD-2D? El Ancla es la expresión de esa pregunta.» Sobre mi plan de v264: «2 – ok; 3 – primero decide; 4 – toma nota de estas cosas, las necesitamos igual».

## 2. Diagnóstico (de [R], tras releer el Norte y abrir la última hoja con render)
VERIFICADO:
- Norte (Brújula): «un mapa viejo cargado en el viewer se convierte por reglas a 2D-HD y se parece a su remake en la toma emparejada», en COMPOSICIÓN (capas del encuadre, cierre del fondo, ancho de ruta, escala del héroe), no en look. «Un mapa viejo no trae relieve»: M6 (relieve automático desde el trazado) es la deuda reconocida del Norte. A-OK completo = Capacidad ✓ + M6 + M4 sobre pares de mapa viejo.
- Desde las 10:16 (v258–v264) ninguna hoja mía pone un render del visor junto a una toma del remake: son lecturas (toma + zonas dibujadas por [R]). [U] tiene razón.
- Lo último con render al lado de la toma es p3g (antes de la reestructura): en e202 el render es un plano verde con cajas rojas, muy lejos de la toma 0202 (y tuneado por escena, contaminado).
Razonamiento de [R]:
- Lo que llamé «derivado» en el piso 2 (escalera en el paso, pilastras rojas, G1 alto) lo LEÍ en el remake y luego lo busqué en el mapa viejo. Eso da candidatas de regla, no las valida: es ajustar a la respuesta. Más lectura del piso 2 rinde poco.
- El mapa del remake no es el juez: tampoco trae relieve ni obstrucciones (solo dónde se camina) y el remake cambió el terreno (A117), así que un juez de mapa a mapa solo juzga terreno, que no es lo difícil. El juez que lo contiene todo (relieve, obstrucción, fondo, escala) es la TOMA. La parte válida de la objeción de [U]: sin juez de terreno, cada diferencia es ambigua (¿error de regla o decisión del diseñador?). Se resuelve declarando ANTES de cada par qué diferencias de terreno son esperadas (p. ej. el pasillo doble); el mapa del remake sirve para eso.

## 3. Decisión propuesta por [R] (a aprobar por [U]; no toca el Ancla)
La prueba que lleva a HD-2D es la del Ancla, con tres piezas; si falta una, no es prueba:
1. Entrada: el plano crudo de un mapa viejo (suelo, muro y conexiones), sin relieve ni obstrucciones anotados.
2. Reglas congeladas (no ajustadas por escena) que producen relieve, tránsito y overlays.
3. Juez: el render del visor junto a la toma del remake del mismo lugar; [U] juzga la composición con criterios definidos antes.
El 8-bit (el caso más duro) fija el estándar de entrada de las reglas: deben bastarse con el plano; la utilería del 16-bit (pilastras, columnas, braseros) vale solo como pista opcional. Consecuencia para A114: «hueco en una banda de muro = paso (T)» sirve con ambos mapas; «pilastra = tótem rojo» solo con el 16-bit. Si una regla necesita pilastras para hallar un paso, falla en el 8-bit.
No verificado: que el trazado del 8-bit coincida con el del mapa 16-bit que usamos (a ojo, misma estructura de 3 columnas y vestíbulo; no comparado); qué significan las letras D, 8, C, E (¿conexiones a otros pisos?).
Regla de trabajo nueva: cada paso termina en un par render | toma, o no es prueba.
Orden: (a) reglas v0 reescritas en términos de plano; (b) con el visto bueno de [U], prompt a CC para correrlas SIN ajuste por escena sobre los 8 puntos del piso 2 y devolver pares render | toma (medir la brecha real, no ciego); (c) congelar reglas y criterios; (d) piso 3 ciego. Si [U] prefiere otro piso de desarrollo, se cambia.

## 4. Aspecto: se anota porque «se necesita igual» (pedido de [U])
Fuera del A-OK (T15 sigue fuera); registrado como necesidad para la percepción de profundidad (ver T21, v264):
- Foco que sigue la profundidad del héroe; desenfoque sutil (hipótesis de [U], sin verificar).
- Bruma de color en lo lejano (a ojo: verde en el fotograma de 1:38).
- FOV estrecho (según [U]; no medido). Fondo, desenfoque, bruma y FOV juntos hacen que el fondo parezca más lejos.
- Trucos de obstrucción de la vista: tótems y bloques, y la estatua del dragón sobre una base azul, como overlay rojo.
- Mis tomas del repo son de menor resolución (694 × 391 y 555 × 312) que las de [U]: para juzgar foco y FOV hacen falta fotogramas a resolución de origen.

## 5. Pendiente
- [U]: aprobar la decisión del §3 (o corregirla) y decir si cambia el piso de desarrollo.
- [R]: reglas v0 en términos de plano; prompt a CC (solo con el visto bueno de [U]).
- Sigue sin tocarse el Ancla (v1 con 7 sugerencias abiertas; criterio de terminado, sugerencia `sg_q81gnb2rwr`).

► A122 · R1.3 · diagnóstico de [U] aceptado: desde las 10:16 no hay ningún par render ↔ toma; el mapa viejo no trae relieve ni obstrucciones, así que lo leído en el piso 2 son candidatas leídas del remake (no derivación ni validación); el último par con render (p3g, e202) es un plano verde con cajas rojas, lejos de la toma
► A123 · R1.3 · decisión propuesta por [R]: la prueba que lleva a HD-2D es la del Ancla (plano crudo → reglas congeladas → render → toma del remake, juzgada en composición por [U]); el mapa del remake no es el juez (tampoco trae relieve ni obstrucciones) pero sirve para declarar de antemano las diferencias de terreno esperadas; cada paso debe terminar en un par render | toma
► A124 · R1.3 · el mapa 8-bit del piso (solo suelo, muro y letras) es el caso más duro y fija el estándar de entrada: las reglas deben bastarse con el plano y usar la utilería del 16-bit solo como pista («hueco en banda de muro = paso» vale en ambos; «pilastra = tótem» solo en el 16-bit)
