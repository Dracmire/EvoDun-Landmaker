<!-- Copiado del Project "EvoDun" de claude.ai: claude/next_crystallizer_design_pass_v16.md | created_at: 2026-10-29T09:22:07.181646Z -->

# HD-2D zona de interés: v16, mock T: DAC desde arriba como mapa viejo -> secciones Z / X / Hub (2026-10-29)

Pedido del usuario: 3 mocks (Z, X, Hub), sin cámara propia por sección; usar DAC leído desde arriba como "mapa viejo".

## Fuente (VERIFICADO)
EvoDun-Landmaker main 88a621d, E.shape headless, mapa real 256, Balanced types: 29 Cake / 18 Diorama / 41 Ascension (= tabla del repo).
- Z <- Ascension 14 (24x43, eje largo N-S), rotada 180 para que la terraza alta quede al fondo.
- X <- Cake 44, recorte x 44-100, y 0-46, rotada 180.
- Hub <- Diorama 31.
Una cámara (pitch 30, fov 30); solo cambia la distancia de encuadre. Scripts en Drive Claud.repository/EvoDun/mockups (dump.js, mockT.py, README_mockT_secciones_DAC.md).

## Regla de traducción usada
Por columna (cámara mira a la fila 0): tile fuera de la room antes de la room = FONDO (cierre alto), después = FRENTE (bajo, oclusores desenfocados), entre medio = LATERAL (marco). Void detrás = cierre (pared de caverna); void delante = caída/agua. Rampas DAC = escaleras. Ruta = BFS dentro de la room de la entrada cercana a la meta (terraza alta más lejana; en el Hub, el centroide).
Detalle por tipo: Z columnas en el borde lateral cada 3 filas + antorchas junto a la alfombra + trono sobre tarima 3x3; X agujas en el cierre y en el frente, antorchas en las rampas, torre de terrazas como meta; Hub casas en el cierre, árboles laterales, baranda delantera, faroles, fuente.

## Lo que se ve (estimación del revisor)
- Z: se lee como pasillo enmarcado con meta al fondo. El borde de la room es orgánico (blob), así que las columnas no forman filas rectas y el piso tiene escalones de sub-terraza.
- X: se lee la cornisa con pared de caverna detrás y caída al agua delante a la derecha; a la izquierda la room llega al borde inferior y no hay frente. La room 44 es muy grande: la sección es un recorte.
- Hub: el más legible; plaza cerrada por casas, baranda delante.
- Los 3 son mejores que el mock S porque el mapa viejo ya trae estructura (room con borde, terrazas, rampas, tipo) y la regla de planos convierte el borde en marco y cierre.

## No verificado / limitaciones
- Equivalencia de paso: no medida (la ruta es la BFS de la room, sin las puertas a otras rooms).
- La dirección de cada sección la elegí a mano (eje largo y dónde queda la terraza alta). Falta una regla automática.
- Las rooms de DAC son blobs naturales; las secciones Z de las referencias son rectas y simétricas. Falta decidir si la sección regulariza el borde o si se acepta orgánico.
- Detalle del mapa viejo todavía pobre (sin clases de detalle propias de DAC: solo tipo, terraza, rampa).
