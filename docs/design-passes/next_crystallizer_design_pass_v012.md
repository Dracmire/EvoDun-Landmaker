<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v12.md | created_at: 2026-10-29T07:55:26.182969Z -->

# HD-2D zona de interés: v12, mapa viejo desde el numeric world (2026-10-29 04:54)

Sigue a `claude/next_crystallizer_design_pass_v11.md`.

## Respuestas del usuario
1. Capturas: lugar privado, aún sin decidir dónde (el repo es público).
2. La altura del personaje respecto del tile NO es fija: FF, DQ y Breath of Fire usan sprites de distinta proporción, sobre todo los modernos. => parámetro por personaje (coincide con la memoria del proyecto), no una regla de 2 tiles.
3. Sí al mock de los dos mapas; además, una interpretación ligera del numeric world a mapa RPG viejo plano, aunque sea un trozo de 32x32.
Pregunta: ¿por qué usar DAC y no terrain como base?

## Mock R (scratchpad: mockR.py, semilla 8; `mockR_mapa_viejo_y_traducido.png`)
Del mismo campo 32x32 (3 landmarks):
- Mapa viejo plano: agua = bloqueada; plataformas = conjuntos conexos de casillas con la misma altura decorativa (derivada del orden de profundidad); el borde entre plataformas distintas es un muro bloqueado; una escalera (puerta) por arista de un árbol de expansión desde la casilla de inicio.
- Lógica sobre el mapa viejo (BFS por casillas): 9 plataformas, las 9 alcanzables; 8 escaleras, las 8 con el desnivel hacia la cámara; ruta inicio -> Pier -> Tower -> Shrine encontrada (8, 20 y 18 casillas).
- Escena traducida: solo alturas decorativas en perspectiva 40 grados; SIN escaleras, SIN fachadas, SIN primer plano. Es tosca.
Limitaciones:
- La pasabilidad de la escena traducida NO se verificó (el traductor no dibuja las puertas); la prueba de convertibilidad está sin implementar.
- Un solo árbol de expansión: no hay ciclos ni rutas alternativas.
- No hay puentes: el agua solo bloquea.
- Una sola semilla.

## DAC vs terreno como base (respuesta del revisor)
- Dije "DAC + traductor" como hipótesis; no está probada y fui demasiado categórico.
- Terreno primero ya da lo que el mapa viejo necesita: zonas (watershed / alturas), puertas (aristas del árbol) y landmarks. El mock R lo hizo así, sin DAC.
- Lo que DAC aportaría es su lógica de cadena y puertas, que ya tuvo un AOK parcial; no se sabe si funciona sobre un mapa plano por casillas (hay que preguntárselo a CC).
- Recomendación (estimación): terreno como base; usar DAC solo si CC confirma que su cadena y sus puertas se pueden aplicar al mapa viejo.
