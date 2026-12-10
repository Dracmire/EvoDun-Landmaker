<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v17.md | created_at: 2026-10-29T09:39:33.204142Z -->

# HD-2D zona de interés: v17, feedback del mock T y Hub corregido (mock U) (2026-10-29 06:37)

## Feedback del usuario sobre mock T
- Mucho mejor. 2D-HD es un derivado y depende de su fuente: es difícil captar detalles que nunca estuvieron en el mapa fuente; hay que aplicar numeric world y luego DAC antes de traducir. DAC sirve porque fue creado por segmentos, igual que 2D-HD.
- World maps de 2D-HD: en general no tan buenos en Dragon Quest; Wandering Sword algo mejor.
- X perfecta, Z la mejor (pero los pilares bajan la calidad: las paredes y los pilares no pegan, y hacen peor a las antorchas; se entiende la idea). Hub el peor: parecía un callejón sin salida y los bordes eran poco naturales frente al footprint.
- Reglas del usuario: (1) el footprint del mapa viejo importa; (2) las rooms tienen dirección; (3) no hace falta horizonte pero sí flujo.
- Pedido: Hub con el usuario al centro y 4 o 6 caminos; con horizonte (primer plano, plano medio, fondo) y flujo. Adjuntó 3 capturas (plaza de Octopath, plaza circular de DQ HD con puente, trono DQ II).

## Mock U (Diorama 31, footprint real) — VERIFICADO / ESTIMADO
VERIFICADO (ejecutado): los 6 caminos salen de las 6 rooms vecinas con más tiles de borde compartido (19: 32 tiles, 33: 22, 35: 20, 46: 11, 7: 10, 41: 6); héroe en el tile de la room más cercano al centroide; el footprint se dibuja tal cual (plaza de 383 tiles, dos terrazas: la alta es una tarima con escalones en el borde interior).
Regla: afuera del footprint el suelo es plano (aplanado), sin muros alrededor del footprint; el borde natural queda como transición pavimento/pasto, y solo la tarima tiene baranda/muro.
Planos: frente = baranda en el borde bajo + arbustos desenfocados; medio = plaza + caminos con incrustación, farolas alineadas (flujo, líneas que convergen en el emblema); fondo = muro con 3 puertas (los caminos N, NE y NW lo cruzan) + casas al pie.
ESTIMADO (mi lectura): se lee como hub y no como callejón; los caminos convergen. Pero parece un parque cerrado por un muro, no una plaza urbana; la plaza es pequeña frente al césped y los caminos W y E salen del cuadro.
NO VERIFICADO: que los 6 vecinos estén conectados por puertas abiertas de DAC (usé adyacencia, no transiciones usadas); equivalencia de paso; la dirección (cámara hacia el norte) la dejé sin rotar porque 3 de los caminos ya quedaban hacia el fondo.

## Siguiente
Decidir si el Hub regulariza el footprint o lo deja natural (el usuario pidió respetarlo: se dejó natural); probar la regla de dirección automática (rotar para que el vecino de mayor terraza o el camino principal quede al fondo).
