# Prompt para CC: transformación de coordenadas T (borrador, 15 de diciembre de 2026)

**No se lanza sin el go de [U].** Se pega tal cual en CC, con el go adjunto (`go_stage3_transformacion_T.md`, copia del que está en el proyecto EvoDun como `claude/stage3_transformacion_T_go.md`).

```
Lee y ejecuta el go adjunto: stage3_transformacion_T_go.md
(también está en el proyecto EvoDun como claude/stage3_transformacion_T_go.md).
Parte del main actual (di el hash). Los PR #179 y #180 están abiertos y en pausa: no dependen de esto.

Qué pide: UNA transformación de coordenadas neutra T: A -> P que incluye perspectiva,
aplicada a los DATOS (no una cámara nueva) y que compone con las N cámaras del visor.
  T(X) = X / (1 - k.X),  k = p (0, cos θ, sin θ),  inversa T^-1(X') = X' / (1 + k.X').
Parámetros: σ (fuerza, múltiplo de la distancia aprobada de 19.2374 H, negativo = quitar
perspectiva) y θ (tilt de convergencia; por defecto = el pitch de la cámara = 2 fugas).
Lectura: fugas = 1 + tan θ / tan φ. Módulo nuevo neutro (E.xf), un normalizador `cavalier`
solo para la maqueta (piso x2.238, altura x1.103 en el pivote bajo Cam 6, al vuelo, sin tocar
sus datos), checkbox APAGADO por defecto en el modo 3, y UNA propiedad genérica opcional
`view.xf` en makeCam (como view.proj). Sin efectos, sin lente (ojo de pez es otro go).

La matemática ya está verificada por [R] (equivalencia con el pinhole de Cam 6 a 2e-13 px,
inversa a 1e-14); las pruebas (c) y (d) del go la fijan, y la (g) prueba que T se puede
EXPORTAR: los vértices pasados por E.xf solos, sin cámara, caen donde la cámara compuesta
los pone.

Reporta: tabla de código compartido, hojas (maqueta Y10 / X3 / h24, trono, mockt_z14,
mockt_x44; columnas del punto 4), la hoja de exportación, qué billboards escalan bajo T,
orden de pintado medido, compuertas y qué no corrió.

REGLAS DURAS: las del go (viewer general intocable salvo lo propio del modo 3 detrás de
stageOn() y view.xf aditivo y opcional; Stage 3 solo DAC3; la maqueta, el vessel y Stage 5
sin cambios, hashes iguales a main; T_λ no cambia; Cam 1-9 y la tabla de hashes idénticas
con T apagado; PR abierto y SIN merge; commits como Dracmire sin firmas de Claude; si una
prueba falla dos veces, PARA y dime si el fallo está en el código o en la prueba). Sin
veredicto: decide [U] mirando.
```
