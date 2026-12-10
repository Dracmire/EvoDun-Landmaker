<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v87.md | created_at: 2026-10-31T19:22:56.634938Z -->

# v87 (31-oct-2026) — Decisiones y teoría de niveles por fuente

## Decisiones [U] 16:22
1. Arcos, puentes y pasos inferiores: objetos 3D en el archivo de tratamiento. Así lo hace DQ3.
2. Roles de sala: NO desde Room types de DAC. Este cristalizador es un par de DAC: puede reusar código, pero necesita su propia lógica. A diferencia de DAC (creado solo), este puede comprobar cómo sus criterios se superponen con DQ3 y Octopath. Retracto de v86 el punto "roles desde DAC".

## Lectura del usuario [U]
- Los mapas 2D-HD buscan profundidad, pero los originales eran básicamente planos: bajar escaleras era cambio de mapa o una tarima pequeña.
- En el remake, los cambios de mapa se integraron en un solo mapa para crear descenso, y las pocas tarimas se exageraron.
- Numeric world: estas reglas pueden ser un pase antes de cristalizar o después de generar el Perlin (caso DQ3). Octopath maneja múltiples niveles: haría falta un mapa de altitud o de nivel con otra teoría. Una vez creada la teoría, el mapa se ajusta.
- DAC: ese ajuste no hace falta, porque DQ3 y Octopath manejan terrazas; solo hay que ver cómo son las transiciones.

## Teoría de niveles por fuente [R, sobre lo anterior]
| Fuente | Teoría | Pase |
| Mapas viejos (16-bit) | DQ3: base plana; cambios de mapa integrados como descenso; tarimas pocas y exageradas | pase de niveles antes de cristalizar |
| Numeric world | DQ3 (igual, después del Perlin) u Octopath (mapa de nivel con varias terrazas) | pase de niveles después del Perlin; elegir teoría por zona |
| DAC | ya es terrazas (Diorama, Ascensión, Cake) | solo reglas de transición entre terrazas |
Las transiciones (escalera frontal/lateral, rampa, cara de acantilado con escala, puente) son comparables con tomas emparejadas contra DQ3/Octopath: es una medición de ahora, no ciega.

## Roles de sala con lógica propia [R, a confirmar]
Desde la topología de la fuente: el selector de dirección ya existente (Z / X / Hub por flujo de la cadena, v60) + tamaño de la sala.

## Plan del viewer revisado [R]
0. CC: resumen de solo lectura del modo Stage actual y spec del modo 3.
1. Stage con Cam 6 + seguimiento del héroe.
2. Bordes (borders.py).
3. Teoría de niveles por fuente + transiciones; roles por dirección y tamaño; puertas 3.6 H.
4. Objetos declarados (incluye arcos/puentes 3D) + landmark con transición.
5. Máscara de sombra. 6. Zonas de composición.
Pregunta: ¿con qué fuente empieza el viewer? Recomendación [R]: DAC primero, porque solo pide transiciones (la lógica nueva más chica) y prueba el resto del pipeline; luego mapas viejos con la teoría DQ3; luego numeric world.
