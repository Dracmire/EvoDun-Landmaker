<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v9.md | created_at: 2026-10-29T07:05:16.170531Z -->

# HD-2D zona de interés: v9, los mocks anteriores no sirven (2026-10-29 04:02)

Sigue a `claude/next_crystallizer_evaluation_v1_v8.md`, cuyo veredicto (modelo 1 / terreno primero) queda SUSPENDIDO.

## Corrección del usuario
- "Esto no sirve; solo probamos que no sirve." Los mocks 1 a 3, A y B usan proyección ortográfica oblicua, sin perspectiva ni horizonte: solo X,Y proyectado, es decir side-scrolling / metroidvania puro. El numeric world solo se usó para proyectar la silueta principal contra la cámara; nunca se crearon bolsillos, por tanto no hubo Z.
- HD-2D (Dragon Quest III, Octopath, Wandering Sword) tiene movimiento en el eje Z. Pide comparar los mocks con imágenes de esos juegos y ver cómo se ajusta el horizonte.

## Lo hecho
- Búsqueda de imágenes de Octopath, DQ III HD-2D y Wandering Sword: se mostraron al usuario, pero el revisor solo recibió títulos, NO puede ver los píxeles. No se midió horizonte contra ninguna imagen real. Se pide una captura al usuario.
- Mock P (`mockP.py`, desechable): cámara en perspectiva (pitch, FOV, distancia), billboards verticales, desenfoque tilt-shift, terreno de mock 3 (semilla 8) y 2 "bolsillos" (muescas tallados en las mesetas donde entran la escalera y la escala).
- Hecho geométrico: el horizonte cae dentro del cuadro solo si pitch < FOV/2. En el mock: pitch 42 / FOV 36 -> horizonte en y = -567 px (fuera); pitch 17 / FOV 50 -> y = 110 px de 640.
- Calidad: tosca. Con cámara baja el mapa parece una isla flotante; los bolsillos casi no se leen. No es evidencia a favor de nada.

## NO verificado
- Pitch, FOV y posición del horizonte de DQ III / Octopath / Wandering Sword.
- Qué significa exactamente "bolsillo" en el eje Z para el usuario (el revisor lo interpretó como una muesca en profundidad en una meseta).

## Pendiente del usuario
1. Pegar una captura de referencia y decir qué rasgo hay que igualar (horizonte, bolsillos, otra cosa).
2. Confirmar o corregir qué es un bolsillo de profundidad.
