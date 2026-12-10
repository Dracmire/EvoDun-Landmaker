<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v45.md | created_at: 2026-10-30T08:43:58.341986Z -->

# v45 — Reflexión tras Aurheas: qué es la "descompresión" y qué se aprendió

## Aclaración de alcance
Aurheas probó solo los pases 3–4 del pipeline (conversión + detalle/profundidad). NO se generó una secuencia de cuartos (pases 1–2): el MAPA 0 anotado a mano de un mapa viejo hizo de topología. Aurheas es un solo cuarto (hub con una entrada y un pocket de agua). Falta probar una cadena de cuartos de punta a punta.

## Qué operación se hizo (nombre)
El usuario la llama **descompresión**. En la prueba hubo dos operaciones distintas:
1. **Descompresión de escala**: agrandar el espacio caminable respecto del héroe (la península pasó de 2 a ~6 H en la base). El agua/decoración casi no creció.
2. **Relajación del terreno** (propuesta de nombre técnico): convertir la losa por tile en terreno con forma, en tres partes:
   - silueta: máscara por tile suavizada (blur + umbral), ya no sigue la cuadrícula;
   - perfil: altura en función de la distancia al borde (cúpula de la península, escalón de orilla) en vez de altura constante;
   - borde de transición: labio / pasto que cuelga, en vez de pared o rim.
Propuesta: mantener "descompresión" como nombre del pase del usuario, con dos sub-pases: escala y relajación.

## Ganancias / aprendizajes
1. **Una sola primitiva lo hace casi todo: el campo de distancia al borde.** Con la distancia a la orilla y la profundidad del agua salieron el labio, el gradiente del agua, la cúpula, la exclusión de arbustos y la zona del camino. Generalización: cada región del MAPA 0 lleva su campo de distancia al borde, y perfil + color + props se leen de ese campo. Portable a Unity (EDT en C# o compute shader).
2. **El repo ya tiene la mitad**: la técnica B (campo de distancia firmado → blur → contorno) es la relajación de silueta, y C (Tiles to Curves) otra variante. Los anillos de Cake son el antecedente de las bandas de la cúpula. La relajación puede partir del SDF de B en vez de inventarse.
3. **Poca altura basta**: 0.36 H en bandas da volumen. La relajación no necesita más relieve, necesita forma.
4. **Borde = transición, no pared**, en orillas y prados. El contraste de nivel (R14) queda para acantilados/cornisas/edificios.
5. **Resolución mínima**: 2.44 celdas por H dejaba mosaico; 4.88 casi lo quita. La relajación necesita ≥ ~5 muestras por H.
6. **Caminable y decorativo escalan distinto** (hipótesis, n=1): el pase de descompresión de escala debe distinguir ambos.
7. **No hicieron falta efectos**: la lectura vino de forma + color + props (labio, parches, arbustos, sombras, fondo denso, oclusores).
8. **El método funciona**: reglas mecánicas → comparar con UNA captura HD del mismo motivo → corregir la regla (no la imagen). Dos errores atrapados así: el rim de roca en orillas y la escala del árbol en masas.

## Siguiente sugerido
Probar el pipeline completo con una cadena corta de cuartos (pases 1–4), aplicando la descompresión como sub-pases de escala y relajación sobre cada cuarto.
