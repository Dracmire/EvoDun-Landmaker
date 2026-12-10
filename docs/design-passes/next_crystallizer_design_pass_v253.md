<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v253.md | created_at: 2026-11-12T12:04:58.944704Z -->

# Design pass v253 — decisión de [U] sobre el héroe tapado; aclaración de la pregunta del rojo (2026-11-12, 09:15)

Etiquetas: [U] usuario · [R] revisor (yo) · [Repo] código o docs en el repo · [CC] informe de CC.

## 1. Qué dijo [U] (09:04) [U]
- Sobre «de dónde sale el rojo que falta»: no entendió a qué referencia me refería (¿imágenes nuevas de CC, viejas?). [R] la formuló sin contexto.
- Sobre el héroe tapado: «nada». El rojo es un overlay de primer plano y el héroe queda oculto; ocultarlo mucho tiempo no es buena política, pero eso es diseño de niveles, no de esta investigación. Los juegos de 16 bits tenían muchas áreas con overlays (puente que oculta medio cuerpo, barrotes que dejan ver al héroe, parallax fondo / primer plano).
- Pregunta: «¿quieres el mapa original de 8 bits?» (sin aclarar para qué).

## 2. Decisión registrada [U]
El overlay rojo puede tapar al héroe: sin exclusión por héroe y sin transparencia. Consecuencias: se descarta la exclusión por héroe que CC añadió en el 3f (v252); el criterio «héroe visible ≥ 60 %» se retira (queda como lectura informativa, no como criterio); el hash sin rojo sigue siendo V5+V2.

## 3. Aclaración de [R] sobre el rojo (para repreguntar con contexto)
Referencia = las 5 tomas del remake con capas (lectura de [R] en 3b) frente a la corrida 3f de CC. Rojo en % de pantalla (remake a ojo ±5 | visor 3f): 0149 27 | x149 4,0; 0153 32 | x149 4,0 (misma escena); 0156 35 | c156 9,8; 0202 35 | e202 8,0; 0143 22 | n143 23,5 (ventana [8]; con [7, 8]: 9,1). En m206 el visor da 25,4 pero no tiene toma con capas del remake. Las hojas del 3f no están vistas por [R].
Pregunta pendiente (reformulada): ¿se prueba añadir pilares y vigas por una regla sobre el borde del verde, igual para todos los pisos, aunque el mapa viejo no tenga nada en ese punto? Recomendación de [R]: sí, como prueba 3g.
El mapa original de 8 bits no hace falta ahora: el rojo no sale de ningún mapa sino de las tomas del remake.

## 4. Pendiente
- [U] responde sí / no a la regla de marco; luego [R] escribe el 3g (sin exclusión por héroe).
- [U] adjunta `p3f.zip` (o las hojas que quiera) para la lectura visual de [R].
- Abiertos: posición del héroe en e202; escaleras como micro-terrazas; K = 4 / 5↔9; azul alto; tamaño mínimo de ventana.

► A102 · R1.3 · [U]: el overlay rojo puede tapar al héroe (sin exclusión ni transparencia; es diseño de niveles); se descarta la exclusión de CC y se retira el criterio «héroe visible ≥ 60 %»
