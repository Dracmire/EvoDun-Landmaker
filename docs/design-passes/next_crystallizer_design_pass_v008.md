<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v8.md | created_at: 2026-10-29T06:48:38.444000Z -->

# HD-2D zona de interés: pase v8, z(x,y) y dos mocks (2026-10-29)

Sigue a `claude/next_crystallizer_design_pass_v7.md`.

## 1. Definición del usuario (03:45)
z(x,y): para cada par (x,y) hay una profundidad z; x = izquierda-derecha, y = arriba-abajo, "similar a como la pantalla se proyecta". Pidió los DOS mocks (a y b de la v7) y que se deje de lado, por ahora, la pregunta de niveles máximos por conector: primero perspectiva; "uno de estos modelos es aplicable, el resto probablemente no".
Mi lectura (a confirmar): z(x,y) es un mapa de profundidad en coordenadas de pantalla (como un z-buffer), no el h(x,y) visto desde arriba.

## 2. Mock A: el mapa actual convertido a z(x,y) (scratchpad: mockA.py; mock3 semilla 8)
Se proyecta el mapa de altura terrazado con la cámara 3/4 y con la cámara baja y se guarda, por celda de pantalla, la profundidad de la superficie visible.
- Cámara 3/4: 18 % de lo dibujado es "muro" (profundidad constante) y 82 % son rampas; 17 muros separados de >= 300 px.
- Cámara baja: 44 % muros, 56 % rampas; 9 muros separados.
- Lectura: las "terrazas como bolsillos de profundidad" valen para las CARAS (risers: profundidad constante). Las SUPERFICIES caminables (treads) salen como rampas, porque un suelo visto en oblicuo aumenta su profundidad hacia arriba. Un generador nativo z(x,y) tendría que producir rampas para los suelos, no solo mesetas planas.
- Propiedad: z(x,y) guarda solo la superficie visible; la línea de vista queda resuelta por construcción. Costo: no puede representar nada oculto detrás de otra superficie (ni salientes ni interiores).

## 3. Mock B: escenario en banda 64 x 10 (scratchpad: mockB.py; semillas 4, 9, 15)
x largo; 10 filas de profundidad; perfil primero (Start 1, Pier 1, río con puente, Landing 1, rampa 1->2, Tower 2, escala 2->4, Shrine 4). Bolsillos de profundidad = el borde trasero del carril entra y sale al azar suavizado (de 5 a 9 filas de ancho). Dos cámaras (3/4 y baja).
- Ruta andable de 59 celdas en las 3 semillas.
- Se ve como un escenario de metroidvania / BEU: puente sobre el río, rampa, terraza con torre, muro alto con escala.
- Visibilidad: 100 % de las celdas del carril >= 60 % visibles en ambas cámaras, pero es un resultado trivial: las alturas solo suben a lo largo de x y el carril es una extrusión en y; no hay nada que oculte nada. NO es evidencia de nada.
- Límites: la rampa se lee mal (líneas finas); el escenario es casi lineal en x.

## 4. Comparación de modelos (estimación del revisor)
| Criterio | Modelo 1: h(x,y) desde arriba + cámara | Modelo 2: escenario z(x,y) / banda |
| Encaja con el pipeline actual (numeric world 2D, watershed, Voronoi) | Sí | Parcial: el ruido solo da el borde trasero |
| Explorar un mapa 2D libre (DQ III / Octopath / Sea of Stars) | Sí | No: casi lineal |
| Lectura estilo metroidvania / BEU | Con cámara baja, a medias | Sí, directa |
| Línea de vista | Hay que medirla | Gratis por construcción |
| Construcción de la verticalidad | Conectores sobre bordes de terraza | Perfil primero y rampas / escalas |
Referencia no verificada: la room Diorama de DAC (bolsillo como fondo) se parece a un bolsillo de profundidad.

## 5. Decisiones
1. ¿La zona de interés se camina libre en 2D (modelo 1) o es un escenario lateral (modelo 2)?
2. ¿Mantenemos los dos modelos como opciones nuevas del mismo cristalizador?
