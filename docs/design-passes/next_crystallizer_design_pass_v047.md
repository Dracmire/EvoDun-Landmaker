<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v47.md | created_at: 2026-10-30T16:12:44.121693Z -->

# v47 — Reflexión: recetas, cadena exitosa y por qué falla la altura

Registros creados: `claude/hd2d_recipes.md` (R1 Aurheas v3, R2 cadena de bosque v1, reglas por etapa con origen), `claude/hd2d_attempts_log.md` (intentos, lecciones, 10 callejones), `claude/hd2d_recipes_code.md` (respaldo del código).

## 1. Por qué la cadena no se rompió esta vez
- Nació a escala del héroe [U]: no hubo que reducir una cadena 4–15× demasiado ancha (B1, v32), que era lo que rompía los intentos con DAC.
- La conversión no depende de la forma de la cadena: silueta, perfil, color y props se leen del campo de distancia al borde; cualquier footprint pasa por el mismo pase.
- Lo que está fuera de la cadena no se modela: es masa temática a altura 0 [U]. Eso evita los "tierra de nadie" de v20–v22, donde el marco se extruía del borde.
- No verificado: que esto se mantenga con una cadena generada (la de R2 es a mano y corta).

## 2. Motivo claro vs pasillo promedio (observación del usuario)
- Aurheas tiene motivos claros, pero el pasillo de la cadena se parece más al caso promedio.
- Lectura: R1 mide el techo de la calidad (un cuarto con motivo); R2 mide la calidad típica (lo que sale la mayor parte del tiempo). Un generador produce sobre todo pasillos y claros genéricos, así que **la receta del pasillo decide la experiencia promedio**. Las dos recetas se necesitan y se evalúan por separado.
- Consecuencia: cada receta debería tener una toma de "pasillo promedio" además de la toma del motivo.

## 3. Por qué falla la altura (y qué dicen intentos anteriores)
Diagnóstico de R2 (hipótesis, n=1): el pocket +0.9 H se alcanza por una rampa que mira a la cámara y sus bordes laterales y trasero quedan detrás de copas. **Ninguna cara vertical mira a la cámara**, así que el cambio de nivel solo se ve como un suelo más claro.
Coincide con lecciones previas del registro:
- v28 #5: un cambio de nivel bajo casi no se lee sin borde contrastado (altura + contorno).
- DAC v2: subir algo detrás no funciona en mapa denso; bajar lo reclamado sí (excavado D18 se leyó bien).
- v1–v8: un conector puede quedar escondido tras su meseta; la visibilidad debe ser criterio.
- Capturas Octopath (v39): escalones de ~1.5–2 H con borde de piedra y escaleras de frente.
Prueba propuesta (una variable por vez, misma cadena R2, mismas tomas):
1. A: pocket +0.9 H (actual) como control.
2. B: pocket +1.8 H con cara frontal visible (acantilado al sur, escalera en vez de rampa larga).
3. C: pocket excavado −1.8 H con la cara al norte visible desde la ruta.
Métrica: fracción de pantalla ocupada por caras verticales visibles del cambio de nivel en la toma de llegada, además de la lectura a ojo.

## 4. El concepto de receta
- Una receta fija fuente, reglas por etapa, parámetros, cámara, kit y tomas; se cambia corrigiendo una regla, no una imagen.
- Cada nueva prueba nace como copia de una receta existente con UN cambio y se compara contra ella: evita el error registrado de cambiar varias cosas a la vez.
- Origen de cada regla anotado ([U], [R], [Ref], [Tut], [Repo]) para saber qué viene de la idea del usuario y qué es mío.
