<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v86.md | created_at: 2026-10-31T19:07:36.480353Z -->

# v86 (31-oct-2026) — Reflexión: ¿dejar los mocks y pasar al viewer, o reajustar el diseño?

[U] 16:07: no quedan preguntas ni mediciones funcionales para los mocks; las ciegas necesitan criterio o una mecánica propia del cristalizador. ¿Qué se puede hacer ahora que no se haya postergado al viewer? Si el diseño base está listo, la acción es: dejar los mocks, traspasar esa función al viewer y añadir los features de a poco, como en DAC. Si no está listo o no se llega a 2D-HD, ahora es cuando reajustar.

## Evaluación [R]
Listo a nivel de diseño (probado en mock):
- Pipeline P0–P4; bordes por tipo de Diorama con selector Z/X/Hub (v56–v62).
- Cámara: Cam 6 + héroe centrado y encuadre a escala de héroe 12–14 % (v73–v74).
- Objetos: billboard vs volumen + regla de integración (v76); landmark con transición de altura (v80–v83).
- Cascada de medición con tomas emparejadas (v85).

No encontré un bloqueo que obligue a rediseñar. Riesgos que sí veo:
1. Nada se probó junto: bordes + cámara + objetos + landmark sobre una cadena completa. Esa integración es justo lo que hace el viewer.
2. El mock es mi renderer en Python; el viewer es otro renderer (JS). Seguir afinando el mock tiene rendimiento decreciente: lo que se mida ahí no se transfiere 1:1.
3. Terreno como mapa de alturas: no representa arcos, puentes ni pasos inferiores. Se resuelve declarándolos como objetos 3D en el archivo de tratamiento, no como terreno. Pregunta abierta: ¿hacen falta?
4. Faltan mecánicas del cristalizador, no de los mocks: roles de sala (hub/ruta/bolsillo; el repo ya tiene Room types en DAC, posible fuente), catálogo/colocación de objetos (ranuras, v35), máscara de sombra (H9) y zonas de composición (H7). Se pueden añadir de a poco en el viewer.

## Las ciegas pasan de medición a mecánica [R]
| Ciega | Mecánica del cristalizador que la reemplaza |
| Integración de billboards / detalle | regla: el billboard hereda paleta, gramática de cara, contorno y niebla del tema; densidad de texel igual o menor que el piso |
| Timing del landmark | d_far = largo de la sala, d_near = máximo del fragmento; transición smoothstep |
| Landmark de dos lecturas | objeto con dos estados declarados (completo / fragmento) en el tratamiento |
| % piso plano | cuantización de niveles (ya en P2) |
| Cámara por tipo de sala | preset de cámara por rol de sala, default Cam 6 |

## Recomendación [R]
Sí: dejar los mocks y pasar al viewer, añadiendo features de a poco como en DAC. Orden:
0. CC: resumen de solo lectura del modo Stage actual del repo (nunca se hizo) y spec del modo 3.
1. Stage con Cam 6 + seguimiento del héroe a escala de héroe sobre la salida actual.
2. Módulo de bordes (borders.py → JS).
3. Roles de sala (desde Room types de DAC) + escala por rol + ancho de puerta 3.6 H.
4. Objetos declarados (clase, altura en H, posición) + landmark con transición.
5. Máscara de sombra estática.
6. Zonas de composición.
Cada paso se acepta con tomas emparejadas contra las capturas (v85): el gate se vuelve el test de aceptación del viewer.
Decisiones del usuario antes de empezar: (a) ¿arcos/puentes como objetos 3D en el tratamiento?; (b) ¿roles de sala desde Room types de DAC?
